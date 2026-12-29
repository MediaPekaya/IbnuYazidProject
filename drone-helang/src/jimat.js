// Mod jimat (lihat jaga.js): tekstur dikecilkan sebelum dihantar ke kad grafik.
import * as T from 'three';
export const JIMAT = (typeof window !== 'undefined' && window.JAGA && window.JAGA.aras) || 0;
const HAD = [0, 512, 256][JIMAT], LANGKAU = /bandar\/(orang|dino|laut)/; // atlas makhluk menyimpan jenis kain dalam alfa: jangan dikecilkan melalui kanvas
const nisbah = (w, h) => Math.min(1, Math.max(HAD / Math.max(w, h), .25 * (3 - JIMAT))); // paling banyak separuh (aras 1) atau suku (aras 2)
if (typeof self !== 'undefined' && self.JANA) T.TextureLoader.prototype.load = function (u, ya, k, x) { // penjana latar belakang: tiada elemen <img> dalam benang ini
  const t = new T.Texture(); (async () => { const q = await fetch(this.path + u); if (!q.ok) throw new Error(q.status + ' ' + u); const b = await q.blob(); t.image = await createImageBitmap(b, { imageOrientation: t.flipY ? 'flipY' : 'none', premultiplyAlpha: t.premultiplyAlpha ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); t.flipY = false; t.needsUpdate = true; ya && ya(t); })().catch(e => x && x(e)); return t; };
if (JIMAT) {
  const a = T.TextureLoader.prototype.load; T.TextureLoader.prototype.load = function (u, ya, k, x) { return a.call(this, u, t => { const i = t.image, w = i && i.width, h = i && i.height, f = w ? nisbah(w, h) : 1; if (f < 1 && !LANGKAU.test(u)) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * f)); c.height = Math.max(1, Math.round(h * f)); const q = c.getContext('2d'); if (q) { q.drawImage(i, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; } } ya && ya(t); }, k, x); };
  const b = T.ImageBitmapLoader.prototype.load; T.ImageBitmapLoader.prototype.load = function (u, ya, k, x) { return b.call(this, u, i => { const f = nisbah(i.width, i.height); if (f >= 1) return ya && ya(i); createImageBitmap(i, { resizeWidth: Math.max(1, Math.round(i.width * f)), resizeHeight: Math.max(1, Math.round(i.height * f)), resizeQuality: 'medium', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(j => { i.close && i.close(); ya && ya(j); }, () => ya && ya(i)); }, k, x); };
}
export const saizImej = (w, h) => JIMAT ? { resizeWidth: w >> JIMAT, resizeHeight: h >> JIMAT, resizeQuality: 'medium' } : {};
