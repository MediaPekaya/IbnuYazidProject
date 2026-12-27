// Pemanduan: roda berpusing, keluar undur dari petak, ikut lorong ke jalan raya, kemudian balik.
import * as T from 'three';
import { toon } from './pejabat.js';
import { JR } from './bandar.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), XL = 25.9;
export function topi(warna) { const g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(.158, 28, 16, 0, 6.284, 0, 1.72), toon({ color: warna, side: T.DoubleSide })), j = new T.Mesh(new T.TorusGeometry(.157, .009, 8, 36), toon({ color: '#ffffff' })); m.scale.set(.96, 1.02, 1.08); j.rotation.x = PI / 2; j.position.y = -.024; j.scale.set(.96, 1.08, 1); g.add(m, j); return g; }

// laluan licin: { p(s) } dengan panjang L
const laluan = P => { const c = new T.CatmullRomCurve3(P.map(p => V(p[0], 0, p[1])), false, 'centripetal'); c.arcLengthDivisions = 400; return { L: c.getLength(), p: (u, o) => c.getPointAt(Math.min(1, Math.max(0, u)), o), t: (u, o) => c.getTangentAt(Math.min(1, Math.max(0, u)), o) }; };
const _p = V(), _t = V();
// gerak kenderaan sepanjang laluan; undur = hidung terbalik daripada arah gerak
export function* pandu(k, P, { undur = false, v = 6, a = 2.2, henti = true, mula = 0, tiap } = {}) {
  const C = laluan(P); let s = 0, laju = mula; while (s < C.L - .02) { const dt = yield, sisa = C.L - s; const had = henti ? Math.sqrt(2 * a * .8 * Math.max(.004, sisa)) : 1e9; laju = Math.min(v, had, laju + a * dt); s += Math.max(.05, laju) * dt; const u = s / C.L; C.p(u, _p); C.t(u, _t); k.position.set(_p.x, 0, _p.z); k.rotation.y = Math.atan2(_t.x, _t.z) + (undur ? PI : 0); for (const r of k.roda) r.rotation.x += (undur ? -1 : 1) * laju * dt / k.R; k.laju = laju; tiap?.(dt); } k.laju = 0;
}
export const jalanKeluar = p => { const s = Math.sign(XL - p.x); return { undur: [[p.x, p.z], [p.x + s * 1.5, p.z], [XL - s * 1.15, p.z + .35], [XL - .1, p.z + 2.2], [XL - .1, p.z + 3]], maju: [[XL - .1, p.z + 3], [XL - .3, p.z], [XL - .6, -8], [XL - .7, -14], [XL - 1.2, JR + 4], [XL - 4, JR + 1.7], [XL - 9, JR + 1.5], [0, JR + 1.5], [-105, JR + 1.5]] }; };
export const jalanBalik = p => { const s = Math.sign(XL - p.x); return [[125, JR + 1.5], [60, JR + 1.5], [XL + 5, JR + 1.6], [XL + 1.6, JR + 2.9], [XL + .8, JR + 6], [XL + .6, Math.min(-9, p.z - 6)], [XL + .4, p.z - 4.4], [XL - .1, p.z - 1.3], [XL - s * 1.6, p.z - .1], [p.x + s * 1.2, p.z], [p.x, p.z]]; };
