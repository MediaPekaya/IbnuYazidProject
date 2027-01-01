// Rupa sebenar: tekstur foto (Poly Haven dan ambientCG, CC0) dilekat ikut kedudukan dunia pada setiap bahan, dan langit daripada foto langit sebenar.
// Jenis bahan dikenal daripada warna, kasar dan arah muka; bahan tertentu boleh ditetapkan dengan lapisTetap(). Benda yang bergerak guna bergerak() supaya corak tidak menggelongsor.
import * as T from 'three';
import { aset } from './aset.js';
export const LP = { plaster: 0, marmar: 1, konkrit: 2, tar: 3, rumput: 4, daun: 5, pasir: 6, genting: 7, kayu: 8, turap: 9, batu: 10, kain: 11, bata: 12 }; const NL = 13;
const kosong = (r, g, b, a) => { const t = new T.DataArrayTexture(new Uint8Array(NL * 4).map((_, i) => [r, g, b, a][i % 4]), 1, 1, NL); t.needsUpdate = true; return t; };
export const NY = { uNW: { value: kosong(156, 156, 156, 128) }, uNB: { value: kosong(128, 128, 128, 255) }, uNh: { value: 1 }, uKm: { value: 0 } }; // uNh 0 = peranti ringan (tanpa normal dan tanpa kotoran halus)
NY.uNW.value.colorSpace = T.SRGBColorSpace;
export const tetapHalus = v => { NY.uNh.value = v; };
const gambar = f => new Promise((r, j) => { const i = new Image(); i.decoding = 'async'; i.onload = () => r(i); i.onerror = j; i.src = aset(f); });
const rehat = () => new Promise(r => setTimeout(r));
// muat selapis demi selapis supaya peranti tidak tersekat
export async function muatTekstur(ringan) {
  const n = ringan ? 256 : 512, [a, b] = await Promise.all([gambar('nyata/warna.webp'), gambar('nyata/bentuk.webp')]), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), s = a.width;
  const W = new Uint8Array(n * n * 4 * NL), B = ringan ? null : new Uint8Array(n * n * 4 * NL), L = n * n * 4;
  for (let i = 0; i < NL; i++) { x.drawImage(a, 0, i * s, s, s, 0, 0, n, n); W.set(x.getImageData(0, 0, n, n).data, i * L); await rehat(); x.drawImage(b, 0, i * s, s, s, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; for (let k = 0; k < L; k += 4) W[i * L + k + 3] = d[k + 2]; B?.set(d, i * L); await rehat(); }
  const jadi = (D, warna) => { const t = new T.DataArrayTexture(D, n, n, NL); if (warna) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = !warna ? 1 : ringan ? 2 : 4; t.needsUpdate = true; return t; };
  NY.uNW.value = jadi(W, 1); if (B) NY.uNB.value = jadi(B);
}
export const lapisTetap = (m, l, skala = 0) => { m.defines = { ...m.defines, NYATA: l, ...(skala ? { NYATA_S: skala.toFixed(4) } : {}) }; return m; };
export const bergerak = m => { m.defines = { ...m.defines, NYATA_GERAK: '' }; return m; };

