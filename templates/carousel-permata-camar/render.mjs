#!/usr/bin/env node
/* Jana slaid carousel Permata Camar terus dari fail gambar (tanpa buka pelayar).
 *
 *   node render.mjs projek.json [folder-output]
 *   node render.mjs --auto gambar1.jpg gambar2.jpg ... [--out folder] [--long 3840]
 *
 * projek.json:
 * {
 *   "format": "1x1", "long": 3840,
 *   "slides": [
 *     { "layout": "auto", "title": "", "subtitle": "",
 *       "images": [ {"src": "a.jpg", "zoom": 1, "x": 0, "y": 0}, {"src": "b.jpg"} ] }
 *   ]
 * }
 * Gambar: SEMUA jenis (JPG, PNG, WebP, HEIC, RAW kamera, TIFF, PSD, SVG, JXL…); video ditolak.
 * Saiz templat: 2x2 (1080×1080 asas) sahaja.  long: saiz eksport px (lalai 3840 → 3840×3840, 4K)
 * layout: auto | 916-kiri-kanan | 916-berperingkat | 916-bertindih | 916-landskap | 169-atas-bawah | kiri-kanan | atas-bawah | lebar-sempit | atas-besar | berperingkat | bertindih | pepenjuru
 * x / y: -1 (kiri/atas) .. 0 (tengah) .. 1 (kanan/bawah). zoom: 1..3
 * socials (pilihan, tukar nama media sosial di footer):
 *   "socials": [ {"platform":"facebook","label":"Facebook","handle":"Permata Camar","enabled":true}, ... ]
 *   platform: facebook | instagram | tiktok | youtube. Tanpa "socials" = ikut config.js.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

function parseArgs(argv) {
  const a = { files: [] };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--auto') a.auto = true;
    else if (v === '--out') a.out = argv[++i];
    else if (v === '--long') a.long = +argv[++i];
    else if (v === '--title') a.title = argv[++i];
    else a.files.push(v);
  }
  return a;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  let job, base;
  if (args.auto) {
    base = process.cwd();
    const slides = [];
    args.files = args.files.filter(f => !/\.(mov|qt|mp4|m4v|avi|mkv|webm|3gp|mts|m2ts|wmv|flv|mpg|mpeg)$/i.test(f));   // video ditolak
    for (let i = 0; i < args.files.length; i += 2) slides.push({ layout: 'auto', title: i === 0 && args.title ? args.title : '', images: [{ src: args.files[i] }, args.files[i + 1] ? { src: args.files[i + 1] } : {}] });
    job = { format: '1x1', long: args.long || 3840, slides };
  } else {
    if (!args.files[0]) { console.error('Guna: node render.mjs projek.json [folder-output]  atau  --auto a.jpg b.jpg ...'); process.exit(1); }
    const p = path.resolve(args.files[0]); base = path.dirname(p);
    job = JSON.parse(await readFile(p, 'utf8'));
    if (args.files[1]) args.out = args.files[1];
  }
  job.format = '1x1';
  job.scale = job.width ? job.width / 1080 : (job.long || 3840) / 1080;
  const outDir = path.resolve(args.out || job.out || path.join(base, 'output-carousel'));
  await mkdir(outDir, { recursive: true });

  // muat gambar sebagai data URL
  for (const s of job.slides) for (const im of s.images || []) {
    if (!im.src) continue;
    const fp = path.resolve(base, im.src); const ext = path.extname(fp).toLowerCase();
    im.data = `data:${MIME[ext] || 'application/octet-stream'};base64,` + (await readFile(fp)).toString('base64');
    im.name = path.basename(fp);
  }

  const server = createServer(async (req, res) => {
    try {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const fp = path.join(HERE, u === '/' ? 'index.html' : u);
      if (!fp.startsWith(HERE)) throw new Error('x');
      const body = await readFile(fp);
      res.writeHead(200, { 'content-type': MIME[path.extname(fp)] || 'application/octet-stream' });
      res.end(body);
    } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await page.waitForFunction(() => window.__camarState);

  const results = await page.evaluate(async (job) => {
    const CC = window.CamarCarousel; await CC.ready();
    const slides = [];
    for (const s of job.slides) {
      const images = [];
      for (const im of (s.images || [])) {
        if (!im.data) { images.push({}); continue; }
        // semua jenis gambar (HEIC, RAW, TIFF, PSD, SVG, JXL…) ditukar dahulu oleh decode.js
        const blob = await (await fetch(im.data)).blob();
        const f = await window.CamarDecode.normalize(new File([blob], im.name || 'gambar', { type: blob.type === 'application/octet-stream' ? '' : blob.type }));
        images.push({ img: await CC.loadImage(URL.createObjectURL(f)), zoom: im.zoom || 1, x: im.x || 0, y: im.y || 0 });
      }
      while (images.length < 2) images.push({});
      let layout = s.layout || 'auto';
      if (layout === 'auto') { const al = CC.autoLayout(images[0].img, images[1].img); layout = al.layout; if (al.swap) images.reverse(); }
      slides.push({ layout, title: s.title || '', subtitle: s.subtitle || '', images });
    }
    const out = [];
    for (let i = 0; i < slides.length; i++) {
      const c = document.createElement('canvas');
      const info = CC.render(c, slides[i], { format: job.format || '1x1', scale: job.scale, index: i, total: slides.length, socials: Array.isArray(job.socials) ? job.socials : undefined });
      const stretch = info.slots.filter(s => s.s).map(s => ({ img: 'AB'[s.img], k: +(s.s * job.scale).toFixed(2) }));
      out.push({ layout: slides[i].layout, data: c.toDataURL('image/png'), w: c.width, h: c.height, stretch });
    }
    return out;
  }, job);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const f = path.join(outDir, `permata-camar-carousel-${String(i + 1).padStart(2, '0')}.png`);
    await writeFile(f, Buffer.from(r.data.split(',')[1], 'base64'));
    const warn = r.stretch.filter(s => s.k > 1.05).map(s => `${s.k > 2.2 ? '⚠ ' : ''}${s.img} dibesarkan ${s.k}×`).join(' ');
    console.log(`${f}  ${r.w}x${r.h}  [${r.layout}] ${warn}`);
  }
  await browser.close(); server.close();
}
main().catch(e => { console.error(e); process.exit(1); });
