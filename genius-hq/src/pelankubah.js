// Kedudukan iron dome dalam pagar utama (data sahaja). Pokok tidak ditanam di atas tapak ini (pokok.js).
// PELANCAR: [x, z, hala, skala] enam pelancar 20 tiub; MERIAM: meriam laju jarak dekat; RADAR: piring rata yang berpusing
export const PELANCAR = [[46, 211, Math.PI], [66, 211, Math.PI], [104, -13, 0], [-188.4, -27.2, Math.PI / 2, .74], [-60, -27.5, Math.PI / 2, .72], [-189.5, 138, 0, .74]];
export const MERIAM = [[30, 211], [104.5, 6.4], [-189.4, 60], [-120, -27.4]];
export const RADAR = [[86, 211], [104, -3.4]], KABIN = [[102, 211, Math.PI]];
const L = [...PELANCAR.map(p => [p[0], p[1], 4.9 * (p[3] || 1)]), ...MERIAM.map(p => [p[0], p[1], 3.6]), ...RADAR.map(p => [p[0], p[1], 4.4]), ...KABIN.map(p => [p[0], p[1], 5])];
export const atasKubah = (x, z, r = 0) => { for (const q of L) if (Math.abs(x - q[0]) < q[2] + r && Math.abs(z - q[1]) < q[2] + r && Math.hypot(x - q[0], z - q[1]) < q[2] + r) return true; return false; };
