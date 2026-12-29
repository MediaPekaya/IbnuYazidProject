// Bengkel: rekaan kereta dan motor mewah. Bentuk sahaja mengikut gaya, tiada logo jenama.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon } from './pejabat.js';
import { bergerak } from './nyata.js';
import { buatKend } from './kend.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), HT = '#22212f', KC = '#2c3a55', KC2 = '#46618a', KR = '#dfe4f0', PT = '#fffdf2', MR = '#ff3b4e';
const mat = () => mat.m ??= bergerak(toon({ vertexColors: true, roughness: .5 })), kilat = () => kilat.m ??= bergerak(toon({ vertexColors: true, roughness: .13, metalness: .3 })); // cat kereta memantul langit sebenar
export const cat = (L, G, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (G.index) G = G.toNonIndexed(); G.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1))); if (!G.attributes.color) { const k = new T.Color(c), n = G.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); G.setAttribute('color', new T.BufferAttribute(a, 3)); } G.deleteAttribute('uv'); L.push(G); };
export const RB = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.02, h / 2.02, d / 2.02)); export const CY = (a, b, h, n = 24, ...q) => new T.CylinderGeometry(a, b, h, n, ...q);
const mesh = (L, m = mat()) => { const o = new T.Mesh(mergeGeometries(L), m); o.castShadow = o.receiveShadow = true; return o; };
export const gelapkan = (c, q) => '#' + new T.Color(c).multiplyScalar(q).getHexString(), dua = f => { f(1); f(-1); };
// kulit badan daripada keratan rentas: S = [z, [[x, y], ...separuh kanan dari bawah ke atas]]; warna mengikut (selang, ruas)
function kulit(S, warna, { sub = 5, lipat = .55, halus = 0 } = {}) {
  let R = S.map(([z, P]) => [z, P]); if (halus) for (let k = 0; k < halus; k++) R = R.map(([z, P]) => { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i) Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < P.length - 2) Q.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } Q.push(P[P.length - 1]); return [z, Q]; });
  const cr = (a, b, c, d, t) => { const m0 = (c - a) / 2, m1 = (d - b) / 2, D = c - b, l = (m, x) => D === 0 ? 0 : Math.sign(D) * Math.min(Math.abs(m), 2.4 * Math.abs(D)) * (Math.sign(m) === Math.sign(D) ? 1 : 0), p = l(m0), q = l(m1), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * p + (3 * t2 - 2 * t3) * c + (t3 - t2) * q; };
  const T2 = []; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < sub; k++) { const g = j => R[Math.min(R.length - 1, Math.max(0, j))], t = k / sub, A = g(i - 1), B = g(i), C = g(i + 1), D = g(i + 2); T2.push([B[0] + (C[0] - B[0]) * t, B[1].map((p, j) => [cr(A[1][j][0], p[0], C[1][j][0], D[1][j][0], t), cr(A[1][j][1], p[1], C[1][j][1], D[1][j][1], t)]), i]); } T2.push([...R[R.length - 1], R.length - 2]);
  const p = [], c = [], n = R[0][1].length, w = new Map(), W = q => { let k = w.get(q); if (!k) w.set(q, k = new T.Color(q)); return k; }, tri = (a, b, d, q) => { p.push(...a, ...b, ...d); const k = W(q); for (let i = 0; i < 3; i++) c.push(k.r, k.g, k.b); };
  for (let i = 0; i < T2.length - 1; i++) for (let j = 0; j < n - 1; j++) { const A = T2[i], B = T2[i + 1], q = typeof warna === 'function' ? warna(A[2], j >> 0, A[0]) : warna; for (const s of [1, -1]) { const a = [A[1][j][0] * s, A[1][j][1], A[0]], b = [A[1][j + 1][0] * s, A[1][j + 1][1], A[0]], d = [B[1][j][0] * s, B[1][j][1], B[0]], e = [B[1][j + 1][0] * s, B[1][j + 1][1], B[0]]; if (s > 0) { tri(a, d, b, q); tri(b, d, e, q); } else { tri(a, b, d, q); tri(b, e, d, q); } } }
  for (const [E, d] of [[T2[0], 1], [T2[T2.length - 1], -1]]) { const m = [0, (E[1][0][1] + E[1][n - 1][1]) / 2, E[0]], q = typeof warna === 'function' ? warna(d > 0 ? -1 : -2, 0, E[0]) : warna; for (let j = 0; j < n - 1; j++) for (const s of [1, -1]) { const a = [E[1][j][0] * s, E[1][j][1], E[0]], b = [E[1][j + 1][0] * s, E[1][j + 1][1], E[0]]; if (s * d > 0) tri(m, a, b, q); else tri(m, b, a, q); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const H = toCreasedNormals(G, lipat); H.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return H;
}
// yl (kereta tanpa bumbung): tinggi lantai di antara dua pintu
const badan = B => B.map(([z, wb, yb, wm, ym, ws, ys, wh, yh, yt, yl]) => yl ? [z, [[0, yb], [wb, yb], [wm, ym], [ws, ys], [wh, yh], [wh - .05, yl], [0, yl]]] : [z, [[0, yb], [wb, yb], [wm, ym], [ws, ys], [wh, yh], [wh * .5, yh + (yt - yh) * .8], [0, yt]]]);
export function roda(R, w, { rim = KR, jari = 5, brek = '#ffcc33', belah = true, tayar = .74 } = {}) {
  const L = [], r = R * tayar, x = w / 2; cat(L, new T.TorusGeometry(R - w * .2, w * .2, 8, 40), HT, -x + w * .2, 0, 0, 0, PI / 2); cat(L, new T.TorusGeometry(R - w * .2, w * .2, 8, 40), HT, x - w * .2, 0, 0, 0, PI / 2); cat(L, CY(R, R, w * .62, 40), HT, 0, 0, 0, 0, 0, PI / 2); cat(L, CY(R - .02, R - .02, w * .96, 32), HT, 0, 0, 0, 0, 0, PI / 2);
  cat(L, new T.TorusGeometry(r * .97, .012, 8, 40), rim, x, 0, 0, 0, PI / 2); cat(L, new T.TorusGeometry(r * .97, .012, 8, 40), rim, -x, 0, 0, 0, PI / 2); cat(L, CY(r * .95, r * .95, w + .004, 32), '#3a3b4d', 0, 0, 0, 0, 0, PI / 2); cat(L, CY(r * .66, r * .66, w + .009, 32), '#8f93a8', 0, 0, 0, 0, 0, PI / 2); cat(L, CY(.045, .05, w + .05, 12), rim, 0, 0, 0, 0, 0, PI / 2);
  for (let i = 0; i < jari; i++) for (const q of belah ? [-.17, .17] : [0]) { const a = i / jari * 2 * PI; for (const s of [-1, 1]) { const g = new T.BoxGeometry(.02, r * .93, belah ? .026 : .05); g.translate(0, r * .5, 0); cat(L, g, rim, s * (x + .012), 0, 0, a + q); } } return mesh(L);
}
export const plat = (L, x, y, z, rx = 0) => { cat(L, RB(.4, .1, .012, .004), '#1d1d28', x, y, z, rx); cat(L, RB(.3, .035, .016, .003), '#ffffff', x, y, z, rx); };
// kereta sebenar: kend.js. Kunci lama kekal supaya pilihan yang dah disimpan user tidak hilang
const K = (n, l) => (m, w) => { const g = buatKend(n, w); g.model = m; if (l) l(g); return g; };
export const KERETA = {
  lambo: ['Lamborghini', '#f2b21b', K('lambo')], gtr: ['Nissan GT-R', '#1f4fa8', K('gtr')], mclaren: ['Sedan mewah', '#17181d', K('sedan')], alfa: ['Tesla', '#c3122f', K('elektrik')], velfire: ['Range Rover', '#f3f1ee', K('rangers')],
  kabrio: ['BMW tanpa bumbung', '#f4f1ea', K('kabrio', g => { g.terbuka = KABRIO; })],
};
const KABRIO = { kerusi: [[-.37, .45, -.24], [.37, .45, -.24]], stereng: [-.37, .76, .36] };
const nombor = (t, w, tx) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = w; x.beginPath(); x.roundRect(6, 6, 116, 116, 26); x.fill(); x.fillStyle = tx; x.font = 'italic 900 92px Bangers, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 60, 70); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; return new T.MeshBasicMaterial({ map: m, transparent: true }); };
function motorAsas(jenis, { warna, w2, rim, gp }) {
  const g = new T.Group(), L = [], K = [], R = .3, zd = .72, zb = -.66;
  // fairing depan hingga perut: dua lapis warna
  cat(K, kulit([[.92, [[0, .7], [.03, .7], [.05, .76], [.04, .8], [0, .82]]], [.8, [[0, .58], [.08, .58], [.14, .72], [.11, .86], [0, .92]]], [.6, [[0, .52], [.1, .5], [.19, .7], [.15, .92], [0, 1.0]]], [.4, [[0, .34], [.12, .36], [.2, .66], [.15, .88], [0, .94]]], [.2, [[0, .22], [.13, .26], [.19, .56], [.13, .8], [0, .86]]], [-.12, [[0, .18], [.13, .2], [.16, .42], [.1, .6], [0, .66]]], [-.4, [[0, .2], [.09, .22], [.1, .34], [.06, .42], [0, .46]]]], (i, j) => j <= 1 && i > 1 ? w2 : warna, { halus: 1, sub: 5, lipat: .6 }), warna);
  // tangki, tempat duduk, ekor
  cat(K, kulit([[.36, [[0, .7], [.08, .72], [.13, .84], [.1, .96], [0, 1.0]]], [.16, [[0, .7], [.12, .72], [.17, .88], [.12, .99], [0, 1.03]]], [-.06, [[0, .66], [.12, .68], [.15, .82], [.1, .92], [0, .95]]], [-.2, [[0, .62], [.08, .64], [.1, .74], [.08, .79], [0, .8]]]], warna, { halus: 1, sub: 5, lipat: .8 }), warna);
  cat(L, kulit([[-.12, [[0, .7], [.09, .72], [.1, .77], [.07, .8], [0, .81]]], [-.34, [[0, .7], [.12, .72], [.14, .77], [.1, .795], [0, .8]]], [-.56, [[0, .76], [.1, .78], [.11, .83], [.07, .86], [0, .87]]]], '#2a2934', { sub: 4, lipat: .8 }), HT);
  cat(K, kulit([[-.42, [[0, .68], [.1, .72], [.12, .78], [.08, .83], [0, .84]]], [-.62, [[0, .76], [.1, .8], [.12, .87], [.08, .94], [0, .96]]], [-.86, [[0, .88], [.05, .89], [.07, .93], [.05, .97], [0, .98]]], [-1.0, [[0, .94], [.02, .94], [.03, .96], [.02, .98], [0, .985]]]], (i, j) => j <= 1 ? w2 : warna, { halus: 1, sub: 4, lipat: .7 }), warna);
  const kc = new T.SphereGeometry(.5, 20, 12, 0, 2 * PI, 0, PI / 2); kc.scale(.25, .3, .46); cat(L, kc, gp ? '#3b4a68' : '#6f8fb8', 0, .94, .58, .5);
  dua(s => { cat(L, CY(.026, .026, .72, 14), gp ? '#d9a441' : '#e2b04a', s * .085, .62, .6, -.36); cat(L, CY(.03, .03, .3, 14), '#c4c9d8', s * .085, .42, .672, -.36); cat(L, CY(.014, .014, .17, 10), HT, s * .19, 1.0, .33, 0, s * .3, PI / 2); cat(L, CY(.021, .021, .11, 12), HT, s * .26, 1.0, .305, 0, s * .3, PI / 2); cat(L, CY(.21, .21, .008, 32), '#aab0c2', s * .07, R, zd, 0, 0, PI / 2); cat(L, RB(.03, .1, .07, .012), gp ? '#ff5a3d' : '#d9dde8', s * .078, .42, .6); cat(L, RB(.05, .02, .1, .006), '#c4c9d8', s * .17, .42, -.3); if (gp) { cat(K, RB(.12, .014, .13, .005), w2, s * .2, .74, .7, .2, 0, -s * .25); cat(K, RB(.1, .014, .12, .005), w2, s * .2, .64, .66, .2, 0, -s * .25); cat(K, RB(.012, .13, .12, .005), w2, s * .25, .68, .68); } else { cat(L, RB(.09, .035, .03, .012), PT, s * .075, .74, .872, .2, s * .4, s * .15); cat(L, CY(.007, .007, .16, 6), HT, s * .19, 1.04, .6, 0, 0, s * -1.1); cat(L, RB(.12, .06, .03, .02), warna, s * .28, 1.09, .58); cat(L, RB(.1, .045, .01, .01), '#bfe2f6', s * .28, 1.09, .563); } });
  // lengan ayun, rantai, enjin, ekzos
  cat(L, RB(.05, .09, .62, .02), gp ? '#c9cede' : '#3a3b49', -.1, R + .02, -.4, .06); if (gp) cat(L, RB(.05, .09, .62, .02), '#c9cede', .1, R + .02, -.4, .06); cat(L, RB(.2, .24, .3, .04), '#565b70', 0, .46, -.02); cat(L, CY(.09, .09, .23, 20), '#868ca3', 0, .4, -.02, 0, 0, PI / 2); cat(L, RB(.012, .03, .56, .004), '#8b7a4a', .085, R + .06, -.36, .05); cat(L, CY(.2, .2, .1, 32, 1), '#3a3b49', 0, R, zb, 0, 0, PI / 2);
  if (gp) { cat(L, CY(.03, .045, .34, 16), '#b9a7c9', .13, .5, -.5, PI / 2 - .25); cat(L, CY(.03, .04, .3, 16), '#b9a7c9', 0, .86, -.92, PI / 2 - .2); } else { cat(L, CY(.045, .05, .36, 18), '#8f94a8', .13, .27, -.32, PI / 2 - .12); cat(L, CY(.036, .036, .365, 18), '#16161d', .13, .27, -.325, PI / 2 - .12); cat(L, RB(.14, .025, .03, .008), MR, 0, .955, -.985); cat(L, RB(.02, .14, .02, .005), HT, 0, .8, -.94, -.5); plat(L, 0, .7, -.99, -.3); }
  const sp = (z, a, b, c) => { const G = new T.TorusGeometry(R + .025, .05, 8, 20, 1.5); G.scale(1, 1, 1.5); cat(K, G, c, 0, R, z, 0, PI / 2 * -1, a); }; sp(zd, 1.0, 0, warna); sp(zb, .5, 0, w2);
  g.add(mesh(L), mesh(K, kilat())); if (gp) { const G = new T.PlaneGeometry(.17, .17); for (const [x, y, z, ry, rx] of [[.196, .7, .46, PI / 2, 0], [-.196, .7, .46, -PI / 2, 0]]) { const m = new T.Mesh(G, nombor(gp, '#ffffff', '#1d1d28')); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); } }
  g.roda = []; for (const [z, w] of [[zd, .11], [zb, .16]]) { const r = roda(R, w, { rim, jari: gp ? 7 : 5, belah: !gp, tayar: .72 }); r.position.set(0, R, z); g.add(r); g.roda.push(r); } g.R = R; g.jenis = 'motor'; g.model = jenis; g.pintu = V(.5, 0, 0); g.tangan = [.285, 1.0, .275]; return g;
}
export const MOTOR = {
  ducati: ['Ducati', '#d5121e', (_, w) => motorAsas('ducati', { warna: w, w2: '#ffffff', rim: '#26262f' })],
  motogp: ['MotoGP', '#1f49c9', (_, w) => motorAsas('motogp', { warna: w, w2: '#20e0c0', rim: '#ff5a3d', gp: '7' })],
};
export const KEND = { ...KERETA, ...MOTOR };
export const binaKend = (m, w) => KEND[m][2](m, w || KEND[m][1]);
