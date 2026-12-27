// Pelan dalam Istana Genius Digital: bilik, tangga dan ukuran. Data sahaja, dikongsi oleh binaan, laluan orang, laporan dan menu.
// Bingkai lokal: x ke kanan (dari pintu besar memandang ke dalam ialah kiri), z positif = hadapan istana. Dunia = (90.5 - z, 110.95 + x)
export const PX = 90.5, PZ = 110.95, IB = .9, F2 = 3.9, YA = IB + F2; // pusat, aras lantai bawah, tinggi satu tingkat, aras lantai atas
export const keIst = (X, Z) => [Z - PZ, PX - X], dariIst = (x, z) => [PX - z, PZ + x];
const U = '#cbb8ee', PC = '#f7cfb2', PK = '#f5bfca', BR = '#aed2f6', KR = '#fbe4a6', MR = null;
// [nama, x1, x2, z1, z2, warna lantai, label, x label, z label, saiz label]
export const BAWAH = [
  ['Bilik jentera', -15, -10, -11.3, -8.4, U, 'BILIK\nJENTERA /\nELEKTRIK'], ['Dobi', -10, -7.1, -11.3, -8.4, U, 'DOBI /\nUTILITI'], ['Bilik pembersihan', -7.1, -3, -11.3, -8.4, U, 'BILIK\nPENGURUSAN\n(PEMBERSIHAN)'], ['Bilik stor', -3, -.95, -11.3, -8.4, U, 'BILIK\nSTOR'],
  ['Pantri', .95, 4, -11.3, -8.4, U, 'PANTRI'], ['Dapur penyediaan', 4, 7.8, -11.3, -8.4, U, 'DAPUR\nPENYEDIAAN'], ['Dapur utama', 7.8, 15, -11.3, -8.4, U, 'DAPUR\nUTAMA', 11.4, -9.6],
  ['Koridor perkhidmatan', -15, 15, -8.4, -6.9, MR, 'KORIDOR PERKHIDMATAN', 0, -7.65, .8], ['Bilik kawalan', -15, -11.2, -6.9, -3.9, U, 'BILIK\nKAWALAN /\nKESELAMATAN'], ['Pejabat istana', -15, -11.2, -3.9, -.7, PC, 'PEJABAT'],
  ['Sudut perpustakaan', -10.2, -7.2, -6.9, -4.3, KR], ['Bilik kajian dan perpustakaan', -10.2, -7.2, -4.3, -.7, PC, 'BILIK\nKAJIAN /\nPERPUSTAKAAN'], ['Laluan pejabat istana', -11.2, -10.2, -6.9, -.7, MR],
  ['Ruang makan harian', -7.2, -.95, -6.9, -2.2, KR, 'RUANG\nMAKAN HARIAN', -4.1, -4.15], ['Dewan makan rasmi', .95, 7.2, -6.9, -2.2, KR, 'DEWAN\nMAKAN RASMI', 4.1, -3.9], ['Laluan tengah istana', -.95, .95, -6.9, -3.3, MR],
  ['Tandas lelaki', 7.2, 10.45, -6.9, -3.9, BR, 'TANDAS\nLELAKI', 8.8, -5.9], ['Tandas wanita', 10.45, 15, -6.9, -3.9, BR, 'TANDAS\nWANITA', 12.8, -5.9], ['Tandas OKU', 11.5, 15, -3.9, -1.4, BR, 'TANDAS\nOKU', 13.2, -3.1], ['Ruang tandas', 7.2, 11.5, -3.9, -2.4, KR],
  ['Bilik solat privat', 8.4, 15, -2.4, 1, KR, 'BILIK\nSOLAT\nPRIVAT', 10.2, -1], ['Ruang depan bilik solat', 7.2, 8.4, -2.4, -.7, KR], ['Bilik tetamu', -15, -9.5, -.7, 4.9, PK, 'BILIK\nTETAMU\n(ENSUITE)', -11.3, 3.1], ['Bilik air tetamu', -15, -12.9, 2.2, 4.9, BR, 'BILIK AIR\n(ENSUITE)', -13.95, 4.1, .72], ['Bilik tetamu kedua', 9.5, 15, 1, 4.9, KR],
  ['Tangga kiri', -9.5, -7.2, -.7, 1, MR, 'TANGGA\n(KIRI)', -8.4, .1, .8], ['Tangga kanan', 7.2, 9.5, -.7, 1, MR, 'TANGGA\n(KANAN)', 8.4, .1, .8], ['Laluan sisi kiri', -7.2, -5.1, -2.2, 1.6, MR], ['Laluan sisi kanan', 5.1, 7.2, -2.2, 1.6, MR],
  ['Ruang keluarga', -15, -7.6, 4.9, 11.3, KR, 'RUANG\nKELUARGA', -11.4, 8.3], ['Ruang tetamu rasmi', 7.6, 15, 4.9, 11.3, KR, 'RUANG\nTETAMU\nRASMI', 11.4, 8.3], ['Foyer utama', -7.6, 7.6, 7.1, 11.3, MR, 'RUANG\nPENYAMBUT TAMU /\nFOYER UTAMA', .6, 8.6], ['Balairung', -7.2, 7.2, -3.3, 7.1, MR, 'BALAIRUNG /\nDEWAN\nMENGHADAP', 0, 2.5, 1.12],
];
export const ATAS = [
  ['Bilik persalinan', -5, -2.5, -9.9, -6.5, KR], ['Suite bilik utama', -15, -5, -11.3, -6.5, BR, 'SUITE BILIK UTAMA\n(BILIK TIDUR UTAMA)', -9.9, -7.9], ['Bilik pakaian', -2.5, 1, -11.3, -6.5, BR, 'BILIK\nPAKAIAN\n(WALK-IN\nWARDROBE)', -.8, -8.4, .85], ['Suite bilik utama', -5, -2.5, -11.3, -9.9, BR], ['Bilik air suite', 1, 4.15, -11.3, -6.5, BR, 'BILIK AIR\n(ENSUITE)', 2.6, -7.1, .85],
  ['Laluan belakang aras atas', 4.15, 5.55, -11.3, -6.5, MR], ['Bilik tidur 2', 5.55, 11.65, -11.3, -6.5, PK, 'BILIK TIDUR 2', 9.2, -7.4], ['Bilik air 2', 11.65, 15, -11.3, -6.5, BR, 'BILIK AIR\n(BILIK 2)', 13.3, -8.6, .85],
  ['Bilik kajian privat', -15, -8.9, -6.5, -1.4, PC, 'BILIK\nKAJIAN\nPRIVAT', -11.7, -3.7], ['Ruang keluarga aras atas', 8.9, 15, -6.5, -1.4, KR, 'RUANG\nKELUARGA\n(ARAS ATAS)', 12, -2.6],
  ['Bilik tidur 3', -15, -9.5, -1.4, 5.2, PK, 'BILIK TIDUR 3', -12.4, 2.1], ['Bilik air 3', -15, -10.7, 3, 5.2, BR, 'BILIK AIR\n(BILIK 3)', -12.6, 4.2, .85], ['Bilik tidur 4', 9.5, 15, -1.4, 5.2, PK, 'BILIK TIDUR 4', 12.4, 2.1], ['Bilik air 4', 10.7, 15, 3, 5.2, BR, 'BILIK AIR\n(BILIK 4)', 12.6, 4.2, .85],
  ['Anjung tumbuhan kiri', -15, -10.9, 5.2, 11.3, KR], ['Anjung tumbuhan kanan', 10.9, 15, 5.2, 11.3, KR], ['Bilik linen', -8.2, -3.1, 8.65, 11.3, U, 'BILIK\nLINEN'], ['Bilik pengurusan atas', 3.1, 8.2, 8.65, 11.3, U, 'BILIK\nPENGURUSAN\n(PEMBERSIHAN)'], ['Anjung hadapan', -3.1, 3.1, 8.65, 11.3, KR],
  ['Tangga kiri', -9.5, -7.2, -1.4, 5.7, MR, 'TANGGA\n(KIRI)', -8.4, -.1, .8], ['Tangga kanan', 7.2, 9.5, -1.4, 5.7, MR, 'TANGGA\n(KANAN)', 8.4, -.1, .8], ['Balkon galeri', -8.9, 8.9, -6.5, -2.1, MR, 'BALKON / GALERI\n(MENGHADAP KE BALAIRUNG)', 0, -4.2], ['Koridor aras atas', -10.9, 10.9, -2.1, 8.65, MR],
];
// tangga lengkung kiri (kanan dicermin): dari atas ke bawah
export const TANGGA = { lebar: 1.6, titik: [[-8.4, .9], [-8.4, 2.2], [-8.4, 3.4], [-8.15, 4.8], [-7.5, 6.0], [-6.35, 6.85]], anak: 22 };
const lengkung = (() => { const P = TANGGA.titik, o = [], c = (a, b, c2, d, t) => .5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t); for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], b = P[i], e = P[i + 1], d = P[i + 2] || [2 * e[0] - b[0], 2 * e[1] - b[1]]; for (let k = 0; k < 16; k++) o.push([c(a[0], b[0], e[0], d[0], k / 16), c(a[1], b[1], e[1], d[1], k / 16)]); } o.push(P.at(-1)); let l = 0; return o.map((p, i) => { if (i) l += Math.hypot(p[0] - o[i - 1][0], p[1] - o[i - 1][1]); return [...p, l]; }); })();
export const PANJANG = lengkung.at(-1)[2];
// titik tangga pada u (0 atas, 1 bawah): x, z, arah
export function padaTangga(u, s = -1) { const l = Math.max(0, Math.min(1, u)) * PANJANG; let i = 1; while (i < lengkung.length - 1 && lengkung[i][2] < l) i++; const a = lengkung[i - 1], b = lengkung[i], t = (l - a[2]) / (b[2] - a[2]), dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz), k = s < 0 ? 1 : -1; return { x: (a[0] + dx * t) * k, z: a[1] + dz * t, tx: dx / n * k, tz: dz / n }; }
// jalan orang di tangga, dalam ukuran dunia, dari atas ke bawah
export const kakiTangga = s => { const L = [], T = (x, z, y) => { const p = dariIst(x, z); L.push({ x: p[0], z: p[1], y, l: .12, esk: 0 }); }, k = s < 0 ? 1 : -1; T(-8.4 * k, .45, YA); for (let i = 0; i <= 8; i++) { const p = padaTangga(i / 8, s); T(p.x, p.z, YA - F2 * i / 8); } T(-5.75 * k, 7.2, IB); return L; };
export const bilikIst = (nama, X, Z) => { const [x, z] = keIst(X, Z), L = nama === 'istana-atas' ? ATAS : BAWAH, i = L.findIndex(b => x > b[1] && x < b[2] && z > b[3] && z < b[4]); return i < 0 ? null : { i, nama: L[i][0] }; };
