// Taman dan perkarangan Masjid Genius Digital: gerbang besar hadapan (jalan utama) dan belakang (jalan barat), kolam pantulan, air pancut,
// dua laluan pejalan kaki berbumbung, parkir, tiang lampu dan landskap empat petak gaya Taj Mahal. Semua koordinat dunia.
import * as T from 'three';
import { alatTapak, parkir } from './tapak.js';
import { gapura, LG } from './gapura.js';
import { tumbuh } from './pokok.js';
import { ktk, sld, bla, mesh, warnai, kulitLengkung } from './zon.js';
import { MJ, PLIN, ESK, W, marmar, lancip, tolak, torus, bawang, teratai } from './masjid.js';
import { JB, PM } from './pelantepi.js';
import { tamanBunga } from './tamanbunga.js';
import { PETAK_TASIK, TX } from './tamantasik.js';
const PI = Math.PI, CZ = MJ.z;
export const GH = { x: 17.5, z: CZ }, GK = { x: -174.4, z: CZ }, KORI = { z: [CZ - 10.4, CZ + 10.4], x1: -48.6, x2: -27.4 }, UTARA = -14, SELATAN = 2 * CZ - UTARA, BARAT = -188; // gerbang hadapan, gerbang belakang, koridor berbumbung, sempadan tapak
const kotak = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

