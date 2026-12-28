// Bahan drone: warna, karbon, emas, kaca. AO datang daripada warna bucu (dipanggang dalam Blender) dan hanya menggelapkan cahaya tidak langsung.
import * as T from 'three';
export const VARIAN = {
  obsidian: { nama: 'Obsidian Emas', cat: '#33353a', logamCat: .75, kasar: .3, gelap: '#17181b', emas: '#e2b36f', led: '#ffb45e' },
  mutiara: { nama: 'Mutiara Diraja', cat: '#e9e5dc', logamCat: .08, kasar: .26, gelap: '#24252a', emas: '#dba863', led: '#fff1dc' },
  laut: { nama: 'Biru Lautan', cat: '#12557a', logamCat: .55, kasar: .2, gelap: '#0c1a24', emas: '#e3bd78', led: '#5fe4ff' },
  titanium: { nama: 'Titanium Malam', cat: '#7f858c', logamCat: .92, kasar: .34, gelap: '#1b1d21', emas: '#c9ced6', led: '#7fd6ff' },
  zamrud: { nama: 'Zamrud Istana', cat: '#0c4a3a', logamCat: .7, kasar: .26, gelap: '#0d1614', emas: '#e6bd72', led: '#8dffcf' },
  marun: { nama: 'Marun Sultan', cat: '#5e0f1c', logamCat: .7, kasar: .26, gelap: '#170c0e', emas: '#eabf7d', led: '#ffb08a' },
};
// pilihan warna badan, bingkai (aksen logam) dan lampu; pengguna juga boleh pilih warna sendiri
export const WARNA = {
  badan: ['#17181b', '#33353a', '#7f858c', '#e9e5dc', '#a80f16', '#5e0f1c', '#d2571a', '#d9a514', '#0c4a3a', '#1f7a3f', '#0f5fb8', '#0b2347', '#0a8f9c', '#5a2a9c', '#c23a78'],
  aksen: ['#e2b36f', '#c9ced6', '#c4794a', '#1d1f23', '#e8564e', '#48b2ff', '#4fd08a', '#b58bff'],
  led: ['#ffb45e', '#ffffff', '#5fd0ff', '#2f6bff', '#4dff9a', '#ff4d5e', '#ff5ad1', '#b07bff'],
};
export const sahWarna = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const TANPA_AO = new Set(['Tingkap', 'Permata', 'Air', 'LEDPusar', 'Bara', 'Mutiara', 'LED', 'LEDMerah', 'Lampu', 'Kaca', 'Tulisan', 'TulisanPutih']);
const aoTampal = m => {
  m.vertexColors = true; m.customProgramCacheKey = () => 'ao-helang';
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '').replace('#include <aomap_fragment>', `
      float aoH = clamp(vColor.r * 1.08, 0., 1.);
      reflectedLight.indirectDiffuse *= aoH; reflectedLight.directDiffuse *= mix(1., aoH, .35);
      float soH = clamp(pow(saturate(dot(geometryNormal, geometryViewDir)) + aoH, exp2(-16. * material.roughness - 1.)) - 1. + aoH, 0., 1.);
      reflectedLight.indirectSpecular *= soH; reflectedLight.directSpecular *= mix(1., soH, .4);
      #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect *= soH;
      #endif`);
  };
  return m;
};
export async function muatTekstur(asas, aniso = 8) {
  const L = new T.TextureLoader().setCrossOrigin('anonymous'), o = {};
  await Promise.all(['karbon_n', 'karbon_w', 'karbon_r', 'halus_n', 'berus_n', 'berus_r'].map(async n => { const t = await L.loadAsync(`${asas}aset/tekstur/${n}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; if (n.endsWith('_w')) t.colorSpace = T.SRGBColorSpace; o[n] = t; }));
  return o;
}
export function buatBahan(tx, { ringan = false } = {}) {
  const ulang = (t, s) => { const q = t.clone(); q.repeat.set(s, s); q.needsUpdate = true; return q; }, v2 = x => new T.Vector2(x, x);
  const P = o => new T.MeshPhysicalMaterial(o), S = o => new T.MeshStandardMaterial(o), K = ringan ? S : P, lapis = (a, b) => ringan ? {} : { clearcoat: a, clearcoatRoughness: b };
  const B = {
    Cat: P({ metalness: .75, roughness: .3, normalMap: ulang(tx.halus_n, .5), normalScale: v2(.04), clearcoat: 1, clearcoatRoughness: .04 }),
    CatGelap: K({ metalness: .35, roughness: .44, normalMap: ulang(tx.halus_n, .6), normalScale: v2(.25), ...lapis(.35, .28) }),
    Karbon: P({ map: tx.karbon_w, metalness: .15, roughness: 1, roughnessMap: tx.karbon_r, normalMap: tx.karbon_n, normalScale: v2(.5), clearcoat: 1, clearcoatRoughness: .05 }),
    Emas: S({ metalness: 1, roughness: .2 }),
    Titan: S({ color: '#b0aeab', metalness: 1, roughness: .62, roughnessMap: tx.berus_r, normalMap: tx.berus_n, normalScale: v2(.15) }),
    Kuprum: S({ color: '#d5803f', metalness: 1, roughness: .3 }),
    Gelap: S({ color: '#1a1a1c', metalness: 0, roughness: .6, normalMap: ulang(tx.halus_n, .8), normalScale: v2(.2) }),
    Getah: S({ color: '#1b1b1d', metalness: 0, roughness: .85, normalMap: ulang(tx.halus_n, .8), normalScale: v2(.4) }),
    KacaHitam: K({ color: '#07080a', metalness: 0, roughness: .05, ...lapis(1, .01) }),
    Bilah: S({ color: '#212226', metalness: .2, roughness: .42, normalMap: ulang(tx.halus_n, .5), normalScale: v2(.12), side: T.DoubleSide }),
    LensaDalam: P({ color: '#0a0716', metalness: .55, roughness: .04, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [260, 420], clearcoat: 1, clearcoatRoughness: 0 }),
    Kaca: P({ color: '#cfdcff', metalness: 0, roughness: 0, transparent: true, opacity: .13, iridescence: .7, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 380], clearcoat: 1, clearcoatRoughness: 0, depthWrite: false }),
    LED: S({ color: '#000', emissive: '#ffb45e', emissiveIntensity: 5 }), Bara: S({ color: '#140a06', emissive: '#ff6a1e', emissiveIntensity: .5, side: T.DoubleSide }), LEDPusar: S({ color: '#000', emissive: '#ffb45e', emissiveIntensity: 6 }), LEDMerah: S({ color: '#200', emissive: '#ff1608', emissiveIntensity: 5 }), Lampu: S({ color: '#222', emissive: '#fff3df', emissiveIntensity: 3 }),
    Tulisan: S({ metalness: 1, roughness: .28, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), TulisanPutih: S({ color: '#c9c9c9', roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    Mutiara: K({ color: '#e4e1da', metalness: .04, roughness: .34, normalMap: ulang(tx.halus_n, .1), normalScale: v2(.05), ...lapis(.7, .1) }), Merah: S({ color: '#c4170f', roughness: .3 }), Kuning: S({ color: '#e8a512', roughness: .4 }),
    Nila: K({ color: '#050f3c', metalness: .5, roughness: .24, normalMap: ulang(tx.halus_n, .3), normalScale: v2(.06), ...lapis(1, .05) }), Permata: P({ color: '#0a2cc4', metalness: .35, roughness: .04, clearcoat: 1, clearcoatRoughness: 0, emissive: '#0030d8', emissiveIntensity: .5, flatShading: false }), Tingkap: S({ color: '#3a2a16', roughness: .3, emissive: '#ffb45a', emissiveIntensity: 1.1 }), Hijau: S({ color: '#1f5a18', roughness: .85, normalMap: ulang(tx.halus_n, 2), normalScale: v2(.8) }), Air: K({ color: '#0a7f92', metalness: .1, roughness: .05, emissive: '#04525e', emissiveIntensity: .35, ...lapis(1, .02) }),
    Kulit: S({ color: '#1d1b1b', roughness: .62, normalMap: ulang(tx.halus_n, .25), normalScale: v2(.7) }),
  };
  for (const [n, m] of Object.entries(B)) { m.name = n; if (!TANPA_AO.has(n)) aoTampal(m); }
  // cahaya berlari keliling badan (UFO, bola, nasel): fungsi masa sahaja, jadi rakaman sentiasa sama
  B.uPusar = { value: 0 }; B.LEDPusar.customProgramCacheKey = () => 'pusar-helang'; B.LEDPusar.onBeforeCompile = s => { s.uniforms.uPusar = B.uPusar; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPs = position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPs; uniform float uPusar;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float a = atan(vPs.y, vPs.x); totalEmissiveRadiance *= .28 + 1.5 * pow(.5 + .5 * cos(a * 3. - uPusar * 5.), 5.); }'); };
  // di dalam laut: cahaya pada badan dipudarkan ikut kedalaman (1,1,1 di udara); lampu sendiri kekal terang
  B.uAirD = { value: new T.Vector3(1, 1, 1) }; for (const m of Object.values(B)) if (m.isMaterial) { const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.uniforms.uAirD = B.uAirD; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uAirD;').replace('#include <opaque_fragment>', 'outgoingLight = (outgoingLight - totalEmissiveRadiance) * uAirD + totalEmissiveRadiance * mix(vec3(1.), uAirD, .25);\n#include <opaque_fragment>'); }; }
  // tetapan: nama varian, atau { varian, badan, aksen, led } dengan warna sendiri
  const wC = new T.Color(); B.set = (o, led) => { if (typeof o === 'string' || !o) o = { varian: o, led }; const v = VARIAN[o.varian] || VARIAN.obsidian, em = sahWarna(o.aksen) ? o.aksen : v.emas, bd = sahWarna(o.badan) ? o.badan : null, L = sahWarna(o.led) ? o.led : v.led;
    B.Cat.color.set(bd || v.cat); B.Cat.metalness = v.logamCat; B.Cat.roughness = v.kasar; B.CatGelap.color.set(v.gelap); B.Mutiara.color.set('#e4e1da'); B.Mutiara.metalness = .04;
    if (bd) { wC.set(bd); const t = Math.max(wC.r, wC.g, wC.b), p = t ? 1 - Math.min(wC.r, wC.g, wC.b) / t : 0; B.Cat.metalness = t > .55 && p < .4 ? .1 : .5; B.Cat.roughness = .28; B.CatGelap.color.copy(wC).multiplyScalar(.16).lerp(new T.Color('#141518'), .55); }
    B.Emas.color.set(em); B.Tulisan.color.set(em); B.LED.emissive.set(L); B.LEDPusar.emissive.set(L); return v; };
  B.set('obsidian'); return B;
}
