// Langsir hidup: waktu siang diikat di tepi tingkap, waktu malam tertutup sendiri perlahan-lahan (pj.malam), pagi terbuka semula.
import * as T from 'three';
import { toon, tembus } from './pejabat.js';
const V = 9; // aras lipatan dari atas ke bawah
export function pasangLangsir(pj, a, b, { z, atas = 3.06, bawah = .46, warna = ['#ffe6ef', '#ffc6d8'], tepi = '#d9a94a', buka = .55, aras = .4 }) {
  const w = b - a, lip = Math.max(5, Math.round(w / 2 / .19)), U = lip * 6 + 1, mt = pj._mlangsir ??= tembus(toon({ vertexColors: true, side: T.DoubleSide })), c1 = new T.Color(warna[0]), c2 = new T.Color(warna[1]), c3 = new T.Color(tepi);
  for (const s of [1, -1]) {
    const G = new T.PlaneGeometry(1, 1, U - 1, V - 1), C = new Float32Array(U * V * 3), c = new T.Color(); for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const f = Math.cos(i / 6 * 2 * Math.PI) * .5 + .5; c.copy(c1).lerp(c2, f); if (i > U - 3 || j === V - 1) c.lerp(c3, .8); C.set([c.r, c.g, c.b], (j * U + i) * 3); }
    if (s < 0) { const I = G.index; for (let i = 0; i < I.count; i += 3) { const t = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, t); } } // belah kanan dicermin: pusingkan arah segi tiga supaya terangnya sama
    G.setAttribute('color', new T.BufferAttribute(C, 3)); G.setAttribute('aras', new T.BufferAttribute(new Float32Array(U * V).fill(aras), 1)); const m = new T.Mesh(G, mt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; pj.s.add(m);
    (pj.langsir ??= []).push({ m, s, x: s > 0 ? a - .06 : b + .06, z, U, lip, atas, bawah, penuh: w / 2 + .09, buka: Math.min(buka, w * .2), q: -1, lama: -1, fasa: a });
  }
}
function bentuk(L, t) { // q 0 = terikat di tepi, 1 = tertutup penuh
  const P = L.m.geometry.attributes.position, q = L.q * L.q * (3 - 2 * L.q), n = 1 - q, dl = .03 * n + .03;
  for (let j = 0; j < V; j++) {
    const v = j / (V - 1), ikat = 1 - n ** 5 * .42 * Math.exp(-Math.pow((v - .56) / .17, 2)), lb = (L.buka + (L.penuh - L.buka) * q) * ikat;
    for (let i = 0; i < L.U; i++) { const u = i / (L.U - 1), g = Math.cos(i / 6 * 2 * Math.PI); P.setXYZ(j * L.U + i, L.x + L.s * (u * lb + Math.sin(i / 6 * 2 * Math.PI) * .012 * v), L.atas + (L.bawah - L.atas) * v + (j === V - 1 ? g * .012 : 0), L.z + g * dl * (.55 + v * .45) + Math.sin(t * .9 + u * 5 + L.fasa) * .012 * v * q); }
  }
  P.needsUpdate = true; L.m.geometry.computeVertexNormals();
}
export function majuLangsir(pj, dt) {
  const tuju = pj.malam ? 1 : 0; pj._tl = (pj._tl || 0) + dt;
  for (const L of pj.langsir) { if (L.q < 0) L.q = tuju; else if (L.q !== tuju) { const d = dt / 5; L.q = tuju > L.q ? Math.min(1, L.q + d) : Math.max(0, L.q - d); } if (L.q !== L.lama) { L.lama = L.q; bentuk(L, pj._tl); } }
}
