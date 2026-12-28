// Pintu utama bangunan yang terbuka waktu siang dan tertutup waktu malam (ikut waktu gerbang utama).
// Ruang di sebalik pintu ialah rakaman sebenar ruang dalam bangunan itu (aset/dalam-*.webp, enam arah), dipancarkan ke dalam satu
// kotak bilik mengikut kedudukan kamera, jadi ia nampak dalam dan bergerak betul walaupun dinding luar tidak ditebuk. Jana semula: node alat/dalam.cjs aset (pelayan tempatan di port 8123)
import * as T from 'three';
import { aset } from './aset.js';
import { ktk, mesh } from './zon.js';
import { toon, licin } from './gaya.js';
export const PINTU = [];
const muka = 384, kosong = () => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#cdbd9f'; x.fillRect(0, 0, 4, 4); return c; };
const KUB = new Map(), kubah = n => { let t = KUB.get(n); if (t) return t; t = new T.CubeTexture(Array.from({ length: 6 }, kosong)); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; KUB.set(n, t); return t; };
export async function muatDalam() { // dimuat di belakang, selepas office dibuka
  for (const [n, t] of KUB) await new Promise(r => { const i = new Image(); i.onload = () => { t.dispose(); t.image = Array.from({ length: 6 }, (_, k) => { const c = document.createElement('canvas'); c.width = c.height = muka; c.getContext('2d').drawImage(i, k * muka, 0, muka, muka, 0, 0, muka, muka); return c; }); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; r(); }; i.onerror = r; i.src = aset(`dalam-${n}.webp`); });
}
// ruang: kotak bilik di sebalik pintu dalam ukuran pintu { x1, x2, y1, y2, d } dan o = tempat rakaman diambil [x, y, z]
function ruang(n, w, h, R) {
  const m = new T.MeshBasicMaterial({ toneMapped: false }); kubah(n); m.onBeforeCompile = s => {
    s.uniforms.kD = { value: kubah(n) }; s.uniforms.kA = { value: new T.Vector3(R.x1, R.y1, -R.d) }; s.uniforms.kB = { value: new T.Vector3(R.x2, R.y2, .02) }; s.uniforms.kO = { value: new T.Vector3(...R.o) };
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vPt, vMt;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vPt = position; vMt = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vPt, vMt; uniform samplerCube kD; uniform vec3 kA, kB, kO;\nvoid main() {').replace('#include <map_fragment>', ` { vec3 r = normalize(vPt - vMt), q = mix(kA, kB, step(0., r)), t = (q - vPt) / (r + vec3(1e-5) * (step(0., r) * 2. - 1.)); vec3 u = vPt + r * min(min(t.x, t.y), t.z) - kO; diffuseColor.rgb = textureCube(kD, vec3(-u.x, u.yz)).rgb * (.72 + .28 * smoothstep(0., 1.6, -(vPt + r * min(min(t.x, t.y), t.z)).z)); }`);
  }; m.customProgramCacheKey = () => 'ruang'; const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.geometry.translate(0, h / 2, 0); return o;
}
const EM = '#d9a94a';
// jenis: 'kayu' (dua daun berengsel ke luar), 'kaca' (dua daun kaca berengsel), 'gelangsar' (dua daun kaca ke tepi)
export function pintuSiang(induk, n, { x, y, z, ry = 0, w, h, jenis, R, bingkai = '#ffffff' }) {
  const g = new T.Group(), D = []; g.position.set(x, y, z); g.rotation.y = ry; const l = w / 2; const r = ruang(n, w, h, R); g.add(r);
  for (const s of [-1, 1]) { const L = [], K = [], k = (a, b, d, u, v, e, c) => ktk(L, a, b, d, s * -u, v, e, c); // u: jarak dari engsel ke tengah pintu
    if (jenis === 'kayu') { k(l - .03, h - .04, .09, l / 2, .02, 0, '#7a4524'); for (const [v, hh] of [[.18, h * .36], [h * .47, h * .44]]) for (const e of [-.05, .05]) { k(l - .34, hh, .03, l / 2, v, e, '#5f3218'); k(l - .5, hh - .16, .05, l / 2, v + .08, e, '#94582e'); k(l - .62, .025, .056, l / 2, v + hh - .16, e, EM); k(l - .62, .025, .056, l / 2, v + .13, e, EM); } for (const e of [-.09, .09]) ktk(L, .035, .5, .035, -s * (l - .14), h * .38, e, EM); }
    else { for (const u of [.04, l - .05]) k(.08, h, .08, u, 0, 0, bingkai); for (const v of [0, h * .42, h - .1]) k(l - .02, .1, .08, l / 2, v, 0, bingkai); ktk(K, l - .12, h - .14, .025, -s * l / 2, .07, 0, '#bfe6fa'); for (const e of [-.08, .08]) ktk(L, .035, .7, .035, -s * (l - .16), h * .32, e, EM); }
    const e = new T.Group(); e.position.set(s * l, 0, .07); const b = mesh(L, toon({ vertexColors: true, roughness: jenis === 'kayu' ? .45 : .35 })); b.castShadow = true; e.add(b); if (K.length) { const c = mesh(K, licin({ vertexColors: true, roughness: .06, metalness: .2, transparent: true, opacity: .5 })); c.castShadow = false; c.renderOrder = 3; e.add(c); } g.add(e); D.push([e, s]); }
  induk.add(g); const p = { n, g, D, l, jenis, q: 0, r, R, titik: null }; PINTU.push(p); return p;
}
const V = new T.Vector3();
export function majuPintuSiang(dt, siang, orang) {
  for (const p of PINTU) { p.titik ??= p.g.getWorldPosition(new T.Vector3()); const b = siang || orang?.some(o => Math.hypot(o.x - p.titik.x, o.z - p.titik.z) < 2.6 && Math.abs(o.y - p.titik.y) < 1.6); if (b ? p.q >= 1 : p.q <= 0) { if (p.siap === b) continue; } p.siap = b;
    p.q = T.MathUtils.clamp(p.q + (b ? dt : -dt) / 1.5, 0, 1); const e = p.q * p.q * (3 - 2 * p.q); for (const [m, s] of p.D) if (p.jenis === 'gelangsar') m.position.x = s * (p.l + e * p.l * .94); else m.rotation.y = s * e * 1.72; p.r.visible = p.q > .002; }
}
