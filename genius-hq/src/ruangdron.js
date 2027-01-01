// Bangunan yang boleh dimasuki drone kecil melalui pintu: ruang dalam, pintu dan perlanggaran. Dikongsi oleh dron meronda (peronda.js) dan dron yang dikawal user (dron.js).
// Setiap pintu: x z di muka pintu, nx nz = arah ke luar, w = separuh lebar bukaan, h = tinggi bukaan. Drone yang lebih lebar daripada pintu tidak boleh masuk.
import HALANG from './halangdata.js';
import { BATAS, ARAS } from './laluan.js';
import { MJ } from './masjid.js';
import { DW } from './dewan.js';
import { PINTU } from './pintusiang.js';
import { PINTU as GERBANG } from './gerbang.js';
const urai = (s, n) => { const o = new Uint8Array(n); let i = 0, v = 0; for (const q of (s || '').split(' ')) { const k = parseInt(q, 36) || 0; if (v) o.fill(1, i, i + k); i += k; v ^= 1; } return o; };
const P = (x, z, nx, nz, w, h) => ({ x, z, nx, nz, w, h }), daun = n => PINTU.find(p => p.n === n);
export const RUANG = [
  { n: 'masjid', label: 'Masjid Genius Digital', y: ARAS.masjid, t: 7.6, k: [MJ.x - 24, MJ.x + 24, MJ.z - 22.6, MJ.z + 24], pintu: [P(MJ.x, MJ.z + 25, 0, 1, 1.62, 4.1), P(MJ.x + 25, MJ.z, 1, 0, 1.62, 4.1), P(MJ.x - 25, MJ.z, -1, 0, 1.62, 4.1)], buka: () => GERBANG.siang },
  { n: 'dewan', label: 'Dewan Utama', y: 0, t: 4.7, k: [DW.x1 + .4, DW.x2 - .4, DW.z1 + 6, DW.z2 - .5], bebas: 1, pintu: [P(DW.x1 - .6, 50, -1, 0, 1.5, 2.8)], buka: () => (daun('dewan')?.q ?? 0) > .8 },
  { n: 'web', label: 'Pejabat laman web', y: 0, t: 3, k: [38.6, 70.4, -11.6, 24.2], pintu: [P(38.1, 5.7, -1, 0, .8, 2.5), P(70.9, 5.7, 1, 0, .8, 2.5)], buka: () => (daun('web')?.q ?? 0) > .8 },
];
// grid perabot dan dinding (8 petak semeter), dikira sekali sahaja
const grid = R => { if (R.bebas) return null; if (!R.g) { const [x, z, w, h] = BATAS[R.n], W = Math.ceil(w * 8), H = Math.ceil(h * 8); R.g = { x, z, W, H, a: urai(HALANG[R.n], W * H) }; } return R.g; };
export const padat = (R, x, z) => { const g = grid(R); if (!g) return 0; const i = Math.floor((x - g.x) * 8), j = Math.floor((z - g.z) * 8); return i < 0 || j < 0 || i >= g.W || j >= g.H ? 0 : g.a[j * g.W + i]; };
// u = jarak keluar dari muka pintu, v = jarak ke sisi
export const diPintu = (q, x, z) => { const a = x - q.x, b = z - q.z; return [a * q.nx + b * q.nz, a * -q.nz + b * q.nx]; };
export const dalamRuang = (x, y, z) => RUANG.find(R => x > R.k[0] && x < R.k[1] && z > R.k[2] && z < R.k[3] && y > R.y - .5 && y < R.y + R.t + .6) || null;
// untuk dron yang dikawal user: S = { R: ruang sekarang, q: pintu yang sedang dilalui }. Pulang 1 jika perlanggaran biasa (peta ketinggian) tidak perlu dikira
const LUAR = 9, DALAM = 1.6;
export function laluPintu(S, p, r, o) {
  for (const R of S.R ? [S.R] : RUANG) for (const q of R.pintu) {
    const [u, v] = diPintu(q, p.x, p.z); if (u > LUAR || u < -DALAM || p.y < R.y - .6 || p.y > R.y + q.h + Math.max(0, u - 2) * .6) continue; const muat = q.w - r * .92; if (muat <= .02 || !S.R && S.q !== q && !R.buka()) continue;
    const w = muat + Math.max(0, u - .8) * .42; if (S.q !== q && Math.abs(v) > w + .25) continue; S.q = q; S.zon = R; if (Math.abs(v) > w) { const d = (Math.sign(v) * w - v); o.x += -q.nz * d; o.z += q.nx * d; } const atas = R.y + q.h - r * .35 + Math.max(0, u - 2) * .6; if (p.y > atas) o.y += atas - p.y; S.R = u < -DALAM * .5 ? R : u > .6 ? null : S.R; return 1;
  }
  S.q = null; if (!S.R) { S.zon = null; return 0; } const R = S.R, [x1, x2, z1, z2] = R.k, m = Math.min(r, .9) * .7; if (p.x < x1 + m) o.x += x1 + m - p.x; else if (p.x > x2 - m) o.x += x2 - m - p.x; if (p.z < z1 + m) o.z += z1 + m - p.z; else if (p.z > z2 - m) o.z += z2 - m - p.z; if (p.y > R.y + R.t - r * .3) o.y += R.y + R.t - r * .3 - p.y;
  const s = .125, n = Math.ceil(m / s); let X = 0, Z = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j) * s; if (d >= m || !padat(R, p.x + i * s, p.z + j * s)) continue; const k = m - d; if (d < 1e-3) continue; const a = -i * s / d * k, b = -j * s / d * k; if (Math.abs(a) > Math.abs(X)) X = a; if (Math.abs(b) > Math.abs(Z)) Z = b; } o.x += X; o.z += Z; return 1;
}
