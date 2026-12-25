import { _t } from './bahasa.js';
/* Enjin latar 2D (canvas) — 18 reka bentuk pelbagai gaya, semua warna cerah dan beranimasi.
   Satu enjin untuk latar kalendar, kertas nota, lakaran kecil DAN PDF/cetak, supaya hasil sentiasa sama.
   Sistem unit: tinggi kanvas = 1000 unit, lebar = nisbah skrin × 1000. */
export const REKA = [
  { id: 'kosong', nama: _t('Kosong Lembut'), kat: 'Kosong', aksen: '#d9578c', tinta: '#4a3550' },
  { id: 'cataair', nama: _t('Cat Air'), kat: 'Kosong', aksen: '#2b8fb8', tinta: '#2c4358' },
  { id: 'khat', nama: _t('Khat Naskh'), kat: 'Kaligrafi', aksen: '#0b8580', tinta: '#174a48' },
  { id: 'kufi', nama: _t('Kufi Geometri'), kat: 'Kaligrafi', aksen: '#c2542d', tinta: '#4b2f33' },
  { id: 'taman', nama: _t('Taman Bunga'), kat: 'Taman', aksen: '#d63f7c', tinta: '#3e3a2c' },
  { id: 'sakura', nama: _t('Bukit Sakura'), kat: 'Taman', aksen: '#d9487f', tinta: '#5b2440' },
  { id: 'padang', nama: _t('Padang Angin'), kat: 'Taman', aksen: '#1f8a4c', tinta: '#1d4a33' },
  { id: 'lavender', nama: _t('Jakaranda Ungu'), kat: 'Taman', aksen: '#7a4fd0', tinta: '#3d2a6b' },
  { id: 'luruh', nama: _t('Mapel Emas'), kat: 'Taman', aksen: '#c65d0a', tinta: '#5e2c10' },
  { id: 'pantai', nama: _t('Pantai Kelapa'), kat: 'Laut', aksen: '#0a7f96', tinta: '#0f4557' },
  { id: 'dasarlaut', nama: _t('Dasar Laut'), kat: 'Laut', aksen: '#0c78b0', tinta: '#0f3f5c' },
  { id: 'ombak', nama: _t('Ombak Seni'), kat: 'Seni', aksen: '#d0503f', tinta: '#23405f' },
  { id: 'boho', nama: _t('Boho Art'), kat: 'Seni', aksen: '#bf5b36', tinta: '#5a3a2c' },
  { id: 'retro', nama: _t('Retro Ceria'), kat: 'Seni', aksen: '#d8427a', tinta: '#2f3357' },
  { id: 'jurnal', nama: _t('Jurnal Comel'), kat: 'Comel', aksen: '#d9578c', tinta: '#3d3a4f' },
  { id: 'pastel', nama: _t('Langit Pastel'), kat: 'Comel', aksen: '#8456cf', tinta: '#4a3a70' },
  { id: 'belon', nama: _t('Belon Udara'), kat: 'Comel', aksen: '#d1553f', tinta: '#3d3a5c' },
  { id: 'bandar', nama: _t('Bandar Pastel'), kat: 'Seni', aksen: '#2f74c9', tinta: '#2e3b63' },
  { id: 'gunung', nama: _t('Gunung & Khemah'), kat: 'Lelaki', aksen: '#d8621b', tinta: '#22405c' },
  { id: 'lumba', nama: _t('Litar Lumba'), kat: 'Lelaki', aksen: '#d5412a', tinta: '#263b5c' },
  { id: 'pelan', nama: _t('Pelan Jurutera'), kat: 'Lelaki', aksen: '#2a6db8', tinta: '#22405f' },
  { id: 'bola', nama: _t('Padang Bola'), kat: 'Lelaki', aksen: '#18803f', tinta: '#1f4030' },
  { id: 'angkasa', nama: _t('Roket Angkasa'), kat: 'Lelaki', aksen: '#d5412a', tinta: '#2b3a66' },
  { id: 'geo', nama: _t('Geometri Sport'), kat: 'Lelaki', aksen: '#2a66ad', tinta: '#24364f' },
  { id: 'korporat', nama: _t('Korporat Biru'), kat: 'Kerja', aksen: '#255fa8', tinta: '#263448' },
  { id: 'rasmi', nama: _t('Rasmi Klasik'), kat: 'Kerja', aksen: '#365d8d', tinta: '#2f3440' },
  { id: 'minit', nama: _t('Minit Mesyuarat'), kat: 'Kerja', aksen: '#1c7f77', tinta: '#26393f' },
  { id: 'laporan', nama: _t('Laporan & Carta'), kat: 'Kerja', aksen: '#3c62ab', tinta: '#2a3550' },
  { id: 'pejabat', nama: _t('Meja Pejabat'), kat: 'Kerja', aksen: '#2c6aa8', tinta: '#2c3a4c' },
];
export const cariReka = (id) => REKA.find((r) => r.id === id) || REKA[0];

export const TAU = Math.PI * 2;
export const rawak = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const adun = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/* ---------- daun / bunga ---------- */
export function daun(g, jenis, x, y, r, a, warna, tua) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = warna; g.beginPath();
  if (jenis === 'bunga') {
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * TAU, c = Math.cos(t), s = Math.sin(t);
      g.moveTo(0, 0);
      g.bezierCurveTo(c * r * .5 - s * r * .55, s * r * .5 + c * r * .55, c * r * 1.05 - s * r * .42, s * r * 1.05 + c * r * .42, c * r * .92, s * r * .92);
      g.bezierCurveTo(c * r * 1.05 + s * r * .42, s * r * 1.05 - c * r * .42, c * r * .5 + s * r * .55, s * r * .5 - c * r * .55, 0, 0);
    }
    g.fill(); g.fillStyle = tua; g.beginPath(); g.arc(0, 0, r * .2, 0, TAU);
  } else if (jenis === 'mapel') {
    const p = [0, -1, .2, -.5, .55, -.72, .46, -.3, .95, -.22, .6, .08, .72, .42, .24, .34, 0, .62, -.24, .34, -.72, .42, -.6, .08, -.95, -.22, -.46, -.3, -.55, -.72, -.2, -.5];
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * r * 1.1, p[i + 1] * r * 1.1);
  } else if (jenis === 'loceng') {
    g.moveTo(0, -r); g.bezierCurveTo(r * .9, -r * .8, r * .7, r * .3, r * .85, r * .8); g.quadraticCurveTo(0, r * .5, -r * .85, r * .8); g.bezierCurveTo(-r * .7, r * .3, -r * .9, -r * .8, 0, -r);
  } else {
    g.moveTo(0, -r * 1.25); g.bezierCurveTo(r * .85, -r * .5, r * .7, r * .6, 0, r * 1.15); g.bezierCurveTo(-r * .7, r * .6, -r * .85, -r * .5, 0, -r * 1.25);
  }
  g.fill(); g.restore();
}
/* satu gugus daun (sprite) untuk satu ton warna */
function gugus(jenis, ton, r, px, rnd) {
  const c = kanvas(r * 2.5 * px, r * 2.5 * px), g = c.getContext('2d');
  g.scale(px, px); g.translate(r * 1.25, r * 1.25);
  const n = jenis === 'bunga' ? 26 : 30, sz = jenis === 'bunga' ? r * .23 : jenis === 'mapel' ? r * .27 : r * .24;
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * .92, k = rnd();
    const w = k < .33 ? adun(ton, '#ffffff', .1 * rnd()) : k < .66 ? ton : adun(ton, jenis === 'daun' ? '#1f6b3a' : '#a03a5a', .13 * rnd());
    daun(g, jenis, Math.cos(a) * d, Math.sin(a) * d, sz * (.75 + rnd() * .5), rnd() * TAU, w, adun(ton, '#b02a55', .4));
  }
  return c;
}

