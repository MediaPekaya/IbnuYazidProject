// Badan watak: model VRM + rakaman gerakan manusia (mocap) + tangan IK + muka + kain.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion();
const TINGGI_PINGGANG = 0.86; // semua watak diskala supaya kerusi & meja muat
export const KLIP = {};
const fail = {};
const muat = new GLTFLoader(); muat.register(p => new VRMLoaderPlugin(p));

function nyahkod(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); }
export async function muatGerak(url) {
  const j = await (await fetch(url)).json();
  for (const k in j) {
    const c = j[k], q = {};
    for (const b in c.q) q[b] = Float32Array.from(nyahkod(c.q[b]), x => x / 32767);
    KLIP[k] = { n: c.n, ulang: !!c.loop, v: c.v, q, p: Float32Array.from(nyahkod(c.p), x => x / 8000), lama: c.n / 30 };
  }
  buatKlipBaring();
}
// Pose tidur dibina sendiri: telentang (lena1) dan mengiring (lena2)
function buatKlipBaring() {
  const e = (x, y, z) => { const q = Q().setFromEuler(new T.Euler(x, y, z)); return [q.x, q.y, q.z, q.w]; };
  const asas = (kiri, atas, depan) => { const q = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(kiri, atas, depan)); return [q.x, q.y, q.z, q.w]; };
  const h = TINGGI_PINGGANG;
  const L1 = {
    hips: asas(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)), spine: e(.03, 0, 0), chest: e(.04, 0, 0), neck: e(.12, 0, 0), head: e(.1, -.85, 0),
    leftUpperArm: e(.1, 0, -1.2), leftLowerArm: e(0, -.35, 0), rightUpperArm: e(.1, 0, 1.2), rightLowerArm: e(0, .3, 0),
    leftUpperLeg: e(-.05, 0, .06), leftLowerLeg: e(.1, 0, 0), rightUpperLeg: e(-.28, 0, -.1), rightLowerLeg: e(.55, 0, 0), leftFoot: e(.5, 0, 0), rightFoot: e(.4, 0, 0),
  };
  const L2 = {
    hips: asas(V(0, 1, 0), V(-1, 0, 0), V(0, 0, 1)), spine: e(.12, 0, 0), chest: e(.12, 0, 0), neck: e(.12, 0, .1), head: e(.1, 0, .12),
    leftUpperArm: e(.1, -1.0, -.75), leftLowerArm: e(0, -1.5, 0), rightUpperArm: e(0, 1.35, .35), rightLowerArm: e(0, 2.1, 0),
    leftUpperLeg: e(-1.05, 0, 0), leftLowerLeg: e(1.35, 0, 0), rightUpperLeg: e(-.6, 0, 0), rightLowerLeg: e(.95, 0, 0), leftFoot: e(.3, 0, 0), rightFoot: e(.3, 0, 0),
  };
  const jadi = (L, p) => { const q = {}; for (const b in KLIP.dudukdiam.q) q[b] = Float32Array.from(L[b] || [0, 0, 0, 1]); return { n: 1, ulang: true, v: 0, q, p: Float32Array.from(p.map(x => x / h)), lama: 1 }; };
  KLIP.lena1 = jadi(L1, [.1, .46, -.36]); KLIP.lena2 = jadi(L2, [.1, .5, -.42]);
}

const JARI = ['Index', 'Middle', 'Ring', 'Little'], RUAS = ['Proximal', 'Intermediate', 'Distal'];
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _q = Q(), _q2 = Q(), _q3 = Q(), _m = new T.Matrix4();
const kedut = { value: 0 };
export const detikKain = d => { kedut.value += d; };

