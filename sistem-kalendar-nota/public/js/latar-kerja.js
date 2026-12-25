/* Pekerja latar: membina dan melukis latar di luar laluan utama laman, jadi butang, taipan dan animasi laman tidak pernah menunggu latar. */
import { Adegan } from './adegan.js';
import './reka-seni.js';
import { GAMBAR, sediaGambar, lepasGambar } from './reka-gambar.js';
const FON = { khat: ['Noto Naskh Arabic', 'NotoNaskhArabic-500'], kufi: ['Noto Kufi Arabic', 'NotoKufiArabic-500'] }, fon = new Map();
const muatFon = (id) => { const [n, f] = FON[id]; if (!fon.has(id)) fon.set(id, Promise.all((id === 'khat' ? ['500', '700'] : ['500', '800']).map((w) => new FontFace(n, `url(${new URL(`../aset/fon/${f}.woff2`, import.meta.url).href})`, { weight: w }).load().then((x) => self.fonts.add(x))))); return fon.get(id); };
let a = null, terkini = 0;
const hantar = (jenis, gen, lain = {}) => { const b = a.c.transferToImageBitmap(); postMessage({ jenis, gen, b, ...lain }, [b]); };
onmessage = async ({ data: d }) => {
  if (d.a === 'bina') {
    terkini = d.gen; a = null;
    try {
      if (FON[d.id]) await muatFon(d.id); if (GAMBAR.has(d.id)) await sediaGambar(d.id, [d.w / d.h < .85 ? 'p' : 'l']); if (d.gen !== terkini) return;
      const x = new Adegan(new OffscreenCanvas(d.w, d.h), d.id); x.saiz(d.w, d.h); x.bingkai(d.t); a = x; hantar('siap', d.gen, { belum: x.belum }); lepasGambar(d.id); if (d.pegun) a = null;
    } catch (e) { postMessage({ jenis: 'gagal', gen: d.gen, sebab: String(e?.message || e) }); }
  } else if (d.a === 'b' && a && d.gen === terkini) { a.bingkai(d.t); hantar('b', d.gen); }
};
postMessage({ jenis: 'hidup' });
