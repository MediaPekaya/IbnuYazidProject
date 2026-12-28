// Gaya 3D sebenar: bahan berkilat ikut jenis (emas, kaca, batu, daun), pantulan langit, dan lukisan akhir dengan bayang celah (AO).
import * as T from 'three';
const PI = Math.PI;
// pecahkan bentuk berindeks dengan salinan terus (asal three.js menyalin satu nombor pada satu masa; ini sebahagian besar masa membina bangunan)
{ const P = T.BufferGeometry.prototype, asal = P.toNonIndexed; P.toNonIndexed = function () {
  const I = this.index?.array; if (!I || this.morphAttributes.position) return asal.call(this); for (const k in this.attributes) if (this.attributes[k].isInterleavedBufferAttribute) return asal.call(this);
  const G = new T.BufferGeometry(), n = I.length; for (const k in this.attributes) { const a = this.attributes[k], A = a.array, w = a.itemSize, B = new A.constructor(n * w); if (w === 3) for (let i = 0, j = 0; i < n; i++) { const q = I[i] * 3; B[j++] = A[q]; B[j++] = A[q + 1]; B[j++] = A[q + 2]; } else for (let i = 0, j = 0; i < n; i++) { const q = I[i] * w; for (let e = 0; e < w; e++) B[j++] = A[q + e]; } G.setAttribute(k, new T.BufferAttribute(B, w, a.normalized)); } for (const g of this.groups) G.addGroup(g.start, g.count, g.materialIndex); return G; }; }
// lampu bilik (titik) hanya memberi warna, tidak perlu kilauan: jauh lebih ringan
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometryPosition', 'RE_DirectLampu( directLight, geometryPosition');
T.ShaderChunk.lights_physical_pars_fragment += `
void RE_DirectLampuF(const in IncidentLight l, const in vec3 n, const in PhysicalMaterial m, inout ReflectedLight r) { r.directDiffuse += saturate(dot(n, l.direction) * .82 + .18) * l.color * BRDF_Lambert(m.diffuseColor + m.specularColor * step(.3, m.specularColor.r) * .6); }
#define RE_DirectLampu(a, b, c, d, e, f, g) RE_DirectLampuF(a, c, f, g)`;
T.ShaderChunk.lights_pars_begin += '\n#ifndef STANDARD\n#define RE_DirectLampu RE_Direct\n#endif';

// tekstur daun: rg = kecondongan permukaan, b = terang gelap. Dipakai semua pagar hidup, semak dan topiari
const daunTx = (() => {
  const w = 256, P = [], rn = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(91), H = new Float32Array(w * w);
  for (let i = 0; i < 420; i++) P.push([rn() * w, rn() * w, 9 + rn() * 7, rn() * 6.28, .25 + .75 * i / 420]);
  for (const [x, y, r, a, h] of P) { const c = Math.cos(a), s = Math.sin(a); for (let j = -r | 0; j <= r; j++) for (let i = -r | 0; i <= r; i++) { const u = (i * c + j * s) / r, v = (-i * s + j * c) / (r * .52), d = u * u + v * v; if (d < 1) { const X = (x + i + w | 0) % w, Y = (y + j + w | 0) % w, q = h * (.72 + .28 * Math.sqrt(1 - d)) - Math.max(0, .06 - Math.abs(v) * .3) * .6; if (q > H[Y * w + X]) H[Y * w + X] = q; } } }
  const D = new Uint8Array(w * w * 4), at = (x, y) => H[((y + w) % w) * w + (x + w) % w]; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; D[i] = 128 + T.MathUtils.clamp((at(x - 1, y) - at(x + 1, y)) * 260, -120, 120); D[i + 1] = 128 + T.MathUtils.clamp((at(x, y - 1) - at(x, y + 1)) * 260, -120, 120); D[i + 2] = at(x, y) * 255; D[i + 3] = 255; }
  const t = new T.DataTexture(D, w, w); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})(), U = { uDaun: { value: daunTx } };
