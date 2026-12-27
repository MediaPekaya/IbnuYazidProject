// Laluan orang dan kereta di seluruh kompleks: peta dalam setiap bangunan (A*), jalur jalan kaki antara bangunan, dan jalan kereta bos.
import { XP, DS, XK, ZT, TAMAN, WAKAF } from './sayap.js';
import { PX as IDX, PZ as IDZ, IB as IDY, YA } from './pelanistana.js';
import { MJ, HB, ESK, KELAJUAN } from './masjid.js';
import { BG } from './bangsal.js';
import { ZI, DU, ISTD, LORONG } from './pelantepi.js';
import { RUMAH, F0, FB, SL } from './pelanasrama.js';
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
  istana(X, Z, m = 0) { const x = Z - IDZ, z = IDX - X, k = kotak(x, z, m); return k(-14.9, 14.9, -11.2, 11.1) || pintuD(x, z)(0, 11.4, .85) || k(-1.8, 1.8, 11.6, 15.4); }, // istana berpusing menghadap jalan utama
  'istana-atas'(X, Z, m = 0) { const x = Math.abs(Z - IDZ), z = IDX - X; return kotak(x, z, m)(-1, 14.9, -11.2, 11.1) && !(x < 4.1 && z > -2.2 && z < 7.3) && !(x > 7.3 && x < 9.45 && z > .85 && z < 5.75); },
  bangsal(X, Z, m = 0) { const x = Math.abs(X - BG.x), z = Z - BG.z; return x < 3.7 - m && Math.abs(z) < 3.7 - m && x + Math.abs(z) < 5.1 - m || x < 1.1 && z < -3 && z > -5.6; },
  web(x, z, m = 0) { const k = kotak(x, z, m); return k(38.5, 70.5, -11.8, 24.4) || k(36.4, 38.9, 5, 6.4) || k(70.1, 73.5, 5, 6.4); },
};
for (const n in RUMAH) BOLEH[n] = (X, z, m = 0) => { const x = Math.abs(X - RUMAH[n].x); return x < SL - .3 - m && z > F0 + .3 + m && z < FB - .3 - m || x < .85 - m && z > F0 - 1.4 && z < F0 + .5; };
const BATAS = { utama: [-20.5, -8, 53.5, 35], masjid: [-24, 41.5, 23.5, 25.5], istana: [74.5, 95.6, 27.8, 30.8], 'istana-atas': [77.5, 95.6, 24.8, 30.8], web: [36, -12.5, 39, 38], bangsal: [BG.x - 5, BG.z - 6, 10, 11], ...Object.fromEntries(Object.entries(RUMAH).map(([n, r]) => [n, [r.x - SL - .5, F0 - 1.5, SL * 2 + 1, FB - F0 + 2]])) }, ARAS = { utama: 0, masjid: HB, istana: IDY, 'istana-atas': YA, web: 0, bangsal: BG.y, asramal: 0, asramap: 0 };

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

