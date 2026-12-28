// Jimat: enjin lukisan supaya zoom, pusing dan terbang kekal licin di semua peranti tanpa mengubah rupa.
//  Bayang   : bayang benda yang tidak bergerak disimpan dan dibina semula sedikit demi sedikit; hanya yang bergerak dilukis setiap kali.
//  Jimat    : benda yang lebih kecil daripada sebutir piksel tidak dilukis, dan bentuk yang jauh memakai bentuk ringan yang nampak sama.
//  Taburan  : pokok, bangsal dan kereta yang berulang dilukis dengan beberapa arahan sahaja, hanya yang ada dalam pandangan.
import * as T from 'three';
const semuaNampak = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, bilTri = g => ((g.index ? g.index.count : g.attributes.position?.count || 0) / 3) | 0, v = new T.Vector3(), M4 = new T.Matrix4();

// bentuk ringan: bucu dikumpulkan ikut petak sebesar `sel`; segi tiga yang menjadi garis dibuang. Berhenti sebentar setiap beberapa milisaat.
export function* bentukRingan(g, sel, skala = 1) {
  const p = g.attributes.position, I = g.index?.array, n = I ? I.length : p.count, A = p.array, st = p.isInterleavedBufferAttribute ? 0 : p.itemSize; if (!st || p.normalized) return null; const s = skala / sel, H = new Map(), id = new Int32Array(p.count), S = []; let t = performance.now();
  g.boundingBox || g.computeBoundingBox(); const b = g.boundingBox.min, nx = Math.ceil((g.boundingBox.max.x - b.x) * s) + 3, ny = Math.ceil((g.boundingBox.max.y - b.y) * s) + 3;
  for (let i = 0; i < p.count; i++) { const x = A[i * st], y = A[i * st + 1], z = A[i * st + 2], k = Math.round((x - b.x) * s) + nx * (Math.round((y - b.y) * s) + ny * Math.round((z - b.z) * s)); let q = H.get(k); if (q === undefined) { H.set(k, q = S.length / 4); S.push(0, 0, 0, 0); } q *= 4; S[q] += x; S[q + 1] += y; S[q + 2] += z; S[q + 3]++; id[i] = q; if (!(i & 2047) && performance.now() - t > 5) { yield; t = performance.now(); } }
  const K = []; for (let i = 0; i < n; i += 3) { const a = I ? I[i] : i, c = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; if (id[a] !== id[c] && id[c] !== id[d] && id[a] !== id[d]) K.push(a, c, d); if (!(i & 4095) && performance.now() - t > 5) { yield; t = performance.now(); } }
  if (K.length > n * .72) return null; // tidak berbaloi
  const G = new T.BufferGeometry(), peta = new Int32Array(p.count).fill(-1), L = [], ix = new Uint32Array(K.length); for (let i = 0; i < K.length; i++) { let q = peta[K[i]]; if (q < 0) { q = peta[K[i]] = L.length; L.push(K[i]); } ix[i] = q; }
  for (const nm in g.attributes) { const a = g.attributes[nm]; if (a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute) return null; const w = a.itemSize, B = new a.array.constructor(L.length * w); if (nm === 'position') for (let i = 0; i < L.length; i++) { const q = id[L[i]], m = S[q + 3]; B[i * 3] = S[q] / m; B[i * 3 + 1] = S[q + 1] / m; B[i * 3 + 2] = S[q + 2] / m; } else for (let i = 0; i < L.length; i++) for (let j = 0; j < w; j++) B[i * w + j] = a.array[L[i] * w + j]; G.setAttribute(nm, new T.BufferAttribute(B, w, a.normalized)); if (performance.now() - t > 5) { yield; t = performance.now(); } }
  G.setIndex(new T.BufferAttribute(L.length < 65535 ? new Uint16Array(ix) : ix, 1)); G.boundingSphere = g.boundingSphere?.clone() || null; G.boundingBox = g.boundingBox.clone(); return G;
}

