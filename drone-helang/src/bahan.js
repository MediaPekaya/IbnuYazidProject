// Bahan drone: warna, karbon, emas, kaca. AO datang daripada warna bucu (dipanggang dalam Blender) dan hanya menggelapkan cahaya tidak langsung.
import * as T from 'three';
export const VARIAN = {
  obsidian: { nama: 'Obsidian Emas', cat: '#33353a', logamCat: .75, kasar: .3, gelap: '#17181b', emas: '#e2b36f', led: '#ffb45e' },
  mutiara: { nama: 'Mutiara Diraja', cat: '#e9e5dc', logamCat: .08, kasar: .26, gelap: '#24252a', emas: '#dba863', led: '#fff1dc' },
  titanium: { nama: 'Titanium Malam', cat: '#7f858c', logamCat: .92, kasar: .34, gelap: '#1b1d21', emas: '#c9ced6', led: '#7fd6ff' },
  zamrud: { nama: 'Zamrud Istana', cat: '#0c4a3a', logamCat: .7, kasar: .26, gelap: '#0d1614', emas: '#e6bd72', led: '#8dffcf' },
  marun: { nama: 'Marun Sultan', cat: '#5e0f1c', logamCat: .7, kasar: .26, gelap: '#170c0e', emas: '#eabf7d', led: '#ffb08a' },
};
const TANPA_AO = new Set(['Mutiara', 'LED', 'LEDMerah', 'Lampu', 'Kaca', 'Tulisan', 'TulisanPutih']);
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
    LED: S({ color: '#000', emissive: '#ffb45e', emissiveIntensity: 5 }), LEDMerah: S({ color: '#200', emissive: '#ff1608', emissiveIntensity: 5 }), Lampu: S({ color: '#222', emissive: '#fff3df', emissiveIntensity: 3 }),
    Tulisan: S({ metalness: 1, roughness: .28, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), TulisanPutih: S({ color: '#c9c9c9', roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    Mutiara: K({ color: '#e4e1da', metalness: .04, roughness: .34, normalMap: ulang(tx.halus_n, .1), normalScale: v2(.05), ...lapis(.7, .1) }), Merah: S({ color: '#c4170f', roughness: .3 }), Kuning: S({ color: '#e8a512', roughness: .4 }),
    Kulit: S({ color: '#1d1b1b', roughness: .62, normalMap: ulang(tx.halus_n, .25), normalScale: v2(.7) }),
  };
  for (const [n, m] of Object.entries(B)) { m.name = n; if (!TANPA_AO.has(n)) aoTampal(m); }
  B.set = (nama, led) => { const v = VARIAN[nama] || VARIAN.obsidian; B.Cat.color.set(v.cat); B.Cat.metalness = v.logamCat; B.Cat.roughness = v.kasar; B.CatGelap.color.set(v.gelap); B.Emas.color.set(v.emas); B.Tulisan.color.set(v.emas); B.LED.emissive.set(led || v.led); return v; };
  B.set('obsidian'); return B;
}
