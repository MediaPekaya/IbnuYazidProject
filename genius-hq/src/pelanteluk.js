// Pelan Teluk Genius Digital: pulau menara layar, marina, dan pulau palma dengan batang, enam belas pelepah dan lingkaran luar.
// Setiap tanah ialah satu garis tengah P dengan separuh lebar w pada garis air; jarakPulau dipakai oleh warna laut, pasir dan batu.
import * as T from 'three';
const PI = Math.PI, ss = T.MathUtils.smoothstep;
export const PX = -480, PZ = 1110, RL = 428; // paksi pulau palma (segaris dengan jalan bandar), pusat lingkaran, jejari lingkaran luar
export const LAYAR = { x: 150, z: 846 };
const lengkung = (V, n) => new T.CatmullRomCurve3(V.map(p => new T.Vector3(p[0], 0, p[1]))).getSpacedPoints(n).map(p => [p.x, p.z]);
const bezier = (a, b, c, n) => new T.QuadraticBezierCurve3(new T.Vector3(a[0], 0, a[1]), new T.Vector3(b[0], 0, b[1]), new T.Vector3(c[0], 0, c[1])).getSpacedPoints(n).map(p => [p.x, p.z]);
export const pelepah = []; // { s, k, P, w, kampung }
for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const a = (128 - k * 15.2) * PI / 180, zt = 932 + k * 50, tx = PX + s * Math.sin(a) * 352, tz = PZ + Math.cos(a) * 352, L = Math.hypot(tx - PX, tz - zt), kampung = k === 1 || k === 6; pelepah.push({ s, k, kampung, w: kampung ? 30 : 26, P: bezier([PX + s * 6, zt], [PX + s * L * (k === 7 ? .42 : .5), zt + (k > 4 ? (k - 4) * 9 : 4 - k * 2)], [tx, tz], 26) }); }
export const batang = { P: Array.from({ length: 34 }, (_, i) => [PX, 640 + i * 20]), w: i => { const z = 640 + i * 20; return z < 880 ? 47 : 47 - 25 * ss(z, 880, 960); } };
const lebarL = a => 28 + 40 * (1 - ss(Math.abs(a), 13, 25)); // melebar di tengah untuk resort besar
const lingkar = (a1, a2) => { const n = Math.round(Math.abs(a2 - a1) / 2.2), A = Array.from({ length: n + 1 }, (_, i) => a1 + (a2 - a1) * i / n); return { A, P: A.map(a => [PX + Math.sin(a * PI / 180) * RL, PZ + Math.cos(a * PI / 180) * RL]), w: i => lebarL(A[i]) }; };
export const LINGKAR = [lingkar(-58, 58), lingkar(-126, -65), lingkar(65, 126)];
export const PULAU = { P: [[LAYAR.x - 14, LAYAR.z - 2], [LAYAR.x, LAYAR.z - 3], [LAYAR.x + 14, LAYAR.z - 2]], w: 47 }, TERES = { P: lengkung([[LAYAR.x - 30, LAYAR.z + 20], [LAYAR.x - 52, LAYAR.z + 37], [LAYAR.x - 76, LAYAR.z + 49]], 8), w: i => 24 + i * .5 };
export const BENTENG = [{ P: lengkung([[414, 690], [412, 744], [392, 790], [352, 818], [306, 828], [270, 822]], 40), w: i => 6.5 + 10 * ss(i, 35, 40) }, { P: lengkung([[262, 690], [258, 726], [268, 752], [290, 768]], 14), w: 6.5 }];
export const JAMBATAN = lengkung([[196, 623], [199, 680], [203, 730], [200, 780], [187, 819]], 44); // jambatan ke menara layar
export const JAMBAT2 = lengkung([[PX, 690], [PX, 900], [PX, 1100], [PX, 1260], [PX + 5, 1330], [PX + 17, 1390], [PX + 16, 1440], [PX, 1482]], 160); // laluan monorel dari pantai, atas batang pulau, menyeberang ke lingkaran
export const TANAH = [batang, ...pelepah, ...LINGKAR, PULAU, TERES, ...BENTENG].map(t => ({ P: t.P, W: t.P.map((_, i) => typeof t.w === 'function' ? t.w(i) : t.w) }));
for (const t of TANAH) { const x = t.P.map(p => p[0]), z = t.P.map(p => p[1]), m = Math.max(...t.W); t.k = [Math.min(...x) - m, Math.max(...x) + m, Math.min(...z) - m, Math.max(...z) + m]; }
// jarak ke tepi tanah terdekat (negatif di darat), dihadkan pada 60 m
export function jarakPulau(x, z) { let d = 60; for (const { P, W, k } of TANAH) { if (Math.max(k[0] - x, x - k[1], k[2] - z, z - k[3]) >= d) continue; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], l = ux * ux + uz * uz, t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / l)), q = Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) - W[i] - (W[i + 1] - W[i]) * t; if (q < d) d = q; } } return d; }
// peta jarak untuk laut: [x1, z1, lebar, dalam]
export const KAWASAN = [-1010, 700, 1500, 930];
let peta; export const petaPulau = () => peta ??= (() => { const [x1, z1, w, h] = KAWASAN, nx = 500, nz = 310, d = new Uint16Array(nx * nz); for (let j = 0, i = 0; j < nz; j++) for (let k = 0; k < nx; k++, i++) d[i] = T.DataUtils.toHalfFloat(j === 0 || k === 0 || k === nx - 1 || j === nz - 1 ? 60 : jarakPulau(x1 + (k + .5) / nx * w, z1 + (j + .5) / nz * h)); const t = new T.DataTexture(d, nx, nz, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
// titik pada garis: jarak s dari mula -> { x, z, ux, uz }
export const pada = P => { const J = [0]; for (let i = 1; i < P.length; i++) J.push(J[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { L: J[J.length - 1], di(s) { let i = 1; while (i < P.length - 1 && J[i] < s) i++; const a = P[i - 1], b = P[i], l = J[i] - J[i - 1] || 1, t = (s - J[i - 1]) / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l, i: i - 1 + t }; } }; };
// pangkalan drone air: dua tapak terapung di luar benteng marina
export const YAIR = 1.2, PANGKAL = [{ x: 322, z: 858 }, { x: 358, z: 852 }];
// garis tengah jalan di lingkaran luar: 14 m dari tepi air sebelah laguna
export const JALANL = LINGKAR.map(l => l.P.map((p, i, P) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = l.w(i) - 14; return [p[0] - (b[1] - a[1]) / h * w, p[1] + (b[0] - a[0]) / h * w]; }).slice(4, -4));
