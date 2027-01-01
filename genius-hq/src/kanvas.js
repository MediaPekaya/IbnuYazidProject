// Gambar yang dilukis sendiri (papan nama, lantai, permaidani). Di tablet dan telefon saiznya dikecilkan ikut keperluan skrin kecil,
// kerana iPad mengehadkan jumlah memori kanvas dan telefon mengehadkan memori gambar. Kod yang melukis tetap guna ukuran asal.
import * as T from 'three';
export const RINGAN = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) < 4;
export const skalaKanvas = (w, h) => { const m = Math.max(w, h); return !RINGAN || m <= 640 ? 1 : Math.max(640, Math.min(1408, m * (m > 1600 ? .6 : .75))) / m; };
export const kanvasC = (w, h) => { const s = skalaKanvas(w, h), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); if (s < 1) x.scale(c.width / w, c.height / h); return [c, x]; };
const SEMULA = new WeakMap(); // kanvas -> cara melukisnya semula jika salinannya sudah dilepaskan
export const ingatLukis = (c, w, h, f) => { if (RINGAN) SEMULA.set(c, [w, h, f]); return c; };
// selepas semua gambar sampai ke kad grafik, salinan dalam memori utama dilepaskan (tablet dan telefon sahaja)
export function lepasGambar(pr, sc) {
  if (!RINGAN) return 0; const S = new Map(); let n = 0; sc.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && t.source) (S.get(t.source) || S.set(t.source, new Set()).get(t.source)).add(t); } });
  for (const [s, L] of S) { const i = s.data; if (!i || ![...L].every(t => { const q = pr.properties.get(t); return q.__webglInit && q.__version === t.version; })) continue; if (typeof ImageBitmap !== 'undefined' && i instanceof ImageBitmap) { i.close(); n++; continue; }
    const r = SEMULA.get(i); if (!r || i.width < 2) continue; const w = i.width, h = i.height; i.width = i.height = 1; n++; i.getContext = (...a) => { delete i.getContext; i.width = w; i.height = h; const x = i.getContext(...a); x.scale(w / r[0], h / r[1]); r[2](x, r[0], r[1]); return x; }; }
  return n;
}
export const kanvasT = (w, h, f, aniso = 8) => { const [c, x] = kanvasC(w, h); ingatLukis(c, w, h, f); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };
// gambar dalam model (orang, kereta): di peranti ringan paling besar n piksel
export async function kecilkan(akar, n = 768) {
  if (!RINGAN) return; const S = new Map(); akar.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k], i = t?.isTexture && t.image; if (i && typeof ImageBitmap !== 'undefined' && i instanceof ImageBitmap && Math.max(i.width, i.height) > n) (S.get(t.source) || S.set(t.source, []).get(t.source)).push(t); } });
  for (const [s, L] of S) { const i = s.data, k = n / Math.max(i.width, i.height); try { s.data = await createImageBitmap(i, { resizeWidth: Math.round(i.width * k), resizeHeight: Math.round(i.height * k), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); for (const t of L) t.needsUpdate = true; i.close(); } catch { } }
}
