/* Service worker MedSoc Permata Camar
   - Rangkaian dahulu (network-first): setiap kali dibuka, sentiasa ambil versi TERKINI dari pelayan.
   - Simpanan cache hanya sebagai sandaran bila tiada internet.
   - Tiada butang "update": halaman semak version.json dan muat semula sendiri. */
const CACHE = 'medsoc-camar';
const CORE = ['./', './index.html', './config.js', './engine.js', './decode.js', './drive.js', './arkib.js', './teks.js', './ai.js', './alat.js', './sejarah.js', './nametag.js', './manifest.webmanifest',
  './aset/logo-camar.png', './aset/khat-camar-maroon.svg', './aset/app/icon-192.png', './aset/app/icon-512.png', './aset/lib/jspdf.umd.min.js'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).catch(() => {}));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // Google Drive dsb: terus ke rangkaian
  if (url.pathname.endsWith('/version.json')) return;        // sentiasa rangkaian
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
