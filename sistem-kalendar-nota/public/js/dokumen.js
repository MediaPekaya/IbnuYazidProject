/* Kertas nota: struktur, fon, sanitasi, susun atur halaman, PDF & cetak. Editor dan PDF guna kertas yang SAMA. */
import { REKA, cariReka, pegun } from './latar.js';
import { h, $$, muatImej } from './ui.js';
import { media } from './awan.js';
import { simpanFail } from './fail.js';
export const KW = 640, KH = 905, JURANG = 26, TEPI = 58, ATAS = 64, BAWAH = 74, PT = KW / 595.28;
export const FON = ['Mochiy Pop One', 'Cherry Bomb One', 'Potta One', 'RocknRoll One', 'Dela Gothic One', 'Yusei Magic', 'Hachi Maru Pop', 'Darumadrop One', 'Bangers', 'Chewy', 'Slackey', 'Sniglet', 'Fredoka', 'Baloo 2', 'Grandstander', 'Zen Maru Gothic', 'Kiwi Maru', 'Comic Neue', 'Mali', 'Itim', 'Gaegu', 'Patrick Hand'];
/* gandingan fon asal setiap reka bentuk: tajuk, sub, isi */
const G = { kosong: ['Mochiy Pop One', 'Zen Maru Gothic', 'Zen Maru Gothic'], cataair: ['Yusei Magic', 'Kiwi Maru', 'Kiwi Maru'], khat: ['RocknRoll One', 'Fredoka', 'Fredoka'], kufi: ['Dela Gothic One', 'Baloo 2', 'Baloo 2'], taman: ['Cherry Bomb One', 'Grandstander', 'Mali'], sakura: ['Hachi Maru Pop', 'Mochiy Pop One', 'Zen Maru Gothic'], padang: ['Darumadrop One', 'Fredoka', 'Fredoka'], lavender: ['Potta One', 'Kiwi Maru', 'Kiwi Maru'], luruh: ['Chewy', 'Itim', 'Itim'], pantai: ['Slackey', 'Sniglet', 'Baloo 2'], dasarlaut: ['Mochiy Pop One', 'Sniglet', 'Itim'], ombak: ['Bangers', 'RocknRoll One', 'Zen Maru Gothic'], boho: ['Yusei Magic', 'Mali', 'Mali'], retro: ['Dela Gothic One', 'Comic Neue', 'Comic Neue'], jurnal: ['Hachi Maru Pop', 'Gaegu', 'Patrick Hand'], pastel: ['Cherry Bomb One', 'Mochiy Pop One', 'Zen Maru Gothic'], belon: ['Potta One', 'Baloo 2', 'Baloo 2'], bandar: ['RocknRoll One', 'Fredoka', 'Fredoka'] };
export const perananAsal = (reka) => { const [t, s, i] = G[reka] || G.kosong, r = cariReka(reka); return { tajuk: { f: t, s: 34, w: r.aksen }, sub: { f: s, s: 20, w: r.aksen }, isi: { f: i, s: 15, w: r.tinta }, no: { f: '' } }; };
export const notaBaru = (reka) => ({ html: '<h1><br></h1><p><br></p>', reka, peranan: perananAsal(reka), gambar: [], dicipta: Date.now(), dikemas: Date.now() });

