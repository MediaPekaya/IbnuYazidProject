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

export { pasangNyata as bahanPintar } from './nyata.js';
import { LG, LANGIT_GLSL } from './nyata.js';
const buang = ({ gradientMap, specular, shininess, ...o }) => o;
export const toon = (o = {}) => new T.MeshStandardMaterial({ roughness: .58, metalness: 0, ...buang(o) }); // nama lama dikekalkan; bahan kini bercahaya sebenar
export const licin = (o = {}) => new T.MeshStandardMaterial({ roughness: .12, metalness: 0, ...buang(o) }); // air, kaca, marmar
export const batu = (o = {}) => new T.MeshStandardMaterial({ roughness: .85, metalness: 0, ...buang(o) }); // jalan, tanah, dinding luar

// kotak bertepi serong halus: tepi menangkap cahaya seperti benda sebenar
export function kotakSerong(w, h, d, r = .03) {
  r = Math.min(r, w * .3, h * .3, d * .3); const X = w / 2, Y = h / 2, Z = d / 2, x = X - r, y = Y - r, z = Z - r, P = [], N = [], t = (a, b, c) => { for (const [p, n] of [a, b, c]) { P.push(...p); N.push(...n); } }, S = [-1, 1];
  const m = (p, sx, sy, sz, n) => [[p[0] * sx, p[1] * sy, p[2] * sz], n], segi = (a, b, c, e, luar) => { const u = new T.Vector3(...b[0]).sub(new T.Vector3(...a[0])).cross(new T.Vector3(...c[0]).sub(new T.Vector3(...a[0]))); if (u.dot(new T.Vector3(...luar)) > 0) { t(a, b, c); if (e) t(a, c, e); } else { t(a, c, b); if (e) t(a, e, c); } };
  for (const s of S) { segi(m([X, -y, -z], s, 1, 1, [s, 0, 0]), m([X, y, -z], s, 1, 1, [s, 0, 0]), m([X, y, z], s, 1, 1, [s, 0, 0]), m([X, -y, z], s, 1, 1, [s, 0, 0]), [s, 0, 0]); segi(m([-x, Y, -z], 1, s, 1, [0, s, 0]), m([x, Y, -z], 1, s, 1, [0, s, 0]), m([x, Y, z], 1, s, 1, [0, s, 0]), m([-x, Y, z], 1, s, 1, [0, s, 0]), [0, s, 0]); segi(m([-x, -y, Z], 1, 1, s, [0, 0, s]), m([x, -y, Z], 1, 1, s, [0, 0, s]), m([x, y, Z], 1, 1, s, [0, 0, s]), m([-x, y, Z], 1, 1, s, [0, 0, s]), [0, 0, s]);
    for (const q of S) { segi(m([X, y, -z], s, q, 1, [s, 0, 0]), m([X, y, z], s, q, 1, [s, 0, 0]), m([x, Y, z], s, q, 1, [0, q, 0]), m([x, Y, -z], s, q, 1, [0, q, 0]), [s, q, 0]); segi(m([X, -y, z], s, 1, q, [s, 0, 0]), m([X, y, z], s, 1, q, [s, 0, 0]), m([x, y, Z], s, 1, q, [0, 0, q]), m([x, -y, Z], s, 1, q, [0, 0, q]), [s, 0, q]); segi(m([-x, Y, z], 1, s, q, [0, s, 0]), m([x, Y, z], 1, s, q, [0, s, 0]), m([x, y, Z], 1, s, q, [0, 0, q]), m([-x, y, Z], 1, s, q, [0, 0, q]), [0, s, q]); for (const e of S) segi(m([X, y, z], s, q, e, [s, 0, 0]), m([x, Y, z], s, q, e, [0, q, 0]), m([x, y, Z], s, q, e, [0, 0, e]), null, [s, q, e]); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return G;
}
export const kotakG = (w, h, d) => { const k = Math.min(w, h, d); return k > .11 ? kotakSerong(w, h, d, Math.min(.045, k * .16)) : new T.BoxGeometry(w, h, d); };

// ---- pantulan langit: cahaya sekeliling datang daripada foto langit yang sama dengan langit yang dilihat
let PR; const simpanL = new Map();
// b = berat siang, senja, malam; md = mendung; S = arah matahari. Beberapa peta terakhir disimpan supaya tidak dibina berulang kali
export function petaLangit(b, md = 0, S = new T.Vector3(1, 1, 0)) {
  const pr = PR, s = b.map(x => x.toFixed(2)).join() + (md * 5 | 0) + LG.fA.value; if (!pr) return null; if (simpanL.has(s)) { const t = simpanL.get(s); simpanL.delete(s); simpanL.set(s, t); return t.texture; }
  const sc = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { ...LG, b: { value: new T.Vector3(...b) }, md: { value: md }, S: { value: new T.Vector2(S.x, S.z) } }, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 v; uniform vec3 b; uniform float md; uniform vec2 S;\n' + LANGIT_GLSL + `void main() { vec3 n = normalize(v), u = vec3(n.x, abs(n.y), n.z); vec3 c = mix(fotoL(fS, u, .5951, S), fotoL(fM, u, .5817, S) * .8, smoothstep(.15, .7, md)) * b.x + fotoL(fJ, u, .6049, S) * vec3(1.25, 1.02, .9) * b.y * mix(1., .6, md) + mix(vec3(.10, .115, .2), vec3(.03, .04, .09), u.y) * b.z * 1.6;
 if (n.y < 0.) c = mix(c, vec3(dot(c, vec3(.3, .5, .2))) * vec3(.62, .55, .46), smoothstep(0., .12, -n.y)); gl_FragColor = vec4(c, 1.); }` });
  sc.add(new T.Mesh(new T.SphereGeometry(20, 40, 24), m)); const g = new T.PMREMGenerator(pr), t = g.fromScene(sc, .01, .1, 60); g.dispose(); sc.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); simpanL.set(s, t); if (simpanL.size > 4) { const [x, y] = simpanL.entries().next().value; simpanL.delete(x); y.dispose(); } return t.texture;
}

// ---- lukisan akhir: gambar tajam (MSAA) + bayang celah separuh resolusi. Tahap ringan melukis terus
const FS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export const PAPAR = { dedah: 1.22 }; // pendedahan gambar: malam lebih rendah supaya lampu tidak hangus
export class Lukis {
  constructor(pr) {
    this.pr = PR = pr; this.ao = true; this.k = 1; pr.toneMapping = T.ACESFilmicToneMapping; pr.toneMappingExposure = 1.22; this.kv = new T.Vector2(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sq = new T.Scene(); this.sq.add(this.q); this.co = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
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
    this.sebelum?.(cam); const pr = this.pr; pr.toneMappingExposure = PAPAR.dedah; if (!this.ao) { pr.setRenderTarget(null); pr.render(sc, cam); return; } this.saiz(); const A = this.mA.uniforms, B = this.mB.uniforms, { rt, ra } = this, k = this.k, atur = (t, w, h) => { t.viewport.set(0, 0, w, h); t.scissor.set(0, 0, w, h); t.scissorTest = k < 1; }, w1 = Math.round(rt.width * k), h1 = Math.round(rt.height * k); atur(rt, w1, h1); atur(ra, Math.ceil(w1 / 2), Math.ceil(h1 / 2)); A.k.value = B.k.value = k; B.px.value.set(1 / rt.width, 1 / rt.height); pr.setRenderTarget(rt); pr.render(sc, cam); const au = pr.shadowMap.autoUpdate, tm = pr.toneMapping; pr.shadowMap.autoUpdate = false; pr.toneMapping = T.NoToneMapping;
    A.tD.value = rt.depthTexture; A.P.value.copy(cam.projectionMatrix); A.I.value.copy(cam.projectionMatrixInverse); A.s.value.set(1 / (ra.width * k), 1 / (ra.height * k)); A.R.value = T.MathUtils.clamp(cam.near * 1.1, .45, 3.2); this.q.material = this.mA; pr.setRenderTarget(ra); pr.render(this.sq, this.co);
    B.tW.value = rt.texture; B.tA.value = ra.texture; B.tD.value = rt.depthTexture; B.s.value.set(1 / (ra.width * k), 1 / (ra.height * k)); B.n.value.set(cam.near, cam.far); this.q.material = this.mB; pr.setRenderTarget(null); pr.render(this.sq, this.co); pr.toneMapping = tm; pr.shadowMap.autoUpdate = au;
  }
}

// permukaan yang bersinar sedikit dengan warnanya sendiri (siling dan dinding atas dewan yang tidak kena matahari)
export const berseri = (m, k) => { const asal = T.Material.prototype.onBeforeCompile; m.onBeforeCompile = s => { asal(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'berseri' + k; return m; };
