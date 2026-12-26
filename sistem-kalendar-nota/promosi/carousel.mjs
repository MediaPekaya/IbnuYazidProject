/* Carousel pelancaran Kalendar Nota: 10 gambar segi empat sama 2160×2160.
   Guna: node promosi/carousel.mjs [folder keluar] [nombor slaid, cth 1,4]   (perlu Playwright)
   Setiap slaid = sehelai kalendar dinding: gambar di atas, jilid dawai, tajuk ringkas di bawah. Teks sengaja pendek (arahan user). */
import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const SINI = path.dirname(fileURLToPath(import.meta.url)), AWAM = path.join(SINI, '../public'), KELUAR = path.resolve(process.argv[2] || path.join(SINI, 'gambar')), PILIH = process.argv[3]?.split(',').map(Number);
const LAMAN = 'geniusdigital.space/products/calendar-note';
const ikonJs = fs.readFileSync(path.join(AWAM, 'js/ikon.js'), 'utf8'), TAMBAH = { tablet: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M12 18h.01"/>', logmasuk: '<path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>', beg: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>', cawan: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>' }, ik = (n) => { if (TAMBAH[n]) return `<svg viewBox="0 0 24 24">${TAMBAH[n]}</svg>`; const m = ikonJs.match(new RegExp(`\\b${n}: '([^']+)'`)); if (!m) throw Error('ikon ' + n); return `<svg viewBox="0 0 24 24">${m[1]}</svg>`; };
const reka = (n) => n.includes('/') ? n : `../public/aset/reka/${n}-l.webp`;

const SLAID = [
  { latar: ['aset/roket.webp', '100%', '0 0'], tajuk: 'Calendar Note', sub: 'Kini dilancarkan', muka: true, isi: `<img class="bendaku" src="aset/logo.webp" style="left:44px;top:62px;width:560px">` },
  { latar: ['gunung', '108%', '50% 100%'], tajuk: 'Cuti ikut negeri', label: [['kalendar', 'Cuti umum'], ['sekolah', 'Cuti sekolah'], ['nota', 'Nota harian']], isi: `<img class="bendaku" src="aset/d-tablet.webp" style="left:66px;top:46px;width:948px">` },
  { latar: ['rasmi', '118%', '100% 60%'], tajuk: 'Tarikh Hijrah', label: [['bulan', 'Setiap hari'], ['bintang', 'Hari penting'], ['loceng', 'Notifikasi']], isi: `<img class="bendaku" src="aset/d-hijrah.webp" style="left:64px;top:44px;width:952px">` },
  { latar: ['minit', '130%', '100% 100%'], tajuk: 'Peringatan berbunyi', label: [['bunyi', '5 bunyi'], ['jam', 'Ingat awal'], ['ulang', 'Berulang']], isi: `<img class="bendaku" src="aset/d-dering.webp" style="left:96px;top:-190px;width:560px">` },
  { latar: ['korporat', '125%', '60% 100%'], tajuk: 'Solat dan cuaca', label: [['solat', 'JAKIM'], ['cuaca', 'MET Malaysia'], ['lokasi', 'Ikut zon']], isi: `<div class="kad" style="left:70px;top:112px;width:940px"><img src="aset/kad-kini.webp"></div>` },
  { latar: ['pejabat', '120%', '46% 100%'], tajuk: 'Nota peribadi', label: [['fon', '26 fon'], ['gambar', 'Gambar'], ['pdf', 'PDF dan cetak']], isi: `<img class="bendaku" src="aset/d-laptop.webp" style="left:60px;top:40px;width:960px">` },
  { latar: ['pelan', '108%', '50% 100%'], tajuk: '29 reka bentuk', label: [['beg', 'Kerja'], ['cawan', 'Santai'], ['matahari', 'Alam']], isi: [['pantai', 20, 96, -9], ['pejabat', 700, 92, 9], ['sakura', 190, 58, -4.5], ['bola', 530, 56, 4.5], ['gunung', 357, 34, 0]].map(([n, x, y, r]) => `<img class="nota" src="aset/k-${n}.webp" style="left:${x}px;top:${y}px;width:366px;transform:rotate(${r}deg)">`).join('') },
  { latar: ['lumba', '132%', '86% 100%'], tajuk: 'Mudah dan selamat', label: [['logmasuk', 'Login Google'], ['kunci', 'Nota dilindungi']], isi: `<img class="bendaku" src="aset/d-masuk.webp" style="left:70px;top:36px;width:500px">` },
  { latar: ['geo', '112%', '60% 0%'], tajuk: 'Semua peranti', label: [['android', 'Android'], ['tablet', 'iPhone, iPad'], ['laptop', 'Mac, PC']], isi: `<img class="bendaku" src="aset/d-tiga.webp" style="left:34px;top:74px;width:1012px">` },
  { latar: ['korporat', '150%', '0% 100%'], tajuk: 'Imbas sekarang', label: [['muatturun', 'Pasang'], ['pengguna', 'Daftar'], ['benar', 'Terus guna']], isi: `<img class="bendaku" src="aset/logo.webp" style="left:36px;top:120px;width:470px"><div class="qr">${fs.readFileSync(path.join(SINI, 'aset/qr.svg'), 'utf8')}</div>`, tanpaLogo: true },
];

const html = `<!DOCTYPE html><html lang="ms"><meta charset="utf-8"><link rel="stylesheet" href="../public/fon.css"><style>
*{box-sizing:border-box;margin:0}body{background:#fff}
.s{position:relative;width:1080px;height:1080px;overflow:hidden;background:#b9c8de;color:#0f2560;font-family:'Zen Maru Gothic'}
.atas{position:absolute;inset:0 0 auto;height:700px;overflow:hidden;background-repeat:no-repeat;border-radius:0 0 10px 10px}
.bendaku{position:absolute;height:auto;filter:drop-shadow(0 26px 26px rgba(12,28,80,.34)) drop-shadow(0 4px 6px rgba(12,28,80,.22))}
.kad{position:absolute;padding:14px;border-radius:84px;background:#fff;box-shadow:0 34px 60px rgba(12,40,110,.30),0 6px 14px rgba(12,40,110,.16);transform:rotate(-2deg)}.kad img{display:block;width:100%;border-radius:72px}
.nota{position:absolute;height:auto;border-radius:8px;box-shadow:0 22px 40px rgba(12,28,80,.34),0 3px 8px rgba(12,28,80,.2)}
.qr{position:absolute;left:536px;top:104px;width:492px;height:492px;padding:40px;border-radius:44px;background:#fff;box-shadow:0 34px 60px rgba(12,40,110,.30),0 6px 14px rgba(12,40,110,.16)}.qr svg{display:block;width:100%;height:100%;shape-rendering:crispEdges}
.bawah{position:absolute;inset:712px 0 0;background:#fff;border-radius:10px 10px 0 0;box-shadow:0 -2px 10px rgba(12,28,80,.18)}
.jilid{position:absolute;left:0;top:651px;width:1080px;height:110px;filter:drop-shadow(0 5px 4px rgba(12,28,80,.28))}
.tulis{position:absolute;left:60px;top:64px;right:60px;height:204px;display:flex;flex-direction:column;justify-content:center;gap:20px}
h2{font:400 63px/1.1 'Mochiy Pop One';color:#0f2560;white-space:nowrap}
.label{display:flex;gap:30px;font-weight:700;font-size:34px;line-height:1.2;white-space:nowrap}.label span{display:flex;align-items:center;gap:11px}
svg{width:40px;height:40px;fill:none;stroke:#e01f2d;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;flex:none}.qr svg{fill:initial;stroke-width:initial;stroke-linecap:butt}
.muka h2{font-size:104px}.muka .sub{font:400 50px/1.1 'Mochiy Pop One';color:#e01f2d}.muka .tulis{gap:14px;top:50px}
.cap{position:absolute;right:44px;top:52px;width:206px;filter:drop-shadow(0 10px 12px rgba(12,28,80,.25))}
.kaki{position:absolute;inset:auto 0 0;height:88px;display:grid;place-items:center;background:#1450d2;color:#fff;font:600 37px/1 'Poppins';letter-spacing:.2px}
</style><body>${SLAID.map((s, i) => `<section class="s${s.muka ? ' muka' : ''}" id="s${i + 1}"><div class="atas" style="background-image:url(${reka(s.latar[0])});background-size:${s.latar[1]};background-position:${s.latar[2]}">${s.isi}</div>
<div class="bawah"><div class="tulis"><h2>${s.tajuk}</h2>${s.sub ? `<div class="sub">${s.sub}</div>` : `<div class="label">${s.label.map(([a, b]) => `<span>${ik(a)}${b}</span>`).join('')}</div>`}</div>${s.muka || s.tanpaLogo ? '' : '<img class="cap" src="aset/logo.webp">'}<div class="kaki">${LAMAN}</div></div><img class="jilid" src="aset/jilid.webp"></section>`).join('')}`;
fs.writeFileSync(path.join(SINI, 'carousel.html'), html); fs.mkdirSync(KELUAR, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
p.on('requestfailed', (r) => console.log('GAGAL', r.url())); await p.goto('file://' + path.join(SINI, 'carousel.html')); await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
const semak = await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s) => { const c = s.querySelector('.cap')?.getBoundingClientRect(), had = c ? c.left - 8 : 1040, R = []; for (const e of s.querySelectorAll('h2,.sub,.label')) { const q = document.createRange(); q.selectNodeContents(e); const k = Math.max(...[...q.getClientRects()].map((r) => r.right)); if (k > had) R.push(`${s.id} ${e.className || e.tagName} ${Math.round(k)} > ${Math.round(had)}`); } return R; }));
console.log(semak.length ? 'TERLANGGAR ' + semak.join(' | ') : 'teks muat');
for (let i = 1; i <= SLAID.length; i++) if (!PILIH || PILIH.includes(i)) await p.locator('#s' + i).screenshot({ path: path.join(KELUAR, `kalendar-nota-${String(i).padStart(2, '0')}.png`) });
await b.close(); console.log('siap', KELUAR);