// ---- kedudukan: hanya kumpulan yang sedang bergerak dikira setiap bingkai; yang diam disemak bergilir (setiap 6 bingkai)
// Benda yang baru dimasukkan ke dalam babak dikira terus. Bilangan perubahan susunan babak disimpan dalam SUSUN.n
export const SUSUN = { n: 0 }; { const P = T.Object3D.prototype, a = P.add, r = P.remove; P.add = function (...o) { SUSUN.n++; return a.apply(this, o); }; P.remove = function (...o) { SUSUN.n++; return r.apply(this, o); }; }
export function pasangMatriks(sc) {
  const asal = sc.updateMatrixWorld, U = [], I = []; let n = -1, f = 0, tSusun = 0, tangguh = 0; const e0 = new Float64Array(16);
  const jumlah = o => { let k = 1; for (const c of o.children) k += jumlah(c); return k; }, tanda = o => { let h = 0; const j = q => { const e = q.matrixWorld.elements; h += e[0] * 1.13 + e[2] * 2.71 + e[5] * 3.37 + e[10] * .73 + e[12] * 5.11 + e[13] * 7.93 + e[14] * 9.17; for (const c of q.children) j(c); }; j(o); return h; };
  const susun = () => { U.length = I.length = 0; const j = (o, pi) => { const k = jumlah(o); if (k <= 260 || o.userData.orang) { U.push({ o, pi, h: tanda(o), t: 0, v: o.visible, s: U.length % 6, orang: o.userData.orang }); return; } const q = { o, pi, u: 0 }; I.push(q); for (const c of o.children) j(c, q); }; const q = { o: sc, pi: null, u: 0 }; I.push(q); for (const c of sc.children) j(c, q); };
  sc.updateMatrixWorld = function (paksa) {
    const t = performance.now(); if (paksa || this.penuhMatriks || n !== SUSUN.n) { asal.call(sc, paksa); if (n !== SUSUN.n) { n = SUSUN.n; tangguh = 1; tSusun = t; } if (tangguh && t - tSusun < 700) return; } if (tangguh) { if (t - tSusun < 700) { asal.call(sc); return; } tangguh = 0; susun(); }
    f++; for (const q of I) { const { o, pi } = q; if (o.matrixAutoUpdate) o.updateMatrix(); const e = o.matrixWorld.elements; e0.set(e); if (pi) o.matrixWorld.multiplyMatrices(pi.o.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); o.matrixWorldNeedsUpdate = false; q.u = 0; for (let i = 0; i < 16; i++) if (e[i] !== e0[i]) { q.u = 1; break; } }
    for (const u of U) { const { o } = u; if (u.orang) { o.updateMatrixWorld(u.pi.u === 1); continue; } const w = f % 6 === u.s, tukar = o.visible !== u.v; if (!(w || tukar || u.pi.u || f < u.t)) continue; u.v = o.visible; o.updateMatrixWorld(u.pi.u === 1); if (w || tukar) { const h = tanda(o); if (h !== u.h) { u.h = h; u.t = f + 90; } } }
  };
}

