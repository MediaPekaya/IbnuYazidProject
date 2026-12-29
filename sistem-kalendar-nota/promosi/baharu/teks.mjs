/* Gabung render 3D (r/<n>.png) dengan subtajuk dan link. Guna: node teks.mjs <folder render> <folder keluar> [px=2160] */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const S = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)('playwright'), [R, O, PX = '2160'] = process.argv.slice(2);
const SUB = { 1: ['Kalendar, peringatan dan nota dalam satu aplikasi', 250], 2: ['Cuti umum dan cuti sekolah', 386], 3: ['Lengkap dengan hari penting', 392], 4: ['Terus di bar notifikasi telefon', 386], 5: ['Ikut zon anda', 386], 6: ['Taip, gambar, pautan, PDF', 386], 7: ['Licin sehingga 120 fps', 386], 8: ['Warna, saiz dan pembaris', 250], 9: ['Sampai sendiri ke telefon', 386], 10: ['Android, iPhone, iPad, Mac dan PC', 392], 11: ['Masuk dengan akaun Google', 250] };
const u = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64'), fon = (w) => `@font-face{font-family:P;font-weight:${w};src:url(${u(path.join(S, `../../public/aset/fon/Poppins-${w}.woff2`), 'font/woff2')})}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: +PX / 1080 }); fs.mkdirSync(O, { recursive: true });
for (const n of Object.keys(SUB)) {
  const f = path.join(R, n + '.png'); if (!fs.existsSync(f)) continue; const [t, y] = SUB[n];
  await p.setContent(`<style>${fon(600)}${fon(700)}*{margin:0}body{width:1080px;height:1080px;position:relative;overflow:hidden;font-family:P;color:#0a1a7c}img.l{position:absolute;inset:0;width:1080px;height:1080px}h2{position:absolute;left:64px;top:${y}px;font-size:36px;line-height:1.2;font-weight:600;letter-spacing:-.2px}
  a{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);background:#fff;border-radius:40px;height:64px;padding:0 30px 0 9px;display:flex;align-items:center;gap:14px;font-size:27px;font-weight:600;white-space:nowrap;box-shadow:0 8px 22px rgba(10,20,90,.22)}a img{width:46px;height:46px;border-radius:12px}</style><img class=l src="${u(f, 'image/png')}"><h2>${t}</h2><a><img src="${u(path.join(S, '../logo-calendar-note.png'), 'image/png')}">geniusdigital.space/products/calendar-note</a>`);
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())])); const q = await p.$$eval('h2,a', (L) => L.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.height].map(Math.round).join(); }));
  await p.screenshot({ path: path.join(O, `calendar-note-${n.padStart(2, '0')}.jpg`), type: 'jpeg', quality: 94 }); console.log(n, q.join(' | '));
}
await b.close();
