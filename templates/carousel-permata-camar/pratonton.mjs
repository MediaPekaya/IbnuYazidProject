#!/usr/bin/env node
/* Jana pratonton "MedSoc Permata Camar".
 *  --html  : halaman web satu fail (untuk artifact Claude di panel kanan chat — link BOLEH ditekan,
 *            ada butang Salin). Ini pratonton utama: panel Claude papar PDF tanpa link aktif.
 *  --out   : PDF (link aktif bila dibuka dalam pembaca PDF biasa / telefon).
 * Slaid contoh dilukis dengan enjin sebenar (engine.js).
 *
 *   node pratonton.mjs --menegak a.jpg b.jpg --melintang c.jpg d.jpg --html pratonton.html [--out pratonton.pdf] [--nota "Apa yang berubah"]
 *
 * Gambar contoh tidak disimpan dalam repo; beri gambar user sendiri / gambar contoh.
 * Tanpa gambar, ruang gambar dilukis sebagai blok warna contoh.
 */
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = 'https://mediapekaya.github.io/IbnuYazidProject/medsocpermatacamar/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

const a = { portrait: [], landscape: [], out: '', html: '', nota: '' };
const argv = process.argv.slice(2); let mode = 'portrait';
for (let i = 0; i < argv.length; i++) {
  const v = argv[i];
  if (v === '--menegak') mode = 'portrait';
  else if (v === '--melintang') mode = 'landscape';
  else if (v === '--out') a.out = path.resolve(argv[++i]);
  else if (v === '--nota') a.nota = argv[++i];
  else if (v === '--html') a.html = path.resolve(argv[++i]);
  else a[mode].push(path.resolve(v));
}
const toData = async (f) => `data:${MIME[path.extname(f).toLowerCase()] || 'image/jpeg'};base64,` + (await readFile(f)).toString('base64');
if (!a.out && !a.html) a.out = path.resolve('pratonton-medsoc-permata-camar.pdf');
const imgs = { portrait: await Promise.all(a.portrait.map(toData)), landscape: await Promise.all(a.landscape.map(toData)) };
let commit = ''; try { commit = execSync('git log -1 --format="%h · %cd" --date=format:"%d/%m/%Y %H:%M"', { cwd: HERE }).toString().trim(); } catch {}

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
const base = `http://127.0.0.1:${server.address().port}/`;

const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(base + 'index.html');
await page.waitForFunction(() => window.CamarCarousel);

// 1) lukis slaid contoh dengan enjin sebenar
const shots = await page.evaluate(async ({ imgs }) => {
  const CC = window.CamarCarousel; await CC.ready();
  const fake = (w, h, hue) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${hue},35%,62%)`); gr.addColorStop(1, `hsl(${hue + 30},40%,38%)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `600 ${w / 12}px Poppins`; g.textAlign = 'center';
    g.fillText('Gambar contoh', w / 2, h / 2); g.font = `500 ${w / 18}px Poppins`; g.fillText(`${w}×${h}`, w / 2, h / 2 + w / 9); return c; };
  const load = async (list, w, h, hues) => { const out = []; for (let i = 0; i < 2; i++) out.push(list[i] ? await CC.loadImage(list[i]) : fake(w, h, hues[i])); return out; };
  const P = await load(imgs.portrait, 1080, 1920, [20, 200]); const L = await load(imgs.landscape, 1920, 1080, [140, 260]);
  const pick = (key) => key.startsWith('169') || key === 'atas-bawah' || key === 'atas-besar' ? [L[0], L[1]] : key === '916-landskap' ? [P[0], L[0]] : [P[0], P[1]];
  const draw = (layout, scale, title = '', subtitle = '') => { const [A, B] = pick(layout); const c = document.createElement('canvas');
    CC.render(c, { layout, title, subtitle, images: [{ img: A, zoom: 1, x: 0, y: 0 }, { img: B, zoom: 1, x: 0, y: 0 }] }, { format: '1x1', scale, index: 0, total: 1 });
    return c.toDataURL('image/jpeg', 0.9); };
  const hero = [draw('916-kiri-kanan', 1.4), draw('916-landskap', 1.4, 'Program Bersama Anak Yatim', 'Kompleks Anak Yatim Permata Camar')];
  // susun atur kosong: papar tanda pangkah + nisbah + saiz gambar yang sesuai untuk setiap ruang
  const all = Object.entries(CC.LAYOUTS).map(([k, v]) => { const c = document.createElement('canvas');
    const info = CC.render(c, { layout: k, images: [{}, {}] }, { format: '1x1', scale: 0.8, index: 0, total: 1 });
    const sizes = info.slots.map(sl => { const sp = CC.slotSpec(sl.bb); return `${'AB'[sl.img]}: ${sp.ratio} · ${sp.rec[0]}×${sp.rec[1]} px`; });
    return { key: k, name: v.name, hint: v.hint, sizes, src: c.toDataURL('image/jpeg', 0.9) }; });
  const icon = await fetch('aset/app/icon-512.png').then(r => r.blob()).then(b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }));
  return { hero, all, icon, cfg: window.CAMAR_CONFIG };
}, { imgs });

