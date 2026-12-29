/* Enjin dakwat: tulisan tangan disimpan sebagai garisan (vektor), jadi ia tajam pada semua zum, PDF dan cetakan.
   Kod yang SAMA melukis semasa pen bergerak, selepas pen diangkat, pada PDF dan pada lakaran, jadi rupanya tidak berubah.
   Koordinat = unit halaman (640 × 905), disimpan pada ketepatan 1/16 unit. Satu titik = [x, y, t, m]: t = tekanan 0..1, m = condong pen 0..1. */
import { D, F, dok, buang } from './awan.js';
import { _t } from './bahasa.js';

/* tek: sejauh mana tekanan mengubah lebar · s: [kecil, besar, asal] · bawah: dakwat telus seperti stabilo (warna bertindih) · lapis: cat yang disatukan dahulu */
export const BERUS = {
  bebola: { nama: _t('Pen bebola'), jenis: 'isi', s: [.6, 7, 1.9], tek: .3, a: 1, h: .1 },
  dakwat: { nama: _t('Pen dakwat'), jenis: 'isi', s: [1, 14, 3.4], tek: .74, a: 1, h: .16, tirus: 1 },
  khat: { nama: _t('Pen khat'), jenis: 'isi', nib: 1, s: [2, 40, 11], tek: .16, a: 1, h: .2, u: 45 },
  pensel: { nama: _t('Pensel'), jenis: 'cop', s: [1, 14, 2.6], tek: .3, a: 1, h: .08, miring: 4.5 },
  berus: { nama: _t('Berus'), jenis: 'isi', s: [2, 60, 13], tek: .95, a: 1, h: .24, tirus: 1 },
  penanda: { nama: _t('Penanda'), jenis: 'isi', s: [3, 40, 8], tek: .08, a: 1, h: .12 },
  stabilo: { nama: _t('Stabilo'), jenis: 'isi', bawah: 1, s: [8, 50, 20], tek: 0, a: .45, h: .2 },
  krayon: { nama: _t('Krayon'), jenis: 'cop', s: [3, 40, 9], tek: .35, a: 1, h: .08, miring: 1 },
  catair: { nama: _t('Cat air'), jenis: 'cop', lapis: 1, bawah: 1, s: [8, 90, 28], tek: .6, a: .42, h: .2, tirus: 1 },
  semburan: { nama: _t('Semburan'), jenis: 'cop', s: [10, 120, 40], tek: .25, a: .8, h: .1 },
};
export const LEBAR = 640, TINGGI = 905, Q = 16;
const had = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;
export const jejari = (st, t = 1, m = 0) => { const B = BERUS[st.b]; return st.s / 2 * (1 - B.tek + B.tek * t) * (B.miring ? 1 + B.miring * m : 1); };
export const jalurBaru = ({ b, w, s, a, u = 0 }) => ({ b, w, s, a, u, p: [], k: null, e: '', P: null });
/** tambah titik (dibundarkan terus kepada ketepatan simpanan, supaya lukisan langsung = lukisan yang dibuka semula) */
export function tambahTitik(st, x, y, t, m) { st.p.push(Math.round(x * Q) / Q, Math.round(y * Q) / Q, Math.round(had(t, 0, 1) * 255) / 255, BERUS[st.b].miring ? Math.round(had(m, 0, 1) * 255) / 255 : 0); }
export function kotakJalur(st) { if (st.k) return st.k; let a = 1e9, b = 1e9, c = -1e9, d = -1e9, r = 0; const p = st.p; for (let i = 0; i < p.length; i += 4) { a = Math.min(a, p[i]); b = Math.min(b, p[i + 1]); c = Math.max(c, p[i]); d = Math.max(d, p[i + 1]); r = Math.max(r, jejari(st, p[i + 2], p[i + 3])); } r = Math.max(r, .6) * 1.15 + 1.5; return (st.k = [a - r, b - r, c + r, d + r]); }