// kenal bahan daripada warna: emas jadi logam, biru dan hijau pekat jadi licin, hijau daun jadi berdaun
export const bahanPintar = s => {
  if (!s.fragmentShader.includes('#define STANDARD')) return; Object.assign(s.uniforms, U);
  s.fragmentShader = 'uniform sampler2D uDaun; float kDn;\n' + s.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
#ifndef USE_MAP
 { vec3 c = sqrt(diffuseColor.rgb); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), d = mx - mn, sa = d / max(mx, .01);
 float em = step(c.g, c.r) * step(c.b, c.g) * smoothstep(.55, .6, (c.g - c.b) / max(d, .01)) * (1. - smoothstep(.79, .82, (c.g - c.b) / max(d, .01))) * smoothstep(.42, .5, sa) * smoothstep(.66, .74, mx);
 roughnessFactor = mix(roughnessFactor, .26, em); metalnessFactor = mix(metalnessFactor, .34, em); diffuseColor.rgb *= mix(vec3(1.), vec3(1.32, 1.24, .86), em);
 float bi = step(c.r, c.b) * step(c.g, c.b) * smoothstep(.5, .62, sa) * (1. - smoothstep(.62, .8, c.g)); roughnessFactor = mix(roughnessFactor, .3, bi);
 kDn = step(c.r, c.g) * step(c.b, c.g) * smoothstep(.3, .42, sa) * (1. - smoothstep(.3, .42, (c.b - c.r) / max(d, .01)));
 if (kDn > .02 && metalnessFactor < .1) { vec3 q = abs(normalize(cross(dFdx(vGl), dFdy(vGl)))); vec2 uv = q.y > q.x && q.y > q.z ? vGl.xz : q.x > q.z ? vGl.zy : vGl.xy; vec3 t = texture2D(uDaun, uv * .85).rgb; diffuseColor.rgb *= mix(1., .32 + t.b * 1.02, kDn); diffuseColor.r *= 1. + (t.b - .5) * .35 * kDn; roughnessFactor = mix(roughnessFactor, .72, kDn); } else kDn = 0.; }
#endif`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifndef USE_MAP
 if (kDn > .02) { vec3 q = abs(normalize(cross(dFdx(vGl), dFdy(vGl)))); bool a = q.y > q.x && q.y > q.z, b = q.x > q.z; vec2 uv = a ? vGl.xz : b ? vGl.zy : vGl.xy; vec2 t = (texture2D(uDaun, uv * .85).rg - .5) * 1.5 * kDn; vec3 w = a ? vec3(t.x, 0., t.y) : b ? vec3(0., t.y, t.x) : vec3(t, 0.); normal = normalize(normal + (viewMatrix * vec4(w, 0.)).xyz); }
#endif`);
};
const buang = ({ gradientMap, specular, shininess, ...o }) => o;
export const toon = (o = {}) => new T.MeshStandardMaterial({ roughness: .58, metalness: 0, ...buang(o) }); // nama lama dikekalkan; bahan kini bercahaya sebenar
export const licin = (o = {}) => new T.MeshStandardMaterial({ roughness: .12, metalness: 0, ...buang(o) }); // air, kaca, marmar
export const batu = (o = {}) => new T.MeshStandardMaterial({ roughness: .8, metalness: 0, ...buang(o) }); // jalan, tanah, dinding luar

