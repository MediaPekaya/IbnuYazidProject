// Suasana ikut masa sebenar: kedudukan matahari dikira daripada jam dan lokasi, langit dan semua lampu beransur-ansur dari siang ke senja ke malam,
// dan awan ikut cuaca semasa (MET Norway, percuma tanpa key). Bila mendung, matahari terbenam tidak kelihatan.
import * as T from 'three';
import { jamDinding, kini, lokasi } from './masa.js';
import { LS, SS } from './data.js';
import { uTerang } from './alatistana.js';
import { LG, LANGIT_GLSL } from './nyata.js';
const PI = Math.PI, RAD = PI / 180, st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const NAMA = ['siang', 'senja', 'malam'], uniform = [uTerang]; export const daftar = u => { uniform.push(u); return u; };
// ketinggian dan arah matahari (darjah). Arah dikira dari utara ikut jam
export function matahari(d, lat, lon) {
  const n = +d / 864e5 - 10957.5, L = (280.46 + .9856474 * n) * RAD, g = (357.528 + .9856003 * n) * RAD, l = L + (1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD, de = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = (18.697374558 + 24.06570982441908 * n) % 24 * 15 * RAD + lon * RAD - ra, p = lat * RAD;
  const t = Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(H)), a = Math.atan2(-Math.sin(H) * Math.cos(de), Math.cos(p) * Math.sin(de) - Math.sin(p) * Math.cos(de) * Math.cos(H)); return { t: t / RAD, a };
}
// ---- cuaca semasa: hanya litupan awan dan hujan, disimpan 30 minit. Lokasi dibundarkan ke bandar terdekat
export const cuaca = { mendung: .1, hujan: 0, ada: false }; let minta = 0;
export const tetapCuaca = (awan, hujan) => { cuaca.hujan = hujan; cuaca.mendung = Math.min(1, st(55, 100, awan) * .72 + (hujan > .05 ? .28 : 0) + (awan > 25 ? .06 : 0)); cuaca.ada = true; };
export async function ambilCuaca() {
  if (Date.now() < minta || new URLSearchParams(location.search).has('uji')) return; minta = Date.now() + 5 * 6e4; const L = lokasi(), k = [(+L.lat || 3.1).toFixed(1), (+L.lon || 101.7).toFixed(1)].join(), s = LS('cuaca'); if (s && s.k === k && Date.now() - s.t < 30 * 6e4) { tetapCuaca(s.a, s.h); return; }
  try { const [a, b] = k.split(','), r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${a}&lon=${b}`); if (!r.ok) return; const q = (await r.json()).properties.timeseries, x = q.reduce((m, y) => Math.abs(new Date(y.time) - Date.now()) < Math.abs(new Date(m.time) - Date.now()) ? y : m).data, aw = +x.instant.details.cloud_area_fraction, h = +(x.next_1_hours?.details?.precipitation_amount || 0); if (!Number.isFinite(aw)) return; tetapCuaca(aw, h); SS('cuaca', { k, t: Date.now(), a: aw, h }); } catch { /* tiada internet: guna cuaca terakhir */ }
}
// ---- keadaan sekarang: berat siang, senja dan malam (jumlah 1)
export function keadaan(d = kini()) { const L = lokasi(), z = (+jamDinding(d).d - d) / 36e5 * 15, lon = +L.lon || 101.7, M = matahari(d, +L.lat || 3.1, Math.abs(z - lon) > 32 ? z : lon /* jam peranti jauh dari lokasi tetapan: ikut jam */), e = M.t, m = cuaca.mendung, s = st(4, 17, e), g = 1 - st(-8.5, -.5, e); let j = Math.max(0, 1 - s - g); const lepas = j * m * .92, q = st(-3, 7, e); return { e, a: M.a, b: [s + lepas * q, j - lepas, g + lepas * (1 - q)], m }; }

// ---- pengadun: setiap fungsi suasana lama menerima 'siang', 'senja' atau 'malam'. Kita panggil ketiga-tiganya sekali, ingat apa yang berubah, kemudian adun ikut masa
const W3 = [0, 0, 0];
export class Pengadun {
  constructor(sc, terap) { this.sc = sc; this.terap = terap; this.L = null; }
  bina() {
    const mats = new Set(), ob = []; this.sc.traverse(o => { ob.push(o); if (o.material) for (const m of [].concat(o.material)) mats.add(m); }); const R = [];
    NAMA.forEach((s, i) => { this.terap(s); let k = 0; const c = (o, p, warna) => { const x = warna ? [o[p].r, o[p].g, o[p].b] : o[p]; (R[k] ??= { o, p, warna, v: [] }).v[i] = x; k++; }; for (const m of mats) { if (m.color) c(m, 'color', 1); if (m.emissive) { c(m, 'emissive', 1); c(m, 'emissiveIntensity'); } c(m, 'opacity'); } for (const u of uniform) c(u, 'value'); for (const o of ob) c(o, 'visible'); });
    // rona malam dan senja pada bahan dibuat hampir neutral: warna malam sebenar datang daripada cahaya, tidak daripada cat ungu atau merah jambu
    for (const q of R) if (q.p === 'color' && !q.o.isMeshBasicMaterial) for (const i of [1, 2]) { const a = q.v[0], x = q.v[i], k = [0, 1, 2].map(j => x[j] / Math.max(a[j], .004)), l = k[0] * .3 + k[1] * .59 + k[2] * .11; if (l < 1.6) q.v[i] = a.map((c, j) => c * (l + (k[j] - l) * .12)); }
    this.L = R.filter(({ v: [a, b, c], warna }) => warna ? a.some((x, i) => Math.abs(x - b[i]) + Math.abs(x - c[i]) > 1e-5) : a !== b || a !== c);
  }
  adun(b) { if (!this.L) this.bina(); const [p, q, r] = b; for (const { o, p: n, warna, v: [x, y, z] } of this.L) { if (warna) { o[n].r = x[0] * p + y[0] * q + z[0] * r; o[n].g = x[1] * p + y[1] * q + z[1] * r; o[n].b = x[2] * p + y[2] * q + z[2] * r; } else if (typeof x === 'number') o[n] = x * p + y * q + z * r; else o[n] = !!(x && p > .01 || y && q > .01 || z && r > .01); } }
}
export const adunWarna = (o, L, b) => { const c = L.map(x => new T.Color(x)); return o.setRGB(c[0].r * b[0] + c[1].r * b[1] + c[2].r * b[2], c[0].g * b[0] + c[1].g * b[1] + c[2].g * b[2], c[0].b * b[0] + c[1].b * b[1] + c[2].b * b[2]); }, adunNilai = (L, b) => L[0] * b[0] + L[1] * b[1] + L[2] * b[2];

// ---- kubah langit: kecerunan ikut masa, matahari dan cahayanya di ufuk, jalur awan yang disinari senja, bintang dan bulan
const hingar = () => { const n = 256, D = new Uint8Array(n * n * 4); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647, G = {}; for (const f of [8, 16, 32, 64]) G[f] = Float32Array.from({ length: f * f }, r); const nilai = (x, y, f) => { const a = x / n * f, b = y / n * f, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), g = (c, d) => G[f][(d % f) * f + c % f]; return (g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q; }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = nilai(x, y, 8) * .5 + nilai(x, y, 16) * .27 + nilai(x, y, 32) * .15 + nilai(x, y, 64) * .08; D[(y * n + x) * 4] = v * 255; D[(y * n + x) * 4 + 1] = r() * 255; D[(y * n + x) * 4 + 3] = 255; } const t = new T.DataTexture(D, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
const TITIK = { atas: ['#2f6fbd', '#3c4a7e', '#0b1836'], tengah: ['#7fb0dc', '#8d7f93', '#1b2d58'], bawah: ['#b9c8d6', '#94838a', '#1d2b4d'], awan: ['#ffffff', '#ffb795', '#33426a'], sisi: ['#c9dcef', '#8d6f9e', '#1a2748'] };
// Kabus jarak jauh: benda yang jauh larut ke dalam warna langit di kaki langit, jadi bandar dan laut tiada hujung.
export const KABUS = { kbB: { value: new T.Color() }, kbS: { value: new T.Vector3(0, 1, 0) }, kbJ: { value: 0 }, kbK: { value: 1 } };
export const kabusJauh = (m, mula = 520, panjang = 1500) => { const dulu = m.onBeforeCompile, kunci = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { dulu?.call(m, s, r); Object.assign(s.uniforms, KABUS); s.fragmentShader = 'uniform vec3 kbB, kbS; uniform float kbJ, kbK;\n' + s.fragmentShader.replace('#include <tonemapping_fragment>', `{ float dk = length(vViewPosition); if (dk > ${mula.toFixed(1)}) { vec3 dn = -vViewPosition * mat3(viewMatrix); float ke = dot(normalize(dn.xz + 1e-5), normalize(kbS.xz + 1e-5)) * .5 + .5; vec3 kc = mix(kbB, mix(vec3(.3, .25, .3), vec3(.95, .55, .28), ke * ke), kbJ * (.1 + .6 * ke * ke * ke)) + vec3(1., .5, .2) * kbJ * pow(ke, 7.) * .25; gl_FragColor.rgb = mix(gl_FragColor.rgb, kc, 1. - exp(-pow((dk - ${mula.toFixed(1)}) / ${panjang.toFixed(1)}, 1.3) * kbK)); } }\n#include <tonemapping_fragment>`); }; m.customProgramCacheKey = () => (kunci ? kunci() : '') + '|kb' + mula + ',' + panjang; return m; };
export function binaLangit() {
  const U = { ...LG, atas: { value: new T.Color() }, tengah: { value: new T.Color() }, bawah: { value: new T.Color() }, awan: { value: new T.Color() }, sisi: { value: new T.Color() }, S: { value: new T.Vector3(0, 1, 0) }, B: { value: new T.Vector3(-.45, .5, -.6).normalize() }, sj: { value: 0 }, ml: { value: 0 }, sg: { value: 1 }, md: { value: 0 }, t: { value: 0 }, tx: { value: hingar() } };
  const mat = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: LANGIT_GLSL + `varying vec3 v; uniform vec3 atas, tengah, bawah, awan, sisi, S, B; uniform float sj, ml, sg, md, t; uniform sampler2D tx;
void main() { vec3 n = normalize(v); float y = max(n.y, 0.), d = dot(n, S), k = max(d, 0.), hz = exp(-y * 5.5);
 vec2 sd = normalize(S.xz + 1e-5); float ke = dot(normalize(n.xz + 1e-5), sd) * .5 + .5;
 vec3 c = mix(mix(bawah, tengah, smoothstep(0., .24, y)), atas, smoothstep(.16, .78, y));
 c = mix(c, mix(vec3(.62, .3, .42), vec3(1., .5, .16), ke) * 1.05, sj * hz * (.25 + .6 * ke * ke)); c += vec3(1., .42, .1) * sj * pow(ke, 5.) * exp(-y * 11.) * .5;
 float nm = 1. - .93 * md; c += vec3(1., .82, .55) * (pow(k, 90.) * .32 + pow(k, 10.) * .1) * (sg + sj) * nm; float ck = smoothstep(.99935, .9996, d) * (sg + sj) * nm; 
 if (ml > .02) { vec2 q = vec2(atan(n.x, n.z) * 3.2, n.y * 5.); vec2 f = fract(q * 24.) - .5; vec2 id = floor(q * 24.) / 256.; float h = texture2D(tx, id + .002).g; c += vec3(.9, .94, 1.) * step(.9, h) * smoothstep(.09 * (h - .5) * 2., 0., length(f)) * (.45 + .55 * sin(t * (1. + h * 3.) + h * 90.)) * ml * nm * smoothstep(.03, .3, y); c += vec3(.62, .4, .2) * exp(-y * 16.) * .05 * ml; float b = dot(n, B); c += vec3(1., .96, .82) * smoothstep(.9992, .9994, b) * ml * nm * (.82 + .18 * texture2D(tx, n.xy * 9.).r) + vec3(.6, .66, 1.) * pow(max(b, 0.), 120.) * .3 * ml * nm; }
 if (fA > .5 && ml < .999) { vec3 f = mix(fotoL(fS, n, .5951, S.xz), fotoL(fM, n, .5817, S.xz) * .78, smoothstep(.15, .7, md)), j = fotoL(fJ, n, .6049, S.xz) * vec3(1.3, 1.04, .92); float js = sj / max(sj + sg, .001); f = mix(f, j, js); f = mix(f, mix(bawah * .9, f, .35), exp(-y * 26.) * (1. - js * .2)); f = mix(vec3(dot(f, vec3(.25, .5, .25))), f, mix(.8, 1., js)); f = mix(f, mix(f, vec3(1., .5, .2) * 1.1, .8), js * pow(ke, 6.) * exp(-y * 7.) * nm); c = mix(f * mix(vec3(1.42, 1.72, 1.62), vec3(1.5, 1.25, 1.2), js) * mix(1., .75, js * md), c * .4, ml); ck = 0.; }
 else if (y > .012) { vec2 p = n.xz / (y + .16); float a = texture2D(tx, p * .055 + t * .0006).r * .62 + texture2D(tx, p * vec2(.17, .23) + vec2(t * .0011, 0.)).r * .38; float tb = mix(.6, .3, md); a = smoothstep(tb, tb + mix(.24, .3, md), a) * smoothstep(.012, .14, y); vec3 w = mix(sisi, awan, clamp(texture2D(tx, p * .055 + sd * .03 + .01).r * 1.5 - .15 + k * .35, 0., 1.)); w += vec3(1., .45, .2) * sj * pow(k, 5.) * .55 * nm; c = mix(c, w, a * mix(.62, .93, md)); ck *= 1. - a; }
 c = mix(c, vec3(1., .95, .8) * 1.15, ck); gl_FragColor = vec4(c, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  return { mat, U, atur(K, dt = 0) { const { b, m } = K, kl = new T.Color(); for (const k in TITIK) { adunWarna(U[k].value, TITIK[k], b); const g = U[k].value, l = g.r * .3 + g.g * .55 + g.b * .15; kl.setRGB(l * .96, l * .99, l * 1.05); g.lerp(kl, m * .82).multiplyScalar(1 - m * .22); } U.S.value.copy(K.S); U.sj.value = b[1]; U.ml.value = b[2]; U.sg.value = b[0]; U.md.value = m; KABUS.kbB.value.copy(U.bawah.value); KABUS.kbS.value.copy(K.S); KABUS.kbJ.value = b[1]; KABUS.kbK.value = 1 + m * .9; } };
}
// arah cahaya: timur (x+) pada pagi dan barat (x-) pada petang; sudut dihadkan supaya bayang tidak terlalu panjang. Malam: cahaya bulan
export function arahCahaya(K, v) { const e = Math.max(-8, K.e) * RAD, x = Math.sin(K.a); K.S = new T.Vector3(x * Math.cos(e), Math.sin(e), Math.sqrt(Math.max(.02, 1 - x * x)) * Math.cos(e)).normalize(); if (K.e < -4.5) return v.set(-.5, .92, .62).normalize(); const t = T.MathUtils.clamp(K.e, 26, 62) * RAD, a = Math.max(-.86, Math.min(.86, x)); return v.set(a * Math.cos(t), Math.sin(t), Math.sqrt(1 - a * a) * Math.cos(t)); }