// koridor marmar: tiang berlengkung di kiri kanan, bumbung lengkung putih berjalur nila dan emas, kubah kecil di hujung dan tengah
function koridor(L, H, z0) {
  const { x1, x2 } = KORI, n = 6, s = (x2 - x1) / n, hw = 1.75, h = 3.3, y0 = H.TN + .08;
  for (let i = 0; i <= n; i++) for (const k of [-1, 1]) { const x = x1 + i * s, z = z0 + k * hw; ktk(L, .5, .5, .5, x, y0, z, W.m2); ktk(L, .56, .07, .56, x, y0 + .5, z, W.emas); sld(L, .15, .18, h - 1.5, x, y0 + .56, z, W.m, 14); for (const y of [.62, h - 1.02]) torus(L, .18, .035, x, y0 + y, z, W.emas, 16); ktk(L, .42, .22, .42, x, y0 + h - .96, z, W.m2); }
  for (let i = 0; i < n; i++) for (const k of [-1, 1]) { const x = x1 + (i + .5) * s, l = lancip(s - .5, 1.16, .18, 8), P = [[-s / 2, 1.5], [-s / 2, 0], ...lancip(s - .44, 1.19, .18, 8), [s / 2, 0], [s / 2, 1.5]]; tolak(L, P, [], .22, x, y0 + h - .75, z0 + k * hw - .11, W.m); tolak(L, [...lancip(s - .3, 1.29, .18, 8), ...l.reverse()], [], .27, x, y0 + h - .75, z0 + k * hw - .135, '#c2a56a'); }
  const y = y0 + h + .75, w = hw + .45; ktk(L, x2 - x1 + 1, .16, w * 2, (x1 + x2) / 2, y, z0, W.m2); for (const k of [-1, 1]) { ktk(L, x2 - x1 + 1.05, .16, .06, (x1 + x2) / 2, y - .2, z0 + k * (hw + .14), W.nila); ktk(L, x2 - x1 + 1.1, .07, .08, (x1 + x2) / 2, y + .16, z0 + k * w, W.emas); }
  const bb = (a, b, r, c) => { const G = kulitLengkung((u, v) => [a + (b - a) * v, Math.sin(u * PI) * r * .62, Math.cos(u * PI) * r], 20, 1); G.translate(0, y + .16, z0); warnai(G, c, L); }; bb(x1 - .4, x2 + .4, w - .15, W.m); for (let i = 0; i <= n; i++) { const x = x1 + i * s; bb(x - .13, x + .13, w - .11, W.nila); bb(x - .17, x - .13, w - .1, W.emas); bb(x + .13, x + .17, w - .1, W.emas); }
  for (const x of [x1 - .4, x2 + .4]) { const P = Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * PI) * (w - .15), Math.sin(i / 20 * PI) * (w - .15) * .62]), G = new T.ShapeGeometry(new T.Shape(P.map(p => new T.Vector2(...p)))); G.rotateY(PI / 2); G.translate(x, y + .16, z0); warnai(G, W.m2, L); }
  for (const x of [x1 + s / 2, (x1 + x2) / 2, x2 - s / 2]) { sld(L, 1.02, 1.12, .8, x, y + 1.05, z0, W.m, 28); torus(L, 1.05, .07, x, y + 1.82, z0, W.emas, 32); torus(L, 1.09, .07, x, y + 1.2, z0, W.nila, 32); bawang(L, .92, x, y + 1.84, z0, W.m, 28); teratai(L, .42, x, y + 3.42, z0, 0, 10); H.ML.tambah(x, y + 2.4, z0, { tanah: null, halo: 1.8 }); }
  for (let i = 0; i < n; i++) { const x = x1 + (i + .5) * s, v = y0 + h - .25; sld(L, .012, .012, .7, x, v, z0, W.emas, 6); sld(L, .05, .15, .12, x, v - .06, z0, W.emas, 10); H.ML.tambah(x, v - .24, z0, { besar: 4.4, tanah: y0 + .03, bola: .16, halo: 1.7 }); }
}
// kolam pantulan: bebendul marmar, air, deretan pancutan kecil di garis tengah
function kolam(H, A, L, x1, x2, hw, jet) {
  const { TN, g, mMuka } = H, m = (x1 + x2) / 2, l = x2 - x1; for (const s of [-1, 1]) { ktk(L, l + .9, .42, .45, m, TN, CZ + s * (hw + .22), W.m); ktk(L, l + 1, .07, .56, m, TN + .4, CZ + s * (hw + .22), W.m2); ktk(L, .45, .42, hw * 2, (s < 0 ? x1 : x2) + s * .22, TN, CZ, W.m); ktk(L, .56, .07, hw * 2 + .9, (s < 0 ? x1 : x2) + s * .22, TN + .4, CZ, W.m2); }
  const d = new T.Mesh(new T.PlaneGeometry(l, hw * 2), H.dasarKolam ??= new T.MeshStandardMaterial({ color: '#2f9fd0', roughness: .5 })); d.rotation.x = -PI / 2; d.position.set(m, TN + .12, CZ); g.add(d); const a = new T.Mesh(new T.PlaneGeometry(l, hw * 2), mMuka); a.rotation.x = -PI / 2; a.position.set(m, TN + .33, CZ); g.add(a);
  const J = []; for (let i = 0; i < jet; i++) { const x = x1 + (i + .5) * l / jet; sld(L, .07, .1, .3, x, TN + .1, CZ, W.emas, 10); H.jetAir.push([x, TN + .4, CZ, i]); H.ML.tambah(x, TN + .5, CZ, { tanah: null, halo: 1.1, warna: '#bfe9ff' }); }
}
export function tapakMasjid(H) {
  const { TN, g, ML } = H, A = alatTapak(H, 0, 0), { B, luas, bebendul, garis, putus, panah, oku, lampu, bunga, palma, pokok } = A, L = [], S = PLIN; H.jetAir = [];
  // ======== turapan. Dataran hadapan, tapak di kaki eskalator, laluan gelang keliling tapak marmar, dataran belakang
  luas(kotak(-59.4, -24.2, CZ - 12.9, CZ + 12.9), .05, B.krim, 2); luas(kotak(-24.2, PM.x1 - .1, CZ - PM.p, CZ + PM.p), .05, B.krim, 2); for (const s of [-1, 1]) luas(kotak(PM.x2 + .1, 22.1, ...[CZ + s * 2.8, CZ + s * 6].sort((p, q) => p - q)), .05, B.krim, 2); luas(kotak(-187.4 + 10.2, -152.6, CZ - 14, CZ + 14), .05, B.krim, 2);
  // lantai laluan di bawah semua petak taman dan bangsal: jarak antara petak sentiasa sama dan selari
  luas(kotak(-59.4, -24.3, 7.4, CZ - 12.9), .044, B.krim, 2); luas(kotak(-59.4, -24.3, CZ + 12.9, 98.6), .044, B.krim, 2); luas(kotak(-172, -24.6, -11.4, 7.4), .044, B.krim, 2); luas(kotak(-172, -24.6, 98.6, 117.4), .044, B.krim, 2); luas(kotak(-172, -152.5, 7.4, CZ - 14), .044, B.krim, 2); luas(kotak(-172, -152.5, CZ + 14, 98.6), .044, B.krim, 2);
  luas(kotak(MJ.x - S - 4.6, MJ.x + S + 4.6, CZ - S - 4.6, CZ + S + 4.6), .044, B.krim, 2, [kotak(MJ.x - S + .1, MJ.x + S - .1, CZ - S + .1, CZ + S - .1)]); bebendul(kotak(MJ.x - S - 4.6, MJ.x + S + 4.6, CZ - S - 4.6, CZ + S + 4.6), true, .2, .06, '#fff6e6');
  luas(kotak(-11.6, -8.6, 88.2, 90.4), .05, B.krim, 2); luas(kotak(-11.6, -8.6, CZ + PM.p, 67.1), .056, B.krim, 2); luas(kotak(-11.6, -8.6, 73.3, 82.7), .056, B.krim, 2); luas(kotak(JB.x2 + .1, -177.3, 9.4, 96.6), .05, B.turap, 3); luas(kotak(-177.3, GK.x + .4, -13, 123), .052, B.krim, 2); luas(kotak(-170.5, -46, 128.3, 132.9), .05, B.turap, 3);
  // ======== kolam pantulan, jalur bunga dan cemara, dataran air pancut
  kolam(H, A, L, KORI.x1 - .4, KORI.x2 + .4, 2.5, 8); for (const s of [-1, 1]) { const a = CZ + s * 5.1, b = CZ + s * 7.6, P = kotak(KORI.x1, KORI.x2, Math.min(a, b), Math.max(a, b)); luas(P, .07, B.rumput, 4); bebendul(P, true, .2, .22, '#f3ead8'); bunga([[KORI.x1 + .6, a + s * .55], [KORI.x2 - .6, a + s * .55]], .74, .66, s + 1); bunga([[KORI.x1 + .6, b - s * .5], [KORI.x2 - .6, b - s * .5]], .74, .66, 3); for (let x = KORI.x1 + 1.8; x < KORI.x2 - 1; x += 3.6) tumbuh('cemara', x, TN, CZ + s * 6.35, 1.15); }
  H.pancutBesar(PM.f, CZ, 4.2); H.pancutBesar(-164, CZ, 3); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + PI / 8; lampu(PM.f + Math.cos(a) * 7, CZ + Math.sin(a) * 7, 3.4); } for (const [x, z] of [[-164, 5.4], [-164, -5.4], [-158.8, 3.6], [-158.8, -3.6]]) lampu(x, CZ + z, 3.4);
  for (const z of KORI.z) koridor(L, H, z);
  // bangku, petak bunga dan palma di dataran
  for (const s of [-1, 1]) { { const x = -20.6, z = CZ + s * 4.6, P = kotak(x - 2.2, x + 2.2, z - 1.4, z + 1.4); luas(P, .08, B.rumput, 4); bebendul(P, true, .24, .32, '#f3ead8'); bunga([[x - 1.7, z - .8], [x + 1.7, z - .8]], .66, .7, 3); bunga([[x - 1.7, z + .8], [x + 1.7, z + .8]], .66, .7, 2); for (const k of [-1.1, 1.1]) palma(x + k, z, 5.2, 0); } for (const x of [-170.4]) { const P = kotak(x - 2.6, x + 2.6, CZ + s * 11 - 1.4, CZ + s * 11 + 1.4); luas(P, .08, B.rumput, 4); bebendul(P, true, .24, .32, '#f3ead8'); bunga([[x - 2.1, CZ + s * 11 - .8], [x + 2.1, CZ + s * 11 - .8]], .66, .7, 1); bunga([[x - 2.1, CZ + s * 11 + .8], [x + 2.1, CZ + s * 11 + .8]], .66, .7, 4); palma(x, CZ + s * 11, 5.2, 0); } }
  // ======== petak taman dan bangsal berselang-seli, sama jarak di kiri dan kanan, hadapan dan belakang. Pintu semua bangsal menghala ke masjid
  const Q = [], R = [22, 36.4], ZU = -3.4, B1 = -51.4, B2 = -33.2, T1 = -49.4, T2 = -35.2; // hadapan: baris dekat paksi = bangsal di sebelah masjid, taman di sebelah parkir; baris kedua terbalik
  for (const s of [-1, 1]) Q.push(['bangsal', B1, CZ + s * R[0], 3], ['taman', T2, CZ + s * R[0], 0], ['taman', T1, CZ + s * R[1], 0], ['bangsal', B2, CZ + s * R[1], s < 0 ? 0 : 2]);
  for (let i = -3; i <= 4; i++) Q.push([i & 1 ? 'taman' : 'bangsal', MJ.x + i * 17.65, ZU, 0], [i & 1 ? 'taman' : 'bangsal', MJ.x + i * 17.65, 2 * CZ - ZU, 2]); // utara dan selatan, susunan yang sama
  for (const s of [-1, 1]) Q.push(['bangsal', -161.2, CZ + s * R[0], 1], ['taman', -163.2, CZ + s * R[1], 0]); // belakang
  // laluan dari parkir selatan ke perkarangan masjid (lintasan zebra) dan taman di selatan parkir hadapan, susunan sama dengan taman masjid
  luas(kotak(-62.1, -59.1, 117.4, 122.4), .05, B.krim, 2); luas(kotak(-24.4, 22.1, 88.8, 113.8), .044, B.krim, 2); { const L2 = [['bangsal', -18.1, 102.4, 2, .9], ['taman', .8, 102.4, 0], ['bangsal', 15.6, 102.4, 2, .84]]; tamanBunga(H, [...Q, ...L2, ...PETAK_TASIK]); for (const z of [94.4, 110.6]) for (const x of [-23.2, -12.4, -7.8, 9.6, 20.4]) lampu(x, z, 3.4); for (const z of [93.2, 112.2]) { bunga([[-6.6, z], [8.4, z]], .8, .66, 2); bunga([[-22.8, z], [-13.4, z]], .8, .66, 1); bunga([[11, z], [20, z]], .8, .66, 3); } }
  // ======== parkir hadapan: kiri dan kanan pintu masuk
  { const K = [], petakK = (x1, x2, z1, z2, ry, oku1 = 0) => { luas(kotak(x1 - .1, x2 + .1, z1 - .15, z2 + .15), .045, B.turap, 3); const n = Math.round((x2 - x1) / 2.5); for (let i = 0; i <= n; i++) garis([x1 + i * 2.5, z1 + .1], [x1 + i * 2.5, z2 - .1]); for (let i = 0; i < n; i++) { const x = x1 + (i + .5) * 2.5, z = (z1 + z2) / 2; if (Math.abs(x + 10.1) < 2.6 && z > CZ) continue; if (i >= n - oku1) oku(x, z, 2.3, 4.4, ry); else K.push([x, z, ry]); } garis([x1, ry ? z1 + .08 : z2 - .08], [x2, ry ? z1 + .08 : z2 - .08], .1); };
    const G = PM.b; petakK(-23.7, 13.8, G, G + 5, PI); petakK(-23.7, 6.3, G + 11, G + 16, 0, 2); petakK(-23.7, 6.3, CZ + 9.2, CZ + 14.2, PI, 2); petakK(-23.7, 6.3, CZ + 20.2, CZ + 25.2, 0); petakK(-23.7, 6.3, CZ + 25.2, CZ + 29.8, PI);
    K.forEach(([x, z, r], i) => { if ((i * 7) % 5 < 2) parkir(x, z, r); }); for (const s of [-1, 1]) { const z = CZ + s * 17.2; putus([[-23, z], [8, z]], .13, 1.6, 1.7); panah(-2, z - 1.4, -PI / 2, .9); panah(2, z + 1.4, PI / 2, .9); } putus([[11.6, PM.b + 7], [11.6, 87]], .13, 1.6, 1.7);
    for (const [a, b] of [[PM.b - .2, CZ - 6.4], [CZ + 6.4, 88]]) { const P = [[16.3, a], [16.3, b]]; A.pagarHijau(P, false, .7, .7); for (let z = a + 1; z < b; z += 1.3) tumbuh('hidra', 15.5, TN + .02, z, .9); }
    for (const x of [-19.9, -9.9, .1]) { lampu(x + 1.2, PM.b - .5, 3.8); lampu(x + (x < -9 && x > -11 ? 4 : 0), CZ + 25.2, 3.8); } for (const s of [-1, 1]) for (const x of [-22.6, 5.4]) lampu(x, CZ + s * 8.7, 3.4); }
  // cemara dan bunga di kaki tapak marmar
  for (const [ry, o] of [[0, 1], [PI, 1]]) for (let i = 0; i < 20; i++) { const u = -38 + i * 4, z = CZ + Math.cos(ry) * (S + 1); tumbuh('cemara', MJ.x + u, TN, z, .8); for (const k of [-1.2, 0, 1.2]) tumbuh(['ros', 'melur', 'kuning'][(i + k + 3 | 0) % 3], MJ.x + u + 2 + k, TN + .02, z, .62); }
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const v = -38 + i * 4; if (Math.abs(v) < 11) continue; tumbuh('cemara', MJ.x + s * (S + 1), TN, CZ + v, .8); for (const k of [-1.2, 0, 1.2]) if (Math.abs(v + 2) > 12) tumbuh(['ros', 'melur', 'kuning'][(i + k + 3 | 0) % 3], MJ.x + s * (S + 1), TN + .02, CZ + v + 2 + k, .62); }
  // ======== gerbang besar dan pagar keliling
  const k = 1.36, tepi = (LG + 1.3) * k; gapura(H, GH.x, GH.z, PI / 2, 'MASJID GENIUS DIGITAL', k); gapura(H, GK.x, GK.z, -PI / 2, 'MASJID GENIUS DIGITAL', k);
  const { pagar } = H; pagar(GH.x, 27.4, GH.x, CZ - tepi, 1); pagar(GH.x, CZ + tepi, GH.x, 88.6, 1); pagar(-7.4, 88.6, GH.x, 88.6, 1); pagar(-24.5, 88.6, -12.8, 88.6, 1); pagar(GK.x, SELATAN, -63.2, SELATAN, 1); pagar(-58, SELATAN, -24.5, SELATAN, 1); pagar(-24.5, 113.9, -24.5, SELATAN, 1); pagar(-24.5, 113.9, -12.8, 113.9, 1); pagar(-7.4, 113.9, 21, 113.9, 1); pagar(21, 92.4, 21, 113.9, 1); pagar(GK.x, UTARA, GK.x, CZ - tepi, 1); pagar(GK.x, CZ + tepi, GK.x, SELATAN, 1); pagar(GK.x, UTARA, -24.5, UTARA, 1); pagar(BARAT, UTARA - 3.6, BARAT, 134, 1); pagar(BARAT, 134, TX - 3.4, 134, 1); pagar(TX + 3.4, 134, 21.6, 134, 1);
  // ======== petak kereta: barat dan selatan, garisan, anak panah, OKU
  const PB = []; for (let i = 0; i <= 34; i++) { const z = 10.2 + i * 2.5; if (Math.abs(z - CZ) < 6.2) continue; garis([JB.x2 + .2, z], [-177.4, z]); if (i < 34 && Math.abs(z + 2.5 - CZ) > 6.2) PB.push([-179.7, z + 1.25, PI / 2]); } garis([-177.4, 10.2], [-177.4, 47.2], .1); garis([-177.4, 58.8], [-177.4, 95.2], .1); for (let i = 0; i <= 49; i++) { const x = -168.6 + i * 2.5; if (Math.abs(x - TX) > 2.2) garis([x, 128.4], [x, 132.8]); if (i < 49) Math.abs(x + 1.25 - TX) > 3.2 && PB.push([x + 1.25, 130.7, 0]); } garis([-168.6, 132.8], [TX - 2.2, 132.8], .1); garis([TX + 2.2, 132.8], [-46.1, 132.8], .1);
  putus([[(JB.x1 + JB.x2) / 2, -16], [(JB.x1 + JB.x2) / 2, 123]], .13, 1.6, 1.7); putus([[-181, 126.2], [-38, 126.2]], .13, 1.6, 1.7); panah(-185.2, 20, 0, .95); panah(-183, 32, PI, .95); panah(-185.2, 78, 0, .95); panah(-183, 86, PI, .95); for (const x of [-150, -110, -70]) { panah(x, 125.2, PI / 2 + PI, .9); panah(x + 6, 127.2, PI / 2, .9); }
  for (const z of [44.95, 61.05]) oku(-179.7, z, 4.4, 2.3, PI / 2); PB.forEach(([x, z, r], i) => { if ((i * 7) % 5 < 3 && !(x < -177 && Math.abs(z - CZ) < 9.5)) parkir(x, z, r); });
  // tiang lampu lima bola di sepanjang jalan dan parkir
  for (let z = -10; z < 123; z += 9) { lampu(-187.1, z, 4.4); if (Math.abs(z - CZ) > 9) lampu(-176.4, z + 4, 4.2); } for (let x = -168; x < -44; x += 10) { lampu(x, 133.5, 4.4); lampu(x + 5, 123.5, 4.2); } for (let x = -36; x < 20; x += 10.4) { lampu(x, 133.5, 4.4); if (x > -24) lampu(x + 4, 89, 3.8); }
  for (let u = -36; u <= 36; u += 12) lampu(MJ.x + u, CZ + S + 4, 3.4);
  // pokok besar di tepi pagar
  for (let i = 0; i < 26; i++) pokok(i % 3 ? 'pokok' : 'tua', -170 + i * 5.6, -13 + (i % 2) * .6, 1 + (i * 7 % 5) * .08); for (let i = 0; i < 26; i++) if (Math.abs(-170 + i * 5.6 + 60.6) > 4) pokok(i % 3 ? 'pokok' : 'tua', -170 + i * 5.6, 119 - (i % 2) * .6, 1 + (i * 7 % 5) * .08); for (let z = -8; z < 118; z += 7) if (Math.abs(z - CZ) > 16) pokok('pokok', -173, z, .95); 
  H.siram(); A.siap(); g.add(mesh(L, marmar({ vertexColors: true, side: T.DoubleSide })));
  // pancutan kecil bergerak di kolam pantulan
  const G = new T.CylinderGeometry(.018, .06, 1, 8, 1, true); G.translate(0, .5, 0); const J = new T.InstancedMesh(G, new T.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: .5, depthWrite: false }), H.jetAir.length * 5), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); J.frustumCulled = false; g.add(J);
  return t => { H.jetAir.forEach(([x, y, z, i], n) => { const h = 1.0 + .22 * Math.sin(t * 1.7 + i * .9); for (let k = 0; k < 5; k++) { const a = k / 4 * 2 * PI + i; e.set(k ? Math.cos(a) * .3 : 0, 0, k ? Math.sin(a) * .3 : 0); J.setMatrixAt(n * 5 + k, m.compose(v.set(x, y, z), q.setFromEuler(e), s.set(1, h * (k ? .62 : 1), 1))); } }); J.instanceMatrix.needsUpdate = true; };
}
