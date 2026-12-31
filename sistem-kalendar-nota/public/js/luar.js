/* Guna tanpa internet dan kemas kini sendiri. Aplikasi sentiasa dibuka daripada simpanan peranti (sw.js); internet hanya digunakan
   di latar belakang untuk menyegerakkan nota dan menerima versi baharu. Versi baharu masuk sendiri tanpa butang. */
import { D, F, dok, siar, tandaSedia } from './awan.js';
import { _t } from './bahasa.js';
import { sediaTahun } from './lokasi.js';
import { kad } from './makluman.js';
const V = document.documentElement.dataset.v || '', SW = navigator.serviceWorker, HARI = 864e5, LAMA = 14 * HARI;
/** simpanan aplikasi pada peranti: n daripada j fail; penuh = semuanya ada */
export const simpanan = { ada: !!SW, penuh: localStorage.kn_penuh === V, n: 0, j: 0 };
export const semakAkhir = () => +localStorage.kn_semak || 0;
const pekerja = () => SW?.controller;
/* ---------- versi baharu ---------- */
let bolehMuat = () => false, sediaMuat = false;
async function semakVersi() {
  let v; try { v = (await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json()).v; } catch { return; }
  if (!v) return; const lama = semakAkhir(); localStorage.kn_semak = Date.now(); if (Date.now() - lama > 216e5) siar('semak'); if (v === V) { delete localStorage.kn_tunggu; delete localStorage.kn_cuba; if (!simpanan.penuh) mintaPenuh(); return; }
  if (sediaMuat) return; localStorage.kn_tunggu = v; if (!pekerja()) { sediaMuat = true; return; }
  /* sw.js versi itu memuat turun semua fail dahulu, kemudian memberitahu "sedia". Terputus = disambung pada semakan berikutnya. */
  const [v0, n] = (localStorage.kn_cuba || '').split('|'), kali = v0 === v ? +n + 1 : 1; localStorage.kn_cuba = v + '|' + kali;
  try { const r = await SW.getRegistration(); if (kali > 20) { /* simpanan peranti bermasalah: lepaskan, muat terus daripada internet */ delete localStorage.kn_cuba; await caches.delete('kn-meta'); await r?.unregister(); sediaMuat = true; return; } await r?.update(); } catch { /* cuba lagi 30 saat kemudian */ }
  pekerja()?.postMessage({ jenis: 'ada' });
}
function pasangVersi() {
  if (!sediaMuat || !bolehMuat()) return; const k = 'kn_muat', s = JSON.parse(sessionStorage[k] || '[]').filter((t) => Date.now() - t < 6e5); if (s.length >= 3) return;
  s.push(Date.now()); sessionStorage[k] = JSON.stringify(s); sediaMuat = false; location.reload();
}
/* ---------- simpan semua gambar, templat, fon dan bunyi pada peranti ---------- */
function mintaPenuh() { if (!navigator.connection?.saveData) pekerja()?.postMessage({ jenis: 'penuh' }); }
SW?.addEventListener('message', ({ data: d }) => {
  if (d?.sedia && d.sedia !== V && d.sedia === localStorage.kn_tunggu) { sediaMuat = true; pasangVersi(); }
  if (d?.jumlah) { Object.assign(simpanan, { n: d.muat, j: d.jumlah }); siar('simpanan'); }
  if (d?.penuh === V) { simpanan.penuh = true; localStorage.kn_penuh = V; siar('simpanan'); }
});
/* ---------- gambar dan tulisan tangan setiap nota, supaya boleh dibuka tanpa internet walaupun belum pernah dibuka di sini ---------- */
let sibuk = false; const rehat = (ms) => new Promise((r) => setTimeout(r, ms));
async function sediakanNota() {
  const uid = D.uid, L = [...D.notes.values()].flatMap((n) => [...(n.gambar || []).map((g) => ['media', g.m]), ...[...(n.html || '').matchAll(/data-m="([^"]+)"/g)].map((m) => ['media', m[1]]), ...Object.entries(n.dk || {}).map(([h, v]) => ['dakwat', `${n.id}-${h}`, v])]), ada = tandaSedia(uid); let baharu = 0;
  for (const [k, id, v = 0] of L) { const t = `${id}@${v}`; if (!id || ada.has(t)) continue; if (uid !== D.uid || !navigator.onLine || baharu > 400) break; const r = dok('users', uid, k, id); try { let s = await F.getDocFromCache(r).catch(() => null); if (!s?.exists() || (v && s.data().v < v)) { s = await F.getDoc(r); baharu++; await rehat(120); } if (s.metadata.fromCache && !s.exists()) break; ada.add(t); } catch { break; } }
  if (uid === D.uid) tandaSedia(uid, ada);
}
async function sediakan() { if (sibuk || !D.sedia || !D.sedia_notes || document.hidden || !navigator.onLine) return; sibuk = true; try { await sediakanNota(); await sediaTahun(); } finally { sibuk = false; } }
/* ---------- lama tidak bersambung ---------- */
/** masa notifikasi pada peranti sendiri (tidak perlu internet): 14 hari selepas kali terakhir kemas kini disemak, 9 pagi */
export function masaIngatSambung(n = Date.now()) { const a = semakAkhir(); if (!a) return 0; const t = new Date(a + LAMA); t.setHours(9, 0, 0, 0); while (t.getTime() <= n) t.setDate(t.getDate() + 14); return t.getTime(); }
export const teksIngat = () => [_t('Semak kemas kini Kalendar Nota'), _t('Sambungkan internet dan buka aplikasi seketika untuk menerima kemas kini terkini.')];
function ingatSambung() {
  if (!D.sedia || document.querySelector('.kad-makluman,.tabir') || Date.now() - (+localStorage.kn_kadLuar || 0) < HARI) return; const tunggu = localStorage.kn_tunggu, menunggu = tunggu && tunggu !== V, a = semakAkhir(); if (navigator.onLine && Date.now() - a < 9e4) return; if (!menunggu && (!a || Date.now() - a < LAMA)) return;
  const tutup = () => { localStorage.kn_kadLuar = Date.now(); }; kad({ ik: 'muatturun', tajuk: menunggu ? _t('Kemas kini baharu tersedia') : _t('Semak kemas kini'), isi: menunggu ? _t('Sambungkan internet untuk menerimanya. Aplikasi masih boleh digunakan seperti biasa.') : _t('Sudah lama peranti ini tidak bersambung. Sambungkan internet seketika untuk menerima kemas kini terkini.'), aksi: _t('Baik'), tekan: () => {}, tutup });
}
/** boleh = halaman boleh dimuat semula sekarang tanpa mengganggu pengguna */
export function mulaLuar(boleh) {
  bolehMuat = () => (sediaMuat && !pekerja() && !navigator.onLine ? false : boleh()); semakVersi(); setInterval(() => { if (!document.hidden) semakVersi(); }, 30000); setInterval(pasangVersi, 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) semakVersi(); }); addEventListener('online', () => { semakVersi(); setTimeout(sediakan, 4000); });
  if (SW && (location.protocol === 'https:' || localStorage.sw === '1')) SW.register('sw.js').then(() => SW.ready).then(() => setTimeout(() => { if (!simpanan.penuh) mintaPenuh(); }, 5000)).catch(() => { simpanan.ada = false; }); else simpanan.ada = false;
  if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {}); /* minta pelayar tidak membuang simpanan */
  setTimeout(sediakan, 9000); setInterval(sediakan, 3e5); setTimeout(ingatSambung, 4500);
}
