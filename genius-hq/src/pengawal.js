// Pengawal polis: bergilir jaga pos di rumah pengawal istana dan meronda seluruh kompleks, tabik hormat bila bos atau isteri lalu.
// Pengawal bukan agent OpenBot: mereka tiada dalam W.agents, jadi mereka tidak pernah menghantar atau menerima mesej.
import { aset } from './aset.js';
import * as T from 'three';
import { Agent } from './hidup.js';
import { Watak } from './rangka.js';
import { NOD, cariNod } from './laluan.js';
const PI = Math.PI, V = () => new T.Vector3(), r = (a, b) => a + Math.random() * (b - a);
// ---- polis. Pos: [titik berdiri, arah pandang, laluan rondaan (nama titik dalam laluan.js)]
const LILIT_MASJID = ['g2', 's2', 's4', 'sk0', 'sk2', 'bs4', 'bs0', 'bs5', 'bg1', 'bt5', 'bt0', 'bt4', 'tk2', 'tk0', 't4', 't2', 'g2'];
const POS = [
  ['f1', -PI / 2, ['p4', 'p1', 'a4', 'a5', 'k5', 'k4', 'k3', 'n0', 'k1', 'b5', 'b3', 'b1', 'p3', 'p4']],
  ['f2', -PI / 2, ['p4', 'p3', 'b1', 'b3', 'b5', 'i2', 'r0', 'r2', 'r5', 'q1', 'j2', 'j1', 'a3', 'a4', 'p1', 'p4']],
  ['n1', PI, ['n0', 'k3', 'k4', 'k5', 'a5', 'mg', 'a1', 'u4', 'a1', 'a5', 'k5', 'k3', 'n0']],
  ['s0', PI / 2, ['r5', 'q1', 'j2', 'asramal1', 'asramap1', 'asramal1', 'j2', 'q1', 'r5']],
  ['h2', PI, ['h1', 'u3', 'u4', 'a1', 'mg', ...LILIT_MASJID, 'mg', 'a1', 'u4', 'u3', 'h1']],
  ['gp', PI, ['vg3', 'vg4', 'h1', 'u3', 'w3', 'w1', 'w3', 'u4', 'a1', 'a2', 'm1', 's3', 's1', 'g1', 'mg', 'a1', 'u4', 'u3', 'h1', 'vg4', 'vg3']],
];
export class Pengawal extends Agent {
  constructor(i, badan, W) { super({ id: 'polis-' + (i + 1), nama: 'Pengawal ' + (i + 1), tugas: 'Pengawal polis', warna: '#2d5fc4' }, badan, W); this.lelaki = true; this.polis = 1; [this.pos0, this.yaw0, this.rute] = POS[i]; const n = NOD[this.pos0]; this.pos.set(n[0], 0, n[1]); badan.akar.rotation.y = this.yaw0; this.i = i; this.nampak = true; this.hormatT = 0; this.perjalanan = 'ronda'; }
  maju(dt) {
    if (!this.gen) this.gen = this.tugasan(); if (this.gen.next(dt).done) this.gen = null; this.hormatT -= dt; const b = this.badan; b.akar.visible = this.nampak; if (!this.nampak) return; b.kibar.value += ((this.berjalan ? .009 : .004) - b.kibar.value) * Math.min(1, dt * 3); b.maju(dt);
  }
  *tugasan() { // sebahagian mula di pos, sebahagian terus meronda, supaya sentiasa ada yang berjalan
    if (this.i % 2 === 0) yield* this.jaga(r(25, 50)); while (true) { yield* this.ronda(); yield* this.jaga(r(35, 70)); }
  }
  *jaga(s) {
    const b = this.badan, y0 = this.yaw0; this.buat = 'Jaga pos pengawal'; yield* this.pusing(y0); let t = 0;
    while (t < s) { const q = this.pos, a = y0 + r(-1, 1), P = V().set(q.x + Math.sin(a) * 8, 1.5, q.z + Math.cos(a) * 8), l = r(3, 6); b.pandang = P; let h = 0; while (h < l) { const d = yield; h += d; t += d; const o = this.bos(); if (o) { yield* this.hormat(o); break; } } } b.pandang = null;
  }
  bos() { if (this.hormatT > 0) return null; return this.w.agents.find(a => (a.rumah === 'bos' || a.rumah === 'isteri') && !a.jauh && Math.hypot(a.pos.x - this.pos.x, a.pos.z - this.pos.z) < 5.5 && Math.abs(a.pos.y - this.pos.y) < 1); }
  *hormat(o) { // tabik kepada bos dan isteri
    this.hormatT = 45; const b = this.badan, q = o.pos; yield* this.pusing(Math.atan2(q.x - this.pos.x, q.z - this.pos.z)); b.pandang = v => o.badan.kepala(v); const buat = this.buat; this.buat = 'Beri tabik hormat'; b.genggam.right = .04; yield* this.tunggu(2.4, () => this.tabik()); b.lepas(); b.genggam.right = .22; b.pandang = null; yield* this.tunggu(.6); this.buat = buat;
  }
  tabik() { const b = this.badan; b.capai('right', b.titik(-.185, 1.385, .1), b.arah(.72, .66, .1), b.arah(.35, -.45, .82), b.arah(-1, .1, .15)); }
  *ronda() {
    const L = this.rute, b = this.badan; let n = this.pos0; this.buat = 'Meronda'; for (const k of [...L, this.pos0]) { yield* this.jalur(cariNod(n, k)); n = k; const o = this.bos(); if (o) yield* this.hormat(o); else if (k !== this.pos0 && Math.random() < .3) { const y = b.akar.rotation.y, s = Math.random() < .5 ? 1 : -1; for (const a of [s * .9, -s * .8]) { const v = y + a; b.pandang = V().set(this.pos.x + Math.sin(v) * 9, this.pos.y + 1.5, this.pos.z + Math.cos(v) * 9); yield* this.tunggu(r(1.1, 1.8)); } b.pandang = null; } }
  }
}
export async function binaPengawal(W, sc, bil = POS.length) {
  const L = W.pengawal = [], fr = new T.Frustum(), m = new T.Matrix4(), bo = new T.Sphere(V(), 2.8);
  for (const [j, i] of [0, 5, 3, 1, 4, 2].slice(0, bil).entries()) { const b = await Watak.cipta(aset(`${i % 2 ? 'polis2' : 'polis'}.vrm`), {}); b.akar.userData.sama = j > 1; await W.siapkan(b.akar); sc.add(b.akar); b.genggam.left = b.genggam.right = .22; const a = new Pengawal(i, b, W); a.maju(.02); b.vrm.springBoneManager?.reset(); for (let k = 0; k < 20; k++) b.maju(1 / 30); L.push(a); }
  W.majuPengawal = (dt, cam, had) => { fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const a of L) { bo.center.copy(a.pos); bo.center.y += 1; const n = a.pos.distanceToSquared(cam.position) < had * had && fr.intersectsSphere(bo); a.nampak = n; try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; } } };
}
