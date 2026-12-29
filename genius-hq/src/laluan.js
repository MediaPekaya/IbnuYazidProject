// Laluan orang dan kereta di seluruh kompleks: peta dalam setiap bangunan (A*), jalur jalan kaki antara bangunan, dan jalan kereta bos.
import { jalanKeluar, jalanBalik } from './kenderaan.js';
import HALANG from './halangdata.js';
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
  masjid(x, z, m = 0) { const k = kotak(x, z, m), d = pintuD(x, z); return k(MJ.x - 24.3, MJ.x + 24.3, MJ.z - 23.4, MJ.z + 24.3) || d(MJ.x, MJ.z + 24.5, 1.5) || [-1, 1].some(s => pintuT(x, z)(MJ.x + s * 24.5, MJ.z, 1.5) || k(MJ.x + s * 26.4 - 1.9, MJ.x + s * 26.4 + 1.9, MJ.z - 1.6, MJ.z + 1.6)); },
  istana(X, Z, m = 0) { const x = Z - IDZ, z = IDX - X, k = kotak(x, z, m); return k(-14.9, 14.9, -11.2, 11.1) || pintuD(x, z)(0, 11.4, .85) || k(-1.8, 1.8, 11.6, 15.4); }, // istana berpusing menghadap jalan utama
  'istana-atas'(X, Z, m = 0) { const x = Math.abs(Z - IDZ), z = IDX - X; return kotak(x, z, m)(-1, 14.9, -11.2, 11.1) && !(x < 4.1 && z > -2.2 && z < 7.3) && !(x > 7.3 && x < 9.45 && z > .85 && z < 5.75); },
  bangsal(X, Z, m = 0) { const x = Math.abs(X - BG.x), z = Z - BG.z; return x < 3.7 - m && Math.abs(z) < 3.7 - m && x + Math.abs(z) < 5.1 - m || x < 1.1 && z < -3 && z > -5.6; },
  web(x, z, m = 0) { const k = kotak(x, z, m); return k(38.5, 70.5, -11.8, 24.4) || k(36.4, 38.9, 5, 6.4) || k(70.1, 73.5, 5, 6.4) || k(71.15, 76.4, 5, 11.1); },
};
for (const n in RUMAH) BOLEH[n] = (X, z, m = 0) => { const x = Math.abs(X - RUMAH[n].x); return x < SL - .3 - m && z > F0 + .3 + m && z < FB - .3 - m || x < .85 - m && z > F0 - 1.4 && z < F0 + .5; };
export const BATAS = { utama: [-20.5, -8, 53.5, 35], masjid: [MJ.x - 28.5, MJ.z - 24, 57, 49.5], istana: [74.5, 95.6, 27.8, 30.8], 'istana-atas': [77.5, 95.6, 24.8, 30.8], web: [36, -12.5, 41.5, 38], bangsal: [BG.x - 5, BG.z - 6, 10, 11], ...Object.fromEntries(Object.entries(RUMAH).map(([n, r]) => [n, [r.x - SL - .5, F0 - 1.5, SL * 2 + 1, FB - F0 + 2]])) };
export const ARAS = { utama: 0, masjid: HB, istana: IDY, 'istana-atas': YA, web: 0, bangsal: BG.y, asramal: 0, asramap: 0 };

