// Badan watak: model VRM + rakaman gerakan manusia (mocap) + tangan IK + muka + kain.
import * as T from 'three';
import { toon as toonB } from './gaya.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptDecoder as DekodJS } from '../node_modules/meshoptimizer/meshopt_decoder_reference.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { GELAP, gelapkan } from './pejabat.js';
import { kecilkan } from './kanvas.js';
import { bergerak } from './nyata.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion();
const TINGGI_PINGGANG = 0.86; // semua watak diskala supaya kerusi & meja muat
export const KLIP = {};
const fail = {};
const muat = new GLTFLoader(); muat.register(p => new VRMLoaderPlugin(p));
// fail watak dipadatkan (alat/padat.mjs). Pelayar lama yang menyekat WebAssembly guna pembuka JavaScript biasa
const dekod = MeshoptDecoder.supported ? MeshoptDecoder.ready.then(() => muat.setMeshoptDecoder(MeshoptDecoder)).catch(() => muat.setMeshoptDecoder(DekodJS)) : Promise.resolve(muat.setMeshoptDecoder(DekodJS));
// watak yang guna fail sama berkongsi gambar dan bentuk, jadi sepuluh orang pun memori hampir sama dengan seorang
const LENGK = { Index: 0, Middle: .35, Ring: .7, Little: 1 };
const TEKSTUR = {}, BENTUK = {}, dikongsi = new WeakSet();
muat.register(p => ({ name: 'KONGSI_TEKSTUR', loadTexture(i) { const k = p.options.path + '#' + i; return TEKSTUR[k] ??= p.loadTextureImage(i, p.json.textures[i].source, p.textureLoader).then(t => { if (t) dikongsi.add(t); return t; }); } }));
const kongsiBentuk = (url, akar) => { let i = 0; akar.traverse(o => { if (!o.isMesh) return; const k = url + '#' + i++, g = BENTUK[k]; if (g) { if (g !== o.geometry) o.geometry.dispose(); o.geometry = g; } else { BENTUK[k] = o.geometry; dikongsi.add(o.geometry); } }); };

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

