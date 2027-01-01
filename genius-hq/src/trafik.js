// Kereta di seluruh bandar: ikut lorong, patuh lampu isyarat, membelok rawak di simpang, beri laluan kepada pejalan kaki di lintasan zebra.
// Kereta yang dekat dengan kamera dilukis penuh, yang jauh ringkas. Simulasi (maju) berasingan daripada lukisan (lukis).
import * as T from 'three';
import { Kumpulan, pilihModel, pilihWarna } from './kumpulankereta.js';
import { JAUH, SATU, lampuKend } from './kend.js';
import { rangkaian } from './pelankota.js';
import { spring, springBaru } from './kenderaan.js';
const PI = Math.PI, rn = n => { const x = Math.sin(n * 91.7 + 2) * 43758.5; return x - Math.floor(x); };
// tempat lampu depan dan belakang setiap model: [x, y, z]
const LAMPU = { bandar: [[.68, .7, 2.02], [.7, .86, -2.12]], avanza: [[.66, .86, 2.0], [.74, 1.0, -2.1]], civic: [[.62, .6, 2.1], [.62, .78, -2.2]], hilux: [[.76, .96, 2.42], [.86, 1.0, -2.56]], sylphy: [[.66, .72, 2.08], [.65, .8, -2.15]], hatch: [[.62, .68, 1.95], [.62, .9, -1.95]], suv: [[.74, .94, 1.92], [.7, 1.06, -2.06]], van: [[.64, .85, 2.76], [.86, .95, -2.93]], elektrik: [[.76, .76, 1.8], [.68, .82, -2.15]], cruiser: [[.7, .78, 2.3], [.8, 1.0, -2.36]], sedan: [[.74, .74, 2.4], [.71, .8, -2.5]], rangers: [[.66, .85, 2.3], [.76, 1.0, -2.3]], lambo: [[.74, .6, 1.95], [.7, .79, -2.4]], gtr: [[.52, .6, 2.2], [.55, .84, -2.2]], kabrio: [[.72, .66, 1.95], [.6, .82, -2.22]] };
export class LaluLintas {
  constructor(g, bil = 90) {
    this.g = g; this.J = rangkaian(); this.bil = bil; this.t = 0; this.tunggu = new Set(); this.pusat = { x: 0, z: 40 }; this.tk = 0; this.K = []; const L = this.J.lorong, dekat = L.filter(l => l.jenis === 'lingkar'), luar = L.filter(l => l.jenis !== 'lingkar' && !l.pulau && l.L > 40), pulau = L.filter(l => l.pulau && l.L > 24), np = Math.round(bil * .46);
    const berat = pulau.flatMap(l => Array(Math.max(1, Math.round(l.L / 120))).fill(l)); for (let i = 0; i < bil + np; i++) { const l = i < 12 ? dekat[i % dekat.length] : i < bil ? luar[Math.floor(rn(i + 7) * luar.length)] : berat[Math.floor(rn(i * 3 + 7) * berat.length)], n = pilihModel(i * 7 + 1); const k = { n, m: new T.Matrix4(), seg: l, s: 0, ke: null, v: 6, had: .82 + rn(i + 40) * .3, x: 0, z: 0, r: 0, putar: rn(i) * 6, w: new T.Color(pilihWarna(n, i * 3 + 5)), ada: true, pulau: i >= bil, y: l.y }; k.s = 6 + rn(i + 3) * (l.L - 16); while (l.K.some(o => Math.abs(o.s - k.s) < 9)) { k.s += 9.5; if (k.s > l.L - 6) { k.s = 0; k.seg = null; break; } } if (!k.seg) continue; l.K.push(k); this.K.push(k); }
    this.o = { x: 0, z: 0, r: 0 }; for (const k of this.K) { this.letak(k); k.r = this.o.r; }
    const im = (G, m, n) => { const q = new T.InstancedMesh(G, m, n); q.frustumCulled = false; q.count = 0; q.visible = false; g.add(q); return q; }; this.KP = new Kumpulan(g, matchMedia?.('(pointer: coarse)').matches || navigator.deviceMemory < 4);
// simbahan lampu depan di atas jalan: dua jalur lembut yang melebar dan pudar
    const W = 64, H = 128, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const D = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = 1 - (j + .5) / H, u = (i + .5) / W * 2 - 1, lb = .13 + v * .42, g = Math.exp(-(((Math.abs(u) - .17 - v * .12) / lb) ** 2)) * T.MathUtils.smoothstep(v, 0, .16) * (1 - v) ** 1.5 * (1 - T.MathUtils.smoothstep(Math.abs(u), .7, 1)), q = (j * W + i) * 4; D.data.set([255, 240, 208, g * 255], q); } x.putImageData(D, 0, 0);
    const a = new T.PlaneGeometry(7, 15); a.rotateX(-PI / 2); a.rotateY(PI); a.translate(0, .035, 7.3); this.mL = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); this.lampu = im(a, this.mL, this.K.length + 8); this.lampu.renderOrder = 5;
    // sinar pada lampu depan (putih) dan lampu belakang (merah): sentiasa menghadap kamera, hanya nampak dari arah lampu itu menyuluh
    const e = document.createElement('canvas'), y = e.getContext('2d'); e.width = e.height = 64; const gr = y.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,255,255,.85)'); gr.addColorStop(.3, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = gr; y.fillRect(0, 0, 64, 64);
    this.titik = im(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(e), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), (this.K.length + 8) * 4); this.titik.setColorAt(0, new T.Color()); this.titik.renderOrder = 6; this.pt = new T.Color('#fff1d6'); this.mh = new T.Color('#ff1408'); this.vl = new T.Vector3(); this.nt = this.nl = 0;
    this.eu = new T.Euler(); this.m = new T.Matrix4(); this.mr = new T.Matrix4(); this.ml = new T.Matrix4(); this.qt = new T.Quaternion(); this.Y = new T.Vector3(0, 1, 0); this.P = new T.Vector3(); this.E = new T.Vector3(1, 1, 1); this.F = new T.Frustum(); this.b = new T.Sphere(new T.Vector3(), 3);
  }
  letak(k) { const s = k.seg.p(Math.min(k.s, k.seg.L), this.o); k.x = s.x; k.z = s.z; }
  pilih(k) { const l = k.seg, P = l.b.keluar.filter(q => q.b !== l.a && (!k.pulau || q.pulau)), O = P.length ? P : l.b.keluar.filter(q => q.b === l.a); let j = 0; const w = O.map(q => (q.jenis === 'lingkar' && l.jenis !== 'lingkar' ? .5 : 1) * (q.K.length > q.L / 14 ? .1 : 1) * (Math.hypot(q.b.x - this.pusat.x, q.b.z - this.pusat.z) < Math.hypot(l.b.x - this.pusat.x, l.b.z - this.pusat.z) ? 1.25 : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0); while (j < O.length - 1 && (r -= w[j]) > 0) j++; k.ke = this.J.sambung(l, O[j]); }
  // boleh melintas zebra di hadapan gerbang?
  selamat(x) { return !this.K.some(k => { const dx = x - k.x; if (k.seg.simpang?.id === 'U' && k.seg.ke.id === this.J.zebra.find(l => l.a.id === 'U')?.id) return k.v > .6; if (Math.abs(k.z + 41) > 5) return false; const d = dx * Math.sign(Math.sin(k.r)); return k.v > .8 && d > -2.4 && d < 4 + k.v * 2.6; }); }
  maju(dt, luar) {
    if (!dt) return; this.t += dt; const { J } = this, S = this.S ??= new Set(); for (const s of S) s.K.length = 0; S.clear(); for (const k of this.K) { k.seg.K.push(k); S.add(k.seg); } for (const s of S) if (s.K.length > 1) s.K.sort((a, b) => b.s - a.s);
    for (const s of S) for (let i = 0; i < s.K.length; i++) {
      const k = s.K[i]; if (!k.ke && !s.ke) this.pilih(k); const lorong = !s.ke, sb = lorong ? k.ke : s, akhir = s.L - k.s; let had = (s.had || (s.jenis === 'lingkar' ? 9 : 11)) * k.had; const ikut = (d, v) => { if (d < 26) had = Math.min(had, Math.max(0, (d - 7) * .8 + v * .62)); };
      if (lorong && sb.had < 9) had = Math.min(had, Math.sqrt(sb.had * sb.had + 4.4 * akhir)); // perlahan sebelum membelok
      if (i) ikut(s.K[i - 1].s - k.s, s.K[i - 1].v); else { let d = akhir, r = lorong ? [sb, sb.ke] : [s.ke]; for (const q of r) { if (d > 28) break; if (q.K.length) { const o = q.K[q.K.length - 1]; ikut(d + o.s, o.v); break; } d += q.L; } }
      if (lorong && akhir < 40) { // simpang: lampu, dan jalan di hadapan mesti ada ruang
        const n = s.b; if (n.beri && !i && akhir < 24) { const o = n.pegang; if (o !== k && !(o && (o.seg.ke ? o.seg.simpang === n : o.seg.b === n && o.seg.L - o.s < 24 && o.seg.K[0] === o))) n.pegang = k; if (n.pegang !== k) had = Math.min(had, Math.sqrt(4.8 * Math.max(0, akhir - 2.4))); }
        if (akhir < 14) for (const q of s.sambung?.values() || []) if (q !== sb) for (const o of q.K) if (o.s < 6.5) ikut(akhir + o.s, o.v);
        if (n.lampu) { const h = akhir - (s.henti || 1.2) - 2.2, a = J.lampu(n, s.lengan, this.t), u = sb.ke.K.length ? sb.ke.K[sb.ke.K.length - 1] : null; if (h > -1.2 && (a === 2 || a === 1 && h > k.v * k.v / 6.4 || u && u.s < 8 && u.v < 2)) had = Math.min(had, Math.sqrt(4.8 * Math.max(0, h - .15))); } }
      if (this.tunggu.size) { const z = lorong ? s : s.ke, d = z.zebra == null ? 99 : lorong ? z.zebra - k.s : akhir + z.zebra; if (d > 2.6 && d < 26 && !(lorong && s.henti)) had = Math.min(had, Math.sqrt(5 * Math.max(0, d - 4.6))); }
      for (const C of [luar, this.pejalan]) if (C) for (const o of C) { const dx = o.position.x - k.x, dz = o.position.z - k.z; if (Math.abs(dx) + Math.abs(dz) > 24) continue; const f = dx * Math.sin(k.r) + dz * Math.cos(k.r); if (f > 0 && f < 16 && Math.abs(dx * Math.cos(k.r) - dz * Math.sin(k.r)) < 1.9) had = Math.min(had, Math.max(0, (f - 6.5) * .8)); }
      k.v += Math.max(-7 * dt, Math.min(2.3 * dt, had - k.v)); if (k.v < 0) k.v = 0; k.baru = k.s + k.v * dt;
    }
    for (const k of this.K) { k.s = k.baru ?? k.s; if (k.s >= k.seg.L) { k.s -= k.seg.L; if (k.seg.ke) { k.seg = k.seg.ke; k.ke = null; } else k.seg = k.ke; } this.letak(k); k.y += (k.seg.y - k.y) * Math.min(1, dt * 2.5); let b = this.o.r - k.r; b = Math.atan2(Math.sin(b), Math.cos(b)); k.r += b * Math.min(1, dt * 7); spring(k.ay ??= springBaru(k.v, k.r), k.v, k.r, dt); k.putar = (k.putar + k.v * dt / (JAUH.get(k.n)?.roda[0][3] || .32)) % (2 * PI); }
    if ((this.tk -= dt) < 0) { this.tk = .5; this.pindah(); }
  }
  // kereta yang terlalu jauh dari tempat yang dilihat dipindahkan ke jalan berhampiran, hanya di luar pandangan kamera
  pindah() { const c = this.kam, f = this.pusat; if (!c) return; const jauh = this.K.find(k => !k.tuan && !k.pulau && !k.seg.ke && Math.hypot(k.x - f.x, k.z - f.z) > 460 && !this.nampak(k.x, k.z)); if (!jauh) return; const L = this.J.lorong; for (let i = 0; i < 14; i++) { const l = L[Math.floor(Math.random() * L.length)]; if (l.L < 40) continue; const s = 8 + Math.random() * (l.L - 26); l.p(s, this.o); const { x, z, r } = this.o, d = Math.hypot(x - f.x, z - f.z); if (d < 110 || d > 400 || this.nampak(x, z) || l.K.some(o => Math.abs(o.s - s) < 16)) continue; Object.assign(jauh, { seg: l, s, ke: null, x, z, r, y: l.y, v: 6, ay: null }); return; } }
  nampak(x, z, r = 4) { this.b.center.set(x, 1, z); this.b.radius = r; return this.F.intersectsSphere(this.b); }
  lukis(cam, f) {
    this.kam = cam; this.pusat.x = f.x; this.pusat.z = f.z; this.F.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!JAUH.size) return; const K = this.KP, c = cam.position; this.nt = this.nl = 0; K.mula(cam);
    for (const k of this.K) { const d = Math.hypot(k.x - c.x, k.z - c.z, c.y); if (d > 60 && !this.nampak(k.x, k.z, 5)) continue; k.m.compose(this.P.set(k.x, k.y, k.z), this.qt.setFromAxisAngle(this.Y, k.r), this.E); const y = k.ay; let B = k.m; if (y && d < 160) B = this.mr.makeRotationFromEuler(this.eu.set(y.p, 0, y.g)).premultiply(k.m); K.satu(k, B, k.putar, y?.st); if (this.malam) this.nyala(k.n, k.m, d); }
    if (this.malam) for (const g of SATU) if (g.memandu && g.visible) { g.updateMatrixWorld(); this.nyala(g.sebenar.n, g.matrixWorld, g.position.distanceTo(c)); }
    this.jauh?.lukis(K, cam, this.t, this); K.diam(); K.tamat(); for (const [m, n] of [[this.lampu, this.nl], [this.titik, this.nt]]) { m.count = n; if ((m.visible = n > 0)) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
  }
  // lampu satu kereta yang sedang dipandu
  nyala(n, M, d) {
    if (this.nl >= this.lampu.instanceMatrix.count) return; const c = this.kam.position, [f, r] = LAMPU[n] || LAMPU.bandar, e = M.elements, P = this.P, q = this.kam.quaternion, S = this.vl; if (d < 140) this.lampu.setMatrixAt(this.nl++, this.ml.makeTranslation(0, 0, f[2] - 2).premultiply(M));
    for (const [L, h, w] of [[f, 1, this.pt], [r, -1, this.mh]]) for (const s of [-1, 1]) { P.set(L[0] * s, L[1], L[2]).applyMatrix4(M); S.copy(c).sub(P); const j = S.length(), a = (S.x * e[8] + S.z * e[10]) * h / j; if (a < .06) continue; P.addScaledVector(S, Math.min(.3, .1 * j) / j); const u = Math.max(h > 0 ? .75 : .42, j * .0045) * Math.min(1, .35 + a); this.titik.setMatrixAt(this.nt, this.ml.compose(P, q, S.set(u, u, 1))); this.titik.setColorAt(this.nt++, w); }
  }
  suasana(s, w) { this.KP.suasana(w); lampuKend({ siang: 0, senja: .1, malam: .22 }[s] ?? 0); this.malam = s !== 'siang'; this.mL.opacity = s === 'malam' ? .8 : .4; }
}