// Peta setiap bangunan. Halangan datang daripada bentuk 3D sebenar (halangdata.js, 8 petak semeter) dan senarai blok tangan.
//   padat  = petak yang berisi benda (dinding, TV, meja, sofa)        keras = terlalu dekat untuk badan (13 cm)        dekat = laluan jangan rapat begini (20 cm)
const urai = (s, n) => { const o = new Uint8Array(n); let i = 0, v = 0; for (const q of (s || '').split(' ')) { const k = parseInt(q, 36) || 0; if (v) o.fill(1, i, i + k); i += k; v ^= 1; } return o; };
const kembang = (a, w, h, r) => { const o = new Uint8Array(a.length), R = Math.ceil(r), C = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r) C.push([i, j]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (a[j * w + i]) for (const [x, y] of C) { const I = i + x, J = j + y; if (I >= 0 && J >= 0 && I < w && J < h) o[J * w + I] = 1; } return o; };
export class Peta {
  constructor(pj, nama = 'utama') { this.pj = pj; const [x, z, w, h] = BATAS[nama]; this.X = x; this.Z = z; this.w = Math.ceil(w * 4); this.h = Math.ceil(h * 4); this.W = Math.ceil(w * 8); this.H = Math.ceil(h * 8); this.y = ARAS[nama]; this.boleh = BOLEH[nama]; this.padat = urai(HALANG[nama], this.W * this.H); this.keras = kembang(this.padat, this.W, this.H, 1.05); this.dekat = kembang(this.padat, this.W, this.H, 1.7); this.binaSemula(); }
  ki(x) { return Math.floor((x - this.X) * 4); } kj(z) { return Math.floor((z - this.Z) * 4); } px(i) { return (i + .5) / 4 + this.X; } pz(j) { return (j + .5) / 4 + this.Z; }
  hal(a, x, z) { const i = Math.floor((x - this.X) * 8), j = Math.floor((z - this.Z) * 8); return i >= 0 && j >= 0 && i < this.W && j < this.H ? a[j * this.W + i] : 0; }
  binaSemula() {
    const { w: GW, h: GH, pj } = this, n = pj.halang.length, g = this.g ??= new Uint8Array(GW * GH);
    if (this.n !== n) { const d = this.d = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (!this.boleh(this.px(i), this.pz(j)) || this.hal(this.dekat, this.px(i), this.pz(j))) d[j * GW + i] = 1; for (const [a, b, c, e] of pj.halang) for (let j = Math.max(0, this.kj(c - .2)); j <= Math.min(GH - 1, this.kj(e + .2)); j++) for (let i = Math.max(0, this.ki(a - .2)); i <= Math.min(GW - 1, this.ki(b + .2)); i++) { const x = this.px(i), z = this.pz(j); if (x > a - .2 && x < b + .2 && z > c - .2 && z < e + .2) d[j * GW + i] = 1; } this.n = n; this.kawasan(); }
    g.set(this.d); for (const L of [pj.meja, pj.makan, pj.tetamu, pj.berkerusi, pj.tamu]) for (const t of L || []) if (!t.guna) { const i = this.ki(t.x), j = this.kj(t.z); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < GW && J < GH && g[J * GW + I] === 0 && Math.hypot(this.px(I) - t.x, this.pz(J) - t.z) < .32) g[J * GW + I] = 2; } }
  }
  // tanda kawasan yang bersambung; yang paling luas ialah ruang jalan bangunan itu
  kawasan() { const { w: GW, h: GH, d } = this, K = this.kom = new Uint16Array(GW * GH); let id = 0, lb = 0; this.besar = 0; const S = []; for (let s = 0; s < d.length; s++) { if (d[s] || K[s]) continue; id++; let n = 0; K[s] = id; S.push(s); while (S.length) { const c = S.pop(), i = c % GW, j = (c - i) / GW; n++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, q = J * GW + I; if (I < 0 || J < 0 || I >= GW || J >= GH || d[q] || K[q]) continue; K[q] = id; S.push(q); } } if (n > lb) { lb = n; this.besar = id; } } }
  sah(x, z) { const i = this.ki(x), j = this.kj(z); return i >= 0 && j >= 0 && i < this.w && j < this.h ? j * this.w + i : -1; }
  lapang(x, z) { const k = this.sah(x, z); return k >= 0 && this.boleh(x, z, .05) && this.g[k] !== 1 && !this.hal(this.dekat, x, z); }
  // tiada dinding antara titik (x, z) dan petak (a, b). Perabot tempat dia sendiri duduk (bermula di titik itu) tidak dikira
  nampak(x, z, a, b) { const l = Math.hypot(a - x, b - z), n = Math.ceil(l * 20); let awal = 1; for (let k = 0; k <= n; k++) { const u = n ? k / n : 0, h = this.hal(this.padat, x + (a - x) * u, z + (b - z) * u); if (h) { if (!awal || u * l > .75) return false; } else awal = 0; } return true; }
  // berapa meter garis itu melalui benda padat (perabot sendiri): jalan keluar yang paling lapang diutamakan
  tembus(x, z, a, b) { const l = Math.hypot(a - x, b - z), n = Math.ceil(l * 20); let k = 0; for (let i = 0; i <= n; i++) k += this.hal(this.padat, x + (a - x) * i / (n || 1), z + (b - z) * i / (n || 1)); return n ? k / n * l : 0; }
  // petak kosong paling dekat yang boleh dituju dan tidak di sebalik dinding. Pulangan [i, j, terus]: terus = boleh melangkah dari petak itu ke titik sebenar
  sel(x, z) { const { w: GW, h: GH, d, kom } = this, i = this.ki(x), j = this.kj(z), C = []; for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= GW || J >= GH) continue; const q = J * GW + I; if (!d[q] && kom[q] === this.besar) C.push([Math.hypot(this.px(I) - x, this.pz(J) - z), I, J]); } C.sort((p, q) => p[0] - q[0]); { let b = null, bk = 1e9; for (const [l, I, J] of C) { if (l >= 1.5 || l >= bk) break; if (!this.nampak(x, z, this.px(I), this.pz(J))) continue; const k = l + 4 * this.tembus(x, z, this.px(I), this.pz(J)); if (k < bk) { bk = k; b = [I, J, 1]; } } if (b) return b; } if (C.length) return [C[0][1], C[0][2], 0]; let b = null, bd = 1e9; for (let q = 0; q < d.length; q++) if (kom[q] === this.besar) { const I = q % GW, J = (q - I) / GW, l = Math.hypot(I - i, J - j); if (l < bd) { bd = l; b = [I, J, 0]; } } return b || [0, 0, 0]; }
  jelas(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 14); for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, q = this.sah(x, z); if (q < 0 || this.g[q] || this.hal(this.dekat, x, z)) return false; } return true; }
  // langkah yang tidak menembusi benda: gelongsor di tepi dinding, atau berhenti
  luncur(p, x, z) { const K = this.keras, m = this.hal(K, p.x, p.z) ? this.padat : K, ok = (a, b) => !this.hal(m, a, b); if (m !== K && !ok(p.x, p.z)) return [x, z]; /* berdiri dalam petak pepejal (bingkai pintu): keluar ikut laluan */ if (ok(x, z)) return [x, z]; if (ok(x, p.z)) return [x, p.z]; if (ok(p.x, z)) return [p.x, z]; return [p.x, p.z]; }
  cari(dari, ke, elak = []) {
    const { w: GW, h: GH } = this, [si, sj, st] = this.sel(dari.x, dari.z), [ei, ej, et] = this.sel(ke.x, ke.z), N = GW * GH, S = sj * GW + si, E = ej * GW + ei, Hf = [0], Hn = [S]; if (!et) this.gagal = (this.gagal || 0) + 1;
    const G = this._G ??= new Float32Array(N), P = this._P ??= new Int32Array(N), M = this._M ??= new Uint32Array(N), TT = this._T ??= new Uint32Array(N), cop = this._c = (this._c || 0) + 1, kos = new Map(); G[S] = 0; P[S] = -1; M[S] = cop;
    const naik = (f, n) => { let i = Hf.length; Hf.push(f); Hn.push(n); while (i) { const p = (i - 1) >> 1; if (Hf[p] <= f) break; Hf[i] = Hf[p]; Hn[i] = Hn[p]; i = p; } Hf[i] = f; Hn[i] = n; }, ambil = () => { const o = Hn[0], f = Hf.pop(), n = Hn.pop(), L = Hf.length; if (L) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= L) break; if (c + 1 < L && Hf[c + 1] < Hf[c]) c++; if (Hf[c] >= f) break; Hf[i] = Hf[c]; Hn[i] = Hn[c]; i = c; } Hf[i] = f; Hn[i] = n; } return o; };
    for (const o of elak) { const i = this.ki(o.x), j = this.kj(o.z); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const I = i + a, J = j + b, q = J * GW + I; if (I >= 0 && J >= 0 && I < GW && J < GH) kos.set(q, (kos.get(q) || 0) + 5); } }
    while (Hn.length) { const c = ambil(); if (c === E) break; if (TT[c] === cop) continue; TT[c] = cop; const i = c % GW, j = (c - i) / GW;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= GW || J >= GH) continue; const n = J * GW + I; if (this.g[n] === 1 || (a && b && (this.g[j * GW + I] === 1 || this.g[J * GW + i] === 1))) continue; const q = G[c] + Math.hypot(a, b) + (kos.get(n) || 0) + (this.g[n] === 2 ? 6 : 0); if (M[n] !== cop || q < G[n]) { M[n] = cop; G[n] = q; P[n] = c; naik(q + Math.hypot(I - ei, J - ej), n); } } }
    if (M[E] !== cop) { this.gagal = (this.gagal || 0) + 1; return []; } const L = []; for (let c = E; c >= 0; c = P[c]) L.unshift({ x: this.px(c % GW), z: this.pz(Math.floor(c / GW)) });
    // b: langkah terus dari atau ke tempat duduk sendiri (tidak disemak dengan dinding, sudah disahkan nampak)
    const o = []; let a = { x: dari.x, z: dari.z }, i = 0; if (this.g[this.sah(a.x, a.z)] === 1 || this.hal(this.dekat, a.x, a.z)) { o.push({ ...L[0], b: 1 }); a = L[0]; } while (i < L.length - 1) { let k = L.length - 1; while (k > i + 1 && !this.jelas(a, L[k])) k--; o.push(L[k]); a = L[k]; i = k; } if (et) { if (o.length && !o.at(-1).b && this.jelas(o.at(-2) || dari, ke)) o.pop(); o.push({ x: ke.x, z: ke.z, b: this.lapang(ke.x, ke.z) ? 0 : 1 }); } return o;
  }
}