// ---- bayang
export class Bayang {
  constructor(pr, m, { ringan = 0, segera = 0 } = {}) {
    this.pr = pr; this.m = m; this.segera = segera; this.n = ringan ? 2048 : 3072; m.shadow.mapSize.set(this.n, this.n); m.shadow.radius *= this.n / 4096; m.shadow.normalBias *= ringan ? 1.5 : 1.15; const buat = () => { const t = new T.WebGLRenderTarget(this.n, this.n, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); t.texture.name = 'bayang'; return t; };
    this.S = [buat(), buat()]; this.D = buat(); this.depan = null; this.bina = null; this.mahu = null; this.rekod = new Map(); this.gerak = new Set(); this.kotor = 0; this.akhirBina = 0; this.tImbas = -1e9; this.tGerak = 0; this.jarak = 60; this.diam = 1; this.arah = m.position.clone().normalize(); this.F = new T.Frustum(); this.b = new T.Sphere(); this.bil = 0;
    const s = pr.shadowMap; this.asal = s.render; s.render = (L, sc, cam) => this.jalan(L, sc, cam);
  }
  // tempat yang perlu dilindungi bayang. Semasa kamera bergerak liputannya longgar supaya tidak dibina semula berulang kali
  ikut(f, jarak, diam) {
    this.jarak = jarak; this.diam = diam; const q = [9, 14, 22, 34, 50, 74, 110, 150], ideal = Math.min(150, jarak * .56), p = this.bina?.p || this.depan?.p, d = p ? Math.hypot(p.x - f.x, p.z - f.z) : 1e9; if (p && (diam ? ideal <= p.R * 1.01 && ideal > p.R * .5 && d < p.R * .16 : ideal < p.R * 1.5 && ideal > p.R * .28 && d < p.R * .42)) return;
    const R = q.find(x => x >= ideal * (diam ? 1 : 1.25)) || 150, g = R * 2 / 4096 * 16; if (p && p.R === R && d < R * .16) return; this.mahu = { a: this.arah.clone(), x: Math.round(f.x / g) * g, z: Math.round(f.z / g) * g, R, d };
  }
  matahari(a) { this.arah.copy(a); const p = this.mahu || this.bina?.p || this.depan?.p; if (p) this.mahu = { ...p, a: a.clone(), d: 0 }; }
  letak(p) { const { m } = this, c = m.shadow.camera; if (c.right !== p.R) { c.left = c.bottom = -p.R; c.right = c.top = p.R; c.updateProjectionMatrix(); } m.target.position.set(p.x, 0, p.z); m.position.copy(m.target.position).addScaledVector(p.a, 130); m.updateMatrixWorld(); m.target.updateMatrixWorld(); m.shadow.updateMatrices(m); }
  imbas(sc, t) {
    this.tImbas = t; const R = this.rekod; for (const r of R.values()) r.ada = 0;
    sc.traverse(o => { if (!o.isMesh || !o.castShadow && !o.userData.bayangAsal || !o.geometry?.attributes.position) return; let r = R.get(o); if (!r) { R.set(o, r = { o, e: new Float32Array(7), kali: 0, t: -1e9, nampak: 0, dalam: 0 }); this.tanda(r); if (o.isSkinnedMesh || o.userData.gerak) this.gerak.add(r); else this.kotor = 1; } r.ada = 1; });
    for (const [o, r] of R) if (!r.ada) { R.delete(o); this.gerak.delete(r); if (r.dalam) this.kotor = 1; }
  }
  tanda(r) { const a = r.o.matrixWorld.elements, e = r.e; e[0] = a[0]; e[1] = a[2]; e[2] = a[5]; e[3] = a[12]; e[4] = a[13]; e[5] = a[14]; e[6] = r.o.isInstancedMesh ? r.o.instanceMatrix.version + r.o.count * 1e4 : 0; }
  semak(t) { // apa yang bergerak sejak bingkai lepas dipindahkan ke kumpulan bergerak
    for (const r of this.rekod.values()) { if (r.o.isSkinnedMesh) continue; const a = r.o.matrixWorld.elements, e = r.e; if (Math.abs(e[0] - a[0]) + Math.abs(e[1] - a[2]) + Math.abs(e[2] - a[5]) + Math.abs(e[3] - a[12]) + Math.abs(e[4] - a[13]) + Math.abs(e[5] - a[14]) < 2e-4 && (!r.o.isInstancedMesh || e[6] === Math.fround(r.o.instanceMatrix.version + r.o.count * 1e4))) continue; this.tanda(r); r.t = t; if (!this.gerak.has(r)) { r.kali++; this.gerak.add(r); if (r.dalam) this.kotor = 1; } }
    for (const r of this.gerak) if (r.kali < 3 && !r.o.isSkinnedMesh && !r.o.userData.gerak && t - r.t > 5000) this.gerak.delete(r), this.kotor = 1;
  }
  jalan(L, sc, cam) {
    const s = this.pr.shadowMap; if (!s.enabled || !s.autoUpdate && !s.needsUpdate) return; if (!L.includes(this.m) || !this.mahu && !this.depan) return this.asal.call(s, L, sc, cam); s.needsUpdate = false;
    const t = performance.now(), sg = this.segera || !this.depan || this.mahu && (this.mahu.d > this.depan.p.R * 1.6 || this.mahu.R > this.depan.p.R * 2.6 && this.diam); if (this.nS !== SUSUN.n && (t - this.tImbas > 5000 || this.diam && t - this.tImbas > 900) || !this.rekod.size || sg && this.segera) { this.nS = SUSUN.n; this.imbas(sc, t); } this.semak(t);
    if (!this.bina && t - this.akhirBina > 260) { let ubah = 0; for (const r of this.rekod.values()) if (r.dalam && !this.gerak.has(r) && semuaNampak(r.o) !== !!r.nampak) { ubah = 1; break; } if (ubah) this.kotor = 1; }
    if (this.mahu && !(this.bina && this.bina.i > 0 && !sg) || !this.bina && this.kotor && (this.segera || t - this.akhirBina > 900)) { const p = this.mahu || this.depan.p; this.mahu = null; this.kotor = 0; this.mulaBina(p); }
    let tukar = 0; const au = s.autoUpdate; if (this.bina) { do this.sepotong(L, sc, cam); while (sg && this.bina.i < this.bina.L.length); if (this.bina.i >= this.bina.L.length) { this.depan = this.bina; this.bina = null; this.akhirBina = t; tukar = 1; } this.letak(this.depan.p); }
    const j = this.jarak, sel = j < 45 ? 0 : j < 110 ? 28 : j < 200 ? 60 : 1e9, m = this.m;
    if (tukar || t - this.tGerak >= sel) { this.tGerak = t; const G = []; if (j < 200 || this.segera) { this.F.setFromProjectionMatrix(M4.multiplyMatrices(m.shadow.camera.projectionMatrix, m.shadow.camera.matrixWorldInverse)); for (const r of this.gerak) { const o = r.o; if (!o.castShadow || !semuaNampak(o)) continue; if (o.isSkinnedMesh) { this.b.center.setFromMatrixPosition(o.skeleton.bones[0].matrixWorld); this.b.radius = 2.5; if (!this.F.intersectsSphere(this.b)) continue; } G.push(o); } }
      if (G.length) { this.salin(this.depan.S, this.D); m.shadow.map = this.D; this.lukis(G, sc, cam, false); this.kini = this.D; } else this.kini = this.depan.S; }
    m.shadow.map = this.kini || this.depan.S; s.autoUpdate = au;
  }
  mulaBina(p) {
    const S = this.S.find(x => x !== this.depan?.S); this.bina = { p, S, i: 0, L: [] }; this.letak(p); this.F.setFromProjectionMatrix(M4.multiplyMatrices(this.m.shadow.camera.projectionMatrix, this.m.shadow.camera.matrixWorldInverse)); const L = this.bina.L, had = p.R * .0035;
    for (const r of this.rekod.values()) { r.dalam = 0; r.nampak = semuaNampak(r.o); if (this.gerak.has(r) || !r.ada && r.ada !== undefined) continue; const o = r.o, q = o.isInstancedMesh ? (o.boundingSphere || o.computeBoundingSphere(), o.boundingSphere) : (o.geometry.boundingSphere || o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); this.b.copy(q).applyMatrix4(o.matrixWorld); if (o.frustumCulled && !this.F.intersectsSphere(this.b)) continue; if (this.b.radius < had && !o.isInstancedMesh) continue; r.dalam = 1; if (r.nampak) L.push(o); }
    if (this.depan) this.letak(this.depan.p);
  }
  sepotong(L, sc, cam) { const B = this.bina, G = []; let tri = 0; while (B.i < B.L.length && G.length < 70 && tri < 260000) { const o = B.L[B.i++]; if (!o.parent) continue; const jauh = B.p.R >= 74 && o.userData.lodBayang; tri += bilTri(jauh || o.geometry) * (o.isInstancedMesh ? o.count : 1); G.push(o); } this.letak(B.p); this.m.shadow.map = B.S; this.lukis(G, sc, cam, !B.mula, B.p.R >= 74); B.mula = 1; }
  lukis(G, sc, cam, bersih, ringan) { // panggil pelukis bayang asal dengan senarai sendiri
    const pr = this.pr, s = pr.shadowMap, cl = pr.clear, mk = [], tutup = []; s.needsUpdate = true; if (!bersih) pr.clear = () => { }; for (const o of G) { mk.push(o.layers.mask, o.geometry, o.children); o.layers.mask = 1; o.children = []; if (ringan && o.userData.lodBayang) o.geometry = o.userData.lodBayang; if (!o.castShadow) { o.castShadow = true; tutup.push(o); } }
    try { this.asal.call(s, [this.m], { visible: true, layers: sc.layers, children: G }, cam); } finally { pr.clear = cl; G.forEach((o, i) => { o.layers.mask = mk[i * 3]; o.geometry = mk[i * 3 + 1]; o.children = mk[i * 3 + 2]; }); for (const o of tutup) o.castShadow = false; }
  }
  salin(a, b) { const { pr } = this, gl = pr.getContext(), P = pr.properties, st = pr.state, l = pr.getRenderTarget(); if (!P.get(b).__webglFramebuffer) pr.initRenderTarget(b); st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(a).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(b).__webglFramebuffer); st.buffers.color.setMask(true); st.buffers.depth.setMask(true); gl.blitFramebuffer(0, 0, this.n, this.n, 0, 0, this.n, this.n, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null); pr.setRenderTarget(l); }
}

