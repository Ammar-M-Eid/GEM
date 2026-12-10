'use strict';

const CACHE_NAME = 'horus-gem-shell-v15';
const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './style.css',
  './journey.css',
  './previsit.css',
  './during-visit.css',
  './visitor-story.css',
  './shell.css',
  './visit-mvp.css',
  './visit-profile.js',
  './play-sessions.js',
  './maps.js',
  './atlas.js',
  './navigation.js',
  './portrait-assets.js',
  './journey-ui.js',
  './floor-stack.js',
  './walk-motion.js',
  './atlas-ui.js',
  './guide.js',
  './previsit-data.js',
  './previsit.js',
  './previsit-group.js',
  './egyptian-twin.js',
  './during-visit.js',
  './visitor-story.js',
  './app.js',
  './media/demo-poster.jpg',
  './media/gem-atrium.jpg',
  './media/gem-blueprint-access.webp',
  './media/gem-blueprint-boats.webp',
  './media/gem-blueprint-campus.webp',
  './media/gem-blueprint-exits.webp',
  './media/gem-blueprint-galleries.webp',
  './media/gem-blueprint-main-building.webp',
  './media/gem-blueprint-tutankhamun.webp',
  './media/gem-exhibition-hall.jpg',
  './media/gem-facade-night.jpg',
  './media/gem-facade.jpg',
  './media/gem-galleries.jpg',
  './media/gem-interior-statues.jpg',
  './media/gem-map-campus.webp',
  './media/gem-map-exits.webp',
  './media/gem-map-gates.webp',
  './media/gem-obelisk-plaza.jpg',
  './media/gem-staircase-arch.jpg',
  './media/gem-staircase-statues.jpg',
  './media/gem-wordmark.webp',
  './media/guide-amenhotep.webp',
  './media/guide-falcon.webp',
  './media/guide-hapi.webp',
  './media/guide-hatshepsut.webp',
  './media/guide-khufu.webp',
  './media/guide-merenptah.webp',
  './media/guide-ramses.webp',
  './media/guide-sekhmet.webp',
  './media/guide-tutankhamun.webp',
  './media/horus-falcon-companion.png',
  './media/horus-visit-planner.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('horus-gem-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || (url.pathname.endsWith('.json') || /\/api\//.test(url.pathname))) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  const isCode = /\.(js|css|html)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
