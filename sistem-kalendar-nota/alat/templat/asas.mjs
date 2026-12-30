/* Alat lukis vektor untuk templat nota (SVG 640×905, nisbah A4). Semua bentuk dijana di sini, tiada gambar luar. */
export const W = 640, H = 905;
let no = 0; export const uid = (p = 'g') => p + (++no).toString(36);
export const benih = (s) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const f = (n) => +n.toFixed(2);
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), xh = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const campur = (a, b, t) => { const p = hx(a), q = hx(b); return xh(p.map((v, i) => v + (q[i] - v) * t)); };
/* ---------- warna ---------- */
export const lin = (stops, x1 = 0, y1 = 0, x2 = 1, y2 = 1, unit = '') => { const id = uid(); return { id, u: `url(#${id})`, d: `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${unit ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops.map((s, i) => { const [c, o, a] = Array.isArray(s) ? s : [s, i / (stops.length - 1)]; return `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`; }).join('')}</linearGradient>` }; };
export const jej = (stops, cx = .5, cy = .5, r = .5) => { const id = uid(); return { id, u: `url(#${id})`, d: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((s, i) => { const [c, o, a] = Array.isArray(s) ? s : [s, i / (stops.length - 1)]; return `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`; }).join('')}</radialGradient>` }; };
/** kelas pengumpul: setiap templat = satu Kanvas */
export class Kanvas {
  constructor() { this.def = ''; this.isi = ''; this.r = benih(7); }
  g(o) { this.def += o.d; return o.u; }
  tambah(s) { this.isi += s; return this; }
  bentuk(d, isi, atr = '') { this.isi += `<path d="${d}" fill="${typeof isi === 'object' ? this.g(isi) : isi}" ${atr}/>`; return this; }
  garis(d, warna, l = 1, atr = '') { this.isi += `<path d="${d}" fill="none" stroke="${typeof warna === 'object' ? this.g(warna) : warna}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${atr}/>`; return this; }
  klip(d, f2) { const id = uid('c'); this.def += `<clipPath id="${id}"><path d="${d}"/></clipPath>`; const s = this.isi; this.isi = ''; f2(); const dlm = this.isi; this.isi = s + `<g clip-path="url(#${id})">${dlm}</g>`; return this; }
  kump(atr, f2) { const s = this.isi; this.isi = ''; f2(); const dlm = this.isi; this.isi = s + `<g ${atr}>${dlm}</g>`; return this; }
  /** bayang lembut kertas berlapis */
  bayang(warna = '#1b2b3a', a = .18, b = 5, dx = 0, dy = 2) { const id = uid('b'); this.def += `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${b}" flood-color="${warna}" flood-opacity="${a}"/></filter>`; return `filter="url(#${id})"`; }
  kabur(b = 8) { const id = uid('k'); this.def += `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${b}"/></filter>`; return `filter="url(#${id})"`; }
  /** tekstur cat air halus di dalam satu bentuk */
  cat(d, warna, a = .22, benihT = 3, skala = .012) { const id = uid('t'); this.def += `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${skala} ${skala * 1.6}" numOctaves="4" seed="${benihT}"/><feColorMatrix values="0 0 0 0 ${hx(warna).map((v) => f(v / 255)).join(' 0 0 0 0 ')} 0 0 0 0 0 0 0 0 0 0"/><feColorMatrix/></filter>`; /* alfa daripada saluran merah hingar */ this.def = this.def.replace(new RegExp(`(<filter id="${id}"[\\s\\S]*?)<feColorMatrix values[\\s\\S]*?</filter>`), `$1<feColorMatrix values="0 0 0 0 ${f(hx(warna)[0] / 255)}  0 0 0 0 ${f(hx(warna)[1] / 255)}  0 0 0 0 ${f(hx(warna)[2] / 255)}  2.6 0 0 0 -1.05"/></filter>`); this.klip(d, () => this.tambah(`<rect width="${W}" height="${H}" filter="url(#${id})" opacity="${a}"/>`)); return this; }
  svg(latar) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${this.def}</defs><rect width="${W}" height="${H}" fill="${latar || '#fff'}"/>${this.isi}</svg>`; }
}
export const EMAS = ['#a8741c', '#e9c25a', '#fff0b3', '#d39d2e', '#f8dd86', '#b27d20'];
export const emas = (x1 = 0, y1 = 0, x2 = 1, y2 = 1, unit = '') => lin(EMAS, x1, y1, x2, y2, unit);
/* ---------- lengkung ---------- */
export const bez = ([a, b, c, d], t) => { const u = 1 - t, p = [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]), q = [0, 1].map((i) => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i])); return { x: p[0], y: p[1], a: Math.atan2(q[1], q[0]) }; };
/* ---------- daun: dua belah berlainan nada, tulang dan urat ---------- */
export function daun(k, x, y, sudut, pj, lb, w, { urat = 5, lengkung = .12 } = {}) {
  const c = lengkung * pj, kiri = `M0 0C${f(-lb * .72)} ${f(-pj * .18)} ${f(-lb * .78 + c)} ${f(-pj * .62)} ${f(c)} ${f(-pj)}C${f(c * .55)} ${f(-pj * .68)} ${f(c * .2)} ${f(-pj * .34)} 0 0Z`, kanan = `M0 0C${f(lb * .72)} ${f(-pj * .18)} ${f(lb * .78 + c)} ${f(-pj * .62)} ${f(c)} ${f(-pj)}C${f(c * .55)} ${f(-pj * .68)} ${f(c * .2)} ${f(-pj * .34)} 0 0Z`;
  const a = k.g(lin([w[0], w[1]], 0, 0, 1, .5)), b = k.g(lin([w[2], w[1]], 1, 0, 0, .6)); let u = '';
  for (let i = 1; i <= urat; i++) { const t = i / (urat + 1), yy = -pj * t, xx = c * t * t, s = Math.sin(Math.PI * (.16 + t * .8)) * lb * .43 * (t > .7 ? .72 : 1); u += `M${f(xx)} ${f(yy)}Q${f(xx - s * .5)} ${f(yy - pj * .05)} ${f(xx - s)} ${f(yy - pj * .13)}M${f(xx)} ${f(yy)}Q${f(xx + s * .5)} ${f(yy - pj * .05)} ${f(xx + s)} ${f(yy - pj * .13)}`; }
  k.tambah(`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(sudut * 180 / Math.PI + 90)})"><path d="${kiri}" fill="${a}"/><path d="${kanan}" fill="${b}"/><path d="${u}" fill="none" stroke="${w[3]}" stroke-width="${f(lb * .028)}" stroke-linecap="round" opacity=".5"/><path d="M0 ${f(pj * .06)}Q${f(c * .2)} ${f(-pj * .4)} ${f(c * .96)} ${f(-pj * .93)}" fill="none" stroke="${w[3]}" stroke-width="${f(lb * .06)}" stroke-linecap="round" opacity=".9"/></g>`);
}
/** dahan berdaun berselang-seli di sepanjang lengkung */
export function dahan(k, P, { n = 9, pj = 50, lb = 20, w, batang = '#5c8a4a', tebal = 2, buka = .85, mula = .16, hujung = true, kecil = .55, r = k.r, pasang = false } = {}) {
  k.garis(`M${P[0]}C${P[1]} ${P[2]} ${P[3]}`, batang, tebal); const L = [];
  for (let i = 0; i < n; i++) { const t = mula + (1 - mula) * (i / n), q = bez(P, t), s = 1 - (1 - kecil) * t, sisi = pasang ? [1, -1] : [i % 2 ? 1 : -1]; for (const z of sisi) L.push([q.x, q.y, q.a + z * (buka + (r() - .5) * .28), pj * s * (.88 + r() * .24), lb * s * (.9 + r() * .2), z]); }
  if (hujung) { const q = bez(P, 1); L.push([q.x, q.y, q.a, pj * kecil * 1.15, lb * kecil * 1.05, 1]); }
  L.forEach(([x, y, a, p, l, z], i) => daun(k, x, y, a, p, l, Array.isArray(w[0]) ? w[i % w.length] : w, { lengkung: -.1 * z }));
}
/* ---------- bunga sakura ---------- */
export function sakura(k, x, y, r, putar = 0, w = ['#ffe3ea', '#f9a8bd', '#e4617f'], pipih = 1) {
  const g = k.g(jej([[w[2], 0], [w[1], .34], [w[0], 1]], .5, 1, 1.02)), t = k.g(lin([[w[1], 0, .9], ['#ffffff', 1, 0]], .5, 1, .5, 0)); let s = '';
  for (let i = 0; i < 5; i++) s += `<g transform="rotate(${putar + i * 72})"><path d="M0 0C${f(-r * .5)} ${f(-r * .2)} ${f(-r * .62)} ${f(-r * .82)} ${f(-r * .16)} ${f(-r * 1.02)}Q0 ${f(-r * .96)} 0 ${f(-r * .84)}Q0 ${f(-r * .96)} ${f(r * .16)} ${f(-r * 1.02)}C${f(r * .62)} ${f(-r * .82)} ${f(r * .5)} ${f(-r * .2)} 0 0Z" fill="${g}" stroke="${w[1]}" stroke-width="${f(r * .018)}"/><path d="M0 0Q${f(-r * .1)} ${f(-r * .4)} 0 ${f(-r * .7)}M0 0Q${f(r * .2)} ${f(-r * .36)} ${f(r * .2)} ${f(-r * .62)}M0 0Q${f(-r * .24)} ${f(-r * .34)} ${f(-r * .22)} ${f(-r * .6)}" fill="none" stroke="${t}" stroke-width="${f(r * .022)}"/></g>`;
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + putar, p = r * (.3 + (i % 3) * .07); s += `<path d="M0 0L${f(Math.cos(a) * p)} ${f(Math.sin(a) * p)}" stroke="${w[2]}" stroke-width="${f(r * .025)}"/><circle cx="${f(Math.cos(a) * p)}" cy="${f(Math.sin(a) * p)}" r="${f(r * .042)}" fill="#c2334f"/>`; }
  k.tambah(`<g transform="translate(${f(x)} ${f(y)}) scale(1 ${pipih})">${s}<circle r="${f(r * .09)}" fill="${w[2]}"/></g>`);
}
export function kudup(k, x, y, r, a, w = ['#ffd3dd', '#f08fa8', '#d6516f']) { const g = k.g(lin([w[2], w[1], w[0]], .5, 1, .5, 0)); k.tambah(`<g transform="translate(${f(x)} ${f(y)}) rotate(${a})"><path d="M0 0C${f(-r * .75)} ${f(-r * .3)} ${f(-r * .6)} ${f(-r * 1.3)} 0 ${f(-r * 1.7)}C${f(r * .6)} ${f(-r * 1.3)} ${f(r * .75)} ${f(-r * .3)} 0 0Z" fill="${g}"/><path d="M0 0C${f(r * .1)} ${f(-r * .6)} ${f(r * .28)} ${f(-r)} 0 ${f(-r * 1.65)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${f(r * .07)}"/><path d="M${f(-r * .36)} ${f(-r * .12)}Q0 ${f(-r * .62)} ${f(r * .36)} ${f(-r * .12)}Q0 ${f(r * .2)} ${f(-r * .36)} ${f(-r * .12)}Z" fill="#a8435c"/></g>`); }
/* ---------- peoni garisan emas ---------- */
export function peoni(k, x, y, r, isi, garis, l = .9, benihP = 1) {
  const q = benih(benihP * 97 + 13); let s = '';
  for (const [j, n, p, lb] of [[0, 8, 1, .5], [1, 7, .78, .46], [2, 6, .56, .4], [3, 5, .34, .3]]) for (let i = 0; i < n; i++) { const a = (i / n) * 360 + j * 24 + q() * 14, R = r * p * (.93 + q() * .14), b = r * lb * (.95 + q() * .2), d1 = q() * .06, d2 = q() * .06; s += `<g transform="rotate(${f(a)})"><path d="M0 0C${f(-b * .9)} ${f(-R * .3)} ${f(-b)} ${f(-R * .85)} ${f(-b * .42)} ${f(-R * (.97 + d1))}C${f(-b * .22)} ${f(-R * 1.03)} ${f(-b * .1)} ${f(-R * .93)} 0 ${f(-R * .97)}C${f(b * .12)} ${f(-R * 1.04)} ${f(b * .3)} ${f(-R * 1.02)} ${f(b * .46)} ${f(-R * (.95 + d2))}C${f(b)} ${f(-R * .82)} ${f(b * .9)} ${f(-R * .3)} 0 0Z" fill="${isi}" stroke="${garis}" stroke-width="${l}"/><path d="M${f(-b * .12)} ${f(-R * .62)}Q${f(-b * .18)} ${f(-R * .78)} ${f(-b * .1)} ${f(-R * .88)}M${f(b * .14)} ${f(-R * .6)}Q${f(b * .22)} ${f(-R * .74)} ${f(b * .16)} ${f(-R * .86)}" fill="none" stroke="${garis}" stroke-width="${f(l * .6)}" opacity=".7"/></g>`; }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, p = r * (.07 + (i % 2) * .06); s += `<circle cx="${f(Math.cos(a) * p)}" cy="${f(Math.sin(a) * p)}" r="${f(r * .022)}" fill="${garis}"/>`; }
  k.tambah(`<g transform="translate(${f(x)} ${f(y)})">${s}</g>`);
}
/* ---------- kerlipan & titik ---------- */
export const kerlip = (k, x, y, r, isi, a = 1) => k.tambah(`<path transform="translate(${f(x)} ${f(y)})" d="M0 ${f(-r)}Q${f(r * .12)} ${f(-r * .12)} ${f(r)} 0Q${f(r * .12)} ${f(r * .12)} 0 ${f(r)}Q${f(-r * .12)} ${f(r * .12)} ${f(-r)} 0Q${f(-r * .12)} ${f(-r * .12)} 0 ${f(-r)}Z" fill="${isi}" opacity="${a}"/>`);
export const bulat = (k, x, y, r, isi, a = 1) => k.tambah(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${isi}" opacity="${a}"/>`);
export const bingkai = (k, warna, a = .55, l = 1.4) => k.tambah(`<rect x="${l / 2}" y="${l / 2}" width="${W - l}" height="${H - l}" rx="10" fill="none" stroke="${warna}" stroke-width="${l}" opacity="${a}"/>`);