// ---- jalan kaki antara bangunan: titik di atas kaki lima (atau tepi jalan tar kalau tiada kaki lima), disambung jadi graf.
// Setiap titik [x, z, l, y]: l = separuh lebar lorong yang kosong di situ. Semak dengan alat/semaklaluan bila ubah.
const t = (x, z, y = 0, l = 0, esk = 0) => ({ x, z, y, l, esk }), ZM = MJ.z, EL = ESK.lorong, E1 = ESK.depan.x1, E2 = E1 + ESK.j, B1 = ESK.belakang.x1, B2 = B1 - ESK.j, IX = IDX - 10.4, IZ = IDZ, LK = 23.05, TJ = 24.4, P = (d, u, l) => [...DU(d, u), l], ark = (d, l = .35) => P(ISTD.bulat - Math.cos(d * Math.PI / 180) * 11.45, Math.sin(d * Math.PI / 180) * 11.45, l);
export const NOD = {
  utama: [18.3, 2.35], u1: [20.3, 2.35, .3], u2: [22.7, 2.6, .3], u3: [TJ, 4.4, .15], u4: [TJ, 28.2, .15], a1: [LK, 29.6, .3], a2: [LK, 90.1, .35], a3: [LK, 149.2, .35],
  web: [37, 5.7], w1: [34.2, 4.65, .3], w2: [28.2, 4.65, .3], w3: [TJ, 4.65, .1],
  // masjid: gerbang hadapan, dataran air pancut, dua koridor berbumbung, eskalator hadapan (naik di kiri), dataran atas, eskalator belakang dan laluan keliling
  mg: [LK, ZM - 3.4, .2], g1: [19.6, ZM - 2.6, .1], g3: [15.6, ZM - 2.5, .1], g2: [7.4, ZM - 3.5, .3], m2: [-10.1, ZM + 8.2, .2], ...Object.fromEntries([['s', 1], ['t', -1]].flatMap(([n, s]) => [[n + 1, [3, ZM + s * 7.9, .3]], [n + 2, [-17.4, ZM + s * 8.1, .3]], [n + '2b', [-24, ZM + s * 8.2, .2]], [n + 3, [-26.4, ZM + s * 10.2, .3]], [n + 4, [-49.9, ZM + s * 10.4, .5]], [n + 5, [-50.9, ZM + s * 6.5, .4]], [n + 6, [E2 + 2.2, ZM + s * EL, .2]], [n + 7, [E2, ZM + s * EL]], [n + 8, [E1, ZM + s * EL, 0, HB]], [n + 9, [E1 - 2.4, ZM + s * EL, .3, HB]],
    ['b' + n + 9, [B1 + 2.4, ZM + s * EL, .3, HB]], ['b' + n + 8, [B1, ZM + s * EL, 0, HB]], ['b' + n + 7, [B2, ZM + s * EL]], ['b' + n + 6, [B2 - 1.4, ZM + s * EL, .1]], ['b' + n + 5, [-160.5, ZM + s * 8.4, .4]], ['b' + n + 4, [-151.5, ZM + s * 14, .5]], ['b' + n + 3, [-168.9, ZM + s * 7.4, .2]], [n + 'k0', [-51, ZM + s * 10.8, .3]], ['b' + n + 0, [-161, ZM + s * 11, .3]], [n + 'k1', [-60.6, ZM + s * 14, .5]], [n + 'k2', [-60.6, ZM + s * 44.3, .5]], [n + 'k3', [-151.4, ZM + s * 44.3, .5]]])),
  bg1: [-168.9, ZM, .1], bg2: [-176.45, ZM, .2], masjidb: [MJ.x - 27.4, ZM - .7, 0, HB], masjidbw: [MJ.x - 27.4, ZM + .7, 0, HB],
  // orang ramai dari gerbang utama ke gerbang belakang masjid: kaki lima selatan jalan utara, kemudian tepi jalan barat
  ut1: [18, -17, .25], ut2: [-174.6, -17, .25], ut3: [-176.55, -14.5, .1], ut4: [-176.55, ZM - 7.6, .1], ut5: [-176.55, ZM + 7.6, .1],
  // bukaan pagar selatan tanpa pintu: lintasan zebra dari parkir selatan
  m1: [-10.1, 90.2, .3], masjid: [MJ.x + 27.4, ZM - .7, 0, HB], masjidw: [MJ.x + 27.4, ZM + .7, 0, HB], bm: [MJ.x - 30.5, ZM - 1, 0, HB], bn: [MJ.x - 30.5, ZM - 33, .5, HB], bt: [MJ.x + 31.5, ZM - 33, .5, HB],
  j1: [28.9, 150.9, .3], j2: [49.4, 151.0, .25], a4: [LK, ZI, .35], a5: [LK, 73.3, .35], p1: [28.75, ZI, .4], p2: P(-1.4, -1.5, .4), p4: P(4.6, -1.5, .4), p3: P(16.4, -3.6, .35), b1: ark(-24), b2: ark(-60), b3: ark(-95), b4: ark(-130), b5: ark(-158, .3), i3: P(39.4, -2.6, .3), i2: P(40.6, 0, .3), i1: [IDX - 15.5, IZ, .4, IDY], i0: [IDX - 17.7, IZ, .4], istana: [IX, IZ, 0, IDY],
  r0: P(37.6, 3.4, .3), r1: P(36, 8.4, .3), r2: P(36, 15.9, .35), r3: P(24.1, 15.9, .35), r4: P(24.1, 19.5, .3), bangsal: [BG.x, BG.z - 3.7, 0, BG.y],
  j3: [49.4, 159.85, .3], ...Object.fromEntries(Object.entries(RUMAH).flatMap(([n, r]) => [[n + 1, [r.x, 159.85, .3]], [n + 2, [r.x, F0 - 8.6, .3]], [n + 3, [r.x, F0 - 2, .3]], [n, [r.x, F0 + 1.2]]])),
  // rumah pengawal dan pintu sisi istana
  f1: [36.95, ZI - 3.1, 0], f2: [36.95, ZI + 3.4, 0], n0: [67.5, 76.5, .3], n1: [70.2, 76.5, .1], r5: [67.5, 145.5, .3], q1: [67.5, 150.95, .25], q2: [77.4, 150.95, .25], s0: [81.6, 145.4, 0], h1: [24.4, -7.5, .1], h2: [29.7, -11.1, .1], h3: [30.0, -9.6, .1],
  // gerbang utama: lintasan jalan awam, kaki lima gerbang, lintasan jalan utara, gerbang pejabat; pos polis gerbang utama
  vj1: [16.5, -36.65, .3], vg1: [21.45, -36.2, .15], vg2: [21.8, -27.4, .15], jg: [20.98, -33.1, 0], vg3: [22.1, -24.9, .3], vg4: [21.6, -18.9, .15], vg5: [24.5, -17.4, .1], gp: [32.6, -25.2, 0],
  k1: P(36, -10.6, .35), k2: P(36, -36.6, .35), k3: [67.5, 71.3, .2], k4: [31, 71.3, .2], k6: [29.2, 71.8, .15], k5: [28.75, 73.7, .2],
};
export const SIS = [['utama', 'u1', 'u2', 'u3', 'u4', 'a1', 'mg', 'a5', 'a2', 'a4', 'a3', 'j1', 'j2'], ['a4', 'p1', 'p2', 'p4', 'p3', 'b1', 'b2', 'b3', 'b4', 'b5', 'i3', 'i2', 'i0', 'i1', 'istana'], ['b5', 'k1', 'n0', 'k2', 'k3', 'k4', 'k6', 'k5', 'a5'], ['i2', 'r0', 'r1', 'r2', 'r3', 'r4', 'bangsal'], ['j2', 'j3', 'asramal1', 'asramap1'], ['p4', 'f1'], ['p4', 'f2'], ['n0', 'n1'], ['r2', 'r5', 'q1', 'j2'], ['q1', 'q2'], ['r5', 's0'], ['u3', 'h1', 'h2'], ['h2', 'h3'], ['vj1', 'vg1', 'vg2', 'vg3', 'vg4', 'vg5', 'h1'], ['vg3', 'gp'], ...Object.keys(RUMAH).map(n => [n + 1, n + 2, n + 3, n]), ['web', 'w1', 'w2', 'w3', 'u3'], ['w3', 'u4'], ['a2', 'm1', 'm2'], ['mg', 'g1', 'g3', 'g2', 's1', 'm2', 's2', 's2b', 's3', 's4', 's5', 's6'], ['g2', 't1', 't2', 't2b', 't3', 't4', 't5', 't6'], ['s6', 't6'], ['s9', 't9'], ['s9', 'masjid'], ['t9', 'masjid'], ['s9', 'masjidw'], ['t9', 'masjidw'], ['s5', 'sk0', 'sk1', 'sk2', 'sk3', 'bs4', 'bs0', 'bs5', 'bs6'], ['t5', 'tk0', 'tk1', 'tk2', 'tk3', 'bt4', 'bt0', 'bt5', 'bt6'], ['bs6', 'bt6'], ['bs5', 'bs3', 'bg1', 'bg2'], ['bt5', 'bt3', 'bg1'], ['bs9', 'bt9', 'bm'], ...['masjidb', 'masjidbw'].flatMap(k => [['bs9', k], ['bt9', k], ['bm', k]]), ['vg4', 'ut1', 'ut2', 'ut3', 'ut4', 'bg2', 'ut5'], ['t9', 'bt', 'bn', 'bm']];
const SEHALA = [['s6', 's7'], ['s7', 's8', 1], ['s8', 's9'], ['t9', 't8'], ['t8', 't7', 0], ['t7', 't6'], ['bt6', 'bt7'], ['bt7', 'bt8', 1], ['bt8', 'bt9'], ['bs9', 'bs8'], ['bs8', 'bs7', 0], ['bs7', 'bs6']]; // eskalator: naik di lorong kiri, turun di lorong kanan
const JR = new Map(), sambung = (a, b, e = 0) => { const p = NOD[a], q = NOD[b]; (JR.get(a) || JR.set(a, []).get(a)).push([b, Math.hypot(p[0] - q[0], p[1] - q[1]), e]); };
for (const L of SIS) for (let i = 1; i < L.length; i++) { sambung(L[i - 1], L[i]); sambung(L[i], L[i - 1]); } for (const e of SEHALA) sambung(...e);
// pintu yang sedang ditutup: titik ini tidak dilalui (diisi oleh gerbang.js). Staf, bos dan isteri tidak guna gerbang hadapan masjid (STAF_ELAK): mereka masuk ikut bukaan pagar tanpa pintu
export const NOD_TUTUP = new Set(), STAF_ELAK = new Set(['g1']);
export function cariNod(a, b, elak) { const L = cari(a, b, elak) || cari(a, b, 0); if (!L) throw Error('Tiada laluan ' + a + ' ke ' + b); return L; }
function cari(a, b, elak) { const x = k => k !== a && k !== b && elak !== 0 && (NOD_TUTUP.has(k) || elak?.has(k)), d = { [a]: 0 }, dari = {}, buka = new Set([a]); while (buka.size) { let n = null; for (const k of buka) if (n == null || d[k] < d[n]) n = k; buka.delete(n); if (n === b) break; for (const [k, l, e] of JR.get(n) || []) { if (x(k)) continue; const v = d[n] + l; if (!(d[k] <= v)) { d[k] = v; dari[k] = [n, e]; buka.add(k); } } } if (!(b in d)) return null; const L = []; for (let k = b; k !== a;) { const [n, e] = dari[k], p = NOD[k]; L.unshift(t(p[0], p[1], p[3] || 0, p[2] || 0, e)); k = n; } return L; }
// blk = pintu barat masjid (dari gerbang belakang)
const pintuNod = (n, wanita, blk) => n !== 'masjid' ? n : blk ? (wanita ? 'masjidbw' : 'masjidb') : wanita ? 'masjidw' : n;
export const pintuDunia = (n, wanita, blk) => { const p = NOD[pintuNod(n, wanita, blk)]; return t(p[0], p[1], p[3] || 0); };
export const jalurDunia = (dari, ke, wanita, { blk, elak } = {}) => cariNod(pintuNod(dari, wanita, blk), pintuNod(ke, wanita, blk), elak);
export { KELAJUAN };