// ---- benda berulang yang tidak bergerak: satu arahan lukis setiap bentuk, hanya yang nampak
export class Taburan {
  // asal: beberapa InstancedMesh yang berkongsi susunan (contoh daun dan batang). kecil: berapa kali jejarinya baru ia terlalu kecil untuk dilihat
  constructor(induk, asal, { kecil = 1e9, dekat = 0 } = {}) {
    this.asal = asal; this.kecil = kecil; this.dekat = dekat; const A = asal[0]; this.n = asal.reduce((a, q) => a + (q.userData.bahagian ? 0 : q.count), 0); this.P = []; this.bit = new Uint8Array(this.n).fill(9); this.W = new Float32Array(this.n * 16); this.C = A.instanceColor ? new Float32Array(this.n * 3) : null; this.S = new Float32Array(this.n * 4);
    for (const q of asal) { q.userData.bayangAsal = 1; q.layers.mask = 0; } this.isi();
    const bentuk = new Map(); for (const q of asal) bentuk.set(q.geometry, q); this.set = [this.kumpulan(induk, [...bentuk.values()], 0), null]; this.induk = induk; this.t = 0;
  }
  isi() {
    this.ver = this.versi(); let k = 0; const s = new T.Sphere(); for (const q of this.asal) { if (q.userData.bahagian) continue; q.updateWorldMatrix(true, false); const ada = semuaNampak(q); q.geometry.boundingSphere || q.geometry.computeBoundingSphere(); for (let i = 0; i < q.count; i++, k++) { q.getMatrixAt(i, M4); M4.premultiply(q.matrixWorld); this.W.set(M4.elements, k * 16); if (this.C && q.instanceColor) this.C.set(q.instanceColor.array.subarray(i * 3, i * 3 + 3), k * 3); s.copy(q.geometry.boundingSphere).applyMatrix4(M4); this.S.set([s.center.x, s.center.y, s.center.z, ada && s.radius > 1e-4 ? s.radius : -1e9], k * 4); } } this.bit.fill(9);
  }
  versi() { let a = 0; for (const q of this.asal) if (!q.userData.bahagian) a += q.instanceMatrix.version * 7 + (q.instanceColor?.version || 0) * 13 + (semuaNampak(q) ? 1e5 : 0) + q.count * 1e6; return a; }
  kumpulan(induk, Q, jauh) { const im = new T.InstancedBufferAttribute(new Float32Array(this.n * 16), 16), ic = this.C && new T.InstancedBufferAttribute(new Float32Array(this.n * 3), 3); im.setUsage(T.DynamicDrawUsage); const L = Q.map(q => { const m = new T.InstancedMesh(jauh ? q.userData.lod[jauh - 1] || q.geometry : q.geometry, q.material, 1); m.instanceMatrix = im; if (ic) m.instanceColor = ic; m.count = 0; m.visible = false; m.frustumCulled = false; m.receiveShadow = q.receiveShadow; m.castShadow = false; m.userData.taburan = 1; m.renderOrder = q.renderOrder; m.matrixAutoUpdate = false; induk.add(m); return m; }); return { im, ic, L, n: 0 }; }
  siapJauh() { const Q = [], ada = new Set(); for (const q of this.asal) if (!ada.has(q.geometry)) { ada.add(q.geometry); Q.push(q); } this.set[1] = this.kumpulan(this.induk, Q, 1); this.bit.fill(9); }
  kemas(P, c, t) { // P: enam satah pandangan (dilonggarkan)
    if (this.ver !== this.versi()) this.isi();
    const { S, bit, n } = this, J = this.set[1] ? this.dekat : 1e9; let baru = 0, hilang = 0; for (let i = 0; i < n; i++) { const o = i * 4, x = S[o], y = S[o + 1], z = S[o + 2], r = S[o + 3]; let b = 1; for (let k = 0; k < 24; k += 4) if (P[k] * x + P[k + 1] * y + P[k + 2] * z + P[k + 3] < -r) { b = 0; break; } if (b) { const d = Math.hypot(x - c.x, y - c.y, z - c.z) - r; b = d > this.kecil * r * (bit[i] ? 1.06 : 1) ? 0 : d > J * (bit[i] === 1 ? 1.08 : 1) ? 2 : 1; } if (b !== bit[i]) { if (b) baru = 1; else hilang = 1; bit[i] = b; } }
    if (!baru && !(hilang && t - this.t > 500) && !(this.lewat && t - this.t > 500)) { this.lewat ||= hilang; return; } this.t = t; this.lewat = 0; for (const s of [0, 1]) { const q = this.set[s]; if (!q) continue; const a = q.im.array, c2 = q.ic?.array; let m = 0; for (let i = 0; i < n; i++) if (bit[i] === s + 1) { a.set(this.W.subarray(i * 16, i * 16 + 16), m * 16); if (c2) c2.set(this.C.subarray(i * 3, i * 3 + 3), m * 3); m++; } if (m) { q.im.clearUpdateRanges(); q.im.addUpdateRange(0, m * 16); q.im.needsUpdate = true; if (q.ic) { q.ic.clearUpdateRanges(); q.ic.addUpdateRange(0, m * 3); q.ic.needsUpdate = true; } } for (const x of q.L) { x.count = m; x.visible = m > 0; } }
  }
}