function hiasKain(m, kibar, stokin, warna, pinggang) {
  if (!m.isMToonMaterial) return;
  const n = m.name;
  if (/Tops|Onepiece|Bottoms/.test(n)) {
    m.uniforms.uT = kedut; m.uniforms.uKibar = kibar;
    m.vertexShader = m.vertexShader.replace('void main() {', 'uniform float uT; uniform float uKibar;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float g1 = sin(position.y*19.0 + uT*4.3 + position.x*8.0)*.5+.5; float g2 = sin(position.x*17.0 - uT*3.1 + position.z*13.0 + position.y*7.0)*.5+.5;
        float g3 = sin(position.y*41.0 - uT*7.0 + position.z*21.0)*.5+.5;
        transformed += normal * (g1*g2*.75 + g3*.25) * uKibar; }`);
  }
  if (stokin && /Body/.test(n)) {
    m.uniforms.uStokin = { value: new T.Color(stokin) }; m.uniforms.uPinggang = { value: pinggang };
    m.vertexShader = m.vertexShader.replace('void main() {', 'varying float vTinggi;\nvoid main() {\n vTinggi = position.y;');
    m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying float vTinggi; uniform vec3 uStokin; uniform float uPinggang;\nvoid main() {')
      .replace('material.shadingShift = shadingShiftFactor;', 'material.shadingShift = shadingShiftFactor;\n if (vTinggi < uPinggang) { material.diffuseColor = uStokin; material.shadeColor = uStokin * .72; }');
  }
  if (warna?.baju && /Tops|Onepiece/.test(n)) { m.color?.multiply(new T.Color(warna.baju)); m.shadeColorFactor?.multiply(new T.Color(warna.baju)); }
  if (warna?.rambut && /HAIR|Hair/.test(n)) { m.color?.multiply(new T.Color(warna.rambut)); m.shadeColorFactor?.multiply(new T.Color(warna.rambut)); }
  m.needsUpdate = true;
}

export class Watak {
  static async cipta(url, op = {}) {
    fail[url] ??= fetch(url).then(r => { if (!r.ok) throw Error('Model gagal dimuat'); return r.arrayBuffer(); });
    const g = await muat.parseAsync((await fail[url]).slice(0), '');
    return new Watak(g.userData.vrm, op);
  }
  constructor(vrm, op) {
    this.vrm = vrm; this.akar = new T.Group(); VRMUtils.rotateVRM0(vrm); this.akar.add(vrm.scene);
    const h = this.h = vrm.humanoid, hy = h.getNormalizedBoneNode('hips').position.y;
    this.skala = TINGGI_PINGGANG / hy; vrm.scene.scale.setScalar(this.skala); this.hy = hy;
    this.kibar = { value: .002 }; const siap = new Set();
    vrm.scene.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false;
      for (const m of [].concat(o.material)) if (!siap.has(m)) { siap.add(m); hiasKain(m, this.kibar, op.stokin, op.warna, hy + .14); if (m.map) m.map.anisotropy = 8; } });
    this.tulang = {}; for (const b in KLIP.jalan.q) { const n = h.getNormalizedBoneNode(b); if (n) this.tulang[b] = n; }
    this.jari = { left: [], right: [] };
    for (const s of ['left', 'right']) { for (const j of JARI) for (const r of RUAS) { const n = h.getNormalizedBoneNode(s + j + r); if (n) this.jari[s].push([n, j, r]); }
      this.jari[s].ibu = ['Metacarpal', 'Proximal', 'Distal'].map(r => h.getNormalizedBoneNode(s + 'Thumb' + r)).filter(Boolean); }
    this.pose = {}; this.dari = {}; for (const b in this.tulang) { this.pose[b] = Q(); this.dari[b] = Q(); }
    this.pp = V(0, 1, 0); this.dp = V(0, 1, 0);
    this.klip = 'dengar'; this.t = Math.random() * 5; this.kadar = 1; this.pudar = 1; this.lamaPudar = .3;
    this.ik = { left: { w: 0, tuju: 0 }, right: { w: 0, tuju: 0 } }; for (const s in this.ik) Object.assign(this.ik[s], { pos: V(), jari: V(0, 0, 1), tapak: V(0, -1, 0), siku: V() });
    this.genggam = { left: .22, right: .22 }; this._g = { left: .22, right: .22 }; this.taip = 0;
    this.pandang = null; this._yaw = 0; this._pit = 0; this.condong = 0; this._condong = 0; this.angguk = 0; this.nafas = Math.random() * 6; this.lena = 0;
    this.cakap = 0; this._mulut = 0; this.kunyah = 0; this.buka = 0; this.emosi = 'relaxed'; this.kelip = 2; this._em = {}; this.goyang = Math.random() * 99;
    this.maju(0);
  }
  get posisi() { return this.akar.position; }
  main(nama, { pudar = .32, kadar = 1, mula = 0, semula = false } = {}) {
    this.kadar = kadar; if (this.klip === nama && !semula) return;
    for (const b in this.pose) this.dari[b].copy(this.pose[b]); this.dp.copy(this.pp);
    this.klip = nama; this.t = mula; this.pudar = 0; this.lamaPudar = Math.max(.01, pudar);
  }
  get habis() { const k = KLIP[this.klip]; return !k.ulang && this.t >= k.lama - .04; }
  // tukar punca koordinat tanpa badan "melompat"
  pindah(x, z, yaw) {
    const a = this.akar, y0 = a.rotation.y, qa = Q().setFromAxisAngle(V(0, 1, 0), y0 - yaw), hh = this.hy * this.skala;
    for (const [p, q] of [[this.pp, this.pose.hips], [this.dp, this.dari.hips]]) {
      const w = V(p.x * hh, 0, p.z * hh).applyAxisAngle(V(0, 1, 0), y0); w.x += a.position.x - x; w.z += a.position.z - z; w.applyAxisAngle(V(0, 1, 0), -yaw);
      p.x = w.x / hh; p.z = w.z / hh; q.premultiply(qa);
    }
    a.position.x = x; a.position.z = z; a.rotation.y = yaw;
  }
  pinggang() { const hh = this.hy * this.skala, w = V(this.pp.x * hh, 0, this.pp.z * hh).applyAxisAngle(V(0, 1, 0), this.akar.rotation.y); return w.add(this.akar.position); }
  yawBadan() { const d = V(0, 0, 1).applyQuaternion(this.pose.hips); return this.akar.rotation.y + Math.atan2(d.x, d.z); }
  mulut(o = V()) { const k = this.tulang.head; k.updateWorldMatrix(true, false); return o.set(0, .033, -.09).applyMatrix4(k.matrixWorld); }
  kepala(o = V()) { return this.tulang.head.getWorldPosition(o); }
  // titik ruang badan (x kiri, y atas, z depan) kepada dunia
  titik(x, y, z, o = V()) { return this.akar.localToWorld(o.set(x, y, z)); }
  arah(x, y, z, o = V()) { return o.set(x, y, z).applyQuaternion(this.akar.quaternion).normalize(); }
  capai(sisi, pos, jari, tapak, siku) { const k = this.ik[sisi]; k.tuju = 1; k.pos.copy(pos); if (jari) k.jari.copy(jari); if (tapak) k.tapak.copy(tapak); k.siku.copy(siku || this.arah(sisi === 'left' ? .5 : -.5, -1, -.35, _e)); }
  lepas(sisi) { if (sisi) this.ik[sisi].tuju = 0; else this.ik.left.tuju = this.ik.right.tuju = 0; }
  pegang(obj, sisi = 'right') { const n = this.h.getRawBoneNode(sisi + 'Hand'); n.add(obj); return obj; }

  maju(dt) {
    const k = KLIP[this.klip]; this.t += dt * this.kadar; if (k.ulang) this.t %= k.lama; else this.t = Math.min(this.t, k.lama - .001);
    const f = this.t * 30, i = Math.min(k.n - 1, Math.floor(f)), j = k.ulang ? (i + 1) % k.n : Math.min(k.n - 1, i + 1), s = f - i;
    this.pudar = Math.min(1, this.pudar + dt / this.lamaPudar); const w = this.pudar * this.pudar * (3 - 2 * this.pudar);
    for (const b in this.pose) { _q.fromArray(k.q[b], i * 4); _q2.fromArray(k.q[b], j * 4); _q.slerp(_q2, s).normalize(); if (w < 1) _q.slerpQuaternions(this.dari[b], _q3.copy(_q), w); this.pose[b].copy(_q); }
    const P = k.p; this.pp.set(P[i * 3] + (P[j * 3] - P[i * 3]) * s, P[i * 3 + 1] + (P[j * 3 + 1] - P[i * 3 + 1]) * s, P[i * 3 + 2] + (P[j * 3 + 2] - P[i * 3 + 2]) * s); if (w < 1) this.pp.lerpVectors(this.dp, _a.copy(this.pp), w);
    for (const b in this.pose) { const q = this.pose[b]; this.tulang[b].quaternion.set(-q.x, q.y, -q.z, q.w); }
    this.tulang.hips.position.set(-this.pp.x * this.hy, this.pp.y * this.hy, -this.pp.z * this.hy);
    // nafas, condong badan, angguk
    this.nafas += dt * (this.lena ? 1.5 : 2.1); const nf = Math.sin(this.nafas), c = this.tulang;
    const L = Math.min(1, dt * 5); this._condong += (this.condong - this._condong) * L;
    const tambah = (b, x, y, z) => b && b.quaternion.multiply(_q.setFromEuler(new T.Euler(x, y, z)));
    tambah(c.chest, -nf * (this.lena ? .03 : .013) - this._condong * .5, 0, 0); tambah(c.spine, -this._condong * .5, 0, 0);
    if (this.lena) { tambah(c.leftShoulder, 0, 0, -nf * .02); tambah(c.rightShoulder, 0, 0, nf * .02); }
    else { this.goyang += dt; tambah(c.neck, Math.sin(this.goyang * .73) * .02, Math.sin(this.goyang * .41) * .05, 0); }
    if (this.angguk > 0) { this.angguk -= dt; tambah(c.head, -Math.max(0, Math.sin(this.angguk * 9)) * .16, 0, 0); }
    // pandang orang/objek
    let ty = 0, tp = 0;
    if (this.pandang && !this.lena) {
      c.head.updateWorldMatrix(true, false); c.head.getWorldPosition(_a); c.upperChest?.updateWorldMatrix(true, false);
      (typeof this.pandang === 'function' ? this.pandang(_b) : _b.copy(this.pandang)); _b.sub(_a);
      (c.upperChest || c.chest).getWorldQuaternion(_q).invert(); _b.applyQuaternion(_q); ty = Math.atan2(-_b.x, -_b.z); tp = Math.atan2(_b.y, Math.hypot(_b.x, _b.z));
      if (Math.abs(ty) > 1.9) ty = tp = 0; ty = T.MathUtils.clamp(ty, -1.05, 1.05); tp = T.MathUtils.clamp(tp, -.55, .45);
    }
    const lk = Math.min(1, dt * 4.5); this._yaw += (ty - this._yaw) * lk; this._pit += (tp - this._pit) * lk;
    if (Math.abs(this._yaw) + Math.abs(this._pit) > .002) { tambah(c.neck, this._pit * .4, this._yaw * .45, 0); tambah(c.head, this._pit * .5, this._yaw * .5, 0); }
    // tangan
    for (const sisi of ['left', 'right']) { const K = this.ik[sisi]; K.w += (K.tuju - K.w) * Math.min(1, dt * 6.5); if (K.w > .004) this._ik(sisi, K); }
    this._jari(dt); this._muka(dt);
    this.vrm.update(dt);
  }
  _putar(n, dari, ke, w) { n.getWorldQuaternion(_q); _q2.setFromUnitVectors(dari.normalize(), ke.normalize()).multiply(_q); n.parent.getWorldQuaternion(_q3).invert(); n.quaternion.slerp(_q3.multiply(_q2), w); n.updateWorldMatrix(false, true); }
  _ik(sisi, K) {
    const U = this.tulang[sisi + 'UpperArm'], L = this.tulang[sisi + 'LowerArm'], H = this.tulang[sisi + 'Hand']; U.updateWorldMatrix(true, true);
    const S = U.getWorldPosition(V()), E = L.getWorldPosition(V()), W = H.getWorldPosition(V()), a = S.distanceTo(E), b = E.distanceTo(W);
    const d0 = _a.copy(K.pos).sub(S), d = T.MathUtils.clamp(d0.length(), .06, a + b - .004), n = d0.normalize().clone();
    const p = K.siku.clone().addScaledVector(n, -K.siku.dot(n)).normalize(), cs = T.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    const E2 = S.clone().addScaledVector(n, a * cs).addScaledVector(p, a * Math.sqrt(1 - cs * cs)), T2 = S.clone().addScaledVector(n, d);
    this._putar(U, E.clone().sub(S), E2.sub(S), K.w); L.getWorldPosition(E); H.getWorldPosition(W); this._putar(L, W.sub(E), T2.sub(E), K.w);
    // hala tapak tangan
    const f = K.jari.clone().normalize(), t = K.tapak.clone().addScaledVector(f, -K.tapak.dot(f)).normalize(); _m.makeBasis(f, t, _c.crossVectors(f, t)); const qw = Q().setFromRotationMatrix(_m);
    const lf = _d.set(sisi === 'left' ? -1 : 1, 0, 0), lt = _e.set(0, -1, 0); _m.makeBasis(lf, lt, _c.crossVectors(lf, lt)); qw.multiply(Q().setFromRotationMatrix(_m).invert());
    L.getWorldQuaternion(_q).invert(); H.quaternion.slerp(_q.multiply(qw), K.w); H.updateWorldMatrix(false, true);
  }
  _jari(dt) {
    for (const s of ['left', 'right']) {
      this._g[s] += (this.genggam[s] - this._g[s]) * Math.min(1, dt * 8); const g = this._g[s], tn = s === 'left' ? 1 : -1; let i = 0;
      for (const [n, j, r] of this.jari[s]) { let c = g * (r === 'Distal' ? .8 : 1.15); if (this.taip) c = .35 + (r === 'Proximal' ? Math.max(0, Math.sin(kedut.value * (9 + (i % 4) * 1.7) + i * 2.1 + (s === 'left' ? 0 : 1.3))) * .38 : .1); n.rotation.set(0, 0, tn * (c + (j === 'Little' ? .06 : 0))); i++; }
      this.jari[s].ibu.forEach((n, q) => n.rotation.set(0, -tn * g * (q ? .55 : .35), 0));
    }
  }
  _muka(dt) {
    const e = this.vrm.expressionManager; if (!e) return; this.kelip -= dt; let kl = 0;
    if (this.lena) kl = 1; else if (this.kelip < 0) { kl = Math.sin(Math.min(1, -this.kelip / .16) * Math.PI); if (this.kelip < -.16) this.kelip = 1.6 + Math.random() * 3.6; }
    let m = this.buka; if (this.cakap) m = Math.max(m, Math.abs(Math.sin(kedut.value * 11.3) * Math.sin(kedut.value * 6.1 + 1)) * .85); if (this.kunyah) m = Math.max(m, (Math.sin(kedut.value * 9) * .5 + .5) * .22);
    if (this.lena) m = Math.max(0, Math.sin(this.nafas)) * .12;
    this._mulut += (m - this._mulut) * Math.min(1, dt * 18); const oo = this.cakap ? Math.max(0, Math.sin(kedut.value * 4.7)) : 0;
    e.setValue('aa', this._mulut * (1 - oo * .6)); e.setValue('ou', this._mulut * oo * .7);
    for (const x of ['happy', 'relaxed', 'sad', 'angry']) { const v = this._em[x] = (this._em[x] || 0) + ((this.emosi === x ? (x === 'happy' ? 1 : .55) : 0) - (this._em[x] || 0)) * Math.min(1, dt * 5); e.setValue(x, v); }
    e.setValue('blink', this._em.happy > .5 ? 0 : kl);
  }
  buang() { this.akar.removeFromParent(); VRMUtils.deepDispose(this.vrm.scene); }
}
