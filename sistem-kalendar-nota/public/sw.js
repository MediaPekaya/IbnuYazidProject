/* Simpanan peranti dahulu: aplikasi dibuka terus daripada peranti dan tidak pernah menunggu internet.
   fail.json menyenaraikan setiap fail versi ini dengan cincangnya. Kemas kini hanya memuat turun fail yang berubah, disahkan satu demi satu,
   dan digunakan serentak pada pembukaan seterusnya selepas semuanya lengkap; jika internet terputus, versi sekarang terus digunakan. */
const V = '20261231042750'; /* dicop oleh terbit.sh: pelayar mengesan versi baharu daripada fail ini walaupun laman gagal dibuka */
const ISI = 'kn-isi', META = 'kn-meta', LANGKAU = /^\/(__\/|api(\/|$)|sw\.js$|robots\.txt$|(version|apk|fail)\.json$)/, BERAT = /\.(webp|woff2|mp3|png)$|\/(html2canvas-pro|jspdf)/;
const kunci = (p, m) => `/isi/${m.f[p]}${/\.(js|html)$/.test(p) ? m.k : ''}.${p.split('.').pop()}`;
const baca = async (n) => (await (await caches.open(META)).match('/' + n))?.json() ?? null, tulis = async (n, o) => (await caches.open(META)).put('/' + n, new Response(JSON.stringify(o))), padam = async (n) => (await caches.open(META)).delete('/' + n);
const cincang = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 10).map((x) => x.toString(16).padStart(2, '0')).join('');
const semuaTab = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true }), siar = async (d) => { for (const c of await semuaTab()) c.postMessage(d); };
/** simpan jika isinya tepat seperti dalam fail.json */
async function simpan(p, m, r) {
  const b = await r.arrayBuffer(); if ((await cincang(b)) !== m.f[p]) return false; const h = new Headers(r.headers); for (const x of ['content-encoding', 'content-length', 'vary', 'set-cookie']) h.delete(x);
  await (await caches.open(ISI)).put(kunci(p, m), new Response(b, { status: 200, headers: h })); return true;
}
/* simpanan versi terdahulu (kn-5 dan sebelumnya): gambar dan fon yang sudah ada tidak dimuat turun semula */
const LAMA = /^kn-\d+$/; const lama = async (p) => { for (const n of await caches.keys()) if (LAMA.test(n)) { const a = await (await caches.open(n)).match('/' + p, { ignoreSearch: true, ignoreVary: true }); if (a) return a; } return null; };
async function ambil(p, m) { if (BERAT.test(p)) { const a = await lama(p); if (a && (await simpan(p, m, a))) return; } const r = await fetch('/' + p, { cache: 'no-cache' }); if (!r.ok || !(await simpan(p, m, r))) throw new Error('belum sepadan: ' + p); }
/** muat turun fail yang belum ada; selamat disambung selepas terputus */
async function muat(m, pilih, lapor, had = 1 / 0) {
  const ada = new Set((await (await caches.open(ISI)).keys()).map((r) => new URL(r.url).pathname)), semua = Object.keys(m.f).filter(pilih), L = semua.filter((p) => !ada.has(kunci(p, m))), jumlah = semua.length, t = Date.now(); let i = 0, siap = jumlah - L.length, gagal = null;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length && !gagal && Date.now() - t < had) { try { await ambil(L[i++], m); siap++; lapor?.(siap, jumlah); } catch (e) { gagal = e; } } }));
  if (gagal) throw gagal; return siap === jumlah;
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const m = await (await fetch('/fail.json?' + V, { cache: 'no-store' })).json(); if (m.v !== V) throw new Error('versi sedang bertukar'); await muat(m, (p) => !BERAT.test(p));
  await tulis((await baca('kini')) ? 'bakal' : 'kini', m); await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim().then(() => siar({ sedia: V }))));

