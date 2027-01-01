// node bina.mjs <templat.pdf> [keluar.html]  ->  satu fail HTML lengkap, jalan tanpa internet
import { readFileSync as r, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const di = dirname(fileURLToPath(import.meta.url)), m = (p) => join(di, 'node_modules', p);
const [templat, keluar = join(di, 'SijilSUKYA.html')] = process.argv.slice(2);
if (!templat) { console.error('Guna: node bina.mjs <templat.pdf> [keluar.html]'); process.exit(1); }
const js = (p) => r(p, 'utf8').replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL.*$/gm, '');
const isi = {
  FON: r(join(di, 'fon/Caladea-Bold.ttf')).toString('base64'),
  TEMPLAT: r(templat).toString('base64'),
  PEKERJA: r(m('pdfjs-dist/legacy/build/pdf.worker.min.js')).toString('base64'),
  PDFJS: js(m('pdfjs-dist/legacy/build/pdf.min.js')),
  PDFLIB: js(m('pdf-lib/dist/pdf-lib.min.js')),
  FONTKIT: js(m('@pdf-lib/fontkit/dist/fontkit.umd.min.js')),
  TERAS: js(join(di, 'teras.js')),
};
writeFileSync(keluar, r(join(di, 'sumber.html'), 'utf8').replace(/\/\*(FON|TEMPLAT|PEKERJA|PDFJS|PDFLIB|FONTKIT|TERAS)\*\//g, (_, k) => isi[k]));
console.log('Siap:', keluar);