// ---- jalan kaki antara bangunan: titik di atas kaki lima (atau tepi jalan tar kalau tiada kaki lima), disambung jadi graf.
// Setiap titik [x, z, l, y]: l = separuh lebar lorong yang kosong di situ. Semak dengan alat/semaklaluan bila ubah.
const t = (x, z, y = 0, l = 0, esk = 0) => ({ x, z, y, l, esk }), EA = ESK.x + ESK.lorong, ET = ESK.x - ESK.lorong, IX = IDX - 10.4, IZ = IDZ, LK = 23.05, TJ = 24.4, P = (d, u, l) => [...DU(d, u), l], ark = (d, l = .35) => P(ISTD.bulat - Math.cos(d * Math.PI / 180) * 11.45, Math.sin(d * Math.PI / 180) * 11.45, l);
const NOD = {
  utama: [18.3, 2.35], u1: [20.3, 2.35, .3], u2: [22.7, 2.6, .3], u3: [TJ, 4.4, .15], u4: [TJ, 28.2, .15], a1: [LK, 29.6, .3], a2: [LK, 90.1, .35], a3: [LK, 149.2, .35],
  web: [37, 5.7], w1: [34.2, 4.65, .3], w2: [28.2, 4.65, .3], w3: [TJ, 4.65, .1],
  m1: [-12, 90.2, .4], m2: [-14.2, 87.3, .3], m3: [-13.4, 84.4, .3], m4: [ET, 82.5], m5: [ET, ESK.z2], m6: [ET, ESK.z1, 0, HB], m7: [ET, 70.3, 0, HB], n1: [-8.2, 90.2, .4], n2: [-6, 87.3, .3], n3: [-6.8, 84.4, .3], n4: [EA, 82.5], n5: [EA, ESK.z2], n6: [EA, ESK.z1, 0, HB], n7: [EA, 70.3, 0, HB], q1: [MJ.x + .6, 67.6, .3, HB], q2: [-14.6, 68.6, .3, HB], q3: [MJ.x - 8.4, 67.6, .3, HB], masjid: [MJ.x, MJ.z + 10.9, 0, HB], masjidw: [MJ.x - 9.3, MJ.z + 10.9, 0, HB],
  j1: [28.9, 150.9, .3], j2: [49.4, 151.0, .25], a4: [LK, ZI, .35], a5: [LK, 73.3, .35], p1: [28.75, ZI, .4], p2: P(-1.4, -1.5, .4), p4: P(4.6, -1.5, .4), p3: P(16.4, -3.6, .35), b1: ark(-24), b2: ark(-60), b3: ark(-95), b4: ark(-130), b5: ark(-158, .3), i3: P(39.4, -2.6, .3), i2: P(40.6, 0, .3), i1: [IDX - 15.5, IZ, .4, IDY], i0: [IDX - 17.7, IZ, .4], istana: [IX, IZ, 0, IDY],
  r0: P(37.6, 3.4, .3), r1: P(36, 8.4, .3), r2: P(36, 15.9, .35), r3: P(24.1, 15.9, .35), r4: P(24.1, 19.5, .3), bangsal: [BG.x, BG.z - 3.7, 0, BG.y],
  j3: [49.4, 159.85, .3], ...Object.fromEntries(Object.entries(RUMAH).flatMap(([n, r]) => [[n + 1, [r.x, 159.85, .3]], [n + 2, [r.x, F0 - 8.6, .3]], [n + 3, [r.x, F0 - 2, .3]], [n, [r.x, F0 + 1.2]]])),
  k1: P(36, -10.6, .35), k2: P(36, -36.6, .35), k3: [67.5, 71.3, .2], k4: [31, 71.3, .2], k6: [29.2, 71.8, .15], k5: [28.75, 73.7, .2],
};
const SIS = [['utama', 'u1', 'u2', 'u3', 'u4', 'a1', 'a5', 'a2', 'a4', 'a3', 'j1', 'j2'], ['a4', 'p1', 'p2', 'p4', 'p3', 'b1', 'b2', 'b3', 'b4', 'b5', 'i3', 'i2', 'i0', 'i1', 'istana'], ['b5', 'k1', 'k2', 'k3', 'k4', 'k6', 'k5', 'a5'], ['i2', 'r0', 'r1', 'r2', 'r3', 'r4', 'bangsal'], ['j2', 'j3', 'asramal1', 'asramap1'], ...Object.keys(RUMAH).map(n => [n + 1, n + 2, n + 3, n]), ['web', 'w1', 'w2', 'w3', 'u3'], ['w3', 'u4'], ['m1', 'a2'], ['n1', 'a2'], ['n1', 'm1'], ['q1', 'masjid'], ['q2', 'q3', 'masjidw']];
const SEHALA = [['q1', 'm7'], ['q2', 'm7'], ['m7', 'm6'], ['m6', 'm5', 1], ['m5', 'm4', 0], ['m4', 'm3'], ['m3', 'm2'], ['m2', 'm1'], ['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n5'], ['n5', 'n6', 1], ['n6', 'n7'], ['n7', 'q1'], ['n7', 'q2']]; // eskalator: turun di lorong kiri, naik di lorong kanan
const JR = new Map(), sambung = (a, b, e = 0) => { const p = NOD[a], q = NOD[b]; (JR.get(a) || JR.set(a, []).get(a)).push([b, Math.hypot(p[0] - q[0], p[1] - q[1]), e]); };
for (const L of SIS) for (let i = 1; i < L.length; i++) { sambung(L[i - 1], L[i]); sambung(L[i], L[i - 1]); } for (const e of SEHALA) sambung(...e);
export function cariNod(a, b) { const d = { [a]: 0 }, dari = {}, buka = new Set([a]); while (buka.size) { let n = null; for (const k of buka) if (n == null || d[k] < d[n]) n = k; buka.delete(n); if (n === b) break; for (const [k, l, e] of JR.get(n) || []) { const v = d[n] + l; if (!(d[k] <= v)) { d[k] = v; dari[k] = [n, e]; buka.add(k); } } } const L = []; for (let k = b; k !== a;) { const [n, e] = dari[k], p = NOD[k]; L.unshift(t(p[0], p[1], p[3] || 0, p[2] || 0, e)); k = n; } return L; }
const pintuNod = (n, wanita) => n === 'masjid' && wanita ? 'masjidw' : n;
export const pintuDunia = (n, wanita) => { const p = NOD[pintuNod(n, wanita)]; return t(p[0], p[1], p[3] || 0); };
export const jalurDunia = (dari, ke, wanita) => cariNod(pintuNod(dari, wanita), pintuNod(ke, wanita));
export { KELAJUAN };

