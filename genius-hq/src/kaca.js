// Kaca tingkap sebenar: gelap di dalam, langsir berlipat pada sesetengah bilik, memantul langit dan tanah ikut arah pandang.
// Pada waktu malam cahaya lampu bilik (emissive bahan) kelihatan melalui langsir, tidak rata.
import './pejabat.js';
import { kacaGLSL } from './nyata.js';
const ML = 'float mlm = clamp(dot(totalEmissiveRadiance, vec3(.45)) * 1.6, 0., 1.);';
export const kacaTingkap = (m, { T = 3.5, a0 = .1 } = {}) => { m.defines = { ...m.defines, KACA_T: '' }; const dulu = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { dulu?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', kacaGLSL(ML, T, a0) + '\n#include <lights_physical_fragment>'); }; m.customProgramCacheKey = () => 'kacaT' + T + '|' + a0; return m; };
// Layar kain menara: anyaman dan lipatan antara jahitan. Waktu malam setiap panel disuluh dari bawah dan dari tepi, jadi cahayanya pudar ke atas.
export const layarBercahaya = (m, y0 = 14, tinggi = 208, panel = 13) => { const dulu = m.onBeforeCompile, kunci = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { dulu?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', `{ float y = clamp((vGl.y - ${y0.toFixed(1)}) / ${tinggi.toFixed(1)}, 0., 1.), q = y * ${panel.toFixed(1)}, f = fract(q), e = dot(totalEmissiveRadiance, vec3(.3333)), ml = smoothstep(.24, .42, e);
 float lp = .5 + .5 * sin(vGl.x * .55 + sin(vGl.y * .21) * 1.4), tk = .9 + .1 * lp; diffuseColor.rgb *= tk * (.88 + .12 * smoothstep(.0, .12, f) * smoothstep(1., .9, f));
 float lb = 46. * (1. - y * .8), tp = smoothstep(lb * .25, lb * .55, abs(vGl.x - 150.)); float sb = exp(-f * 2.4) * .95 + .16, tj = .5 + .5 * cos((vGl.x - 150.) * .9); vec3 w = totalEmissiveRadiance;
 vec3 mm = w * (sb * (.72 + .28 * tj) + .55 * tp * (1. - f * .5)) * (1.05 - .45 * y) + vec3(1., .8, .55) * .5 * exp(-y * 13.);
 totalEmissiveRadiance = mix(w * tk, mm, ml); }\n#include <lights_physical_fragment>`); }; m.customProgramCacheKey = () => 'layar' + (kunci?.() || ''); return m; };