let kini = null;
/* versi baharu yang sudah lengkap mula digunakan hanya apabila halaman dibuka, supaya satu halaman tidak bercampur dua versi */
async function versi(buka) { if (buka) { const b = await baca('bakal'); if (b) { await tulis('kini', b); await padam('bakal'); } kini = b || (await baca('kini')); } return (kini ||= await baca('kini')); }
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || LANGKAU.test(u.pathname)) return; e.respondWith(jawab(e, u)); });
async function jawab(e, u) {
  const nav = e.request.mode === 'navigate', p = decodeURIComponent(u.pathname).slice(1) || 'index.html', m = await versi(nav), c = await caches.open(ISI), isi = (x) => (m?.f[x] ? c.match(kunci(x, m)) : null), a = await isi(p); if (a) return a;
  try { const r = await fetch(e.request); if (m?.f[p] && r.status === 200) { const s = r.clone(); e.waitUntil(simpan(p, m, s).catch(() => {})); } return r; } catch (x) { const l = (await lama(p)) || (nav && (await isi('index.html'))); if (l) return l; throw x; }
}
/* permintaan laman: 'ada' = versi terkini yang sudah lengkap; 'penuh' = simpan juga semua gambar, templat, fon dan bunyi */
let sedang = null;
async function penuh() {
  const m = (await baca('bakal')) || (await baca('kini')); if (!m) return; if ((await baca('penuh')) !== m.v) {
    let t = 0; if (!(await muat(m, () => true, (n, j) => { if (n === j || Date.now() - t > 400) { t = Date.now(); siar({ muat: n, jumlah: j }); } }, 6e4))) return;
    /* buang simpanan lama dan fail yang tidak digunakan lagi */
    for (const n of await caches.keys()) if (LAMA.test(n)) await caches.delete(n); const guna = new Set([m, await baca('kini')].filter(Boolean).flatMap((x) => Object.keys(x.f).map((p) => kunci(p, x)))), c = await caches.open(ISI); for (const r of await c.keys()) if (!guna.has(new URL(r.url).pathname)) await c.delete(r); await tulis('penuh', m.v);
  } await siar({ penuh: m.v });
}
self.addEventListener('message', (e) => { const j = e.data?.jenis; if (j === 'ada') e.waitUntil((async () => { const m = (await baca('bakal')) || (await baca('kini')); if (m) e.source?.postMessage({ sedia: m.v }); })()); if (j === 'penuh') e.waitUntil((sedang ||= penuh().catch((x) => console.info('simpanan', x.message)).finally(() => { sedang = null; }))); });

/* push daripada pelayan: keluar di bar notifikasi walaupun aplikasi ditutup; fail versi baharu terus disediakan di latar belakang */
self.addEventListener('push', (e) => { let d = {}; try { const j = e.data.json(); d = { ...j.notification, ...j.data }; } catch { /* mesej kosong */ } const id = +d.kk || 0, kod = String(d.kod || '').replace(/[^A-Z0-9-]/g, '').slice(0, 24); e.waitUntil(Promise.all([self.registration.showNotification(String(d.tajuk || d.title || 'Kalendar Nota').slice(0, 120), { body: String(d.isi || d.body || '').slice(0, 400), icon: '/aset/ikon/logo-192.png?2', badge: '/aset/ikon/logo-64.png?2', tag: id ? 'kk-' + id : 'kn', vibrate: [160, 80, 160], ...(kod ? { actions: [{ action: 'salin', title: d.b === 'ms' ? 'Salin kod' : 'Copy code' }], requireInteraction: true } : {}), data: kod ? { notis: 1, kod } : id ? { kk: id } : {} }), id && !kod ? self.registration.update().catch(() => {}) : null])); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); const d = { ...e.notification.data }; if (d.kod && e.action !== 'salin') d.kod = ''; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L[0]; if (w) { w.postMessage(d); return w.focus(); } return self.clients.openWindow(d.notis ? '/#notis/' + d.kod : d.kk ? '/#baharu' : '/#kalendar'); })); });