// ---- pengurus
export class Jimat {
  constructor(sc, { ringan = 0 } = {}) { this.sc = sc; this.r = ringan; this.R = new Map(); this.T = []; this.tI = -1e9; this.t = 0; this.pc = new T.Vector3(1e9, 0, 0); this.pq = new T.Quaternion(); this.F = new T.Frustum(); this.P = new Float32Array(24); this.K = []; this.tahap = ringan ? [[70, .07], [190, .18]] : [[125, .06], [300, .15]]; this.dalam = []; this.hidup = true; this.lod = 0; this.kota = null; this.segera = 0; }
  tabur(t) { this.T.push(t); return t; }
  imbas(t) {
    this.tI = t; const R = this.R; for (const r of R.values()) r.ada = 0; const jalan = (o, gerak) => { gerak ||= !!o.userData.orang; if (o.isMesh && !o.isSkinnedMesh && !o.userData.taburan && !o.userData.bayangAsal && o.frustumCulled && o.geometry?.attributes.position) { let r = R.get(o); if (!r) { R.set(o, r = { o, g: o.geometry, L: [], c: new T.Vector3(), r: 0, x: 0, dalam: 0, gerak, tahap: 0, x0: NaN, y0: 0 }); this.ukur(r); const n = bilTri(o.geometry); if (n > 5000 && !gerak && !Array.isArray(o.material) && !o.morphTargetInfluences) this.K.push(r); } r.ada = 1; } if (o !== this.kota) for (const c of [...o.children]) jalan(c, gerak); }; jalan(this.sc, false);
    this.lagi = 0; for (const r of R.values()) { const o = r.o; if (!o.isInstancedMesh || r.tolak || o.count < 2 || bilTri(o.geometry) * o.count < 2e4 || !r.g.boundingSphere && !r.g.attributes.position) continue; const ver = o.instanceMatrix.version; if (r.ver !== ver) { r.ver = ver; r.tv = t; r.ub = (r.ub || 0) + 1; if (r.ub > 6) r.tolak = 1; this.lagi = 1; continue; } if (t - r.tv < 2500 && !this.segera) { this.lagi = 1; continue; } this.T.push(new Taburan(o.parent, [o], { dekat: this.tahap[0][0] * .8 })); r.ada = 0; o.layers.mask = 0; if (this.ulang) { const f = this.ulang; this.ulang = null; setTimeout(f, 1500); } } for (const [o, r] of R) if (!r.ada) R.delete(o);
  }
  ukur(r) { const { o } = r; if (o.geometry !== r.g && !r.L.includes(o.geometry)) { r.g = o.geometry; r.L = []; r.tahap = 0; } if (o.isInstancedMesh && o.instanceMatrix.version !== r.v0) o.computeBoundingSphere(); const s = o.isInstancedMesh ? (o.boundingSphere || o.computeBoundingSphere(), o.boundingSphere) : (r.g.boundingSphere || r.g.computeBoundingSphere(), r.g.boundingSphere), e = o.matrixWorld.elements; r.c.copy(s.center).applyMatrix4(o.matrixWorld); r.k = o.matrixWorld.getMaxScaleOnAxis(); r.r = s.radius * r.k; r.x0 = e[12]; r.y0 = e[14]; r.z0 = e[13]; r.s0 = e[0] + e[5] * 3 + e[2]; r.v0 = o.isInstancedMesh ? o.instanceMatrix.version : 0; r.g0 = o.geometry; r.dalam = 0; for (const q of this.dalam) if (r.c.x > q.x1 && r.c.x < q.x2 && r.c.z > q.z1 && r.c.z < q.z2 && r.c.y < q.y && r.r < 7) r.dalam = 1; }
  // dipanggil sebelum setiap lukisan
  lukis(cam, tinggi) {
    const t = performance.now(), c = cam.position; if (t - this.tI > (this.lagi || this.nS !== SUSUN.n ? this.diam ? 1200 : 5000 : 2e4) || this.segera && t - this.tI > 1500 || this.tI < 0) { this.nS = SUSUN.n; this.imbas(t); } const gerak = this.pc.distanceToSquared(c) > .0004 || this.pq.angleTo(cam.quaternion) > 2e-4; this.diam = !gerak; if (!gerak && t - this.t < 250) return; this.t = t; this.pc.copy(c); this.pq.copy(cam.quaternion);
    this.F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.F.planes.forEach((q, i) => { this.P[i * 4] = q.normal.x; this.P[i * 4 + 1] = q.normal.y; this.P[i * 4 + 2] = q.normal.z; this.P[i * 4 + 3] = q.constant + 2.5; }); for (const q of this.T) q.kemas(this.P, c, t);
    const px = tinggi / (2 * Math.tan(cam.fov * Math.PI / 360)), H = this.hidup ? 1.3 * tinggi / 900 : -1, D = this.hidup ? 8 * tinggi / 900 : -1; // jejari dalam piksel skrin
    for (const r of this.R.values()) { const o = r.o, e = o.matrixWorld.elements; if (e[12] !== r.x0 || e[14] !== r.y0 || e[13] !== r.z0 || e[0] + e[5] * 3 + e[2] !== r.s0 || o.isInstancedMesh && o.instanceMatrix.version !== r.v0 || o.geometry !== r.g && !r.L.includes(o.geometry)) this.ukur(r); const d = Math.max(.1, Math.hypot(r.c.x - c.x, r.c.y - c.y, r.c.z - c.z)), p = r.r * px / d, h = r.dalam && d > 110 ? D : H, m = p < h * (o.layers.mask ? 1 : 1.12) ? 0 : 1; if (o.layers.mask !== m) o.layers.mask = m; if (r.L.length) { const j = d - r.r, q = r.tahap; let n = 0; for (let i = 0; i < r.L.length; i++) if (r.L[i] && j > this.tahap[i][0] * (q > i ? .93 : 1)) n = i + 1; if (n !== q) { r.tahap = n; o.geometry = n ? r.L[n - 1] : r.g; } } }
  }
  // semua benda dilukis seperti asal (contoh: peta ketinggian untuk drone)
  penuh(fn) { const L = [], V = []; for (const r of this.R.values()) { L.push([r.o, r.o.layers.mask, r.o.geometry]); r.o.layers.mask = 1; if (r.tahap) r.o.geometry = r.g; } for (const q of this.T) { for (const a of q.asal) { L.push([a, 0, a.geometry]); a.layers.mask = 1; } for (const k of q.set) if (k) for (const m of k.L) { V.push([m, m.visible]); m.visible = false; } } try { return fn(); } finally { for (const [o, m, g] of L) { o.layers.mask = m; o.geometry = g; } for (const [m, v] of V) m.visible = v; } }
  // bina bentuk ringan di belakang, satu demi satu, hanya bila skrin tidak sedang digerakkan
  async binaLod(rehat, siap) {
    const buat = async (g, sel, k) => { const G = bentukRingan(g, sel, k); let q; while (!(q = G.next()).done) await rehat(); await rehat(); return q.value; }, dah = new Map(), bentuk = async (g, i, k) => { const w = g.uuid + i + '|' + Math.round(k * 20); if (!dah.has(w)) dah.set(w, await buat(g, this.tahap[i][1], k)); return dah.get(w); };
    for (const q of this.T) { if (!q.dekat) continue; let ada = 0; for (const a of q.asal) { if (a.userData.lod) { ada = 1; continue; } if (bilTri(a.geometry) < 900) continue; const k = Math.hypot(q.W[0], q.W[1], q.W[2]); let g = await bentuk(a.geometry, 0, k); if (!g) { g = await bentuk(a.geometry, 1, k); if (g) q.dekat = this.tahap[1][0] * .7; } if (g) { a.userData.lod = [g]; a.userData.lodBayang = g; ada = 1; siap?.(g); } } if (ada) q.siapJauh(); }
    while (this.K.length) { const r = this.K.sort((a, b) => bilTri(a.g) * (a.o.count || 1) - bilTri(b.g) * (b.o.count || 1)).pop(); if (!r.o.parent) continue; for (let i = 0; i < 2; i++) { const g = await bentuk(r.g, i, r.k || 1); if (g) { r.L[i] = g; siap?.(g); } } if (r.L[0]) r.o.userData.lodBayang = r.L[0]; this.lod++; }
    this.ulang = () => this.binaLod(rehat, siap).catch(e => console.warn('lod', e));
  }
}
