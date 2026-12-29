// Pemanduan: roda berpusing, keluar undur dari petak, ikut lorong ke jalan raya, kemudian balik.
import * as T from 'three';
import { toon } from './pejabat.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), XL = 25.9;
export function topi(warna) { const g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(.158, 28, 16, 0, 6.284, 0, 1.72), toon({ color: warna, side: T.DoubleSide })), j = new T.Mesh(new T.TorusGeometry(.157, .009, 8, 36), toon({ color: '#ffffff' })); m.scale.set(.96, 1.02, 1.08); j.rotation.x = PI / 2; j.position.y = -.024; j.scale.set(.96, 1.08, 1); g.add(m, j); return g; }

// laluan licin: { p(s) } dengan panjang L
const laluan = P => { const c = new T.CatmullRomCurve3(P.map(p => V(p[0], 0, p[1])), false, 'centripetal'); c.arcLengthDivisions = 400; return { L: c.getLength(), p: (u, o) => c.getPointAt(Math.min(1, Math.max(0, u)), o), t: (u, o) => c.getTangentAt(Math.min(1, Math.max(0, u)), o) }; };
const _p = V(), _t = V();
// gerak kenderaan sepanjang laluan; undur = hidung terbalik daripada arah gerak
// Badan kereta di atas spring: menunduk bila brek, mendongak bila memecut, condong bila membelok. Tayar depan berpusing ikut stereng.
export function spring(A, v, r, dt, jarak = 2.5) {
  if (!(dt > 0)) return A; dt = Math.min(dt, .1); const a = Math.max(-7, Math.min(5, (v - A.v) / dt)); let b = r - A.r; b = Math.atan2(Math.sin(b), Math.cos(b)) / dt; A.v = v; A.r = r; const h = Math.min(1, dt * 6); A.a += (a - A.a) * h; A.w += (Math.max(-1.6, Math.min(1.6, b)) - A.w) * h;
  for (let n = Math.ceil(dt / .02), d = dt / n; n--;) { A.vp += ((-A.a * .0065 - A.p) * 70 - A.vp * 6.5) * d; A.p += A.vp * d; A.vg += ((Math.max(-6, Math.min(6, A.w * v)) * .008 - A.g) * 60 - A.vg * 6) * d; A.g += A.vg * d; }
  const st = v > .25 ? Math.max(-.6, Math.min(.6, Math.atan(jarak * A.w / Math.max(1, v)))) : A.st; A.st += (st - A.st) * Math.min(1, dt * 8); return A;
}
export const springBaru = (v = 0, r = 0) => ({ v, r, a: 0, w: 0, p: 0, vp: 0, g: 0, vg: 0, st: 0 });
function ayun(k, laju, arah, dt) {
  const A = spring(k._ay ??= springBaru(laju, k.rotation.y), laju, k.rotation.y, dt); if (k.jenis === 'motor') { k.roda[0].rotation.order = 'YXZ'; k.roda[0].rotation.y = A.st * .5 * arah; return; }
  k._bd ??= k.children.filter(c => !k.roda.includes(c)); for (const c of k._bd) { c.rotation.x = A.p * arah; c.rotation.z = A.g; } k.roda.forEach((r, i) => { if (i < 2) { r.rotation.order = 'YXZ'; r.rotation.y = A.st * arah; } });
}
export function* pandu(k, P, { undur = false, v = 6, a = 2.2, henti = true, mula = 0, tiap, lain } = {}) {
  const C = laluan(P); let s = 0, laju = mula; while (s < C.L - .02) { const dt = yield, sisa = C.L - s; const had = henti ? Math.sqrt(2 * a * .8 * Math.max(.004, sisa)) : 1e9; let dpn = 1e9; if (lain) for (const o of lain()) { if (o === k || !(o.laju > .02 || o.memandu)) continue; const x = o.position.x - k.position.x, z = o.position.z - k.position.z, j = Math.hypot(x, z); if (j < 13 && x * Math.sin(k.rotation.y) + z * Math.cos(k.rotation.y) > j * .8 && Math.cos(o.rotation.y - k.rotation.y) > .2) dpn = Math.min(dpn, Math.max(0, (j - 5.2) * 1.3)); } laju = Math.min(v, had, dpn, laju + a * dt); s += Math.max(dpn < 1 ? .01 : .05, laju) * dt; const u = s / C.L; C.p(u, _p); C.t(u, _t); k.position.set(_p.x, 0, _p.z); k.rotation.y = Math.atan2(_t.x, _t.z) + (undur ? PI : 0); for (const r of k.roda) r.rotation.x += (undur ? -1 : 1) * laju * dt / k.R; ayun(k, laju, undur ? -1 : 1, dt); k.laju = laju; tiap?.(dt); } k.laju = 0; { const v0 = laju; k._ay && (k._ay.v = v0); for (let q = 0; q < 1.1;) { const dt = yield; q += dt; ayun(k, 0, undur ? -1 : 1, dt); tiap?.(dt); if (!henti) break; } }
}
export const jalanKeluar = p => { const s = Math.sign(XL - p.x); return { undur: [[p.x, p.z], [p.x + s * 1.5, p.z], [XL - s * 1.15, p.z + .35], [XL - .1, p.z + 2.2], [XL - .1, p.z + 3]], maju: [[XL - .1, p.z + 3], [XL - .3, p.z], [XL - .6, -8], [XL - .7, -14], [XL - 1.3, -20], [XL - 1.7, -27], [XL - 1.7, -35], [XL - 2.4, -38], [XL - 5, -39.1], [XL - 10, -39.3], [0, -39.3], [-105, -39.3]] }; };
export const jalanBalik = p => { const s = Math.sign(XL - p.x); return [[125, -39.3], [60, -39.3], [XL + 9, -39.2], [XL + 4, -38.4], [XL + 2, -35.6], [XL + 1.7, -31], [XL + 1.6, -25], [XL + 1, -17], [XL + .6, Math.min(-9, p.z - 6)], [XL + .4, p.z - 4.4], [XL - .1, p.z - 1.3], [XL - s * 1.6, p.z - .1], [p.x + s * 1.2, p.z], [p.x, p.z]]; };
