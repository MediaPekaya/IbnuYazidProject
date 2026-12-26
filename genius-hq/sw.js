/* GENIUS DIGITAL HQ: rangkaian dahulu, jadi aplikasi yang dipasang sentiasa dapat versi terkini.
   Simpanan cache hanya untuk bila tiada internet. */
const CACHE = 'genius-hq';
const TERAS = ['./', './index.html', './app.js', './awan.js', './gaya.css', './manifest.webmanifest', './logo-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(TERAS)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json') || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(q, { cache: 'no-cache' }).then(r => { if (r.ok) { const s = r.clone(); caches.open(CACHE).then(c => c.put(q, s)); } return r; })
    .catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