// ---- kereta bos: petak istana <-> petak khas di pejabat. Pandu sebelah kiri
const ZA = DU(0, 30)[1], AT = 25.05, BW = 26.85;
export const kakiKeKereta = (P, q = P) => { const lr = Math.abs(q.x - P.x) > .2 ? Math.sign(q.x - P.x) * 1.35 : 1.35, z = DU(0, 21.3)[1]; return [t(IDX - 15.5, IZ, IDY, .4), t(IDX - 17.7, IZ, 0, .4), t(...DU(41.3, 8), 0, .3), t(...DU(41.8, 16), 0, .3), t(...DU(45, 19.4), 0, .3), t(...DU(52.6, 19.6), 0, .3), t(P.x + lr - .8, z, 0, 0), t(P.x + lr, z + 1.1, 0, 0)]; };
const lurus = (a, b, n = 12) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / n)); return Array.from({ length: k + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); }; // titik rapat supaya lengkung tidak melencong
const LT = 29.5, LB = 31.5; // jalan melintang di hadapan lot pejabat laman web: lorong ke timur dan lorong ke barat
const UNDUR = {
  // dari petak istana: undur sampai cukup ruang untuk menghala ke pintu lot
  istana: s => { const u = Math.max(s.x + 3.2, 97.6), j = u - s.x; return j < 4 ? [[s.x, s.z], [s.x, s.z + 1.6], [s.x + .3, s.z + 3.3], [s.x + 1.6, s.z + 4.7], [u, s.z + 5.05]] : [[s.x, s.z], [s.x, s.z + 1.6], [s.x + .4, s.z + 3.4], [s.x + 1.7, s.z + 4.7], [s.x + 3.3, s.z + 5.05], ...lurus([s.x + 3.6, s.z + 5.05], [u, s.z + 5.05], 3)]; },
  utama: s => [[s.x, s.z], [s.x + 1.7, s.z], [s.x + 3.4, s.z - .5], [s.x + 4.4, s.z - 2.1], [s.x + 4.5, s.z - 3]],
  web: s => [[s.x, s.z], [s.x + 1.7, s.z], [s.x + 3.4, s.z - .5], [s.x + 4.4, s.z - 2.1], [s.x + 4.5, s.z - 3]],
};
const KELUAR = {
  istana: s => { const u = Math.max(s.x + 3.2, 97.6); return [[u, s.z + 5.05], [u - 2.2, ZA], [92.6, ZA], [90.2, ZA + .9], [88.7, ZA + 3.2], [88.5, ZA + 5.6], [88.5, 148], [88.4, 151], [87.5, 154.2], [85.2, 156.3], [82, 157.1], ...lurus([78, 157.3], [34, 157.3]), [30.2, 157], [27.2, 155.5], [25.5, 152.8], [AT, 149], [AT, 145]]; },
  utama: s => [[s.x + 4.5, s.z - 3], [s.x + 4.6, s.z - .4], [BW, s.z + 4], [BW, 6]],
  web: s => [[s.x + 4.5, s.z - 3], [s.x + 4.7, s.z - .4], [78, s.z + 4], ...lurus([78, 16], [78, 26]), [77.6, 29], [76.2, 30.9], [73.4, LB], ...lurus([70, LB], [33, LB])],
};
const HUJUNG = [[26.95, 64.6], [27.8, 66.3], [29.2, 67.2], [31.2, 67.5], ...lurus([35, 67.55], [104, 67.55]), [108.6, 67.8], [111.2, 69.1], [112.6, 71.6], [112.8, 74.6], ...lurus([112.8, 79], [112.8, 144]), [112.7, 149.5], [111.6, 153.6], [109, 156.3], [105.4, 157.2], [100, 157.3], [94, 157.2], [89.6, 156.4], [87, 154.2], [86, 150.8], [85.95, 147], [86, 145]];
const MASUK = {
  // petak sebelah kiri lot (dekat pintu masuk) terus lurus; yang kanan membelok ikut lorong petak
  istana: s => s.x < 92.6 ? [[86 + (s.x - 86) * .1, ZA + 4.6], [86 + (s.x - 86) * .42, ZA + 1.9], [86 + (s.x - 86) * .82, ZA - .9], [s.x, s.z + 1.9], [s.x, s.z]] : [[86.4, ZA + 2.8], [87.8, ZA + .9], [90.2, ZA + .35], ...(s.x > 96 ? [[s.x - 5.2, ZA + .3]] : []), [s.x - 2.6, ZA - .15], [s.x - .7, ZA - 1.7], [s.x, s.z + 1.7], [s.x, s.z]],
  utama: s => [[AT, s.z + 4], [24.5, s.z + 1.6], [23.6, s.z + .4], [s.x, s.z]],
  web: s => [...lurus([34, LT], [69.5, LT]), [73, 29.9], [75.4, 29.6], [76.7, 28.3], [77.1, 26.2], [77.15, 22.5], [77.2, s.z + 6], [77, s.z + 3.1], [76, s.z + 1.1], [74.7, s.z + .2], [s.x, s.z]],
};
// jalan penuh kereta bos antara istana, petak khas pejabat utama dan petak khas pejabat laman web
export const jalanKereta = (dari, ke, P, S) => ({ undur: UNDUR[dari](P), maju: [...KELUAR[dari](P), ...({
  'istana-utama': () => lurus([AT, 133], [AT, 6]), 'istana-web': () => [...lurus([AT, 133], [AT, 37]), [25.2, 33.4], [26.3, 30.9], [28.6, 29.7]],
  'utama-istana': () => [...lurus([BW, 18], [BW, 62.6]), ...HUJUNG], 'utama-web': () => [...lurus([BW, 16], [BW, 26.4]), [26.95, 28.6], [28, 30], [30.2, 30.2]],
  'web-istana': () => [[30.4, 31.2], [28.3, 31.2], [27.05, 32.4], [26.8, 34.8], ...lurus([BW, 38.5], [BW, 62.6]), ...HUJUNG], 'web-utama': () => [[30, 31.3], [27.3, 30.4], [25.5, 28.3], [AT, 25], ...lurus([AT, 21], [AT, 6])],
})[dari + '-' + ke](), ...MASUK[ke](S)] });
// ---- kenderaan ke masjid. Dari istana dan asrama: jalan selatan masjid; dari pejabat: jalan utara. Semua parkir di sebelah gerbang belakang
const LS1 = 127.25, LS2 = 125.2, NU1 = -19.5, NU2 = -22.5, BU = -185.15, BS = -183.05, JH1 = 157.3, JH2 = 153.7;
const keJB = s => [...lurus([AT, 140], [AT, 132.6]), [24.95, 129.4], [24.3, 127.5], [22.7, 126.5], [20.4, 126.5], ...lurus([14, LS1], [-178, LS1]), [-181.6, 126.9], [-184, 125.4], [-185, 122.6], ...lurus([BU, 118], [BU, s.z + 7.5]), [BU + .25, s.z + 3.4], [-183.6, s.z + .9], [-181.8, s.z + .06], [s.x, s.z]]; // masuk dari selatan
const dariUtara = s => [[25.75, -12], [25.2, -15.8], [23.6, -18.3], [20.8, -19.4], ...lurus([17, NU1], [-177, NU1]), [-180.4, -19.1], [-182.4, -17.4], [BS, -14], ...lurus([BS, -10], [BS, s.z - 6.5]), [-182.9, s.z - 3], [-182.2, s.z - 1], [-181, s.z - .1], [s.x, s.z]];
const hala = (P, z) => [[P.x, P.z], [P.x - 1.6, P.z], [-182.4, P.z + z * .4], [z > 0 ? BU + .45 : BS - .1, P.z + z * 2.3], [z > 0 ? BU : BS, P.z + z * 4.4]];
const keSelatan = P => [[BS, P.z - 4.4], ...lurus([BS, P.z - 1], [BS, 118.5]), [-183.2, 122.6], [-182.9, 125], [-181.2, 126.3], [-178.6, 126.1], ...lurus([-172, LS2], [18, LS2]), [22, 125.5], [25, 126.9], [26.5, 129.4], ...lurus([BW, 133], [BW, 148]), [27.2, 151], [28.8, 153.1], [31.6, JH2]];
const keUtara = P => [[BU, P.z + 4.4], ...lurus([BU, P.z + 1], [BU, -16]), [-184.9, -19.6], [-183.2, -21.8], [-180, NU2], ...lurus([-176, NU2], [19, NU2]), [23.2, -22.1], [25.8, -20.3], [26.8, -17]];
export function jalanMasjid(dari, ke, P, S) {
  if (ke === 'masjid') {
    if (dari === 'istana') return { undur: UNDUR.istana(P), maju: [...KELUAR.istana(P), ...keJB(S)] };
    if (dari === 'web') return { undur: UNDUR.web(P), maju: [...KELUAR.web(P), [30, 31.3], [27.3, 30.4], [25.5, 28.3], [AT, 25], ...lurus([AT, 21], [AT, -6]), ...dariUtara(S)] };
    if (dari === 'utama') { const u = jalanKeluar(P); return { undur: u.undur, maju: [...u.maju.slice(0, 2), [25.6, Math.min(-8, P.z - 3)], ...dariUtara(S)] }; }
    const c = RUMAH[dari].x; return { undur: [[P.x, P.z], [P.x, P.z + 1], [P.x + .5, 166.8], [P.x + 1.6, 167.2], [P.x + 2.3, 167.2]], maju: [[P.x + 2.3, 167.2], ...lurus([P.x, 167.2], [c + 2.4, 167.2], 3), [c + .7, 166.7], [c - .1, 165.2], [c - .2, 161.5], [c - .6, 159.3], [c - 2.4, 157.7], ...lurus([c - 5, JH1], [34, JH1]), [30.2, 157], [27.2, 155.5], [25.5, 152.8], [AT, 149], [AT, 145], ...keJB(S)] };
  }
  if (ke === 'utama') { const J = jalanBalik(S), i = J.findIndex(p => p[1] > -17); return { undur: hala(P, 1), maju: [...keUtara(P), ...J.slice(i)] }; }
  if (ke === 'web') return { undur: hala(P, 1), maju: [...keUtara(P), ...lurus([BW, -13], [BW, 26.4]), [26.95, 28.6], [28, 30], [30.2, 30.2], ...MASUK.web(S)] };
  if (ke === 'istana') return { undur: hala(P, -1), maju: [...keSelatan(P), ...lurus([35, JH2], [79, JH2]), [83, 153.7], [85.3, 152.7], [86.1, 150.4], [86.1, 147], ...MASUK.istana(S)] };
  const c = RUMAH[ke].x; return { undur: hala(P, -1), maju: [...keSelatan(P), ...lurus([35, JH2], [c - 5.4, JH2]), [c - 2.2, 154.1], [c - .5, 155.9], [c + .2, 158.4], [c + .2, 161.5], [c + .2, 165], [c + .9, 166.7], [c + 2.6, 167.2], ...lurus([c + 3.6, 167.2], [Math.max(c + 3.8, S.x - 2.2), 167.2], 3), [S.x - .7, 166.9], [S.x, 166.1], [S.x, S.z]] };
}