/* ---------- sanitasi ---------- */
const TAG = new Set(['P', 'DIV', 'H1', 'H2', 'UL', 'OL', 'LI', 'SPAN', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'BR', 'IMG', 'HR']), GAYA = ['font-size', 'color', 'background-color', 'text-align', 'line-height', 'font-weight', 'font-style', 'text-decoration-line', 'width', 'margin-left'];
const TUKAR = { H3: 'H2', H4: 'H2', H5: 'H2', H6: 'H2', BLOCKQUOTE: 'P', FONT: 'SPAN', MARK: 'SPAN', A: 'SPAN', TR: 'P', DEL: 'S', PRE: 'P', SECTION: 'DIV', ARTICLE: 'DIV' };
export function bersih(html, tampal = false) {
  const d = new DOMParser().parseFromString('<body>' + (html || ''), 'text/html'), out = document.createElement('div');
  const jalan = (dari, ke) => { for (const n of dari.childNodes) { if (n.nodeType === 3) { ke.append(tampal ? n.data.replace(/\s*\n\s*/g, ' ') : n.data); continue; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE|META|TITLE|HEAD|SVG|IFRAME|OBJECT|TEMPLATE|LINK)$/i.test(n.tagName)) continue; const t = TUKAR[n.tagName] || n.tagName; if (!TAG.has(t)) { jalan(n, ke); continue; } if (t === 'IMG' && !/^[\w-]{4,40}$/.test(n.dataset.m || '')) continue; const e = document.createElement(t); if (t === 'IMG') { e.dataset.m = n.dataset.m; e.alt = ''; } const f = n.dataset?.f; if (f && FON.includes(f)) { e.dataset.f = f; e.style.fontFamily = fonCss(f); } for (const g of GAYA) { if (tampal && !/weight|style|align|line$/.test(g)) continue; const v = n.style?.getPropertyValue(g); if (v && !/url|expression|var|calc/i.test(v) && v.length < 60) e.style.setProperty(g, v); } if (n.tagName === 'A') { e.style.textDecorationLine = 'underline'; } ke.append(e); jalan(n, e); if (t === 'SPAN' && !e.getAttribute('style') && !e.dataset.f) e.replaceWith(...e.childNodes); } };
  jalan(d.body, out); return out.innerHTML;
}
export const fonCss = (f) => `var(--no), "${f}", "Noto Naskh Arabic", sans-serif`;
export const teksNota = (n) => { const d = new DOMParser().parseFromString(n.html || '', 'text/html'); $$('p,h1,h2,li,div', d).forEach((e) => e.append('\n')); return d.body.textContent.replace(/\n{2,}/g, '\n').trim(); };
export const tajukNota = (n) => teksNota(n).split('\n')[0].trim().slice(0, 90) || 'Tanpa tajuk';