// 1b) contoh name tag dilukis dengan nametag.js sebenar
await page.waitForFunction(() => window.__camarNametag && window.__camarNametag.preview, null, { timeout: 15000 }).catch(() => {});
const tags = await page.evaluate(async ({ imgs }) => {
  const NT = window.__camarNametag; if (!NT || !NT.preview) return [];
  const src = imgs.landscape[0] || imgs.portrait[0], im = src ? await window.CamarCarousel.loadImage(src) : null;
  const base = { size: '2829', orient: 'h', logo: 'both', prog: 'MINGGU ORIENTASI', jawiCol: 'auto', frame: true };
  return [
    { src: await NT.preview({ nama: 'Muhammad Aiman bin Abdullah' }, 560, { set: Object.assign({}, base, { style: 'seminar', size: '2828', orient: 'v', role: 'PESERTA' }), photo: null }), cap: 'Gaya Jalur nama · 57 × 90 mm (kad PVC 2828) · maroon' },
    { src: await NT.preview({ nama: 'Nur Aisyah binti Ahmad', grp: 'Kumpulan Ibnu Sina' }, 560, { set: Object.assign({}, base, { style: 'panel', size: '2828', orient: 'v' }), photo: im }), cap: 'Gaya Panel tegak · 57 × 90 mm · dengan gambar + kumpulan' },
    { src: await NT.preview({ nama: 'Ahmad Danish Haikal' }, 1000, { set: Object.assign({}, base, { style: 'seminar', size: '2829', role: 'FASILITATOR', script: 'Fasilitator' }), photo: im }), cap: 'Gaya Jalur nama · 95 × 55 mm (kad PVC 2829) · teks ditukar' },
    { src: await NT.preview({ nama: 'Siti Nur Qistina binti Rahman' }, 1000, { set: Object.assign({}, base, { style: 'panel', size: '2833' }), photo: null }), cap: 'Gaya Panel tegak · 104 × 71 mm (kad PVC 2833)' },
    { src: await NT.preview({ nama: 'Muhammad Adam' }, 1000, { set: Object.assign({}, base, { style: 'klasik', size: '2829', peachA: 88 }), photo: im }), cap: 'Gaya Klasik peach · 95 × 55 mm · gambar + overlay peach' }
  ];
}, { imgs }).catch(() => []);

// 2) susun dokumen PDF
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = (url, text = url) => `<a href="${esc(url)}">${esc(text)}</a>`;
const socials = shots.cfg.socials.filter(s => s.enabled);