// kotak bertepi serong halus: tepi menangkap cahaya seperti benda sebenar
export function kotakSerong(w, h, d, r = .03) {
  r = Math.min(r, w * .3, h * .3, d * .3); const X = w / 2, Y = h / 2, Z = d / 2, x = X - r, y = Y - r, z = Z - r, P = [], N = [], t = (a, b, c) => { for (const [p, n] of [a, b, c]) { P.push(...p); N.push(...n); } }, S = [-1, 1];
  const m = (p, sx, sy, sz, n) => [[p[0] * sx, p[1] * sy, p[2] * sz], n], segi = (a, b, c, e, luar) => { const u = new T.Vector3(...b[0]).sub(new T.Vector3(...a[0])).cross(new T.Vector3(...c[0]).sub(new T.Vector3(...a[0]))); if (u.dot(new T.Vector3(...luar)) > 0) { t(a, b, c); if (e) t(a, c, e); } else { t(a, c, b); if (e) t(a, e, c); } };
  for (const s of S) { segi(m([X, -y, -z], s, 1, 1, [s, 0, 0]), m([X, y, -z], s, 1, 1, [s, 0, 0]), m([X, y, z], s, 1, 1, [s, 0, 0]), m([X, -y, z], s, 1, 1, [s, 0, 0]), [s, 0, 0]); segi(m([-x, Y, -z], 1, s, 1, [0, s, 0]), m([x, Y, -z], 1, s, 1, [0, s, 0]), m([x, Y, z], 1, s, 1, [0, s, 0]), m([-x, Y, z], 1, s, 1, [0, s, 0]), [0, s, 0]); segi(m([-x, -y, Z], 1, 1, s, [0, 0, s]), m([x, -y, Z], 1, 1, s, [0, 0, s]), m([x, y, Z], 1, 1, s, [0, 0, s]), m([-x, y, Z], 1, 1, s, [0, 0, s]), [0, 0, s]);
    for (const q of S) { segi(m([X, y, -z], s, q, 1, [s, 0, 0]), m([X, y, z], s, q, 1, [s, 0, 0]), m([x, Y, z], s, q, 1, [0, q, 0]), m([x, Y, -z], s, q, 1, [0, q, 0]), [s, q, 0]); segi(m([X, -y, z], s, 1, q, [s, 0, 0]), m([X, y, z], s, 1, q, [s, 0, 0]), m([x, y, Z], s, 1, q, [0, 0, q]), m([x, -y, Z], s, 1, q, [0, 0, q]), [s, 0, q]); segi(m([-x, Y, z], 1, s, q, [0, s, 0]), m([x, Y, z], 1, s, q, [0, s, 0]), m([x, y, Z], 1, s, q, [0, 0, q]), m([-x, y, Z], 1, s, q, [0, 0, q]), [0, s, q]); for (const e of S) segi(m([X, y, z], s, q, e, [s, 0, 0]), m([x, Y, z], s, q, e, [0, q, 0]), m([x, y, Z], s, q, e, [0, 0, e]), null, [s, q, e]); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return G;
}
export const kotakG = (w, h, d) => { const k = Math.min(w, h, d); return k > .11 ? kotakSerong(w, h, d, Math.min(.045, k * .16)) : new T.BoxGeometry(w, h, d); };

// ---- pantulan langit untuk setiap suasana
const LANGIT = { siang: ['#4f97e8', '#cfe6fb', '#fff6e6', '#b9a67e', 1.0], senja: ['#5a5fb4', '#f0a48e', '#ffd9a8', '#8c6a6a', .8], malam: ['#141a48', '#3a3f86', '#6a5f9c', '#2a2748', .75] }; let PR; const simpanL = new Map(), campur = (i, b) => { const c = new T.Color(0, 0, 0); Object.values(LANGIT).forEach((L, k) => { const q = new T.Color(L[i]); c.r += q.r * b[k]; c.g += q.g * b[k]; c.b += q.b * b[k]; }); return c; };
// b = berat siang, senja, malam. Beberapa peta terakhir disimpan supaya tidak dibina berulang kali
export function petaLangit(b) {
  const pr = PR, s = b.map(x => x.toFixed(2)).join(); if (!pr) return null; if (simpanL.has(s)) { const t = simpanL.get(s); simpanL.delete(s); simpanL.set(s, t); return t.texture; } const k = Object.values(LANGIT).reduce((n, L, i) => n + L[4] * b[i], 0), sc = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { A: { value: campur(0, b) }, B: { value: campur(1, b) }, C: { value: campur(2, b) }, D: { value: campur(3, b) }, k: { value: k } }, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 v; uniform vec3 A, B, C, D; uniform float k; void main() { vec3 n = normalize(v); vec3 w = n.y > 0. ? mix(mix(C, B, smoothstep(0., .22, n.y)), A, smoothstep(.2, .85, n.y)) : mix(C, D, smoothstep(0., .25, -n.y)); float aw = smoothstep(.72, .98, sin(n.x * 5. + 1.) * sin(n.z * 4.3 + n.y * 6.)); w = mix(w, vec3(1.25), aw * .55 * step(.05, n.y)); gl_FragColor = vec4(w * k, 1.); }' });
  sc.add(new T.Mesh(new T.SphereGeometry(20, 40, 24), m)); const p = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: new T.Color('#fff0d2').lerp(new T.Color('#aab4ff'), b[2]).multiplyScalar(7 - 5.4 * b[2]), side: T.DoubleSide })); p.position.set(-6, 13, 9); p.lookAt(0, 0, 0); sc.add(p); const g = new T.PMREMGenerator(pr); const t = g.fromScene(sc, .02, .1, 60); g.dispose(); sc.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); simpanL.set(s, t); if (simpanL.size > 4) { const [x, y] = simpanL.entries().next().value; simpanL.delete(x); y.dispose(); } return t.texture;
}

