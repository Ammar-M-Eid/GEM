(() => {
  'use strict';

  if (new URLSearchParams(window.location.search).get('embed') === '1') {
    document.body.classList.add('is-embed');
  }

  /* =========================================================================
     DATA MODEL — FALK IDENTITIES, ERA/CAVE COLORS & REAL GEM PHOTOGRAPHY
     ========================================================================= */
  const ERAS = {
    entry:  { label: 'Arrival & Atrium',    color: '#8d6426', shape: '◆' },
    old:    { label: 'Old Kingdom Cave',    color: '#a64b2a', shape: '▲' },
    middle: { label: 'Middle Kingdom Hall', color: '#7d4e38', shape: '■' },
    new:    { label: 'New Kingdom Gallery', color: '#2e6655', shape: '●' },
    tut:    { label: 'Tutankhamun Wing',    color: '#1f3a5f', shape: 'T' },
    rest:   { label: 'Quiet & Café Terrace',color: '#4e6e58', shape: '+' }
  };

  const IDENTITIES = [
    {
      id: 'explorer',
      name: 'Explorer',
      desc: 'Discover hidden stories & unexpected galleries',
      followupLabel: 'What sparks your curiosity most?',
      followups: ['Hidden Stories', 'Ancient Engineering', 'Daily Life Artifacts']
    },
    {
      id: 'facilitator',
      name: 'Facilitator',
      desc: 'Create an engaging visit for kids or family',
      followupLabel: 'Who are you guiding today?',
      followups: ['Kids Quest Adventure', 'Multi-Gen Family', 'Visiting Friends']
    },
    {
      id: 'seeker',
      name: 'Experience Seeker',
      desc: 'Must-see icons, grand views & highlights',
      followupLabel: 'Pick your #1 must-see icon:',
      followups: ['Tutankhamun Treasures', 'Ramses II & Staircase', 'Pyramids Panorama']
    },
    {
      id: 'hobbyist',
      name: 'Professional / Hobbyist',
      desc: 'Deep dive into a specific dynasty or craft',
      followupLabel: 'Choose your specialty focus:',
      followups: ['Royal Sculpture', 'Goldwork & Faience', 'Conservation Science']
    },
    {
      id: 'recharger',
      name: 'Recharger',
      desc: 'Unhurried pace, quiet halls & scenic rests',
      followupLabel: 'Pick your preferred rhythm:',
      followups: ['Quiet Galleries & Seating', 'Light Icons + Café', 'Architectural Light']
    }
  ];

  const ATTRACTIONS = [
    {
      id: 'ramses-atrium',
      name: 'Colossus of Ramses II Atrium',
      era: 'entry',
      minutes: 15,
      walkDist: '80m',
      crowd: 'Moderate',
      img: '../media/gem-atrium.jpg',
      x: 100, y: 170,
      tags: ['seeker', 'facilitator', 'explorer', 'recharger'],
      landmark: 'Enter from Hanging Obelisk Plaza directly under the sunlit alabaster triangle.',
      stepFreeCue: 'Level stone concourse ahead; shaded seating benches on the left.',
      artifacts: ['11m Red Granite Ramses II', 'Ptolemaic Royal Column', 'Alabaster Sun Portal'],
      story: 'Standing 11 meters tall and weighing 83 tons, Ramses II’s colossus is aligned so morning sunlight illuminates his face on February 21.',
      quest: {
        title: 'The Solar Alignment Riddle',
        prompt: 'Which stone was Ramses II’s 83-ton colossus carved from?',
        options: ['Aswan Red Granite', 'White Marble', 'Basalt'],
        answer: 0,
        points: 45
      }
    },
    {
      id: 'grand-staircase',
      name: 'The Grand Staircase Chronicle',
      era: 'old',
      minutes: 25,
      walkDist: '110m',
      crowd: 'Lively',
      img: '../media/gem-staircase-arch.jpg',
      x: 215, y: 120,
      tags: ['seeker', 'explorer', 'hobbyist'],
      landmark: 'Ascend from the Atrium past 60+ colossal royal statues arranged chronologically.',
      stepFreeCue: 'Take the panoramic glass travellator & Lift B along the right flank.',
      artifacts: ['Seated Pharaoh Triad', 'Pyramidion Capstone', 'Royal Sphinxes'],
      story: 'Six stories of monumental sculpture lead upward to a dramatic panoramic window framing the Great Pyramids of Giza.',
      quest: {
        title: 'Ascent of Kings',
        prompt: 'What landmark appears through the panoramic glass at the top of the Grand Staircase?',
        options: ['The Nile River', 'The Giza Pyramids', 'Luxor Temple'],
        answer: 1,
        points: 50
      }
    },
    {
      id: 'khufu-boats',
      name: 'Khufu Solar Boats Pavilion',
      era: 'old',
      minutes: 25,
      walkDist: '140m',
      crowd: 'Calm',
      img: '../media/gem-exhibition-hall.jpg',
      x: 185, y: 248,
      tags: ['explorer', 'hobbyist', 'facilitator'],
      landmark: 'South wing off the Atrium—follow the warm amber ▲ Old Kingdom floor cues.',
      stepFreeCue: 'Wide step-free ramp and tactile cedar-wood craft table at deck level.',
      artifacts: ['43m Cedar Solar Bark', 'Ancient Rope Joinery', '1,224 Timber Pieces'],
      story: 'Built 4,500 years ago from Lebanese cedar without a single metal nail, held together entirely by mortise-and-tenon rope lashing.',
      quest: {
        title: 'Ancient Shipbuilder',
        prompt: 'How were the 1,224 cedar planks of Khufu’s Solar Boat held together?',
        options: ['Bronze Rivets', 'Rope Lashing (Zero Nails)', 'Iron Clamps'],
        answer: 1,
        points: 55
      }
    },
    {
      id: 'middle-kingdom',
      name: 'Middle Kingdom Portraits & Faience',
      era: 'middle',
      minutes: 20,
      walkDist: '130m',
      crowd: 'Calm',
      img: '../media/gem-interior-statues.jpg',
      x: 338, y: 232,
      tags: ['hobbyist', 'recharger', 'explorer'],
      landmark: 'Gallery 4 (■ Terracotta Zone)—quiet, deeply expressive royal sculpture.',
      stepFreeCue: 'Low-crowd sensory-friendly zone with bench seating every 15 meters.',
      artifacts: ['Senusret III Portrait', 'Turquoise Faience Vessels', 'Inlaid Pectorals'],
      story: 'Unlike idealized Old Kingdom rulers, Middle Kingdom statues portray real human emotion, care, and quiet introspection.',
      quest: {
        title: 'Color of Horus',
        prompt: 'Which glazed ceramic gives Egyptian turquoise jewelry and Horus’s wings their glow?',
        options: ['Faience', 'Porcelain', 'Terracotta'],
        answer: 0,
        points: 45
      }
    },
    {
      id: 'tut-galleries',
      name: 'Tutankhamun Complete Collection',
      era: 'tut',
      minutes: 35,
      walkDist: '95m',
      crowd: 'Lively',
      img: '../media/gem-galleries.jpg',
      x: 418, y: 92,
      tags: ['seeker', 'facilitator', 'hobbyist'],
      landmark: 'Upper Level Royal Lapis Wing—enter via the North Portal after the Staircase.',
      stepFreeCue: 'Step-free gallery loop with dedicated wide wheelchair viewing lanes.',
      artifacts: ['Golden Funerary Mask', 'Gilded Chariots', 'Royal Shrine Canopies'],
      story: 'For the first time since 1922, all 5,000+ artifacts from Tutankhamun’s tomb are reunited in one immersive narrative wing.',
      quest: {
        title: 'Guardian of KV62',
        prompt: 'Roughly how many artifacts from Tutankhamun’s tomb are reunited at GEM?',
        options: ['Over 5,000 Objects', 'Around 300 Objects', '900 Objects'],
        answer: 0,
        points: 60
      }
    },
    {
      id: 'new-kingdom-daily',
      name: 'New Kingdom Crafts & Daily Life',
      era: 'new',
      minutes: 20,
      walkDist: '125m',
      crowd: 'Calm',
      img: '../media/gem-staircase-statues.jpg',
      x: 492, y: 202,
      tags: ['explorer', 'facilitator', 'hobbyist'],
      landmark: 'East ● Faience Wing—scribes’ palettes, musical instruments, and Senet boards.',
      stepFreeCue: 'Family-friendly low vitrines and audio-described tactile stations.',
      artifacts: ['Ivory Senet Board', 'Scribe’s Reed Palette', 'Perfume Alabaster Jars'],
      story: 'Ancient Egyptians played Senet—a 3,500-year-old strategy board game—both for evening leisure and as a symbolic journey.',
      quest: {
        title: 'Master of Senet',
        prompt: 'What was Senet in Ancient Egyptian daily life?',
        options: ['A Strategy Board Game', 'A Harvest Festival', 'A River Boat'],
        answer: 0,
        points: 50
      }
    },
    {
      id: 'pyramids-terrace',
      name: 'Pyramids View Café & Quiet Terrace',
      era: 'rest',
      minutes: 15,
      walkDist: '70m',
      crowd: 'Calm',
      img: '../media/gem-obelisk-plaza.jpg',
      x: 534, y: 76,
      tags: ['recharger', 'facilitator', 'seeker'],
      landmark: 'Upper Horizon Deck, Quiet Terrace—panoramic view facing the Great Pyramids.',
      stepFreeCue: 'Direct Lift C access, shaded seating, hydration bar, and calm acoustics.',
      artifacts: ['Giza Plateau Sightline', 'Facade Alignment Axis', 'Artisan Coffee Lounge'],
      story: 'Recharge with a direct architectural sightline linking 5,000 years of artifacts inside to the pyramids outside.',
      quest: {
        title: 'Horizon Geometry',
        prompt: 'Which famous monument aligns with GEM’s northern facade wall?',
        options: ['Great Pyramid of Khufu', 'Alexandria Lighthouse', 'Karnak Obelisk'],
        answer: 0,
        points: 35
      }
    },
    {
      id: 'conservation-window',
      name: 'Conservation Window (Illustrative)',
      era: 'new',
      minutes: 20,
      walkDist: '105m',
      crowd: 'Calm',
      img: '../media/gem-facade.jpg',
      x: 315, y: 66,
      tags: ['explorer', 'hobbyist', 'facilitator'],
      landmark: 'North-West Mezzanine—watch real conservators restore ancient wood and textiles.',
      stepFreeCue: 'Lift-accessible glass viewing balcony with live digital explainers.',
      artifacts: ['Pigment Analysis Lab', 'Wood Stabilization', '3D Laser Scanning'],
      story: 'This demo stop imagines a view into conservation work. Its location, exhibit and availability are illustrative and unverified.',
      quest: {
        title: 'Behind the Scenes',
        prompt: 'What do GEM conservators use to document fragile carvings without touching them?',
        options: ['3D Laser Scanning', 'Sandblasting', 'Wet Chalk Rubbings'],
        answer: 0,
        points: 55
      }
    }
  ];

  const REWARDS = [
    { id: 'shop-15',   title: '15% Off Gift Shop',       cost: 80,  code: 'GEM-SHOP-15',   desc: 'Curated replicas, books & art prints.' },
    { id: 'ticket-20', title: '20% Off Next Ticket',     cost: 120, code: 'GEM-NEXT-20',   desc: 'Valid for any standard or evening visit.' },
    { id: 'audio-vip', title: 'Curator Comeback Trail',  cost: 150, code: 'HORUS-VIP-26',  desc: 'Unlocks hidden-gems Horus audio trail.' }
  ];

  /* =========================================================================
     CONNECTED STATE (persisted in localStorage)
     ========================================================================= */
  const STORAGE_KEY = 'horus_gem_mvp_v2';

  function defaultState() {
    return {
      stage: 'before',
      visitNumber: 1,
      visitorName: 'Nour Hassan',
      ticketCode: 'GEM-2026-8412',
      identity: 'explorer',
      followup: 'Hidden Stories',
      timeBudget: 120,
      stepFree: false,
      quietPace: false,
      planIds: ['ramses-atrium', 'grand-staircase', 'tut-galleries', 'new-kingdom-daily'],
      activeStopIdx: 0,
      navMode: 'regular',
      groupType: 'friends',
      groupCode: 'HORUS-47',
      groupMembers: ['Nour (You)', 'Omar', 'Salma'],
      visitedIds: [],
      allTimeVisitedIds: [],
      likedIds: [],
      completedQuests: [],
      wrongGuesses: {},
      points: 50,
      redeemedIds: [],
      ratings: { overall: 5, navigation: 5, exhibitions: 5, quests: 5 },
      feedbackNote: '',
      feedbackSaved: false,
      lastAdaptation: ''
    };
  }

  let state = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaultState(), ...JSON.parse(saved) } : defaultState();
    } catch {
      return defaultState();
    }
  })();

  let audioPlaying = false;
  let audioSec = 45;
  let audioInterval = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  const byId = (id) => ATTRACTIONS.find((a) => a.id === id);

  function stopAudio() {
    audioPlaying = false;
    clearInterval(audioInterval);
    audioSec = 45;
    const bar = document.getElementById('audio-bar');
    if (bar) {
      bar.classList.remove('is-playing');
      document.getElementById('btn-audio-toggle').textContent = 'Start';
      document.getElementById('btn-audio-toggle').setAttribute('aria-pressed', 'false');
      document.getElementById('audio-status').textContent = 'Timer only · no audio';
    }
  }

  /* =========================================================================
     HORUS CONTEXTUAL FALCON POP-UP
     ========================================================================= */
  let horusTimer = null;
  function showHorus(tag, title, text) {
    const popup = document.getElementById('horus-popup');
    document.getElementById('horus-tag').textContent = tag;
    document.getElementById('horus-title').textContent = title;
    document.getElementById('horus-text').textContent = text;
    popup.classList.add('is-open');
    clearTimeout(horusTimer);
    horusTimer = setTimeout(() => popup.classList.remove('is-open'), 6500);
  }

  document.getElementById('horus-close').addEventListener('click', () => {
    document.getElementById('horus-popup').classList.remove('is-open');
  });

  /* =========================================================================
     PLANNER & RETURNING VISITOR ENGINE
     ========================================================================= */
  function buildPlan(excludeVisited = false, shuffleSeed = 0) {
    const targetCount = state.timeBudget <= 90 ? 3 : state.timeBudget <= 150 ? 4 : 5;
    const likedEras = new Set(state.likedIds.map((id) => byId(id)?.era).filter(Boolean));
    const scored = ATTRACTIONS
      .filter((a) => !excludeVisited || !state.allTimeVisitedIds.includes(a.id))
      .map((a, idx) => {
        let score = 0;
        if (a.tags.includes(state.identity)) score += 3;
        if (likedEras.has(a.era)) score += 2.6;
        if (state.quietPace && (a.crowd === 'Calm' || a.era === 'rest')) score += 2;
        if (a.id === 'ramses-atrium' && !excludeVisited && shuffleSeed === 0) score += 2;
        if (shuffleSeed) score += ((idx * 17 + shuffleSeed * 7) % 5) * 0.6;
        return { a, score };
      })
      .sort((x, y) => y.score - x.score);

    const chosen = scored.slice(0, targetCount).map((s) => s.a.id);
    if (state.quietPace && !chosen.includes('pyramids-terrace')) {
      chosen[chosen.length - 1] = 'pyramids-terrace';
    }
    return chosen.length ? chosen : ATTRACTIONS.slice(0, 3).map((a) => a.id);
  }

  function eraBadgeHTML(eraKey) {
    const e = ERAS[eraKey] || ERAS.entry;
    return `<span class="era-badge" style="color:${e.color}"><span class="era-dot"></span>${e.shape} ${e.label}</span>`;
  }

  function crowdPillClass(crowd) {
    return crowd === 'Calm' ? 'pill-green' : crowd === 'Moderate' ? 'pill-gold' : 'pill-warn';
  }

  /* =========================================================================
     RENDERING
     ========================================================================= */
  function renderHeader() {
    const ident = IDENTITIES.find((i) => i.id === state.identity) || IDENTITIES[0];
    document.getElementById('hdr-identity').textContent = `${state.visitorName.split(' ')[0]} · ${ident.name}`;
    document.getElementById('hdr-points').textContent = `${state.points} pts`;
    document.getElementById('hdr-visit-count').textContent = `Visit #${state.visitNumber}`;

    const order = ['before', 'during', 'after', 'next'];
    const curIdx = order.indexOf(state.stage);
    document.querySelectorAll('.step-tab').forEach((btn) => {
      const s = btn.dataset.stage;
      btn.classList.toggle('is-active', s === state.stage);
      btn.classList.toggle('is-done', order.indexOf(s) < curIdx);
      if (s === state.stage) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
    document.querySelectorAll('.stage-panel').forEach((p) => {
      p.classList.toggle('is-active', p.id === `panel-${state.stage}`);
      p.setAttribute('aria-hidden', p.id === `panel-${state.stage}` ? 'false' : 'true');
    });
  }

  function renderBefore() {
    document.getElementById('inp-name').value = state.visitorName;
    document.getElementById('inp-ticket').value = state.ticketCode;
    document.getElementById('pass-summary').textContent = `${state.visitorName} · Ticket ${state.ticketCode}`;

    document.getElementById('identity-grid').innerHTML = IDENTITIES.map((i) => `
      <button type="button" class="choice-btn ${state.identity === i.id ? 'is-selected' : ''}" data-identity="${i.id}" aria-pressed="${state.identity === i.id}">
        <strong>${i.name}</strong>
        <span>${i.desc}</span>
      </button>
    `).join('');

    const curIdent = IDENTITIES.find((i) => i.id === state.identity) || IDENTITIES[0];
    document.getElementById('followup-label').textContent = `Adaptive follow-up · ${curIdent.followupLabel}`;
    document.getElementById('followup-options').innerHTML = curIdent.followups.map((f) => `
      <button type="button" class="toggle-chip ${state.followup === f ? 'is-selected' : ''}" data-followup="${f}" aria-pressed="${state.followup === f}">${f}</button>
    `).join('');

    const times = [
      { v: 90, label: '90 min (Express)' },
      { v: 120, label: '2–2.5 hrs' },
      { v: 210, label: '3.5+ hrs' }
    ];
    document.getElementById('time-options').innerHTML = times.map((t) => `
      <button type="button" class="toggle-chip ${state.timeBudget === t.v ? 'is-selected' : ''}" data-time="${t.v}" aria-pressed="${state.timeBudget === t.v}">${t.label}</button>
    `).join('');

    document.getElementById('toggle-stepfree').classList.toggle('is-selected', state.stepFree);
    document.getElementById('toggle-stepfree').setAttribute('aria-pressed', String(state.stepFree));
    document.getElementById('toggle-quiet').classList.toggle('is-selected', state.quietPace);
    document.getElementById('toggle-quiet').setAttribute('aria-pressed', String(state.quietPace));

    const stops = state.planIds.map(byId).filter(Boolean);
    const totalMin = stops.reduce((acc, s) => acc + s.minutes, 0) + stops.length * 6;
    document.getElementById('plan-duration-badge').textContent = `Est. ${totalMin} min incl. breaks`;
    document.getElementById('plan-rationale').textContent =
      `Curated for a ${curIdent.name} exploring "${state.followup}"` +
      (state.stepFree ? ' · Step-free preference noted; route cues are unverified demo examples.' : '') +
      (state.quietPace ? ' · Quiet galleries & terrace rest included' : '') + '.';

    document.getElementById('before-plan-list').innerHTML = stops.map((s, idx) => `
      <div class="stop-item">
        <img class="stop-thumb" src="${s.img}" alt="${s.name}">
        <div class="stop-meta">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="stop-name">${idx + 1}. ${s.name}</span>
            ${eraBadgeHTML(s.era)}
          </div>
          <div class="stop-desc">${state.stepFree ? `Demo step-free cue (unverified): ${s.stepFreeCue}` : s.landmark}</div>
          <div style="display:flex;gap:6px;align-items:center;margin-top:2px;">
            <span class="pill ${crowdPillClass(s.crowd)}" style="padding:2px 8px;font-size:0.68rem;">Demo crowd: ${s.crowd}</span>
            <span class="stop-desc">${s.minutes}m stay · ${s.walkDist}</span>
          </div>
        </div>
        <button type="button" class="btn-ghost" data-swap-plan="${idx}" title="Swap this stop">Swap</button>
      </div>
    `).join('');
  }

  function renderMap() {
    const svg = document.getElementById('gem-map-svg');
    const stops = state.planIds.map(byId).filter(Boolean);
    const activeStop = stops[state.activeStopIdx] || stops[0];

    document.getElementById('map-access-tag').textContent = state.stepFree
      ? 'Step-free preference · unverified demo cues'
      : 'Route cues are demo-only';

    const pathPoints = stops.map((s) => `${s.x},${s.y}`).join(' ');
    const zones = `
      <rect x="16" y="16" width="568" height="288" rx="12" fill="#fffdf9" stroke="#d5c8b2" stroke-width="1.5" />
      <polygon points="36,268 152,44 268,268" fill="#f7eedf" stroke="#c9b492" />
      <rect x="282" y="34" width="282" height="114" rx="8" fill="#ebf1f8" stroke="#b6c9e0" />
      <rect x="282" y="164" width="282" height="122" rx="8" fill="#e9f3ee" stroke="#b4d2c5" />
      <text x="42" y="38" fill="#6f6558" font-size="9.5" font-weight="700" letter-spacing="1.2">ATRIUM &amp; GRAND STAIRCASE</text>
      <text x="296" y="52" fill="#1f3a5f" font-size="9.5" font-weight="700" letter-spacing="1.2">TUTANKHAMUN &amp; HORIZON DECK</text>
      <text x="296" y="182" fill="#2e6655" font-size="9.5" font-weight="700" letter-spacing="1.2">MIDDLE &amp; NEW KINGDOM GALLERIES</text>
      <g opacity="${state.stepFree ? '1' : '0.65'}">
        <rect x="248" y="142" width="26" height="18" rx="4" fill="#e9eff7" stroke="#1f3a5f" />
        <text x="261" y="154" text-anchor="middle" fill="#1f3a5f" font-size="9" font-weight="700">Lift B*</text>
        <rect x="468" y="142" width="26" height="18" rx="4" fill="#e9eff7" stroke="#1f3a5f" />
        <text x="481" y="154" text-anchor="middle" fill="#1f3a5f" font-size="9" font-weight="700">Lift C*</text>
      </g>
    `;

    const routeLine = stops.length > 1
      ? `<polyline points="${pathPoints}" fill="none" stroke="${state.stepFree ? '#1f3a5f' : '#a64b2a'}" stroke-width="3" stroke-dasharray="${state.stepFree ? '7 4' : 'none'}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" />`
      : '';

    const nodes = stops.map((s, idx) => {
      const era = ERAS[s.era];
      const isCur = activeStop && activeStop.id === s.id;
      const isDone = state.visitedIds.includes(s.id);
      return `
        <g data-map-stop="${idx}" role="button" tabindex="0" aria-label="Select stop ${idx + 1}: ${s.name}" style="cursor:pointer;">
          ${isCur ? `<circle class="beacon-ring" cx="${s.x}" cy="${s.y}" r="14" fill="none" stroke="${era.color}" stroke-width="2" />` : ''}
          ${isCur ? `<circle cx="${s.x}" cy="${s.y}" r="16" fill="${era.color}" opacity="0.16" />` : ''}
          <circle cx="${s.x}" cy="${s.y}" r="${isCur ? 11 : 8.5}" fill="${isDone ? '#2e6655' : era.color}" stroke="#fffdf9" stroke-width="2" />
        <text x="${s.x}" y="${s.y + 3.5}" text-anchor="middle" fill="#fffdf9" font-size="10" font-weight="700">${idx + 1}</text>
          <text x="${s.x}" y="${s.y + 23}" text-anchor="middle" fill="#1b1815" font-size="9.5" font-weight="700">${s.name.split(' ').slice(0, 2).join(' ')}</text>
        </g>
      `;
    }).join('');

    svg.innerHTML = zones + routeLine + nodes;
    document.getElementById('era-legend').innerHTML = Object.entries(ERAS)
      .map(([, e]) => `<span class="era-badge" style="color:${e.color}"><span class="era-dot"></span>${e.shape} ${e.label}</span>`)
      .join('');
    document.getElementById('map-route-list').innerHTML = stops.map((s, idx) => `
      <li class="${idx === state.activeStopIdx ? 'is-current' : ''}">
        <button type="button" data-select-stop="${idx}" aria-current="${idx === state.activeStopIdx ? 'step' : 'false'}">
          ${idx + 1}. ${s.name} · ${s.minutes} min. ${state.stepFree ? `Demo step-free cue (unverified): ${s.stepFreeCue}` : s.landmark}
        </button>
      </li>`).join('');
  }

  function renderDuring() {
    const stops = state.planIds.map(byId).filter(Boolean);
    if (state.activeStopIdx >= stops.length) state.activeStopIdx = Math.max(0, stops.length - 1);
    const active = stops[state.activeStopIdx];

    document.getElementById('during-gate-title').textContent = `Ticket ${state.ticketCode} · demo visit`;
    document.getElementById('during-progress-pill').textContent = `${state.visitedIds.length} / ${stops.length} visited`;

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mode === state.navMode);
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.navMode));
    });

    const adaptSlot = document.getElementById('adapt-banner-slot');
    adaptSlot.innerHTML = state.lastAdaptation
      ? `<div class="adapt-banner"><span><strong>Adapted:</strong> ${state.lastAdaptation}</span><button type="button" class="btn-ghost" id="btn-clear-adapt" style="padding:3px 7px;">OK</button></div>`
      : '';
    const clearAdapt = document.getElementById('btn-clear-adapt');
    if (clearAdapt) clearAdapt.addEventListener('click', () => { state.lastAdaptation = ''; saveState(); renderDuring(); });

    renderMap();
    if (!active) return;

    document.getElementById('active-stop-img').src = active.img;
    document.getElementById('active-stop-img').alt = active.name;
    document.getElementById('active-stop-era').innerHTML = eraBadgeHTML(active.era);
    const crowdEl = document.getElementById('active-stop-crowd');
    crowdEl.className = `pill ${crowdPillClass(active.crowd)}`;
    crowdEl.textContent = `Demo crowd: ${active.crowd} · ~${active.minutes}m`;
    document.getElementById('active-stop-title').textContent = active.name;
    document.getElementById('active-turn-cue').textContent = `${state.stepFree ? 'Demo step-free cue (unverified): ' : 'Suggested landmark (demo): '}${state.stepFree ? active.stepFreeCue : active.landmark}`;
    document.getElementById('active-walk-dist').textContent = active.walkDist;
    document.getElementById('active-stop-story').textContent = active.story;
    document.getElementById('active-artifacts-row').innerHTML = active.artifacts
      .map((art) => `<span class="pill" style="font-size:0.71rem;">${art}</span>`).join('');

    const isLiked = state.likedIds.includes(active.id);
    document.getElementById('btn-like-stop').textContent = isLiked ? 'Liked' : 'Like this stop';

    const questDone = state.completedQuests.includes(active.id);
    const pct = Math.round((state.completedQuests.length / Math.max(1, stops.length)) * 100);
    const modeBox = document.getElementById('mode-detail-box');

    if (state.navMode === 'regular') {
      modeBox.innerHTML = `
        <div class="quest-box">
          <span class="eyebrow">Regular guide · your pace</span>
          <p class="card-sub">Use these illustrative landmark cues if helpful, or explore freely. Switch modes, skip a stop, or change your plan at any time.</p>
        </div>
      `;
    } else if (state.navMode === 'single') {
      const wrongIdx = state.wrongGuesses[active.id];
      modeBox.innerHTML = `
        <div class="quest-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="eyebrow">Optional Horus riddle · +${active.quest.points} pts</span>
            <span class="pill pill-gold">${state.completedQuests.length}/${stops.length} Solved</span>
          </div>
          <div class="stop-name">${active.quest.title}</div>
          <p class="card-sub">${active.quest.prompt}</p>
          <div class="riddle-options">
            ${active.quest.options.map((opt, idx) => {
              const cls = questDone && idx === active.quest.answer ? 'is-correct'
                : wrongIdx === idx ? 'is-wrong' : '';
              return `<button type="button" class="riddle-btn ${cls}" data-riddle-opt="${idx}" ${questDone ? 'disabled' : ''}>${opt}</button>`;
            }).join('')}
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    } else {
      const squad = state.groupType === 'friends'
        ? state.groupMembers
        : ['Nour (You)', 'Laila (Cairo)', 'Kenji (Tokyo)', 'Maya (Alex)'];
      modeBox.innerHTML = `
        <div class="quest-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="eyebrow">Group mode · simulated demo</span>
            <div class="toggle-row">
              <button type="button" class="toggle-chip ${state.groupType === 'friends' ? 'is-selected' : ''}" data-gtype="friends">Friends Code</button>
              <button type="button" class="toggle-chip ${state.groupType === 'community' ? 'is-selected' : ''}" data-gtype="community">Community Match</button>
            </div>
          </div>
          ${state.groupType === 'friends' ? `
            <div style="display:flex;gap:8px;align-items:center;">
              <input class="input" id="inp-group-code" value="${state.groupCode}" style="padding:6px 10px;font-size:0.8rem;max-width:160px;" aria-label="Friends group code">
              <button type="button" class="btn-ghost" id="btn-join-room">Save demo code</button>
            </div>
          ` : `<p class="card-sub">Community matching is simulated in this demo; no visitors are connected.</p>`}
          <div class="avatar-stack">
            ${squad.map((m) => `<span class="member-chip"><span class="member-dot"></span>${m}</span>`).join('')}
          </div>
          <div class="stop-name">Shared Quest: ${active.quest.title} (+${active.quest.points + 15} pts)</div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, pct + 25)}%"></div></div>
          <div class="btn-row">
            <button type="button" class="btn-teal" id="btn-complete-group-quest" ${questDone ? 'disabled' : ''}>
              ${questDone ? 'Shared quest completed' : 'Complete shared quest together'}
            </button>
          </div>
        </div>
      `;
    }

    const gQuestBtn = document.getElementById('btn-complete-group-quest');
    if (gQuestBtn) {
      gQuestBtn.addEventListener('click', () => {
        if (!state.completedQuests.includes(active.id)) {
          state.completedQuests.push(active.id);
          state.points += active.quest.points + 15;
          saveState();
          renderAll();
          showHorus('Squad Victory!', active.quest.title, `Your group solved the quest together (+${active.quest.points + 15} loyalty pts).`);
        }
      });
    }

    const syncRoom = document.getElementById('btn-join-room');
    if (syncRoom) {
      syncRoom.addEventListener('click', () => {
        const val = (document.getElementById('inp-group-code')?.value || 'HORUS-47').trim().toUpperCase();
        state.groupCode = val || 'HORUS-47';
        saveState();
        showHorus('Demo room saved', `Room ${state.groupCode}`, 'This simulated room code is saved in this browser; no other visitors are connected.');
      });
    }

    document.getElementById('during-stop-list').innerHTML = stops.map((s, idx) => {
      const done = state.visitedIds.includes(s.id);
      return `
        <div class="stop-item ${idx === state.activeStopIdx ? 'is-current' : ''} ${done ? 'is-visited' : ''}" data-select-stop="${idx}" role="button" tabindex="0" aria-label="Select stop ${idx + 1}: ${s.name}" aria-current="${idx === state.activeStopIdx ? 'step' : 'false'}">
          <img class="stop-thumb" src="${s.img}" alt="" style="width:46px;height:36px;">
          <div class="stop-meta">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="stop-name">${done ? 'Visited · ' : idx + 1 + '.'} ${s.name}</span>
              ${eraBadgeHTML(s.era)}
            </div>
          </div>
          <span class="pill">${done ? 'Visited' : s.minutes + 'm'}</span>
        </div>
      `;
    }).join('');
  }

  function renderAfter() {
    const visited = (state.visitedIds.length ? state.visitedIds : state.planIds.slice(0, 2)).map(byId).filter(Boolean);
    document.getElementById('stat-visited').textContent = visited.length;
    document.getElementById('stat-quests').textContent = state.completedQuests.length;
    document.getElementById('stat-points').textContent = state.points;
    document.getElementById('rewards-balance-pill').textContent = `${state.points} pts available`;

    const tier = state.points >= 200 ? 'Guardian of Horus' : state.points >= 120 ? 'Royal Scribe' : 'Explorer Initiate';
    document.getElementById('loyalty-tier-title').textContent = `Tier: ${tier}`;
    document.getElementById('loyalty-tier-bar').style.width = `${Math.min(100, Math.round((state.points / 220) * 100))}%`;

    const earnedEras = [...new Set(visited.map((v) => v.era))];
    document.getElementById('earned-stamps-row').innerHTML =
      `<span class="stop-desc" style="align-self:center;">Era Stamps Earned:</span>` +
      earnedEras.map((e) => eraBadgeHTML(e)).join('');

    document.getElementById('after-visited-list').innerHTML = visited.map((s) => {
      const liked = state.likedIds.includes(s.id);
      return `
        <div class="stop-item">
          <img class="stop-thumb" src="${s.img}" alt="${s.name}" style="width:52px;height:40px;">
          <div class="stop-meta">
            <span class="stop-name">${s.name}</span>
            ${eraBadgeHTML(s.era)}
          </div>
          <button type="button" class="toggle-chip ${liked ? 'is-selected' : ''}" data-toggle-like="${s.id}">
            ${liked ? 'Liked' : 'Like'}
          </button>
        </div>
      `;
    }).join('');

    document.querySelectorAll('.star-row').forEach((row) => {
      const key = row.dataset.ratingKey;
      const val = state.ratings[key] || 5;
      row.innerHTML = [1, 2, 3, 4, 5].map((n) => `
        <button type="button" class="star-btn ${n <= val ? 'is-on' : ''}" data-rate-key="${key}" data-rate-val="${n}" aria-label="${n} out of 5" aria-pressed="${n === val}">${n}/5</button>
      `).join('');
    });

    document.getElementById('inp-feedback').value = state.feedbackNote;
    document.getElementById('btn-submit-feedback').textContent = state.feedbackSaved ? 'Feedback saved' : 'Submit Feedback (+30 pts)';

    document.getElementById('rewards-grid').innerHTML = REWARDS.map((r) => {
      const redeemed = state.redeemedIds.includes(r.id);
      const canAfford = state.points >= r.cost;
      return `
        <div class="reward-card">
          <div>
            <span class="pill pill-gold" style="margin-bottom:6px;">${r.cost} pts</span>
            <div class="stop-name">${r.title}</div>
            <p class="stop-desc" style="margin-top:4px;">${r.desc}</p>
          </div>
          ${redeemed
            ? `<span class="voucher-code">${r.code}</span>`
            : `<button type="button" class="btn-teal" data-redeem="${r.id}" ${!canAfford ? 'disabled' : ''}>${canAfford ? 'Redeem Now' : `Need ${r.cost - state.points} pts`}</button>`}
        </div>
      `;
    }).join('');

    document.getElementById('redeemed-log').innerHTML = state.redeemedIds.length
      ? `<span class="stop-desc" style="color:var(--sage);font-weight:600;">Demo voucher codes saved in this browser; redemption is not connected to GEM.</span>`
      : `<span class="stop-desc">Complete stops and Horus riddles in Stage 2 to unlock demo voucher codes.</span>`;
  }

  function renderNextVisit() {
    const recs = buildPlan(true).map(byId).filter(Boolean);
    const likedNames = state.likedIds.map((id) => byId(id)?.name).filter(Boolean);
    const likedEras = new Set(state.likedIds.map((id) => byId(id)?.era).filter(Boolean));
    document.getElementById('next-visit-rationale').textContent = likedNames.length
      ? `Because you liked ${likedNames.slice(0, 2).join(' & ')} on Visit #${state.visitNumber}, Horus filtered out visited galleries and curated fresh experiences that deepen your favorite eras.`
      : `Using your ${state.identity} profile and Visit #${state.visitNumber} history, Horus picked brand-new galleries you haven’t explored yet.`;

    document.getElementById('next-visit-grid').innerHTML = recs.map((s) => {
      const reason = likedEras.has(s.era) ? `Matches your liked ${ERAS[s.era].label}` : `Unexplored ${state.identity} pick`;
      return `
        <div class="photo-card">
          <img src="${s.img}" alt="${s.name}">
          <div class="photo-card-body">
            <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              ${eraBadgeHTML(s.era)}
              <span class="pill" style="font-size:0.68rem;">${s.minutes}m</span>
            </div>
            <div class="stop-name">${s.name}</div>
            <p class="stop-desc">${s.story}</p>
            <span class="pill pill-teal" style="margin-top:auto;font-size:0.69rem;">${reason}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderAll() {
    renderHeader();
    renderBefore();
    renderDuring();
    renderAfter();
    renderNextVisit();
  }

  /* =========================================================================
     INTERACTION HANDLERS
     ========================================================================= */
  let shuffleCount = 0;

  document.addEventListener('click', (e) => {
    const stageBtn = e.target.closest('[data-stage]');
    if (stageBtn) {
      stopAudio();
      state.stage = stageBtn.dataset.stage;
      saveState();
      renderAll();
      return;
    }

    const idBtn = e.target.closest('[data-identity]');
    if (idBtn) {
      state.identity = idBtn.dataset.identity;
      const ident = IDENTITIES.find((i) => i.id === state.identity);
      state.followup = ident.followups[0];
      state.planIds = buildPlan(false);
      saveState();
      renderAll();
      return;
    }

    const fBtn = e.target.closest('[data-followup]');
    if (fBtn) {
      state.followup = fBtn.dataset.followup;
      state.planIds = buildPlan(false);
      saveState();
      renderAll();
      return;
    }

    const tBtn = e.target.closest('[data-time]');
    if (tBtn) {
      state.timeBudget = Number(tBtn.dataset.time);
      state.planIds = buildPlan(false);
      saveState();
      renderAll();
      return;
    }

    const swapBtn = e.target.closest('[data-swap-plan]');
    if (swapBtn) {
      const idx = Number(swapBtn.dataset.swapPlan);
      const alt = ATTRACTIONS.find((a) => !state.planIds.includes(a.id));
      if (alt) {
        state.planIds[idx] = alt.id;
        saveState();
        renderAll();
        showHorus('Plan Customized', `Swapped in ${alt.name}`, 'Your pre-visit route stays flexible—adjust any stop before arrival.');
      }
      return;
    }

    const modeBtn = e.target.closest('[data-mode]');
    if (modeBtn) {
      state.navMode = modeBtn.dataset.mode;
      saveState();
      renderAll();
      if (state.navMode === 'single') {
        showHorus('Single Gamified Mode', 'Horus Riddles Active', 'Answer the artifact riddle at each gallery to earn bonus loyalty points.');
      } else if (state.navMode === 'group') {
        showHorus('Group mode · demo', 'Explore together', 'Group play is simulated here; no visitors are connected.');
      }
      return;
    }

    const gBtn = e.target.closest('[data-gtype]');
    if (gBtn) {
      state.groupType = gBtn.dataset.gtype;
      saveState();
      renderAll();
      return;
    }

    const riddleBtn = e.target.closest('[data-riddle-opt]');
    if (riddleBtn) {
      const stops = state.planIds.map(byId).filter(Boolean);
      const active = stops[state.activeStopIdx];
      if (!active || state.completedQuests.includes(active.id)) return;
      const picked = Number(riddleBtn.dataset.riddleOpt);
      if (picked === active.quest.answer) {
        state.completedQuests.push(active.id);
        delete state.wrongGuesses[active.id];
        state.points += active.quest.points;
        saveState();
        renderAll();
        showHorus('Correct! Horus Stamp Earned', active.quest.title, `You earned +${active.quest.points} loyalty points toward GEM rewards.`);
      } else {
        state.wrongGuesses[active.id] = picked;
        saveState();
        renderDuring();
        showHorus('Horus Hint', 'Try Another Answer', active.story);
      }
      return;
    }

    const stopSel = e.target.closest('[data-select-stop], [data-map-stop]');
    if (stopSel) {
      stopAudio();
      state.activeStopIdx = Number(stopSel.dataset.selectStop ?? stopSel.dataset.mapStop);
      saveState();
      renderAll();
      return;
    }

    const likeToggle = e.target.closest('[data-toggle-like]');
    if (likeToggle) {
      const id = likeToggle.dataset.toggleLike;
      if (state.likedIds.includes(id)) state.likedIds = state.likedIds.filter((x) => x !== id);
      else state.likedIds.push(id);
      saveState();
      renderAll();
      return;
    }

    const rateBtn = e.target.closest('[data-rate-key]');
    if (rateBtn) {
      state.ratings[rateBtn.dataset.rateKey] = Number(rateBtn.dataset.rateVal);
      saveState();
      renderAfter();
      return;
    }

    const redeemBtn = e.target.closest('[data-redeem]');
    if (redeemBtn) {
      const reward = REWARDS.find((r) => r.id === redeemBtn.dataset.redeem);
      if (reward && !state.redeemedIds.includes(reward.id) && state.points >= reward.cost) {
        state.points -= reward.cost;
        state.redeemedIds.push(reward.id);
        saveState();
        renderAll();
        showHorus('Voucher Unlocked', `${reward.title} · ${reward.code}`, 'Saved to your account for immediate use at GEM.');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target.closest('[data-map-stop], .stop-item[data-select-stop]');
    if (!target) return;
    e.preventDefault();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  document.getElementById('btn-audio-toggle').addEventListener('click', () => {
    const bar = document.getElementById('audio-bar');
    if (audioPlaying) {
      stopAudio();
      return;
    }
    audioPlaying = true;
    bar.classList.add('is-playing');
    document.getElementById('btn-audio-toggle').textContent = 'Pause';
    document.getElementById('btn-audio-toggle').setAttribute('aria-pressed', 'true');
    audioInterval = setInterval(() => {
      audioSec = Math.max(0, audioSec - 1);
      document.getElementById('audio-status').textContent = `Demo timer · 0:${String(audioSec).padStart(2, '0')}`;
      if (audioSec === 0) stopAudio();
    }, 1000);
  });

  document.getElementById('inp-name').addEventListener('input', (e) => {
    state.visitorName = e.target.value || 'Visitor';
    saveState();
    renderHeader();
    document.getElementById('pass-summary').textContent = `${state.visitorName} · Ticket ${state.ticketCode}`;
  });

  document.getElementById('inp-ticket').addEventListener('input', (e) => {
    state.ticketCode = e.target.value || 'GEM-TICKET';
    saveState();
    document.getElementById('pass-summary').textContent = `${state.visitorName} · Ticket ${state.ticketCode}`;
  });

  document.getElementById('toggle-stepfree').addEventListener('click', () => {
    state.stepFree = !state.stepFree;
    state.planIds = buildPlan(false);
    saveState();
    renderAll();
  });

  document.getElementById('toggle-quiet').addEventListener('click', () => {
    state.quietPace = !state.quietPace;
    state.planIds = buildPlan(false);
    saveState();
    renderAll();
  });

  document.getElementById('btn-generate-plan').addEventListener('click', () => {
    shuffleCount += 1;
    state.planIds = buildPlan(false, shuffleCount);
    saveState();
    renderAll();
  });

  document.getElementById('btn-start-visit').addEventListener('click', () => {
    state.stage = 'during';
    state.activeStopIdx = 0;
    state.lastAdaptation = '';
    saveState();
    renderAll();
    showHorus('Demo visit started', `Welcome, ${state.visitorName.split(' ')[0]}`,
      'Your suggested route is ready. Explore at your own pace, switch modes, or change the plan whenever you like.');
  });

  document.getElementById('btn-complete-stop').addEventListener('click', () => {
    stopAudio();
    const stops = state.planIds.map(byId).filter(Boolean);
    const cur = stops[state.activeStopIdx];
    if (!cur) return;
    if (!state.visitedIds.includes(cur.id)) {
      state.visitedIds.push(cur.id);
      if (!state.allTimeVisitedIds.includes(cur.id)) state.allTimeVisitedIds.push(cur.id);
      state.points += 50;
    }
    if (state.activeStopIdx < stops.length - 1) {
      state.activeStopIdx += 1;
      const next = stops[state.activeStopIdx];
      showHorus('Next Landmark', `Proceed to ${next.name}`, next.landmark);
    } else {
      showHorus('Route Complete!', 'All Planned Galleries Explored', 'Proceed to After Visit to redeem rewards and unlock Visit #2.');
    }
    saveState();
    renderAll();
  });

  document.getElementById('btn-like-stop').addEventListener('click', () => {
    const cur = byId(state.planIds[state.activeStopIdx]);
    if (!cur) return;
    if (state.likedIds.includes(cur.id)) state.likedIds = state.likedIds.filter((x) => x !== cur.id);
    else state.likedIds.push(cur.id);
    saveState();
    renderAll();
  });

  document.getElementById('btn-mood-bored').addEventListener('click', () => {
    stopAudio();
    const alt = ATTRACTIONS.find((a) => !state.planIds.includes(a.id) && a.era !== 'rest') || byId('conservation-window');
    if (alt) {
      state.planIds[state.activeStopIdx] = alt.id;
      state.lastAdaptation = `Swapped in "${alt.name}" (high-engagement hidden gem)`;
      saveState();
      renderAll();
      showHorus('Adaptive Route · Bored Trigger', `Try ${alt.name}`, 'Horus swapped your current stop for an interactive behind-the-scenes gem.');
    }
  });

  document.getElementById('btn-mood-crowded').addEventListener('click', () => {
    stopAudio();
    const calm = ATTRACTIONS.find((a) => a.crowd === 'Calm' && !state.planIds.includes(a.id)) || byId('middle-kingdom');
    if (calm) {
      state.planIds[state.activeStopIdx] = calm.id;
      state.lastAdaptation = `Rerouted away from crowds to calm "${calm.name}"`;
      saveState();
      renderAll();
      showHorus('A calmer demo suggestion', `Consider ${calm.name}`, 'This is a suggested alternative based on your request, not live crowd data.');
    }
  });

  document.getElementById('btn-mood-break').addEventListener('click', () => {
    stopAudio();
    const terraceId = 'pyramids-terrace';
    if (!state.planIds.includes(terraceId)) state.planIds.splice(state.activeStopIdx, 0, terraceId);
    else state.activeStopIdx = state.planIds.indexOf(terraceId);
    state.lastAdaptation = 'Inserted 15m Pyramids View Café & Quiet Terrace pause';
    saveState();
    renderAll();
    showHorus('Quiet Recharge Added', 'Pyramids View Café & Terrace', 'Take a 15-minute shaded rest facing the Giza Pyramids.');
  });

  document.getElementById('btn-mood-short').addEventListener('click', () => {
    if (state.planIds.length > 2) {
      const removed = byId(state.planIds.pop());
      state.lastAdaptation = `Trimmed "${removed?.name || 'last stop'}" to save ~25 minutes`;
      saveState();
      renderAll();
      showHorus('Time Budget Rebalanced', 'Express Route Active', 'Trimmed your final stop so you finish comfortably on time.');
    }
  });

  document.getElementById('btn-skip-stop').addEventListener('click', () => {
    stopAudio();
    if (state.activeStopIdx < state.planIds.length - 1) {
      state.activeStopIdx += 1;
      saveState();
      renderAll();
    }
  });

  document.getElementById('btn-finish-visit').addEventListener('click', () => {
    stopAudio();
    state.stage = 'after';
    saveState();
    renderAll();
  });

  document.getElementById('btn-submit-feedback').addEventListener('click', () => {
    state.feedbackNote = document.getElementById('inp-feedback').value.trim();
    if (!state.feedbackSaved) {
      state.feedbackSaved = true;
      state.points += 30;
    }
    saveState();
    renderAll();
    showHorus('Feedback Recorded', '+30 Loyalty Points Added', 'Your ratings will personalize your next GEM visit.');
  });

  document.getElementById('btn-go-next-visit').addEventListener('click', () => {
    state.stage = 'next';
    saveState();
    renderAll();
  });

  document.getElementById('btn-back-after').addEventListener('click', () => {
    state.stage = 'after';
    saveState();
    renderAll();
  });

  document.getElementById('btn-launch-return-visit').addEventListener('click', () => {
    state.visitNumber += 1;
    state.planIds = buildPlan(true);
    state.visitedIds = [];
    state.activeStopIdx = 0;
    state.lastAdaptation = '';
    state.stage = 'during';
    saveState();
    renderAll();
    showHorus(`Welcome Back · Visit #${state.visitNumber}`, 'All-New GEM Route Loaded', 'Skipping previously visited halls and guiding you to fresh discoveries.');
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    stopAudio();
    state = defaultState();
    saveState();
    renderAll();
    showHorus('Demo Reset', 'Ready for a Fresh Walkthrough', 'Start at Stage 1 or jump to any stage in the top stepper.');
  });

  // Optional ?demoScene= presets for clean journey walkthrough capture
  const demoScene = new URLSearchParams(window.location.search).get('demoScene');
  if (demoScene) {
    state = defaultState();
    if (demoScene === 'during-map') {
      state.stage = 'during';
      state.stepFree = true;
      state.activeStopIdx = 0;
    } else if (demoScene === 'during-quest') {
      state.stage = 'during';
      state.navMode = 'single';
      state.visitedIds = ['ramses-atrium'];
      state.allTimeVisitedIds = ['ramses-atrium'];
      state.likedIds = ['ramses-atrium'];
      state.activeStopIdx = 1;
      state.points = 100;
    } else if (demoScene === 'during-adapt') {
      state.stage = 'during';
      state.navMode = 'group';
      state.visitedIds = ['ramses-atrium', 'grand-staircase'];
      state.allTimeVisitedIds = ['ramses-atrium', 'grand-staircase'];
      state.likedIds = ['ramses-atrium', 'tut-galleries'];
      state.completedQuests = ['ramses-atrium', 'grand-staircase'];
      state.planIds[2] = 'conservation-window';
      state.activeStopIdx = 2;
      state.points = 205;
      state.lastAdaptation = 'Swapped in an illustrative conservation stop';
    } else if (demoScene === 'after') {
      state.stage = 'after';
      state.visitedIds = ['ramses-atrium', 'grand-staircase', 'conservation-window'];
      state.allTimeVisitedIds = ['ramses-atrium', 'grand-staircase', 'conservation-window'];
      state.likedIds = ['ramses-atrium', 'conservation-window'];
      state.completedQuests = ['ramses-atrium', 'grand-staircase'];
      state.points = 175;
      state.redeemedIds = ['shop-15'];
      state.feedbackSaved = true;
    } else if (demoScene === 'next') {
      state.stage = 'next';
      state.visitedIds = ['ramses-atrium', 'grand-staircase', 'conservation-window'];
      state.allTimeVisitedIds = ['ramses-atrium', 'grand-staircase', 'conservation-window'];
      state.likedIds = ['ramses-atrium', 'conservation-window'];
      state.completedQuests = ['ramses-atrium', 'grand-staircase'];
      state.points = 175;
    }
  }

  renderAll();
  if (demoScene === 'during-adapt') {
    showHorus('A different demo suggestion', 'Consider the conservation stop', 'This illustrative alternative is yours to explore or skip.');
  }
})();