/* ================= bentuk ================= */
const bulat = (P, x, y, r) => { P.moveTo(x + r, y); P.arc(x, y, r, 0, 6.2832); };
/* setiap kepingan mempunyai arah pusingan yang sama, jadi pertindihan sentiasa bercantum (tiada lubang) dan ketelusan rata */
function segi(P, ax, ay, bx, by, cx, cy, dx, dy) { const L = (ax * by - bx * ay) + (bx * cy - cx * by) + (cx * dy - dx * cy) + (dx * ay - ax * dy); P.moveTo(ax, ay); if (L >= 0) { P.lineTo(bx, by); P.lineTo(cx, cy); P.lineTo(dx, dy); } else { P.lineTo(dx, dy); P.lineTo(cx, cy); P.lineTo(bx, by); } P.closePath(); }
const batang = (P, x0, y0, x1, y1, r) => { const d = Math.hypot(x1 - x0, y1 - y0); if (d < 1e-3) return; const nx = -(y1 - y0) / d * r, ny = (x1 - x0) / d * r; segi(P, x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny); };

/* ================= tekstur ================= */
const COP = new Map();
function cop(jenis, w) {
  const k = jenis + w; let c = COP.get(k); if (c) return c; const N = 96; c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  const henti = jenis === 'titik' ? [[0, 1], [.55, .95], [.85, .4], [1, 0]] : jenis === 'cat' ? [[0, 1], [.72, 1], [.9, .55], [1, 0]] : [[0, .9], [.25, .62], [.5, .3], [.75, .09], [1, 0]];
  const h2 = (a) => w + Math.round(a * 255).toString(16).padStart(2, '0'); for (const [o, a] of henti) gr.addColorStop(o, h2(a)); g.fillStyle = gr; g.fillRect(0, 0, N, N); if (COP.size > 40) COP.delete(COP.keys().next().value); COP.set(k, c); return c;
}
/* urat kertas: tetap pada halaman, jadi pensel dan krayon kelihatan seperti di atas kertas sebenar */
const urat = (x, y) => { let n = (Math.imul(Math.floor(x), 374761393) + Math.imul(Math.floor(y), 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/* ================= pelukis: berjalan sedikit demi sedikit mengikut pen ================= */
export class Pelukis {
  constructor(st, S) { this.st = st; this.B = BERUS[st.b]; this.S = S || { i: 0, x: 0, y: 0, t: 0, m: 0, n: null, jauh: 0, r: 0 }; if (this.B.nib) { this.c = Math.cos(-st.u * RAD); this.s = Math.sin(-st.u * RAD); this.e = Math.max(.32, st.s * .035); } if (!S) { const p = st.p; this.S.r = ((p[0] * 73856093) ^ (p[1] * 19349663)) >>> 0 || 7; } }
  klon() { return new Pelukis(this.st, { ...this.S, n: this.S.n && [...this.S.n] }); }
  rawak() { let a = (this.S.r = (this.S.r + 0x6d2b79f5) | 0); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }
  /** T = Path2D (berus isi) atau konteks kanvas (berus bertekstur). Lukis lengkung sehingga titik tengah terakhir (atau sehingga titik ke-had). */
  maju(T, had = this.st.p.length / 4 - 1) {
    const p = this.st.p, N = p.length / 4, S = this.S; if (!N) return this;
    if (S.i === 0) { S.x = p[0]; S.y = p[1]; S.t = p[2]; S.m = p[3]; if (N < 2 || had < 1) return this; this.mula(T); S.i = 1; this.ke(T, (p[0] + p[4]) / 2, (p[1] + p[5]) / 2, (p[2] + p[6]) / 2, (p[3] + p[7]) / 2); }
    for (; S.i < had; S.i++) { const j = S.i * 4; this.lengkung(T, p[j], p[j + 1], p[j + 2], p[j + 3], (p[j] + p[j + 4]) / 2, (p[j + 1] + p[j + 5]) / 2, (p[j + 2] + p[j + 6]) / 2, (p[j + 3] + p[j + 7]) / 2); }
    return this;
  }
  lengkung(T, cx, cy, ct, cm, x, y, t, m) { const S = this.S, x0 = S.x, y0 = S.y, t0 = S.t, m0 = S.m, dd = Math.hypot(x0 - 2 * cx + x, y0 - 2 * cy + y), n = had(Math.ceil(Math.sqrt(dd * 6)), 1, 24); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, a = v * v, b = 2 * u * v, c = u * u; this.ke(T, a * x0 + b * cx + c * x, a * y0 + b * cy + c * y, a * t0 + b * ct + c * t, a * m0 + b * cm + c * m); } }
  /** hujung sementara: dari titik tengah terakhir ke mata pen, kemudian ramalan */
  ekor(T, ramal = []) { const p = this.st.p, N = p.length / 4, S = this.S; if (!N) return this; const j = (N - 1) * 4; if (S.i === 0) { S.x = p[0]; S.y = p[1]; S.t = p[2]; S.m = p[3]; this.mula(T); if (!ramal.length) { this.titikTunggal(T); return this; } } else this.ke(T, p[j], p[j + 1], p[j + 2], p[j + 3]); for (let i = 0; i < ramal.length; i += 2) this.ke(T, ramal[i], ramal[i + 1], p[j + 2], p[j + 3]); this.tamat(T); return this; }
  mula(T) { if (this.B.jenis === 'cop') return; if (this.B.nib) this.mata(T); else bulat(T, this.S.x, this.S.y, jejari(this.st, this.S.t)); }
  tamat(T) { this.mula(T); }
  titikTunggal(T) { const S = this.S; if (this.B.jenis === 'cop') for (let i = 0; i < 5; i++) this.cop(T, S.x, S.y, S.t, S.m); else this.mula(T); }
  mata(T) { const S = this.S, h = jejari(this.st, S.t), x = this.c * h, y = this.s * h; batang(T, S.x - x, S.y - y, S.x + x, S.y + y, this.e); bulat(T, S.x - x, S.y - y, this.e); bulat(T, S.x + x, S.y + y, this.e); }
  /** sambung bertindih supaya tiada garis halus antara dua lukisan berturutan */
  sambung(T) { if (this.B.jenis === 'isi' && this.S.i) { this.mula(T); if (!this.B.nib) this.S.n = null; } }
  ke(T, x, y, t, m) {
    const S = this.S, st = this.st, dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy);
    if (this.B.jenis === 'cop') { if (d > 1e-4) { while (S.jauh <= d) { const f = S.jauh / d, tt = S.t + (t - S.t) * f, mm = S.m + (m - S.m) * f; S.jauh += this.cop(T, S.x + dx * f, S.y + dy * f, tt, mm); } S.jauh -= d; } }
    else if (this.B.nib) { if (d < 1e-3) { S.t = t; return; } const h0 = jejari(st, S.t), h1 = jejari(st, t), a = this.c, b = this.s; segi(T, S.x - a * h0, S.y - b * h0, S.x + a * h0, S.y + b * h0, x + a * h1, y + b * h1, x - a * h1, y - b * h1); batang(T, S.x, S.y, x, y, this.e); batang(T, S.x - a * h0, S.y - b * h0, x - a * h1, y - b * h1, this.e); batang(T, S.x + a * h0, S.y + b * h0, x + a * h1, y + b * h1, this.e); }
    else { const r0 = jejari(st, S.t), r1 = jejari(st, t); if (d < 1e-3) { if (r1 > r0) bulat(T, x, y, r1); S.t = t; return; } const nx = -dy / d, ny = dx / d; let ax = nx, ay = ny; if (S.n) { const dt = S.n[0] * nx + S.n[1] * ny, sn = Math.abs(S.n[0] * ny - S.n[1] * nx); if (dt > .93 && d > Math.max(r0, r1) * sn * 1.2) [ax, ay] = S.n; else bulat(T, S.x, S.y, r0); } segi(T, S.x + ax * r0, S.y + ay * r0, x + nx * r1, y + ny * r1, x - nx * r1, y - ny * r1, S.x - ax * r0, S.y - ay * r0); S.n = [nx, ny]; }
    S.x = x; S.y = y; S.t = t; S.m = m;
  }
  /** satu kesan berus; pulangkan jarak ke kesan berikut */
  cop(g, x, y, t, m) {
    const st = this.st, r = jejari(st, t, m), A = st.a;
    if (st.b === 'pensel') { const n = had(Math.round(1.6 + r * 1.5), 2, 13), c = cop('titik', st.w); for (let i = 0; i < n; i++) { const a = this.rawak() * 6.2832, q = Math.sqrt(this.rawak()) * r, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q, u = urat(px * 1.5, py * 1.5), z = .42 + this.rawak() * .3 + m * .2; g.globalAlpha = A * had((.3 + .7 * t) * (1 - .5 * m) * (.35 + .75 * u), 0, 1); g.drawImage(c, px - z, py - z, z * 2, z * 2); } return Math.max(.32, Math.min(.8, r * .34)); }
    if (st.b === 'krayon') { const n = had(Math.round(2 + r * 1.3), 3, 16), c = cop('titik', st.w); for (let i = 0; i < n; i++) { const a = this.rawak() * 6.2832, q = Math.sqrt(this.rawak()) * r, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q, u = urat(px * .8, py * .8) * .6 + urat(px * 1.9 + 9, py * 1.9) * .4; if (u < .52 - .34 * t) continue; const z = .7 + this.rawak() * .75; g.globalAlpha = A * had(.35 + .55 * u, 0, 1); g.drawImage(c, px - z, py - z, z * 2, z * 2); } return Math.max(.5, r * .24); }
    if (st.b === 'semburan') { const c = cop('kabus', st.w), d = cop('titik', st.w); g.globalAlpha = A * (.045 + .13 * t); g.drawImage(c, x - r, y - r, r * 2, r * 2); for (let i = 0; i < 3; i++) { const a = this.rawak() * 6.2832, q = Math.pow(this.rawak(), .7) * r, z = .3 + this.rawak() * .45; g.globalAlpha = A * (.16 + .3 * t); g.drawImage(d, x + Math.cos(a) * q - z, y + Math.sin(a) * q - z, z * 2, z * 2); } return Math.max(.8, r * .13); }
    /* cat air */ g.globalAlpha = .5; g.drawImage(cop('cat', st.w), x - r, y - r, r * 2, r * 2); return Math.max(.6, r * .16);
  }
}

/* ================= lukis jalur siap ================= */
let bantu = null;
/** lukis satu jalur pada konteks yang sudah berskala ke unit halaman; skala = piksel seunit */
export function lukis(g, st, skala = 2) {
  const B = BERUS[st.b]; g.save(); g.globalCompositeOperation = B.bawah ? 'multiply' : 'source-over';
  if (B.jenis === 'isi') { if (!st.P) { st.P = new Path2D(); const L = new Pelukis(st); L.maju(st.P); L.ekor(st.P); } g.globalAlpha = st.a; g.fillStyle = st.w; g.fill(st.P); }
  else if (!B.lapis) { const L = new Pelukis(st); L.maju(g); L.ekor(g); }
  else { const [x0, y0, x1, y1] = kotakJalur(st), w = Math.max(1, Math.ceil((x1 - x0) * skala)), t = Math.max(1, Math.ceil((y1 - y0) * skala)); bantu ||= document.createElement('canvas'); if (bantu.width < w + 2 || bantu.height < t + 2) { bantu.width = Math.max(bantu.width, w + 2); bantu.height = Math.max(bantu.height, t + 2); } const b = bantu.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); /* +2: sisa sapuan sebelum ini di tepi petak tidak boleh terikut sebagai garis halus */ b.clearRect(0, 0, w + 2, t + 2); b.setTransform(skala, 0, 0, skala, -x0 * skala, -y0 * skala); const L = new Pelukis(st); L.maju(b); L.ekor(b); g.globalAlpha = st.a; g.drawImage(bantu, 0, 0, w, t, x0, y0, w / skala, t / skala); if (bantu.width * bantu.height > 6e6) bantu = null; }
  g.restore();
}
/** satu halaman penuh: dakwat telus dahulu, kemudian dakwat biasa */
export function lukisSemua(g, L, skala) { for (const st of L) if (BERUS[st.b].bawah) lukis(g, st, skala); for (const st of L) if (!BERUS[st.b].bawah) lukis(g, st, skala); }

