// Jana dari terminal guna aplikasi yang sama:
//   node jana.mjs <SijilSUKYA.html> <folder keluar> <senarai.pdf|senarai.txt> [...]  [--semak]
// --semak: papar nama yang dibaca sahaja, tiada sijil dijana
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = process.argv.slice(2), semak = arg.includes('--semak');
const [html, keluar, ...fail] = arg.filter((a) => a !== '--semak');
if (!fail.length) { console.error('Guna: node jana.mjs <SijilSUKYA.html> <folder keluar> <senarai.pdf|.txt> [--semak]'); process.exit(1); }
const b = await chromium.launch(), p = await b.newPage();
await p.goto(pathToFileURL(resolve(html)).href);
const pdf = fail.filter((f) => !f.endsWith('.txt')), txt = fail.filter((f) => f.endsWith('.txt'));
if (txt.length) await p.fill('#senarai', txt.map((f) => readFileSync(f, 'utf8').trim()).join('\n'));
if (pdf.length) {
  await p.setInputFiles('#fail', pdf);
  await p.waitForFunction(() => !/^(Membaca|Sedang|Senarai ini gambar\. Sedang)|^$/.test(document.getElementById('status').textContent), null, { timeout: 300000 });
  console.log(await p.textContent('#status'));
}
console.log(await p.inputValue('#senarai'));
if (!semak) {
  mkdirSync(keluar, { recursive: true });
  for (const id of ['gabung', 'zip']) {
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 600000 }), p.click('#' + id)]);
    await d.saveAs(join(keluar, d.suggestedFilename())); console.log('Siap:', join(keluar, d.suggestedFilename()));
  }
}
console.log(await p.textContent('#amaran'));
await b.close();
