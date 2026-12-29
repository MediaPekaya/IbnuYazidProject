// Kereta di seluruh bandar: ikut lorong, patuh lampu isyarat, membelok rawak di simpang, beri laluan kepada pejalan kaki di lintasan zebra.
// Kereta yang dekat dengan kamera dilukis penuh, yang jauh ringkas. Simulasi (maju) berasingan daripada lukisan (lukis).
import { bergerak } from './nyata.js';
import * as T from 'three';
import { batu } from './gaya.js';
import { MODEL, WARNA, ringkas, bahanMY, rodaRingkas } from './keretamy.js';
import { rangkaian } from './pelankota.js';
import { spring, springBaru } from './kenderaan.js';
const PI = Math.PI, rn = n => { const x = Math.sin(n * 91.7 + 2) * 43758.5; return x - Math.floor(x); };
export class LaluLintas {
  constructor(g, bil = 90) {
    this.g = g; this.J = rangkaian(); this.bil = bil; this.t = 0; this.tunggu = new Set(); this.pusat = { x: 0, z: 40 }; this.tk = 0; this.K = []; const L = this.J.lorong, dekat = L.filter(l => l.jenis === 'lingkar'), luar = L.filter(l => l.jenis !== 'lingkar' && l.L > 40);
    for (let i = 0; i < bil; i++) { const l = i < 12 ? dekat[i % dekat.length] : luar[Math.floor(rn(i + 7) * luar.length)], m = i % MODEL.length; const k = { m, seg: l, s: 0, ke: null, v: 6, had: .82 + rn(i + 40) * .3, x: 0, z: 0, r: 0, putar: rn(i) * 6, w: new T.Color(WARNA[(i * 5 + 2) % WARNA.length]), ada: true }; k.s = 6 + rn(i + 3) * (l.L - 16); while (l.K.some(o => Math.abs(o.s - k.s) < 9)) { k.s += 9.5; if (k.s > l.L - 6) { k.s = 0; k.seg = null; break; } } if (!k.seg) continue; l.K.push(k); this.K.push(k); }
    this.o = { x: 0, z: 0, r: 0 }; for (const k of this.K) { this.letak(k); k.r = this.o.r; }
    // bentuk: penuh untuk yang dekat, ringkas untuk yang jauh
    this.mB = bahanMY(); this.mR = bergerak(batu({ vertexColors: true, roughness: .4 })); const kira = MODEL.map((_, i) => this.K.filter(k => k.m === i).length), im = (G, m, n, b) => { const q = new T.InstancedMesh(G, m, n); q.frustumCulled = false; q.castShadow = q.receiveShadow = !!b; q.count = 0; q.visible = false; g.add(q); return q; };
    this.im = MODEL.map((m, i) => { const q = ringkas(m), a = im(q.G, this.mB, Math.max(1, kira[i]), 1), b = im(ringkas(m, .2).G, this.mB, Math.max(1, kira[i])); a.setColorAt(0, new T.Color()); b.setColorAt(0, new T.Color()); return { q, a, b }; }); for (const k of this.K) k.q = this.im[k.m].q; this.roda = im(rodaRingkas(), this.mR, 40 * 4, 1);
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 122, 2, 32, 96, 92); gr.addColorStop(0, 'rgba(255,246,214,.95)'); gr.addColorStop(.35, 'rgba(255,238,190,.4)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = gr; x.beginPath(); x.moveTo(22, 128); x.lineTo(0, 0); x.lineTo(64, 0); x.lineTo(42, 128); x.fill();
    const a = new T.PlaneGeometry(3.4, 8); a.rotateX(-PI / 2); a.rotateY(PI); a.translate(0, .13, 6); this.mL = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }); this.lampu = im(a, this.mL, this.K.length); this.lampu.renderOrder = 5;
    // titik lampu depan putih dan belakang merah: kelihatan dari jauh waktu malam
    const e = [], ec = []; for (const [z, c2] of [[2.12, [1, .95, .8]], [-2.12, [1, .1, .08]]]) for (const s of [-.62, .62]) { const p = new T.PlaneGeometry(.34, .16).toNonIndexed(); if (z < 0) p.rotateY(PI); p.translate(s, .72, z); e.push(...p.attributes.position.array); for (let i = 0; i < 6; i++) ec.push(...c2); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(e, 3)); G.setAttribute('color', new T.Float32BufferAttribute(ec, 3)); this.titik = im(G, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), this.K.length);
    this.eu = new T.Euler(); this.ew = new T.Euler(0, 0, 0, 'YXZ'); this.m = new T.Matrix4(); this.mr = new T.Matrix4(); this.qt = new T.Quaternion(); this.Y = new T.Vector3(0, 1, 0); this.P = new T.Vector3(); this.E = new T.Vector3(1, 1, 1); this.F = new T.Frustum(); this.b = new T.Sphere(new T.Vector3(), 3); this.jarakDekat = 85;
  }
  letak(k) { const s = k.seg.p(Math.min(k.s, k.seg.L), this.o); k.x = s.x; k.z = s.z; }
  pilih(k) { const l = k.seg, P = l.b.keluar.filter(q => q.b !== l.a), O = P.length ? P : l.b.keluar; let j = 0; const w = O.map(q => (q.jenis === 'lingkar' && l.jenis !== 'lingkar' ? .5 : 1) * (q.K.length > q.L / 14 ? .1 : 1) * (Math.hypot(q.b.x - this.pusat.x, q.b.z - this.pusat.z) < Math.hypot(l.b.x - this.pusat.x, l.b.z - this.pusat.z) ? 1.25 : 1)); let r = Math.random() * w.reduce((a, b) => a + b, 0); while (j < O.length - 1 && (r -= w[j]) > 0) j++; k.ke = this.J.sambung(l, O[j]); }
  // boleh melintas zebra di hadapan gerbang?
  selamat(x) { return !this.K.some(k => { const dx = x - k.x; if (k.seg.simpang?.id === 'U' && k.seg.ke.id === this.J.zebra.find(l => l.a.id === 'U')?.id) return k.v > .6; if (Math.abs(k.z + 41) > 5) return false; const d = dx * Math.sign(Math.sin(k.r)); return k.v > .8 && d > -2.4 && d < 4 + k.v * 2.6; }); }
  maju(dt, luar) {
    if (!dt) return; this.t += dt; const { J } = this, S = this.S ??= new Set(); for (const s of S) s.K.length = 0; S.clear(); for (const k of this.K) { k.seg.K.push(k); S.add(k.seg); } for (const s of S) if (s.K.length > 1) s.K.sort((a, b) => b.s - a.s);
    for (const s of S) for (let i = 0; i < s.K.length; i++) {
      const k = s.K[i]; if (!k.ke && !s.ke) this.pilih(k); const lorong = !s.ke, sb = lorong ? k.ke : s, akhir = s.L - k.s; let had = (s.had || (s.jenis === 'lingkar' ? 9 : 11)) * k.had; const ikut = (d, v) => { if (d < 26) had = Math.min(had, Math.max(0, (d - 6.3) * .8 + v * .62)); };
      if (lorong && sb.had < 9) had = Math.min(had, Math.sqrt(sb.had * sb.had + 4.4 * akhir)); // perlahan sebelum membelok
      if (i) ikut(s.K[i - 1].s - k.s, s.K[i - 1].v); else { let d = akhir, r = lorong ? [sb, sb.ke] : [s.ke]; for (const q of r) { if (d > 28) break; if (q.K.length) { const o = q.K[q.K.length - 1]; ikut(d + o.s, o.v); break; } d += q.L; } }
      if (lorong && akhir < 40) { // simpang: lampu, dan jalan di hadapan mesti ada ruang
        const n = s.b; if (akhir < 14) for (const q of s.sambung?.values() || []) if (q !== sb) for (const o of q.K) if (o.s < 6.5) ikut(akhir + o.s, o.v);
        if (n.lampu) { const h = akhir - (s.henti || 1.2) - 2.2, a = J.lampu(n, s.lengan, this.t), u = sb.ke.K.length ? sb.ke.K[sb.ke.K.length - 1] : null; if (h > -1.2 && (a === 2 || a === 1 && h > k.v * k.v / 6.4 || u && u.s < 8 && u.v < 2)) had = Math.min(had, Math.sqrt(4.8 * Math.max(0, h - .15))); } }
      if (this.tunggu.size) { const z = lorong ? s : s.ke, d = z.zebra == null ? 99 : lorong ? z.zebra - k.s : akhir + z.zebra; if (d > 2.6 && d < 26 && !(lorong && s.henti)) had = Math.min(had, Math.sqrt(5 * Math.max(0, d - 4.6))); }
      if (luar) for (const o of luar) { const dx = o.position.x - k.x, dz = o.position.z - k.z; if (Math.abs(dx) + Math.abs(dz) > 24) continue; const f = dx * Math.sin(k.r) + dz * Math.cos(k.r); if (f > 0 && f < 16 && Math.abs(dx * Math.cos(k.r) - dz * Math.sin(k.r)) < 1.9) had = Math.min(had, Math.max(0, (f - 6.5) * .8)); }
      k.v += Math.max(-7 * dt, Math.min(2.3 * dt, had - k.v)); if (k.v < 0) k.v = 0; k.baru = k.s + k.v * dt;
    }
    for (const k of this.K) { k.s = k.baru ?? k.s; if (k.s >= k.seg.L) { k.s -= k.seg.L; if (k.seg.ke) { k.seg = k.seg.ke; k.ke = null; } else k.seg = k.ke; } this.letak(k); let b = this.o.r - k.r; b = Math.atan2(Math.sin(b), Math.cos(b)); k.r += b * Math.min(1, dt * 7); spring(k.ay ??= springBaru(k.v, k.r), k.v, k.r, dt); k.putar = (k.putar + k.v * dt / k.q.R) % (2 * PI); }
    if ((this.tk -= dt) < 0) { this.tk = .5; this.pindah(); }
  }
  // kereta yang terlalu jauh dari tempat yang dilihat dipindahkan ke jalan berhampiran, hanya di luar pandangan kamera
  pindah() { const c = this.kam, f = this.pusat; if (!c) return; const jauh = this.K.find(k => !k.tuan && !k.seg.ke && Math.hypot(k.x - f.x, k.z - f.z) > 460 && !this.nampak(k.x, k.z)); if (!jauh) return; const L = this.J.lorong; for (let i = 0; i < 14; i++) { const l = L[Math.floor(Math.random() * L.length)]; if (l.L < 40) continue; const s = 8 + Math.random() * (l.L - 26); l.p(s, this.o); const { x, z, r } = this.o, d = Math.hypot(x - f.x, z - f.z); if (d < 110 || d > 400 || this.nampak(x, z) || l.K.some(o => Math.abs(o.s - s) < 16)) continue; Object.assign(jauh, { seg: l, s, ke: null, x, z, r, v: 6, ay: null }); return; } }
  nampak(x, z, r = 4) { this.b.center.set(x, 1, z); this.b.radius = r; return this.F.intersectsSphere(this.b); }
  lukis(cam, f) {
    this.kam = cam; this.pusat.x = f.x; this.pusat.z = f.z; this.F.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const J = this.jarakDekat * Math.min(1.6, 30 / cam.fov), c = cam.position; let nl = 0, nr = 0; for (const q of this.im) q.na = q.nb = 0;
    for (const k of this.K) { const d = Math.hypot(k.x - c.x, k.z - c.z, c.y), N = this.nampak(k.x, k.z, 5); if (!N && d > 60) continue; const q = this.im[k.m], dk = d < J && nr < 156; this.qt.setFromAxisAngle(this.Y, k.r); this.m.compose(this.P.set(k.x, 0, k.z), this.qt, this.E); if (dk) { const y = k.ay; if (y) { this.eu.set(y.p, 0, y.g); this.mr.makeRotationFromEuler(this.eu).premultiply(this.m); q.a.setMatrixAt(q.na, this.mr); } else q.a.setMatrixAt(q.na, this.m); q.a.setColorAt(q.na++, k.w); } else { q.b.setMatrixAt(q.nb, this.m); q.b.setColorAt(q.nb++, k.w); } if (this.malam) { this.lampu.setMatrixAt(nl, this.m); this.titik.setMatrixAt(nl++, this.m); }
      if (dk) for (const p of k.q.roda) { const u = k.q.R / .3; if (p.z > 0 && k.ay) this.mr.makeRotationFromEuler(this.ew.set(k.putar, k.ay.st, 0)); else this.mr.makeRotationX(k.putar); const A = this.mr.elements; for (let i = 0; i < 12; i++) A[i] *= u; A[12] = p.x; A[13] = p.y; A[14] = p.z; this.roda.setMatrixAt(nr++, this.mr.premultiply(this.m)); } }
    const siap = (m, n, w) => { m.count = n; if ((m.visible = n > 0)) { m.instanceMatrix.needsUpdate = true; if (w) m.instanceColor.needsUpdate = true; } }; for (const q of this.im) { siap(q.a, q.na, 1); siap(q.b, q.nb, 1); } siap(this.roda, nr); siap(this.lampu, nl); siap(this.titik, nl);
  }
  suasana(s, w) { this.mB.color.set(w); this.mR.color.set(w); this.malam = s !== 'siang'; this.mL.opacity = s === 'malam' ? .8 : .4; }
}