/* ================= pemadam & pilihan ================= */
const jarakRuas = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? had(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return Math.hypot(px - ax - u * dx, py - ay - u * dy); };
const silang = (ax, ay, bx, by, cx, cy, dx, dy) => { const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px); return o(ax, ay, bx, by, cx, cy) * o(ax, ay, bx, by, dx, dy) < 0 && o(cx, cy, dx, dy, ax, ay) * o(cx, cy, dx, dy, bx, by) < 0; };
/** adakah pemadam (ruas a→b, jejari R) menyentuh jalur ini? */
export function sentuh(st, ax, ay, bx, by, R) { const k = kotakJalur(st); if (Math.max(ax, bx) + R < k[0] || Math.min(ax, bx) - R > k[2] || Math.max(ay, by) + R < k[1] || Math.min(ay, by) - R > k[3]) return false; const p = st.p; for (let i = 0; i < p.length; i += 4) { const r = R + jejari(st, p[i + 2], p[i + 3]) * .85; if (jarakRuas(p[i], p[i + 1], ax, ay, bx, by) < r) return true; if (i && (silang(ax, ay, bx, by, p[i - 4], p[i - 3], p[i], p[i + 1]) || jarakRuas(ax, ay, p[i - 4], p[i - 3], p[i], p[i + 1]) < r || jarakRuas(bx, by, p[i - 4], p[i - 3], p[i], p[i + 1]) < r)) return true; } return false; }
/** potong bahagian yang disentuh sahaja; pulangkan jalur-jalur yang tinggal */
export function potong(st, ax, ay, bx, by, R) {
  const p = st.p, n = [], keluar = []; for (let i = 0; i < p.length; i += 4) { if (i) { const d = Math.hypot(p[i] - p[i - 4], p[i + 1] - p[i - 3]), m = Math.ceil(d / 1.1); for (let j = 1; j < m; j++) { const u = j / m; n.push([0, 1, 2, 3].map((q) => p[i - 4 + q] + (p[i + q] - p[i - 4 + q]) * u)); } } n.push([p[i], p[i + 1], p[i + 2], p[i + 3]]); }
  let kini = null; for (const q of n) { const r = R + jejari(st, q[2], q[3]) * .5; if (jarakRuas(q[0], q[1], ax, ay, bx, by) < r) { kini = null; continue; } if (!kini) { kini = jalurBaru(st); keluar.push(kini); } const z = kini.p, l = z.length; if (l && Math.hypot(q[0] - z[l - 4], q[1] - z[l - 3]) < .5) continue; tambahTitik(kini, ...q); }
  return keluar.filter((s) => s.p.length > 4 || p.length === 4);
}
export function dalamPoligon(st, G) { const p = st.p; let a = 0, n = 0; for (let i = 0; i < p.length; i += 4) { n++; let d = false; for (let j = 0, k = G.length - 1; j < G.length; k = j++) { const [xj, yj] = G[j], [xk, yk] = G[k]; if ((yj > p[i + 1]) !== (yk > p[i + 1]) && p[i] < (xk - xj) * (p[i + 1] - yj) / (yk - yj) + xj) d = !d; } if (d) a++; } return a / n >= .5; }
export function alih(st, dx, dy, warna) { const o = jalurBaru({ ...st, w: warna || st.w }); for (let i = 0; i < st.p.length; i += 4) tambahTitik(o, st.p[i] + dx, st.p[i + 1] + dy, st.p[i + 2], st.p[i + 3]); return o; }

