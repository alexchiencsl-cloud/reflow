const VERSION = 'reflow-v7.2.2';
const SHELL = [
  './',
  './index.html',
  './app.css?v=7.2.2',
  './app.js?v=7.2.2',
  './manifest.webmanifest',
  './assets/cover-960.avif',
  './assets/cover-960.webp',
  './icons/192.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== VERSION) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // HTML, JS, CSS: Network-First so GitHub Pages updates apply immediately (offline falls back to cache)
  const isCode = req.mode === 'navigate' || url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname.endsWith('.html');
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            const cacheKey = req.mode === 'navigate' ? './index.html' : req;
            caches.open(VERSION).then(cache => cache.put(cacheKey, copy));
          }
          return res;
        })
        .catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req))
    );
    return;
  }

  // Static images & icons: Cache-First
  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(cache => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
