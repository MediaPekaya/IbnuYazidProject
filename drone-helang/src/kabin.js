// Kabin juruterbang: setiap drone ada dalaman sendiri (alat/kabin.py, alat/kabin_armada.py), tertutup 360 darjah.
// Warna bucu = cahaya langit yang masuk melalui tingkap, dipanggang; jadi tiada bayang masa nyata diperlukan di dalam kabin.
import * as T from 'three';
import { muatGlb } from './drone.js';
export const failKabin = (k, ringan) => `aset/kabin/${k}${ringan ? '-ringan' : ''}.glb`;
const PADAM = new T.MeshBasicMaterial({ colorWrite: false }), dalam = { value: .06 };
const tampal = m => { m.vertexColors = true; m.customProgramCacheKey = () => 'kabin'; m.onBeforeCompile = s => { s.uniforms.uDalam = dalam; s.fragmentShader = 'uniform float uDalam;\n' + s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <aomap_fragment>', `
  float aoK = vColor.r, aoL = aoK * aoK;
  reflectedLight.indirectDiffuse *= aoK; reflectedLight.indirectDiffuse += diffuseColor.rgb * uDalam * (.35 + aoK); reflectedLight.directDiffuse *= aoL;
  reflectedLight.indirectSpecular *= mix(aoL, 1., .12); reflectedLight.directSpecular *= aoL;
  #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= mix(aoL, 1., .12); clearcoatSpecularDirect *= aoL;
  #endif`); }; return m; };
// lapisan licin (clearcoat) hanya pada PC; telefon guna bahan biasa supaya kokpit lancar
const biasa = m => { if (!m.isMeshPhysicalMaterial) return m.clone(); const q = new T.MeshStandardMaterial(); for (const k of ['color', 'map', 'normalMap', 'roughnessMap', 'emissive', 'emissiveIntensity', 'metalness', 'roughness', 'normalScale']) if (m[k] !== undefined) q[k] = m[k] && m[k].clone && !m[k].isTexture ? m[k].clone() : m[k]; q.roughness = Math.min(q.roughness, .5); return q; };
export class Kabin {
  static async muat(asas, B, { ringan = false, model }) { return new Kabin((await muatGlb(asas + failKabin(model, ringan))).scene, B, ringan); }
  constructor(akar, B, ringan) {
    this.g = akar; this.skrin = [[], [], []]; this.kaca = []; this.bahan = new Map(); let warna = {}; akar.traverse(o => { if (o.userData.warna) warna = o.userData.warna; });
    akar.traverse(o => {
      if (!o.isMesh) return; const n = o.material.name.replace(/^_/, ''), a = n.replace(/\d+$/, ''), s = /^Skrin_(\d)/.exec(n); o.matrixAutoUpdate = false; o.updateMatrix(); o.castShadow = o.receiveShadow = false;
      if (s) { this.skrin[+s[1]].push(o); return; } if (a === 'Kaca') { o.material = B.Kaca; this.kaca.push(o); return; }
      let m = this.bahan.get(n); if (!m) { m = ringan ? biasa(B[a]) : B[a].clone(); const c = warna[n]; if (/^LED/.test(a)) { m.vertexColors = false; if (c) m.emissive.set(c); m.emissiveIntensity = 2.4; } else { if (c) m.color.set(c); else { const g = m.color, l = Math.max(g.r, g.g, g.b); if (!m.map && l < .05) g.multiplyScalar(Math.min(2.6, .05 / l)); } if (m.map) m.color.setScalar(2); tampal(m); } this.bahan.set(n, m); } o.material = m;
    });
  }
  // kedalaman kabin ditulis dahulu pada paras paling dekat: piksel bandar yang terlindung oleh dinding kabin tidak dikira langsung
  topeng(r, ad, kam) { const gl = r.getContext(), e = ad.overrideMaterial, b = ad.environment; for (const o of this.kaca) o.visible = false; ad.overrideMaterial = PADAM; ad.environment = null; gl.depthRange(0, 0); r.render(ad, kam); gl.depthRange(0, 1); ad.overrideMaterial = e; ad.environment = b; for (const o of this.kaca) o.visible = true; }
  buang() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); for (const m of this.bahan.values()) m.dispose(); }
}
export const cahayaDalam = v => { dalam.value = v; };
