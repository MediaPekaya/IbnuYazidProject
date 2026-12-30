/* Jana kertas dan lakaran templat baharu: node alat/templat/jana.mjs [id …] [--uji folder]
   Tanpa --uji: public/aset/kertas/<id>.webp (1920×2715) dan public/aset/lakaran/<id>-k.webp (640×905). Naikkan VL dalam public/js/lakaran.js selepas menjana semula. */
import { createRequire } from 'module'; import { writeFileSync, statSync, mkdirSync } from 'fs'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright'), pub = fileURLToPath(new URL('../../public/', import.meta.url)); const a = process.argv.slice(2), iu = a.indexOf('--uji'), uji = iu >= 0 ? a.splice(iu, 2)[1] : '';
const { T } = await import('./reka.mjs'); await import('./reka-tambahan.mjs'); await import('./reka-spiral.mjs');
const b = await chromium.launch(), ids = a.length ? a : Object.keys(T); if (uji) mkdirSync(uji, { recursive: true });
for (const id of ids) {
  const svg = T[id](), skala = uji ? 1.25 : 3, p = await b.newPage({ viewport: { width: 640, height: 905 }, deviceScaleFactor: skala }); await p.setContent(`<!doctype html><style>*{margin:0}svg{display:block}</style>${svg}`); const png = await p.screenshot({ clip: { x: 0, y: 0, width: 640, height: 905 } });
  if (uji) writeFileSync(`${uji}/${id}.png`, png);
  else { const L = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const buat = (w, h, q) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return c.toDataURL('image/webp', q).split(',')[1]; }; return [buat(1920, 2715, .9), buat(640, 905, .88)]; }, png.toString('base64')); [`kertas/${id}`, `lakaran/${id}-k`].forEach((f, j) => writeFileSync(`${pub}aset/${f}.webp`, Buffer.from(L[j], 'base64'))); console.log(id, L.map((x) => Math.round(x.length * .75 / 1024) + ' KB').join(' · ')); }
  await p.close();
}
await b.close();
