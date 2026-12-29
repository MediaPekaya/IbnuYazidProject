/* Kanvas basah: tulisan yang sedang ditulis.
   Setiap kali sesebuah kanvas berubah, cip grafik menyalin SELURUH kanvas itu. Kanvas sebesar skrin yang berubah 120 kali sesaat ialah punca pen tersekat.
   Di sini skrin dibahagi kepada petak, jadi hanya petak di bawah mata pen yang berubah; hujung garisan yang belum muktamad berada pada satu kanvas kecil yang mengikut pen. */
import { h } from './ui.js';
const PETAK = 256, LEGA = 64;
export class Basah {
  constructor(KW, KH) {
    this.KW = KW; this.KH = KH; this.el = h('div.basah'); this.P = []; this.kol = this.brs = 0; this.d = 1; this.w = this.t = 0; this.m = null; this.no = 0; this.k = null; this.ex = this.ey = 0;
    this.c = h('canvas.ekor'); this.c.width = this.c.height = 0; this.g = this.c.getContext('2d');
    /* konteks tiruan untuk berus bertekstur: setiap kesan dihantar kepada petak yang disentuhnya sahaja */
    const b = this; this.T = { globalAlpha: 1, drawImage(c, x, y, w, t) { const { a, e, f } = b.m, s = b.s, x0 = Math.max(0, Math.floor((x * a + e) / s)), x1 = Math.min(b.kol - 1, Math.floor(((x + w) * a + e) / s)), y1 = Math.min(b.brs - 1, Math.floor(((y + t) * a + f) / s)); for (let j = Math.max(0, Math.floor((y * a + f) / s)); j <= y1; j++) for (let i = x0; i <= x1; i++) { const g = b.siap(b.P[j * b.kol + i]); g.globalAlpha = this.globalAlpha; g.drawImage(c, x, y, w, t); } } };
  }
  /** w × t = saiz kawasan menulis (px CSS), d = ketajaman skrin */
  saiz(w, t, d) {
    if (this.w === w && this.t === t && this.d === d) return; this.buang(); this.w = w; this.t = t; this.d = d; const s = (this.s = Math.round(PETAK * d / 16) * 16), W = Math.round(w * d), T = Math.round(t * d); this.kol = Math.ceil(W / s); this.brs = Math.ceil(T / s);
    for (let j = 0; j < this.brs; j++) for (let i = 0; i < this.kol; i++) { const c = h('canvas'), x = i * s, y = j * s; c.width = Math.min(s, W - x); c.height = Math.min(s, T - y); Object.assign(c.style, { left: x / d + 'px', top: y / d + 'px', width: c.width / d + 'px', height: c.height / d + 'px', visibility: 'hidden' }); const g = c.getContext('2d'); g.clearRect(0, 0, 1, 1); this.P.push({ c, g, x, y, no: 0, ada: false }); }
    this.saizEkor(PETAK * .75 * d); this.el.replaceChildren(...this.P.map((p) => p.c), this.c);
  }
  saizEkor(n) { n = Math.ceil(n / 32) * 32; this.c.width = this.c.height = this.n = n; this.c.style.width = this.c.style.height = n / this.d + 'px'; this.k = null; this.ex = NaN; }
  buang() { for (const p of this.P) { p.c.width = p.c.height = 0; } this.P = []; this.w = 0; this.c.width = this.c.height = 0; this.k = null; this.el.replaceChildren(); }

