// Pelantar Diraja di atas laut untuk drone besar: geladak marmar berbingkai emas, tiang ke dasar laut, dan dua sayap bumbung yang membuka ke sisi seperti kelopak.
// Dibina dalam kod supaya ringan; paksi sama seperti rumah drone lain (PintuKa dan PintuKi berputar pada paksi z).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const TAU = Math.PI * 2;
export function binaPelantar(o, B) {
  const { R, alas, hw, hh, z0, z1, rusuk, kaca, dalam } = o, akar = new T.Group(), K = new Map(), t = R / 40;
  const isi = (n, g, ke = akar, ulang = .25) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, no = g.attributes.normal, c = p.count, u = new Float32Array(c * 2); for (let i = 0; i < c; i++) { const y = Math.abs(no.getY(i)) > .6; u[i * 2] = p.getX(i) * ulang; u[i * 2 + 1] = (y ? p.getZ(i) : p.getY(i)) * ulang; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c * 3).fill(1), 3)); const k = n + ke.uuid; if (!K.has(k)) K.set(k, { n, ke, L: [] }); K.get(k).L.push(g); };
  const lt = (n, P, seg = 128) => isi(n, new T.LatheGeometry(P.map(q => new T.Vector2(...q)), seg)), cin = (n, r, tb, y) => isi(n, new T.TorusGeometry(r, tb, 10, 160).rotateX(Math.PI / 2).translate(0, y, 0));
  // geladak bertingkat, jalur nila dan emas, cincin lampu
  lt('Mutiara', [[0, 0], [R * .985, 0], [R, -.35 * t], [R, -1.1 * t]]); lt('Nila', [[R, -1.1 * t], [R * .985, -1.25 * t], [R * .985, -2.5 * t], [R, -2.65 * t]]); lt('Mutiara', [[R, -2.65 * t], [R, -3.2 * t], [R * .9, -4.6 * t], [R * .62, -5.6 * t], [0, -5.6 * t]]);
  cin('Emas', R, .16 * t, -.4 * t); cin('Emas', R * .985, .14 * t, -1.2 * t); cin('Emas', R * .985, .14 * t, -2.56 * t); cin('LED', R * .992, .12 * t, -1.86 * t); cin('LED', R * .9, .1 * t, -4.55 * t);
  lt('Gelap', [[0, .03], [R * .56, .03], [R * .56, 0]]); for (const [n, a, b] of [['Emas', .56, .572], ['LED', .53, .5345], ['Emas', .9, .908], ['LED', .935, .9385]]) { const g = new T.RingGeometry(R * a, R * b, 160).rotateX(-Math.PI / 2).translate(0, .05 * Math.sqrt(t), 0); isi(n, g); }
  // sinar emas pada geladak
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; isi('Emas', new T.PlaneGeometry(.22 * t, R * .30).rotateX(-Math.PI / 2).translate(0, .045 * Math.sqrt(t), -R * .74).rotateY(a)); }
  // alas tempat drone duduk
  { const [ax, az, h] = alas, g = new T.CylinderGeometry(1, 1.06, h, 96).scale(ax, 1, az).translate(0, h / 2, 0); isi('Mutiara', g); isi('Emas', new T.TorusGeometry(1, .012, 8, 128).rotateX(Math.PI / 2).scale(ax, 6 * t, az).translate(0, h, 0)); isi('LED', new T.TorusGeometry(1.045, .008, 8, 128).rotateX(Math.PI / 2).scale(ax, 6 * t, az).translate(0, h * .35, 0)); }
  // tiang ke dasar laut dan lampu keliling
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU, x = Math.cos(a) * R * .74, z = Math.sin(a) * R * .74; isi('Mutiara', new T.CylinderGeometry(1.5 * t, 2.1 * t, dalam, 28).translate(x, -5 * t - dalam / 2, z)); isi('Emas', new T.TorusGeometry(1.62 * t, .16 * t, 8, 32).rotateX(Math.PI / 2).translate(x, -6.6 * t, z)); }
  const nL = 28, rl = Math.min(1.5, t) ; for (let i = 0; i < nL; i++) { const a = i / nL * TAU, x = Math.cos(a) * R * .965, z = Math.sin(a) * R * .965; if (Math.abs(z) < 3 * t) continue; isi('Emas', new T.CylinderGeometry(.09 * rl, .16 * rl, 1.5 * rl, 14).translate(x, .75 * rl, z)); isi('LED', new T.SphereGeometry(.24 * rl, 16, 12).translate(x, 1.66 * rl, z)); }
  // lengan kiri kanan yang memegang engsel bumbung
  for (const s of [1, -1]) { isi('Mutiara', new T.BoxGeometry(Math.max(2, hw - R * .8) + 3 * t, 1.6 * t, (z1 - z0) * .92).translate(s * (hw + R * .8) / 2, -1.0 * t, (z0 + z1) / 2)); isi('Emas', new T.BoxGeometry(.3 * t, .3 * t, (z1 - z0) * .93).translate(s * (hw + 1.4 * t), -.15 * t, (z0 + z1) / 2)); }
  // dua sayap bumbung: rusuk emas, jalur lampu dan kaca
  for (const [nama, s] of [['PintuKa', 1], ['PintuKi', -1]]) { const G = new T.Group(); G.name = nama; G.position.set(s * hw, 0, 0); akar.add(G); const N = 28, titik = (j, k = 1) => { const a = Math.PI / 2 * j / N; return [s * (hw * Math.cos(a) * k - hw), hh * Math.sin(a) * k]; };
    const zp = u => z0 + (z1 - z0) * u, kecil = u => 1 - .16 * Math.pow(Math.abs(u * 2 - 1), 2.4), P = (j, u) => { const k = kecil(u), a = Math.PI / 2 * j / N; return new T.Vector3(s * (hw * Math.cos(a) - hw), hh * Math.sin(a) * k, zp(u)); };
    for (let i = 0; i < rusuk; i++) { const u = i / (rusuk - 1), L = Array.from({ length: N + 1 }, (_, j) => P(j, u)), c = new T.CatmullRomCurve3(L), tp = i === 0 || i === rusuk - 1; isi(tp ? 'Emas' : 'Mutiara', new T.TubeGeometry(c, 40, (tp ? .5 : .32) * t * o.tebal, 10), G); if (tp || i % 2 === 0) isi('LED', new T.TubeGeometry(new T.CatmullRomCurve3(L.map(v => new T.Vector3(v.x * .985 - s * .3 * t * o.tebal, v.y * .975, v.z + (i ? -.1 : .1) * t))), 40, .1 * t * o.tebal, 6), G); }
    for (const j of [Math.round(N * .34), Math.round(N * .67), N]) isi('Emas', new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => P(j, i / 20))), 40, .2 * t * o.tebal, 8), G);
    if (kaca) { const n = 24, v = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= N; j++) v.push(...P(j, i / n).toArray()); for (let i = 0; i < n; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; s > 0 ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); isi('Kaca', g, G); } }
  for (const { n, ke, L } of K.values()) { const G = mergeGeometries(L.map(g => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a); return g; })), c = G.attributes.position.count, I = c < 65536 ? new Uint16Array(c) : new Uint32Array(c); for (let i = 0; i < c; i++) I[i] = i; G.setIndex(new T.BufferAttribute(I, 1)); const m = new T.Mesh(G, B[n]); m.castShadow = n !== 'Kaca' && n !== 'LED'; m.receiveShadow = true; ke.add(m); }
  return akar;
}
