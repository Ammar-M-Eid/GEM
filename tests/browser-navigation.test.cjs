const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs/promises');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');

const projectRoot = path.resolve(__dirname, '..');
let browser;
let server;
let serverUrl;

async function findAvailablePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

async function startStaticServer() {
  const port = await findAvailablePort();
  serverUrl = `http://127.0.0.1:${port}`;
  server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: projectRoot,
    stdio: 'ignore'
  });

  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Static server exited with code ${server.exitCode}`);
    try {
      const response = await fetch(serverUrl);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error('Static server did not become ready');
}

async function openDeck(options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport || { width: 1280, height: 800 },
    reducedMotion: options.reducedMotion || 'no-preference'
  });
  const page = await context.newPage();
  await page.goto(serverUrl, { waitUntil: 'load' });
  await page.locator('#rail-dots .rail-dot').first().waitFor({ state: 'attached' });
  return { context, page };
}

async function expectActiveSlide(page, index) {
  const expected = `${String(index + 1).padStart(2, '0')} / 08`;
  await page.waitForFunction(
    (counter) => document.querySelector('#rail-counter')?.textContent === counter,
    expected
  );
  const slideId = await page.locator('.slide').nth(index).getAttribute('id');
  assert.equal(await page.locator('.rail-dot.is-active').getAttribute('href'), `#${slideId}`);
}

async function assertAllEntranceContentVisible(page) {
  const hiddenContent = await page.locator('[data-enter]').evaluateAll((elements) => elements
    .filter((element) => {
      const style = getComputedStyle(element);
      const clipPathHidesContent = style.clipPath !== 'none'
        && !style.clipPath.includes('-');
      return style.visibility === 'hidden'
        || Number.parseFloat(style.opacity) < 0.99
        || clipPathHidesContent;
    })
    .map((element) => {
      const style = getComputedStyle(element);
      return {
        element: element.outerHTML.slice(0, 100),
        opacity: style.opacity,
        visibility: style.visibility,
        clipPath: style.clipPath
      };
    }));
  assert.deepEqual(hiddenContent, [], 'entrance-animated content should remain visible');
}

before(async () => {
  await startStaticServer();
  const executablePath = process.env.CHROMIUM_PATH
    || spawnSync('which', ['chromium'], { encoding: 'utf8' }).stdout.trim();
  browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
});

after(async () => {
  if (browser) await browser.close();
  if (server && server.exitCode === null) server.kill('SIGTERM');
});

test('keyboard navigation reaches opening, middle, and closing slides during rapid input', async () => {
  const { context, page } = await openDeck();
  try {
    await page.keyboard.press('Home');
    await expectActiveSlide(page, 0);

    for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
    await expectActiveSlide(page, 4);

    await page.keyboard.press('End');
    await expectActiveSlide(page, 7);
    await page.keyboard.press('ArrowLeft');
    await expectActiveSlide(page, 6);
  } finally {
    await context.close();
  }
});

test('chapter rail targets opening, middle, and closing slides', async () => {
  const { context, page } = await openDeck();
  try {
    for (const index of [0, 3, 7]) {
      await page.locator('.rail-dot').nth(index).click();
      await expectActiveSlide(page, index);
    }
  } finally {
    await context.close();
  }
});

test('manual wheel scrolling updates the opening, middle, and closing chapter', async () => {
  const { context, page } = await openDeck();
  try {
    await expectActiveSlide(page, 0);
    const viewportHeight = page.viewportSize().height;
    for (let i = 0; i < 15; i += 1) {
      await page.mouse.wheel(0, viewportHeight * 0.8);
      await page.waitForTimeout(100);
      const activeIndex = Number((await page.locator('#rail-counter').textContent()).split('/')[0]) - 1;
      if (activeIndex >= 4) break;
    }
    await expectActiveSlide(page, 4);

    for (let i = 0; i < 15; i += 1) {
      await page.mouse.wheel(0, viewportHeight * 0.8);
      await page.waitForTimeout(100);
      const activeIndex = Number((await page.locator('#rail-counter').textContent()).split('/')[0]) - 1;
      if (activeIndex >= 7) break;
    }
    await expectActiveSlide(page, 7);
  } finally {
    await context.close();
  }
});

test('operating-system reduced motion keeps entrance content visible', async () => {
  const { context, page } = await openDeck({ reducedMotion: 'reduce' });
  try {
    await page.waitForFunction(() => document.documentElement.classList.contains('motion-reduced'));
    await assertAllEntranceContentVisible(page);
    await page.locator('#closing-ask').scrollIntoViewIfNeeded();
    await assertAllEntranceContentVisible(page);
  } finally {
    await context.close();
  }
});

test('M shortcut reduces motion without hiding any slide content', async () => {
  const { context, page } = await openDeck();
  try {
    await page.keyboard.press('m');
    await page.waitForFunction(() => document.documentElement.classList.contains('motion-reduced'));
    await page.waitForTimeout(50);
    await assertAllEntranceContentVisible(page);
    await page.locator('#closing-ask').scrollIntoViewIfNeeded();
    await assertAllEntranceContentVisible(page);
  } finally {
    await context.close();
  }
});

test('mobile slides keep text and visible controls inside the viewport', async () => {
  const { context, page } = await openDeck({
    viewport: { width: 375, height: 812 },
    reducedMotion: 'reduce'
  });
  try {
    const slideCount = await page.locator('.slide').count();
    for (let index = 0; index < slideCount; index += 1) {
      await page.locator('.slide').nth(index).evaluate((slide) => slide.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(80);
      const issues = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const selectors = '.slide h1, .slide h2, .slide h3, .slide p, .slide li, .slide a, .slide button, .slide [role="button"]';
        const outOfBounds = [...document.querySelectorAll(selectors)]
          .filter((element) => {
            if (element.closest('[hidden]')) return false;
            const style = getComputedStyle(element);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && (rect.left < -1 || rect.right > width + 1);
          })
          .map((element) => ({ text: element.textContent.trim().slice(0, 50), left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right }));
        return {
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: width,
          outOfBounds
        };
      });
      assert.ok(issues.documentWidth <= issues.viewportWidth + 1, `slide ${index + 1} causes horizontal page overflow`);
      assert.deepEqual(issues.outOfBounds, [], `slide ${index + 1} has clipped text or controls`);
    }

    await page.keyboard.press('p');
    const panelControls = await page.locator('#presenter-panel button').evaluateAll((buttons) => buttons
      .filter((button) => {
        const rect = button.getBoundingClientRect();
        return rect.width > 0 && (rect.left < -1 || rect.right > document.documentElement.clientWidth + 1);
      })
      .map((button) => button.textContent.trim()));
    assert.deepEqual(panelControls, [], 'presenter controls should fit the mobile viewport');
  } finally {
    await context.close();
  }
});
