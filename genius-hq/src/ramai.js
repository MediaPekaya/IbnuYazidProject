// Orang ramai: puluhan manusia sebenar dengan kos yang kecil. Setiap model dirakam sekali (kedudukan tulang bagi setiap gerakan, termasuk ayunan
// tudung dan kain) ke dalam satu gambar kecil, kemudian semua orang yang memakai model itu dilukis serentak oleh kad grafik.
// Dekat: bentuk penuh. Jauh: bentuk ringan. Tiada fail tambahan dimuat turun: model sama seperti pelawat.
import * as T from 'three';
import { Watak, KLIP, hiasNyata } from './rangka.js';
import { kerja } from './jimat.js';
const HH = .86, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// rakaman: [klip, kadar bingkai sesaat, paling banyak bingkai]
const RAKAM = { jalan: [30, 33], dengar: [10, 70], tunggu: [10, 70], cakap1: [12, 84], cakap2: [12, 84], gelak: [12, 50], duduk: [15, 40], dudukdiam: [10, 32], bangun: [15, 26], silang: [10, 14] };
const GL = `attribute vec4 skinIndex; attribute vec4 skinWeight; attribute vec3 aA; attribute vec4 aB; attribute vec3 aW; uniform highp sampler2D uTl; varying vec3 vTn; vec4 R0, R1, R2;
void tlg(float f, float w) { ivec4 b = ivec4(skinIndex + .5) * 3; int y = int(f + .5); for (int i = 0; i < 4; i++) { float q = (i == 0 ? skinWeight.x : i == 1 ? skinWeight.y : i == 2 ? skinWeight.z : skinWeight.w) * w; if (q < .002) continue; int x = i == 0 ? b.x : i == 1 ? b.y : i == 2 ? b.z : b.w; R0 += texelFetch(uTl, ivec2(x, y), 0) * q; R1 += texelFetch(uTl, ivec2(x + 1, y), 0) * q; R2 += texelFetch(uTl, ivec2(x + 2, y), 0) * q; } }
void pose() { R0 = R1 = R2 = vec4(0.); float k = 1. - aB.w; tlg(aA.x, k * (1. - aA.z)); tlg(aA.y, k * aA.z); if (aB.w > .003) { tlg(aB.x, aB.w * (1. - aB.z)); tlg(aB.y, aB.w * aB.z); } vTn = aW; }
vec3 kd(vec3 p) { vec4 q = vec4(p, 1.); return vec3(dot(R0, q), dot(R1, q), dot(R2, q)); } vec3 ar(vec3 n) { return normalize(vec3(dot(R0.xyz, n), dot(R1.xyz, n), dot(R2.xyz, n))); }\n`;
const suntik = s => { s.vertexShader = GL + s.vertexShader.replace('void main() {', 'void main() {\n pose();').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = ar(objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = kd(transformed);'); };
class Model {
  // rakam semua gerakan satu watak
  async bina(url, op, rehat) {
    const w = await Watak.cipta(url, op), s = w.akar; w.genggam.left = w.genggam.right = .3; w.khusyuk = true; s.visible = true; w.vrm.springBoneManager?.reset(); const M = []; s.updateMatrixWorld(true);
    s.traverse(o => { if (!o.isMesh) return; for (let p = o; p; p = p.parent) if (!p.visible) return; if (o.isSkinnedMesh) M.push(o); }); const rk = M[0].skeleton, nb = rk.bones.length, SK = [...new Set(M.map(m => m.skeleton))];
    const jum = Object.values(RAKAM).reduce((a, [, n]) => a + n, 0), D = SK.map(() => new Float32Array(nb * 12 * jum)), inv = new T.Matrix4(), m = new T.Matrix4(), tg = ['left', 'right'].map(q => w.h.getRawBoneNode(q + 'Hand')), v = V(); this.klip = {}; this.tangan = new Float32Array(jum * 3); this.pinggang = {}; let baris = 0;
    const simpan = () => { s.updateMatrixWorld(true); inv.copy(s.matrixWorld).invert(); SK.forEach((sk, j) => { const bd = M.find(q => q.skeleton === sk).bindMatrix, B = sk.bones; for (let i = 0; i < B.length; i++) { m.multiplyMatrices(inv, B[i].matrixWorld).multiply(sk.boneInverses[i]).multiply(bd); const e = m.elements, o = (baris * nb + i) * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) D[j][o + r * 4 + c] = e[c * 4 + r]; } }); v.setFromMatrixPosition(tg[1].matrixWorld).applyMatrix4(inv); this.tangan.set([v.x, v.y, v.z], baris * 3); baris++; };
    for (const k in RAKAM) {
      const [fps, had] = RAKAM[k], K = KLIP[k], n0 = Math.round(K.lama * fps), n = Math.min(had, n0), penuh = n0 <= had, jalan = k === 'jalan', sub = Math.round(30 / fps), dt = 1 / 30; s.position.set(0, 0, 0); s.rotation.set(0, 0, 0); w._kk = null; w.main(k, { pudar: 0, semula: true }); w.nafas = 0;
      const langkah = () => { if (jalan) s.position.z += K.v * HH * dt; w.maju(dt); }; if (K.ulang && penuh) for (let t = 0; t < K.lama * (jalan ? 3 : 1); t += dt) langkah(); w.t = 0; if (!jalan) for (let i = 0; i < 12; i++) { w.t = 0; w.maju(.0001 + dt); } w.t = 0; w.nafas = 0;
      this.klip[k] = { o: baris, n, lama: n / fps, ulang: K.ulang, balik: K.ulang && !penuh }; for (let i = 0; i < n; i++) { simpan(); for (let q = 0; q < sub; q++) langkah(); if (i % 12 === 11) await rehat?.(); } this.pinggang[k] = [w.pinggang().x - s.position.x, w.pp.y * HH, w.pinggang().z - s.position.z];
    }
    const TX = D.map(d => { const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = T.DataUtils.toHalfFloat(d[i]); const t = new T.DataTexture(h, nb * 3, jum, T.RGBAFormat, T.HalfFloatType); t.needsUpdate = true; return t; });
    // satukan bentuk ikut bahan
    const G = new Map(); for (const o of M) { const g = o.geometry, mt = [].concat(o.material)[0], kn = mt.name + '|' + (mt.map?.uuid || '') + SK.indexOf(o.skeleton); (G.get(kn) || G.set(kn, { mt, sk: SK.indexOf(o.skeleton), L: [] }).get(kn)).L.push(g); } this.bahagian = [];
    for (const { mt, sk, L } of G.values()) {
      const n = L.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Float32Array(n * 4), W = new Float32Array(n * 4), X = []; let o = 0;
      for (const g of L) { const A = g.attributes, c = A.position.count; for (let i = 0; i < c; i++) { const q = o + i; P.set([A.position.getX(i), A.position.getY(i), A.position.getZ(i)], q * 3); N.set([A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)], q * 3); if (A.uv) U.set([A.uv.getX(i), A.uv.getY(i)], q * 2); const ws = [A.skinWeight.getX(i), A.skinWeight.getY(i), A.skinWeight.getZ(i), A.skinWeight.getW(i)], j = ws[0] + ws[1] + ws[2] + ws[3] || 1; I.set([A.skinIndex.getX(i), A.skinIndex.getY(i), A.skinIndex.getZ(i), A.skinIndex.getW(i)], q * 4); W.set(ws.map(x => x / j), q * 4); } const ix = g.index; for (let i = 0; i < ix.count; i++) X.push(ix.getX(i) + o); o += c; }
      const B = new T.BufferGeometry(); for (const [k, a, w2] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['skinIndex', I, 4], ['skinWeight', W, 4]]) B.setAttribute(k, new T.BufferAttribute(a, w2)); B.setIndex(n < 65535 ? new T.Uint16BufferAttribute(X, 1) : new T.Uint32BufferAttribute(X, 1)); B.boundingSphere = new T.Sphere(V(0, .9, 0), 1.4); await rehat?.();
      const kecil = /Muka|Rambut|Kopiah/.test(mt.name) ? .03 : .045, R = (await kerja(B, [kecil / w.skala]).catch(() => []))[0]; this.bahagian.push({ bahan: this.bahan(mt, TX[sk], op.nama || url.split('/').pop().split('.')[0], w.kibar), dalam: this.dalam(mt, TX[sk]), G: [B, R || B] });
    }
    this.skala = w.skala; this.url = url; this.tenang = M.some(o => o.name.startsWith('Pelitup') || [].concat(o.material)[0].name === 'Pelitup'); return this;
  }
  bahan(mt, tx, nama, kibar) {
    const m = mt.clone(); m.name = mt.name; m.onBeforeCompile = Object.getPrototypeOf(m).onBeforeCompile; hiasNyata(m, { value: .006 }, null, { value: 1e6, paksi: { value: new T.Vector2(1, 0) } }, nama); const dulu = m.onBeforeCompile, kunci = m.customProgramCacheKey.call(m), kain = /Baju|Tudung|Telekung|Pelitup/.test(mt.name); m.customProgramCacheKey = () => 'ramai' + kain + kunci;
    m.onBeforeCompile = (s, r) => { dulu.call(m, s, r); s.uniforms.uTl = { value: tx }; suntik(s); if (kain) s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vTn;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 c0 = diffuseColor.rgb; float kulit = step(c0.g * 1.45, c0.r) * step(c0.b * 1.12, c0.g) * step(.13, c0.r); diffuseColor.rgb = mix(c0 * vTn, c0, kulit); }'); }; m.needsUpdate = true; return m;
  }
  dalam(mt, tx) { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mt.alphaTest ? mt.map : null, alphaTest: mt.alphaTest }); m.onBeforeCompile = s => { s.uniforms.uTl = { value: tx }; suntik(s); }; m.customProgramCacheKey = () => 'ramaiD'; return m; }
  // bingkai rakaman pada masa t: tulis [bingkai a, bingkai b, campuran]
  bingkai(k, t, o) { const K = this.klip[k]; let f = t / K.lama * K.n; if (K.ulang && !K.balik) { f = ((f % K.n) + K.n) % K.n; const i = Math.floor(f) % K.n; o[0] = K.o + i; o[1] = K.o + (i + 1) % K.n; o[2] = f - Math.floor(f); return o; } if (K.balik) { const p = 2 * (K.n - 1); f = f % p; if (f > K.n - 1) f = p - f; } f = Math.max(0, Math.min(K.n - 1.001, f)); const i = Math.floor(f); o[0] = K.o + i; o[1] = K.o + i + 1; o[2] = f - i; return o; }
}
export class Ramai {
  constructor(g, had = 60) { this.g = g; this.had = had; this.model = []; this.a = [0, 0, 0]; this.b = [0, 0, 0]; this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.Y = V(0, 1, 0); this.p = V(); this.s = V(); this.F = new T.Frustum(); this.bo = new T.Sphere(V(), 1.3); this.pj = new T.Matrix4(); }
  async tambah(url, op, rehat) {
    const M = await new Model().bina(url, op, rehat), h = this.had; M.L = [0, 1].map(l => { const A = new T.InstancedBufferAttribute(new Float32Array(h * 3), 3), B = new T.InstancedBufferAttribute(new Float32Array(h * 4), 4), W = new T.InstancedBufferAttribute(new Float32Array(h * 3), 3), I = new T.InstancedBufferAttribute(new Float32Array(h * 16), 16); for (const q of [A, B, W, I]) q.setUsage(T.DynamicDrawUsage);
      const J = M.bahagian.map(b => { const g = b.G[l]; g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aW', W); const im = new T.InstancedMesh(g, b.bahan, 1); im.instanceMatrix = I; im.count = 0; im.visible = false; im.frustumCulled = false; im.castShadow = !l; im.receiveShadow = true; im.customDepthMaterial = b.dalam; im.userData.gerak = 1; this.g.add(im); return im; }); return { A, B, W, I, J, n: 0 }; }); return M;
  }
  // semua bentuk dengan satu orang di dalamnya, supaya bahan boleh disiapkan awal
  sedia(M, f) { for (const l of M.L) for (const j of l.J) { j.count = 1; j.visible = true; } return Promise.resolve(f()).finally(() => { for (const l of M.L) for (const j of l.J) { j.count = 0; j.visible = false; } }); }
  // O: senarai orang { M, pos, r, skala, klip, t, klip0, t0, pudar, warna }
  lukis(O, cam, dekat, jauh) {
    this.F.setFromProjectionMatrix(this.pj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const c = cam.position, z = 30 / cam.fov; for (const M of this.model) for (const l of M.L) l.n = 0;
    for (const o of O) { o.tampak = false; if (!o.ada) continue; const d = c.distanceTo(o.pos) / Math.max(1, z); if (d > jauh) continue; this.bo.center.copy(o.pos); this.bo.center.y += .9; if (!this.F.intersectsSphere(this.bo) && d > 14) continue; o.tampak = true; const M = o.M, l = M.L[d < dekat ? 0 : 1]; if (l.n >= this.had) continue; const i = l.n++;
      this.m.compose(this.p.copy(o.pos), this.q.setFromAxisAngle(this.Y, o.r), this.s.setScalar(o.skala)); this.m.toArray(l.I.array, i * 16); M.bingkai(o.klip, o.t, this.a); l.A.array.set(this.a, i * 3); const w = 1 - o.pudar; if (w > .003 && o.klip0) { M.bingkai(o.klip0, o.t0, this.b); l.B.array.set(this.b, i * 4); l.B.array[i * 4 + 3] = w * w * (3 - 2 * w); } else l.B.array[i * 4 + 3] = 0; l.W.array.set(o.warna, i * 3); }
    for (const M of this.model) for (const l of M.L) for (const j of l.J) { j.count = l.n; if ((j.visible = l.n > 0)) { l.I.needsUpdate = l.A.needsUpdate = l.B.needsUpdate = l.W.needsUpdate = true; } }
  }
  // tempat tangan kanan (ruang badan) untuk barang yang dijinjing
  tangan(o, v) { this.pos3 ??= [0, 0, 0]; o.M.bingkai(o.klip, o.t, this.pos3); const T_ = o.M.tangan, [a, b, u] = this.pos3; v.set(T_[a * 3] * (1 - u) + T_[b * 3] * u, T_[a * 3 + 1] * (1 - u) + T_[b * 3 + 1] * u, T_[a * 3 + 2] * (1 - u) + T_[b * 3 + 2] * u); return v.multiplyScalar(o.skala).applyAxisAngle(this.Y, o.r).add(o.pos); }
}
