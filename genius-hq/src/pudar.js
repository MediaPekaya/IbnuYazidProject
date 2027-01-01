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

// sasaran kecil dengan tetapan yang sama seperti lukisan sebenar, supaya shader yang disiapkan terus boleh dipakai
export const sasarKecil = (n = 8) => { const rt = new T.WebGLRenderTarget(n, n, { samples: 4 }); rt.isXRRenderTarget = true; rt.texture.colorSpace = T.SRGBColorSpace; rt.texture.internalFormat = 'RGBA8'; return rt; };
// hantar semua shader kepada kad grafik serentak dan tunggu tanpa menyekat (jauh lebih laju daripada satu demi satu)
export async function siapShader(pr, o, cam, sc = null) { const rt = sasarKecil(), l = pr.getRenderTarget(); pr.setRenderTarget(rt); let p; try { p = pr.compileAsync(o, cam, sc); } catch (e) { console.warn('shader', e); } pr.setRenderTarget(l); await Promise.race([p, new Promise(r => setTimeout(r, 12000))]); rt.dispose(); }
// shader untuk bahagian yang belum kelihatan: beberapa sekali jika kad grafik boleh menyiapkannya serentak, kalau tidak satu demi satu dengan rehat
export async function shaderBelakang(pr, sc, cam, rehat) {
  const L = [], dah = new Set(); sc.traverse(o => { if (!o.isMesh || !o.geometry?.attributes.position) return; const k = [].concat(o.material).map(m => m.uuid + (m.version || 0)).join() + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : ''); if (!dah.has(k)) { dah.add(k); L.push(o); } });
  const serentak = !!pr.extensions.get('KHR_parallel_shader_compile'), n = serentak ? 24 : 3; for (let i = 0; i < L.length; i += n) { const S = L.slice(i, i + n), a = pr.info.programs.length; await siapShader(pr, { traverse: f => S.forEach(f), traverseVisible() { } }, cam, sc); await rehat(); if (!serentak && pr.info.programs.length > a) await new Promise(r => setTimeout(r, 120)); }
}
// gambar dan bentuk yang belum pernah dilukis dihantar sedikit demi sedikit pada setiap bingkai, supaya kamera tidak tersangkut bila sampai ke situ
export class PanasLatar {
  constructor(pr) { this.pr = pr; this.g = []; this.x = []; this.dah = new WeakSet(); this.rt = new T.WebGLRenderTarget(1, 1); this.sc = new T.Scene(); this.m = new T.Mesh(undefined, new T.MeshBasicMaterial({ colorWrite: false })); this.m.frustumCulled = false; this.sc.add(this.m); this.k = new T.Camera(); }
  tambah(o) { const D = this.dah, X = t => { if (t?.isTexture && !t.isRenderTargetTexture && !t.isCubeTexture && t.image && !D.has(t)) { D.add(t); this.x.push(t); } }; o.traverse(q => { if (!q.isMesh) return; if (q.geometry && !D.has(q.geometry)) { D.add(q.geometry); this.g.push(q.geometry); } for (const m of [].concat(q.material)) { if (!m || D.has(m)) continue; D.add(m); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'lightMap', 'aoMap']) X(m[k]); if (m.uniforms) for (const k in m.uniforms) X(m.uniforms[k]?.value); } }); }
  langkah(had = 4) { if (!this.g.length && !this.x.length) return false; const t = performance.now(), { pr, m } = this, l = pr.getRenderTarget(), au = pr.shadowMap.autoUpdate; pr.shadowMap.autoUpdate = false; pr.setRenderTarget(this.rt); try { do { if (this.x.length) { const x = this.x.shift(); if (x.version > 0) pr.initTexture(x); } else if (this.g.length) { const g = this.g.shift(); if (!g.attributes.position || g.userData.buang) continue; m.geometry = g; m.morphTargetInfluences = undefined; m.updateMorphTargets(); pr.render(this.sc, this.k); } else break; } while (performance.now() - t < had); } catch (e) { console.warn('panas', e); } pr.setRenderTarget(l); pr.shadowMap.autoUpdate = au; return true; }
}