/* ================= kod padat: berus|warna|saiz|telus|sudut|titik ================= */
const NAMA = Object.keys(BERUS);
export function kod(st) {
  if (st.e) return st.e; const B = [], v = (n) => { n = n < 0 ? -n * 2 - 1 : n * 2; while (n > 127) { B.push((n & 127) | 128); n >>>= 7; } B.push(n); }; let x = 0, y = 0; const p = st.p, m = BERUS[st.b].miring;
  for (let i = 0; i < p.length; i += 4) { const a = Math.round(p[i] * Q), b = Math.round(p[i + 1] * Q); v(a - x); v(b - y); B.push(Math.round(p[i + 2] * 255)); if (m) B.push(Math.round(p[i + 3] * 255)); x = a; y = b; }
  let t = ''; for (let i = 0; i < B.length; i += 8192) t += String.fromCharCode(...B.slice(i, i + 8192)); return (st.e = [st.b, st.w.slice(1), +st.s.toFixed(2), +st.a.toFixed(2), Math.round(st.u || 0), btoa(t)].join('|'));
}
/** data dari awan disemak satu persatu: yang tidak sah diabaikan, bukan dilukis */
export function nyahkod(s) {
  try {
    const [b, w, sz, a, u, d] = s.split('|'); if (!NAMA.includes(b) || !/^[0-9a-f]{6}$/i.test(w)) return null; const st = jalurBaru({ b, w: '#' + w, s: had(+sz || 1, .3, 200), a: had(+a || 1, .05, 1), u: +u || 0 }), t = atob(d), m = BERUS[b].miring; let i = 0, x = 0, y = 0;
    const v = () => { let n = 0, g = 0, c; do { c = t.charCodeAt(i++); if (c !== c) throw 0; n += (c & 127) * 2 ** g; g += 7; } while (c > 127 && g < 35); return n % 2 ? -(n + 1) / 2 : n / 2; };
    while (i < t.length) { x += v(); y += v(); const q = t.charCodeAt(i++) / 255, z = m ? t.charCodeAt(i++) / 255 : 0; if (q !== q || z !== z || Math.abs(x) > 4e4 || Math.abs(y) > 4e4) return null; st.p.push(x / Q, y / Q, q, z); }
    if (!st.p.length) return null; st.e = s; return st;
  } catch { return null; }
}
export const kodHalaman = (L) => L.map(kod).join('\n'), nyahkodHalaman = (s) => String(s || '').split('\n').map((x) => x && nyahkod(x)).filter(Boolean);

