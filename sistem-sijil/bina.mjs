// node bina.mjs <templat.pdf> [keluar.html]  ->  satu fail HTML lengkap, jalan tanpa internet
// node bina.mjs --web                        ->  web/ untuk GitHub Pages, TANPA sijil dan tanda tangan
import { readFileSync as r, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const di = dirname(fileURLToPath(import.meta.url)), m = (p) => join(di, 'node_modules', p);
const [templat, keluar = join(di, 'SijilSUKYA.html')] = process.argv.slice(2);
if (!templat) { console.error('Guna: node bina.mjs <templat.pdf> [keluar.html]'); process.exit(1); }
const js = (p) => r(p, 'utf8').replace(/<\/script/gi, '<\\/script').replace(/\/\/# sourceMappingURL.*$/gm, '');
const LIB = { PDFJS: 'pdfjs-dist/legacy/build/pdf.min.js', PDFLIB: 'pdf-lib/dist/pdf-lib.min.js', FONTKIT: '@pdf-lib/fontkit/dist/fontkit.umd.min.js', PEKERJA: 'pdfjs-dist/legacy/build/pdf.worker.min.js' };
if (templat === '--web') {
  const w = join(di, 'web'); mkdirSync(join(w, 'lib'), { recursive: true });
  for (const p of Object.values(LIB)) copyFileSync(m(p), join(w, 'lib', p.split('/').pop()));
  // pelayar sendiri menghalang laman ini daripada menghantar data ke tempat lain (jsdelivr = pembaca tulisan)
  const J = 'https://cdn.jsdelivr.net', csp = `default-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: ${J}; worker-src 'self' blob:; connect-src 'self' blob: data: ${J}; style-src 'unsafe-inline'; font-src data: blob:; img-src 'self' blob: data:; base-uri 'none'; form-action 'none'`;
  const html = r(join(di, 'sumber.html'), 'utf8')
    .replace('<!--WEB-->', () => `<meta name="robots" content="noindex,nofollow">\n<meta http-equiv="Content-Security-Policy" content="${csp}">`)
    .replace(/<script>\/\*(PDFJS|PDFLIB|FONTKIT)\*\/<\/script>/g, (_, k) => `<script src="lib/${LIB[k].split('/').pop()}"></script>`)
    .replace(/\/\*(TEMPLAT|PEKERJA)\*\//g, '')
    .replace(/\/\*(FON|TERAS)\*\//g, (_, k) => (k === 'FON' ? r(join(di, 'fon/Caladea-Bold.ttf')).toString('base64') : js(join(di, 'teras.js'))));
  writeFileSync(join(w, 'index.html'), html); console.log('Siap:', join(w, 'index.html')); process.exit(0);
}
const isi = {
  FON: r(join(di, 'fon/Caladea-Bold.ttf')).toString('base64'),
  TEMPLAT: r(templat).toString('base64'),
  PEKERJA: r(m(LIB.PEKERJA)).toString('base64'),
  PDFJS: js(m(LIB.PDFJS)),
  PDFLIB: js(m(LIB.PDFLIB)),
  FONTKIT: js(m(LIB.FONTKIT)),
  TERAS: js(join(di, 'teras.js')),
};
writeFileSync(keluar, r(join(di, 'sumber.html'), 'utf8').replace(/\/\*(FON|TEMPLAT|PEKERJA|PDFJS|PDFLIB|FONTKIT|TERAS)\*\//g, (_, k) => isi[k]));
console.log('Siap:', keluar);