/* ---------- kertas ---------- */
export function gayaPeranan(el, p) { for (const k of ['tajuk', 'sub', 'isi']) { const o = p[k]; el.style.setProperty(`--f-${k}`, `"${o.f}"`); el.style.setProperty(`--s-${k}`, (o.s * PT).toFixed(2) + 'px'); el.style.setProperty(`--c-${k}`, o.w); } el.style.setProperty('--no', p.no?.f ? `"No ${p.no.f}"` : '"kn-tiada"'); }
export async function muatFon(n) { const f = new Set([n.peranan.tajuk.f, n.peranan.sub.f, n.peranan.isi.f]); for (const m of (n.html || '').matchAll(/data-f="([^"]+)"/g)) f.add(m[1]); const t = 'Aa'; const L = []; for (const x of f) for (const w of ['400', '700', 'italic 400']) L.push(document.fonts.load(`${w} 20px "${x}"`, t)); if (n.peranan.no?.f) L.push(document.fonts.load(`400 20px "No ${n.peranan.no.f}"`, '0123')); if (/[\u0600-\u06ff]/.test(n.html)) L.push(document.fonts.load('500 20px "Noto Naskh Arabic"', 'سلام')); await Promise.race([Promise.allSettled(L), new Promise((r) => setTimeout(r, 6000))]); }
export const sediaReka = (id) => (['khat', 'kufi'].includes(id) ? Promise.allSettled([document.fonts.load('700 40px "Noto Naskh Arabic"', 'سلام'), document.fonts.load('800 40px "Noto Kufi Arabic"', 'سلام'), document.fonts.load('500 40px "Noto Kufi Arabic"', 'سلام')]) : Promise.resolve());
const PITCH = KH + JURANG;
/* jalur antara halaman: teks melompat sendiri ke halaman berikut */
function jalur(el, n) { const p = ['0 0'], L = '100%'; for (let i = 0; i < n; i++) { const a = i * PITCH, y1 = a, y2 = a + ATAS, y3 = a + KH - BAWAH, y4 = a + PITCH; p.push(`0 ${y1}px`, `${L} ${y1}px`, `${L} ${y2}px`, `0 ${y2}px`, `0 ${y3}px`, `${L} ${y3}px`, `${L} ${y4}px`, `0 ${y4}px`); } p.push(`0 ${n * PITCH}px`); el.style.height = n * PITCH + 'px'; el.style.shapeOutside = `polygon(${p.join(',')})`; }
export function buatKertas(n, { edit = false } = {}) {
  const teks = h('div.teks', { lang: 'ms', spellcheck: false }); teks.innerHTML = bersih(n.html) || '<h1><br></h1>'; if (edit) { teks.contentEditable = 'true'; teks.setAttribute('role', 'textbox'); teks.setAttribute('aria-multiline', 'true'); teks.setAttribute('aria-label', 'Isi nota'); }
  const band = h('div.jalur', { 'aria-hidden': 'true' }), helai = h('div.helaian'), blk = h('div.lapis.belakang'), dpn = h('div.lapis.depan'), alir = h('div.alir', band, teks), el = h('div.kertas', helai, blk, alir, dpn);
  let hal = 0, reka = null, dpr = Math.min(2, (window.devicePixelRatio || 1) * 1.1);
  const o = { el, teks, blk, dpn, get hal() { return hal; }, n,
    async latar() { const id = n.reka; await sediaReka(id); if (id !== n.reka) return; reka = id; const src = pegun(id, Math.round(KW * dpr), Math.round(KH * dpr)); [...helai.children].forEach((c) => c.getContext('2d').drawImage(src, 0, 0, c.width, c.height)); },
    ukur() { const akhir = teks.lastElementChild || teks, k = el.getBoundingClientRect(), z = k.width / KW || 1; let bw = (akhir.getBoundingClientRect().bottom - k.top) / z; for (const g of n.gambar) bw = Math.max(bw, g.y + g.h - 40); const m = Math.min(60, Math.max(1, Math.ceil((bw + BAWAH - 4) / PITCH))); if (m !== hal) { hal = m; el.style.height = m * PITCH - JURANG + 'px'; jalur(band, m + 2); while (helai.children.length > m) helai.lastChild.remove(); while (helai.children.length < m) { const c = h('canvas'); c.width = Math.round(KW * dpr); c.height = Math.round(KH * dpr); c.style.top = helai.children.length * PITCH + 'px'; helai.append(c); if (reka === n.reka) c.getContext('2d').drawImage(pegun(reka, c.width, c.height), 0, 0); } teks.style.minHeight = Math.max(KH, el.offsetHeight) - 4 + 'px'; o.onhal?.(m); } },
    async gambar() { for (const i of $$('img[data-m]', teks)) if (!i.src) media(i.dataset.m).then((d) => { if (d) { i.src = d.d; i.onload = () => o.ukur(); } }); const ada = new Set(); for (const g of n.gambar) { ada.add(g.id); let e = el.querySelector(`.gbr[data-id="${g.id}"]`); if (!e) { e = h('div.gbr', { 'data-id': g.id }, h('img', { alt: 'Gambar nota', draggable: false })); media(g.m).then((d) => { if (d) e.firstChild.src = d.d; }); } const ibu = g.b ? blk : dpn; if (e.parentNode !== ibu) ibu.append(e); Object.assign(e.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px', transform: `rotate(${g.r || 0}deg)` }); } $$('.gbr', el).forEach((e) => { if (!ada.has(e.dataset.id)) e.remove(); }); },
    gaya() { gayaPeranan(el, n.peranan); } };
  o.gaya(); hal = 0; jalur(band, 4); o.gambar(); return o;
}

/* ---------- eksport: setiap halaman = imej resolusi tinggi, sama untuk PDF & cetak ---------- */
const skrip = (src) => new Promise((ok, x) => { if (document.querySelector(`script[src="${src}"]`)?.dataset.ok) return ok(); const s = h('script', { src }); s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = () => x(new Error('Gagal memuat ' + src)); document.head.append(s); });
export async function halamanImej(n, kemajuan) {
  await Promise.all([skrip('aset/lib/html2canvas-pro.min.js'), muatFon(n), sediaReka(n.reka)]);
  const pentas = h('div.pentas'), k = buatKertas(n); pentas.append(k.el); document.body.append(pentas);
  try {
    await Promise.all($$('img[data-m]', k.teks).map(async (i) => { const d = await media(i.dataset.m); if (d) { i.src = d.d; await i.decode().catch(() => {}); } })); await Promise.all($$('.gbr img', k.el).map(async (i, ix) => { const g = n.gambar.find((x) => x.id === i.parentNode.dataset.id), d = await media(g.m); if (d) { i.src = d.d; await i.decode().catch(() => {}); } }));
    k.ukur(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); k.ukur(); k.el.querySelector('.helaian').remove();
    const S = matchMedia('(pointer:coarse)').matches && k.hal > 6 ? 2.2 : 3, w = Math.round(KW * S), t = Math.round(KH * S), hasil = [];
    for (let i = 0; i < k.hal; i++) { kemajuan?.(i + 1, k.hal); const teks = await window.html2canvas(k.el, { x: 0, y: i * PITCH, width: KW, height: KH, scale: S, backgroundColor: null, logging: false, useCORS: true, windowWidth: 1200 }); const c = document.createElement('canvas'); c.width = w; c.height = t; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, t); g.drawImage(pegun(n.reka, w, t), 0, 0, w, t); g.drawImage(teks, 0, 0, w, t); hasil.push(c); }
    return hasil;
  } finally { pentas.remove(); }
}
export async function keBlobPdf(L, kemajuan) { await skrip('aset/lib/jspdf.umd.min.js'); const P = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); let a = 0; for (const n of L) for (const c of await halamanImej(n, kemajuan)) { if (a++) P.addPage(); P.addImage(c.toDataURL('image/jpeg', .94), 'JPEG', 0, 0, 210, 297, undefined, 'FAST'); c.width = 1; } P.setProperties({ title: tajukNota(L[0]), creator: 'Kalendar Nota' }); return P.output('blob'); }
export async function simpanPdf(L, kemajuan) { const b = await keBlobPdf(L, kemajuan); await simpanFail((L.length > 1 ? `${L.length} nota` : tajukNota(L[0]).slice(0, 60)) + '.pdf', b); return b; }
export async function cetak(L, kemajuan) {
  if (window.KNApp?.failCetak) { const b = await keBlobPdf(L, kemajuan), id = 'c' + Date.now(), u = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(b); }); window.KNApp.failMula(id, tajukNota(L[0]).slice(0, 60) + '.pdf', 'application/pdf'); for (let i = 0; i < u.length; i += 4e5) window.KNApp.failIsi(id, u.slice(i, i + 4e5)); window.KNApp.failCetak(id); return; }
  const imej = []; for (const n of L) for (const c of await halamanImej(n, kemajuan)) imej.push(c.toDataURL('image/jpeg', .94)); document.getElementById('cetak')?.remove(); const d = h('div#cetak', imej.map((s) => h('img', { src: s, alt: '' }))); document.body.append(d); await Promise.all($$('img', d).map((i) => i.decode().catch(() => {}))); const tj = document.title; document.title = tajukNota(L[0]); addEventListener('afterprint', () => { document.title = tj; setTimeout(() => d.remove(), 500); }, { once: true }); window.print();
}
export { REKA, cariReka, pegun };