/* ================= simpanan: satu dokumen setiap halaman (users/{uid}/dakwat/{nota}-{halaman}) ================= */
export const HAD_HALAMAN = 940000; const INGAT = new Map(); let pemilik = null;
const peti = () => { if (pemilik !== D.uid) { INGAT.clear(); pemilik = D.uid; } return INGAT; };
const rujuk = (nid, h) => dok('users', D.uid, 'dakwat', `${nid}-${h}`);
export const adaDakwat = (n) => !!n?.dk && Object.keys(n.dk).length > 0;
/** semua halaman tulisan tangan sesebuah nota: { 0: [jalur…], 2: [jalur…] } */
export async function ambilDakwat(n) {
  const o = {}; await Promise.all(Object.entries(n.dk || {}).map(async ([h, v]) => { if (!/^\d{1,2}$/.test(h) || !v) return; const k = n.id + '-' + h, a = peti().get(k); if (a && a.v === v) { o[h] = a.L; return; } let s = await F.getDocFromCache(rujuk(n.id, h)).catch(() => null); if (!s?.exists() || s.data().v < v) s = await F.getDoc(rujuk(n.id, h)).catch(() => s); if (!s?.exists()) return; const L = nyahkodHalaman(s.data().d); peti().set(k, { v: s.data().v, L }); o[h] = L; })); return o;
}
export function simpanDakwat(nid, h, L, v) { const d = kodHalaman(L); if (d.length > HAD_HALAMAN) return false; peti().set(nid + '-' + h, { v, L }); F.setDoc(rujuk(nid, h), { d, v, n: nid, h: +h }).catch((e) => console.warn('dakwat', e.code)); return true; }
export function buangDakwat(nid, dk) { for (const h of Object.keys(dk || {})) { peti().delete(nid + '-' + h); buang('dakwat', nid + '-' + h); } }
export async function salinDakwat(n, idBaharu) { const o = await ambilDakwat(n), v = Date.now(), dk = {}; for (const [h, L] of Object.entries(o)) if (L.length && simpanDakwat(idBaharu, h, L, v)) dk[h] = v; return dk; }
/** lakaran kecil halaman pertama untuk senarai nota */
export function lakaranKecil(L) { if (!L?.length) return null; const c = document.createElement('canvas'), s = .5; c.width = LEBAR * s; c.height = TINGGI * s; const g = c.getContext('2d'); g.scale(s, s); lukisSemua(g, L, s); let d = c.toDataURL('image/webp', .75); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png'); return d.length < 60000 ? d : null; }
export const lakaranSah = (s) => typeof s === 'string' && s.length < 90000 && /^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(s);