// bilik di sebalik kaca: dinding, siling, lantai dan perabot dikira daripada arah pandang, jadi ia beralih mengikut kedalaman sebenar bila kamera bergerak.
// q = kedudukan dalam bilik (meter dari kiri dan dari lantai), s = lebar dan tinggi bilik, d = arah pandang (kanan, atas, ke dalam), h = nombor rawak bilik
export const BILIK_GLSL = `vec4 bilikK(vec2 q, vec2 s, vec3 d, float h) { float D = 3.4 + 2.2 * fract(h * 7.3); d.z = max(d.z, .06); vec3 i = 1. / (abs(d) + 1e-4); float tx = (d.x > 0. ? s.x - q.x : q.x) * i.x, ty = (d.y > 0. ? s.y - q.y : q.y) * i.y, tz = D * i.z, t = min(tx, min(ty, tz)); vec3 p = vec3(q, 0.) + d * t, c;
 vec3 dd = mix(vec3(.58, .5, .4), mix(vec3(.5, .55, .56), vec3(.6, .44, .34), step(.66, h)), step(.33, h)); float a = 1. - .6 * p.z / D, lm = 0.;
 if (t == ty) { if (d.y > 0.) { c = vec3(.62); lm = step(abs(p.x - s.x * .5), .5) * step(abs(p.z - D * .45), .5); } else { c = mix(vec3(.3, .19, .11), vec3(.42, .4, .37), step(.5, fract(h * 3.7))); c = mix(c, vec3(.32, .1, .08), step(abs(p.x - s.x * .5), 1.) * step(abs(p.z - D * .5), .8) * step(.4, h)); } }
 else if (t == tz) { c = dd; float x = p.x / s.x, y = p.y; c = mix(c, vec3(.22, .13, .08), step(y, .95) * step(.12, x) * step(x, .62)); c = mix(c, vec3(.1, .12, .16), step(1.25, y) * step(y, 2.) * step(.2, x) * step(x, .2 + .28 * h)); c = mix(c, vec3(.2, .33, .18), step(y, 1.3) * step(.72, x) * step(x, .82)); }
 else { c = dd * .82; c = mix(c, vec3(.25, .16, .1), step(p.y, 2.05) * step(abs(p.z - D * .7), .42) * step(.5, h)); }
 return vec4(c * a, lm); }\n`;
// kaca tingkap: bilik dan langsir kelihatan di dalam, kaca memantul langit dan tanah ikut arah pandang (dipakai juga oleh kaca.js). T = tinggi tingkat, a0 = aras lantai bawah
export const KACA_PANTUL = `vec3 rf = reflect(vK, normalize(gN + vec3(sin(vGl.y * 2.1 + h * 9.), sin(u * 1.7 + h * 20.) * .7, sin(u * 2.3)) * .022)); float fr = .09 + .91 * pow(1. - abs(dot(gN, vK)), 5.);
 vec3 lg = mix(vec3(.62, .74, .86), vec3(.17, .36, .68), smoothstep(.0, .55, rf.y)); lg = mix(lg, vec3(.95), .55 * smoothstep(.35, .75, .5 + .5 * sin(rf.x * 7. + sin(rf.y * 11.)) * sin(rf.z * 5. + 2.))); lg = mix(vec3(.11, .125, .085), lg, smoothstep(-.1, .04, rf.y));`;
export const kacaGLSL = (malam, T = 3.5, a0 = .1) => `{ vec3 gN = normalize(transpose(mat3(viewMatrix)) * vNormal), vK = normalize(vGl - cameraPosition); if (dot(gN, vK) > 0.) gN = -gN;
 vec2 tg = normalize(vec2(gN.z, -gN.x) + 1e-5); float u = dot(vGl.xz, tg), fw = fwidth(u * 6.); vec2 sb = vec2(3.7, ${T.toFixed(2)}), pb = vec2(u + .7, vGl.y - ${a0.toFixed(2)}), sl = floor(pb / sb); float h = fract(sin(dot(sl, vec2(12.9898, 78.233))) * 43758.5453), lp = mix(.5 + .32 * sin(u * 38.) + .18 * sin(u * 61. + 1.3), .5, smoothstep(.25, 1.2, fw)), tk = step(abs(gN.y), .4);
 vec3 dl = vec3(dot(vK.xz, tg), vK.y, -dot(vK, gN)); vec4 bl = bilikK(pb - sl * sb, sb, dl, h); float hx = (pb.x - sl.x * sb.x) / sb.x, ls = tk * max(step(.8, h), step(.25, h) * step(.26, abs(hx - .5))); vec3 kl = mix(vec3(.55, .47, .36), vec3(.5, .53, .55), step(.5, fract(h * 5.1))) * (.5 + .6 * lp);
 vec3 dalam = mix(vec3(.012, .016, .021), mix(bl.rgb * .16, kl * .3, ls), tk);
 ${KACA_PANTUL}
 ${malam}
 vec3 cb = mix(vec3(1.), mix(bl.rgb * 1.5 + bl.a * 1.4, kl * 1.5, ls), tk); diffuseColor.rgb = dalam; roughnessFactor = .07; metalnessFactor = 0.; totalEmissiveRadiance *= (.45 + .7 * h) * cb; totalEmissiveRadiance += lg * fr * (1. - .93 * mlm) * .95; }`;
