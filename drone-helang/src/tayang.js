// Latar halaman masuk: tayangan bergerak setiap drone dalam armada, satu demi satu. Dilukis terus oleh enjin pada ketajaman dan kelajuan skrin (4K dan sehingga 120 fps di PC), bukan fail video.
// Slaid: tempat mula, arah (radian, 0 = utara), laju (m/s), beluk; kamera mengelilingi drone dari sudut a, tinggi b dan jarak d (gandaan saiz drone) yang bergerak perlahan.
import * as T from 'three'; import { MODEL, SENARAI } from './model.js'; import { warnaModel } from './warna.js';
const S = Math.PI, U = 0, TG = Math.PI / 2, { sin, cos, min, max } = Math, halus = t => { t = min(1, max(0, t)); return t * t * (3 - 2 * t); };
export const TEMPOH = 6.5;
export const SLAID = {
  helang: { p: [34, 13, 560], h: S, v: 17, a: [2.75, 2.1], b: [.13, .2], d: [2.0, 1.75], roll: .12 },
  kilat: { p: [-900, 70, 1130], h: -TG, v: 150, a: [2.5, 1.15], b: [.1, .16], d: [2.5, 2.1], roll: .5, tolak: 1.75 },
  mahkota: { p: [240, 62, 640], h: S - .5, v: 34, a: [2.5, 2.0], b: [.1, .17], d: [2.1, 1.85], roll: .06, tolak: 1.5 },
  tebuan: { p: [-60, 3.2, 1050], h: S, v: 46, a: [2.85, 1.7], b: [.1, .16], d: [2.2, 1.9], roll: .55 },
  pari: { p: [60, -9.5, 905], h: S - .4, v: 5, a: [2.5, 1.9], b: [.34, .52], d: [2.0, 1.7], roll: .28 },
  garuda: { p: [-150, 88, 1220], h: -TG, v: 22, a: [2.55, 1.95], b: [.05, .15], d: [2.0, 1.75], roll: .1 },
  cakera: { p: [120, 40, 1300], h: S, v: 24, a: [2.6, 1.8], b: [.14, .28], d: [2.1, 1.8], roll: .35 },
  camar: { p: [420, 64, 760], h: S - .7, v: 38, a: [2.5, 1.6], b: [.12, .22], d: [2.0, 1.7], roll: .4, tolak: .8 },
  jerung: { p: [90, -8, 900], h: S + .5, v: 9, a: [2.6, 1.6], b: [.1, .2], d: [2.1, 1.8], roll: .3 },
  nusantara: { p: [500, 330, 300], h: S - .35, v: 60, a: [2.55, 2.1], b: [.12, .2], d: [2.0, 1.8], roll: .03, tolak: 1.4 },
  rajawali: { p: [250, 66, 1170], h: -TG, v: 14, a: [-2.35, -1.8], b: [.06, .14], d: [2.0, 1.8], roll: .1 },
  layang: { p: [160, 3.6, 1080], h: TG, v: 13, a: [2.5, 1.5], b: [.08, .2], d: [2.3, 1.9], roll: .5 },
  purnama: { p: [20, 12, 330], h: S, v: 7, a: [2.7, 1.9], b: [.05, .16], d: [2.1, 1.8], roll: .16 },
  enggang: { p: [70, 34, 980], h: S, v: 16, a: [2.6, 1.95], b: [.1, .2], d: [2.0, 1.8], roll: .08 },
  pipit: { p: [110, 2.6, 800], h: S, v: 9, a: [-2.5, -1.7], b: [.08, .18], d: [2.3, 1.9], roll: .22 },
  kelip: { p: [46, 1.7, 700], h: S, v: 3, a: [2.6, 1.7], b: [.06, .18], d: [2.3, 1.9], roll: .2 },
};
const URUT = Object.keys(SLAID).concat(SENARAI.filter(k => !SLAID[k])); // drone baharu tanpa slaid sendiri tetap ditayangkan
const eul = new T.Euler(0, 0, 0, 'YXZ'), v1 = new T.Vector3(), v2 = new T.Vector3();
export class Tayang {
  // o: { muat(k) → Drone, scene, warna(k), aras(x,z,y), r, kanvas, mula: model semasa }
  constructor(o) { this.o = o; const i = URUT.indexOf(o.mula); this.L = [...URUT.slice(i), ...URUT.slice(0, i)]; this.i = -1; this.t = 0; this.p = new T.Vector3(); this.q = new T.Quaternion(); this.adP = new T.Scene(); this.adP.overrideMaterial = new T.MeshBasicMaterial(); this.kamP = new T.PerspectiveCamera(); this.rtP = new T.WebGLRenderTarget(4, 4); }
  async ambil(i) { const k = this.L[(i + this.L.length) % this.L.length]; const d = await this.o.muat(k); if (this.tamatS) { d.buang(); return null; } d.lampu.removeFromParent(); d.lampu.target.removeFromParent(); /* bilangan lampu adegan tidak boleh berubah */ d.k = k; d.panas = []; d.g.traverse(m => m.isMesh && d.panas.push(m)); d.n = Math.max(2, Math.ceil(d.panas.length / 80)); return d; }
  async sedia() { try { this.lepas = await this.ambil(0); this.tukar(); } catch (e) { console.warn('tayang', e); this.gagal = true; } }
  // hantar bentuk drone seterusnya ke kad grafik sedikit demi sedikit, supaya pertukaran slaid tidak tersangkut
  panaskan(d, n) { if (!d.panas.length) return; if (d.g.parent !== this.adP) this.adP.add(d.g); const r = this.o.r, L = d.panas.splice(0, n), S_ = []; d.g.traverse(m => { if (m.isMesh) { S_.push([m, m.visible, m.frustumCulled]); m.visible = L.includes(m); m.frustumCulled = false; } }); const t = r.getRenderTarget(); r.setRenderTarget(this.rtP); r.render(this.adP, this.kamP); r.setRenderTarget(t); for (const [m, a, b] of S_) { m.visible = a; m.frustumCulled = b; } }
  tukar() { const d = this.lepas; if (!d) return false; this.lepas = null; this.i++; this.t = 0; const lama = this.d; this.d = d; this.M = MODEL[d.k]; this.s = SLAID[d.k] || SLAID.helang; if (lama) lama.buang(); this.o.scene.add(d.g); this.o.warna(d.k); this.nama && this.nama(this.M); this.gagalA = 0; return true; }
  // majukan masa; pulangkan true jika slaid baharu patut bermula sekarang
  maju(dt) { this.t += dt; if (!this.lepas && !this.sedang && this.t > .9) { this.sedang = true; this.ambil(this.i + 1).then(d => { this.lepas = d; }, () => { this.i++; /* langkau yang tidak dapat dimuat */ return new Promise(a => setTimeout(a, 4000)); }).finally(() => { this.sedang = false; }); } if (this.lepas) this.panaskan(this.lepas, this.lepas.n); return this.t >= TEMPOH && !!this.lepas && !this.lepas.panas.length; }
  letak(masa, malam) { const { s, M, d } = this, t = this.t, u = halus(t / (TEMPOH + 1.2)) * .5 + min(1, t / (TEMPOH + 1.2)) * .5, w = sin(t * .55 + .4), rl = s.roll * w, yw = s.h - s.roll * .35 * (cos(t * .55 + .4) - cos(.4)); this.yaw = yw;
    v1.set(-sin(s.h), 0, -cos(s.h)); this.p.set(...s.p).addScaledVector(v1, s.v * t); this.p.x += cos(s.h) * w * M.saiz * .35; this.p.z -= sin(s.h) * w * M.saiz * .35; this.p.y += (sin(t * .8) * .10 + t * .02) * M.saiz; if (s.p[1] > 0) this.p.y = max(this.p.y, this.o.aras(this.p.x, this.p.z, this.p.y) + M.tapak * 1.6 + .4 * M.saiz);
    eul.set((M.sayap ? .04 : -.13) * min(1, s.v / 12) * (s.p[1] < 0 ? .3 : 1), yw, rl); this.q.setFromEuler(eul); d.g.position.copy(this.p); d.g.quaternion.copy(this.q); d.gerak(0, { laju: .78, gy: sin(t * .4) * .25, gp: -.12, gr: -rl, lampu: malam > .4, malam, masa, tolak: s.tolak || .5, kaki: 0 }); this.u = u; }
  kamera(c) { const { s, M, u, p } = this, L = (a, b) => a + (b - a) * u, a = this.s.h + L(...s.a), b = L(...s.b), k = c.aspect < 1.2 ? 1.25 : 1, d = L(...s.d) * .76 * M.saiz * k; c.position.set(p.x + sin(a) * cos(b) * d, p.y + sin(b) * d, p.z + cos(a) * cos(b) * d); if (s.p[1] > 0) { const g = this.o.aras(c.position.x, c.position.z, c.position.y) + .12 * min(4, M.saiz) + .05; if (c.position.y < g) c.position.y = g; } else c.position.y = min(c.position.y, -.6);
    const nr = min(d * .12, M.saiz < .3 ? .02 : 2); c.fov = 42; c.near = nr; c.lookAt(v2.copy(p)); const h = Math.atan(Math.tan(c.fov * Math.PI / 360) * c.aspect); const tg = this.o.tengah && this.o.tengah(); if (!tg) c.rotateY(-Math.atan(Math.tan(h) * .33)); c.rotateX(-(tg ? this.o.pendek() ? .15 : .105 : this.o.pendek() ? .125 : .06)); /* drone di atas tajuk */ c.updateProjectionMatrix(); }
  tamat() { this.tamatS = true; for (const d of [this.d, this.lepas]) if (d) d.buang(); this.d = this.lepas = null; this.rtP.dispose(); this.adP.overrideMaterial.dispose(); }
}
