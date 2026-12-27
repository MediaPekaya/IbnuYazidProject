// Bangunan tidak pernah hilang tiba-tiba. Bumbung dibuka dengan pudar lembut bila masuk ke dalam, dan bila satu bangunan
// menghalang orang atau bilik yang dilihat, hanya sebahagian kecil di hadapan kamera menjadi lutsinar.
import * as T from 'three';
export const LUBANG = { uPdF: { value: new T.Vector3() }, uPdR: { value: 0 } };
// salinan bahan yang membaca semua nilai bahan asal secara langsung (warna, cahaya malam), dengan pudarnya sendiri
const salin = (m, u) => {
  const c = Object.create(m), id = new T.MeshBasicMaterial(); for (const k of ["id", "uuid"]) Object.defineProperty(c, k, { value: id[k], writable: true, configurable: true }); c.onBeforeCompile = (s, r) => {
    m.onBeforeCompile(s, r); if (!s.vertexShader.includes('#include <project_vertex>')) return; Object.assign(s.uniforms, LUBANG, { uPudar: u });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vPd;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vPd = mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vPd; uniform vec3 uPdF; uniform float uPdR, uPudar;
void main() { if (uPudar + uPdR > .005) { float k = uPudar; if (uPdR > .005) { vec3 f = (viewMatrix * vec4(uPdF, 1.)).xyz; float L = length(f), t = dot(vPd, f / L); if (t < L - 1.2) k = max(k, 1. - smoothstep(.78, 1., length(vPd - f * (t / L)) / max(.02, uPdR * t / L))); }
 if (k > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * .98 + .01) discard; } `);
  }; c.customProgramCacheKey = () => 'pudar' + m.customProgramCacheKey(); return c;
};
export function pasangPudar(z) { const u = z.uPudar = { value: 0 }, P = new Map(), f = m => P.get(m) || (P.set(m, salin(m, u)), P.get(m)); z.bumbung.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); }
// siapkan semua bahan, bentuk dan gambar pada kad grafik semasa memuat, supaya tiada sangkut bila kamera masuk ke bangunan kali pertama
export async function panaskan(pr, sc, cam, kumpulan, langkah) {
  const rt = new T.WebGLRenderTarget(8, 8, { samples: 4 }), bayang = pr.shadowMap.autoUpdate, tunggu = () => new Promise(r => setTimeout(r, 0)), had = performance.now() + (/panas=/.test(location.search) ? 9e4 : 9000);
  rt.isXRRenderTarget = true; rt.texture.colorSpace = T.SRGBColorSpace; rt.texture.internalFormat = 'RGBA8'; // sama seperti lukisan sebenar, supaya bahan yang disiapkan terus boleh dipakai
  for (const g of kumpulan) {
    if (performance.now() > had) break; const N = [], C = []; for (let q = g.parent; q; q = q.parent) { N.push([q, q.visible]); q.visible = true; } g.traverse(o => { N.push([o, o.visible]); o.visible = true; if (o.isMesh) { C.push([o, o.frustumCulled]); o.frustumCulled = false; } });
    const asas = new Set(); for (let q = g; q; q = q.parent) asas.add(q); const tutup = sc.children.filter(o => !asas.has(o) && !o.isLight && o.visible); for (const o of tutup) o.visible = false;
    const pulih = () => { for (const o of tutup) o.visible = true; for (const [o, v] of N) o.visible = v; for (const [o, v] of C) o.frustumCulled = v; };
    try { pr.shadowMap.autoUpdate = false; const l = pr.getRenderTarget(); pr.setRenderTarget(rt); pr.render(sc, cam); pr.setRenderTarget(l); } catch (e) { console.warn('panaskan', e); } pulih(); pr.shadowMap.autoUpdate = bayang; langkah?.(); await tunggu();
  }
  rt.dispose();
}
