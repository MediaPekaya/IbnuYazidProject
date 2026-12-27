// Laluan orang dan kereta di seluruh kompleks: peta dalam setiap bangunan (A*), jalur jalan kaki antara bangunan, dan jalan kereta bos.
import { XP, DS, XK, ZT, TAMAN, WAKAF } from './sayap.js';
import { IDX, IDZ, IDY } from './rumahbos.js';
import { MJ, HB, ESK, KELAJUAN } from './masjid.js';
import { TAPAK_IST, PX } from './istanadigital.js';
const W = 12, D = 8, ZP = 1.12;

const kotak = (x, z, m) => (a, b, c, d) => x > a + m && x < b - m && z > c + m && z < d - m, pintuT = (x, z) => (X, Z, w = .45) => Math.abs(x - X) < .56 && Math.abs(z - Z) < w, pintuD = (x, z) => (X, Z, w = .5) => Math.abs(z - Z) < .6 && Math.abs(x - X) < w;
// kawasan yang boleh dipijak dalam setiap dunia. Perabot dan dinding dalam ditolak oleh pj.halang
const BOLEH = {
  utama(x, z, m = 0) {
    const k = kotak(x, z, m), p = pintuT(x, z), j = Math.hypot(x - TAMAN.x, z - TAMAN.z);
    return k(-W + .35, W - .35, -D + .3, DS - .3) || k(XK + .3, -W - .5, -D + .3, DS - .3) || p(-W - .1, ZT) || p(-W - .1, ZP) || p(W + .1, -1.3) || k(12.6, 18.95, -D + .3, 7.75) || p(19.3, 2.35, .7) || k(19.5, 24, -6.9, 8.3)
      || (Math.abs(x - XP) < .5 && z > DS - .5 && z < TAMAN.z - 2.6) || (j > 2.35 && j < 3.2) || (j >= 3.1 && k(-10.8, 24, TAMAN.z - .65, TAMAN.z + .65)) || k(WAKAF.x - 2, WAKAF.x + 2, WAKAF.z - 2, WAKAF.z + 2) || k(24, 27.9, -6.9, 26) || k(19.5, 24, 9.3, 19.1) || k(27.9, 32.2, -6.5, 18.4);
  },
  masjid(x, z, m = 0) { const k = kotak(x, z, m), d = pintuD(x, z); return k(MJ.x - 10.7, MJ.x + 10.7, MJ.z - 12.1, MJ.z + 8.3) || d(MJ.x, MJ.z + 8.6) || d(MJ.x - 9.3, MJ.z + 8.6) || k(MJ.x - 11, MJ.x + 11, MJ.z + 8.9, MJ.z + 12); },
  istana(x, z, m = 0) { const k = kotak(x, z, m); return k(IDX - 4.65, IDX + 22.5, IDZ - 7.95, IDZ + 11.1) || pintuD(x, z)(IDX + 9, IDZ + 11.4, .6) || k(IDX + 7, IDX + 11, IDZ + 11.7, IDZ + 13.8); },
  web(x, z, m = 0) { const k = kotak(x, z, m); return k(38.5, 70.5, -11.8, 24.4) || k(70.4, 75, 16.8, 18.6); },
};
const BATAS = { utama: [-20.5, -8, 53.5, 35], masjid: [-24, 41.5, 23.5, 25.5], istana: [50, 73, 29, 23], web: [38, -12.5, 37.5, 38] }, ARAS = { utama: 0, masjid: HB, istana: IDY, web: 0 };