/* ---------- dahan & batang ---------- */
function dahan(g, x0, y0, x1, y1, w0, w1, bend, warna) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2, L = [], R = [], n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
    const dx = 2 * u * (mx - x0) + 2 * t * (x1 - mx), dy = 2 * u * (my - y0) + 2 * t * (y1 - my), l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * Math.pow(t, .75)) / 2;
    L.push([x + (dy / l) * w, y - (dx / l) * w]); R.push([x - (dy / l) * w, y + (dx / l) * w]);
  }
  const lorek = (a, b, k1, k2, w) => { g.fillStyle = w; g.beginPath(); a.forEach((p, i) => { const q = b[i]; g.lineTo(p[0] + (q[0] - p[0]) * k1, p[1] + (q[1] - p[1]) * k1); }); for (let i = n; i >= 0; i--) { const p = a[i], q = b[i]; g.lineTo(p[0] + (q[0] - p[0]) * k2, p[1] + (q[1] - p[1]) * k2); } g.closePath(); g.fill(); };
  const kiri = L[0][0] < R[0][0] ? [L, R] : [R, L];
  lorek(kiri[0], kiri[1], 0, 1, warna[1]); lorek(kiri[0], kiri[1], .58, 1, warna[0]); lorek(kiri[0], kiri[1], .06, .26, warna[2]);
}

const POKOK = {
  sakura: { jenis: 'bunga', ton: ['#e889b0', '#f3a0c1', '#fbbdd5', '#ffd6e6', '#fff0f6'], kulit: ['#6d4350', '#8c5a62', '#b98585'], r: .066 },
  padang: { jenis: 'daun', ton: ['#2c8f5a', '#3fae62', '#63c76b', '#93dd78', '#c9f091'], kulit: ['#6b4a35', '#8d6546', '#b98f66'], r: .066 },
  luruh: { jenis: 'mapel', ton: ['#d9502c', '#ee6f2d', '#f98f34', '#ffb23f', '#ffd766'], kulit: ['#5f3b2c', '#80523a', '#ad7a55'], r: .066 },
  lavender: { jenis: 'loceng', ton: ['#8363d2', '#9c7be3', '#b697f0', '#cfb8fa', '#eadfff'], kulit: ['#5d4662', '#7b5f7c', '#a78ca6'], r: .066 },
};
const GUMPAL = [ /* x, y, jejari (unit = tinggi pokok) — belakang → depan */
  [.02, -.86, .15], [-.17, -.8, .14], [.2, -.79, .145], [-.33, -.69, .13], [.37, -.68, .135], [.03, -.71, .18], [-.45, -.55, .105], [.49, -.54, .11],
  [-.2, -.62, .15], [.24, -.6, .155], [-.33, -.5, .115], [.36, -.47, .12], [.02, -.54, .15], [-.14, -.44, .1], [.17, -.43, .105],
];
class Pokok {
  constructor(o, px) {
    Object.assign(this, o); const P = POKOK[o.rupa], rnd = rawak(o.benih || 7), S = this.s; this.P = P;
    const R = P.r * S, spr = P.ton.map((t) => [0, 1, 2].map(() => gugus(P.jenis, t, R, px, rnd)));
    this.R = R * 1.25; this.k = [];
    const f = o.balik ? -1 : 1;
    GUMPAL.forEach(([bx, by, br], bi) => {
      bx *= f; const jx = (rnd() - .5) * .03, n = Math.round(34 * (br / .14) ** 1.6), L = [];
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU, d = Math.sqrt(rnd()), ox = Math.cos(a) * d, oy = Math.sin(a) * d * .84;
        const cahaya = (-ox * .5 - oy * .95) * .92 + (-by - .62) * .55 - bx * .25 + (rnd() - .5) * .3;
        const t = Math.max(0, Math.min(4, Math.round(1.7 + cahaya * 2.1)));
        L.push({ x: (bx + jx + ox * br) * S, y: (by + oy * br) * S, t, img: spr[t][(rnd() * 3) | 0], f: rnd() * TAU, z: .85 + rnd() * .35, a: rnd() * TAU });
      }
      L.sort((p, q) => p.t - q.t);
      if (bi < 5) this.k.push(...L); else (this.d ||= []).push(...L);
    });
    /* batang dibakar pada sprite */
    const W = S * 1.1, H = S * .85; this.bt = kanvas(W * px, H * px); this.bw = W; this.bh = H;
    const g = this.bt.getContext('2d'); g.scale(px, px); g.translate(W / 2, H - S * .04);
    const K = P.kulit, u = S;
    const D = (a, b, c, d, e, h, i) => dahan(g, a * u * f, b * u, c * u * f, d * u, e * u, h * u, i * u * f, K);
    D(.0, -.3, -.36, -.6, .055, .014, -.02); D(.02, -.3, .4, -.6, .055, .014, .03); D(0, -.36, -.17, -.76, .05, .012, -.05); D(.02, -.36, .2, -.76, .05, .012, .05);
    D(-.2, -.45, -.44, -.52, .026, .008, 0); D(.24, -.46, .48, -.51, .026, .008, 0);
    /* akar */
    g.fillStyle = K[0]; g.beginPath(); g.moveTo(-.115 * u, .012 * u); g.quadraticCurveTo(-.05 * u, -.01 * u, (f > 0 ? -.026 : -.046) * u, -.17 * u); g.lineTo((f > 0 ? .046 : .026) * u, -.17 * u); g.quadraticCurveTo(.06 * u, -.01 * u, .13 * u, .014 * u); g.quadraticCurveTo(.05 * u, 0, .02 * u, .02 * u); g.quadraticCurveTo(-.03 * u, 0, -.115 * u, .012 * u); g.fill();
    D(0, .005, .01, -.4, .115, .062, .03);
    g.strokeStyle = rgba(K[0], .55); g.lineWidth = u * .004; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = -.04 - rnd() * .28, x = (rnd() - .5) * .06; g.beginPath(); g.moveTo(x * u, y * u); g.quadraticCurveTo((x + .008) * u, (y - .02) * u, (x + .002) * u, (y - .05) * u); g.stroke(); }
  }
  gugusan(g, L, t, w) {
    const S = this.s, R = this.R;
    for (const c of L) {
      const h = -c.y / S, a = S * .0085 * h;
      const dx = w * a * 2.1 + Math.sin(t * 1.9 + c.f + c.x * .01) * a * .62, dy = Math.cos(t * 1.5 + c.f) * a * .4;
      const s = c.z, rot = c.a + (w * .05 + Math.sin(t * 2.1 + c.f) * .05), co = Math.cos(rot) * s, si = Math.sin(rot) * s;
      g.transform(co, si, -si, co, c.x + dx, c.y + dy); g.drawImage(c.img, -R, -R, R * 2, R * 2);
      const det = s * s; g.transform(co / det, -si / det, si / det, co / det, -((c.x + dx) * co + (c.y + dy) * si) / det, ((c.x + dx) * si - (c.y + dy) * co) / det);
    }
  }
  lukis(g, t, angin) {
    const w = angin(this.x, t); g.save(); g.translate(this.x, this.y);
    this.gugusan(g, this.k, t, w);
    g.drawImage(this.bt, -this.bw / 2, -this.bh + this.s * .04, this.bw, this.bh);
    this.gugusan(g, this.d, t, w); g.restore();
  }
}

