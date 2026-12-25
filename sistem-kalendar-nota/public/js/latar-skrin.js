/* Latar skrin penuh. Sentiasa dilukis pada resolusi sebenar skrin (tidak pernah dikecilkan).
   Peranti laju: latar bergerak penuh. Peranti perlahan: bingkai dikurangkan; jika masih berat, satu gambar pegun yang tajam + zarah halus yang digerakkan terus oleh cip grafik. */
import { h, $ } from './ui.js';
import { pasangJeda } from './irama.js';
const el = $('#latar'), sentuh = matchMedia('(pointer:coarse)').matches, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, RINGAN = document.documentElement.classList.contains('ringan');
const FPS = sentuh ? [30, 20, 0] : [60, 30, 20, 0], HAD = sentuh ? 5.4e6 : 8.3e6, V = 1;
const ingat = (() => { try { const o = JSON.parse(localStorage.kn_laju); return o.v === V && Date.now() - o.t < 12096e5 ? o.n : 0; } catch { return 0; } })();
let tahap = RINGAN || tenang ? FPS.length - 1 : Math.min(ingat, FPS.length - 1);
let gen = 0, idKini = null, hidup = false, t = 3, papan = null, siap = false, sibuk = false, raf = 0, tunggu = 0, rehat = 0, akhir = 0, akhirRaf = 0, dihantar = 0, cw = 0, ch = 0;

/* ---------- pelukis: pekerja, atau laluan utama pada pelayar lama ---------- */
let kerja = null, setempat = null, pernah = false;
function mulaKerja() {
  try { if (typeof OffscreenCanvas === 'undefined' || !('ImageBitmapRenderingContext' in window)) throw 0; kerja = new Worker(new URL('./latar-kerja.js', import.meta.url), { type: 'module' }); kerja.onmessage = ({ data: d }) => { if (d.jenis === 'hidup') { pernah = true; return; } if (d.jenis === 'gagal') { if (d.gen === gen) lukisSetempat(); return; } terima(d); }; kerja.onerror = (e) => { e.preventDefault?.(); console.warn('latar', e.message); kerja?.terminate(); kerja = null; if (idKini) lukisSetempat(); }; } catch { kerja = null; }
}
async function lukisSetempat() { const g = gen, id = idKini, { w, h: tg } = ukuran(); const [{ Adegan }, { sediaReka }] = await Promise.all([import('./latar.js'), import('./dokumen.js')]); await sediaReka(id); if (g !== gen) return; const c = document.createElement('canvas'), a = new Adegan(c, id); a.saiz(w, tg); a.bingkai(t); setempat = a; terima({ jenis: 'siap', gen: g, c, belum: a.belum }); }
const ukuran = () => { cw = el.clientWidth || innerWidth; ch = el.clientHeight || innerHeight; const d = Math.min(window.devicePixelRatio || 1, Math.sqrt(HAD / (cw * ch))); return { w: Math.round(cw * d), h: Math.round(ch * d) }; };