export class Peta {
  constructor(pj, nama = 'utama') { this.pj = pj; const [x, z, w, h] = BATAS[nama]; this.X = x; this.Z = z; this.w = Math.ceil(w * 4); this.h = Math.ceil(h * 4); this.y = ARAS[nama]; this.boleh = BOLEH[nama]; this.binaSemula(); }
  ki(x) { return Math.floor((x - this.X) * 4); } kj(z) { return Math.floor((z - this.Z) * 4); } px(i) { return (i + .5) / 4 + this.X; } pz(j) { return (j + .5) / 4 + this.Z; }
  binaSemula() {
    const { w: GW, h: GH, pj } = this, n = pj.halang.length, g = this.g ??= new Uint8Array(GW * GH);
    if (this.n !== n) { const d = this.d = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (!this.boleh(this.px(i), this.pz(j))) d[j * GW + i] = 1; for (const [a, b, c, e] of pj.halang) for (let j = Math.max(0, this.kj(c - .2)); j <= Math.min(GH - 1, this.kj(e + .2)); j++) for (let i = Math.max(0, this.ki(a - .2)); i <= Math.min(GW - 1, this.ki(b + .2)); i++) { const x = this.px(i), z = this.pz(j); if (x > a - .2 && x < b + .2 && z > c - .2 && z < e + .2) d[j * GW + i] = 1; } this.n = n; }
    g.set(this.d); for (const L of [pj.meja, pj.makan, pj.tetamu, pj.berkerusi, pj.tamu]) for (const t of L || []) if (!t.guna) { const i = this.ki(t.x), j = this.kj(t.z); if (i >= 0 && j >= 0 && i < GW && j < GH && g[j * GW + i] === 0) g[j * GW + i] = 2; }
  }
  sah(x, z) { const i = this.ki(x), j = this.kj(z); return i >= 0 && j >= 0 && i < this.w && j < this.h ? j * this.w + i : -1; }
  lapang(x, z) { const k = this.sah(x, z); return k >= 0 && this.boleh(x, z, .05) && this.g[k] !== 1; }
  sel(x, z) { const { w: GW, h: GH } = this, i = Math.max(0, Math.min(GW - 1, this.ki(x))), j = Math.max(0, Math.min(GH - 1, this.kj(z))); if (this.g[j * GW + i] !== 1) return [i, j]; for (let q = 1; q < 12; q++) { let b = null, bd = 1e9; for (let a = -q; a <= q; a++) for (let c = -q; c <= q; c++) { const I = i + a, J = j + c; if (I < 0 || J < 0 || I >= GW || J >= GH || this.g[J * GW + I] === 1) continue; const d = a * a + c * c; if (d < bd) { bd = d; b = [I, J]; } } if (b) return b; } return [i, j]; }
  jelas(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 8); for (let k = 0; k <= n; k++) { const q = this.sah(a.x + (b.x - a.x) * k / n, a.z + (b.z - a.z) * k / n); if (q < 0 || this.g[q]) return false; } return true; }
  cari(dari, ke, elak = []) {
    const { w: GW, h: GH } = this, [si, sj] = this.sel(dari.x, dari.z), [ei, ej] = this.sel(ke.x, ke.z), N = GW * GH, G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), S = sj * GW + si, E = ej * GW + ei, tutup = new Uint8Array(N), kos = new Float32Array(N), Hf = [0], Hn = [S]; G[S] = 0;
    const naik = (f, n) => { let i = Hf.length; Hf.push(f); Hn.push(n); while (i) { const p = (i - 1) >> 1; if (Hf[p] <= f) break; Hf[i] = Hf[p]; Hn[i] = Hn[p]; i = p; } Hf[i] = f; Hn[i] = n; }, ambil = () => { const o = Hn[0], f = Hf.pop(), n = Hn.pop(), L = Hf.length; if (L) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= L) break; if (c + 1 < L && Hf[c + 1] < Hf[c]) c++; if (Hf[c] >= f) break; Hf[i] = Hf[c]; Hn[i] = Hn[c]; i = c; } Hf[i] = f; Hn[i] = n; } return o; };
    for (const o of elak) { const i = this.ki(o.x), j = this.kj(o.z); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < GW && J < GH) kos[J * GW + I] += 5; } }
    while (Hn.length) { const c = ambil(); if (c === E) break; if (tutup[c]) continue; tutup[c] = 1; const i = c % GW, j = (c - i) / GW;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= GW || J >= GH) continue; const n = J * GW + I; if (this.g[n] === 1 || (a && b && (this.g[j * GW + I] === 1 || this.g[J * GW + i] === 1))) continue; const q = G[c] + Math.hypot(a, b) + kos[n] + (this.g[n] === 2 ? 6 : 0); if (q < G[n]) { G[n] = q; P[n] = c; naik(q + Math.hypot(I - ei, J - ej), n); } } }
    const L = []; for (let c = E; c >= 0; c = P[c]) L.unshift({ x: this.px(c % GW), z: this.pz(Math.floor(c / GW)) }); if (L.length < 2 && S !== E) { this.gagal = (this.gagal || 0) + 1; return [ke]; } const o = []; let a = { x: dari.x, z: dari.z }, i = 0; while (i < L.length - 1) { let k = L.length - 1; while (k > i + 1 && !this.jelas(a, L[k])) k--; o.push(L[k]); a = L[k]; i = k; } if (this.g[E] !== 1) { o.pop(); o.push({ x: ke.x, z: ke.z }); } return o.length ? o : [ke];
  }
}

