// Model drone, dok dan kokpit: muat GLB, pasang bahan, gerakkan kipas, gimbal, lampu dan pintu.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const pemuat = () => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); l.setCrossOrigin('anonymous'); return l; };
const pasang = (akar, B, bayang = true) => akar.traverse(o => { if (o.isMesh) { const n = (o.material.name || '').replace(/^_/, ''); if (B[n]) o.material = B[n]; o.castShadow = bayang && !['Kaca', 'Tulisan', 'TulisanPutih', 'LED'].includes(n); o.receiveShadow = bayang; } });
const cakera = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { p: { value: 0 }, a: { value: 0 }, c: { value: new T.Color('#e2b36f') }, s: { value: new T.Color(1, 1, 1) } },
  vertexShader: 'varying vec2 q; void main(){ q = position.xz / .186; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 q; uniform float p, a; uniform vec3 c, s; void main(){ float r = length(q); if (r > 1. || r < .1) discard; float t = atan(q.y, q.x) - p;
    float b = pow(abs(cos(t)), 3.) * .55 + pow(abs(cos(t * 1. + .9)), 14.) * .35; float k = mix(.42, .16, r) * smoothstep(.1, .2, r) * smoothstep(1., .985, r);
    float h = smoothstep(.905, .925, r); vec3 w = mix(vec3(.018), c * .5, h) * s; gl_FragColor = vec4(w, a * k * (.30 + b) * mix(1., 1.5, h)); }` });
export class Drone {
  static async muat(asas, B, { ringan = false } = {}) { const g = await pemuat().loadAsync(`${asas}aset/drone${ringan ? '-ringan' : ''}.glb`); return new Drone(g.scene, B); }
  constructor(akar, B) {
    this.B = B; this.g = new T.Group(); this.badan = new T.Group(); this.g.add(this.badan); this.badan.add(akar); pasang(akar, B); const n = k => akar.getObjectByName(k);
    this.gimbalYaw = n('GimbalYaw'); this.gimbalRoll = n('GimbalRoll'); this.kameraNod = n('Kamera'); this.kipas = []; this.putar = 0; this.suis = { lampu: true };
    ['HKa', 'HKi', 'BKa', 'BKi'].forEach((k, i) => { const o = n('Kipas_' + k), d = new T.Mesh(Drone.cak || (Drone.cak = new T.RingGeometry(.016, .186, 72, 1).rotateX(-Math.PI / 2)), cakera()); d.position.y = .0285; d.renderOrder = 3; const h = new T.Group(); h.position.copy(o.position); o.parent.add(h); h.add(d); this.kipas.push({ o, d, bilah: o.children.filter(m => /bilah|hujung/.test(m.name)), arah: k === 'HKa' || k === 'BKi' ? 1 : -1, a: [.4, 2.7, 1.2, 2][i] }); });
    // lampu suluh bawah dan titik lampu navigasi
    this.lampu = new T.SpotLight('#fff1dc', 0, 60, .5, .6, 1.6); this.lampu.position.set(0, -.04, -.06); this.lampu.target.position.set(0, -1, -.5); this.badan.add(this.lampu, this.lampu.target);
    this.laju = 0; this.masa = 0;
  }
  // laju 0..1, gimbal dalam radian relatif badan
  gerak(dt, { laju = this.laju, gy = 0, gp = 0, gr = 0, lampu = false, malam = 0, masa } = {}) {
    this.laju = laju; this.masa = masa ?? this.masa + dt; const kabur = T.MathUtils.smoothstep(laju, .16, .42), w = laju * 190;
    for (const k of this.kipas) { k.a += k.arah * w * dt; k.o.rotation.y = k.a % 6.283185; for (const b of k.bilah) b.visible = kabur < .98; k.d.visible = kabur > .02; const u = k.d.material.uniforms; u.a.value = kabur * 1.9; u.p.value = this.masa * k.arah * -7.3 + k.a * .013; u.c.value.copy(this.B.Emas.color); u.s.value.setScalar(1 + (1 - malam) * 4); }
    this.gimbalYaw.rotation.y = gy; this.gimbalRoll.rotation.z = gr; this.kameraNod.rotation.x = gp;
    const t = this.masa % 1.4, s = laju > .05 ? (t < .07 || (t > .16 && t < .23) ? 26 : .6) : 1.2 + Math.sin(this.masa * 2) * .8; this.B.LEDMerah.emissiveIntensity = s; this.B.LED.emissiveIntensity = laju > .05 ? 5 : 2.6 + Math.sin(this.masa * 1.8) * 1.6;
    this.lampu.intensity = lampu ? 90 : 0; this.B.Lampu.emissiveIntensity = lampu ? 26 : .4;
  }
}
export class Dok {
  static async muat(asas, B) { const g = await pemuat().loadAsync(`${asas}aset/dok.glb`); return new Dok(g.scene, B); }
  constructor(akar, B) { this.g = new T.Group(); this.g.add(akar); pasang(akar, B); this.ka = akar.getObjectByName('PintuKa'); this.ki = akar.getObjectByName('PintuKi'); this.buka = 0; this.set(0); }
  static TINGGI = .401 + .1285; // paras badan drone bila berada atas dok
  set(b) { this.buka = b; const e = b * b * (3 - 2 * b), a = e * 1.92; this.ka.rotation.z = -a; this.ki.rotation.z = a; }
}
export async function muatKokpit(asas, B) { const g = await pemuat().loadAsync(`${asas}aset/kokpit.glb`); pasang(g.scene, B, false); g.scene.traverse(o => { const c = o.isMesh && /^(Karbon|Kulit|CatGelap)$/.test(o.material.name) && o.geometry.attributes.color; if (c) { const n = c.count, w = new Uint8Array(n * 3).fill(255); o.geometry.setAttribute('color', new T.BufferAttribute(w, 3, true)); } }); const skrin = [0, 1, 2].map(i => g.scene.getObjectByName('Skrin_' + i)); return { g: g.scene, skrin }; }
