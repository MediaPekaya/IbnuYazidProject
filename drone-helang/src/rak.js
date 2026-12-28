// Rak peluru berpandu pada badan drone: peluru nampak sentiasa, hilang bila dilancarkan, kemudian yang baharu keluar dari pemegangnya.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { bentukPeluru } from './peluru.js';
export const ISI = .62; // saat untuk mengisi semula satu rak
let bentuk; const buatBentuk = () => { const [G, S] = bentukPeluru(), a = G.toNonIndexed(), n = S.attributes.position.count; a.deleteAttribute('uv'); S.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(.045), 3)); return mergeGeometries([a, S]); };
export class Rak {
  constructor(drone, M) { this.L = []; if (!M.rak) return; const [x, y, z, L, px, py] = M.rak; bentuk = bentuk || buatBentuk(); this.y = y; this.py = py; this.r = L * .036; this.g = new T.Group(); this.m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .35, side: T.DoubleSide });
    for (const s of [1, -1]) { const p = new T.Mesh(bentuk, this.m); p.scale.setScalar(L / 2); p.position.set(s * x, y, z); p.castShadow = true; this.g.add(p); this.L.push(p); }
    const B = [], t = L * .011; for (const s of [1, -1]) { // pemegang: bilah nipis dari badan ke peluru, dengan dua cengkam
      const ax = s * px, ay = py, bx = s * x, by = y + this.r * .9, dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-4; const b = new T.BoxGeometry(d, t * 1.6, L * .34).rotateZ(Math.atan2(dy, dx)).translate((ax + bx) / 2, (ay + by) / 2, z); B.push(b); B.push(new T.BoxGeometry(t * 2.6, t * 1.8, L * .46).translate(bx, by + t * .4, z)); for (const q of [-.15, .15]) B.push(new T.TorusGeometry(this.r * 1.12, t * .55, 6, 20).translate(bx, y, z + q * L)); }
    const G = mergeGeometries(B.map(b => { const g = b.index ? b.toNonIndexed() : b; const n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; })); const h = new T.Mesh(G, drone.B.Titan); h.castShadow = true; this.g.add(h); drone.badan.add(this.g); this.h = h; }
  // t = masa bandar; rak = masa pelancaran terakhir setiap sisi
  kini(t, rak) { this.L.forEach((p, i) => { const u = (t - rak[i]) / ISI, a = Math.min(1, Math.max(0, (u - .35) / .65)), e = a * a * (3 - 2 * a); p.visible = u < 0 || a > 0; p.position.y = this.y + (1 - e) * Math.max(0, this.py - this.y) * .8; }); }
  tampak(b) { if (this.g) this.g.visible = b; }
  buang() { if (!this.g) return; this.g.removeFromParent(); this.h.geometry.dispose(); this.m.dispose(); }
}
