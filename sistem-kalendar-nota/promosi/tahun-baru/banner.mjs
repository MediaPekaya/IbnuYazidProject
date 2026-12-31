/* Gabung set 3D dengan ucapan. Guna: node banner.mjs <zamrud|langit|mawar> <set.png> <keluar.jpg|png> [lebar px=2560] */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const S = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)('playwright'), [TEMA, R, O, PX = '2560'] = process.argv.slice(2), BY = { zamrud: '3,60,46', langit: '6,42,120', mawar: '110,6,50' }[TEMA];
const u = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64'), fon = (n, f, w) => `@font-face{font-family:${n};font-weight:${w};src:url(${u(path.join(S, '../../public/aset/fon', f + '.woff2'), 'font/woff2')})}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +PX / 1600 });
await p.setContent(`<style>${fon('P', 'Poppins-600', 600)}*{margin:0;box-sizing:border-box}body{width:1600px;height:900px;position:relative;overflow:hidden;font-family:P;font-weight:600;text-align:center;color:#fff}
.l{position:absolute;inset:0;width:1600px;height:900px}.t{position:absolute;left:0;right:0;top:640px;height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding-bottom:20px}
blockquote{font-size:45px;line-height:1.32;white-space:nowrap;text-shadow:0 2px 10px rgba(${BY},.45)}.k{display:flex;align-items:center;gap:18px;font-size:33px;line-height:1;color:#ffe08a;text-shadow:0 2px 8px rgba(${BY},.5);white-space:nowrap}.k img{width:66px;height:66px;filter:drop-shadow(0 3px 8px rgba(${BY},.45))}</style>
<img class=l src="${u(R, 'image/png')}"><div class=t><blockquote>“Semoga dimudahkan segala urusan dunia akhirat,<br>dan semoga tahun ini menjadi lebih baik dari tahun lepas.”</blockquote><div class=k><img src="${u(path.join(S, '../pro/logo.png'), 'image/png')}"><span>Terima kasih atas sokongan anda menggunakan Calendar Note</span></div></div>`);
await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
console.log(await p.$$eval('blockquote,.k', (L) => L.map((e) => { const r = e.getBoundingClientRect(); return [r.left | 0, r.right | 0, r.top | 0, r.bottom | 0].join(' '); }).join('\n')));
await p.screenshot({ path: O, ...(O.endsWith('.jpg') ? { type: 'jpeg', quality: 95 } : {}) }); await b.close();