// ---- jalan kaki antara bangunan. l = separuh lebar yang boleh disimpangi (supaya tak berjalan sebaris), esk = berdiri atas eskalator
const t = (x, z, y = 0, l = 0, esk = 0) => ({ x, z, y, l, esk }), JA = 24.7, EA = ESK.x + ESK.lorong, ET = ESK.x - ESK.lorong, IX = IDX + 9, IZ = IDZ + 11.4;
const PINTU = { utama: () => t(18.3, 2.35), masjid: w => t(MJ.x - (w ? 9.3 : 0), MJ.z + 10.9, HB), istana: () => t(IX, IZ + 1.6, IDY), web: () => t(74, 17.7) };
const KELUAR = {
  utama: () => [t(20.2, 2.35), t(22.6, 2.35, 0, .4), t(JA, 3.4, 0, .5)],
  masjid: w => [...(w ? [t(MJ.x - 8.4, 67.6, HB, .3), t(-14.6, 68.6, HB, .3)] : [t(MJ.x + .2, 67.6, HB, .3)]), t(ET, 70.3, HB), t(ET, ESK.z1, HB), t(ET, ESK.z2, 0, 0, 1), t(ET, 82.5), t(-13.4, 84.4, 0, .3), t(-14.2, 87.3, 0, .3), t(-12, 90.2, 0, .4), t(23.6, 90.2, 0, .5), t(JA, 90.2, 0, .4)],
  istana: () => [t(IX, 98.2, IDY, .3), t(IX, 101.3, 0, .3), t(IX, 104.2, 0, .4), t(70.6, 106.6, 0, .4), t(74.4, 111.4, 0, .4), t(74.4, 118.6, 0, .4), t(70.4, 124.4, 0, .4), t(65, 128, 0, .5), t(63.6, 141, 0, .3), t(62.5, 145.4), t(62.5, 150.6), t(60, 152.6, 0, .4), t(29, 152.6, 0, .4), t(JA, 151, 0, .4)],
  web: () => [t(77, 19, 0, .4), t(77, 29.6, 0, .4), t(30, 30, 0, .4), t(JA, 30.4, 0, .4)],
};
const MASUK = { masjid: w => [t(JA, 90.2, 0, .4), t(23.6, 90.2, 0, .5), t(-8.2, 90.2, 0, .4), t(-6, 87.3, 0, .3), t(-6.8, 84.4, 0, .3), t(EA, 82.5), t(EA, ESK.z2), t(EA, ESK.z1, HB, 0, 1), t(EA, 70.3, HB), ...(w ? [t(-14.6, 68.6, HB, .3), t(MJ.x - 8.4, 67.6, HB, .3)] : [t(MJ.x + 1, 67.6, HB, .3)])] };
export const pintuDunia = (n, wanita) => PINTU[n](wanita);
export function jalurDunia(dari, ke, wanita) { const A = KELUAR[dari](wanita), B = MASUK[ke]?.(wanita) || [...KELUAR[ke](wanita)].reverse(); return [...A, ...B, PINTU[ke](wanita)]; }
export { KELAJUAN };

// ---- kereta bos: petak istana <-> petak khas di pejabat. Pandu sebelah kiri
const Q = (x, y) => { const p = PX(x, y); return [p[0] + TAPAK_IST.x1, p[1] + TAPAK_IST.z2]; }, AT = 24.95, BW = 26.85;
export const kakiKeKereta = s => [t(IX, 98.2, IDY, .3), t(IX, 101.3, 0, .3), t(68.4, 104.3, 0, .3), t(73.6, 107.8, 0, .3), t(78.4, 110, 0, .3), t(86.4, 103, 0, .3), t(94, 101.6, 0, .3), t(98.6, 98.6, 0, .3), t(99.6, Math.min(97.4, s.z + 1.2), 0, .1)];
export const keretaDari = {
  istana: s => ({ undur: [[s.x, s.z], [s.x - 1.7, s.z], [s.x - 3.9, s.z - .5], [s.x - 4.5, s.z - 2.6], [s.x - 4.5, s.z - 3.4]], maju: [[s.x - 4.5, s.z - 3.4], [s.x - 4.5, s.z], [99.3, Math.max(95.6, s.z + 1)], [98.6, 99.2], [96, 101.7], [92, 102.3], Q(935, 705), Q(850, 768), Q(778, 838), Q(728, 910), Q(702, 985), Q(706, 1075), Q(734, 1180), Q(720, 1290), Q(716, 1360), [73.4, 153], [71.4, 155.9], [67, 156.9], [40, 156.9], [30, 156.7], [26.7, 155.4], [25.2, 152], [AT, 147]] }),
  utama: s => ({ undur: [[s.x, s.z], [s.x + 1.7, s.z], [s.x + 3.7, s.z - .6], [s.x + 4.7, s.z - 2.4], [s.x + 4.8, s.z - 3.3]], maju: [[s.x + 4.8, s.z - 3.3], [BW, s.z + 1], [BW, 10], [BW, 60], [BW, 146], [27.2, 150], [29.6, 152.8], [34, 153.2], [53, 153.2], [57, 152.2], [58.5, 149.4], Q(476, 1290), Q(500, 1185), Q(506, 1070), Q(480, 985), Q(425, 930), Q(409, 858), Q(440, 765), Q(500, 716), Q(565, 702), Q(640, 716), Q(712, 752), Q(780, 738), Q(850, 690), Q(893, 610), Q(886, 400), Q(868, 240), Q(900, 184), Q(960, 170), Q(1050, 172)] }),
};
export const keretaKe = { istana: s => s.z < 79 ? [[96.6, s.z - 3.6], [98.6, s.z - 2.2], [100.6, s.z - .5], [s.x, s.z]] : [[98.2, 72], [99.2, 75], [99.3, s.z - 4], [99.7, s.z - 2], [101, s.z - .4], [s.x, s.z]], utama: s => [[AT, 60], [AT, 6], [AT, s.z + 4], [24.5, s.z + 1.6], [23.6, s.z + .4], [s.x, s.z]] };
