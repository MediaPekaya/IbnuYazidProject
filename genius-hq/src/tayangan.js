// TV tayangan kompleks: gambar sebenar setiap ruang, senarai laman web dan servis. Tiada data rekaan.
import { aset } from './aset.js';
import * as T from 'three';
import { LAMAN } from './datalaman.js';
const W = 1280, H = 720, SLAID = [
  ['utama', 'GENIUS DIGITAL HQ', 'Selamat datang ke kompleks kami'], ['tetamu', 'Ruang Tetamu', 'Tempat berbincang sebelum masuk ke pejabat'], ['pejabat', 'Pejabat Utama', 'Ruang kerja agent, studio media dan bilik mesyuarat'], ['web', 'Pejabat Laman Web', 'Seorang staf jaga satu laman web'], ['dewan', 'Dewan Utama', 'Untuk majlis, kursus dan program'], ['auditorium', 'Auditorium', 'Pentas, sistem PA dan tempat duduk bertingkat'], ['masjid', 'Masjid Genius Digital', 'Marmar putih, empat menara dan taman air'], ['istana', 'Istana Genius', 'Taman, tasik dan air pancut'], ['senarai', 'Laman web kami', ''] ];
export class Tayangan {
  constructor() { const c = this.cv = document.createElement('canvas'); c.width = W; c.height = H; this.tek = new T.CanvasTexture(c); this.tek.colorSpace = T.SRGBColorSpace; this.tek.anisotropy = 8; this.i = 0; this.t = 0; this.g = SLAID.map(([f]) => { if (f === 'senarai') return null; const i = new Image(); i.onload = () => { i.sedia = 1; if (SLAID[this.i][0] === f) this.lukis(1); }; i.src = aset('tayang/' + f + '.webp'); return i; }); this.lukis(1); }
  slaid(i, a) {
    const c = this.cv.getContext('2d'), [f, tajuk, anak] = SLAID[i], g = this.g[i]; c.globalAlpha = a; const q = c.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#0d2f7a'); q.addColorStop(1, '#0a1a48'); c.fillStyle = q; c.fillRect(0, 0, W, H); c.textBaseline = 'middle';
    if (f === 'senarai') { c.fillStyle = '#ffe7a8'; c.font = '800 58px Montserrat'; c.textAlign = 'left'; c.fillText(tajuk, 60, 74); LAMAN.forEach((l, k) => { const x = 60 + Math.floor(k / 7) * 400, y = 158 + (k % 7) * 76; c.fillStyle = l.warna; c.beginPath(); c.roundRect(x, y - 24, 12, 48, 6); c.fill(); c.fillStyle = '#ffffff'; c.font = '700 30px Montserrat'; c.fillText(l.laman, x + 28, y, 350); }); }
    else { if (g?.sedia) c.drawImage(g, 0, 0, W, H); const s = c.createLinearGradient(0, 470, 0, H); s.addColorStop(0, 'rgba(6,14,44,0)'); s.addColorStop(.55, 'rgba(6,14,44,.82)'); s.addColorStop(1, 'rgba(6,14,44,.95)'); c.fillStyle = s; c.fillRect(0, 470, W, 250); c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = '800 60px Montserrat'; c.fillText(tajuk, 56, 614, 1160); c.fillStyle = '#ffe7a8'; c.font = '600 32px Montserrat'; c.fillText(anak, 58, 670, 1160); c.fillStyle = '#e8b93f'; c.fillRect(0, 610 - 32, 14, 110); }
    c.globalAlpha = 1;
  }
  lukis(a = 1) { this.slaid(this.i, a); this.tek.needsUpdate = true; }
  maju(dt) { this.t += dt; if (this.t > 8) { this.t = 0; this.i = (this.i + 1) % SLAID.length; this.p = 0; } if (this.p !== undefined) { this.p += dt / .8; this.lukis(Math.min(1, this.p * .35 + .05)); if (this.p >= 1) { this.p = undefined; this.lukis(1); } } }
}
