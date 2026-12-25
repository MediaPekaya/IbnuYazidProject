/* Tarikh Hijrah dan hari penting: cuti umum negeri, peristiwa Islam, hari antarabangsa dan sejarah. Setiap satu mendapat notifikasi ringkas (peringatan.js). */
import { MULA_HIJRI, HIJRAH, HIJRI_PENDEK, MASIHI } from './data-peristiwa.js';
import { D } from './awan.js';
import * as L from './lokasi.js';
import { INGGERIS } from './bahasa.js';
const nama = (n) => n[INGGERIS ? 1 : 0];

/* ---------- Hijrah: data JAKIM langsung → jadual JAKIM terbina → Umm al-Qura (anggaran) ---------- */
const hariKe = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8)) / 864e5;
const JADUAL = MULA_HIJRI.map(([h, t]) => [h, hariKe(t)]);
const UQ = (() => { try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' }); return f.resolvedOptions().calendar.startsWith('islamic') ? f : null; } catch { return null; } })();
/** 'YYYY-MM-DD' → {h: '1448-07-15', y, m, d, anggar} atau null */
export function hijri(t) {
  let h = null, anggar = false; const n = hariKe(t);
  if (L.my()) { h = L.solat(+t.slice(0, 4), +t.slice(5, 7) - 1)?.[+t.slice(8)]?.h; if (!h) { const i = JADUAL.findLastIndex?.((x) => x[1] <= n) ?? JADUAL.filter((x) => x[1] <= n).length - 1; if (i >= 0 && (i < JADUAL.length - 1 || n - JADUAL[i][1] < 29)) h = JADUAL[i][0] + '-' + L.p2(n - JADUAL[i][1] + 1); } }
  if (!h && UQ) { const o = {}; for (const x of UQ.formatToParts(new Date(n * 864e5))) o[x.type] = x.value; h = `${parseInt(o.year || o.relatedYear, 10)}-${L.p2(+o.month)}-${L.p2(+o.day)}`; anggar = true; }
  if (!h) return null; const [y, m, d] = h.split('-').map(Number); return { h, y, m, d, anggar };
}
export const pendek = (m) => nama(HIJRI_PENDEK[m - 1]);
export const teksH = (x) => (x ? L.teksHijri(x.h) : '');
const tanpaTahun = (x) => teksH(x).replace(/ \d+H$/, '');

/* ---------- hari penting ---------- */
const padaMasihi = (d, t) => { if (typeof d === 'number') return d === +t.slice(8); const [ke, hr] = d.split(':').map(Number), x = L.keTarikh(t); return x.getDay() === hr && Math.ceil(x.getDate() / 7) === ke; };
const simpanan = new Map(); let kunci = '';
/** semua hari penting pada satu tarikh: [{nama, jenis: 'cuti' | 'hijrah' | 'masihi' | 'bulan', tentatif}] */
export function penting(t) {
  const k = L.versiData(); if (k !== kunci) { kunci = k; simpanan.clear(); } if (simpanan.has(t)) return simpanan.get(t);
  const c = L.cuti(t), nc = c.map((x) => x.nama), sama = (r) => r && nc.some((x) => r.test(x)), h = hijri(t), P = c.map((x) => ({ nama: x.nama, jenis: 'cuti', tentatif: x.tentatif, ganti: x.ganti })); let khas = false;
  if (h) { for (const [m, d, n, r] of HIJRAH) if (m === h.m && d === h.d) { khas = true; if (!sama(r)) P.push({ nama: nama(n), jenis: 'hijrah', tentatif: h.anggar }); } if (h.d === 1 && !khas) P.push({ nama: teksH(h), jenis: 'bulan', tentatif: h.anggar }); }
  const b = +t.slice(5, 7); for (const [m, d, n, r, mys] of MASIHI) if (m === b && (!mys || L.my()) && padaMasihi(d, t) && !sama(r)) P.push({ nama: nama(n), jenis: 'masihi' });
  simpanan.set(t, P); return P;
}
/** senarai hari penting dari satu tarikh: [{t, h, L}] */
export function senarai(dari, hari) { const S = []; for (let i = 0, t = dari; i < hari; i++, t = L.tambahHari(t, 1)) { const P = penting(t); if (P.length) S.push({ t, h: hijri(t), P }); } return S; }

/* ---------- notifikasi: satu sehari, ringkas ---------- */
export const TETAP = () => ({ hidup: D.profil?.penting !== false, masa: D.profil?.pentingMasa || '08:00', bunyi: D.profil?.pentingBunyi || 'loceng_angin' });
/** cth {tajuk: '1 Ramadan · Hari pertama puasa', isi: '8 Februari 2027'} · {tajuk: 'Hari Guru', isi: '16 Mei · 9 Zulhijah 1448H'} */
const utama = (x) => (x.ganti ? 3 : { hijrah: 0, bulan: 0, cuti: 1, masihi: 2 }[x.jenis]), pendekkan = (n) => (n.length > 34 ? n.replace(/ \([^)]*\)$/, '') : n);
export function ringkas(t) {
  const P = [...penting(t)].sort((a, b) => utama(a) - utama(b)); if (!P.length) return null; const h = hijri(t), d = L.keTarikh(t), awal = h?.d === 1, N = P.map((x) => pendekkan(x.nama)); if (awal && !P.some((x) => x.jenis === 'bulan')) N.unshift(tanpaTahun(h));
  const m = `${d.getDate()} ${L.BULAN[d.getMonth()]}`; return { tajuk: N.slice(0, 2).join(' · ') + (N.length > 2 ? ` +${N.length - 2}` : ''), isi: awal || !h ? `${m} ${d.getFullYear()}` : `${m} · ${teksH(h)}` };
}
export const saat = (t) => { const d = L.keTarikh(t), [j, m] = TETAP().masa.split(':').map(Number); d.setHours(j, m, 0, 0); return d.getTime(); };
/** untuk penggera asli Android: hari penting akan datang dalam bentuk yang diterima KNApp.jadual */
export function jadual(maks, hari = 366) { const T = TETAP(), kini = Date.now(), S = []; if (!T.hidup) return S; for (let i = 0, t = L.hariIni(); i < hari && S.length < maks; i++, t = L.tambahHari(t, 1)) { const s = saat(t); if (s <= kini) continue; const r = ringkas(t); if (r) S.push({ id: 'pt|' + t, masa: s, tajuk: r.tajuk, isi: r.isi, bunyi: T.bunyi }); } return S; }
