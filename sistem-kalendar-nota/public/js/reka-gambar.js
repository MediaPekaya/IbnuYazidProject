/* 11 reka bentuk 3D: Lelaki (kembara, sukan, teknikal) dan Kerja (formal). Gambar dirender sendiri dengan Blender (sumber: alat/render3d), disimpan dalam aset/reka/.
   <id>-l.webp melintang · <id>-p.webp menegak. Gerakan halus dilukis di atasnya. */
import { TAU, rgba, kanvas } from './adegan.js';
import { P, bulat } from './reka-seni.js';
/* naikkan VG setiap kali gambar ditukar: webp disimpan kekal oleh service worker */
const VG = 2, KERJA = typeof document === 'undefined', im = new Map();
export const GAMBAR = new Set(['gunung', 'lumba', 'pelan', 'bola', 'angkasa', 'geo', 'korporat', 'rasmi', 'minit', 'laporan', 'pejabat']);
const ambil = async (k) => { const u = new URL(`../aset/reka/${k}.webp?${VG}`, import.meta.url).href; if (KERJA) { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return createImageBitmap(await r.blob()); } const i = new Image(); i.src = u; await i.decode(); return i; };
const muat = (k) => { if (!im.has(k)) { const o = { sedia: false }; im.set(k, o); o.janji = ambil(k).then((i) => { o.i = i; o.sedia = true; }).catch(() => { im.delete(k); }); } return im.get(k).janji; };
/** buang gambar reka lain daripada memori */
export const lepasGambar = (id) => { for (const [k, o] of im) if (o.sedia && !k.startsWith(id + '-')) { o.i.close?.(); im.delete(k); } };
/** muat gambar satu reka (melintang dan/atau menegak) */
export const sediaGambar = (id, L = ['l', 'p']) => (GAMBAR.has(id) ? Promise.race([Promise.all(L.map((x) => muat(`${id}-${x}`))), new Promise((r) => setTimeout(r, 20000))]) : Promise.resolve());
const cari = (id, L) => { for (const x of L) { const o = im.get(`${id}-${x}`); if (o?.sedia) return [o.i, x === 'p' ? 'p' : 'l']; } return null; };
/* kilau empat bucu */
const kilau = (g, x, y, r, w) => { g.fillStyle = w; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
const denyut = (t, i, laju) => Math.max(0, Math.sin(t * laju + i * 2.39)) ** 6;
const asap = (g, x, y, k, t, n = 6, a0 = .5) => { for (let i = 0; i < n; i++) { const a = (t * .13 + i / n) % 1, X = x + Math.sin(t * .7 + i * 2 + a * 4) * 10 * k * (.3 + a) + a * 14 * k, Y = y - a * 105 * k, r = (5 + a * 17) * k, m = g.createRadialGradient(X, Y, 0, X, Y, r); m.addColorStop(0, `rgba(255,255,255,${a0 * Math.sin(a * Math.PI)})`); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(X - r, Y - r, r * 2, r * 2); } };
const kilat = (g, m, t, n, x0, x1, y0, y1, r, w = '#ffffff') => { for (let i = 0; i < n; i++) { const a = denyut(t, i, .9 + (i % 5) * .17); if (a < .04) continue; const u = x0 + ((i * .6180339) % 1) * (x1 - x0), v = y0 + ((i * .4142136 + .17) % 1) * (y1 - y0), [X, Y, k] = m(u, v); kilau(g, X, Y, r * k * (.5 + a), rgba(w, a * .95)); } };
const bokeh = (g, W, t, n, w) => { for (let i = 0; i < n; i++) { const X = ((i * .6180339 % 1) * W + Math.sin(t * .11 + i) * 60 + W) % W, Y = 1040 - ((t * (5 + i % 4 * 2) + i * 173) % 1100), r = 9 + (i * 7 % 5) * 6; bulat(g, X, Y, r, rgba(w[i % w.length], .1 + .07 * Math.sin(t * .6 + i))); } };
const sinar = (g, W, t, lama, a) => { const f = (t % lama) / 2.8; if (f > 1) return; const x = -500 + f * (W + 1000), m = g.createLinearGradient(x - 170, 0, x + 170, 90); m.addColorStop(0, 'rgba(255,255,255,0)'); m.addColorStop(.5, `rgba(255,255,255,${a})`); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.save(); g.transform(1, 0, -.35, 1, 180, 0); g.fillRect(x - 170, 0, 340, 1000); g.restore(); };
/* m(u,v) → kedudukan pada kanvas bagi titik (0-1) dalam gambar; o = 'l' atau 'p' */
const GERAK = {
  gunung: (g, t, m, o) => { const [x, y, k] = m(...TITIK.gunung[o]); asap(g, x, y, k * .8, t, 7, .55); const r = 26 * k * (1 + .12 * Math.sin(t * 9) + .08 * Math.sin(t * 13.7)), q = g.createRadialGradient(x, y + 10 * k, 0, x, y + 10 * k, r); q.addColorStop(0, 'rgba(255,214,120,.55)'); q.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2.4); kilat(g, m, t, 12, .1, .98, o === 'l' ? .715 : .70, o === 'l' ? .78 : .735, 7); },
  lumba: (g, t, m, o, W) => { kilat(g, m, t, 16, 0, 1, o === 'l' ? .1 : .33, o === 'l' ? .5 : .56, 12); sinar(g, W, t, 11, .16); },
  pelan: (g, t, m, o, W) => { sinar(g, W, t, 9, .22); kilat(g, m, t, 7, .45, .85, o === 'l' ? .4 : .5, o === 'l' ? .75 : .74, 13); },
  bola: (g, t, m, o, W) => { kilat(g, m, t, 20, 0, 1, o === 'l' ? .33 : .46, o === 'l' ? .6 : .64, 12); sinar(g, W, t, 14, .12); },
  angkasa: (g, t, m, o) => { kilat(g, m, t, 24, 0, 1, .02, o === 'l' ? .62 : .5, 10); const f = (t % 9) / 1.3; if (f < 1) { const [x, y, k] = m(.05 + f * .5, .05 + f * .16), q = g.createLinearGradient(x, y, x - 120 * k, y - 38 * k); q.addColorStop(0, `rgba(255,255,255,${.95 * Math.sin(f * Math.PI)})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 3.4 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 120 * k, y - 38 * k); g.stroke(); } },
  geo: (g, t, m, o, W) => { sinar(g, W, t, 8, .3); },
  korporat: (g, t, m, o, W) => { sinar(g, W, t, 10, .3); bokeh(g, W, t, 9, ['#8fc0f2', '#ffffff', '#5a9be4']); },
  rasmi: (g, t, m, o, W) => { sinar(g, W, t, 12, .22); kilat(g, m, t, 16, .02, .98, .08, .95, 9, '#f2c65a'); },
  minit: (g, t, m, o, W) => { bokeh(g, W, t, 14, ['#ffffff', '#7fd6c6', '#ffe08a']); },
  laporan: (g, t, m, o, W) => { bokeh(g, W, t, 9, ['#ffffff', '#9dbdf5', '#ffc7ae']); kilat(g, m, t, 5, .6, .9, .15, .4, 14); },
  pejabat: (g, t, m, o, W) => { const [x, y, k] = m(...TITIK.pejabat[o]); asap(g, x, y, k * 1.05, t, 7, .6); sinar(g, W, t, 15, .12); },
};
const TITIK = { gunung: { l: [.455, .865], p: [.61, .765] }, pejabat: { l: [.855, .70], p: [.9, .74] } };
/* kertas: jalur gambar di kaki halaman, luntur ke atas. fy = bahagian gambar yang diambil (0 atas, 1 bawah) */
const KAKI = { laporan: .5, minit: .62, angkasa: .9 };
for (const id of GAMBAR) P['r_' + id] = function (B) {
  const { W, s, K, tegak } = B, w = cari(id, W < 850 && !K ? ['p', 'l'] : ['l', 'p']); this.lut = 0; this.belum = !w; s.fillStyle = '#ffffff'; s.fillRect(0, 0, W, 1000); if (!w) return;
  const [i, o] = w, iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height; s.imageSmoothingQuality = 'high';
  if (K) {
    const H = 300, sh = Math.min(ih, iw * H / W), sy = (ih - sh) * (KAKI[id] ?? 1), c = kanvas(W * this.px, H * this.px), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, sy, iw, sh, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, c.height); [[0, 0], [.1, .08], [.22, .42], [.34, .86], [.44, 1], [1, 1]].forEach(([p, a]) => q.addColorStop(p, `rgba(0,0,0,${a})`)); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); s.drawImage(c, 0, 1000 - H, W, H);
    const [a, b] = JALUR[id]; s.fillStyle = a; s.fillRect(0, 0, W, 9); s.fillStyle = b; s.fillRect(0, 9, W, 3); return;
  }
  const z = Math.max(W / iw, 1000 / ih), dw = iw * z, dh = ih * z, dx = (W - dw) / 2, dy = (1000 - dh) * .72; s.drawImage(i, dx, dy, dw, dh);
  const k = Math.min(1.25, dw / (o === 'l' ? 1600 : 562)), m = (u, v) => [dx + u * dw, dy + v * dh, k];
  this.hidup = (g, t) => GERAK[id](g, t, m, o, W, tegak);
};
/* jalur warna di kepala kertas */
const JALUR = { gunung: ['#e8792b', '#6fae3d'], lumba: ['#e2392b', '#1c2433'], pelan: ['#2f74bd', '#f27a2a'], bola: ['#2f9a3f', '#1f2a3d'], angkasa: ['#5b8fe8', '#f0502f'], geo: ['#2a62ab', '#f5803a'], korporat: ['#1f5fb4', '#8fc0f2'], rasmi: ['#25497f', '#e8b84c'], minit: ['#1f9488', '#f59a3c'], laporan: ['#3f7fe0', '#ff7f56'], pejabat: ['#2f6fd0', '#f28a3c'] };
