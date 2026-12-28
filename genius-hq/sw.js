/* GENIUS DIGITAL HQ. Fail aset bercap (?h=…) tidak pernah berubah, jadi ia terus dibuka dari simpanan peranti.
   Kod aplikasi: internet dahulu supaya sentiasa versi terkini, tetapi kalau internet lambat (3 saat) atau tiada, guna simpanan. */
const CACHE = 'genius-hq', ASET = 'genius-aset';
const TERAS = ['./', './index.html', './app.js', './awan.js', './gaya.css', './manifest.webmanifest', './logo-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(TERAS)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => { await self.clients.claim(); const c = await caches.open(CACHE); for (const k of await c.keys()) if (new URL(k.url).pathname.includes('/aset/')) await c.delete(k); })()));
const simpan = (n, q, r, lama) => { if (r.status !== 200) return; const s = r.clone(); caches.open(n).then(async c => { if (lama) { const p = new URL(q.url).pathname; for (const k of await c.keys()) if (new URL(k.url).pathname === p) await c.delete(k); } await c.put(q, s); }).catch(() => {}); };
const lamaDulu = async q => (await caches.match(q, { cacheName: CACHE, ignoreSearch: true })) || (q.mode === 'navigate' ? caches.match('./index.html') : null);
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json') || q.headers.has('range')) return;
  if (u.pathname.includes('/aset/') && u.searchParams.has('h')) { e.respondWith(caches.match(q, { cacheName: ASET }).then(r => r || fetch(q).then(r => { simpan(ASET, q, r, 1); return r; }))); return; }
  const net = fetch(q, u.pathname.includes('/aset/') ? {} : { cache: 'no-cache' }).then(r => { simpan(CACHE, q, r); return r; });
  e.respondWith(Promise.race([net.catch(() => null), new Promise(r => setTimeout(r, 3000)).then(() => lamaDulu(q))]).then(r => r || net.catch(async () => (await lamaDulu(q)) || Response.error())));
});