// ---- lukisan akhir: gambar tajam (MSAA) + bayang celah separuh resolusi. Tahap ringan melukis terus
const FS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Lukis {
  constructor(pr) {
    this.pr = PR = pr; this.ao = true; this.k = 1; pr.toneMapping = T.NeutralToneMapping; pr.toneMappingExposure = 1; this.kv = new T.Vector2(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sq = new T.Scene(); this.sq.add(this.q); this.co = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mA = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { k: { value: 1 }, tD: { value: null }, P: { value: new T.Matrix4() }, I: { value: new T.Matrix4() }, s: { value: new T.Vector2() }, R: { value: 1 } }, vertexShader: FS, fragmentShader: `varying vec2 u; uniform sampler2D tD; uniform mat4 P, I; uniform vec2 s; uniform float R, k;
vec3 K(vec2 p) { vec4 q = I * vec4(vec3(p, texture2D(tD, p * k).x) * 2. - 1., 1.); return q.xyz / q.w; }
void main() { float d = texture2D(tD, u * k).x; if (d > .99999) { gl_FragColor = vec4(1., 1., 1., 1.); return; } vec3 p = K(u), a = K(u + vec2(s.x, 0.)) - p, b = p - K(u - vec2(s.x, 0.)), c = K(u + vec2(0., s.y)) - p, e = p - K(u - vec2(0., s.y)); vec3 dx = abs(a.z) < abs(b.z) ? a : b, dy = abs(c.z) < abs(e.z) ? c : e, n = normalize(cross(dx, dy));
 float r = R * (1. + -p.z * .012), rs = r * P[1][1] / -p.z * .5, h = 6.2832 * fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))); rs = min(rs, .16); float o = 0.; vec2 as = vec2(s.y / s.x, 1.); as.x = s.x / s.y;
 for (int i = 0; i < 10; i++) { float t = (float(i) + .5) / 10., A = h + float(i) * 2.39996; vec2 q = u + vec2(cos(A), sin(A)) * as * rs * t; vec3 v = K(q) - p; float l = dot(v, v), f = max(0., 1. - l / (r * r)); o += f * max(0., dot(v, n) / sqrt(l + 1e-4) - .12); }
 gl_FragColor = vec4(vec3(clamp(1. - o * .26, 0., 1.)), 1.); }` });
    this.mB = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { k: { value: 1 }, px: { value: new T.Vector2() }, tW: { value: null }, tA: { value: null }, tD: { value: null }, s: { value: new T.Vector2() }, n: { value: new T.Vector2() } }, vertexShader: FS, fragmentShader: `varying vec2 u; uniform sampler2D tW, tA, tD; uniform vec2 s, n, px; uniform float k; float Z(vec2 p) { float d = texture2D(tD, p * k).x; return n.x * n.y / (n.y - d * (n.y - n.x)); }
void main() { float z = Z(u), o = 0., w = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec2 q = u + (vec2(float(i), float(j)) - 1.5) * s; float g = max(.002, 1. - abs(Z(q) - z) / (z * .012 + .05)); o += texture2D(tA, min(q, 1. - s * .5) * k).x * g; w += g; } o /= w; vec2 h = vec2(k) - px * .5, U = min(u * k, h); vec4 c = texture2D(tW, U); if (k < .999) { vec3 a = (texture2D(tW, min(U + vec2(px.x, 0.), h)).rgb + texture2D(tW, U - vec2(px.x, 0.)).rgb + texture2D(tW, min(U + vec2(0., px.y), h)).rgb + texture2D(tW, U - vec2(0., px.y)).rgb) * .25; c.rgb = clamp(c.rgb + (c.rgb - a) * .45, 0., 1.); } vec3 b = mix(c.rgb * c.rgb * vec3(.62, .52, .56), c.rgb, o); gl_FragColor = vec4(mix(b, c.rgb, smoothstep(.93, 1., min(c.r, min(c.g, c.b))) * .6), 1.); }` });
  }
  saiz() { this.pr.getDrawingBufferSize(this.kv); const [w, h] = [this.kv.x, this.kv.y]; if (this.rt && this.rt.width === w && this.rt.height === h) return; this.rt?.dispose(); this.ra?.dispose(); const t = this.rt = new T.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, T.DepthStencilFormat), stencilBuffer: true }); t.depthTexture.minFilter = t.depthTexture.magFilter = T.NearestFilter; t.isXRRenderTarget = true; t.texture.colorSpace = T.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.texture.generateMipmaps = false; this.ra = new T.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), { depthBuffer: false }); }
  lukis(sc, cam) {
    this.sebelum?.(cam); const pr = this.pr; if (!this.ao) { pr.setRenderTarget(null); pr.render(sc, cam); return; } this.saiz(); const A = this.mA.uniforms, B = this.mB.uniforms, { rt, ra } = this, k = this.k, atur = (t, w, h) => { t.viewport.set(0, 0, w, h); t.scissor.set(0, 0, w, h); t.scissorTest = k < 1; }, w1 = Math.round(rt.width * k), h1 = Math.round(rt.height * k); atur(rt, w1, h1); atur(ra, Math.ceil(w1 / 2), Math.ceil(h1 / 2)); A.k.value = B.k.value = k; B.px.value.set(1 / rt.width, 1 / rt.height); pr.setRenderTarget(rt); pr.render(sc, cam); const au = pr.shadowMap.autoUpdate, tm = pr.toneMapping; pr.shadowMap.autoUpdate = false; pr.toneMapping = T.NoToneMapping;
    A.tD.value = rt.depthTexture; A.P.value.copy(cam.projectionMatrix); A.I.value.copy(cam.projectionMatrixInverse); A.s.value.set(1 / (ra.width * k), 1 / (ra.height * k)); A.R.value = T.MathUtils.clamp(cam.near * 1.1, .45, 3.2); this.q.material = this.mA; pr.setRenderTarget(ra); pr.render(this.sq, this.co);
    B.tW.value = rt.texture; B.tA.value = ra.texture; B.tD.value = rt.depthTexture; B.s.value.set(1 / (ra.width * k), 1 / (ra.height * k)); B.n.value.set(cam.near, cam.far); this.q.material = this.mB; pr.setRenderTarget(null); pr.render(this.sq, this.co); pr.toneMapping = tm; pr.shadowMap.autoUpdate = au;
  }
}

// permukaan yang bersinar sedikit dengan warnanya sendiri (siling dan dinding atas dewan yang tidak kena matahari)
export const berseri = (m, k) => { const asal = T.Material.prototype.onBeforeCompile; m.onBeforeCompile = s => { asal(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'berseri' + k; return m; };
