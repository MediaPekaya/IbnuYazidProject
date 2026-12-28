// Pelan semua jalan tar dan kaki lima di luar bangunan (koordinat dunia). alat/tepi.mjs menukarnya kepada garisan tepi yang kemas
// (simpang dibulatkan, bebendul tidak pernah bersilang) dan menyimpannya dalam tepidata.js. Ubah di sini, kemudian jalankan alat itu.
import { lorek as lrk, bujur, petak4 as pt } from './geo2d.js';
const lorek = (P, t = true) => lrk(P, t, 28);
export const JK = 25.9; // garis tengah jalan utama
// ---- istana: menghadap jalan utama. d = jarak dari pagar hadapan ke dalam, u = ke kanan (+) atau kiri (-) dari garis tengah gerbang
export const TAPAK_IST = { x1: 31.5, x2: 108.4, z1: 72.5, z2: 149.4 }, ZI = 110.95; // pagar segi empat sama 76.9 x 76.9 m
export const DU = (d, u) => [TAPAK_IST.x1 + d, ZI + u], kt4 = (d1, d2, u1, u2) => pt(TAPAK_IST.x1 + d1, TAPAK_IST.x1 + d2, ZI + u1, ZI + u2);
export const ISTD = { d: 59, bulat: 27.5, R1: 10.5, R2: 6.6, pintu: 36, lot: { d1: 53.4, d2: 75, u1: 22.2, u2: 37.8, a1: 27.3, a2: 32.7, m: 56.1 } }; // pusat istana, bulatan air pancut, pintu sisi, parkir
export const LORONG = { z1: 66.3, z2: 70.5, x1: 109.9, x2: 114.1 }; // jalan kiri istana dan jalan belakangnya; jalan kanan = jalan raya awam
// ---- auditorium: hadapannya (+z tempatan) mengadap jalan utama dan istana (+x dunia); gerbang bertentangan lorong kanan istana
export const AUD = { x: -31.4, z: 179.45, zt: 36.6, rk: 34.4, zb: -75.5, zd: 45.6 }, duniaAu = (x, z) => [AUD.x + z, AUD.z - x];
const AX = AUD.x, AZ = AUD.z, A = L => L.map(p => [...duniaAu(p[0], p[1]), p[2] || 0]), { zt, rk, zb, zd } = AUD, seg = (o, r) => lorek(A([[-rk - o, zb - o, r], [rk + o, zb - o, r], [rk + o, zd + o, r], [-rk - o, zd + o, r]]));
const lot = s => { const r = (x1, x2, z1, z2) => A(pt(...[s * x1, s * x2].sort((a, b) => a - b), z1, z2)).map(p => [p[0], p[1]]); return [r(1.4, 28, -70.4, -27), r(-2, 33, -32.4, -26.9), r(27, 33, 26.4, 35.2)]; };
const AK = 23.9, BK = 27.9; // tepi jalan utama
// ---- asrama staf di seberang jalan raya istana
export const ASR = { z1: 160.9, z2: 191, lelaki: { x1: 31.5, x2: 71 }, wanita: { x1: 74.4, x2: 113.9 } };