/* ---------- pokok kelapa ---------- */
class Kelapa {
  constructor(o, px) {
    Object.assign(this, o); const S = o.s, rnd = rawak(o.benih || 3), f = o.balik ? -1 : 1; this.puncak = [f * S * .2, -S * .8];
    const sud = [-168, -146, -124, -98, -74, -52, -30, -10, 10, 28, 156, 178]; this.pel = [];
    sud.forEach((d, i) => {
      const a = (d * Math.PI) / 180, L = S * (.46 + rnd() * .08), c = kanvas(S * 1.2 * px, S * 1.2 * px), g = c.getContext('2d');
      g.scale(px, px); g.translate(S * .6, S * .6);
      const x1 = Math.cos(a) * L, y1 = Math.sin(a) * L * .84 + L * .36 * Math.abs(Math.cos(a)), cx = Math.cos(a) * L * .55, cy = Math.sin(a) * L * .7 - L * .13 * Math.abs(Math.cos(a));
      const P = (t) => { const u = 1 - t; return [2 * u * t * cx + t * t * x1, 2 * u * t * cy + t * t * y1]; };
      const belakang = i % 3 === 1, W = belakang ? ['#1f8f63', '#2fa66a', '#4dbb74'] : ['#2fa866', '#57c46a', '#9be07a'];
      for (const sisi of [1, -1]) for (let k = 1; k <= 26; k++) {
        const t = k / 27, p = P(t), q = P(Math.min(1, t + .02)), th = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const len = S * .15 * Math.sin(Math.PI * (.12 + t * .84)) + S * .02, b = th + sisi * (1.02 - t * .5), ex = p[0] + Math.cos(b) * len, ey = p[1] + Math.sin(b) * len + len * .3;
        const nx = -Math.sin(b) * S * .0085, ny = Math.cos(b) * S * .0085, mx = (p[0] + ex) / 2, my = (p[1] + ey) / 2 - len * .07;
        const atas = (Math.sin(b) < 0); g.fillStyle = atas ? (k % 3 ? W[1] : W[2]) : (k % 4 ? W[0] : W[1]);
        g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(mx + nx, my + ny, ex, ey); g.quadraticCurveTo(mx - nx, my - ny, p[0], p[1]); g.fill();
      }
      g.strokeStyle = belakang ? '#5fbf7a' : '#c8ec8e'; g.lineWidth = S * .008; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      this.pel.push({ c, f: rnd() * TAU, k: belakang ? .8 : 1.1, z: belakang ? 0 : 1 });
    });
    this.pel.sort((a, b) => a.z - b.z);
    const W = S * .8, H = S * .9; this.bt = kanvas(W * px, H * px); this.bw = W; this.bh = H; const g = this.bt.getContext('2d'); g.scale(px, px); g.translate(W / 2, H - S * .03);
    dahan(g, 0, 0, f * S * .2, -S * .8, S * .062, S * .034, -f * S * .12, ['#9a6f4c', '#c4966a', '#e8c79a']);
    g.strokeStyle = 'rgba(120,80,50,.55)'; g.lineWidth = S * .005;
    for (let i = 1; i < 22; i++) { const t = i / 22, u = 1 - t, mx = f * S * .1 - f * S * .12, x = 2 * u * t * mx + t * t * f * S * .2, y = 2 * u * t * (-S * .4) + t * t * -S * .8, w = S * (.031 - t * .014); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + S * .012, x + w, y - S * .003); g.stroke(); }
  }
  lukis(g, t, angin) {
    const w = angin(this.x, t), S = this.s, [px, py] = this.puncak; g.save(); g.translate(this.x, this.y);
    g.drawImage(this.bt, -this.bw / 2, -this.bh + S * .03, this.bw, this.bh);
    const biji = () => { for (const [x, y] of [[-.03, .03], [.035, .035], [.002, .055]]) { g.fillStyle = '#c98a3e'; g.beginPath(); g.arc(px + x * S, py + y * S, S * .03, 0, TAU); g.fill(); g.fillStyle = '#f0bd6a'; g.beginPath(); g.arc(px + x * S - S * .008, py + y * S - S * .009, S * .014, 0, TAU); g.fill(); } };
    let sudah = false;
    for (const p of this.pel) { if (p.z && !sudah) { biji(); sudah = true; }
      g.save(); g.translate(px, py); g.rotate(w * .045 * p.k + Math.sin(t * 1.6 + p.f) * .022); g.drawImage(p.c, -S * .6, -S * .6, S * 1.2, S * 1.2); g.restore(); }
    g.restore();
  }
}

/* ---------- awan kumulus ---------- */
export function awan(benih, w, px, W = ['#bcd9f3', '#dcecfb', '#ffffff']) {
  const rnd = rawak(benih), h = w * .52, c = kanvas(w * px, h * px), g = c.getContext('2d'); g.scale(px, px); const B = [];
  const n = 26; for (let i = 0; i < n; i++) { const u = (i + rnd()) / n, env = Math.pow(Math.sin(Math.PI * Math.min(.97, Math.max(.03, u))), .8) * (.62 + .38 * Math.sin(u * 9 + benih)); const r = w * (.045 + .075 * env * (0.6 + rnd() * .6)); for (let y = 0; y < 3; y++) B.push([w * (.09 + u * .82), h * .86 - r * .3 - env * h * .56 * (y / 2) * (.7 + rnd() * .4), r * (1 - y * .1)]); }
  B.sort((a, b) => a[1] - b[1]);
  const cat = (warna, k, ox, oy) => { g.fillStyle = warna; g.beginPath(); for (const [x, y, r] of B) { g.moveTo(x + ox * r + r * k, y + oy * r); g.arc(x + ox * r, y + oy * r, r * k, 0, TAU); } g.fill(); };
  cat(W[0], 1, 0, 0); cat(W[1], .88, -.1, -.16); cat(W[2], .6, -.2, -.36);
  g.globalCompositeOperation = 'destination-out'; const m = g.createLinearGradient(0, h * .74, 0, h * .93); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = m; g.fillRect(0, h * .72, w, h * .3);
  return c;
}

/* ---------- rumpun rumput / bunga hadapan ---------- */
function rumpun(jenis, h, px, rnd, W) {
  const w = h * 1.5, c = kanvas(w * px, h * px * 1.05), g = c.getContext('2d'); g.scale(px, px); g.translate(w / 2, h * 1.04);
  const n = jenis === 'lavender' ? 7 : 13;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1) - .5) * w * .5 + (rnd() - .5) * h * .1, L = h * (.5 + rnd() * .45), lean = (rnd() - .5) * h * .5 + x * .5, t = h * .035;
    g.fillStyle = W[(rnd() * W.length) | 0]; g.beginPath(); g.moveTo(x - t, 0); g.quadraticCurveTo(x - t * .4 + lean * .2, -L * .6, x + lean, -L); g.quadraticCurveTo(x + t + lean * .25, -L * .55, x + t, 0); g.fill();
    if (jenis === 'lavender') { const T = ['#7f5fd0', '#9c7ce6', '#bba2f5', '#d9caff']; for (let k = 0; k < 13; k++) { const u = k / 13, yy = -L - h * .08 + u * h * .42, sp = h * .05 * Math.sin(Math.PI * (.2 + u * .75)); for (const s of [-1, 1, 0]) { g.fillStyle = T[Math.min(3, ((1 - u) * 2.2 + rnd() * 1.6 - (s > 0 ? .7 : 0)) | 0)] || T[0]; g.beginPath(); g.ellipse(x + lean * (1 - u * .3) + s * sp, yy, h * .026, h * .032, s * .5, 0, TAU); g.fill(); } } }
  }
  if (jenis === 'bunga') for (let i = 0; i < 4; i++) { const x = (rnd() - .5) * w * .5, y = -h * (.45 + rnd() * .4), r = h * .085, F = ['#ffffff', '#ffd84d', '#ff9ec2', '#ffffff'][i]; g.strokeStyle = W[0]; g.lineWidth = h * .02; g.beginPath(); g.moveTo(x * .6, 0); g.quadraticCurveTo(x * .7, y * .6, x, y); g.stroke(); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; g.fillStyle = F; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, r * .52, r * .32, a, 0, TAU); g.fill(); } g.fillStyle = F === '#ffd84d' ? '#f08a24' : '#ffc42e'; g.beginPath(); g.arc(x, y, r * .4, 0, TAU); g.fill(); }
  return { c, w, h: h * 1.05 };
}

