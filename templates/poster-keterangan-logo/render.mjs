// Jana: node render.mjs  →  hasil/*.png (4K 3840×3840) + *.pdf (2×2 kaki, teks vektor)
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const f = p => fileURLToPath(new URL(p, import.meta.url));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1920, height: 1920 }, deviceScaleFactor: 2 });
await pg.goto('file://' + f('index.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: f('hasil/poster-keterangan-logo-camar.png') });
await pg.pdf({ path: f('hasil/poster-keterangan-logo-camar.pdf'), width: '24in', height: '24in', scale: 1.2, printBackground: true, pageRanges: '1' });
await b.close();
