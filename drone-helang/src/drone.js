// Model drone, dok dan kokpit: muat GLB, pasang bahan, gerakkan kipas, gimbal, lampu dan pintu.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODEL } from './model.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const pemuat = () => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); l.setCrossOrigin('anonymous'); return l; };
const pasang = (akar, B, bayang = true) => akar.traverse(o => { if (o.isMesh) { const n = (o.material.name || '').replace(/^_/, ''); if (B[n]) o.material = B[n]; o.castShadow = bayang && !['Kaca', 'Tulisan', 'TulisanPutih', 'LED', 'LEDPusar', 'Bara'].includes(n); o.receiveShadow = bayang; } });
export const VA = '?6'; // pemisah cache lama; aset baharu diurus oleh sw.js dan terbit.sh
const GERAK = /^(GimbalYaw|GimbalRoll|Kamera|Kipas_\w+|PintuKa|PintuKi)$/;
const satu = new T.RingGeometry(.086, 1, 72, 1).rotateX(-Math.PI / 2);
// Cantum semua jejaring yang berkongsi bahan dan bergerak bersama: 86 lukisan jadi lebih kurang 30. Asalnya disimpan untuk Studio (buka bahagian).
function cantum(akar, { bayang = true, bahan = null } = {}) {
  akar.updateMatrixWorld(true); const K = new Map(), hasil = [], asal = [], m = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3(); akar.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial) asal.push(o); }); // cakera kipas kekal berasingan
  for (const o of asal) { let A = o; const bilah = /bilah|hujung/.test(o.name) || /bilah|hujung/.test(o.parent.name); while (A !== akar && !GERAK.test(A.name)) A = A.parent; const mt = bahan || o.material, k = `${A.uuid}|${mt.uuid}|${bilah}|${o.castShadow}`; if (!K.has(k)) K.set(k, { A, mt, bilah, cs: o.castShadow, rs: o.receiveShadow, L: [] }); K.get(k).L.push(o); }
  for (const { A, mt, bilah, cs, rs, L } of K.values()) {
    let n = 0, q = 0; for (const o of L) { n += o.geometry.attributes.position.count; q += o.geometry.index.count; } const P = new Float32Array(n * 3), N = bahan ? null : new Int16Array(n * 4), U = bahan ? null : new Float32Array(n * 2), C = bahan ? null : new Uint8Array(n * 4).fill(255), I = n < 65536 ? new Uint16Array(q) : new Uint32Array(q); let a = 0, b = 0;
    for (const o of L) { const g = o.geometry, p = g.attributes.position, no = g.attributes.normal, uv = g.attributes.uv, c = g.attributes.color, ix = g.index; m.copy(A.matrixWorld).invert().multiply(o.matrixWorld); nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { const j = a + i; v.fromBufferAttribute(p, i).applyMatrix4(m); P[j * 3] = v.x; P[j * 3 + 1] = v.y; P[j * 3 + 2] = v.z; if (bahan) continue; v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); N[j * 4] = v.x * 32767; N[j * 4 + 1] = v.y * 32767; N[j * 4 + 2] = v.z * 32767; if (uv) { U[j * 2] = uv.getX(i); U[j * 2 + 1] = uv.getY(i); } if (c) { C[j * 4] = c.getX(i) * 255; C[j * 4 + 1] = c.getY(i) * 255; C[j * 4 + 2] = c.getZ(i) * 255; } } for (let i = 0; i < ix.count; i++) I[b + i] = ix.getX(i) + a; a += p.count; b += ix.count; }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); if (!bahan) { G.setAttribute('normal', new T.BufferAttribute(N, 4, true)); G.setAttribute('uv', new T.BufferAttribute(U, 2)); G.setAttribute('color', new T.BufferAttribute(C, 4, true)); } G.setIndex(new T.BufferAttribute(I, 1)); const o = new T.Mesh(G, mt); o.castShadow = cs && bayang; o.receiveShadow = rs; o.userData.bilah = bilah; o.name = 'cantum'; A.add(o); hasil.push(o); }
  return { hasil, asal, urai(b) { for (const o of asal) o.layers.mask = b ? 1 : 0; for (const o of hasil) o.layers.mask = b ? 0 : 1; } };
}
const cakera = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { p: { value: 0 }, a: { value: 0 }, c: { value: new T.Color('#e2b36f') }, s: { value: new T.Color(1, 1, 1) } },
  vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 q; uniform float p, a; uniform vec3 c, s; void main(){ float r = length(q); if (r > 1. || r < .1) discard; float t = atan(q.y, q.x) - p;
    float b = pow(abs(cos(t)), 3.) * .55 + pow(abs(cos(t * 1. + .9)), 14.) * .35; float k = mix(.42, .16, r) * smoothstep(.1, .2, r) * smoothstep(1., .985, r);
    float h = smoothstep(.905, .925, r); vec3 w = mix(vec3(.018), c * .5, h) * s; gl_FragColor = vec4(w, a * k * (.30 + b) * mix(1., 1.5, h)); }` });
// api pembakar lanjut: tiga lapis kon cahaya bertambah (additive) dengan berlian kejutan
const apiEkzos = ([x, y, z, R]) => { const g = new T.CylinderGeometry(1, .22, 1, 40, 24, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying float s; varying vec3 n, v; uniform float t, a; void main(){ s = position.z; vec3 q = position; q.xy *= 1. + .06 * sin(s * 40. - t * 90.) * s; n = normalize(normalMatrix * vec3(normal.xy, 0.)); vec4 p = modelViewMatrix * vec4(q, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'varying float s; varying vec3 n, v; uniform float a, t; void main(){ float r = pow(abs(dot(normalize(n), normalize(v))), 1.6), k = pow(1. - clamp(s, 0., 1.), 1.7), b = .55 + .75 * pow(.5 + .5 * cos(s * 34.), 6.); vec3 c = mix(vec3(.35, .55, 1.6), vec3(2.6, .85, .22), smoothstep(.02, .55, s)); gl_FragColor = vec4(c * k * b * r * a * (1. + .12 * sin(t * 71.)), 1.); }' });
  const G = new T.Group(); G.position.set(x, y, z); G.visible = false; for (const [w, l] of [[1, 1], [.62, .72], [.34, .5]]) { const o = new T.Mesh(g, m); o.scale.set(R * w, R * w, l); o.renderOrder = 4; o.frustumCulled = false; G.add(o); } G.userData.m = m; return G; };
export class Drone {
  static async muat(asas, B, { ringan = false, proksi = false, model = 'helang' } = {}) { const M = MODEL[model], F = M.fail, l = pemuat(), [g, b] = await Promise.all([l.loadAsync(`${asas}aset/${F}${ringan ? '-ringan' : ''}.glb${VA}`), proksi ? l.loadAsync(`${asas}aset/${F}-bayang.glb${VA}`) : null]); return new Drone(g.scene, B, b && b.scene, M); }
  constructor(akar, B, by, M = MODEL.helang) {
    this.B = B; this.M = M; this.akar = akar; this.g = new T.Group(); this.badan = new T.Group(); this.g.add(this.badan); this.badan.add(akar); pasang(akar, B); const n = k => akar.getObjectByName(k);
    this.gimbalYaw = n('GimbalYaw'); this.gimbalRoll = n('GimbalRoll'); this.kameraNod = n('Kamera'); this.kipas = []; this.putar = 0; this.suis = { lampu: true };
    const L = []; akar.traverse(o => { if (/^Kipas_/.test(o.name)) L.push(o); });
    L.forEach((o, i) => { const k = o.name.slice(6), u = o.userData, R = u.jejari || .186, d = new T.Mesh(satu, cakera()), h = new T.Group(); d.scale.set(R, 1, R); d.position.y = u.paras ? u.paras + .0015 * M.saiz : .0285; d.renderOrder = 3; h.position.copy(o.position); h.quaternion.copy(o.quaternion); o.parent.add(h); h.add(d); /* cakera kabur setiap kipas */
      this.kipas.push({ o, d, h, tolak: k === 'T', bilah: o.children.filter(m => /bilah|hujung/.test(m.name)), arah: u.arah || (k === 'HKa' || k === 'BKi' ? 1 : -1), a: [.4, 2.7, 1.2, 2][i % 4] + (i >> 2) }); });
    // lampu suluh bawah dan titik lampu navigasi
    this.lampu = new T.SpotLight('#fff1dc', 0, 60, .5, .6, 1.6); this.lampu.position.set(0, M.gimbal[1] * .8, M.gimbal[2] * .4 - .02 * M.saiz); this.lampu.target.position.set(0, -1, -.5); this.badan.add(this.lampu, this.lampu.target);
    if (M.api) { this.api = apiEkzos(M.api); this.badan.add(this.api); }
    this.laju = 0; this.masa = 0; this.cantum = cantum(akar, { bayang: !by }); this.cantum.urai(false);
    // bayang guna bentuk ringkas (15 ribu segi tiga), kelihatan hanya semasa peta bayang dilukis
    this.proksi = []; if (by) { by.traverse(o => { if (o.isMesh) o.castShadow = true; }); const c = cantum(by, { bahan: new T.MeshBasicMaterial() }); for (const o of c.hasil) { const t = o.parent === by ? akar : n(o.parent.name); t.add(o); o.visible = false; this.proksi.push(o); } }
    for (const k of this.kipas) k.bilah.push(...k.o.children.filter(o => o.userData.bilah && !this.proksi.includes(o))); this.studio = false;
  }
  urai(b) { this.studio = b; this.cantum.urai(b); }
  bayangProksi(b) { if (this.studio) return; for (const o of this.proksi) o.visible = b && !(o.userData.bilah && this.laju > .4); }
  buang() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh && o.geometry !== satu) o.geometry.dispose(); }); for (const k of this.kipas) k.d.material.dispose(); if (this.api) this.api.userData.m.dispose(); }
  // laju 0..1, tolak = kipas tolak (VTOL); lebih daripada 1 = pembakar lanjut (0..1 di atas 1), gimbal dalam radian relatif badan
  gerak(dt, { laju = this.laju, gy = 0, gp = 0, gr = 0, lampu = false, malam = 0, masa, tolak = 0 } = {}) {
    this.laju = laju; this.masa = masa ?? this.masa + dt; this.lajuT = tolak; const bakar = Math.max(0, tolak - 1); tolak = Math.min(.95, tolak); this.B.uPusar.value = this.masa; if (this.api) { this.B.Bara.emissiveIntensity = .3 + laju * 1.5 + tolak * 3 + bakar * 16; const u = this.api.userData.m.uniforms; u.a.value = tolak > .3 ? .12 + bakar * 1.5 : 0; u.t.value = this.masa; this.api.visible = u.a.value > .01; this.api.scale.set(1, 1, .16 + bakar * 1.05); }
    const angkat = this.M.sayap ? 1 - T.MathUtils.smoothstep(tolak, .8, .95) : 1; // sayap tetap: kipas angkat berhenti bila sayap sudah menampung badan
    for (const k of this.kipas) { const l = k.tolak ? tolak : laju * angkat, kabur = T.MathUtils.smoothstep(l, .16, .42), w = l * 190; k.a += k.arah * w * dt; k.o.rotation.y = k.a % 6.283185; k.h.position.copy(k.o.position); for (const b of k.bilah) b.visible = kabur < .98; k.d.visible = kabur > .02; const u = k.d.material.uniforms; u.a.value = kabur * 1.9; u.p.value = this.masa * k.arah * -7.3 + k.a * .013; u.c.value.copy(this.B.Emas.color); u.s.value.setScalar(1 + (1 - malam) * 4); }
    this.gimbalYaw.rotation.y = gy; this.gimbalRoll.rotation.z = gr; this.kameraNod.rotation.x = gp;
    const t = this.masa % 1.4, s = laju > .05 ? (t < .07 || (t > .16 && t < .23) ? 26 : .6) : 1.2 + Math.sin(this.masa * 2) * .8; this.B.LEDMerah.emissiveIntensity = s; this.B.LED.emissiveIntensity = laju > .05 ? 5 : 2.6 + Math.sin(this.masa * 1.8) * 1.6; this.B.LEDPusar.emissiveIntensity = laju > .05 ? 7 : 3;
    this.lampu.intensity = lampu ? 90 : 0; this.B.Lampu.emissiveIntensity = lampu ? 26 : .4;
  }
}
export class Dok {
  static async muat(asas, B, { ringan = false, model = 'helang' } = {}) { const R = MODEL[model].dok, g = await pemuat().loadAsync(`${asas}aset/${R.fail}${ringan ? '-ringan' : ''}.glb${VA}`); return new Dok(g.scene, B, R); }
  constructor(akar, B, R = MODEL.helang.dok) { this.R = R; this.g = new T.Group(); const p = new T.Group(); if (R.putar) p.rotation.y = Math.PI / 2; p.add(akar); this.g.add(p); pasang(akar, B); this.ka = akar.getObjectByName('PintuKa'); this.ki = akar.getObjectByName('PintuKi'); this.buka = 0; cantum(akar).urai(false); this.set(0); }
  set(b) { this.buka = b; const e = b * b * (3 - 2 * b), a = e * this.R.buka; this.ka.rotation.z = -a; this.ki.rotation.z = a; }
  buang() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
}
export async function muatKokpit(asas, B, { ringan = false } = {}) { const g = await pemuat().loadAsync(`${asas}aset/kokpit${ringan ? '-ringan' : ''}.glb${VA}`); pasang(g.scene, B, false); g.scene.traverse(o => { const c = o.isMesh && /^(Karbon|Kulit|CatGelap)$/.test(o.material.name) && o.geometry.attributes.color; if (c) { const n = c.count, w = new Uint8Array(n * 3).fill(255); o.geometry.setAttribute('color', new T.BufferAttribute(w, 3, true)); } }); const skrin = [0, 1, 2].map(i => g.scene.getObjectByName('Skrin_' + i)); return { g: g.scene, skrin }; }
