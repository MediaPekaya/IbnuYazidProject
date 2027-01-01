// Semua kereta orang ramai: trafik dan kereta yang diparkir di seluruh kompleks dan bandar. Dilukis berkumpulan ikut model; bentuk ikut jarak kamera.
import * as T from 'three';
import { JAUH, KENDADA, bahanKend, muatKend, lukisSatu, aturHalus } from './kend.js';
// kereta yang biasa dilihat di jalan raya Malaysia; nombor = kekerapan
const RAMAI = Object.entries({ myvi: 5, bezza: 4, saga: 3, alza: 3, x50: 3, myvilama: 3, hilux: 3, avanza: 2, van: 2, sylphy: 2, hatch: 1, suv: 1, elektrik: 1, cruiser: 1 }).flatMap(([n, k]) => Array(k).fill(n));
const MEWAH = [['rangers', '#f4f4f2'], ['lambo', '#f2b21b'], ['sedan', '#17161f'], ['gtr', '#f4f5f8'], ['elektrik', '#eceef2'], ['cruiser', '#17171a'], ['suv', '#c9ccd4'], ['lambo', '#f3f4f6'], ['gtr', '#1f4fa8'], ['sedan', '#5a6270'], ['rangers', '#5a1f2c'], ['konsep', '#d9dce2']];
const WARNA = ['#f2f3f5', '#c4c8ce', '#2b2d33', '#8f1626', '#f2f3f5', '#1c3f78', '#121317', '#7b8087', '#d9d4c8', '#f2f3f5', '#4a4f57', '#5c1420', '#0f4d5c', '#aeb3ba', '#121317', '#c4c8ce'], WV = ['#f2f3f5', '#e4e6e9', '#c4c8ce'];
const rn = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const pilihModel = i => RAMAI[Math.floor(rn(i) * RAMAI.length)], pilihWarna = (n, i) => { const L = n === 'van' ? WV : WARNA; return L[Math.floor(rn(i + 57) * L.length)]; };
const DIAM = []; let kr = 0; const Y = new T.Vector3(0, 1, 0), S1 = new T.Vector3(1, 1, 1);
const tambah = (n, w, x, y, z, r) => { const q = { n, w: new T.Color(w), x, y, z, m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(Y, r), S1) }; DIAM.push(q); return q; };
export const parkir = (x, z, r, k = kr++) => { const [n, w] = MEWAH[k % MEWAH.length]; tambah(n, w, x, 0, z, r); }; // parkir kompleks: kereta mewah
export const parkirRamai = (x, y, z, r, i) => { const n = pilihModel(i); return tambah(n, pilihWarna(n, i), x, y, z, r); };
export class Kumpulan {
  constructor(g, ringan) { this.g = g; this.ringan = ringan; aturHalus(!ringan); this.mA = bahanKend('#fff', { ringan }); this.mB = bahanKend('#fff', { ringan: true }); this.K = new Map(); this.F = new T.Frustum(); this.m = new T.Matrix4(); this.b = new T.Sphere(new T.Vector3(), 3.4); this.J = ringan ? [8, 48, 300] : [17, 78, 420]; this.hadA = ringan ? 2 : 6; }
  // satu InstancedMesh bagi setiap bentuk; dibesarkan bila perlu
  im(n, t, G, M, byg) { const k = n + t; let q = this.K.get(k); if (!q) this.K.set(k, q = { n: 0, had: 0 }); if (q.n >= q.had) { const had = Math.max(8, q.had * 2), b = new T.InstancedMesh(G, M, had); b.frustumCulled = false; b.castShadow = b.receiveShadow = !!byg; b.setColorAt(0, new T.Color()); if (q.o) { b.instanceMatrix.array.set(q.o.instanceMatrix.array); b.instanceColor.array.set(q.o.instanceColor.array); q.o.removeFromParent(); q.o.dispose(); } q.o = b; q.had = had; this.g.add(b); } return q; }
  taruh(q, m, w) { q.o.setMatrixAt(q.n, m); q.o.setColorAt(q.n++, w); }
  nampak(x, y, z, r = 3.4) { this.b.center.set(x, y + 1, z); this.b.radius = r; return this.F.intersectsSphere(this.b); }
  mula(cam) { this.F.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.kd = Math.min(2.4, 30 / cam.fov); this.kam = cam; this.na = 0; for (const q of this.K.values()) q.n = 0; }
  // q: { n, w, x, y, z, m }; badan: matriks badan yang bergoyang; roda: pusingan tayar dan stereng
  satu(q, badan, putar = 0, st = 0) {
    const c = this.kam.position, d = Math.hypot(q.x - c.x, (q.y || 0) - c.y, q.z - c.z) / this.kd; if (d > this.J[2] || !this.nampak(q.x, q.y || 0, q.z, d < 40 ? 5 : 3.4)) return; const j = JAUH.get(q.n); let o = KENDADA.get(q.n); if (!o && d < this.J[1] * 1.3) muatKend(q.n).catch(() => { });
    const t = o && d < this.J[0] && this.na < this.hadA ? 'a' : o && d < this.J[1] ? 'b' : 'c'; if (t === 'c') { this.taruh(this.im(q.n, 'c', j.G, this.mB, 0), q.m, q.w); return; } if (t === 'a') this.na++; const M = t === 'a' ? this.mA : this.mB; this.taruh(this.im(q.n, t, o.G[t], M, 1), badan || q.m, q.w); if (!o.roda.length) return;
    const e = this.e ??= new T.Euler(0, 0, 0, 'YXZ'), r = this.r ??= new T.Matrix4(); for (const [x, y, z] of o.roda) { const kiri = Math.sign(x) !== o.sisi; r.makeRotationFromEuler(e.set(putar, z > 0 ? st : 0, 0)); r.elements[12] = x; r.elements[13] = y; r.elements[14] = z; const k = 'r' + t + (kiri ? '2' : ''); this.taruh(this.im(q.n, k, o.G[k], M, 1), r.premultiply(q.m), q.w); }
  }
  tamat() { for (const { o, n } of this.K.values()) { o.count = n; if ((o.visible = n > 0)) { o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, n * 16); o.instanceMatrix.needsUpdate = true; o.instanceColor.clearUpdateRanges(); o.instanceColor.addUpdateRange(0, n * 3); o.instanceColor.needsUpdate = true; } } }
  diam() { for (const q of DIAM) if (!q.sorok) this.satu(q); lukisSatu(this.kam); }
  suasana(w) { const c = this.mA.color.set(w), l = c.r * .3 + c.g * .5 + c.b * .2; c.lerp(new T.Color(l, l, l * .96), .85); this.mB.color.copy(c); } // cat kereta tidak ikut kebiruan malam
}
