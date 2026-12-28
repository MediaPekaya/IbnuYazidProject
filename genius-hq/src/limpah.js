// Lampu limpah malam di luar istana: bahan bangunan menyala lembut dan hangat, paling terang di kaki dinding dan di bawah birai.
// Dikira dalam shader (tiada PointLight), jadi tidak membebankan peranti.
import { daftar } from './suasana.js';
const uIs = daftar({ value: 0 });
export const suasanaIstana = s => { uIs.value = { siang: 0, senja: .3, malam: 1 }[s] || 0; };
export function limpahIstana(m, k = 1) {
  const a = m.onBeforeCompile, q = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { a.call(m, s, r); s.uniforms.uIs = uIs; s.fragmentShader = 'uniform float uIs;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .88, .68) * uIs * ${k.toFixed(2)} * (.5 + .4 * exp(-max(vGl.y - .8, 0.) * .42) + .22 * smoothstep(5., 9.5, vGl.y));`); }; m.customProgramCacheKey = () => q + '|istana' + k; return m;
}