/* bukit beralun */
function bukit(g, W, y, amp, seed, atas, bawah, bawahY = 1000) {
  const f = (x) => y - amp * (.5 * Math.sin(x * .0042 + seed) + .32 * Math.sin(x * .0091 + seed * 2.3) + .18 * Math.sin(x * .017 + seed * 4.1));
  const gr = g.createLinearGradient(0, y - amp, 0, Math.min(1000, y + (bawahY - y) * .9)); gr.addColorStop(0, atas); gr.addColorStop(1, bawah); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-5, bawahY); for (let x = -5; x <= W + 8; x += 8) g.lineTo(x, f(x)); g.lineTo(W + 8, bawahY); g.closePath(); g.fill(); return f;
}
function pokokKecil(g, x, y, r, W, rnd) { /* pokok jauh */
  g.fillStyle = W[3]; g.fillRect(x - r * .07, y - r * .5, r * .14, r * .55);
  for (const [t, k, ox, oy] of [[0, 1, 0, 0], [1, .82, -.1, -.14], [2, .52, -.22, -.34]]) { g.fillStyle = W[t]; g.beginPath(); g.arc(x + ox * r, y - r * 1.05 + oy * r, r * .5 * k, 0, TAU); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, rr = r * (.42 + rnd() * .1) * k, cx = x + (Math.cos(a) * r * .42 + ox * r) , cy = y - r * 1.05 + Math.sin(a) * r * .4 + oy * r; g.moveTo(cx + rr, cy); g.arc(cx, cy, rr, 0, TAU); } g.fill(); }
}
function coretRumput(g, W, f, y1, n, warna, rnd, s = 1) { for (let i = 0; i < n; i++) { const x = rnd() * W, y0 = f(x), k = Math.pow(rnd(), 1.4), y = y0 + 4 + (y1 - y0) * k, z = (.35 + k * 1.3) * s; g.strokeStyle = warna[(rnd() * warna.length) | 0]; g.lineWidth = 1.5 * z; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2 * z, y - 5 * z, x + 5 * z * (rnd() - .3), y - 10 * z); g.stroke(); } }
function taburBunga(g, W, f, y1, n, warna, rnd, jenis = 'bulat') { for (let i = 0; i < n; i++) { const x = rnd() * W, y0 = f(x), k = Math.pow(rnd(), 1.3), y = y0 + 6 + (y1 - y0) * k, r = (1.1 + k * 4.2), w = warna[(rnd() * warna.length) | 0]; if (jenis === 'bulat' || r < 2.4) { g.fillStyle = w; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, TAU); g.fill(); } else daun(g, jenis, x, y, r * 1.35, rnd() * TAU, w, '#ffd34d'); } }
function bayang(g, x, y, s, warna) { g.fillStyle = warna; g.beginPath(); g.ellipse(x + s * .1, y + s * .012, s * .46, s * .05, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + s * .26, y + s * .035, s * .32, s * .04, 0, 0, TAU); g.fill(); }