const KEPALA = `precision highp sampler2DArray; uniform sampler2DArray uNW, uNB; uniform float uNh, uKm; vec3 nyT = vec3(0.); float nyK = 0., nyKc = 0.;
${BILIK_GLSL}
#if defined(NYATA) || (!defined(USE_MAP) && !defined(NYATA_GERAK))
#define NYATA_ADA
#endif
`;
const WARNA = `#include <metalnessmap_fragment>
#ifndef MANUSIA
{ vec3 c = sqrt(max(diffuseColor.rgb, 0.)); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), d = mx - mn, sa = d / max(mx, .01), hu = (c.g - c.b) / max(d, .01), em = 0., dn = 0.; vec3 gx = dFdx(vGl), gy = dFdy(vGl), gn = normalize(cross(gx, gy) + vec3(1e-9)), q = abs(gn);
#ifndef USE_MAP
 em = step(c.g, c.r) * step(c.b, c.g) * smoothstep(.55, .6, hu) * (1. - smoothstep(.79, .82, hu)) * smoothstep(.42, .5, sa) * smoothstep(.62, .7, mx);
 roughnessFactor = mix(roughnessFactor, .32, em); metalnessFactor = mix(metalnessFactor, .7, em); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .6, .19) * (.6 + .5 * mx), em);
 float bi = step(c.r, c.b) * step(c.g, c.b) * smoothstep(.5, .62, sa) * (1. - smoothstep(.62, .8, c.g)); roughnessFactor = mix(roughnessFactor, .34, bi);
 // kaca tingkap: biru langit cerah menjadi kaca gelap yang memantul langit
 float kc = step(c.r, c.g) * step(c.g, c.b) * smoothstep(.45, .55, sa) * smoothstep(.62, .72, c.b) * smoothstep(.36, .46, c.g) * (1. - smoothstep(.6, .8, q.y)); nyKc = kc;
 dn = step(c.r, c.g) * step(c.b, c.g) * smoothstep(.22, .36, sa) * (1. - smoothstep(.3, .42, (c.b - c.r) / max(d, .01)));
 // warna cat sebenar tidak sepekat warna skrin
 { float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, mix(c.r > c.b ? .93 : .78, 1., max(em, kc))); diffuseColor.rgb = min(diffuseColor.rgb, vec3(.82)); }
#endif
#ifdef NYATA_ADA
 float jh = dot(vViewPosition, vViewPosition); // jauh: purata tekstur sama dengan warna asal, jadi tidak perlu dibaca
 bool lr = vGl.y > 3.4 || vGl.x < -193. || vGl.x > 128.5 || vGl.z < -31. || vGl.z > 236.; // genting dan bata hanya di luar kompleks atau di bumbung, bukan pada perabot
 bool ats = q.y > .8; int L = -1; float S = .35, kw = 1., kn = 1.;
#ifdef NYATA
 L = NYATA; ats = q.y > .5;
#else
 if (em > .5 || kc > .5) L = -1;
 else if (dn > .3 && roughnessFactor < .4) L = -1;
 else if (dn > .3) L = ats && gn.y > 0. ? 4 : 5;
 else if (sa < .17) { if (mx < .52) { L = ats && vGl.y < .6 && mx > .16 ? 3 : -1; } else if (roughnessFactor < .4) L = 1; else L = ats ? 2 : 0; }
 else if (c.r >= c.g && c.g >= c.b) { if (mx > .74 && sa < .42) L = roughnessFactor < .4 ? 1 : ats ? 2 : 0; else if (q.y > .22 && q.y < .982 && hu < .5 && roughnessFactor > .5 && lr) L = 7; else if (!ats && hu < .34 && sa > .4 && mx > .5 && lr) L = 12; else if (hu > .2 && hu < .72 && mx > .2) L = 8; }
 else if (roughnessFactor > .5 && mx > .5) L = 0;
#endif
 if (L >= 0) {
  vec2 uv, ux, uy; bool bx = q.x > q.z;
  if (L == 7 && !ats) { float s = 1. / max(.25, sqrt(1. - q.y * q.y)); uv = vec2(bx ? vGl.z : vGl.x, vGl.y * s); ux = vec2(bx ? gx.z : gx.x, gx.y * s); uy = vec2(bx ? gy.z : gy.x, gy.y * s); }
  else if (ats || q.y > max(q.x, q.z)) { uv = vGl.xz; ux = gx.xz; uy = gy.xz; } else if (bx) { uv = vGl.zy; ux = gx.zy; uy = gy.zy; } else { uv = vGl.xy; ux = gx.xy; uy = gy.xy; }
  if (L == 0) { S = .42; kw = .42; } else if (L == 1) { S = .23; kw = .42; kn = 0.; } else if (L == 2) { S = .3; kw = .5; } else if (L == 3) { S = .55; kw = .9; } else if (L == 4) S = .5; else if (L == 5) { S = .75; kw = .85; kn = 1.5; } else if (L == 6) S = .3; else if (L == 7) { S = .36; kn = 1.6; } else if (L == 8) { S = .7; kw = 1.1; if (!ats) { uv = uv.yx; ux = ux.yx; uy = uy.yx; } } else if (L == 9) S = .4; else if (L == 10) S = .22; else if (L == 11) S = 1.8; else { S = .55; kw = .8; }
#ifdef NYATA_S
  S = NYATA_S;
#endif
  float pj = dot(ux, ux) + dot(uy, uy), kl = 1. - smoothstep(.12, .34, sqrt(pj) * S); vec4 t = vec4(vec3(.3333), .5); if (kl > 0.) t = mix(t, textureGrad(uNW, vec3(uv * S, float(L)), ux * S, uy * S), kl); vec3 w = t.rgb * 3.;
  // sampel kedua pada skala besar memecahkan ulangan dan memberi tompok cuaca
  if (uNh > .5 && L != 0 && L != 1 && L != 7 && L != 8 && L != 11 && L != 12 && jh < 250000.) { vec2 k = L == 0 ? vec2(.31, .035) : vec2(.071, .067); vec3 z = textureLod(uNW, vec3(uv * k + .37, L == 2 ? 10. : float(L)), max(2., .5 * log2(pj * 1300. + 1e-6))).rgb * 3.; float zl = dot(z, vec3(.333)); w *= mix(1., clamp(zl, .55, 1.5), L == 0 ? .05 : L == 1 ? .12 : L == 2 ? .07 : L == 4 || L == 6 ? .5 : .22); }
  if (L == 4) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.092, .128, .034) * (.55 + .7 * dot(diffuseColor.rgb, vec3(.3, .59, .11)) / .22), .86);
  if (L == 4 && uNh > .5) { float tp = dot(textureLod(uNW, vec3(uv * .013 + .2, 4.), 3.).rgb, vec3(1.)), tq = dot(textureLod(uNW, vec3(uv * .037 + .6, 6.), 4.).rgb, vec3(1.)); diffuseColor.rgb *= mix(vec3(.74, .86, .8), vec3(1.22, 1.1, .82), smoothstep(.72, 1.28, tp)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.02, .7), smoothstep(1.02, 1.3, tq) * .6); }
  if (L == 5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .1, .028) * (.5 + 1.3 * mx * mx), .72);
  if (L == 3) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.333))) * vec3(1.01, 1., .985) * 1.05, .92);
  if ((L == 3 || L == 2 || L == 9) && ats && jh < 14400.) { float pd = 1. - smoothstep(4900., 14400., jh); vec2 g = vGl.xz; float n1 = dot(textureLod(uNW, vec3(g * .043 + .1, 2.), 1.5).rgb, vec3(1.)), n2 = dot(textureLod(uNW, vec3(g * .19 + .4, 10.), 1.).rgb, vec3(1.));
   if (L == 3) { diffuseColor.rgb *= mix(1., .8 + .22 * n1, pd); vec2 ck = floor(g / 9.), cf = fract(g / 9.), cr = fract(sin(vec2(dot(ck, vec2(127.1, 311.7)), dot(ck, vec2(269.5, 183.3)))) * 43758.5453); vec2 tp = abs(cf - .25 - cr * .5) - vec2(.05 + .09 * cr.y, .04 + .07 * cr.x); float pt = step(.72, fract(cr.x * 7.)) * (1. - smoothstep(-.004, .004, max(tp.x, tp.y))); diffuseColor.rgb *= mix(1., .68, pt * pd);
    float rt = abs(fract(n2 * 1.7 + sin(g.x * .21) * .6 + sin(g.y * .17) * .6) - .5); diffuseColor.rgb *= 1. - .5 * (1. - smoothstep(.0, .035, rt)) * step(.55, fract(cr.y * 5.)) * pd;
    vec2 mk = floor(g / 23.), mr = fract(sin(vec2(dot(mk, vec2(41.3, 289.1)), dot(mk, vec2(157.7, 97.3)))) * 23421.631), mp = g - (mk + .2 + .6 * mr) * 23.; float md = length(mp), lb = step(md, .36) * step(.35, mr.x) * pd; if (lb > 0.) { float pl = step(.5, fract(mp.x * 9.)) * step(.5, fract(mp.y * 9.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .065, .06) * (1. + .9 * pl) * (md > .31 ? .45 : 1.), lb); metalnessFactor = .5; } }
   else diffuseColor.rgb *= mix(1., (.86 + .15 * n1) * (1. - .16 * smoothstep(1.05, 1.5, n2)), pd); }
  diffuseColor.rgb *= max(vec3(0.), mix(vec3(1.), w, kw)); roughnessFactor = clamp(roughnessFactor * mix(1., t.a * 2., .6), .05, 1.); if (L == 4 || L == 5 || L == 6) roughnessFactor = .95; metalnessFactor *= .3;
  if (uNh > .5 && kn > 0. && jh < 3600.) { vec2 n = (textureLod(uNB, vec3(uv * S, float(L)), max(0., .5 * log2(max(dot(ux, ux), dot(uy, uy)) * S * S * 262144. + 1e-6) - .7)).xy - .5) * 2. * kn * (1. - smoothstep(1600., 3600., jh)); if (L == 8 && !ats) n = n.yx; nyT = (ats || q.y > max(q.x, q.z)) && L != 7 ? vec3(n.x, 0., -n.y) : bx ? vec3(0., n.y, n.x) : vec3(n, 0.); nyK = 1.; }
 }
#endif
}
#endif`;
export const pasangNyata = s => {
  if (!s.fragmentShader.includes('#define STANDARD')) return; Object.assign(s.uniforms, NY);
  s.fragmentShader = KEPALA + s.fragmentShader.replace('#include <metalnessmap_fragment>', WARNA).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (nyK > 0.) normal = normalize(normal + (viewMatrix * vec4(nyT, 0.)).xyz);').replace('#include <lights_physical_fragment>', '#if !defined(MANUSIA) && !defined(USE_MAP) && !defined(KACA_T)\n if (nyKc > .5) ' + kacaGLSL('float mlm = uKm; if (h > .5) totalEmissiveRadiance += vec3(1., .74, .42) * uKm * .5;') + '\n#endif\n#include <lights_physical_fragment>');
};

// ---- langit: foto langit sebenar (cerah berawan, mendung, senja). Matahari dalam foto diputar ikut arah matahari sebenar
const hitam = () => { const t = new T.DataTexture(new Uint8Array([120, 150, 190, 255]), 1, 1); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
export const LG = { fS: { value: hitam() }, fM: { value: hitam() }, fJ: { value: hitam() }, fA: { value: 0 } };
export async function muatLangit() { await Promise.all([['fS', 'siang'], ['fM', 'mendung'], ['fJ', 'senja']].map(async ([k, n]) => { const t = new T.Texture(await gambar(`nyata/langit-${n}.webp`)); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; LG[k].value = t; })); LG.fA.value = 1; }
export const LANGIT_GLSL = `uniform sampler2D fS, fM, fJ; uniform float fA;
vec3 fotoL(sampler2D t, vec3 n, float u0, vec2 S) { float a = (atan(n.z, n.x) - atan(S.y, S.x)) / 6.2831853; vec3 c = texture2D(t, vec2(u0 + a, max(asin(clamp(n.y, 0., 1.)) / 1.5707963, .002))).rgb / 1.6; return c / (1. - .6 * c); }\n`;