// 2a) halaman web (artifact) — link boleh ditekan + butang Salin
if (a.html) {
  const font = async (f) => 'data:font/woff2;base64,' + (await readFile(path.join(HERE, 'aset/fonts', f))).toString('base64');
  const F = { p4: await font('Poppins-400.woff2'), p5: await font('Poppins-500.woff2'), p6: await font('Poppins-600.woff2'), p7: await font('Poppins-700.woff2'), pf: await font('PlayfairDisplay-var.woff2') };
  const row = (label, url, text = url, primary = '') => `<div class="lk"><div class="lt"><span>${esc(label)}</span><a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a></div>
    <div class="bt">${primary ? `<a class="go" href="${esc(url)}" target="_blank" rel="noopener">${esc(primary)}</a>` : ''}<button type="button" data-copy="${esc(url)}">Salin</button></div></div>`;
  const card = (s) => `<figure><img src="${s.src}" alt="${esc(s.name)}" loading="lazy"><figcaption><b>${esc(s.name)}</b>${s.sizes.map(z => `<span>${esc(z)}</span>`).join('')}</figcaption></figure>`;
  const web = `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pratonton MedSoc Permata Camar</title>
<meta name="claude:search" content="Halaman pratonton aplikasi templat carousel MedSoc Permata Camar. Ada link aplikasi dan link pasang aplikasi yang boleh ditekan atau disalin, link laman web dan media sosial, contoh slaid 2 gambar, 12 susun atur dengan nisbah dan saiz gambar, serta cara guna. Gaya marun dan emas atas latar krim.">
<style>
@font-face{font-family:Poppins;font-weight:400;src:url(${F.p4})}@font-face{font-family:Poppins;font-weight:500;src:url(${F.p5})}
@font-face{font-family:Poppins;font-weight:600;src:url(${F.p6})}@font-face{font-family:Poppins;font-weight:700;src:url(${F.p7})}
@font-face{font-family:'Playfair Display';font-weight:400 900;src:url(${F.pf})}
:root{color-scheme:light;--m:#6E0F17;--d:#4A000A;--g:#B08D24;--gl:#E6C862;--gd:#8A6D1F;--c:#FBF6EC;--ink:#2b1a14}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--c);color:var(--ink);font:16px/1.55 Poppins,system-ui,sans-serif;overflow-x:clip}
header{background:linear-gradient(160deg,#7A1018,var(--d));color:var(--c);padding:28px 18px 30px}
.wrap{max-width:1100px;margin:0 auto}
.top{display:flex;gap:18px;align-items:center;margin-bottom:22px}.top img{width:84px;height:84px;border-radius:20px;box-shadow:0 8px 22px rgba(0,0,0,.35);flex:none}
h1{font:700 clamp(30px,5vw,46px)/1.05 'Playfair Display',serif;margin:0}.sub{color:var(--gl);font-weight:500;margin-top:6px}
h2{font:700 clamp(24px,3.4vw,32px)/1.1 'Playfair Display',serif;color:var(--m);margin:0 0 8px}
.nota{background:rgba(230,200,98,.14);border:1px solid rgba(230,200,98,.5);border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:15px}
.nota b{color:var(--gl)}
.links{display:grid;gap:10px}
.lk{background:#FFFEFA;color:var(--ink);border:1px solid var(--gl);border-radius:14px;padding:12px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.lt{flex:1 1 280px}.lt span{display:block;font-size:13px;font-weight:600;color:var(--gd)}
.lt a{color:var(--m);font-weight:600;overflow-wrap:anywhere;text-decoration-color:var(--g)}
.bt{display:flex;gap:8px;flex-wrap:wrap}
button,.go{font:600 15px Poppins,sans-serif;border-radius:10px;min-height:44px;padding:0 16px;display:inline-flex;align-items:center;cursor:pointer;text-decoration:none}
button{background:#fff;color:var(--m);border:1.5px solid var(--m)}.go{background:var(--g);color:#fff;border:0}
button.ok{background:var(--m);color:#fff}
button:focus-visible,.go:focus-visible,a:focus-visible{outline:3px solid var(--gl);outline-offset:2px}
.hint{font-size:14px;color:#f3e6cf;margin:10px 2px 0}
section{padding:30px 18px}section .wrap>p{max-width:70ch;margin:0 0 16px}
.hero{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}
.hero img{width:100%;border-radius:10px;box-shadow:0 6px 20px rgba(74,0,10,.22);display:block}
.grp{font-weight:600;color:var(--gd);margin:18px 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:16px}
figure{margin:0}figure img{width:100%;border-radius:8px;box-shadow:0 3px 12px rgba(74,0,10,.18);display:block}
figcaption{font-size:13px;line-height:1.35;margin-top:6px}figcaption b{display:block;color:var(--m);font-size:14px}figcaption span{display:block;color:#5e4a40}
ol{padding-left:22px;margin:0 0 10px;max-width:75ch}li{margin-bottom:6px}h3{color:var(--m);margin:18px 0 6px;font-size:17px}
.alt{background:#F3EADB}a{color:var(--m)}
footer{background:var(--d);color:var(--gl);font-size:13px;padding:16px 18px;text-align:center}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--m);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;opacity:0;transition:opacity .2s;pointer-events:none}
.toast.on{opacity:1}@media(prefers-reduced-motion:reduce){.toast{transition:none}}
</style></head><body>
<header><div class="wrap">
  <div class="top"><img src="${shots.icon}" alt="Logo MedSoc Permata Camar"><div><h1>MedSoc Permata Camar</h1><div class="sub">4 bahagian: Templat gambar 2x2 4K · Copywriting · Berita 5W1H · Name Tag — dengan Sejarah projek</div></div></div>
  ${a.nota ? `<div class="nota"><b>Kemas kini terbaru:</b> ${esc(a.nota)}</div>` : ''}
  <div class="links">
    ${row('Buka aplikasi', APP, APP, 'Buka')}
    ${row('Pasang / muat turun aplikasi', APP + '#pasang', APP + '#pasang', '⤓ Pasang')}
    ${row('✍️ Bahagian Copywriting', APP + '#copy', APP + '#copy', 'Buka')}
    ${row('📰 Bahagian Berita 5W1H', APP + '#berita', APP + '#berita', 'Buka')}
    ${row('🏷️ Bahagian Name Tag', APP + '#nametag', APP + '#nametag', 'Buka')}
  </div>
  <p class="hint">Android / Chrome / PC: tekan <b>Pasang</b> → <i>Pasang sekarang</i>. iPhone: salin link → buka dalam Safari → Kongsi → <i>Add to Home Screen</i>. Aplikasi kemas kini sendiri, tiada butang update.</p>
</div></header>
<section class="alt"><div class="wrap">
  <h2>Link pada poster & media sosial</h2>
  <div class="links">${row('Laman web', shots.cfg.website.url, shots.cfg.website.label)}${socials.map(x => row(x.label + ' · ' + x.handle, x.url)).join('')}</div>
</div></section>
<section><div class="wrap">
  <h2>Contoh slaid</h2>
  <p>Saiz 2x2, setiap gambar ada bingkai moden sendiri. Ruang gambar ikut saiz TikTok 9:16 (1080×1920) atau 16:9, jadi gambar masuk penuh tanpa dipotong.${a.portrait.length || a.landscape.length ? ' (Gambar contoh.)' : ''}</p>
  <div class="hero">${shots.hero.map(x => `<img src="${x}" alt="Contoh slaid">`).join('')}</div>
</div></section>
<section class="alt"><div class="wrap">
  <h2>${shots.all.length} susun atur & saiz gambar</h2>
  <p>Ruang kosong tunjuk tanda pangkah, nisbah dan saiz gambar yang sesuai. Edit gambar ikut saiz ini supaya tak dipotong. Bila gambar dimasukkan, semua tanda dan ukuran hilang.</p>
  <div class="grp">Ruang ikut saiz gambar (penuh, tak dipotong)</div>
  <div class="grid">${shots.all.slice(0, 5).map(card).join('')}</div>
  <div class="grp">Susun atur bebas (gambar dipotong ikut ruang)</div>
  <div class="grid">${shots.all.slice(5).map(card).join('')}</div>
</div></section>
${tags.length ? `<section><div class="wrap">
  <h2>🏷️ Contoh name tag</h2>
  <p>Name tag program, 3 gaya reka bentuk (<b>Jalur nama</b>, <b>Panel tegak</b> dan <b>Klasik peach</b>; warna utama maroon, semua teks boleh diubah) · 8 saiz kad bekas PVC name badge (mm): melintang 95×55 · 96×60 · 104×71; menegak 57×90 · 62×97 · 70×102 · 77×102 · 94×141). Gambar di atas latar, overlay peach pekat di bawah dan makin pudar ke atas. Logo PNG berstrok putih, khat Jawi <b>hitam bila latar cerah, putih bila latar gelap</b>. Pilih tag tertentu atau semua, kemudian cetak terus ke <b>PDF</b>.</p>
  <div class="hero">${tags.map(t => `<figure><img src="${t.src}" alt="Contoh name tag"><figcaption><span>${esc(t.cap)}</span></figcaption></figure>`).join('')}</div>