  /** mula satu jalur. m = { a, e, f }: unit halaman → piksel kawasan menulis; w = warna; r = jejari terbesar (unit halaman) */
  mula(m, w, r) { this.tamat(); this.m = m; this.warna = w; this.no++; const n = Math.max(PETAK * .75 * this.d, (r * 2 * m.a + LEGA * this.d * 1.6) * 1.15); if (n > this.n * 1.05 || n < this.n * .6) this.saizEkor(n); }
  siap(p) {
    if (p.no === this.no) return p.g; const { a, e, f } = this.m, g = p.g; g.save(); g.setTransform(a, 0, 0, a, e - p.x, f - p.y); g.fillStyle = this.warna; p.no = this.no; p.buka = true;
    if (this.luar(p.x, p.y, p.x + p.c.width, p.y + p.c.height)) { g.beginPath(); g.rect(0, 0, this.KW, this.KH); g.clip(); } if (!p.ada) { p.ada = true; p.c.style.visibility = 'visible'; } return g;
  }
  luar(x0, y0, x1, y1) { const { a, e, f } = this.m; return x0 < e || y0 < f || x1 > this.KW * a + e || y1 > this.KH * a + f; }
  /** isi bentuk muktamad pada petak yang bertindih dengan kotak k (unit halaman) */
  isi(P, k) { const { a, e, f } = this.m, s = this.s, x0 = Math.max(0, Math.floor((k[0] * a + e) / s)), x1 = Math.min(this.kol - 1, Math.floor((k[2] * a + e) / s)), y1 = Math.min(this.brs - 1, Math.floor((k[3] * a + f) / s)); for (let j = Math.max(0, Math.floor((k[1] * a + f) / s)); j <= y1; j++) for (let i = x0; i <= x1; i++) this.siap(this.P[j * this.kol + i]).fill(P); }
  /** hujung sementara dalam kotak k; kanvas kecil hanya dialihkan apabila pen hampir keluar daripadanya */
  ekor(k, lukis) {
    const { a, e, f } = this.m, x0 = Math.floor(k[0] * a + e) - 1, y0 = Math.floor(k[1] * a + f) - 1, x1 = Math.ceil(k[2] * a + e) + 1, y1 = Math.ceil(k[3] * a + f) + 1, b = Math.max(x1 - x0, y1 - y0), g = this.g; if (b > this.n) this.saizEkor(b * 1.35 + LEGA * this.d); else if (this.k) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(...this.k); }
    if (!(x0 >= this.ex && y0 >= this.ey && x1 <= this.ex + this.n && y1 <= this.ey + this.n)) { this.ex = Math.round((x0 + x1 - this.n) / 2); this.ey = Math.round((y0 + y1 - this.n) / 2); this.c.style.transform = `translate(${this.ex / this.d}px,${this.ey / this.d}px)`; }
    const l = this.luar(x0, y0, x1, y1); if (l) g.save(); g.setTransform(a, 0, 0, a, e - this.ex, f - this.ey); g.fillStyle = this.warna; if (l) { g.beginPath(); g.rect(0, 0, this.KW, this.KH); g.clip(); } g.globalAlpha = 1; lukis(g); if (l) g.restore(); this.k = [x0 - this.ex, y0 - this.ey, x1 - x0, y1 - y0];
  }
  tiadaEkor() { if (!this.k) return; this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(...this.k); this.k = null; }
  /** jalur selesai: petak bersedia untuk jalur berikutnya, tulisannya kekal kelihatan */
  tamat() { this.tiadaEkor(); for (const p of this.P) if (p.buka) { p.g.restore(); p.buka = false; } this.no++; }
  kosong() { this.tamat(); for (const p of this.P) if (p.ada) { p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, p.c.width, p.c.height); p.ada = false; p.c.style.visibility = 'hidden'; } }
}

/* ================= ramalan mata pen =================
   Skrin sentiasa lewat satu dua bingkai daripada pen. Lengkung kecil dipadankan pada sampel terakhir (≈28 ms) dan disambung ke hadapan, jadi dakwat kelihatan melekat pada mata pen.
   Ia dilukis pada hujung sementara sahaja dan diganti dengan titik sebenar pada bingkai berikutnya. V = [[masa, x, y], …] */
export function ramalPen(V, ufuk) {
  const b = V.at(-1); let W = 28, L = V.filter((q) => b[0] - q[0] <= W); if (L.length < 4) { W = 45; L = V.filter((q) => b[0] - q[0] <= W); } if (L.length < 3 || b[0] - L[0][0] < 6) return null;
  let a = 0, c = 0, d = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (const q of L) { const t = (q[0] - b[0]) / 10, u = t * t, k = 1 + t * 10 / W * .6, X = q[1] - b[1], Y = q[2] - b[2]; a += k * u; c += k * u * t; d += k * u * u; x1 += k * t * X; x2 += k * u * X; y1 += k * t * Y; y2 += k * u * Y; }
  const D = a * d - c * c; if (Math.abs(D) < 1e-6) return null; const vx = (x1 * d - x2 * c) / D, vy = (y1 * d - y2 * c) / D, H = ufuk / 10, re = L.length < 4 ? 0 : .6; let ax = (a * x2 - c * x1) / D, ay = (a * y2 - c * y1) / D;
  let dx = vx * H + re * ax * H * H, dy = vy * H + re * ay * H * H; const l = Math.hypot(dx, dy), had = Math.min(30, Math.hypot(vx, vy) * H * 1.1); if (l < .4) return null; if (l > had) { dx *= had / l; dy *= had / l; }
  return [b[1] + dx * .5, b[2] + dy * .5, b[1] + dx, b[2] + dy];
}