// watak manusia sebenar (alat/orang.py): kulit, kain dan rambut bahan biasa bercahaya, bukan kartun
// baju yang boleh diwarnakan: 1 = bahagian atas sahaja, 2 = seluruh baju labuh
const CATBAJU = { hud: 1, putih: 1, 'staf-b': 1, 'lelaki-ridak': 2, 'lelaki-jubah': 2, 'muslimah-salju': 2, 'muslimah-raya': 2, 'muslimah-sakura': 2 };
export function hiasNyata(m, kibar, warna, selimut, nama) {
  const n = m.name, kain = /Baju|Tudung|Telekung|Pelitup|Kopiah|Kasut|Alat/.test(n); bergerak(m); m.defines.MANUSIA = ''; m.envMapIntensity = n === 'Muka' ? 2 : 1.8; if (n === 'Rambut') m.alphaToCoverage = true;
  const cat = n === 'Baju' && warna?.baju && CATBAJU[nama] ? new T.Color(warna.baju).convertLinearToSRGB() : null;
  if (!kain) return; const dulu = m.onBeforeCompile; m.customProgramCacheKey = () => 'nyata' + (n === 'Baju' ? 0 : /Kasut|Alat/.test(n) ? 2 : 1) + (cat ? cat.getHexString() + CATBAJU[nama] : '');
  m.onBeforeCompile = (s, r) => { dulu?.call(m, s, r); Object.assign(s.uniforms, { uSelimut: selimut, uSelP: selimut.paksi, uT: kedut, uKibar: kibar });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vWx; uniform vec2 uSelP; uniform float uT, uKibar;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
 { float g1 = sin(position.y * 9. + uT * 3.1 + position.x * 7.) * .5 + .5, g2 = sin(position.x * 11. - uT * 2.3 + position.z * 9. + position.y * 5.) * .5 + .5; transformed += normal * g1 * g2 * uKibar * ${n === 'Baju' ? '.5' : /Kasut|Alat/.test(n) ? '0.' : '1.6'}; }`).replace('#include <project_vertex>', 'vWx = dot((modelMatrix * vec4(transformed, 1.)).xz, uSelP);\n vYb = position.y;\n#include <project_vertex>').replace('varying float vWx;', 'varying float vWx, vYb;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vWx, vYb; uniform float uSelimut;\nvoid main() {\n if (vWx > uSelimut) discard;');
    // warna baju pilihan: kain bahagian atas sahaja, lipatan kekal, kulit tidak disentuh
    if (cat) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 c0 = diffuseColor.rgb; float kulit = step(c0.g * 1.45, c0.r) * step(c0.b * 1.12, c0.g) * step(.13, c0.r); vec3 w = pow(vec3(${cat.r.toFixed(3)}, ${cat.g.toFixed(3)}, ${cat.b.toFixed(3)}), vec3(3.)); diffuseColor.rgb = mix(c0, w * (.25 + 1.5 * sqrt(dot(c0, vec3(.33)))), .85 * (1. - kulit) * step(${CATBAJU[nama] === 2 ? '0.' : '.93'}, vYb)); }`); }; m.needsUpdate = true;
}
function hiasKain(m, kibar, stokin, warna, pinggang, labuh, selimut, nama, garis) {
  if (m.isMeshStandardMaterial) return hiasNyata(m, kibar, warna, selimut, nama);
  if (!m.isMToonMaterial) return;
  const n = m.name;
  if (/Tops|Onepiece|Bottoms|Body|Shoes|Aksesori|Abaya|Bisht|Kot/.test(n)) { // bawah selimut: kain tidak tertembus keluar
    m.uniforms.uSelimut = selimut; m.uniforms.uSelP = selimut.paksi; m.vertexShader = m.vertexShader.replace('void main() {', 'varying float vWx; uniform vec2 uSelP;\nvoid main() {').replace('#include <project_vertex>', 'vWx = dot((modelMatrix * vec4(transformed, 1.)).xz, uSelP);\n vYb = position.y;\n#include <project_vertex>').replace('varying float vWx;', 'varying float vWx, vYb;'); m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying float vWx, vYb; uniform float uSelimut;\nvoid main() {\n if (vWx > uSelimut) discard;');
    if (garis) { m.uniforms.uGaris = garis; m.fragmentShader = m.fragmentShader.replace('void main() {', 'uniform vec2 uGaris;\nvoid main() {\n if ((vYb - uGaris.x) * uGaris.y > 0.) discard;'); } // garis tukar baju: baju baharu turun dari bahu ke kaki
  }
  if (/Tops|Onepiece|Bottoms|Abaya|Bisht|Kot/.test(n)) {
    m.uniforms.uT = kedut; m.uniforms.uKibar = kibar;
    m.vertexShader = m.vertexShader.replace('void main() {', 'uniform float uT; uniform float uKibar;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float g1 = sin(position.y*19.0 + uT*4.3 + position.x*8.0)*.5+.5; float g2 = sin(position.x*17.0 - uT*3.1 + position.z*13.0 + position.y*7.0)*.5+.5;
        float g3 = sin(position.y*41.0 - uT*7.0 + position.z*21.0)*.5+.5;
        transformed += normal * (g1*g2*.75 + g3*.25) * uKibar; }`);
  }
  if (labuh && /Tops|Body|Kot/.test(n) && !/Muslimah/.test(n)) { // bahu di bawah tudung/telekung disembunyikan supaya tidak tertembus
    m.uniforms.uBahu = labuh; m.vertexShader = m.vertexShader.replace('void main() {', 'varying vec2 vBh;\nvoid main() {\n vBh = vec2(abs(position.x), position.y);'); m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying vec2 vBh; uniform float uBahu;\nvoid main() {\n if (vBh.x < uBahu && vBh.x > .03 && vBh.y > 1.235 && vBh.y < 1.42) discard;');
  }
  if (stokin && /Body/.test(n)) {
    m.uniforms.uStokin = { value: new T.Color(stokin) }; m.uniforms.uPinggang = { value: pinggang }; m.uniforms.uLabuh = { value: labuh ? .27 : 9 };
    m.vertexShader = m.vertexShader.replace('void main() {', 'varying float vTinggi;\nvoid main() {\n vTinggi = position.y;');
    m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying float vTinggi; uniform vec3 uStokin; uniform float uPinggang, uLabuh;\nvoid main() {\n if (vTinggi > uLabuh && vTinggi < uPinggang) discard;')
      .replace('material.shadingShift = shadingShiftFactor;', 'material.shadingShift = shadingShiftFactor;\n if (vTinggi < uPinggang) { material.diffuseColor = uStokin; material.shadeColor = uStokin * .72; }');
  }
  if (/HairBack/.test(n)) m.side = T.DoubleSide; if (/HAIR/.test(n) && m.color?.getHexString() === '7e3ab2') { m.color.set('#e8a48e'); m.shadeColorFactor?.set('#8d6a98'); } // bahagian dalam rambut sama warna rambut
  if (warna?.baju && /Tops|Onepiece/.test(n)) { m.color?.multiply(new T.Color(warna.baju)); m.shadeColorFactor?.multiply(new T.Color(warna.baju)); }
  if (warna?.rambut && /HAIR|Hair/.test(n)) { m.color?.multiply(new T.Color(warna.rambut)); m.shadeColorFactor?.multiply(new T.Color(warna.rambut)); }
  const asal = m.onBeforeCompile; m.uniforms.uGl = GELAP.uGl; m.uniforms.uGm = GELAP.uGm; m.onBeforeCompile = (...a) => { gelapkan(a[0]); asal.apply(m, a); }; m.needsUpdate = true;
}

// jam tangan kiri: tali ikut ukuran pergelangan sebenar (kulit atau lengan baju), muka jam di atas tangan
const TALI = [['#2a2438', '#f0c766'], ['#7a4326', '#f3e3c2'], ['#e8b4a0', '#fff4ee'], ['#c9ced9', '#22304d'], ['#1f5b52', '#f6e7b8'], ['#8f2f45', '#ffe9ef']]; let noJam = 0, jamTek = null;
function mukaJam() { if (jamTek) return jamTek; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.translate(64, 64); x.strokeStyle = '#3a3454'; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { x.lineWidth = i % 3 ? 4 : 8; const a = i * Math.PI / 6; x.beginPath(); x.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); x.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); x.stroke(); } for (const [a, l, w, k] of [[-2.6, 26, 9, '#221d38'], [-.55, 40, 6, '#221d38'], [1.4, 44, 3, '#e0526a']]) { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke(); } jamTek = new T.CanvasTexture(c); jamTek.colorSpace = T.SRGBColorSpace; jamTek.anisotropy = 8; return jamTek; }

// muat turun fail watak lebih awal, serentak, tanpa menunggu giliran
export const muatGLB = async url => { await dekod; return muat.loadAsync(url); }; // model biasa (bukan watak)
export const muatDulu = url => fail[url] ??= fetch(url).then(r => { if (!r.ok) throw Error('Model gagal dimuat'); return r.arrayBuffer(); }).catch(e => { delete fail[url]; throw e; });
export class Watak {
  static async cipta(url, op = {}) {
    op = { ...op, nama: url.split('/').pop().split('.')[0] };
    muatDulu(url); await dekod;
    const g = await muat.parseAsync((await fail[url]).slice(0), url); kongsiBentuk(url, g.userData.vrm.scene); await kecilkan(g.userData.vrm.scene, 768);
    return new Watak(g.userData.vrm, op);
  }
  constructor(vrm, op) {
    this.vrm = vrm; this.akar = new T.Group(); VRMUtils.rotateVRM0(vrm); this.akar.add(vrm.scene); this.akar.userData.orang = 1; const asalM = this.akar.updateMatrixWorld; this.akar.updateMatrixWorld = f => { if (this.selang && !this._segar && !f) return; this._segar = 0; asalM.call(this.akar, f); };
    const h = this.h = vrm.humanoid, hy = h.getNormalizedBoneNode('hips').position.y;
    vrm.scene.traverse(o => { if (o.userData.nyata) this.nyata = o.userData; }); this.skala = TINGGI_PINGGANG / hy; vrm.scene.scale.setScalar(this.skala); this.hy = hy;
    this.kibar = { value: .002 }; this.selimutX = { value: 1e6, paksi: { value: new T.Vector2(1, 0) } }; this._stokin = m => { m.name = 'Kasut'; hiasNyata(m, this.kibar, null, this.selimutX, op.nama); return m; }; const labuh = this.uBahu = vrm.scene.getObjectByName('Tudung') ? { value: 0 } : null; const siap = new Set();
    // dua set baju dalam satu watak: 'kerja' (kot dan slacks) dan 'rehat' (baju asal). Bahan yang dikongsi dengan badan disalin supaya garis tukar tidak menyentuh kulit
    this.set = []; this.garis = { rehat: { value: new T.Vector2(0, 0) }, kerja: { value: new T.Vector2(0, 0) } }; const milik = new Map(); vrm.scene.traverse(o => { if (o.userData.baju) { this.set.push(o); o.traverse(q => { if (q.isMesh) q._bj = o.userData.baju; }); } }); this.baju = 'rehat'; this.adaKerja = this.set.some(o => o.userData.baju === 'kerja');
    if (this.adaKerja) { const luar = new Set(), salin = new Map(); vrm.scene.traverse(o => { if (o.isMesh && !o._bj) for (const m of [].concat(o.material)) luar.add(m); }); vrm.scene.traverse(o => { if (!o.isMesh || !o._bj) return; const f = m => { if (!luar.has(m)) { milik.set(m, o._bj); return m; } const k = o._bj + m.uuid; if (!salin.has(k)) { const c = m.clone(); c.name = m.name; salin.set(k, c); milik.set(c, o._bj); } return salin.get(k); }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); }
    vrm.scene.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = !!this.nyata;
      for (const m of [].concat(o.material)) if (!siap.has(m)) { siap.add(m); hiasKain(m, this.kibar, op.stokin, op.warna, hy + .14, labuh, this.selimutX, op.nama, this.garis[milik.get(m)]); if (m.map) m.map.anisotropy = 8; } });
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
    // tudung, rambut dan telekung ialah mesh berasingan supaya boleh ditukar
    this.ada = {}; for (const n of ['Tudung', 'Rambut', 'Telekung', 'Kopiah', 'Pelitup', 'Abaya', 'Bisht']) { const o = vrm.scene.getObjectByName(n); if (o) this.ada[n] = o; } this.tinggiBadan = h.getNormalizedBoneNode('head').getWorldPosition(V()).y - TINGGI_PINGGANG; this.kasutM = []; vrm.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { if (/Shoes/.test(m.name)) this.kasutM.push([o, m]); if (/Telekung/.test(m.name) && !m._tl) { m._tl = 1; m.color?.setRGB(.86, .85, .9); m.shadeColorFactor?.setRGB(.62, .6, .74); } } }); this.kakiY = h.getNormalizedBoneNode('leftFoot').getWorldPosition(V()).y;
    if (this.nyata) { this.bahagian = []; vrm.scene.traverse(o => { if (o.userData.pakai) this.bahagian.push([o, o.userData.pakai.split(' ')]); if (o.userData.kasut) this.kasutM.push([o]); }); this.adaTudung = this.bahagian.some(b => b[1].includes('tudung')); this.adaKopiah = this.bahagian.some(b => b[1].includes('kopiah')); if (this.adaKopiah) { this.kopiah = V(); this.uKopiah = { value: 1 }; } }
    this.ukurMulut(); { const no = op.jam ?? noJam++; this.binaJam(no); if (this.adaKerja) { const t = this.jamT; this.jamT = null; this.binaJam(no, 1); this.jamK = this.jamT; this.jamT = t; } } if (op.kopiah && !this.nyata) this.binaKopiah(op.kopiah); else if (this.ada.Kopiah) { this.kopiah = this.ada.Kopiah; this.uKopiah = { value: 1 }; } this.pakai(this.ada.Tudung || this.adaTudung ? 'tudung' : this.kopiah ? 'kopiah' : 'rambut'); this.gw = 0; this.gk = 0; this.toleh = 0; this._toleh = 0;
    this.maju(0);
  }
  // tempat bibir sebenar model ini (ruang tulang kepala)
  ukurMulut() { this.mL = V(0, .033, -.09); if (this.nyata) { this.mL.fromArray(this.nyata.bibir); return; } let q = null; const H = this.h.getRawBoneNode('head'); this.vrm.scene.traverse(o => { if (q || !o.isSkinnedMesh || !/FaceMouth/.test([].concat(o.material)[0].name)) return; const i = o.skeleton.bones.indexOf(H); if (i < 0) return; const A = o.geometry.attributes.position, S = new Set(o.geometry.index.array); let y = 0, n = 0, z = 9; for (const k of S) { y += A.getY(k); n++; z = Math.min(z, A.getZ(k)); } q = V(0, y / n, z).applyMatrix4(o.skeleton.boneInverses[i]); }); if (q && Math.abs(q.y) < .08) this.mL.copy(q); }
  binaJam(no, kot) {
    if (this.nyata) { const [d, cy, cz, ry, rz] = this.nyata.jam, g = this.jamBaru(no, ry + .001, rz + .001); g.position.set(-d, cy, cz); this.h.getRawBoneNode('leftHand').add(g); this.jamT = g; return; }
    const H = this.h.getRawBoneNode('leftHand'), Lw = this.h.getRawBoneNode('leftLowerArm'), kulit = [], kain = []; let hx = null, sk = null, iH = -1; this.vrm.scene.traverse(o => { if (!o.isSkinnedMesh || o._bj === (kot ? 'rehat' : 'kerja')) return; const nm = [].concat(o.material)[0].name, i = o.skeleton.bones.indexOf(H); if (i < 0 || !/Body|Tops|Onepiece|Kot/.test(nm) || /Telekung|Tudung/.test(nm)) return; if (!hx) { hx = V().setFromMatrixPosition(o.skeleton.boneInverses[i].clone().invert()); sk = o.skeleton; iH = i; } const A = o.geometry.attributes.position, s = Math.sign(hx.x), L = /Body/.test(nm) ? kulit : kain, dah = new Set(); for (const k of o.geometry.index.array) { if (dah.has(k)) continue; dah.add(k); const d = (A.getX(k) - hx.x) * s; if (d > -.08 && d < .06) L.push([d, A.getY(k) - hx.y, A.getZ(k) - hx.z]); } }); if (!hx) return;
    const jalur = (L, d, w = .013) => { const q = L.filter(v => Math.abs(v[0] - d) < w); if (q.length < 4) return null; const y = q.map(v => v[1]), z = q.map(v => v[2]); return [Math.min(...y), Math.max(...y), Math.min(...z), Math.max(...z)]; }, hujung = Math.max(-1, ...kain.map(v => v[0])); let d, B; if (hujung < -.03) { d = -.022; B = jalur(kulit, d); } else if (hujung < .012) { d = Math.max(.012, hujung + .014); B = jalur(kulit, d, .016); if (B) B[2] = Math.max(B[2], -.032); } else { let best = 9; for (const e of [-.05, -.04, -.03, -.02, -.01]) { const q = jalur(kain, e, .02); if (q) { q[0] -= .003; q[1] += .004; q[2] -= .003; q[3] += .003; const u = q[1] - q[0] + q[3] - q[2]; if (u < best) { best = u; d = e; B = q; } } } } if (!B) return;
    const sx = Math.sign(hx.x), cy = (B[0] + B[1]) / 2, cz = (B[2] + B[3]) / 2, g = this.jamBaru(no, (B[1] - B[0]) / 2 + .0018, (B[3] - B[2]) / 2 + .0018);
    const tl = d > 0 ? H : Lw, iv = sk.boneInverses[sk.bones.indexOf(tl)]; if (!iv) return; g.position.set(hx.x + d * sx, hx.y + cy, hx.z + cz).applyMatrix4(iv); g.quaternion.setFromRotationMatrix(new T.Matrix4().extractRotation(iv)); tl.add(g); this.jamT = g;
  }
  jamBaru(no, ry, rz) {
    const [w1, w2] = TALI[(no ?? noJam++) % TALI.length], k = 1 / this.skala, n = 40, lb = .0085 * k, tb = .0032 * k, P = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); for (const [r, x] of [[0, -lb], [tb, -lb * .86], [tb, lb * .86], [0, lb]]) P.push(x, c * (ry + r), s * (rz + r)); if (i < n) for (let j = 0; j < 3; j++) { const a0 = i * 4 + j, b0 = a0 + 4; I.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); const g = new T.Group(), mt = toonB({ color: w1, side: T.DoubleSide }), me = toonB({ color: w2 }), R = .0175 * k, tg = .0062 * k, y = ry + tb * .4; g.add(new T.Mesh(G, mt)); const c = new T.Mesh(new T.CylinderGeometry(R, R * 1.06, tg, 28), me), m = new T.Mesh(new T.CircleGeometry(R * .86, 28), new T.MeshBasicMaterial({ map: mukaJam() })), t = new T.Mesh(new T.CylinderGeometry(R * .16, R * .16, R * .3, 10), me); c.position.y = y + tg / 2; m.rotation.x = -Math.PI / 2; m.position.y = y + tg * 1.04; t.rotation.x = Math.PI / 2; t.position.set(0, y + tg * .5, R * 1.12); g.add(c, m, t); for (const x of g.children) x.castShadow = true; return g;
  }
  // tanpa kasut: watak sebenar berstoking (bahan kasut ditukar), watak lama kasut disembunyikan
  kasut(ada) { for (const [o] of this.kasutM) { if (!this.nyata) { o.visible = ada; continue; } o.userData.asal ??= o.material; if (!ada) o.userData.stk ??= this._stokin(new T.MeshStandardMaterial({ color: new T.Color(...o.userData.stokin), roughness: .95 })); o.material = ada ? o.userData.asal : o.userData.stk; } }
  get bolehTanggal() { return !!(this.ada.Tudung || this.adaTudung || this.kopiah); }
  pakai(k) { this.kepalaKini = k; if (this.nyata) { for (const [o, L] of this.bahagian) o.visible = L.includes(k) && !(o.name === 'Pelitup' && this.minum); if (this.uKopiah) this.uKopiah.value = k === 'rambut' ? 0 : 1; return; } const a = this.ada; if (a.Tudung) { this.uBahu.value = k === 'telekung' ? .34 : k === 'tudung' ? .2 : 0; a.Tudung.visible = k === 'tudung'; a.Telekung && (a.Telekung.visible = k === 'telekung'); a.Rambut && (a.Rambut.visible = k === 'rambut'); if (a.Abaya) a.Abaya.visible = k === 'tudung'; if (a.Pelitup) a.Pelitup.visible = k === 'tudung' && !this.minum; } if (this.kopiah) { this.kopiah.visible = k !== 'rambut'; if (a.Kopiah && a.Rambut) a.Rambut.visible = k === 'rambut'; if (a.Pelitup) a.Pelitup.visible = k !== 'rambut' && !this.minum; this.uKopiah.value = k === 'rambut' ? 0 : 1; if (a.Bisht) a.Bisht.visible = k !== 'rambut'; } if (this.adaKerja) this.aturBaju(); }
  // baju kerja atau baju rehat; masa bertukar kedua-duanya ada, dipisahkan garis yang turun
  aturBaju() { const k = this.kepalaKini; for (const o of this.set) { const n = o.name; o.visible = (this.tukar || o.userData.baju === this.baju) && (/^Tudung/.test(n) || n === 'Abaya' ? k === 'tudung' : n === 'Pelitup' ? k !== 'rambut' && k !== 'telekung' && !this.minum : n === 'Bisht' ? k !== 'rambut' : true); } this.aturJam(); }
  aturJam() { const k = this.baju === 'kerja' && this.jamK; if (this.jamT) this.jamT.visible = this._by !== false && !k; if (this.jamK) this.jamK.visible = this._by !== false && !!k; }
  pakaiBaju(ke) { if (!this.adaKerja) return; this.tukar = 0; this.baju = ke; this.garis.rehat.value.y = this.garis.kerja.value.y = 0; this.aturBaju(); }
  tukarGaris(ke, u) { const y = (1.62 - 1.66 * u) * this.hy, lain = ke === 'kerja' ? 'rehat' : 'kerja'; if (!this.tukar) { this.tukar = 1; this.aturBaju(); } this.garis[ke].value.set(y, -1); this.garis[lain].value.set(y, 1); }
  // kopiah: ukur kepala dan rambut sebenar, rambut di bawah kopiah dipotong supaya duduk kemas
  set suap(v) { this.minum = v; if (this.nyata || this.adaKerja) return this.pakai(this.kepalaKini); if (this.ada.Pelitup) this.ada.Pelitup.visible = this.kepalaKini !== 'rambut' && this.kepalaKini !== 'telekung' && !v; } // pelitup muka dibuka masa makan minum
  binaKopiah(warna) {
    const hd = this.h.getRawBoneNode('head'), s = this.skala, p = V(), P = []; this.vrm.scene.updateWorldMatrix(true, true); const H = hd.getWorldPosition(V()); this.vrm.scene.traverse(o => { if (!o.isMesh || !/HAIR|Hair/.test([].concat(o.material)[0].name)) return; const a = o.geometry.attributes.position, ix = o.geometry.index.array; for (let i = 0; i < ix.length; i++) { p.fromBufferAttribute(a, ix[i]).applyMatrix4(o.matrixWorld).sub(H); if (p.y > .1) P.push([p.x, p.y, p.z]); } });
    const atas = P.map(q => q[1]).sort((a, b) => a - b)[Math.floor(P.length * .985)] || .26, putih = warna === '#ffffff', y0 = atas - (putih ? .092 : .094), cz = P.filter(q => q[1] > y0).reduce((a, q, i, A) => a + q[2] / A.length, 0), jr = P.filter(q => q[1] > y0 - .01 && q[1] < y0 + .02).map(q => Math.hypot(q[0], q[2] - cz)).sort((a, b) => a - b), R = .104;
    const g = new T.Group(), m = toonB({ color: warna }), L = [...(putih ? [[0, .088], [R * .3, .0865], [R * .55, .081], [R * .74, .071], [R * .87, .057], [R * .95, .038], [R * .99, .02]] : [[0, .086], [R * .5, .0855], [R * .82, .083], [R * .93, .077], [R * .965, .066]]), [R, .01], [R * 1.005, 0], [R * .97, -.004], [R * .94, 0]].map(([x, y]) => new T.Vector2(x, y)).reverse(); const k = new T.Mesh(new T.LatheGeometry(L, 40), m); k.castShadow = true; m.side = T.DoubleSide; const j = new T.Mesh(new T.TorusGeometry(R * .99, .0028, 6, 48), toonB({ color: warna === '#ffffff' ? '#e8dcc0' : '#4b4660' })); j.rotation.x = Math.PI / 2; j.position.y = .012; const j2 = j.clone(); j2.position.y = .02; j2.scale.setScalar(putih ? .99 : 1); g.add(k, j, j2); for (const x of [m, j.material]) x.onBeforeCompile = S => { S.vertexShader = S.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 dkt = projectionMatrix * vec4(mvPosition.xyz * (1. - .032 / length(mvPosition.xyz)), 1.); gl_Position.z = dkt.z / dkt.w * gl_Position.w; }'); }; // kopiah sentiasa menang ke atas helaian rambut yang terayun
    g.position.set(H.x, H.y + y0, H.z + cz); g.rotation.x = -.07; this.akar.updateWorldMatrix(true, true); this.akar.add(g); g.updateWorldMatrix(true, true); hd.attach(g); this.kopiah = g; this.uKopiah = { value: 1 };
    this.uKp = { value: g.matrixWorld.clone().invert() }; this.vrm.scene.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (/HAIR|Hair/.test(m.name) && !m._kp) { o.onBeforeRender = () => this.uKp.value.copy(g.matrixWorld).invert(); // potong ikut ruang songkok semasa: rambut pendek kemas, tidak pernah keluar walaupun terayun
      m._kp = 1; m.uniforms.uKopiah = this.uKopiah; m.uniforms.uKp = this.uKp; m.vertexShader = m.vertexShader.replace('void main() {', 'varying vec3 vKp; uniform mat4 uKp;\nvoid main() {').replace('#include <project_vertex>', 'vKp = (uKp * modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
      m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying vec3 vKp; uniform float uKopiah;\nvoid main() {\n if (uKopiah > .5 && (vKp.y > .002 || length(vKp.xz) > ' + (R - .004).toFixed(4) + ' + vKp.y * .14 || abs(vKp.x) > ' + (R * .9).toFixed(4) + ' + vKp.y * .1 || vKp.z > ' + (R * .5).toFixed(4) + ' + vKp.y * .35 || vKp.y < (vKp.z < 0. ? -.125 : -.07))) discard;'); m.needsUpdate = true; } });
  }
  // ---- sikap badan (solat, membongkok, melutut): pinggang dan kaki dikawal terus, kaki ikut IK
  sikap(P, s = 1) { if (this.gw < .001 || !this.G) this.G = { y: this.pp.y * TINGGI_PINGGANG, z: 0, p: 0, s: 0, c: 0, n: 0, h: 0, ay: this.kakiY, az: -.025, ax: .07, t: 0, ly: 0, lz: 1, lx: 0 }; this.G0 = { ...this.G }; this.G1 = { lx: 0, ...P }; this.gq = 0; this.gl = Math.max(.01, s); this.gk = 1; }
  *tamatSikap(a) { this.gk = 0; yield* a.tunggu(.5); }
  gayaMati() { this.gk = 0; this.kakiTuju = null; this.toleh = 0; }
  _sikapMaju(dt) {
    this.gw += Math.sign(this.gk - this.gw) * Math.min(Math.abs(this.gk - this.gw), dt * 3.2); if (this.gw < .001 || !this.G) return; this.gq = Math.min(1, this.gq + dt / this.gl); const u = this.gq * this.gq * this.gq * (this.gq * (this.gq * 6 - 15) + 10), G = this.G; for (const k in this.G1) G[k] = this.G0[k] + (this.G1[k] - this.G0[k]) * u;
    const w = this.gw * this.gw * (3 - 2 * this.gw), rx = (b, x) => this.pose[b]?.slerp(_q.setFromAxisAngle(_a.set(1, 0, 0), x), w); rx('hips', G.p); rx('spine', G.s); rx('chest', G.c); rx('upperChest', 0); rx('neck', G.n); rx('head', G.h); const h = TINGGI_PINGGANG; this.pp.x *= 1 - w; this.pp.y += (G.y / h - this.pp.y) * w; this.pp.z += (G.z / h - this.pp.z) * w; this._gw = w;
  }
  _kaki(sisi, w) {
    const G = this.G, q = sisi === 'left' ? 1 : -1, U = this.tulang[sisi + 'UpperLeg'], L = this.tulang[sisi + 'LowerLeg'], F = this.tulang[sisi + 'Foot']; U.updateWorldMatrix(true, true); const S = U.getWorldPosition(V()), E = L.getWorldPosition(V()), W = F.getWorldPosition(V()), a = S.distanceTo(E), b = E.distanceTo(W);
    const kt = this.kakiTuju?.[sisi], d0 = (kt ? kt.clone() : this.titik(q * G.ax, G.ay, G.az, V())).sub(S), d = T.MathUtils.clamp(d0.length(), .08, a + b - .002), n = d0.normalize(), l = this.arah(q * (.06 + G.lx), G.ly, G.lz, V()), p = l.addScaledVector(n, -l.dot(n)).normalize(), cs = T.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    const E2 = S.clone().addScaledVector(n, a * cs).addScaledVector(p, a * Math.sqrt(1 - cs * cs)), T2 = S.clone().addScaledVector(n, d); this._putar(U, E.clone().sub(S), E2.sub(S), w); L.getWorldPosition(E); F.getWorldPosition(W); this._putar(L, W.sub(E), T2.sub(E), w);
    const qw = Q().copy(this.akar.quaternion).multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), G.t)).multiply(this.vrm.scene.quaternion); L.getWorldQuaternion(_q2).invert(); F.quaternion.slerp(_q2.multiply(qw), w); F.updateWorldMatrix(false, true);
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
  mulut(o = V()) { const k = this.tulang.head; k.updateWorldMatrix(true, false); return o.copy(this.mL).applyMatrix4(k.matrixWorld); }
  kepala(o = V()) { return this.tulang.head.getWorldPosition(o); }
  // titik ruang badan (x kiri, y atas, z depan) kepada dunia
  titik(x, y, z, o = V()) { return this.akar.localToWorld(o.set(x, y, z)); }
  arah(x, y, z, o = V()) { return o.set(x, y, z).applyQuaternion(this.akar.quaternion).normalize(); }
  capai(sisi, pos, jari, tapak, siku) { const k = this.ik[sisi]; k.tuju = 1; k.pos.copy(pos); if (jari) k.jari.copy(jari); if (tapak) k.tapak.copy(tapak); k.siku.copy(siku || this.arah(sisi === 'left' ? .5 : -.5, -1, -.35, _e)); }
  // pegang cawan: jari membalut silinder berjejari r, paksi cawan = arah ibu jari
  genggamBulat(r) {
    if (!r) { this.bulat = null; return null; } const s = this.skala, rr = r / s, T0 = .0085 / s * .9, hd = this.h.getNormalizedBoneNode('rightHand'), J = {}; const cx = .066, cy = -(.026 + rr); for (const [n, j, q] of this.jari.right) (J[j] ??= []).push(n); const O = { cx: cx * s, cy: -cy * s, cz: -.004 * s, sudut: new Map(), ibu: [] };
    for (const j in J) { let x = 0, y = 0, a = 0; const U = J[j]; for (let i = 0; i < U.length; i++) { const p = U[i].position; const ca = Math.cos(a), sa = Math.sin(a); x += p.x * ca - p.y * sa; y += p.x * sa + p.y * ca; const l = i < 2 ? U[i + 1].position.length() : .02, d0 = i < 2 ? Math.atan2(U[i + 1].position.y, U[i + 1].position.x) : 0; let b = 0; for (; b > -1.35; b -= .02) { const e = a + b + d0, t = .55, dx = x + Math.cos(e) * l - cx, dy = y + Math.sin(e) * l - cy, mx = x + Math.cos(e) * l * t - cx, my = y + Math.sin(e) * l * t - cy; if (Math.min(Math.hypot(dx, dy), Math.hypot(mx, my)) < rr + T0) break; } a += b; O.sudut.set(U[i], b); } }
    const I = this.jari.right.ibu, arah = [V(.42, -.62, -.52), V(.02, -.95, -.2), V(.42, -.88, .12)]; let w = Q(); I.forEach((n, i) => { const d = (I[i + 1] ? I[i + 1].position.clone() : I[i].position.clone()).normalize(), t = arah[i].clone().normalize().applyQuaternion(w.clone().invert()), q = Q().setFromUnitVectors(d, t); O.ibu.push(q); w.multiply(q); }); this.bulat = O; return O;
  }
  // letak tangan supaya pusat cawan tepat di C, paksi atas cawan = u, tapak tangan menghala t
  capaiCawan(C, u, t, siku) { const O = this.bulat, up = u.clone().normalize(), p = t.clone().addScaledVector(up, -t.dot(up)).normalize(), f = V().crossVectors(p, up); this.capai('right', C.clone().addScaledVector(f, -O.cx).addScaledVector(p, -O.cy).addScaledVector(up, O.cz), f, p, siku); }
  lepas(sisi) { if (sisi) this.ik[sisi].tuju = 0; else this.ik.left.tuju = this.ik.right.tuju = 0; }
  pegang(obj, sisi = 'right') { const n = this.h.getRawBoneNode(sisi + 'Hand'); n.add(obj); return obj; }

  // selang: jarak masa antara gerakan (saat). 0 = setiap bingkai; yang jauh atau di luar pandangan dikira lebih jarang (ditetapkan dalam main.js)
  maju(dt) {
    this._ak = (this._ak || 0) + dt; if (this.selang && this._ak < this.selang) return; dt = Math.min(.14, this._ak); this._ak = 0; this._segar = 1;
    if (this.katil) { const k = this.katil; this.selimutX.value = k.tarik > .55 ? this.selimutX.paksi.value.set(Math.cos(k.yaw), -Math.sin(k.yaw)).dot({ x: k.tidurPada.x, y: k.tidurPada.z }) - .1 + (1 - k.tarik) * 1.4 : 1e6; if (!this.lena && k.tarik < .5) { this.katil = null; this.selimutX.value = 1e6; } const by = this.selimutX.value > 1e5; if (this._by !== by) { this._by = by; this.kasut(by); this.vrm.scene.traverse(o => { if (o.isMesh) o.castShadow = by; }); this.aturJam(); } }
    const k = KLIP[this.klip]; this.t += dt * this.kadar; if (k.ulang) this.t = (this.t % k.lama + k.lama) % k.lama; else this.t = Math.min(this.t, k.lama - .001);
    const f = this.t * 30, i = Math.min(k.n - 1, Math.floor(f)), j = k.ulang ? (i + 1) % k.n : Math.min(k.n - 1, i + 1), s = f - i;
    this.pudar = Math.min(1, this.pudar + dt / this.lamaPudar); const w = this.pudar * this.pudar * (3 - 2 * this.pudar);
    for (const b in this.pose) { _q.fromArray(k.q[b], i * 4); _q2.fromArray(k.q[b], j * 4); _q.slerp(_q2, s).normalize(); if (w < 1) _q.slerpQuaternions(this.dari[b], _q3.copy(_q), w); this.pose[b].copy(_q); }
    const P = k.p; this.pp.set(P[i * 3] + (P[j * 3] - P[i * 3]) * s, P[i * 3 + 1] + (P[j * 3 + 1] - P[i * 3 + 1]) * s, P[i * 3 + 2] + (P[j * 3 + 2] - P[i * 3 + 2]) * s); if (w < 1) this.pp.lerpVectors(this.dp, _a.copy(this.pp), w); this._gw = 0; this._sikapMaju(dt);
    for (const b in this.pose) { const q = this.pose[b]; this.tulang[b].quaternion.set(-q.x, q.y, -q.z, q.w); }
    this.tulang.hips.position.set(-this.pp.x * this.hy, this.pp.y * this.hy, -this.pp.z * this.hy);
    // nafas, condong badan, angguk
    this.nafas += dt * (this.lena ? 1.5 : 2.1); const nf = Math.sin(this.nafas), c = this.tulang;
    const L = Math.min(1, dt * 5); this._condong += (this.condong - this._condong) * L;
    const tambah = (b, x, y, z) => b && b.quaternion.multiply(_q.setFromEuler(new T.Euler(x, y, z)));
    tambah(c.chest, -nf * (this.lena ? .03 : .013) - this._condong * .5, 0, 0); tambah(c.spine, -this._condong * .5, 0, 0);
    if (this.lena) { tambah(c.leftShoulder, 0, 0, -nf * .02); tambah(c.rightShoulder, 0, 0, nf * .02); }
    else if (!this.khusyuk) { this.goyang += dt; tambah(c.neck, Math.sin(this.goyang * .73) * .02, Math.sin(this.goyang * .41) * .05, 0); }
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
    if (this.nyata && !this.lena && !(this.selang > .05)) this._mata(dt, ty, tp);
    if (this.cakap && !this.khusyuk) { const g = this.goyang; tambah(c.head, Math.sin(g * 5.3) * .022 + Math.sin(g * 2.1 + 1) * .03, Math.sin(g * 1.7) * .05, Math.sin(g * 1.3 + 2) * .02); }
    this._toleh += (this.toleh - this._toleh) * Math.min(1, dt * 3.2); if (Math.abs(this._toleh) > .002) { tambah(c.neck, 0, this._toleh * .45, 0); tambah(c.head, 0, this._toleh * .55, 0); }
    if (this._gw > .001) { this._kaki('left', this._gw); this._kaki('right', this._gw); this._kk = null; } else this._pijak(dt);
    // tangan
    for (const sisi of ['left', 'right']) { const K = this.ik[sisi]; K.w += (K.tuju - K.w) * Math.min(1, dt * 6.5); if (K.w > .004) this._ik(sisi, K); }
    this._jari(dt); this._muka(dt);
    if (this.selang > .05) { this.vrm.humanoid.update(); this.vrm.nodeConstraintManager?.update(); this._sp = 1; } else { if (this._sp) { this._sp = 0; this.akar.updateWorldMatrix(true, true); this.vrm.humanoid.update(); this.vrm.springBoneManager?.reset(); } this.vrm.update(dt); }
  }
  // Tapak kaki yang memijak lantai kekal di tempatnya (tidak menggelongsor): dikunci, badan bergerak di atasnya, kemudian kaki diangkat dan melangkah.
  _pijak(dt) {
    const boleh = !this.selang && !this.lena && !this.katil && /^(jalan|dengar|tunggu|cakap|regang|gelak)/.test(this.klip) && this.pudar > .6 && this.akar.visible;
    if (!boleh) { this._kk = null; return; } const KK = this._kk ??= { left: { k: 0, x: 0, z: 0, ox: 0, oz: 0 }, right: { k: 0, x: 0, z: 0, ox: 0, oz: 0 } }, s = this.akar.scale.x, had = .17 * s;
    for (const sisi of ['left', 'right']) {
      const K = KK[sisi], lain = KK[sisi === 'left' ? 'right' : 'left'], U = this.tulang[sisi + 'UpperLeg'], L = this.tulang[sisi + 'LowerLeg'], F = this.tulang[sisi + 'Foot']; U.updateWorldMatrix(true, true); const W = F.getWorldPosition(V()), h = (W.y - this.akar.position.y) / s - this.kakiY;
      if (K.k && (h > .072 || Math.hypot(K.x - W.x, K.z - W.z) > had)) { K.k = 0; K.a = Math.hypot(K.ox, K.oz); } else if (!K.k && h < .05 && Math.hypot(K.ox, K.oz) < .02 * s && !(lain.k === 0 && lain.a > .03 && Math.hypot(lain.ox, lain.oz) > .03)) { K.k = 1; K.x = W.x + K.ox; K.z = W.z + K.oz; K.a = 0; }
      if (K.k) { K.ox = K.x - W.x; K.oz = K.z - W.z; } else { const e = Math.exp(-dt * 11); K.ox *= e; K.oz *= e; }
      const o = Math.hypot(K.ox, K.oz); if (o < .002) continue; const naik = K.k || !K.a ? 0 : Math.sin(Math.min(1, o / K.a) * Math.PI) * Math.min(.07, K.a * .45) * (h < .05 ? 1 : 0);
      const S = U.getWorldPosition(V()), E = L.getWorldPosition(V()), qF = F.getWorldQuaternion(Q()), a = S.distanceTo(E), b = E.distanceTo(W), d0 = V(W.x + K.ox, W.y + naik * s, W.z + K.oz).sub(S), d = Math.min(d0.length(), a + b - .003), n = d0.normalize(), l = E.clone().sub(S).addScaledVector(this.arah(0, 0, 1, V()), .04), p = l.addScaledVector(n, -l.dot(n)).normalize(), cs = T.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
      const E2 = S.clone().addScaledVector(n, a * cs).addScaledVector(p, a * Math.sqrt(1 - cs * cs)), T2 = S.clone().addScaledVector(n, d); this._putar(U, E.clone().sub(S), E2.sub(S), 1); L.getWorldPosition(E); F.getWorldPosition(W); this._putar(L, W.sub(E), T2.sub(E), 1); L.getWorldQuaternion(_q2).invert(); F.quaternion.copy(_q2.multiply(qF)); F.updateWorldMatrix(false, true);
    }
  }
  // Mata bergerak dahulu sebelum kepala, dan sentiasa beralih sedikit seperti mata sebenar
  _mata(dt, ty, tp) {
    const E = this._em2 ??= { l: this.h.getNormalizedBoneNode('leftEye'), r: this.h.getNormalizedBoneNode('rightEye'), t: 0, sx: 0, sy: 0, x: 0, y: 0 }; if (!E.l || !E.r) return;
    if ((E.t -= dt) < 0) { const luas = this.khusyuk ? .03 : this.pandang ? .05 : .2; E.sx = (Math.random() - .5) * 2 * luas; E.sy = (Math.random() - .6) * luas; E.t = this.pandang ? .3 + Math.random() * 1.1 : .5 + Math.random() * 2.6; if (Math.abs(E.sx) > .13 && Math.random() < .5) this.kelip = Math.min(this.kelip, 0); }
    const gx = T.MathUtils.clamp((ty - this._yaw) * .8 + E.sx, -.42, .42), gy = T.MathUtils.clamp((tp - this._pit) * .7 + E.sy, -.26, .2), c = Math.min(1, dt * 26); E.x += (gx - E.x) * c; E.y += (gy - E.y) * c; E.l.rotation.set(E.y, E.x, 0); E.r.rotation.set(E.y, E.x, 0);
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
    if (this.bulat) this._O = this.bulat; this._bl = (this._bl || 0) + ((this.bulat ? 1 : 0) - (this._bl || 0)) * Math.min(1, dt * 9);
    for (const s of ['left', 'right']) {
      this._g[s] += (this.genggam[s] - this._g[s]) * Math.min(1, dt * 8); const g = this._g[s], tn = s === 'left' ? 1 : -1; let i = 0;
      for (const [n, j, r] of this.jari[s]) { let c = (this.tunjuk && s === 'right' && j === 'Index' ? .1 : g) * (r === 'Distal' ? .8 : 1.15); if (this.taip) c = .35 + (r === 'Proximal' ? Math.max(0, Math.sin(kedut.value * (9 + (i % 4) * 1.7) + i * 2.1 + (s === 'left' ? 0 : 1.3))) * .38 : .1); { const o = LENGK[j] ?? 0, st = this.taip || this.tunjuk ? 0 : 1; n.rotation.set(0, r === 'Proximal' ? tn * (o - .4) * -.28 * st * (g < .5 ? 1 : 0) : 0, tn * (c * (st ? (.72 + o * .75) * (r === 'Proximal' ? .85 : r === 'Distal' ? .95 : 1.55) : 1) + (st ? Math.sin(this.goyang * .6 + o * 3 + (s === 'left' ? 0 : 2)) * .025 : j === 'Little' ? .06 : 0))); } if (s === 'right' && this._bl > .01) n.rotation.z += (this._O.sudut.get(n) - n.rotation.z) * this._bl; i++; }
      this.jari[s].ibu.forEach((n, q) => { n.rotation.set(0, -tn * (g * (q ? .55 : .35) + (q ? .08 : .14)), 0); if (s === 'right' && this._bl > .01) n.quaternion.slerp(this._O.ibu[q], this._bl); });
    }
  }
  _muka(dt) {
    const e = this.vrm.expressionManager; if (!e) return; this.kelip -= dt; let kl = 0;
    if (this.lena) kl = 1; else if (this.kelip < 0) { const q = -this.kelip; kl = q < .07 ? q / .07 : q < .1 ? 1 : Math.max(0, 1 - (q - .1) / .14); if (q > .24) this.kelip = Math.random() < .14 ? .12 : 1.4 + Math.random() * 4.4; }
    let m = this.buka; if (this.cakap) { const S = this._suku ??= { t: 0, m: 0, o: 0, f: 2 }; S.f -= dt; if ((S.t -= dt) < 0) { const rehat = S.f < 0; if (S.f < -.35) S.f = 1.2 + Math.random() * 2.8; S.m = rehat ? 0 : Math.random() < .22 ? .06 : .16 + Math.random() * .34; S.o = Math.random() < .35 ? .8 : 0; S.t = .07 + Math.random() * .1; } m = Math.max(m, S.m); } if (this.kunyah) m = Math.max(m, (Math.sin(kedut.value * 9) * .5 + .5) * .22);
    if (this.lena) m = Math.max(0, Math.sin(this.nafas)) * .12;
    this._mulut += (m - this._mulut) * Math.min(1, dt * 18); this._oo = (this._oo || 0) + ((this.cakap ? this._suku.o : 0) - (this._oo || 0)) * Math.min(1, dt * 14); const oo = this._oo;
    e.setValue('aa', this._mulut * (1 - oo * .6)); e.setValue('ou', this._mulut * oo * .7);
    for (const x of ['happy', 'relaxed', 'sad', 'angry']) { const v = this._em[x] = (this._em[x] || 0) + ((this.emosi === x ? (x === 'happy' ? 1 : .55) : 0) - (this._em[x] || 0)) * Math.min(1, dt * 5); e.setValue(x, v); }
    e.setValue('blink', this._em.happy > .5 && !this.nyata ? 0 : kl);
  }
  buang() { this.akar.removeFromParent(); this.vrm.scene.traverse(o => { if (!o.isMesh) return; if (!dikongsi.has(o.geometry)) o.geometry.dispose(); o.skeleton?.dispose(); for (const m of [].concat(o.material)) m.dispose(); }); }
}
