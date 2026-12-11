// Daily service worker. BUMP CACHE_NAME ON EVERY DEPLOY (Handbook 5.3).
const CACHE_NAME = 'daily-v1';
const ASSETS = ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;       // never touch Worker calls
  const isImg = /\.(png|ico|jpg|svg)$/.test(url.pathname);
  if (isImg) { e.respondWith(caches.match(req).then(r => r || fetch(req))); return; }  // cache-first for icons
  e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req)));  // network-first for HTML
});