</div></section>` : ''}
<section class="alt"><div class="wrap">
  <h2>Cara guna</h2>
  <h3>1. Masukkan gambar (2 cara)</h3>
  <ol><li><b>Pilih banyak gambar sekaligus</b> dari telefon / komputer (semua jenis gambar; video ditolak).</li><li><b>Tampal link Google Drive</b> (folder atau fail, boleh banyak link). Semua jenis gambar dikesan automatik (termasuk sub-folder & shortcut); video seperti MOV/MP4 diabaikan walaupun bercampur dalam folder. Folder dari akaun mana-mana pun boleh, tiada log masuk.</li></ol>
  <h3>2. Sediakan Google Drive (sekali sahaja)</h3>
  <ol><li>Kongsi folder: Kongsi → Sesiapa yang ada pautan → Pemapar.</li>
  <li>Buka <a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Drive API</a> → Enable.</li>
  <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Credentials</a> → Create credentials → API key.</li>
  <li>Dalam aplikasi: Tetapan Google API key → tampal → Simpan. Key disimpan dalam pelayar anda sahaja.</li></ol>
  <h3>3. Susun & eksport</h3>
  <ol><li>Sistem pasang 2 gambar setiap slaid dan pilih susun atur sendiri (menegak → 9:16, melintang → 16:9).</li><li>Seret gambar untuk ubah kedudukan, zum dengan slider.</li><li>Tekan Muat turun (PNG 4K).</li></ol>
  <h3>4. Tukar nama media sosial di footer</h3>
  <ol><li>Kad <b>Media sosial (footer)</b>: edit label & nama / handle setiap platform (Facebook, Instagram, TikTok, YouTube).</li><li>Tanda ✓ untuk papar (maks. 4). Berubah serta-merta pada semua slaid & disimpan dalam peranti. <b>Set semula asal</b> untuk kembali ke nama asal.</li></ol>
  <h3>5. Tajuk & arkib bulan</h3>
  <ol><li>Tajuk & sub-tajuk dipapar pada <b>semua slaid</b>, jalur bawah dan fail yang dimuat turun (nyahtanda kotak untuk tajuk berbeza setiap slaid).</li>
  <li>Bila gambar baharu dimasukkan, gambar lama <b>disimpan automatik ke folder bulan</b> di GitHub (repo private). Bahagian <i>Arkib ikut bulan</i>: lihat bilangan gambar setiap bulan, buka bulan, <i>Buka semula</i> sesi.</li>
  <li>Sekali setiap peranti: buat token di <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → Fine-grained token</a> → <i>Only select repositories</i> → <b>medsoc-camar-arkib</b> → <i>Contents: Read and write</i> → tampal dalam <i>Tetapan arkib GitHub</i>.</li></ol>
  <h3>6. Copywriting (Facebook · TikTok · WhatsApp)</h3>
  <ol><li>Buka tab <b>✍️ Copywriting</b>, pilih jenis (hebahan, laporan, derma, terima kasih) dan isi maklumat (semua pilihan).</li>
  <li>Tekan <b>Jana copywriting</b> → <b>Claude AI</b> mengarang 3 kapsyen lengkap tetapi padat, setiap satu sebut <b>https://permatacamar.org</b> & media sosial. <i>Salin</i>, <i>Salin semua</i> atau <i>Hantar ↗</i> terus ke WhatsApp.</li></ol>
  <h3>7. Berita 5W1H</h3>
  <ol><li>Tab <b>📰 Berita 5W1H</b>: 6 bar — Apa, Siapa, Bila, Di mana, Mengapa, Bagaimana. Setiap bar ada contoh (<i>guna contoh</i>). Tiada yang wajib.</li>
  <li>Atau muat naik <b>tentatif PDF / gambar</b> → <i>Baca &amp; isi 5W1H</i> atau terus <i>Jana berita dari tentatif</i>. Teks gambar & PDF imbasan dibaca automatik.</li>
  <li><b>Berkait:</b> tekan <i>↙ Ambil dari copywriting</i> (atau <i>📰 Jadikan berita</i> di tab Copywriting) supaya butiran copywriting terus jadi berita.</li>
  <li>Muat turun .txt / Word, atau <i>Jadikan copywriting</i>. Copywriting &amp; berita dikarang oleh <b>Claude AI</b>: anda beri perkara utama, Claude menulis ayat penyata yang tenang, sebut nama kelab / pihak terlibat, berbeza setiap kali. <b>Percuma tanpa API key</b>: kali pertama, log masuk akaun Puter percuma dalam tetingkap timbul.</li></ol>
  <h3>8. 🕘 Sejarah projek (macam senarai sembang Claude)</h3>
  <ol><li>Tekan <b>☰</b> di kiri atas (atau nama projek di bawah tajuk aplikasi). Setiap projek ada <b>nama</b> (contoh: RMC Club Motor) dan menyimpan <b>gambar templat, copywriting &amp; berita</b> secara automatik, tidak hilang. Panel Sejarah <b>kekal terbuka</b> di kiri (kandungan aplikasi ditolak ke kanan) dan hanya tutup bila tekan <b>✕</b> atau <b>☰</b>; keadaan buka/tutup diingat.</li>
  <li>Tekan projek untuk buka semula semuanya. ✎ tukar nama, 🗑 padam, <b>＋ Projek baharu</b> untuk program seterusnya. Cari projek ikut nama.</li>
  <li>Bila gambar baharu dimasukkan ke projek yang sudah ada gambar, aplikasi tanya: projek baharu atau ganti gambar. Jika arkib GitHub disambung, nama projek, copywriting.txt &amp; berita.txt turut disimpan dalam folder bulan.</li></ol>
  <h3>9. 🏷️ Name Tag</h3>
  <ol><li>Tab <b>🏷️ Name Tag</b>: tulis / tampal senarai nama (satu nama sebaris; tambah <b>| Kumpulan</b> jika perlu) dan teks program (contoh MINGGU ORIENTASI).</li>
  <li>Pilih saiz ikut bekas PVC name badge (8 saiz), masukkan gambar latar, warna &amp; kekuatan overlay peach, logo PNG (logo + khat Jawi, logo tunggal, atau Jawi sahaja), fon &amp; warna teks.</li>
  <li>Tanda nama yang mahu dicetak (atau <i>Pilih semua</i>) → <b>PDF dipilih</b> / <b>PDF semua</b> / <b>Cetak</b>. A4 disusun rapat dengan garis potong, atau satu tag satu muka saiz sebenar.</li>
  <li>Setiap PDF direkod dalam <i>Sejarah → Name Tag</i> ikut <b>tarikh</b> bersama nama yang dijana; tekan rekod untuk guna semula.</li></ol>
</div></section>
<footer>Pratonton automatik · versi ${esc(commit || '-')}</footer>
<div class="toast" id="toast" role="status"></div>
<script>{
  const t = document.getElementById('toast'); let tm;
  const say = (m) => { t.textContent = m; t.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('on'), 2200); };
  const fallback = (txt) => { const i = document.createElement('textarea'); i.value = txt; i.setAttribute('readonly', ''); i.style.position = 'fixed'; i.style.opacity = '0';
    document.body.appendChild(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} i.remove(); return ok; };
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-copy]'); if (!b) return;
    const txt = b.dataset.copy; let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (err) { ok = fallback(txt); }
    if (ok) { b.textContent = 'Disalin ✓'; b.classList.add('ok'); say('Link disalin'); setTimeout(() => { b.textContent = 'Salin'; b.classList.remove('ok'); }, 2000); }
    else say('Tekan lama pada link untuk salin');
  });
}</script>
</body></html>`;
  await writeFile(a.html, web);
  console.log(a.html);
}
if (!a.out) { await browser.close(); server.close(); process.exit(0); }
const html = `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><title>Pratonton MedSoc Permata Camar</title><style>
@font-face{font-family:Poppins;font-weight:400;src:url(${base}aset/fonts/Poppins-400.woff2)}
@font-face{font-family:Poppins;font-weight:500;src:url(${base}aset/fonts/Poppins-500.woff2)}
@font-face{font-family:Poppins;font-weight:600;src:url(${base}aset/fonts/Poppins-600.woff2)}
@font-face{font-family:Poppins;font-weight:700;src:url(${base}aset/fonts/Poppins-700.woff2)}
@font-face{font-family:'Playfair Display';font-weight:400 900;src:url(${base}aset/fonts/PlayfairDisplay-var.woff2)}
@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;font:11pt/1.5 Poppins,sans-serif;color:#2b1a14;background:#FBF6EC}
.pg{width:210mm;height:297mm;padding:16mm 15mm;position:relative;overflow:hidden;page-break-after:always;background:#FBF6EC}
.pg:last-child{page-break-after:auto}
h1{font:700 30pt/1.05 'Playfair Display',serif;color:#6E0F17;margin:0}
h2{font:700 19pt/1.1 'Playfair Display',serif;color:#6E0F17;margin:0 0 4mm}
h3{font:600 11.5pt Poppins;color:#6E0F17;margin:5mm 0 1.5mm}
p{margin:0 0 2.5mm}a{color:#6E0F17;font-weight:600;text-decoration:underline;text-decoration-color:#B08D24;word-break:break-all}
.cover{background:linear-gradient(160deg,#7A1018,#4A000A);color:#FBF6EC}
.cover h1{color:#FBF6EC;font-size:34pt}.cover .card a{color:#6E0F17}
.top{display:flex;gap:7mm;align-items:center;margin-bottom:8mm}.top img{width:34mm;height:34mm;border-radius:8mm;box-shadow:0 3mm 8mm rgba(0,0,0,.35)}
.sub{color:#E6C862;font-weight:500;font-size:12pt;margin-top:2mm}
.card{background:#FFFEFA;color:#2b1a14;border-radius:5mm;padding:5mm 6mm;margin-bottom:4.5mm;border:.4mm solid #E6C862}
.card .lbl{font-size:8.5pt;color:#8A6D1F;font-weight:600;margin-bottom:1mm}
.card .url{font-size:12.5pt}
.btn{display:inline-block;background:#B08D24;color:#FFFEFA!important;text-decoration:none;padding:2.5mm 6mm;border-radius:3mm;font-weight:600;margin:2mm 0;word-break:normal}
.hero{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.hero img{width:100%;border-radius:3mm;box-shadow:0 1.5mm 5mm rgba(74,0,10,.25)}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm 5mm;padding:0 3mm}.grid img{width:100%;border-radius:2mm;box-shadow:0 1mm 3mm rgba(74,0,10,.2)}
.grid b{display:block;font-size:9pt;color:#6E0F17;margin-top:1.2mm;line-height:1.2}.grid small{font-size:7.5pt;color:#6b5a50;line-height:1.25;display:block}
.grp{font:600 10pt Poppins;color:#8A6D1F;margin:2mm 0 1.5mm}
ol,ul{margin:0 0 2mm;padding-left:6mm}li{margin-bottom:1mm}
.foot{position:absolute;left:15mm;right:15mm;bottom:6mm;font-size:8pt;color:#8A6D1F;display:flex;justify-content:space-between}
.cover .foot{color:#E6C862}.note{background:#FFF4D6;border-left:1.2mm solid #B08D24;padding:3mm 4mm;border-radius:2mm;font-size:10pt}
</style></head><body>

<section class="pg cover">
  <div class="top"><img src="${shots.icon}" alt=""><div><h1>MedSoc Permata Camar</h1><div class="sub">4 bahagian: Templat gambar 2x2 4K · Copywriting · Berita 5W1H · Name Tag — dengan Sejarah projek</div></div></div>
  ${a.nota ? `<div class="card"><div class="lbl">KEMAS KINI TERBARU</div>${esc(a.nota)}</div>` : ''}
  <div class="card"><div class="lbl">BUKA APLIKASI (tekan atau salin link)</div><div class="url">${link(APP)}</div></div>
  <div class="card"><div class="lbl">MUAT TURUN / PASANG APLIKASI</div>
    <a class="btn" href="${APP}#pasang">⤓ Pasang aplikasi sekarang</a>
    <div class="url">${link(APP + '#pasang')}</div>
    <p style="margin-top:2mm;font-size:9.5pt"><b>Android / Chrome / PC:</b> buka link → tekan <i>Pasang sekarang</i>. <b>iPhone (Safari):</b> buka link → Kongsi ⬆ → <i>Add to Home Screen</i>.
    Selepas dipasang, aplikasi kemas kini sendiri (tiada butang update).</p></div>
  <div class="card"><div class="lbl">LINK PADA POSTER & MEDIA SOSIAL</div>
    <p>Laman web: ${link(shots.cfg.website.url, shots.cfg.website.label)}</p>
    ${socials.map(s => `<p>${esc(s.label)} (${esc(s.handle)}): ${link(s.url)}</p>`).join('')}</div>
  <div class="foot"><span>Pratonton automatik · versi ${esc(commit || '-')}</span><span>1</span></div>
</section>

<section class="pg">
  <h2>Contoh slaid</h2>
  <p>Saiz 2x2 (segi empat sama). Setiap gambar ada bingkai moden sendiri. Ruang gambar ikut saiz TikTok 9:16 (1080×1920) atau 16:9, jadi gambar masuk penuh tanpa dipotong.${a.portrait.length || a.landscape.length ? '' : ' Blok warna = tempat gambar.'}</p>
  <div class="hero">${shots.hero.map(s => `<img src="${s}">`).join('')}</div>
  <h3>Kandungan tetap setiap slaid</h3>
  <ul><li>Logo CAMAR + khat Jawi marun sebelah-menyebelah (tiada nombor slaid)</li>
  <li>Link penuh <b>${esc(shots.cfg.website.label)}</b> di atas garisan emas</li>
  <li>Footer marun: ${socials.map(s => esc(s.label + ' ' + s.handle)).join(' · ')}</li>
  <li>Eksport PNG 3840×3840 (4K), pilihan 2560 / 1920</li></ul>
  <div class="foot"><span>MedSoc Permata Camar</span><span>2</span></div>
</section>

<section class="pg">
  <h2>${shots.all.length} susun atur & saiz gambar</h2>
  <p style="font-size:9.5pt">Ruang kosong tunjuk tanda pangkah + nisbah + saiz gambar yang sesuai. Edit gambar ikut saiz ini supaya tak dipotong. Bila gambar dimasukkan, semua tanda & ukuran hilang.</p>
  <div class="grp">Ruang ikut saiz gambar (penuh, tak dipotong)</div>
  <div class="grid">${shots.all.slice(0, 5).map(s => `<div><img src="${s.src}"><b>${esc(s.name)}</b><small>${s.sizes.map(esc).join('<br>')}</small></div>`).join('')}</div>
  <div class="grp">Susun atur bebas (gambar dipotong ikut ruang)</div>
  <div class="grid">${shots.all.slice(5).map(s => `<div><img src="${s.src}"><b>${esc(s.name)}</b><small>${s.sizes.map(esc).join('<br>')}</small></div>`).join('')}</div>
  <div class="foot"><span>MedSoc Permata Camar</span><span>3</span></div>
</section>

<section class="pg">
  <h2>Cara guna</h2>
  <h3>1. Masukkan gambar (2 cara)</h3>
  <ol><li><b>Pilih banyak gambar sekaligus</b> dari telefon / komputer.</li>
  <li><b>Tampal link Google Drive</b> (folder atau fail, boleh banyak link). Semua jenis gambar dikesan automatik (termasuk sub-folder & shortcut); video seperti MOV/MP4 diabaikan walaupun bercampur dalam folder. Folder dari akaun mana-mana pun boleh, tiada log masuk.</li></ol>
  <h3>2. Sediakan Google Drive (sekali sahaja)</h3>
  <ol><li>Kongsi folder: <i>Kongsi → Sesiapa yang ada pautan → Pemapar</i>.</li>
  <li>Buka ${link('https://console.cloud.google.com/apis/library/drive.googleapis.com')} → <i>Enable</i> Google Drive API.</li>
  <li>Buka ${link('https://console.cloud.google.com/apis/credentials')} → <i>Create credentials → API key</i>.</li>
  <li>Dalam aplikasi: <i>Tetapan Google API key</i> → tampal → Simpan. Key disimpan dalam pelayar anda sahaja.</li></ol>
  <p class="note">Semua jenis gambar diterima: JPG, PNG, WebP, GIF, BMP, AVIF, HEIC (iPhone), RAW kamera (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2…), TIFF, PSD, SVG, JPEG XL — ditukar automatik. Video (MOV, MP4) sentiasa diabaikan. Mana-mana akaun Google boleh digunakan; tiada log masuk atau email diperlukan, cuma folder dikongsi "Sesiapa yang ada pautan".</p>
  <h3>3. Susun & eksport</h3>
  <ol><li>Sistem pasang 2 gambar setiap slaid dan pilih susun atur sendiri (menegak → 9:16, melintang → 16:9).</li>
  <li>Seret gambar untuk ubah kedudukan, zum dengan slider / roda tetikus.</li>
  <li>Tekan <i>Muat turun slaid ini</i> atau <i>Muat turun semua</i> (PNG 4K).</li></ol>
  <h3>4. Kemas kini automatik</h3>
  <p>Bila templat dikemas kini, aplikasi simpan kerja anda dahulu dan muat semula sendiri dengan versi terbaru. Tiada butang update.</p>
  <div class="card" style="margin-top:6mm"><div class="lbl">LINK APLIKASI</div><div class="url">${link(APP)}</div></div>
  <div class="foot"><span>MedSoc Permata Camar</span><span>4</span></div>
</section>
</body></html>`;

await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await writeFile(a.out, await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true }));
console.log(a.out);
await browser.close(); server.close();