/* ================= ADEGAN ================= */
const had2 = (o, dt) => (o.had ? 0 : dt * 1000 > 27 && dt < .06 ? 16 : 0);
const RINGAN = document.documentElement.classList.contains('ringan');
export class Adegan {
  /* mod: 'latar' (skrin penuh) | 'kertas' (A4 nota, kawasan teks cerah) | 'lakaran' (thumbnail) */
  constructor(canvas, id, { mod = 'latar', dpr = null } = {}) { this.c = canvas; this.g = canvas.getContext('2d'); this.id = id; this.mod = mod; this.dprTetap = dpr; this.mutu = 1; this.angin = (x, t) => Math.sin(t * .8 + x * .004) * .55 + Math.sin(t * 1.43 + x * .009 + 1.3) * .3 + Math.max(0, Math.sin(t * .33 + x * .0016)) ** 3 * .95 + .15; this.gelung = this.gelung.bind(this); }
  saiz(w, h) { /* w,h dalam CSS px */
    const dpr = this.dprTetap || Math.min(window.devicePixelRatio || 1, 2) * this.mutu, had = Math.sqrt((RINGAN ? 1.1e6 : window.KNApp ? 3.6e6 : 8.3e6) / (w * h)); const d = Math.min(dpr, this.dprTetap ? dpr : had);
    this.cw = w; this.ch = h; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.px = this.c.height / 1000; this.W = this.c.width / this.px; this.bina(); return this;
  }
  set(id) { if (id === this.id) return; this.id = id; if (this.cw) { this.bina(); this.bingkai(this.t || 3); } }
  lapis() { const c = kanvas(this.c.width, this.c.height), g = c.getContext('2d'); g.scale(this.px, this.px); return [c, g]; }
  bina() {
    const W = this.W, px = this.px, rnd = rawak(42), K = this.mod === 'kertas', tegak = W < 760; this.rnd = rnd; this.obj = []; this.aw = []; this.rumput = this.rama = this.kincir = this.hidup = null; this.goyang = this.belum = false; this.lut = 1;
    const [cs, s] = this.lapis(), [cl, l] = this.lapis(); this.langit = cs; this.darat = cl;
    const B = { W, px, rnd, K, tegak, s, l };
    this['r_' + this.id](B);
    this.unggas = ['sakura', 'padang', 'pantai', 'luruh', 'lavender', 'taman', 'bandar'].includes(this.id);
    /* zarah angin */
    const Z = { sakura: ['bunga', ['#ffc4da', '#ffdbe8', '#f9a3c4', '#ffffff']], padang: ['daun', ['#8fdc7a', '#c6ef8c', '#5cc06b', '#ffffff']], pantai: ['bulat', ['#ffffff', '#fff6c9', '#ffffff']], luruh: ['mapel', ['#ff9a3a', '#ffbe45', '#f4702f', '#ffd766']], lavender: ['loceng', ['#c4a8f7', '#ddcbff', '#a685ea', '#ffffff']], taman: ['bunga', ['#ffb3cc', '#ffe08a', '#ffffff', '#ff8fb0']] }[this.id];
    this.zarah = !Z ? [] : Array.from({ length: K ? 16 : Math.min(46, Math.round(W / 26)) }, () => { const r = this.id === 'pantai' ? 2 + rnd() * 2.6 : 5 + rnd() * 7, c = kanvas(r * 3 * px, r * 3 * px), g = c.getContext('2d'); g.scale(px, px); if (Z[0] === 'bulat') { g.fillStyle = Z[1][0]; g.beginPath(); g.arc(r * 1.5, r * 1.5, r, 0, TAU); g.fill(); } else if (Z[0] === 'bunga') { g.translate(r * 1.5, r * 1.5); g.fillStyle = Z[1][(rnd() * 4) | 0]; g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r, r * .3, -r * .8, -r, -r * .15, -r); g.lineTo(0, -r * .7); g.lineTo(r * .15, -r); g.bezierCurveTo(r * .8, -r, r, r * .3, 0, r); g.fill(); } else daun(g, Z[0], r * 1.5, r * 1.5, r, 0, Z[1][(rnd() * 4) | 0], '#fff'); return { c, r: r * 1.5, x: rnd() * (W + 200), y: rnd() * 1050, v: 22 + rnd() * 34, j: 14 + rnd() * 24, f: rnd() * TAU, q: .6 + rnd() * 1.6 }; });
    if (K) { /* selaput cerah supaya tulisan sentiasa jelas dibaca */
      const [cv, v] = this.lapis(), q = this.lut; const gr = v.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, 'rgba(255,255,255,' + .66 * q + ')'); gr.addColorStop(.1, 'rgba(255,255,255,' + .84 * q + ')'); gr.addColorStop(.58, 'rgba(255,255,255,' + .82 * q + ')'); gr.addColorStop(.78, 'rgba(255,255,255,' + .5 * q + ')'); gr.addColorStop(.9, 'rgba(255,255,255,' + .1 * q + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); v.fillStyle = gr; v.fillRect(0, 0, W, 1000); this.selaput = cv;
    } else this.selaput = null;
  }
  dasar(s, W, A, mx, my) { const gr = s.createLinearGradient(0, 0, 0, 800); A.forEach((w, i) => gr.addColorStop(i / (A.length - 1), w)); s.fillStyle = gr; s.fillRect(0, 0, W, 1000); const m = s.createRadialGradient(mx, my, 0, mx, my, 520); m.addColorStop(0, 'rgba(255,255,244,.95)'); m.addColorStop(.09, 'rgba(255,253,225,.85)'); m.addColorStop(.3, 'rgba(255,250,220,.35)'); m.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = m; s.fillRect(0, 0, W, 1000); s.fillStyle = 'rgba(255,255,248,.96)'; s.beginPath(); s.arc(mx, my, 40, 0, TAU); s.fill(); }
  awanan(B, L, W3) { for (const [b, w, x, y, v] of L) this.aw.push({ c: awan(b, w, B.px, W3), w, h: w * .52, x: x * B.W, y, v }); }
  rumputDepan(B, jenis, h, n, W, y = 1008) { const T = [0, 1, 2, 3].map(() => rumpun(jenis, h, B.px, B.rnd, W)), L = []; for (let i = 0; i < n; i++) L.push({ s: T[i % 4], x: ((i + B.rnd()) / n) * (B.W + 60) - 30, y: y + B.rnd() * h * .35, z: .75 + B.rnd() * .5, f: B.rnd() * TAU }); L.sort((a, b) => a.y - b.y); this.rumput = L; }

  r_sakura(B) { const { W, rnd, K, tegak, s, l, px } = B, hz = K ? 850 : 700;
    this.dasar(s, W, ['#8fd3fb', '#c4e9ff', '#ffeaf2'], W * .22, 150);
    this.awanan(B, [[5, 430, .02, 180, 5], [9, 330, .52, 90, 3.4], [14, 520, .7, 300, 6.5], [3, 260, .3, 380, 4]], ['#cfdcf5', '#ecf2ff', '#ffffff']);
    /* gunung bersalji */
    const gx = W * (tegak ? .34 : .4), gy = hz - 8, gh = K ? 170 : 250, gw = gh * 2.1; let g = l.createLinearGradient(0, gy - gh, 0, gy); g.addColorStop(0, '#8fb4e6'); g.addColorStop(1, '#c9defa'); l.fillStyle = g;
    l.beginPath(); l.moveTo(gx - gw, gy + 20); l.quadraticCurveTo(gx - gw * .3, gy - gh * .35, gx - gw * .1, gy - gh); l.quadraticCurveTo(gx, gy - gh * 1.03, gx + gw * .1, gy - gh); l.quadraticCurveTo(gx + gw * .3, gy - gh * .35, gx + gw, gy + 20); l.fill();
    l.fillStyle = '#ffffff'; l.beginPath(); l.moveTo(gx - gw * .1, gy - gh); l.quadraticCurveTo(gx, gy - gh * 1.03, gx + gw * .1, gy - gh); l.quadraticCurveTo(gx + gw * .17, gy - gh * .7, gx + gw * .22, gy - gh * .56); l.lineTo(gx + gw * .15, gy - gh * .62); l.lineTo(gx + gw * .11, gy - gh * .48); l.lineTo(gx + gw * .05, gy - gh * .64); l.lineTo(gx - gw * .02, gy - gh * .46); l.lineTo(gx - gw * .08, gy - gh * .63); l.lineTo(gx - gw * .15, gy - gh * .5); l.lineTo(gx - gw * .21, gy - gh * .57); l.quadraticCurveTo(gx - gw * .17, gy - gh * .7, gx - gw * .1, gy - gh); l.fill();
    bukit(l, W, hz - 20, 34, 1.2, '#a9dcb9', '#8fd0a4'); const f1 = bukit(l, W, hz + 14, 26, 3.4, '#a8e08f', '#7bcb7c');
    for (let i = 0; i < W / 58; i++) { const x = rnd() * W, r = 16 + rnd() * 15; pokokKecil(l, x, f1(x) + 5, r, ['#ef9dbe', '#fbbed4', '#ffe1ec', '#8a5f62'], rnd); }
    const f2 = bukit(l, W, hz + (K ? 46 : 92), 30, 5.2, '#b6e87f', '#6cc56f'); coretRumput(l, W, f2, 1000, 900, ['#8fd86f', '#cdf298', '#5cb863'], rnd); taburBunga(l, W, f2, 1000, 260, ['#ffc9dd', '#ffe3ee', '#fff', '#ffd86b'], rnd);
    const S = K ? 330 : tegak ? 560 : 760, x = K ? W * .8 : tegak ? W * .8 : W * .86, y = K ? 945 : 905; bayang(l, x, y, S, 'rgba(58,140,88,.35)');
    if (!K && !tegak) { bayang(l, W * .07, 850, 430, 'rgba(58,140,88,.3)'); this.obj.push(new Pokok({ rupa: 'sakura', x: W * .07, y: 850, s: 470, balik: 1, benih: 11 }, px)); }
    if (K) this.obj.push(new Pokok({ rupa: 'sakura', x: W * .09, y: 925, s: 190, balik: 1, benih: 11 }, px));
    this.obj.push(new Pokok({ rupa: 'sakura', x, y, s: S, benih: 5 }, px)); this.rumputDepan(B, 'bunga', K ? 48 : 82, Math.round(W / (K ? 26 : 40)), ['#4fb45f', '#74cc63', '#a5e272']); }

  r_padang(B) { const { W, rnd, K, tegak, s, l, px } = B, hz = K ? 845 : 690;
    this.dasar(s, W, ['#4fb6f5', '#93d8fd', '#e4f8ff'], W * .78, 130);
    this.awanan(B, [[21, 720, .36, 215, 5], [8, 420, -.08, 90, 3.6], [33, 300, .74, 60, 3], [17, 480, .8, 390, 6]]);
    bukit(l, W, hz - 34, 44, .6, '#9ad7d2', '#8fd3b4'); const f0 = bukit(l, W, hz - 4, 36, 2.2, '#9ce095', '#74cd80');
    for (let i = 0; i < W / 70; i++) { const x = rnd() * W; pokokKecil(l, x, f0(x) + 5, 13 + rnd() * 14, ['#3f9f68', '#5bbb71', '#93dc83', '#7b5a43'], rnd); }
    /* kincir angin */
    const kx = W * (tegak ? .2 : .3), ky = f0(kx) + 8, kh = K ? 74 : 128; this.kincir = { x: kx, y: ky - kh, r: kh * .62 };
    l.fillStyle = '#e9ddcb'; l.beginPath(); l.moveTo(kx - kh * .19, ky); l.lineTo(kx - kh * .1, ky - kh); l.lineTo(kx + kh * .1, ky - kh); l.lineTo(kx + kh * .19, ky); l.fill(); l.fillStyle = '#fffaf0'; l.beginPath(); l.moveTo(kx - kh * .19, ky); l.lineTo(kx - kh * .1, ky - kh); l.lineTo(kx + kh * .02, ky - kh); l.lineTo(kx + kh * .03, ky); l.fill();
    l.fillStyle = '#ef6a5a'; l.beginPath(); l.moveTo(kx - kh * .14, ky - kh * .97); l.quadraticCurveTo(kx, ky - kh * 1.34, kx + kh * .14, ky - kh * .97); l.fill(); l.fillStyle = '#8a5b3c'; l.beginPath(); l.arc(kx, ky - kh * .16, kh * .05, Math.PI, 0); l.rect(kx - kh * .05, ky - kh * .16, kh * .1, kh * .16); l.fill(); l.fillStyle = '#7cc7ea'; l.fillRect(kx - kh * .035, ky - kh * .6, kh * .07, kh * .09);
    const f1 = bukit(l, W, hz + (K ? 30 : 62), 40, 4.4, '#bdee86', '#7ad274'); coretRumput(l, W, f1, 900, 500, ['#a5e57c', '#d9f7a0', '#6bc46b'], rnd, .8);
    const f2 = bukit(l, W, hz + (K ? 62 : 150), 36, 6.3, '#a5e56f', '#4fb760'); coretRumput(l, W, f2, 1000, 900, ['#86d868', '#d3f58f', '#46a95a'], rnd, 1.1); taburBunga(l, W, f2, 1000, 230, ['#ffffff', '#ffe066', '#fff', '#ffb1cf'], rnd);
    const S = K ? 340 : tegak ? 590 : 800, x = K ? W * .8 : tegak ? W * .82 : W * .85, y = K ? 950 : 915; bayang(l, x, y, S, 'rgba(30,120,70,.35)'); this.obj.push(new Pokok({ rupa: 'padang', x, y, s: S, benih: 9 }, px));
    if (!K && !tegak) { bayang(l, W * .05, 880, 400, 'rgba(30,120,70,.3)'); this.obj.unshift(new Pokok({ rupa: 'padang', x: W * .05, y: 880, s: 430, balik: 1, benih: 23 }, px)); }
    this.rumputDepan(B, 'bunga', K ? 48 : 90, Math.round(W / (K ? 25 : 36)), ['#37a457', '#5cc05f', '#98df69']); }

  r_pantai(B) { const { W, rnd, K, tegak, s, l, px } = B, hz = K ? 800 : 560; this.laut = { hz, tepi: K ? 905 : 770 };
    this.dasar(s, W, ['#46bdf4', '#9be3fd', '#eafcff'], W * .3, 140);
    this.awanan(B, [[41, 560, .5, hz - 330, 5], [6, 340, .02, 90, 3.5], [27, 380, .84, 150, 4.2], [12, 300, .22, hz - 215, 6]]);
    let g = s.createLinearGradient(0, hz, 0, this.laut.tepi + 40); g.addColorStop(0, '#1aa7dc'); g.addColorStop(.45, '#38cfe0'); g.addColorStop(1, '#a5f4e8'); l.fillStyle = g; l.fillRect(0, hz, W, 1000 - hz);
    const ix = W * (tegak ? .3 : .42), iw = K ? 90 : 150; l.fillStyle = '#5fb9a0'; l.beginPath(); l.moveTo(ix - iw, hz + 2); l.quadraticCurveTo(ix - iw * .5, hz - iw * .42, ix - iw * .1, hz - iw * .3); l.quadraticCurveTo(ix + iw * .3, hz - iw * .66, ix + iw * .55, hz - iw * .25); l.quadraticCurveTo(ix + iw * .9, hz - iw * .1, ix + iw * 1.1, hz + 2); l.fill(); l.fillStyle = '#8fdcae'; l.beginPath(); l.moveTo(ix - iw * .85, hz - 3); l.quadraticCurveTo(ix - iw * .45, hz - iw * .4, ix - iw * .12, hz - iw * .28); l.quadraticCurveTo(ix - iw * .2, hz - iw * .1, ix - iw * .5, hz - 3); l.fill(); l.beginPath(); l.moveTo(ix + iw * .02, hz - 3); l.quadraticCurveTo(ix + iw * .28, hz - iw * .62, ix + iw * .42, hz - iw * .36); l.quadraticCurveTo(ix + iw * .3, hz - iw * .2, ix + iw * .4, hz - 3); l.fill(); l.fillStyle = 'rgba(255,255,255,.75)'; l.fillRect(ix - iw * 1.05, hz, iw * 2.2, 2.2);
    /* pasir */
    const [cp, p] = this.lapis(); this.pasir = cp; const T = this.laut.tepi, ft = (x) => T + 26 * Math.sin(x * .004 + .6) + 12 * Math.sin(x * .011); this.ft = ft; g = p.createLinearGradient(0, T, 0, 1000); g.addColorStop(0, '#ffe9bd'); g.addColorStop(1, '#ffd38f'); p.fillStyle = g; p.beginPath(); p.moveTo(-5, 1005); for (let x = -5; x <= W + 8; x += 8) p.lineTo(x, ft(x)); p.lineTo(W + 8, 1005); p.fill();
    for (let i = 0; i < 260; i++) { const x = rnd() * W, y = ft(x) + 14 + rnd() * (1000 - T); p.fillStyle = rnd() < .5 ? 'rgba(236,178,104,.55)' : 'rgba(255,248,222,.8)'; p.beginPath(); p.ellipse(x, y, 1.5 + rnd() * 5, 1 + rnd() * 1.2, 0, 0, TAU); p.fill(); }
    const bintang = (x, y, r, w1, w2) => { for (const [k, w] of [[1, w1], [.6, w2]]) { p.fillStyle = w; p.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - .3, q = (i % 2 ? .48 : 1) * r * k; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8); } p.closePath(); p.lineJoin = 'round'; p.lineWidth = r * .25; p.strokeStyle = w; p.stroke(); p.fill(); } };
    bintang(W * .16, K ? 962 : 915, K ? 11 : 17, '#f2704f', '#ff9c78'); if (!K) bintang(W * .55, 955, 13, '#f0a13a', '#ffc976');
    for (const [x, y, r] of [[.3, .958, 11], [.44, .9, 8], [.08, .975, 9]]) { const X = W * x, Y = Math.max(ft(X) + 22, y * 1000), q = K ? r * .6 : r; p.fillStyle = '#ffb7c6'; p.beginPath(); p.arc(X, Y, q, Math.PI, 0); p.quadraticCurveTo(X, Y + q * .9, X - q, Y); p.fill(); p.strokeStyle = '#fff1f4'; p.lineWidth = q * .13; for (let i = -2; i < 3; i++) { p.beginPath(); p.moveTo(X, Y + q * .35); p.lineTo(X + i * q * .38, Y - q * (.9 - Math.abs(i) * .16)); p.stroke(); } }
    const S = K ? 330 : tegak ? 640 : 830, x = K ? W * .87 : tegak ? W * .93 : W * .94, y = K ? 955 : 940; bayang(p, x - S * .1, y, S * .5, 'rgba(214,150,80,.4)');
    if (!K) { const x2 = tegak ? W * .74 : W * .8; bayang(p, x2, y - 40, S * .4, 'rgba(214,150,80,.35)'); this.obj.push(new Kelapa({ x: x2, y: y - 40, s: S * .72, benih: 8, balik: 1 }, px)); }
    if (!K && !tegak) { bayang(p, W * .03, 925, 330, 'rgba(214,150,80,.35)'); this.obj.push(new Kelapa({ x: W * .03, y: 925, s: 700, benih: 15 }, px)); }
    if (K) this.obj.push(new Kelapa({ x: W * .06, y: 945, s: 215, benih: 15 }, px));
    this.obj.push(new Kelapa({ x, y, s: S, benih: 4, balik: 1 }, px)); this.rumput = null; }

  r_luruh(B) { const { W, rnd, K, tegak, s, l, px } = B, hz = K ? 840 : 680;
    this.dasar(s, W, ['#8ed6f7', '#d5f0fb', '#fff0cf'], W * .3, 170);
    this.awanan(B, [[51, 520, .3, 150, 4.6], [16, 360, .75, 80, 3.4], [29, 420, -.04, 330, 5.6]], ['#f6dcc0', '#fff2df', '#ffffff']);
    bukit(l, W, hz - 60, 50, 1.9, '#a8cfe0', '#c2dfd2'); const f0 = bukit(l, W, hz - 18, 34, 4.1, '#ffd58a', '#f7b862');
    for (let i = 0; i < W / 34; i++) { const x = rnd() * W, P = [['#e8703a', '#fb9445', '#ffc46b', '#7e5238'], ['#eaa02f', '#ffc147', '#ffe28a', '#7e5238'], ['#d95a3c', '#f07b4c', '#ffad78', '#7e5238'], ['#8fb84e', '#b2d267', '#dcee9c', '#7e5238']][(rnd() * 4) | 0]; pokokKecil(l, x, f0(x) + 6, 17 + rnd() * 18, P, rnd); }
    const f2 = bukit(l, W, hz + (K ? 36 : 56), 24, 5.7, '#ffe08c', '#f6b14f'); 
    /* laluan berliku */
    const g = l.createLinearGradient(0, hz, 0, 1000); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, '#f8dcae'); const cx = W * (tegak ? .36 : .46), y0 = f2(cx) + 4; l.fillStyle = g; l.beginPath(); l.moveTo(cx, y0); l.bezierCurveTo(cx + 70, y0 + (1000 - y0) * .25, cx - 130, y0 + (1000 - y0) * .5, cx - 150, 1005); l.lineTo(cx + 150, 1005); l.bezierCurveTo(cx + 60, y0 + (1000 - y0) * .55, cx + 130, y0 + (1000 - y0) * .25, cx + 14, y0); l.fill();
    coretRumput(l, W, f2, 1000, 420, ['#ffd36b', '#fff0b0', '#eda544'], rnd, .9); taburBunga(l, W, f2, 1000, 420, ['#f4702f', '#ff9a3a', '#ffc24a', '#e2552d', '#ffe07d'], rnd, 'mapel');
    /* pagar kayu */
    if (!K) for (let i = -1; i < 9; i++) { const x = i * 62 + 10; if (x > cx - 210) break; const y = hz + 128 + i * 2; l.fillStyle = '#a8714a'; l.fillRect(x, y - 46, 11, 56); l.fillStyle = '#cf9a6c'; l.fillRect(x, y - 46, 5, 56); l.fillStyle = '#c28a5c'; l.fillRect(x, y - 36, 64, 8); l.fillRect(x, y - 16, 64, 8); l.fillStyle = '#e3b284'; l.fillRect(x, y - 36, 64, 3); l.fillRect(x, y - 16, 64, 3); }
    const S = K ? 335 : tegak ? 570 : 780, x = K ? W * .81 : tegak ? W * .82 : W * .86, y = K ? 948 : 912; bayang(l, x, y, S, 'rgba(190,100,40,.32)');
    if (!K && !tegak) { bayang(l, W * .06, 905, 470, 'rgba(190,100,40,.28)'); this.obj.push(new Pokok({ rupa: 'luruh', x: W * .06, y: 905, s: 520, balik: 1, benih: 31 }, px)); }
    if (K) this.obj.push(new Pokok({ rupa: 'luruh', x: W * .1, y: 925, s: 195, balik: 1, benih: 31 }, px));
    this.obj.push(new Pokok({ rupa: 'luruh', x, y, s: S, benih: 13 }, px)); this.rumputDepan(B, 'rumput', K ? 40 : 66, Math.round(W / (K ? 26 : 42)), ['#eaa03c', '#ffc552', '#ffe08a']); }

  r_lavender(B) { const { W, rnd, K, tegak, s, l, px } = B, hz = K ? 840 : 650;
    this.dasar(s, W, ['#a9c8ff', '#dcd9ff', '#ffeef6'], W * .25, 160);
    this.awanan(B, [[61, 560, .42, 190, 4.6], [19, 340, -.05, 110, 3.3], [37, 400, .78, 330, 5.4]], ['#d5cff5', '#eeeaff', '#ffffff']);
    bukit(l, W, hz - 46, 46, 2.7, '#b9bdf0', '#cfd0f6'); const f0 = bukit(l, W, hz - 10, 28, .9, '#a5dba6', '#8fcf9a');
    for (let i = 0; i < W / 62; i++) { const x = rnd() * W; pokokKecil(l, x, f0(x) + 5, 13 + rnd() * 14, i % 3 ? ['#4fa877', '#71c287', '#a8e29a', '#7a5f55'] : ['#9b7ce0', '#b99ff0', '#dccdff', '#7a5f70'], rnd); }
    /* barisan lavender (perspektif) */
    const y0 = hz + 22, vx = W * (tegak ? .4 : .47), g = l.createLinearGradient(0, y0, 0, 1000); g.addColorStop(0, '#b8e5a0'); g.addColorStop(1, '#84cd84'); l.fillStyle = g; l.fillRect(0, y0 - 6, W, 1000 - y0 + 6);
    const n = 22, T = ['#8a6bd8', '#a287e8', '#bfa8f6', '#dccfff']; for (let i = -n; i <= n; i++) { for (let y = y0 - 4; y < 1010;) { const k = (y - y0) / (1000 - y0), z = .06 + Math.max(0, k) * 1, x = vx + i * (W / 9 + 40) * z; const r = 3 + 21 * z; if (x > -40 && x < W + 40) { l.fillStyle = T[0]; l.beginPath(); l.ellipse(x, y + r * .25, r * 1.15, r * .75, 0, 0, TAU); l.fill(); for (let j = 0; j < 3 + z * 11; j++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, dx = Math.cos(a) * d, dy = Math.sin(a) * d * .6; l.fillStyle = T[Math.max(0, Math.min(3, (1.5 - (dy + dx * .4) / r * 1.9 + rnd() * .9) | 0))]; l.beginPath(); l.ellipse(x + dx, y + dy, 1 + 2.3 * z, 1.4 + 3.4 * z, .2, 0, TAU); l.fill(); } } y += (2.5 + 12 * z) / Math.hypot(1, i * (W / 9 + 40) * .94 / (1000 - y0) * .8); } }
    const S = K ? 335 : tegak ? 570 : 780, x = K ? W * .81 : tegak ? W * .82 : W * .86, y = K ? 945 : 905; l.fillStyle = '#93d68b'; l.beginPath(); l.ellipse(x, y + 22, S * .42, S * .085, 0, 0, TAU); l.fill(); bayang(l, x, y + 6, S * .8, 'rgba(70,90,150,.28)'); taburBunga(l, W, () => 0, 0, 0, ['#fff'], rnd); for (let i = 0; i < 90; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()); l.fillStyle = ['#cbb2fa', '#e6daff', '#a98bec'][(rnd() * 3) | 0]; l.beginPath(); l.ellipse(x + Math.cos(a) * d * S * .4, y + 22 + Math.sin(a) * d * S * .075, S * .007, S * .005, 0, 0, TAU); l.fill(); }
    if (!K && !tegak) { l.fillStyle = '#93d68b'; l.beginPath(); l.ellipse(W * .05, 872, 200, 40, 0, 0, TAU); l.fill(); this.obj.push(new Pokok({ rupa: 'lavender', x: W * .05, y: 860, s: 470, balik: 1, benih: 41 }, px)); }
    if (K) this.obj.push(new Pokok({ rupa: 'lavender', x: W * .1, y: 922, s: 190, balik: 1, benih: 41 }, px));
    this.obj.push(new Pokok({ rupa: 'lavender', x, y, s: S, benih: 17 }, px)); this.rumputDepan(B, 'lavender', K ? 66 : 128, Math.round(W / (K ? 24 : 46)), ['#5cb070', '#7cc77f', '#a4dc8d'], 1012);
    this.rama = Array.from({ length: K ? 3 : 6 }, (_, i) => ({ x: rnd() * W, y: (K ? 830 : 520) + rnd() * 260, f: rnd() * TAU, w: ['#ffb74d', '#ff8fb8', '#6ec6ff'][i % 3], s: K ? .55 : 1 })); }

  burung(g, t, x, y, s, f, warna) { const k = Math.sin(t * 6 + f) * .5 + .25; g.strokeStyle = warna; g.lineWidth = s * .16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - s * k); g.quadraticCurveTo(x - s * .45, y - s * .55 * k - s * .2, x, y); g.quadraticCurveTo(x + s * .45, y - s * .55 * k - s * .2, x + s, y - s * k); g.stroke(); }
  bingkai(t) {
    const g = this.g, W = this.W, K = this.mod === 'kertas'; this.t = t; /* gambar 3D: kamera bergerak sangat perlahan */ const cw = this.c.width, ch = this.c.height, gy = this.goyang ? [1.03, 0, 0, 1.03, cw * (.013 * Math.sin(t * .13) - .015), ch * (.013 * Math.cos(t * .1) - .015)] : [1, 0, 0, 1, 0, 0]; g.setTransform(...gy); g.drawImage(this.langit, 0, 0); g.setTransform(this.px, 0, 0, this.px, 0, 0);
    for (const a of this.aw) { const L = W + a.w + 80; const x = ((a.x + t * a.v + a.w) % L + L) % L - a.w; g.drawImage(a.c, x, a.y - a.h * .5, a.w, a.h); }
    if (!K && this.unggas) for (let i = 0; i < 4; i++) { const x = ((W * .2 + i * 46 + t * 21) % (W + 300)) - 120; this.burung(g, t, x, 215 + i * 19 * (i % 2 ? 1 : -1) + Math.sin(t * .7 + i) * 9, 13 - i, i * 1.3, this.id === 'pantai' ? '#ffffff' : 'rgba(255,255,255,.95)'); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.darat, 0, 0); g.setTransform(this.px, 0, 0, this.px, 0, 0);
    if (this.id === 'padang' && this.kincir) { const k = this.kincir; g.save(); g.translate(k.x, k.y); g.rotate(t * .55); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = '#a87850'; g.fillRect(-k.r * .025, 0, k.r * .05, k.r); g.fillStyle = '#ffffff'; g.fillRect(k.r * .025, k.r * .2, k.r * .22, k.r * .78); g.fillStyle = '#cfe4f2'; for (let j = 1; j < 5; j++) g.fillRect(k.r * .025, k.r * (.2 + j * .156), k.r * .22, k.r * .02); } g.fillStyle = '#8a5b3c'; g.beginPath(); g.arc(0, 0, k.r * .08, 0, TAU); g.fill(); g.restore(); }
    if (this.id === 'pantai') this.ombak(g, t);
    if (this.hidup) { g.save(); if (this.goyang) g.setTransform(gy[0] * this.px, 0, 0, gy[3] * this.px, gy[4], gy[5]); this.hidup(g, t); g.restore(); }
    for (const o of this.obj) o.lukis(g, t, this.angin);
    if (this.id === 'lavender' && this.rama) for (const r of this.rama) { const x = ((r.x + t * 12 + Math.sin(t * .9 + r.f) * 34) % (W + 80) + W + 80) % (W + 80) - 40, y = r.y + Math.sin(t * 1.6 + r.f) * 22, k = Math.abs(Math.sin(t * 9 + r.f)) * .85 + .15, s = 11 * r.s; g.save(); g.translate(x, y); g.rotate(-.25); for (const q of [-1, 1]) { g.fillStyle = r.w; g.beginPath(); g.ellipse(q * s * .55 * k, -s * .3, s * .6 * k, s * .62, q * .5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(q * s * .55 * k, -s * .35, s * .25 * k, s * .26, q * .5, 0, TAU); g.fill(); g.fillStyle = r.w; g.beginPath(); g.ellipse(q * s * .42 * k, s * .4, s * .4 * k, s * .42, -q * .4, 0, TAU); g.fill(); } g.fillStyle = '#6a4a5a'; g.fillRect(-s * .06, -s * .6, s * .12, s * 1.2); g.restore(); }
    if (this.rumput) for (const r of this.rumput) { const w = this.angin(r.x * 1.3, t) * .22 + Math.sin(t * 2.3 + r.f) * .045; g.save(); g.transform(r.z, 0, -w, r.z, r.x, r.y); g.drawImage(r.s.c, -r.s.w / 2, -r.s.h, r.s.w, r.s.h); g.restore(); }
    if (this.selaput) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.selaput, 0, 0); g.setTransform(this.px, 0, 0, this.px, 0, 0); }
    g.globalAlpha = K ? .7 : .95; for (const z of this.zarah) { const L = W + 220, x = ((z.x + t * z.v + Math.sin(t * .8 + z.f) * 26) % L + L) % L - 110, y = ((z.y + t * z.j * (this.id === 'pantai' ? -.4 : 1) + Math.sin(t * 1.3 + z.f) * 14) % 1080 + 1080) % 1080 - 40; if (K && y < 760 && x > W * .08 && x < W * .92) continue; g.save(); g.translate(x, y); g.rotate(t * z.q + z.f); g.scale(1, .35 + .65 * Math.abs(Math.cos(t * z.q * 1.3 + z.f))); g.drawImage(z.c, -z.r, -z.r, z.r * 2, z.r * 2); g.restore(); } g.globalAlpha = 1;
  }
  ombak(g, t) { const W = this.W, { hz, tepi } = this.laut, K = this.mod === 'kertas', ft = this.ft;
    for (let i = 0; i < (K ? 22 : 46); i++) { const k = ((i * 37) % 46) / 46, y = hz + 6 + k * k * (tepi - hz - 30), z = .25 + k, x = ((i * 173.3 + t * (6 + 10 * k)) % (W + 160)) - 80, a = .35 + .5 * Math.abs(Math.sin(t * 1.4 + i)); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1 + 2.2 * z * (K ? .5 : 1); g.lineCap = 'round'; const w = 14 + 40 * z; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .25, y - 3 * z, x + w * .5, y); g.quadraticCurveTo(x + w * .75, y + 3 * z, x + w, y); g.stroke(); }
    /* perahu */
    const bx = ((W * .62 + t * 5) % (W + 160)) - 60, by = hz + (K ? 10 : 24) + Math.sin(t * 1.2) * 2, b = K ? 15 : 30; g.save(); g.translate(bx, by); g.rotate(Math.sin(t * 1.2) * .035); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, -b * 1.9); g.quadraticCurveTo(b * .95, -b * .9, b * .85, -b * .15); g.lineTo(0, -b * .15); g.fill(); g.fillStyle = '#ffd1c2'; g.beginPath(); g.moveTo(-b * .1, -b * 1.6); g.quadraticCurveTo(-b * .7, -b * .7, -b * .7, -b * .15); g.lineTo(-b * .1, -b * .15); g.fill(); g.fillStyle = '#f07a5c'; g.beginPath(); g.moveTo(-b, 0); g.lineTo(b * 1.15, 0); g.quadraticCurveTo(b * .9, b * .42, b * .5, b * .42); g.lineTo(-b * .6, b * .42); g.quadraticCurveTo(-b * .95, b * .35, -b, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(-b * .93, b * .08, b * 1.95, b * .08); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.pasir, 0, 0); g.setTransform(this.px, 0, 0, this.px, 0, 0);
    const m = Math.sin(t * .75) * (K ? 7 : 15), jalur = (o, warna, tebal) => { g.beginPath(); for (let x = -5; x <= W + 10; x += 10) g.lineTo(x, ft(x) + m + o + Math.sin(x * .03 + t * .9) * 3.5); for (let x = W + 10; x >= -5; x -= 10) g.lineTo(x, ft(x) + m + o - tebal + Math.sin(x * .021 + t * .6) * 5); g.closePath(); g.fillStyle = warna; g.fill(); };
    const z = K ? .5 : 1; jalur(15 * z, 'rgba(226,176,112,.45)', 40 * z); jalur(4 * z, '#a9f3ea', 46 * z); jalur(6 * z, '#ffffff', 11 * z); jalur(-20 * z, 'rgba(255,255,255,.75)', 6 * z); }
  gelung(ms) { if (!this.jalan) return; this.id_raf = requestAnimationFrame(this.gelung); if (this.had && ms - this.akhir < 1000 / this.had - 3) return; const dt = Math.min(.06, (ms - (this.akhir || ms)) / 1000); this.akhir = ms; const a = performance.now(); this.bingkai((this.t || 3) + dt);
    /* turunkan mutu automatik pada peranti perlahan supaya kekal lancar */
    const kos = Math.max(performance.now() - a, had2(this, dt)); this.pur = (this.pur || kos) * .95 + kos * .05; this.bil = (this.bil || 0) + 1; if (!this.dprTetap && this.bil > 80 && this.pur > 15 && this.mutu > .5) { this.mutu *= .78; this.bil = 0; this.pur = 0; this.saiz(this.cw, this.ch); } }
  mula(had = 0) { this.had = RINGAN ? 15 : had; if (this.jalan) return this; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.bingkai(this.t || 3); return this; } this.jalan = true; this.akhir = 0; this.id_raf = requestAnimationFrame(this.gelung); return this; }
  henti() { this.jalan = false; cancelAnimationFrame(this.id_raf); return this; }
}

/* lukisan pegun, contohnya lakaran kecil atau latar PDF resolusi tinggi */
const simpan = new Map();
export function pegun(id, w, h, mod = 'kertas', t = 3) { const kunci = [id, w, h, mod, t].join(); if (simpan.has(kunci)) return simpan.get(kunci); const c = document.createElement('canvas'), a = new Adegan(c, id, { mod, dpr: 1 }); a.saiz(w, h); a.bingkai(t); if (w * h < 4e5 && !a.belum) simpan.set(kunci, c); return c; }
