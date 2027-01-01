// Pandangan luar rumah: bumbung dan dinding hadapan banglo. Hanya turun bila pandangan "Luar rumah" dipilih.
import * as T from 'three';
import { mergeGeometries } from './satugeo.js';
import { toon } from './pejabat.js';
import { DS, XK, XP } from './sayap.js';
import { genting } from './zon.js';
import { RT } from './tetamu.js';
const PI = Math.PI;
export function binaLuar(pj) {
  const g = new T.Group(), L = [], beri = (G, c) => { if (G.index) G = G.toNonIndexed(); const k = new T.Color(c), n = G.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); G.setAttribute('color', new T.BufferAttribute(a, 3)); G.deleteAttribute('uv'); L.push(G); };
  const kt = (w, h, d, x, y, z, c, ry = 0) => { const G = new T.BoxGeometry(w, h, d); G.rotateY(ry); G.translate(x, y + h / 2, z); beri(G, c); };
  const limas = (...a) => genting(L, ...a);
  limas(-12.3, 12.3, -8.2, 8.2, 3.62, 3.3, '#7c4d8f', '#6b3f7d'); limas(12.6, RT.x2 + .3, -8.2, 8.2, 3.58, 2, '#24478f', '#1d3a78'); limas(-20.4, -12.5, -8.2, 8.2, 3.58, 1.9, '#5f3f87', '#533677'); limas(-20.4, 12.3, 8.6, DS + .1, 3.6, 2.5, '#6f4d99', '#5f3f87');
  // dinding hadapan bertingkap
  const dind = (x1, x2, z, c, tk, kakilima = 1) => { const tb = .2; kt(x2 - x1, 1, tb, (x1 + x2) / 2, 0, z, c); kt(x2 - x1, .85, tb, (x1 + x2) / 2, 2.7, z, c); let x = x1; for (const [a, b] of [...tk, [x2, x2]]) { if (a > x) kt(a - x, 1.7, tb, (a + x) / 2, 1, z, c); x = b; } for (const [a, b] of tk) { const m = (a + b) / 2; kt(b - a, 1.7, .06, m, 1, z - .02, '#8fd0ee'); kt((b - a) * .28, 1.5, .02, a + (b - a) * .28, 1.1, z + .03, '#c4eaf8'); for (const q of [a, m, b]) kt(.08, 1.78, tb + .08, q, .96, z, '#ffffff'); for (const q of [.95, 1.86, 2.66]) kt(b - a + .16, .08, tb + .1, m, q, z, '#ffffff'); kt(b - a + .3, .12, .36, m, .84, z + .14, '#ffffff'); kt(b - a + .1, .2, .26, m, .64, z + .22, '#b97b4c'); for (let i = 0; i < 7; i++) { const G = new T.IcosahedronGeometry(.13, 1); G.translate(a + (i + .5) * (b - a) / 7, .9, z + .24); beri(G, ['#ff7fae', '#ffd166', '#6fce8e'][i % 3]); } } kt(x2 - x1 + .04, .3, tb + .06, (x1 + x2) / 2, 0, z, '#b9a5d6'); };
  dind(XK, -5.2, DS + .22, '#fff0f6', [[-19.2, -17.2], [-15.4, -13.4], [-11, -9], [-7.6, -5.8]]); dind(3.2, 12.25, DS + .22, '#fff0f6', [[4.2, 6.2], [8.2, 10.6]]); dind(12.25, RT.x2 + .25, RT.z2 + .22, '#f7f9ff', [[13.4, 15.2], [16.3, 18.1]]); for (const [a, b] of [[RT.z1, RT.pintu - 1.05], [RT.pintu + 1.05, RT.z2 + .2]]) { const x = RT.x2 + .24, m = (a + b) / 2; kt(.14, 3.5, b - a, x, 0, m, '#8fd0ee'); const n = Math.round((b - a) / 1.5); for (let i = 0; i <= n; i++) kt(.24, 3.5, .1, x, 0, a + (b - a) * i / n, '#ffffff'); kt(.26, .12, b - a, x, 1.7, m, '#ffffff'); kt(.3, .3, b - a, x, 0, m, '#1d3a78'); } kt(.3, .7, 2.2, RT.x2 + .24, 2.9, RT.pintu, '#1d3a78'); kt(.2, 3.55, 25.9, -20.42, 0, 4.75, '#e3f4ec'); kt(.2, 3.55, 9.7, 12.26, 0, 12.9, '#fff0f6');
  // serambi lobi: dinding kaca, enam tiang batu, bumbung limas tinggi dan kubah kecil
  { const z = DS + .3; for (const [a, b] of [[-5.2, XP - 1.5], [XP + 1.5, 3.2]]) { kt(b - a, 3.5, .14, (a + b) / 2, 0, z, '#8fd0ee'); for (let i = 0; i <= 3; i++) kt(.1, 3.5, .24, a + (b - a) * i / 3, 0, z, '#ffffff'); kt(b - a, .12, .26, (a + b) / 2, 1.7, z, '#ffffff'); kt(b - a, .3, .3, (a + b) / 2, 0, z, '#1d3a78'); } kt(3, .6, .3, XP, 3, z, '#1d3a78'); const si = (r, R, h, x, y, zz, c) => { const G = new T.CylinderGeometry(r, R, h, 18); G.translate(x, y + h / 2, zz); beri(G, c); }; for (const x of [-4.9, -2.6, .6, 2.9]) { kt(.5, .3, .5, x, 0, DS + 1.3, '#dccbaa'); si(.17, .2, 3.1, x, .3, DS + 1.3, '#fffaf0'); si(.27, .18, .2, x, 3.4, DS + 1.3, '#e8b93f'); } kt(8.8, .22, 2.3, XP, 3.6, DS + .75, '#fff4e2'); limas(-5.2, 3.2, 13.4, DS + 1.8, 3.84, 2.5, '#24478f', '#1d3a78'); const G = new T.SphereGeometry(.34, 18, 12); G.scale(1, 1.2, 1); G.translate(XP, 6.6, 15.5); beri(G, '#e8b93f'); }
  kt(.8, 1.8, .8, 5, 5.6, -2, '#c98f8f'); kt(1, .16, 1, 5, 7.4, -2, '#fff4e2');
  const m = new T.Mesh(mergeGeometries(L), toon({ vertexColors: true, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m); g.visible = false; g.q = 0; pj.s.add(g);
  g.maju = (dt, buka) => { g.q = T.MathUtils.clamp(g.q + (buka ? dt : -dt) * 1.15, 0, 1); g.visible = g.q > 0; const u = 1 - g.q, e = 1 - u * u * u; g.position.y = (1 - e) * 9; }; return g;
}