// ---- kereta bos: petak istana <-> petak khas di pejabat. Pandu sebelah kiri
const ZA = DU(0, 30)[1], AT = 25.05, BW = 26.85;
export const kakiKeKereta = (P, q = P) => { const lr = Math.abs(q.x - P.x) > .2 ? Math.sign(q.x - P.x) * 1.35 : 1.35, z = DU(0, 21.3)[1]; return [t(IDX - 15.5, IZ, IDY, .4), t(IDX - 17.7, IZ, 0, .4), t(...DU(41.3, 8), 0, .3), t(...DU(41.8, 16), 0, .3), t(...DU(45, 19.4), 0, .3), t(...DU(52.6, 19.6), 0, .3), t(P.x + lr - .8, z, 0, 0), t(P.x + lr, z + 1.1, 0, 0)]; };
const lurus = (a, b, n = 12) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / n)); return Array.from({ length: k + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); }; // titik rapat supaya lengkung tidak melencong
export const keretaDari = {
  istana: s => ({ undur: [[s.x, s.z], [s.x, s.z + 1.6], [s.x + .3, s.z + 3.3], [s.x + 1.6, s.z + 4.7], [s.x + 3.2, s.z + 5.05]], maju: [[s.x + 3.2, s.z + 5.05], [s.x, ZA], [92.6, ZA], [90.2, ZA + .9], [88.7, ZA + 3.2], [88.5, ZA + 5.6], [88.5, 148], [88.4, 151], [87.5, 154.2], [85.2, 156.3], [82, 157.1], ...lurus([78, 157.3], [34, 157.3]), [30.2, 157], [27.2, 155.5], [25.5, 152.8], [AT, 149], [AT, 145]] }),
  utama: s => ({ undur: [[s.x, s.z], [s.x + 1.7, s.z], [s.x + 3.4, s.z - .5], [s.x + 4.4, s.z - 2.1], [s.x + 4.5, s.z - 3]], maju: [[s.x + 4.5, s.z - 3], [s.x + 4.6, s.z - .4], [BW, s.z + 4], ...lurus([BW, 6], [BW, 62.6]), [26.95, 64.6], [27.8, 66.3], [29.2, 67.2], [31.2, 67.5], ...lurus([35, 67.55], [104, 67.55]), [108.6, 67.8], [111.2, 69.1], [112.6, 71.6], [112.8, 74.6], ...lurus([112.8, 79], [112.8, 144]), [112.7, 149.5], [111.6, 153.6], [109, 156.3], [105.4, 157.2], [100, 157.3], [94, 157.2], [89.6, 156.4], [87, 154.2], [86, 150.8], [85.95, 147], [86, 145]] }),
};
export const keretaKe = { istana: s => [[86.4, ZA + 2.8], [87.8, ZA + .9], [90.2, ZA + .35], [s.x - 5.2, ZA + .3], [s.x - 2.6, ZA - .15], [s.x - .7, ZA - 1.7], [s.x, s.z + 1.7], [s.x, s.z]], utama: s => [...lurus([AT, 133], [AT, 6]), [AT, s.z + 4], [24.5, s.z + 1.6], [23.6, s.z + .4], [s.x, s.z]] };
