// Dua juruteknik menara drone: berjalan dari menara ke menara, naik dengan lif atau panjat tangga, periksa drone, kabel dan satelit, kemudian turun.
// Bukan agent OpenBot: tiada dalam W.agents, tidak menghantar atau menerima mesej.
import * as T from 'three';
import { aset } from './aset.js';
import { Agent } from './hidup.js';
import { Watak } from './rangka.js';
import { SIKAP } from './solat.js';
import { MENARA, BIL_MENARA, YT, YL, LIF, CX, DX, ANAK, xTangga } from './menara.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), r = (a, b) => a + Math.random() * (b - a), hl = t => t * t * (3 - 2 * t), JB = .4, XJ = 115.05;
export class Juruteknik extends Agent {
  constructor(i, badan, W, MN) { super({ id: 'teknisyen-' + (i + 1), nama: 'Juruteknik ' + (i + 1), tugas: 'Juruteknik menara drone', warna: '#ff7a1c' }, badan, W); this.lelaki = true; this.i = i; this.MN = MN; this.TN = MN.TN; this.nampak = true; this.perjalanan = 'menara'; this.di = i ? 6 : 2; this.arahM = i ? -1 : 1; this.kali = i;
    const G = new T.BoxGeometry(.25, .17, .012), m = this.tablet = new T.Group(); m.add(new T.Mesh(G, new T.MeshStandardMaterial({ color: '#22262f', roughness: .4 }))); const s = new T.Mesh(new T.PlaneGeometry(.225, .145), new T.MeshBasicMaterial({ color: '#8fd0ff' })); s.position.z = .0071; m.add(s); m.visible = false; }
  maju(dt) { if (!this.gen) this.gen = this.tugasan(); if (this.gen.next(dt).done) this.gen = null; const b = this.badan; b.akar.visible = this.nampak; if (!this.nampak) { this.tablet.visible = false; return; } b.kibar.value += ((this.berjalan ? .009 : .004) - b.kibar.value) * Math.min(1, dt * 3); b.maju(dt); }
  // titik dalam ruang menara (x, z dari pusat; y dari tanah) kepada dunia, untuk jalur
  t(x, z, y = YL, l = .06) { const m = MENARA[this.di]; return { x: m.x + x, y: this.TN + y, z: m.z + z, l }; }
  *tugasan() {
    const atas = this.i === 0; this.pos.set(MENARA[this.di].x + (atas ? -.85 : -3.5), this.TN + (atas ? YT : YL), MENARA[this.di].z); let mula = atas;
    while (true) {
      const lif = this.kali++ % 2 === 0; if (!mula) { yield* this.kabinet(); if (lif) yield* this.naikLif(1); else yield* this.panjat(1); } mula = false;
      yield* this.periksaAtas(); if (lif) yield* this.panjat(-1); else yield* this.naikLif(-1);
      this.buat = 'Ke menara seterusnya'; const lain = this.w.juruteknik.find(o => o !== this); yield* this.jalur([this.t(-3.9, 0), this.t(-4.45, 0, .16), this.t(-5.1, 0, .07), { x: XJ, y: 0, z: MENARA[this.di].z, l: .3 }]);
      let n = this.di; do { if (n + this.arahM < 0 || n + this.arahM >= BIL_MENARA) this.arahM *= -1; n += this.arahM; } while (lain && lain.di === n); this.di = n;
      yield* this.jalur([{ x: XJ, y: 0, z: MENARA[n].z, l: .3 }, this.t(-5.1, 0, .07), this.t(-4.45, 0, .16), this.t(-3.9, 0)]);
    }
  }
  // ---- gerak tangan
  pegangTablet(d) { const b = this.badan, m = this.tablet; if (this.nampak) m.visible = true; m.position.copy(b.titik(0, 1.12, .33)); m.quaternion.copy(b.akar.quaternion).multiply(_q.setFromEuler(_e.set(-.95, PI, 0))); b.capai('left', b.titik(.135, 1.09, .26), b.arah(-.25, .35, .9), b.arah(-.9, .3, .1)); const k = .5 + .5 * Math.sin(d * 3.1); b.capai('right', b.titik(-.05 - .05 * Math.sin(d * 1.3), 1.17 + .015 * k, .26), b.arah(.25, -.2, .95), b.arah(0, -1, -.1)); b.genggam.left = .3; b.genggam.right = .35; }
  simpan() { const b = this.badan; this.tablet.visible = false; b.lepas(); b.genggam.left = b.genggam.right = .22; b.pandang = null; }
  *catat(s) { const b = this.badan; b.pandang = v => b.titik(0, .95, .55, v); yield* this.tunggu(s, (d, k) => this.pegangTablet(k)); this.simpan(); yield* this.tunggu(.4); }
  *kabinet() { // semak kabinet kawalan di tapak
    const b = this.badan; this.buat = 'Semak kabinet kawalan'; yield* this.jalur([this.t(-3.1, -2.45), this.t(-2.4, -3.15), this.t(-.66, -2.95)]); yield* this.pusing(PI / 2); b.pandang = b.titik(0, 1.3, .7); yield* this.tunggu(2.4, (d, k) => b.capai('right', b.titik(-.17, 1.12 + .08 * Math.sin(k * 2), .52), b.arah(.1, .2, 1), b.arah(.6, -.6, 0))); b.lepas(); yield* this.catat(r(3, 5)); yield* this.jalur([this.t(-2.4, -3.15), this.t(-3.1, -2.45), this.t(-3.3, 0)]);
  }
  // ---- lif
  *pintu(l, k, ke) { while (Math.abs(l[k] - ke) > .001) { const d = yield; l[k] += T.MathUtils.clamp(ke - l[k], -d * .9, d * .9); l.kot = 1; } }
  *gerakLif(l, ke, ikut) { const a = l.y, D = Math.abs(ke - a); if (D < .001) return; const vm = 2.2, T0 = Math.max(.5, D / vm + 1.6); let q = 0; while (q < 1) { q = Math.min(1, q + (yield) / T0); const e = q < .1 ? q * q / .18 : q > .9 ? 1 - (1 - q) ** 2 / .18 : .1 * .1 / .18 + (q - .1) * (1 - .02 / .18) / .8; l.y = a + (ke - a) * e; l.kot = 1; if (ikut) this.pos.y = this.TN + l.y; } l.y = ke; l.kot = 1; if (ikut) this.pos.y = this.TN + ke; }
  *naikLif(arah) {
    const l = this.MN.lif[this.di], b = this.badan, dr = arah > 0 ? YL : YT, ke = arah > 0 ? YT : YL, kd = arah > 0 ? 'b' : 'a', kk = arah > 0 ? 'a' : 'b'; this.buat = 'Tunggu lif'; yield* this.jalur(arah > 0 ? [this.t(-3.1, 2.45), this.t(-2.4, 3.2), this.t(-1.35, LIF.z)] : [this.t(-1.4, LIF.z, YT)]); yield* this.pusing(PI / 2);
    b.pandang = b.titik(.6, 1.15, .6); yield* this.tunggu(.9, () => b.capai('left', b.titik(.5, 1.12, .44), b.arah(.3, .2, 1), b.arah(-.4, -.8, 0))); b.lepas(); b.pandang = null; yield* this.gerakLif(l, dr); yield* this.pintu(l, kd, 1);
    this.buat = arah > 0 ? 'Naik lif ke atas menara' : 'Turun lif'; yield* this.jalur([this.t(-.75, LIF.z, dr, .03), this.t(.12, LIF.z, dr, .03)]); yield* this.pusing(-PI / 2); b.pandang = b.titik(-.45, 1.15, .6); yield* this.tunggu(.9, () => b.capai('right', b.titik(-.4, 1.12, .42), b.arah(-.35, .1, 1), b.arah(.5, -.8, 0))); b.lepas(); b.pandang = null; yield* this.pintu(l, kd, 0);
    b.pandang = b.titik(0, 1.35, 12); yield* this.gerakLif(l, ke, 1); b.pandang = null; yield* this.pintu(l, kk, 1); yield* this.jalur([this.t(-.75, LIF.z, ke, .03), this.t(-1.5, LIF.z, ke)]); const tutup = this.pintu(l, kk, 0); (this.w.tugasLif ??= []).push(tutup);
    if (arah < 0) yield* this.jalur([this.t(-2.4, 3.2), this.t(-3.1, 2.45), this.t(-3.5, .6)]);
  }
  // ---- tangga: badan bergerak naik, tangan dan kaki bertentangan bertukar anak tangga dua-dua
  letakPanjat(h) {
    const b = this.badan, m = MENARA[this.di], TN = this.TN, x = y => m.x + xTangga(Math.min(y, YT)), U = ANAK * 2; this.pos.set(x(h + .9) - JB, TN + h, m.z); this.h = h;
    const anggota = (c, atas) => { const u = (h + atas - c) / U, k = Math.floor(u), f = u - k, s = f > .68 ? hl((f - .68) / .32) : 0; return [c + U * k + U * s, Math.sin(PI * s)]; };
    const K = b.kakiTuju ??= { left: V(), right: V() }; for (const [n, q, c] of [['left', 1, 0], ['right', -1, ANAK]]) { let [y, a] = anggota(c, .45); y = T.MathUtils.clamp(y, YL, YT); K[n].set(x(y) - .115 - a * .13, TN + y + .02 + b.kakiY, m.z - q * .105); }
    for (const [n, q, c] of [['left', 1, ANAK], ['right', -1, 0]]) { const [y0, a] = anggota(c, 1.65), rel = T.MathUtils.clamp((y0 - YT) / .3, 0, 1), y = Math.min(y0, YT + 1.02), z = .13 + (.36 - .13) * rel; b.capai(n, V(x(y) - .055 - a * .09, TN + y - .055 + a * .03, m.z - q * z), b.arah(-q * .1, .82 - rel * .3, .55), b.arah(-q * rel * .9, -.25, 1 - rel * .6), b.arah(q * .75, -1, -.25)); b.genggam[n] = a > .25 ? .3 : .86; }
  }
  *panjat(arah) {
    const b = this.badan, m = MENARA[this.di], xa = xTangga(YL + .9) - JB, xb = xTangga(YT) - JB, P = { y: .83, z: .02, p: .13, s: .02, c: 0, n: -.12, h: -.16, ay: b.kakiY, az: 0, ax: .1, t: 0, ly: .1, lz: .8, lx: .85 }; this.buat = arah > 0 ? 'Panjat tangga menara' : 'Turun tangga menara'; let h;
    if (arah > 0) { yield* this.jalur([this.t(-3.5, 0), this.t(xa + .02, 0)]); yield* this.pusing(PI / 2); h = YL; } else { yield* this.jalur([this.t(-.85, 0, YT)]); yield* this.pusing(PI / 2); this.berjalan = true; b.main('jalan', { kadar: -.55, pudar: .25 }); let q = 0; while (q < 1) { q = Math.min(1, q + (yield) / 1.7); this.pos.x = m.x - .85 + (xb + .85) * q; for (const [n, s] of [['left', 1], ['right', -1]]) if (q > .45) b.capai(n, V(m.x + xTangga(YT) - .03, this.TN + YT + 1.02, m.z - s * .36), b.arah(0, .4, .9), b.arah(-s, -.2, .2)); } this.berjalan = false; b.main('dengar', { pudar: .3 }); h = YT; }
    b.sikap(P, .55); let t = 0, laju = 0, rehat = 0; const hj = arah > 0 ? YT : YL;
    while (t < .7) { t += yield; this.letakPanjat(h); }
    while (Math.abs(hj - h) > .004) { const d = yield, sisa = Math.abs(hj - h), penat = arah > 0 && !rehat && h > 16 && h < 17; if (penat) { rehat = 1; laju = 0; b.pandang = V(this.pos.x - 6, this.pos.y + 1, this.pos.z + 9); let q = 0; while (q < 3) { q += yield; this.letakPanjat(h); } b.pandang = null; } laju += (Math.min(arah > 0 ? .5 : .58, .08 + sisa * .9) - laju) * Math.min(1, d * 3); h += Math.sign(hj - h) * Math.min(sisa, laju * d * (.8 + .4 * Math.sin(h / ANAK * PI) ** 2)); this.letakPanjat(h); }
    b.kakiTuju = null; this.pos.y = this.TN + hj; b.gk = 0;
    if (arah > 0) { this.berjalan = true; b.main('jalan', { kadar: .7, pudar: .3 }); const x0 = this.pos.x; let q = 0; while (q < 1) { q = Math.min(1, q + (yield) / 1.25); this.pos.x = x0 + (m.x - .85 - x0) * q; if (q > .4) b.lepas(); } this.berjalan = false; b.main('dengar', { pudar: .3 }); } else { b.lepas(); yield* this.tunggu(.6); yield* this.pusing(-PI / 2); }
    b.genggam.left = b.genggam.right = .22; yield* this.tunggu(.3);
  }
  // ---- di pelantar: drone, kabel dan satelit
  *periksaAtas() {
    const b = this.badan, J = this.MN.di(this.di), m = MENARA[this.di], Y = YT, lihat = V(m.x + DX, this.TN + Y + .9, m.z); this.buat = J ? 'Periksa drone ' + J.nama : 'Periksa petak drone';
    const hadapDrone = () => Math.atan2(lihat.x - this.pos.x, lihat.z - this.pos.z), dariLif = this.pos.z > m.z + 1.5;
    yield* this.jalur(dariLif ? [this.t(-1.6, 2.4, Y), this.t(-1.05, .9, Y)] : [this.t(-1.05, -.9, Y)]); yield* this.pusing(hadapDrone()); b.pandang = lihat; b.sikap({ ...SIKAP.tegak(b), y: .845, p: .22, s: .08, n: .05 }, .7); yield* this.tunggu(3.4, (d, k) => b.capai('right', b.titik(-.2 + .16 * Math.sin(k * 1.5), 1.02, .46), b.arah(0, -.05, 1), b.arah(.1, -1, 0))); b.lepas(); b.sikap(SIKAP.tegak(b), .6); yield* this.tunggu(.6); yield* b.tamatSikap(this); yield* this.catat(r(3, 5));
    yield* this.jalur([this.t(-1.35, -2.3, Y), this.t(-.4, -3, Y), this.t(1.3, -3, Y)]); yield* this.pusing(0); b.pandang = lihat; yield* this.tunggu(1.2); yield* this.catat(r(2.5, 4));
    this.buat = 'Periksa kabel dan talian'; yield* this.jalur([this.t(3, -3, Y), this.t(3.75, -1.5, Y), this.t(3.45, -.62, Y)]); yield* this.pusing(0); b.sikap(SIKAP.lutut(b), 1.2); b.pandang = V(m.x + 3.45, this.TN + Y + .1, m.z - .1); yield* this.tunggu(r(4.5, 6), (d, k) => { if (k > 1) for (const [n, s] of [['left', 1], ['right', -1]]) b.capai(n, b.titik(s * (.13 + .05 * Math.sin(k * 1.4 + s)), .16, .46), b.arah(-s * .2, -.5, .85), b.arah(0, -1, -.3)); }); b.lepas(); b.sikap(SIKAP.tegak(b), 1); yield* this.tunggu(1); yield* b.tamatSikap(this);
    this.buat = 'Periksa satelit'; b.pandang = V(m.x + CX - 1, this.TN + Y + 2.6, m.z); yield* this.pusing(.55); yield* this.tunggu(3.6, (d, k) => b.capai('right', b.titik(-.1 + .08 * Math.sin(k * 1.7), 1.78, .3), b.arah(.05, .9, .4), b.arah(.1, -.2, 1))); b.lepas(); yield* this.tunggu(.5); yield* this.catat(r(3, 4.5));
    if (this.kali % 2 === 0) yield* this.jalur([this.t(3.75, -1.5, Y), this.t(5.15, -.55, Y), this.t(5.15, .55, Y), this.t(3.9, 2.4, Y), this.t(2.2, 3.1, Y), this.t(1.6, 4.72, Y), this.t(-1.1, 4.72, Y), this.t(-1.75, 3.9, Y)]);
    else yield* this.jalur([this.t(3.75, -1.5, Y), this.t(3, -3, Y), this.t(-.4, -3, Y), this.t(-1.35, -2.3, Y), this.t(-1.02, -.75, Y)]);
  }
}
const _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ');
export async function binaJuruteknik(W, sc) {
  const MN = W.pj.bandar.istana.luar.menara, L = W.juruteknik = [], fr = new T.Frustum(), m = new T.Matrix4(), bo = new T.Sphere(V(), 2.4);
  for (const i of [0, 1]) { const b = await Watak.cipta(aset(i ? 'teknisyen2.vrm' : 'teknisyen.vrm'), {}); await W.siapkan(b.akar); sc.add(b.akar); b.genggam.left = b.genggam.right = .22; const a = new Juruteknik(i, b, W, MN); sc.add(a.tablet); a.maju(.02); b.vrm.springBoneManager?.reset(); for (let k = 0; k < 20; k++) b.maju(1 / 30); L.push(a); }
  W.majuJuruteknik = (dt, cam, had) => { fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); W.tugasLif = (W.tugasLif || []).filter(g => !g.next(dt).done); for (const a of L) { bo.center.copy(a.pos); bo.center.y += 1; a.nampak = a.pos.distanceToSquared(cam.position) < had * had && fr.intersectsSphere(bo); try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; a.badan.gayaMati(); a.simpan(); } } };
}
