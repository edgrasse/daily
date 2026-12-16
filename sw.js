// Daily service worker. BUMP CACHE_NAME ON EVERY DEPLOY (Handbook 5.3).
//  - HTML page and manifest: network-first (always the newest copy; cache only if offline)
//  - Icons: cache-first
//  - Worker / database calls (other origins) are never touched
const CACHE_NAME = 'daily-v4';
const ICONS = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];   // the manifest is deliberately NOT pre-cached

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ICONS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/\.(png|ico|jpg|jpeg|svg)$/i.test(url.pathname)) {                      // icons: cache-first
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(CACHE_NAME).then(ch => ch.put(req, c)); return res; })));
    return;
  }
  e.respondWith(                                                              // page, manifest, everything else: network-first
    fetch(req).then(res => { const c = res.clone(); caches.open(CACHE_NAME).then(ch => ch.put(req, c)); return res; })
      .catch(() => caches.match(req))
  );
});