// petak di sebelah gerbang belakang masjid (pusat z): empat petak bos paling dekat dengan gerbang, kemudian OKU, staf dan motor
export const PMB = { x: -179.7, bos: [46.45, 58.95, 43.95, 61.45], oku: [41.45, 63.95], staf: [38.95, 66.45, 36.45, 68.95], motor: [34.75, 70.65, 33.95, 71.45, 33.15, 72.25] };
export const JB = { x1: -186.2, x2: -182, z1: -21 }; // jalan barat di belakang masjid: dari jalan utara ke lorong parkir selatan
// ---- pagar utama seluruh kompleks, gerbang utama tunggal, dan jalan awam bergelung di luarnya (JA = jarak garis tengah jalan awam dari pagar)
export const PU = { x1: -193, x2: 128.5, z1: -31, z2: 236 }, GP = { x: JK, z: -31, w: 11 }, JA = 10, SEMPADAN_JA = { r1: 9, r2: 15 }, JU = { z1: -24, z2: -18 }, JT2 = { x1: 118, x2: 122 }; // JU: jalan utara dalam pagar, JT2: jalan timur di sebelah asrama
const kotakPU = (o, r) => lorek([[PU.x1 - o, PU.z1 - o, r], [PU.x2 + o, PU.z1 - o, r], [PU.x2 + o, PU.z2 + o, r], [PU.x1 - o, PU.z2 + o, r]]);
const sudut = (x, z, sx, sz, R = 5) => [[x + sx * .5, z + sz * .5], [x - sx * R, z + sz * .5], ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI / 2; return [x - sx * R + sx * Math.sin(a) * R, z - sz * R + sz * Math.cos(a) * R]; }), [x + sx * .5, z - sz * R]]; // bulatkan bucu luar jalan
// parkir hadapan masjid: jalan dari jalan utama masuk melalui gerbang, terus bercabang ke kiri dan kanan. p = separuh dataran air pancut, f = pusat air pancut, b = pagar pejabat utama
export const PM = { z: 53, x1: 8.6, x2: 14.6, b: 27.8, p: 9, f: -7.5 }, LMP = [[32.8, 38.8], [67.2, 73.2], [82.8, 88.2]];
export const KUMPULAN = [ // setiap kumpulan: bentuk tar, jejari bucu simpang, dan pulau yang dikecualikan
  { r: 1.4, tar: [pt(AK, BK, 28, 203), pt(BK, 79, 28.4, 32.6), pt(75, 79, 27, 30), pt(-22, AK, 115.05, 119.4), pt(JB.x1, AK, 124.1, 128.3), pt(-22, -17.9, 115.05, 128.3), pt(JB.x1, JB.x2, JB.z1, 128.3), pt(JB.x1, LORONG.x2, JU.z1, JU.z2), pt(AK, BK, -21, -16.4), pt(75, 79, -21, -16.4), pt(LORONG.x1, LORONG.x2, -21, 70), pt(JK - 3.5, JK + 3.5, -41, -21), pt(PM.x1, 26, PM.z - 2.7, PM.z + 2.7), pt(PM.x1, PM.x2, 32.8, 88.2), ...LMP.map(([a, b]) => pt(-23.8, PM.x2, a, b))], pulau: [pt(-17.9, 21.4, 119.4, 124.1), sudut(JB.x1, JU.z1, -1, -1), sudut(LORONG.x2, JU.z1, 1, -1)] },
  { r: 2.4, tar: [{ luar: kotakPU(JA + 3.5, SEMPADAN_JA.r2), lubang: kotakPU(JA - 3.5, SEMPADAN_JA.r1) }, pt(JK - 3.5, JK + 3.5, -40, -24), /* cabang ke jalan bandar, disambung oleh kota.js */ pt(JK - 3.6, JK + 3.6, -52, -40), pt(JK - 3.6, JK + 3.6, 245, 257), pt(138, 150, 96.4, 103.6), pt(-214, -202, 96.4, 103.6)], pulau: [] },
  { r: 2.6, tar: [pt(AK, BK, 60, 172), pt(AX + zt + 14, 26, AZ - 4.4, AZ + 4.4), pt(26, LORONG.x2, LORONG.z1, LORONG.z2), pt(LORONG.x1, LORONG.x2, LORONG.z1, 157), pt(26, JT2.x2, 151.9, 159), kt4(ISTD.lot.m - 2.7, ISTD.lot.m + 2.7, 32, 43)], pulau: [sudut(JT2.x2, 151.9, 1, -1)] },
  { r: .3, tar: [kt4(ISTD.lot.d1, ISTD.lot.d2, ISTD.lot.u1, ISTD.lot.u2)], pulau: [] },
  { r: 0, tar: [bujur(...DU(ISTD.bulat, 0), ISTD.R1, ISTD.R1, 160)], pulau: [bujur(...DU(ISTD.bulat, 0), ISTD.R2, ISTD.R2, 160)] },
  { r: 2.4, tar: [pt(AK, JT2.x2, 197, 205), pt(AK, BK, 185, 201), pt(JT2.x1, JT2.x2, 155, 201)], pulau: [sudut(AK, 205, -1, 1), sudut(JT2.x2, 205, 1, 1)] },
  { r: 2.4, tar: [{ luar: seg(2.5, 13), lubang: seg(-2.5, 5) }, bujur(AX + zt, AZ, 10.6, 10.6, 128), pt(AX + zt + 7, 22, AZ - 4.4, AZ + 4.4)], pulau: [bujur(AX + zt, AZ, 5.6, 5.6, 96)] },
  { r: .8, tar: lot(1), pulau: [] }, { r: .8, tar: lot(-1), pulau: [] },
];
export const LEBAR = 1.7, LEBAR_KHAS = [[1.45, pt(BK, 109, LORONG.z2, 73)]];
export const ZON_KAKI = [pt(-190, 122, JU.z1 - 2, JU.z1), pt(JB.x2, 116, JU.z2, JU.z2 + 2), pt(LORONG.x2, 117, -20, 151.9), pt(-212, 148, -50, -39), pt(-212, 21, -39, -36), pt(37.8, 148, -39, -36), pt(20.2, 22.4, -39, -23), pt(29.4, 31.6, -39, -23), pt(-212, -198, -50, 254), pt(133.5, 148, -50, 254), pt(-212, 148, 241, 256), pt(BK, JT2.x2, 195.2, 197), pt(JT2.x2 - 6, 124, 155, 207), pt(BK, JT2.x2, 205, 207), pt(JB.x2, -174, -17, 9.4), pt(JB.x2, -174, 96.6, 123), pt(22.2, AK, 28, 197), pt(BK, 30.4, LORONG.z2 - .5, 151.9), pt(BK, 108.6, LORONG.z2, 72.2), pt(BK, JT2.x2, 149.75, 152), pt(BK, JT2.x1, 159, 160.7)]; // hanya di sini ada kaki lima
export const TANPA_KAKI = [];
// lintasan zebra: [x1, x2, z1, z2, tegak]. tegak = orang melintas ikut arah z
export const ZEBRA = [[22.4, 23.75, 50.3, 55.7, 1], [PM.x1, PM.x2, 48.7, 50.2, 0], [-11.6, -8.6, 67.2, 73.2, 1], [-11.6, -8.6, 82.8, 88.2, 1], [22.4, 23.75, 115.05, 119.4, 1], [22.4, 23.75, 124.1, 128.3, 1], [AK, BK, 148.2, 150.4, 0], [AK, BK, 109.2, 112.7, 0], [AK, BK, 72.2, 74.4, 0], [20.9, 23.3, JU.z1, JU.z2, 1], [15, 18, PU.z1 - JA - 3.5, PU.z1 - JA + 3.5, 1], [28.3, 29.6, LORONG.z1, LORONG.z2, 1], [AK, BK, 28.6, 30.4, 0], [-12.5, -7.7, 115.05, 119.4, 1], [22.4, 23.75, AZ - 4.4, AZ + 4.4, 1], [47.6, 51.2, 151.9, 159, 1], [-154.6, -151.4, 124.1, 128.3, 1], [-62.1, -59.1, 124.1, 128.3, 1]]; // dua terakhir: parkir selatan masjid ke taman tasik dan ke perkarangan masjid
// tiada bebendul: mulut petak kereta, zebra, bawah tangga bangunan, hujung peta
export const TANPA_BATU = [pt(20, 32, -60, -48.9), pt(20, 32, 253.7, 262), pt(146.1, 156, 90, 110), pt(-222, -210.5, 90, 110), ...LMP.flatMap(([a, b], i) => [i < 2 ? pt(-24.2, 6.4, a - .4, a + .3) : pt(-24.2, 6.4, a - .4, a + .3), i < 2 ? pt(-24.2, 6.4, b - .3, b + .4) : pt(0, .01, 0, .01)]), pt(-24, 13.9, 32.4, 33.1), pt(AK - 1, BK + 1, -16.9, -16), pt(74, 80, -16.9, -16), pt(JB.x1 - .5, JB.x2 + .5, -18.4, -17.4), pt(-182.5, -181.5, 9.2, 96.8), pt(-170.5, -46, 128, 128.6), pt(-17.6, 21.4, 119.2, 119.6), pt(-17.6, 21.4, 123.9, 124.3), pt(-37.6, 21.4, 128.1, 128.5), pt(27.6, 28.2, 34.6, 45), pt(27.6, 28.2, 45.9, 54.1), pt(27.6, 28.2, 57.4, 62.6), pt(AX + 20, AX + 27.75, AZ - 15, AZ + 15), pt(20, 109, 20, 28.05), pt(-42.3, -42.1, 0, 1), kt4(ISTD.lot.m - 2.8, ISTD.lot.m + 2.8, 30, 38.3), kt4(-.3, .3, -2.9, 2.9), kt4(ISTD.bulat - 12, ISTD.bulat + 12, -2.3, 2.3), ...[...ZEBRA].map(([a, b, c, d, t]) => t ? pt(a, b, c - .4, d + .4) : pt(a - .4, b + .4, c, d))];
// turapan dalam pagar istana. [jenis, poligon]: 0 krim, 1 corak bintang biru
export const TURAP_IST = [
  [0, kt4(36.9, 75.2, -20.5, 20.5)], [0, kt4(53.4, 75.6, 20.4, 22.3)], [0, kt4(-2.1, 17.6, -6.2, 6.2)], [0, bujur(...DU(ISTD.bulat, 0), 12.5, 12.5, 160)], ...[-27, 27].flatMap(u => [[0, bujur(...DU(43.2, u), 5.9, 5.9, 96)], [0, kt4(36.9, 38.4, u - 1.3, u + 1.3)]]), // dua terakhir: keliling tiang drone batu
  ...[-1, 1].flatMap(s => { const k = (a, b, c, d) => kt4(a, b, ...[s * c, s * d].sort((p, q) => p - q)); return [[0, k(11.2, 13.2, 6.1, 35.4)], [0, k(35, 37, 7.2, 36)], [0, k(34.4, 37.6, 35.9, 39.2)], [0, k(3.2, 11.3, 14.9, 16.9)], [0, k(13.1, 35.1, 14.9, 16.9)], [0, k(13.1, 35.1, 33.4, 35.4)], [0, k(36.9, s > 0 ? 51.4 : 74.4, 33.4, 35.4)]]; }),
  [0, kt4(49.4, 51.4, 20.4, 33.5)], [0, kt4(72.4, 74.4, -33.5, -20.4)], [0, kt4(29.2, 31.6, -20.2, -16.8)], [0, kt4(29.2, 31.6, -33.5, -30.2)], [0, kt4(15.4, 32.8, 17.6, 32.7)], [0, kt4(23, 25.2, 16.8, 17.7)], [0, kt4(23, 25.2, 32.6, 33.5)],
  [1, kt4(-2.1, ISTD.bulat - ISTD.R1, -2.1, 2.1)], [1, kt4(ISTD.bulat + ISTD.R1, 41.2, -2.1, 2.1)], [1, bujur(...DU(ISTD.bulat, 0), ISTD.R2, ISTD.R2, 160)],
];