function terima(d) {
  if (d.gen !== gen) { d.b?.close(); return; }
  if (d.jenis === 'b') { sibuk = false; papan.x.transferFromImageBitmap(d.b); pantauKerja(performance.now() - dihantar); return; }
  const c = d.c || h('canvas'), lama = papan; if (d.b) { c.width = d.b.width; c.height = d.b.height; } papan = { c, x: d.b ? c.getContext('bitmaprenderer', { alpha: false }) : null }; if (d.b) papan.x.transferFromImageBitmap(d.b);
  el.append(c); el.dataset.id = idKini; siap = true; sibuk = false; akhirRaf = 0; mulaPantau = performance.now() + 3000;
  const buang = () => { if (lama) { lama.c.remove(); lama.c.width = lama.c.height = 1; } }; if (c.animate && !tenang) { jeda(460); c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease' }).finished.then(buang, buang); } else buang();
  zarah(); jalan(); if (d.belum) setTimeout(() => { if (d.gen === gen) bina(); }, 9000);
}
function bina() { gen++; siap = false; sibuk = false; setempat = null; cancelAnimationFrame(raf); raf = 0; const { w, h: tg } = ukuran(); if (kerja) kerja.postMessage({ a: 'bina', gen, id: idKini, w, h: tg, t, pegun: !gerakKini() }); else lukisSetempat(); }

/* ---------- gelung ---------- */
const gerakKini = () => hidup && FPS[tahap] > 0 && !tenang;
let bilang = 0, lewat = 0, lamaKerja = 0, mulaPantau = 0;
function gelung(ms) {
  raf = 0; if (!gerakKini() || !siap || document.hidden) return; if (ms < rehat) return jalan(); raf = requestAnimationFrame(gelung);
  if (akhirRaf && ms > mulaPantau) { bilang++; if (ms - akhirRaf > 29) lewat++; if (bilang >= 150) { if (lewat > 38) turun(); bilang = lewat = 0; } } akhirRaf = ms;
  if (sibuk || ms - akhir < 1000 / FPS[tahap] - 4) return; t += Math.min(.06, (ms - akhir) / 1000); akhir = ms;
  if (setempat) { const a = performance.now(); setempat.bingkai(t); pantauKerja((performance.now() - a) * 2.5); } else { sibuk = true; dihantar = performance.now(); kerja.postMessage({ a: 'b', gen, t }); }
}
function jalan() { clearTimeout(tunggu); if (raf || !gerakKini() || !siap || document.hidden) return; const s = rehat - performance.now(); if (s > 0) { tunggu = setTimeout(jalan, s + 8); return; } akhirRaf = 0; akhir = performance.now() - 1000 / FPS[tahap]; raf = requestAnimationFrame(gelung); }
const pantauKerja = (ms) => { if (performance.now() < mulaPantau) return; lamaKerja = lamaKerja ? lamaKerja * .94 + ms * .06 : ms; if (lamaKerja > 1300 / FPS[tahap] && gerakKini()) turun(); };
function turun() { if (tahap >= FPS.length - 1) return; tahap++; lamaKerja = 0; bilang = lewat = 0; mulaPantau = performance.now() + 2500; localStorage.kn_laju = JSON.stringify({ v: V, n: tahap, t: Date.now() }); if (!FPS[tahap]) { cancelAnimationFrame(raf); raf = 0; zarah(); } }
export function jeda(ms) { const r = performance.now() + Math.min(ms, 1200); if (r <= rehat) return; rehat = r; if (raf) { cancelAnimationFrame(raf); raf = 0; } jalan(); }
pasangJeda(jeda);
if (sentuh) { const s = () => jeda(220); addEventListener('scroll', s, { capture: true, passive: true }); addEventListener('pointerdown', s, { capture: true, passive: true }); addEventListener('pointermove', s, { capture: true, passive: true }); }

/* ---------- zarah halus (peranti perlahan): transform CSS sahaja ---------- */
const R = { kelopak: 'M10 18C2 13 3 2 9 2l1 2 1-2c6 0 7 11-1 16Z', daun: 'M10 1c7 5 6 13 0 18C4 14 3 6 10 1Z', bulat: 'M10 3a7 7 0 1 0 .01 0Z', kilau: 'M10 0Q10 10 20 10 10 10 10 20 10 10 0 10 10 10 10 0Z' };
const Z = { sakura: ['kelopak', 'turun', '#ffc4da', '#f9a3c4', '#ffffff'], taman: ['kelopak', 'turun', '#ffb3cc', '#ffe08a', '#ffffff'], jurnal: ['kelopak', 'turun', '#ffc4da', '#ffe08a', '#bfe6ff'], padang: ['daun', 'turun', '#8fdc7a', '#c6ef8c', '#5cc06b'], luruh: ['daun', 'turun', '#ff9a3a', '#ffbe45', '#f4702f'], lavender: ['kelopak', 'turun', '#c4a8f7', '#ddcbff', '#a685ea'], pantai: ['bulat', 'naik', '#ffffff'], dasarlaut: ['bulat', 'naik', '#ffffff', '#d9f6ff'], minit: ['bulat', 'naik', '#ffffff', '#7fd6c6', '#ffe08a'], laporan: ['bulat', 'naik', '#ffffff', '#9dbdf5', '#ffc7ae'], korporat: ['bulat', 'naik', '#8fc0f2', '#ffffff'], rasmi: ['kilau', 'kilau', '#f2c65a'], khat: ['kilau', 'kilau', '#f2c65a', '#ffffff'], kufi: ['kilau', 'kilau', '#f2a65a', '#ffffff'], kosong: ['bulat', 'naik', '#ffffff'] };
function zarah() {
  el.querySelectorAll('.zrh').forEach((e) => e.remove()); if (tenang || !hidup || FPS[tahap]) return; const [r, m, ...W] = Z[idKini] || ['kilau', 'kilau', '#ffffff', '#fff3c4'];
  for (let i = 0; i < 14; i++) { const u = (i * .6180339) % 1, z = r === 'bulat' ? 8 + (i * 7 % 5) * 5 : r === 'kilau' ? 14 + (i * 5 % 4) * 6 : 14 + (i * 5 % 4) * 4, w = W[i % W.length]; el.append(h('i.zrh.' + m, { style: { left: u * 100 + '%', '--z': z + 'px', '--y': ((i * .4142136 + .1) % 1) * 92 + '%', '--m': (m === 'kilau' ? 3 + i % 4 : 16 + (i * 3) % 11) + 's', '--d': -(i * 2.3) + 's', '--a': r === 'bulat' ? .5 : .9, 'background-image': `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><path fill='${w}' d='${R[r]}'/></svg>`)}")` } })); }
}

/* ---------- luar ---------- */
export function tunjuk(id, gerak = true) { const tukar = hidup !== gerak; hidup = gerak; if (id !== idKini || !papan && !gen) { idKini = id; if (!kerja && !pernah) mulaKerja(); bina(); return; } if (tukar) { if (gerak && gerakKini()) bina(); else zarah(); } jalan(); }
let ts; const semakSaiz = () => { clearTimeout(ts); ts = setTimeout(() => { if (idKini && (Math.abs(el.clientWidth - cw) > 1 || Math.abs(el.clientHeight - ch) > 120)) bina(); }, 200); }; addEventListener('resize', semakSaiz);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { akhirRaf = 0; mulaPantau = Math.max(mulaPantau, performance.now() + 1500); jalan(); } });
export const status = () => ({ id: idKini, tahap, fps: FPS[tahap], pekerja: !!kerja, w: papan?.c.width, h: papan?.c.height, t });
