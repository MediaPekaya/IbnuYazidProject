/* Jana gambar kertas dan lakaran daripada enjin latar yang sama: node alat/lakaran.mjs [id …]
   public/aset/kertas/<id>.webp (1920×2715, kertas nota + PDF) · public/aset/lakaran/<id>-k.webp (kertas kecil) · <id>-l.webp (latar kalendar kecil)
   Selepas menjana semula, naikkan VL dalam public/js/lakaran.js. Perlu Playwright dan pelayan fail: python3 -m http.server 5055 -d public */
import { createRequire } from 'module'; import { writeFileSync, statSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'), U = process.env.U || 'http://127.0.0.1:5055/', pub = new URL('../public/', import.meta.url).pathname;
const b = await chromium.launch(), p = await b.newPage(); await p.goto(U + 'aset/lib/jspdf.umd.min.js'); await p.setContent('<!doctype html><title>x</title>'); await p.goto(U + 'version.json');
const senarai = await p.evaluate(async () => (await import('/js/reka-senarai.js')).REKA.map((r) => r.id)); let jum = 0;
for (const id of process.argv.length > 2 ? process.argv.slice(2) : senarai) {
  const L = await p.evaluate(async (id) => {
    const M = await import('/js/latar.js'), FON = { khat: ['Noto Naskh Arabic', 'NotoNaskhArabic-500', ['500', '700']], kufi: ['Noto Kufi Arabic', 'NotoKufiArabic-500', ['500', '800']] };
    if (FON[id]) for (const w of FON[id][2]) document.fonts.add(await new FontFace(FON[id][0], `url(/aset/fon/${FON[id][1]}.woff2)`, { weight: w }).load()); await M.sediaGambar(id);
    const kecil = (c, w, h) => { let s = c; while (s.width / 2 >= w) { const d = M.kanvas(s.width / 2, s.height / 2), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, d.width, d.height); s = d; } const d = M.kanvas(w, h), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); return d; };
    const u = (c, q) => new Promise((r) => c.toBlob((b) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/webp', q));
    const k = M.pegun(id, 1920, 2715, 'kertas'), l = M.pegun(id, 2160, 1350, 'latar'); return [await u(k, .86), await u(kecil(k, 640, 905), .86), await u(kecil(l, 720, 450), .86)];
  }, id);
  ['kertas/' + id, `lakaran/${id}-k`, `lakaran/${id}-l`].forEach((f, i) => { writeFileSync(`${pub}aset/${f}.webp`, Buffer.from(L[i], 'base64')); jum += statSync(`${pub}aset/${f}.webp`).size; });
  console.log(id, L.map((x) => Math.round(x.length * .75 / 1024) + ' KB').join(' · '));
}
console.log('jumlah', Math.round(jum / 1024), 'KB'); await b.close();
