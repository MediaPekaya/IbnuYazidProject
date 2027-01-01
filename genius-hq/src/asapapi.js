// Asap, api, serpihan dan cahaya letupan: semua kepulan dikira dalam pemproses grafik. Pemproses utama hanya menulis kepulan baharu, jadi beribu-ribu kepulan pun licin.
// jenis: 0 asap putih, 1 asap gelap, 2 bebola api yang menjadi asap, 3 kilat cahaya, 4 percikan atau peluru pengesan
import * as T from 'three';
import { daftar } from './suasana.js';
const acak = (() => { let s = 7; return () => { s = s * 16807 % 2147483647; return s / 2147483647; }; })();
function tekstur() { // empat bentuk kepulan: merah = ketumpatan, hijau dan biru = arah permukaan
  const n = 128, W = n * 2, D = new Uint8Array(W * W * 4); for (let k = 0; k < 4; k++) { const B = Array.from({ length: 34 }, () => { const a = acak() * 6.283, d = Math.sqrt(acak()) * .58, r = .16 + acak() * .22 * (1.1 - d); return [Math.cos(a) * d, Math.sin(a) * d, r, acak()]; }), H = new Float32Array(n * n), F = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1; let h = 0, f = 0; for (const [a, b, r, z] of B) { const d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 1) { h = Math.max(h, Math.sqrt(1 - d) * r * 2.2 + z * .16); f += (1 - d) ** 2 * .75; } } const e = Math.max(0, 1 - Math.hypot(x, y)); H[j * n + i] = h + e * .5; F[j * n + i] = Math.min(1, f) * Math.min(1, e * 3.2); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = (a, b) => H[Math.min(n - 1, Math.max(0, b)) * n + Math.min(n - 1, Math.max(0, a))], q = ((j + (k > 1 ? n : 0)) * W + i + (k % 2) * n) * 4, cl = v => Math.max(0, Math.min(255, 127.5 + v * 620)); D[q] = F[j * n + i] * 255; D[q + 1] = cl((g(i - 2, j) - g(i + 2, j)) * .25); D[q + 2] = cl((g(i, j - 2) - g(i, j + 2)) * .25); D[q + 3] = 255; } }
  const t = new T.DataTexture(D, W, W); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const VS = `attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; attribute vec4 a3; uniform float uT; varying vec2 vP; varying vec2 vU; varying vec4 vW; varying float vJ; varying vec2 vR;
void main() { float u = uT - a0.w, q = u / a1.w; vJ = a2.z; if (u < 0. || q >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
 float seret = a3.w; vec3 p = a0.xyz + a1.xyz * (seret > .001 ? (1. - exp(-seret * u)) / seret : u); if (vJ < 2.5) p += vec3(.9, .55, .35) * u * (1. - exp(-u * .5)) * (vJ > 1.5 ? 2.2 : 1.); else if (vJ > 3.5 && seret > .001) p.y -= 4.9 * u * u;
 float s = vJ < 2.5 ? mix(a2.x, a2.y, 1. - exp(-q * 3.2)) : mix(a2.x, a2.y, q); vec4 m = viewMatrix * vec4(p, 1.); float j = -m.z; vec2 k = position.xy; vP = k;
 if (vJ > 3.5) { vec3 v = a1.xyz * (seret > .001 ? exp(-seret * u) : 1.); if (seret > .001) v.y -= 9.8 * u; vec3 w = (viewMatrix * vec4(v, 0.)).xyz; float l = length(w); vec2 d = length(w.xy) > .001 ? normalize(w.xy) : vec2(1., 0.); float lb = max(s, j * .0011); m.xyz += w / max(l, .01) * (k.x * (seret > .001 ? .5 + l * .018 : 5.)); m.xy += vec2(-d.y, d.x) * k.y * lb; vR = vec2(1., 0.); }
 else { float a = a2.w * 6.283 + (a2.w - .5) * u * .5, c = cos(a), e = sin(a); vR = vec2(c, e); m.xy += vec2(c * k.x - e * k.y, e * k.x + c * k.y) * s * (vJ > 2.5 ? max(1., j * .0016) : 1.); }
 float pt = floor(fract(a2.w * 7.31) * 4.); vU = (k * .5 + .5) * .5 + vec2(mod(pt, 2.), floor(pt / 2.)) * .5; vW = vec4(a3.rgb, q); gl_Position = projectionMatrix * m; }`;
