/* Lembar: tulisan yang sudah kering pada satu halaman.
   Kanvas biasa dihantar semula ke skrin pada SETIAP bingkai walaupun tidak berubah. Di sini halaman dibahagi kepada kepingan gambar pegun: setiap kepingan dihantar sekali sahaja apabila ia benar-benar berubah,
   jadi menulis pada halaman yang penuh sama ringan dengan halaman kosong. */
import { h } from './ui.js';
import { kotakJalur, lukis } from './dakwat.js';
const KEP = 1024;
/** pelayar yang boleh menukar kepingan sekali gus (Chrome, Edge, Android). Yang lain melukis terus pada kanvas biasa. */
export const PEGUN = 'onpointerrawupdate' in window && typeof OffscreenCanvas !== 'undefined' && 'ImageBitmapRenderingContext' in window && !!OffscreenCanvas.prototype.transferToImageBitmap;
const ALAS = new Map(); /* meja kerja mengikut saiz kepingan */
const alas = (w, t) => { const k = w + 'x' + t; let o = ALAS.get(k); if (!o) { if (ALAS.size > 7) ALAS.delete(ALAS.keys().next().value); const c = new OffscreenCanvas(w, t); ALAS.set(k, (o = { c, g: c.getContext('2d') })); } return o; };
const silang = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

