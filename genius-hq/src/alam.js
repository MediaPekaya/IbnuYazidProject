// Batu sungai semula jadi: bongkah dipotong beberapa satah rawak, permukaan beralun halus dan bucu licin.
import * as T from 'three';
const rn = i => { const s = Math.sin(i * 127.1 + 5.3) * 43758.5453; return s - Math.floor(s); };
export function batuAlam(r, s = 0, d = 3) {
  const G = new T.IcosahedronGeometry(1, d), p = G.attributes.position, L = [], v = new T.Vector3(), N = new Map(); for (let i = 0; i < 9; i++) { const a = rn(s * 7 + i) * 6.283, y = rn(s * 3 + i * 2.1) * 2 - 1, q = Math.sqrt(1 - y * y); L.push([Math.cos(a) * q, y, Math.sin(a) * q, .74 + rn(s + i * 5.1) * .2]); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let k = 1.02; for (const [x, y, z, h] of L) { const c = v.x * x + v.y * y + v.z * z; if (c > .2) k = Math.min(k, h / c * .94 + k * .06); } k *= 1 + .035 * Math.sin(v.x * 7 + s) * Math.sin(v.y * 8 + s * 2) + .02 * Math.sin(v.z * 15 + v.x * 11 + s * 3); p.setXYZ(i, v.x * k * r * 1.22, v.y * k * r * .82, v.z * k * r); }
  G.computeVertexNormals(); const n = G.attributes.normal, kn = i => `${Math.round(p.getX(i) / r * 500)},${Math.round(p.getY(i) / r * 500)},${Math.round(p.getZ(i) / r * 500)}`; for (let i = 0; i < p.count; i++) { const k = kn(i), q = N.get(k) || N.set(k, new T.Vector3()).get(k); q.x += n.getX(i); q.y += n.getY(i); q.z += n.getZ(i); } for (let i = 0; i < p.count; i++) { const q = v.copy(N.get(kn(i))).normalize(); n.setXYZ(i, q.x, q.y, q.z); }
  return G;
}