const FS = `uniform sampler2D tx; uniform vec3 uS, uC, uA; varying vec2 vP; varying vec2 vU; varying vec4 vW; varying float vJ; varying vec2 vR;
void main() { float q = vW.w; vec4 o;
 if (vJ > 3.5) { float d = exp(-vP.y * vP.y * 5.) * (1. - vP.x * vP.x); o = vec4(vW.rgb * d * (1. - q * q) * 3., 0.); }
 else if (vJ > 2.5) { float d = length(vP), g = pow(max(0., 1. - d), 3.2) + .8 * exp(-d * d * 26.); o = vec4(vW.rgb * g * (1. - q) * (1. - q), 0.); }
 else { vec3 t = texture2D(tx, vU).rgb; float a = t.r * smoothstep(0., .05, q) * pow(1. - q, 1.35); vec2 g = (t.gb - .5) * 2.; g = vec2(vR.x * g.x - vR.y * g.y, vR.y * g.x + vR.x * g.y); vec2 h = vec2(vR.x * vP.x - vR.y * vP.y, vR.y * vP.x + vR.x * vP.y); vec3 n = normalize(vec3(h * .75 + g * .8, .62)); float l = dot(n, uS) * .5 + .5; vec3 c = vW.rgb * (uC * l * l * 1.15 + uA * (.75 + .25 * n.y)); a *= vJ > .5 ? .86 : .62; float e = 0.;
  if (vJ > 1.5) { float p = clamp(q * 2.6 + (1. - t.r) * .55 + length(vP) * .35, 0., 1.6); vec3 f = mix(vec3(3.4, 2.5, 1.35), vec3(2.3, .82, .14), smoothstep(.05, .55, p)); f = mix(f, vec3(.5, .09, .02), smoothstep(.5, 1.05, p)); e = 1. - smoothstep(.75, 1.3, p); c = mix(c, f, e); a = min(1., a * 1.5); }
  o = vec4(c * a, a); } if (o.a < .004 && max(o.r, max(o.g, o.b)) < .004) discard; gl_FragColor = o;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class AsapApi {
  constructor(induk, had) {
    this.n = had; this.i = 0; this.t = 0; this.akhir = -1; const P = new T.PlaneGeometry(2, 2), G = new T.InstancedBufferGeometry(); G.index = P.index; G.setAttribute('position', P.attributes.position); this.A = ['a0', 'a1', 'a2', 'a3'].map(k => { const a = new T.InstancedBufferAttribute(new Float32Array(had * 4), 4); a.setUsage(T.DynamicDrawUsage); G.setAttribute(k, a); return a; }); this.A[0].array.fill(-1e6); G.instanceCount = had; this.lo = had; this.hi = 0;
    const C = h => daftar({ value: new T.Color(h) }); this.u = { uT: { value: 0 }, tx: { value: tekstur() }, uS: { value: new T.Vector3(0, 1, 0) }, uC: C('#fff3e0'), uA: C('#8fa4bd') }; this.arah = new T.Vector3(.4, .8, .3);
    this.m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: this.u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; this.m.userData.gerak = 1; induk.add(this.m);
  }
  // satu kepulan. lewat = berapa saat lalu ia dilahirkan (supaya ekor asap rata walaupun bingkai panjang)
  tambah(x, y, z, vx, vy, vz, lama, s0, s1, jenis, r = 1, g = 1, b = 1, seret = 0, lewat = 0) { const i = this.i, o = i * 4, [A, B, C, D] = this.A; A.array[o] = x; A.array[o + 1] = y; A.array[o + 2] = z; A.array[o + 3] = this.t - lewat; B.array[o] = vx; B.array[o + 1] = vy; B.array[o + 2] = vz; B.array[o + 3] = lama; C.array[o] = s0; C.array[o + 1] = s1; C.array[o + 2] = jenis; C.array[o + 3] = Math.random(); D.array[o] = r; D.array[o + 1] = g; D.array[o + 2] = b; D.array[o + 3] = seret; if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i; this.i = (i + 1) % this.n; this.akhir = Math.max(this.akhir, this.t + lama); }
  maju(dt, cam) { this.t += dt; if (this.hi >= this.lo) { for (const a of this.A) { a.addUpdateRange(this.lo * 4, (this.hi - this.lo + 1) * 4); a.needsUpdate = true; } this.lo = this.n; this.hi = 0; } this.u.uT.value = this.t; this.m.visible = this.t < this.akhir; if (this.m.visible) this.u.uS.value.copy(this.arah).transformDirection(cam.matrixWorldInverse); }
  suasana(s) { this.u.uC.value.set({ siang: '#fff3e0', senja: '#ffb27a', malam: '#565f73' }[s]); this.u.uA.value.set({ siang: '#8fa4bd', senja: '#8a7c92', malam: '#414a60' }[s]); }
  letupan(x, y, z, k = 1, jimat = 0) {
    this.tambah(x, y, z, 0, 0, 0, .26, 17 * k, 24 * k, 3, 3, 2.3, 1.4); this.tambah(x, y, z, 0, 0, 0, 1.1, 40 * k, 18 * k, 3, .5, .24, .09); const n = jimat ? 7 : 16, a = () => Math.random() * 2 - 1;
    for (let i = 0; i < n; i++) { const v = 15 * k; this.tambah(x + a() * k, y + a() * k, z + a() * k, a() * v, a() * v, a() * v, 1.1 + Math.random() * .9, 1.6 * k, 5.2 * k, 2, .3, .28, .27, 2.4); }
    for (let i = 0; i < n * .8; i++) { const v = 9 * k; this.tambah(x + a() * 2 * k, y + a() * 2 * k, z + a() * 2 * k, a() * v, a() * v + 1.5, a() * v, 5 + Math.random() * 4, 2.6 * k, 10 * k, 1, .32, .31, .31, 1.3, -.12); }
    for (let i = 0; i < n * 2.2; i++) { const v = 55 * k, q = [a(), a(), a()], l = Math.hypot(...q) || 1, w = (.4 + .6 * Math.random()) * v / l; this.tambah(x, y, z, q[0] * w, q[1] * w + 6, q[2] * w, 1 + Math.random() * 1.6, .16 * k, .05 * k, 4, 1, .62, .25, .9); }
  }
}