export class Lembar {
  constructor(el, kelas = '') { this.el = el; this.kelas = kelas; this.P = new Map(); this.z = 0; this.r = [0, 0, 0, 0]; this.W = this.T = 0; }
  /** z = piksel seunit halaman, r = bahagian halaman yang dilukis */
  saiz(z, r) { this.buang(); this.z = z; this.r = r; this.W = Math.round((r[2] - r[0]) * z); this.T = Math.round((r[3] - r[1]) * z); }
  buang() { for (const p of this.P.values()) this.buangSatu(p); this.P.clear(); }
  buangSatu(p) { p.c.remove(); p.c.width = p.c.height = 0; p.bm?.close(); p.bm = null; }
  /** nombor kepingan yang menyentuh kotak k (unit halaman) */
  kena(k) { const { z, r } = this, o = [], f = (v, a, had) => Math.max(0, Math.min(Math.ceil(had / KEP) - 1, Math.floor((v - a) * z / KEP))); if (!z || k[2] <= r[0] || k[3] <= r[1] || k[0] >= r[2] || k[1] >= r[3]) return o; const x1 = f(k[2], r[0], this.W), y1 = f(k[3], r[1], this.T); for (let j = f(k[1], r[1], this.T); j <= y1; j++) for (let i = f(k[0], r[0], this.W); i <= x1; i++) o.push(j * 64 + i); return o; }
  petak(n) { let p = this.P.get(n); if (p) return p; const X = (n % 64) * KEP, Y = (n >> 6) * KEP, w = Math.min(KEP, this.W - X), t = Math.min(KEP, this.T - Y), { z, r } = this, a = [r[0] + X / z, r[1] + Y / z, r[0] + (X + w) / z, r[1] + (Y + t) / z], c = h('canvas' + this.kelas); c.width = w; c.height = t; c.r = a; [['--x', a[0]], ['--y', a[1]], ['--l', a[2] - a[0]], ['--t', a[3] - a[1]]].forEach(([k, v]) => c.style.setProperty(k, v + 'px')); p = { n, X, Y, w, t, r: a, c, x: c.getContext(PEGUN ? 'bitmaprenderer' : '2d'), bm: null, isi: false, siap: 0 }; this.P.set(n, p); return p; }
  /** lukis jalur L pada satu kepingan. q = kotak yang dikosongkan dan dilukis semula (null = tambah sahaja). Hasilnya menunggu sehingga papar(). */
  kerja(p, L, q) {
    const { z, r } = this, g = PEGUN ? alas(p.w, p.t).g : p.x; let k = null; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (q) { k = [Math.max(0, Math.floor((q[0] - r[0]) * z) - 1 - p.X), Math.max(0, Math.floor((q[1] - r[1]) * z) - 1 - p.Y), Math.min(p.w, Math.ceil((q[2] - r[0]) * z) + 1 - p.X), Math.min(p.t, Math.ceil((q[3] - r[1]) * z) + 1 - p.Y)]; if (k[0] <= 0 && k[1] <= 0 && k[2] >= p.w && k[3] >= p.t) k = null; }
    if (PEGUN && (!q || k) && (p.bm || p.isi)) g.drawImage(p.bm || p.c, 0, 0); g.save(); if (q) { if (k) { g.beginPath(); g.rect(k[0], k[1], k[2] - k[0], k[3] - k[1]); g.clip(); g.clearRect(k[0], k[1], k[2] - k[0], k[3] - k[1]); } else g.clearRect(0, 0, p.w, p.t); }
    g.setTransform(z, 0, 0, z, -r[0] * z - p.X, -r[1] * z - p.Y); for (const s of L) lukis(g, s, z); g.restore(); if (PEGUN) { p.bm?.close(); p.bm = alas(p.w, p.t).c.transferToImageBitmap(); } p.baharu = true;
  }
  papar() { for (const p of this.P.values()) { p.siap = 0; if (!p.baharu) continue; p.baharu = false; if (p.bm) { p.x.transferFromImageBitmap(p.bm); p.bm = null; } p.isi = true; if (!p.c.isConnected) this.el.append(p.c); } }
  /** lukis semula kotak q (null = semua) daripada senarai penuh L */
  semula(L, q) { for (const n of this.kena(q || this.r)) { const a = this.P.get(n), X = (n % 64) * KEP, Y = (n >> 6) * KEP, u = [this.r[0] + X / this.z, this.r[1] + Y / this.z, this.r[0] + (X + KEP) / this.z, this.r[1] + (Y + KEP) / this.z], v = q ? [Math.max(u[0], q[0] - 2 / this.z), Math.max(u[1], q[1] - 2 / this.z), Math.min(u[2], q[2] + 2 / this.z), Math.min(u[3], q[3] + 2 / this.z)] : u, S = L.filter((s) => silang(kotakJalur(s), v)); if (!S.length && !a) continue; if (!S.length && !L.some((s) => silang(kotakJalur(s), u))) { this.buangSatu(a); this.P.delete(n); continue; } this.kerja(this.petak(n), S, q || u); } this.papar(); }
  tambah(L) { this.sediakan(L); this.papar(); }
  /** sediakan jalur baharu L pada kepingan tanpa memaparkannya. had = masa (ms) sebelum berhenti; pulangkan true jika semuanya siap. Boleh dipanggil semula dengan L yang lebih panjang. */
  sediakan(L, had = Infinity) { const t0 = performance.now(), N = new Set(); for (const s of L) for (const n of this.kena(kotakJalur(s))) N.add(n); for (const n of N) { const p = this.petak(n); if (p.siap >= L.length) continue; if (performance.now() - t0 > had) return false; const S = L.slice(p.siap).filter((s) => silang(kotakJalur(s), p.r)); if (S.length) this.kerja(p, S, null); p.siap = L.length; } return true; }
  /** cap piksel petak basah B terus pada halaman (tekstur pensel dan cat air tidak perlu dijana semula). (ox, oy) = kedudukan halaman dalam piksel kawasan menulis. */
  cap(B, ox, oy, alfa, campur) { const { z, r } = this, N = new Set(), q = (p) => [r[0] + (p.x - ox) / z, r[1] + (p.y - oy) / z, r[0] + (p.x + p.c.width - ox) / z, r[1] + (p.y + p.c.height - oy) / z]; for (const b of B) for (const n of this.kena(q(b))) N.add(n);
    for (const n of N) { const p = this.petak(n), g = PEGUN ? alas(p.w, p.t).g : p.x; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (PEGUN && (p.bm || p.isi)) g.drawImage(p.bm || p.c, 0, 0); g.globalAlpha = alfa; g.globalCompositeOperation = campur; for (const b of B) g.drawImage(b.c, b.x - ox - p.X, b.y - oy - p.Y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (PEGUN) { p.bm?.close(); p.bm = alas(p.w, p.t).c.transferToImageBitmap(); } p.baharu = true; } this.papar(); }
  /** salin ke kanvas lain (lakaran kecil) */
  salin(g, x, y, s) { for (const p of this.P.values()) if (p.isi) g.drawImage(p.c, x + p.r[0] * s, y + p.r[1] * s, (p.r[2] - p.r[0]) * s, (p.r[3] - p.r[1]) * s); }
}
