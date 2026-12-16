// Jana fail sampul duit raya MP103.
//   node render.mjs [--out <folder>] [--reka 1|2]   (lalai: kedua-dua reka)
// Hasil (setiap reka dalam <folder>/reka-N/): design-N-lengkap.pdf (dengan ruang gam + garisan potong/lipat), design-N-cetak.pdf (hantar ke pencetak), design-N-semak.pdf (dengan die-line),
//        design-N-cetak-600dpi.png, design-N-mockup.png (pratonton dilipat).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const i = process.argv.indexOf('--out');
const outDir = path.resolve(i > 0 ? process.argv[i + 1] : path.join(dir, 'out'));
fs.mkdirSync(outDir, { recursive: true });
const j = process.argv.indexOf('--reka');
const senaraiReka = j > 0 ? [process.argv[j + 1]] : ['1', '2'];
let REKA = '1';
const url = m => pathToFileURL(path.join(dir, 'sampul.html')).href + '?reka=' + REKA + '&mod=' + m;

const browser = await chromium.launch();
async function buka(mod, opts = {}) {
  const page = await browser.newPage(opts);
  await page.goto(url(mod));
  await page.waitForFunction(() => document.body.dataset.siap === '1');
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(r => setTimeout(r, 400));
  });
  return page;
}
for (REKA of senaraiReka) {
const od = path.join(outDir, 'reka-' + REKA);
const nama = n => `design-${REKA}-${n}`;
fs.mkdirSync(od, { recursive: true });
for (const mod of ['lengkap', 'cetak', 'semak']) {
  const page = await buka(mod);
  await page.pdf({ path: path.join(od, nama(`${mod}.pdf`)), width: '179mm', height: '201.5mm', printBackground: true, pageRanges: '1' });
  await page.close();
  // Chromium bundarkan saiz halaman ke piksel; set semula kotak PDF kepada saiz tepat MP103 (507.402 × 571.182 pt).
  execFileSync('python3', ['-I', '-c', `
import sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
r = PdfReader(sys.argv[1]); w = PdfWriter()
for pg in r.pages:
    top = float(pg.mediabox.top)
    box = RectangleObject([0, top - 571.182, 507.402, top])
    pg.mediabox = box; pg.cropbox = box; pg.trimbox = box; pg.bleedbox = box; pg.artbox = box
    w.add_page(pg)
w.add_metadata({'/Title': 'Sampul Duit Raya MP103'})
w.write(sys.argv[1])
`, path.join(od, nama(`${mod}.pdf`))]);
}
{ // PNG 600 dpi: 179mm = 4228 px
  const s = 600 / 25.4 / (96 / 25.4); // px CSS → 600dpi
  const page = await buka('cetak', { viewport: { width: Math.ceil(179 * 96 / 25.4), height: Math.ceil(201.5 * 96 / 25.4) }, deviceScaleFactor: s });
  await page.locator('svg').first().screenshot({ path: path.join(od, nama('cetak-600dpi.png')) });
  await page.close();
}
{
  const page = await buka('mockup', { viewport: { width: 1500, height: 600 }, deviceScaleFactor: 1 });
  await page.locator('svg').first().screenshot({ path: path.join(od, nama('mockup.png')) });
  await page.close();
}
}
await browser.close();
console.log('Siap →', outDir);
