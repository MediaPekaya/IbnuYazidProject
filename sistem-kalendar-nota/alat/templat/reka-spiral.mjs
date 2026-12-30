/* 20 templat buku spiral: jalur warna di sudut kiri atas dan kanan bawah, mengikut gambar rujukan pemilik (hiasan sahaja, tanpa susunan borang).
   Koordinat: 'a' = dari sudut kiri atas (di bawah jalur gelang), 'b' = jarak dari sudut kanan bawah, 'c' = jarak dari sudut kiri bawah.
   Titik: [x,y] garis lurus · [cx,cy,x,y] lengkung Q · [c1x,c1y,c2x,c2y,x,y] lengkung C. */
import { W, H, Kanvas, lin, jej, campur, benih, uid } from './asas.mjs';
import { T } from './reka.mjs';
const A = 34, B = 1.2 /* sudut kanan bawah dibesarkan sedikit kerana kertas A4 lebih tinggi daripada gambar rujukan */, f = (n) => +n.toFixed(2), titik = { a: (x, y) => [x, A + y], b: (x, y) => [W - x * B, H - y * B], c: (x, y) => [x, H - y] };
const laluan = (s, P) => P.map((p, i) => { const q = []; for (let j = 0; j < p.length; j += 2) q.push(titik[s](p[j], p[j + 1]).map(f).join(' ')); return (i ? { 2: 'L', 4: 'Q', 6: 'C' }[p.length] : 'M') + q.join(' '); }).join('') + 'Z';
const kotak = (s, P) => { const X = [], Y = []; for (const p of P) for (let j = 0; j < p.length; j += 2) { const [x, y] = titik[s](p[j], p[j + 1]); X.push(x); Y.push(y); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };

/** gelang dawai berkembar di tepi atas kertas */
function gelang(k) {
  const n = 16, jk = W / n, lubang = k.g(lin([['#1b1c20', 0], ['#4a4c53', 1]], 0, 0, 0, 1)), d = k.g(lin([['#26272b', 0], ['#8d9097', .28], ['#f4f5f7', .46], ['#6c6f76', .66], ['#1d1e22', 1]], 0, 0, 1, 0)), by = k.bayang('#1c2026', .32, 1.5, 1.4, 1.8); let s = '';
  for (let i = 0; i < n; i++) { const x = f(jk * (i + .5)); s += `<ellipse cx="${x}" cy="21.5" rx="6.6" ry="4.4" fill="${lubang}"/><ellipse cx="${x}" cy="22.9" rx="6.6" ry="4.1" fill="#ffffff" opacity=".28"/><ellipse cx="${x}" cy="21.3" rx="5.9" ry="3.6" fill="#232428"/>`; }
  k.tambah(s); s = ''; for (let i = 0; i < n; i++) { const x = jk * (i + .5); for (const dx of [-3.9, 1.1]) s += `<path d="M${f(x + dx)} -6C${f(x + dx - .9)} 4 ${f(x + dx - .7)} 14 ${f(x + dx)} 20.6Q${f(x + dx + 1.45)} 23.4 ${f(x + dx + 2.9)} 20.6C${f(x + dx + 2.4)} 13 ${f(x + dx + 2.4)} 4 ${f(x + dx + 3)} -6Z" fill="${d}"/>`; } k.kump(by, () => k.tambah(s));
}
/** tekstur gentian karbon */
function karbon(k, warna = '#ffffff') { const id = uid('p'); k.def += `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.5" height="3.5" fill="${warna}" opacity=".13"/><rect x="3.5" y="3.5" width="3.5" height="3.5" fill="${warna}" opacity=".13"/><path d="M0 3.5H3.5M3.5 0V3.5" stroke="#000" stroke-opacity=".5" stroke-width=".7"/></pattern>`; return `url(#${id})`; }
function garisan(k, warna = '#ffffff') { const id = uid('p'); k.def += `<pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="1.3" height="5" fill="${warna}" opacity=".12"/></pattern>`; return `url(#${id})`; }

/** satu jalur kertas berlapis: warna beralun, faset bercahaya dan tepi terang supaya nampak timbul */
function jalur(k, [s, P, w, o = {}], i, warnaBayang) {
  const d = laluan(s, P), [x1, y1, x2, y2] = kotak(s, P), w3 = Array.isArray(w) ? (w.length > 1 ? w : [w[0], w[0]]) : [w, w];
  k.bentuk(d, lin(w3, x1, y2, x2, y1, 1), o.rata ? '' : k.bayang(warnaBayang, .26, 3.2, s === 'a' ? 1.4 : -1, s === 'a' ? 2.4 : -1.4));
  if (o.rata) return; const r = benih(i * 41 + 11), lb = x2 - x1, tg = y2 - y1, m = Math.atan2(tg, lb);
  k.klip(d, () => {
    if (o.isi) k.bentuk(d, o.isi === 'karbon' ? karbon(k, o.wIsi) : garisan(k, o.wIsi));
    /* faset serong selari dengan jalur */
    const g = (t, l, warna, a) => { const c = -tg * .2 + t * (lb + tg), q = Math.max(24, l * (lb + tg) * .5), L = [[x1 - 40, y1 + c], [x1 - 40 + (lb + 80), y1 + c - (lb + 80) * tg / Math.max(lb, 1)]]; k.bentuk(`M${f(L[0][0])} ${f(L[0][1])}L${f(L[1][0])} ${f(L[1][1])}V${f(L[1][1] + q)}L${f(L[0][0])} ${f(L[0][1] + q)}Z`, lin([[warna, 0, a], [warna, 1, 0]], 0, 0, 0, 1)); };
    void m; g(.18 + r() * .16, .7, '#ffffff', o.kilat ?? .2); g(.52 + r() * .18, .5, '#ffffff', (o.kilat ?? .2) * .7); g(.36 + r() * .2, .4, campur(w3[0], '#000000', .25), .3);
    if (o.kasar) for (let j = 0; j < 7; j++) { const t = r(), yy = y1 + t * tg, xx = x1 + r() * lb, pj = 40 + r() * 70, tb = 1.2 + r() * 3.4, sd = -Math.atan2(tg, lb) * 180 / Math.PI + (r() - .5) * 4; k.tambah(`<path transform="translate(${f(xx)} ${f(yy)}) rotate(${f(sd)})" d="M${f(-pj)} 0Q0 ${f(-tb)} ${f(pj)} ${f(tb * .2)}Q0 ${f(tb)} ${f(-pj)} 0Z" fill="${o.kasar}" opacity="${f(.35 + r() * .4)}"/>`); }
  });
  k.garis(d, '#ffffff', .9, 'opacity=".34"');
}
function buku(id, { kertas, awan, tepi, bayang, L }) {
  T[id] = () => {
    const k = new Kanvas(), lt = k.g(lin(kertas, 0, 0, .35, 1));
    /* kertas: rona lembut tidak sekata */
    for (const [x, y, r, a] of [[.8, .16, 300, .9], [.16, .46, 330, .8], [.72, .72, 320, .75], [.3, .9, 260, .6]]) k.tambah(`<circle cx="${f(W * x)}" cy="${f(H * y)}" r="${r}" fill="${k.g(jej([[awan, 0, a * .55], [awan, 1, 0]]))}"/>`);
    L.forEach((q, i) => jalur(k, q, i, bayang));
    k.bentuk(`M0 0H${W}V${A}H0Z`, lin([['#ffffff', 0, .96], [kertas[0], 1, .98]], 0, 0, 0, 1)); k.bentuk(`M0 ${A}H${W}V${A + 5}H0Z`, lin([[bayang, 0, .13], [bayang, 1, 0]], 0, 0, 0, 1)); gelang(k);
    k.tambah(`<rect x=".8" y=".8" width="${W - 1.6}" height="${H - 1.6}" rx="12" fill="none" stroke="${tepi}" stroke-width="1.6" opacity=".55"/>`); return k.svg(lt);
  };
}
const NV = ['#08254a', '#17497f'], EM = ['#dba032', '#f7cd62'];
buku('p-s-hijau', { kertas: ['#ffffff', '#f6fbf1'], awan: '#e6f3da', tepi: '#8fbf6a', bayang: '#1d4a12', L: [
  ['a', [[0, 0], [108, 0], [0, 56]], ['#9fd040', '#c3e46c']], ['a', [[190, 0], [253, 0], [152, 46], [60, 90, 0, 122], [0, 100]], ['#6fb42c', '#9ad24a']], ['a', [[104, 0], [194, 0], [150, 34, 92, 56], [40, 78, 0, 112], [0, 52]], ['#1f6d14', '#4ea22f']], ['a', [[158, 45], [92, 78, 0, 150], [0, 132], [70, 84, 158, 45]], ['#7cc036', '#a5d857']],
  ['b', [[286, 0], [210, 16, 150, 27], [110, 34, 70, 58], [40, 0]], ['#a9dc5a', '#8bc93a']], ['b', [[0, 128], [0, 98], [96, 30], [158, 26]], ['#2b7d1b', '#4ea22f']], ['b', [[0, 86], [0, 0], [122, 0], [60, 34, 0, 86]], ['#8cc930', '#6fb01f']]] });
buku('p-s-navy', { kertas: ['#ffffff', '#f3f6fc'], awan: '#e6ecf8', tepi: '#8fa3c4', bayang: '#0a1c38', L: [
  ['a', [[0, 0], [38, 0], [0, 22]], EM], ['a', [[42, 0], [108, 0], [0, 66], [0, 25]], NV], ['a', [[115, 0], [125, 0], [0, 77], [0, 71]], EM],
  ['b', [[0, 126], [0, 98], [152, 16], [180, 10]], EM], ['b', [[0, 94], [0, 0], [200, 0], [142, 22], [70, 50, 0, 94]], NV], ['b', [[0, 52], [0, 0], [112, 0], [54, 18, 0, 52]], ['#123c6e', '#1f5a96'], { kilat: .12 }]] });
buku('p-s-ungu', { kertas: ['#ffffff', '#f7f0fd'], awan: '#eddffa', tepi: '#b48ade', bayang: '#38105c', L: [
  ['a', [[0, 0], [84, 0], [0, 50]], ['#b566e4', '#d3a0f4']], ['a', [[94, 0], [164, 0], [0, 100], [0, 58]], ['#5a158e', '#9142c8']], ['a', [[172, 0], [184, 0], [0, 114], [0, 107]], ['#c48cec', '#dcb8f6']],
  ['b', [[0, 128], [0, 100], [146, 0], [190, 0]], ['#9a3fd0', '#b767e4']], ['b', [[0, 90], [0, 0], [132, 0]], ['#7119ab', '#a441da']]] });
buku('p-s-biru', { kertas: ['#ffffff', '#eff6ff'], awan: '#dfecfd', tepi: '#7fabe4', bayang: '#0a2f6b', L: [
  ['a', [[0, 0], [118, 0], [0, 96]], ['#0648b4', '#1f78ea']], ['a', [[122, 0], [164, 0], [66, 60], [26, 84], [40, 64]], ['#3a8cf2', '#74b2fa']],
  ['b', [[0, 104], [0, 78], [102, 0], [146, 0]], ['#2f80ee', '#66aaf9']], ['b', [[0, 74], [0, 0], [98, 0]], ['#0648b4', '#1766d8']]] });
buku('p-s-pasir', { kertas: ['#fffefb', '#fdf6ea'], awan: '#f8ebd4', tepi: '#d8b57c', bayang: '#5a3c10', L: [
  ['a', [[0, 0], [92, 0], [0, 68]], ['#d8a758', '#efd09a']], ['a', [[104, 0], [142, 0], [0, 110], [0, 80]], ['#e0b874', '#f5dfb6']],
  ['b', [[0, 116], [0, 90], [130, 0], [168, 0]], ['#d8a758', '#ebc78a']], ['b', [[0, 74], [0, 0], [106, 0]], ['#cf9a45', '#e8c07c']]] });
buku('p-s-lavender', { kertas: ['#f8f4ff', '#ebe1fe'], awan: '#ffffff', tepi: '#b59be8', bayang: '#3f2478', L: [
  ['a', [[0, 0], [86, 0], [0, 56]], ['#cdb4f8', '#e8dbff']], ['a', [[96, 0], [148, 0], [0, 98], [0, 64]], ['#9a70e2', '#c3a5f4']],
  ['b', [[0, 96], [0, 78], [104, 0], [130, 0]], ['#a883ea', '#cdb4f8']], ['b', [[0, 68], [0, 0], [92, 0]], ['#b796f0', '#d9c6fb']]] });
buku('p-s-pink', { kertas: ['#fff8fb', '#ffe9f2'], awan: '#ffffff', tepi: '#f3a3c2', bayang: '#7a1740', L: [
  ['a', [[0, 0], [96, 0], [44, 26, 0, 80]], ['#f8b0cd', '#fcd3e3']], ['a', [[74, 0], [138, 0], [58, 34, 0, 112], [0, 64], [30, 20, 74, 0]], ['#ec5b93', '#f793bb']], ['a', [[160, 6], [92, 34, 50, 90], [88, 44, 160, 6]], ['#f6a6c6', '#f6a6c6'], { rata: 1 }],
  ['c', [[0, 62], [66, 44, 128, 0], [0, 0]], ['#f9b8d2', '#fdd6e5']], ['b', [[0, 158], [0, 128], [96, 74, 184, 0], [222, 0], [116, 96, 0, 158]], ['#ec5b93', '#f58bb5']], ['b', [[0, 118], [0, 84], [88, 58, 146, 0], [180, 0], [96, 74, 0, 118]], ['#f8a9c8', '#fcc8dc']], ['b', [[0, 86], [0, 0], [150, 0], [90, 62, 0, 86]], ['#e93d80', '#f86ea0']]] });
buku('p-s-kuning', { kertas: ['#fffefa', '#fff8e2'], awan: '#fff2c4', tepi: '#ecc75a', bayang: '#6b4a00', L: [
  ['a', [[0, 0], [90, 0], [0, 54]], ['#fbd553', '#fdeba2']], ['a', [[78, 0], [134, 0], [0, 90], [0, 58]], ['#dfa61c', '#f6cf57']], ['a', [[92, 48], [40, 74, 0, 112], [0, 106], [40, 70, 92, 48]], ['#f7d779', '#f7d779'], { rata: 1 }],
  ['b', [[0, 96], [0, 68], [84, 0], [190, 0], [176, 12], [120, 32], [66, 58], [58, 70]], ['#eeb105', '#fbd23f']], ['b', [[0, 62], [0, 0], [102, 0], [50, 22, 0, 62]], ['#f2b700', '#ffdc3a']]] });
buku('p-s-teal', { kertas: ['#fbfffe', '#ebf8f7'], awan: '#d8f0ee', tepi: '#74c4be', bayang: '#053f3d', L: [
  ['a', [[0, 0], [82, 0], [0, 56]], ['#55c6c0', '#98e4de']], ['a', [[92, 0], [146, 0], [0, 106], [0, 66]], ['#046a66', '#13a19b']],
  ['b', [[0, 112], [0, 60], [110, 0], [276, 0], [190, 28], [92, 46]], ['#12a099', '#48c9c2']], ['b', [[0, 76], [0, 0], [128, 0]], ['#057872', '#12a39c']]] });
buku('p-s-magenta', { kertas: ['#fffafc', '#fdeef4'], awan: '#fbdfea', tepi: '#d98aa8', bayang: '#4a0322', L: [
  ['a', [[0, 0], [66, 0], [0, 50]], ['#ef78ab', '#f9b2cf']], ['a', [[78, 0], [142, 0], [0, 106], [0, 62]], ['#7a042f', '#b91450']],
  ['b', [[286, 0], [228, 42], [150, 48], [110, 0]], ['#8c0639', '#b0104b']], ['b', [[0, 154], [0, 122], [154, 0], [204, 0], [148, 46]], ['#a30a45', '#c51d5c']], ['b', [[0, 102], [0, 0], [128, 0]], ['#8a0638', '#bd1552']]] });
buku('p-s-lengkung', { kertas: ['#ffffff', '#f5f8fd'], awan: '#e9eef8', tepi: '#94a8c8', bayang: '#0a1c38', L: [
  ['a', [[0, 0], [64, 0], [22, 20, 0, 66]], NV], ['a', [[72, 0], [92, 0], [34, 32, 0, 94], [0, 76], [28, 24, 72, 0]], EM],
  ['b', [[0, 190], [128, 72, 268, 18], [400, 0], [244, 0], [112, 58, 0, 156]], EM], ['b', [[0, 138], [0, 0], [220, 0], [96, 48, 0, 138]], NV], ['b', [[0, 74], [0, 0], [120, 0], [52, 24, 0, 74]], ['#15467e', '#2563a4'], { kilat: .1 }]] });
buku('p-s-geometri', { kertas: ['#ffffff', '#f4f7fc'], awan: '#e6ecf6', tepi: '#8fa3c4', bayang: '#0a1c38', L: [
  ['a', [[0, 0], [136, 0], [0, 108]], ['#0a2a4e', '#1c5085'], { isi: 'garis' }], ['a', [[0, 0], [66, 0], [0, 50]], ['#3a5f8a', '#5f86b2']],
  ['b', [[58, 176], [96, 174], [256, 26], [204, 26]], NV], ['b', [[0, 212], [0, 80], [66, 24], [194, 24]], ['#0a2a4e', '#1c5085'], { isi: 'garis' }], ['b', [[0, 90], [0, 0], [284, 0], [256, 24], [66, 24]], EM]] });
buku('p-s-keluli', { kertas: ['#ffffff', '#f3f6fa'], awan: '#e6ebf2', tepi: '#93a4bb', bayang: '#14233a', L: [
  ['a', [[0, 0], [78, 0], [0, 68]], ['#334b6b', '#587196']], ['a', [[84, 0], [122, 0], [0, 104], [0, 74]], ['#4a6388', '#7d95b6']],
  ['b', [[0, 148], [0, 114], [122, 0], [160, 0]], ['#4a6388', '#7d95b6']], ['b', [[0, 108], [0, 0], [118, 0]], ['#0f2c55', '#2a5085']], ['b', [[0, 54], [0, 0], [60, 0]], ['#3a5a86', '#53759f'], { kilat: .1 }]] });
buku('p-s-jingga', { kertas: ['#ffffff', '#fffcf5'], awan: '#fdf6e6', tepi: '#e9b858', bayang: '#5c3600', L: [
  ['a', [[0, 0], [70, 0], [0, 54]], ['#f7a51b', '#ffd06a']], ['a', [[76, 0], [118, 0], [0, 98], [0, 60]], ['#ee9408', '#fdbb39']], ['a', [[126, 6], [66, 48, 6, 112], [58, 44, 126, 6]], ['#f5a623', '#f5a623'], { rata: 1 }],
  ['c', [[0, 56], [108, 16, 236, 0], [0, 0]], NV], ['c', [[0, 66], [120, 22, 262, 0], [240, 0], [110, 18, 0, 58]], EM],
  ['b', [[0, 106], [84, 60], [112, 60], [268, 0], [70, 0], [0, 40]], ['#ffc52e', '#fdae12']], ['b', [[0, 70], [0, 0], [110, 0], [62, 34]], ['#f08c00', '#ffb52c']], ['b', [[0, 62], [44, 40, 92, 0], [76, 0], [40, 32, 0, 50]], NV]] });
buku('p-s-malam', { kertas: ['#ffffff', '#f4f7fc'], awan: '#e6ecf6', tepi: '#8fa3c4', bayang: '#0a1c38', L: [
  ['a', [[0, 0], [58, 0], [0, 38]], NV], ['a', [[62, 0], [82, 0], [0, 54], [0, 41]], EM], ['a', [[86, 0], [140, 0], [0, 110], [0, 57]], ['#07213f', '#1b4a7c'], { kasar: '#5f86b2' }],
  ['b', [[470, 0], [330, 33], [120, 60], [170, 0]], ['#1f4d82', '#0b2a4f']], ['b', [[0, 142], [0, 60], [74, 0], [156, 0], [70, 76]], ['#07213f', '#1b4a7c'], { kasar: '#5f86b2' }], ['b', [[124, 60], [76, 72], [160, 0], [194, 0]], EM], ['b', [[64, 116], [96, 72], [106, 70], [72, 116]], NV], ['b', [[0, 56], [0, 0], [70, 0]], EM]] });
buku('p-s-merah', { kertas: ['#ffffff', '#fdfafa'], awan: '#f8efef', tepi: '#d99a9a', bayang: '#3a0508', L: [
  ['a', [[0, 0], [118, 0], [0, 90]], ['#a80c17', '#ee2a34']], ['a', [[126, 0], [142, 0], [0, 110], [0, 98]], ['#d3121f', '#f34650']],
  ['b', [[74, 66], [166, 42], [248, 0], [150, 0]], ['#b30d18', '#e02631']], ['b', [[0, 112], [0, 62], [92, 0], [174, 0]], ['#0f1014', '#33353c'], { isi: 'karbon' }], ['b', [[0, 80], [0, 66], [96, 0], [118, 0]], ['#d3121f', '#f34650']], ['b', [[0, 54], [0, 0], [80, 0]], ['#a80c17', '#e0202b']]] });
buku('p-s-karbon', { kertas: ['#ffffff', '#fafafb'], awan: '#f1f1f3', tepi: '#a6a8ae', bayang: '#101114', L: [
  ['a', [[0, 0], [146, 0], [0, 118]], ['#15171c', '#3a3e48'], { isi: 'karbon' }], ['a', [[62, 0], [70, 0], [0, 56], [0, 50]], ['#f0641e', '#ff9a4a']], ['a', [[156, 0], [164, 0], [0, 132], [0, 126]], ['#f0641e', '#ff9a4a']],
  ['b', [[0, 156], [0, 96], [74, 100]], ['#d9560f', '#f58a35']], ['b', [[640, 0], [640, 34], [306, 34], [340, 0]], ['#e23b17', '#ff7a2c']], ['b', [[226, 102], [0, 112], [0, 40], [44, 0], [346, 0]], ['#111216', '#363a43'], { isi: 'karbon' }], ['b', [[196, 100], [184, 100], [300, 0], [314, 0]], ['#ff7a2c', '#ffc07a']], ['b', [[0, 114], [0, 78], [84, 0], [138, 0]], ['#c01320', '#ee3440']], ['b', [[0, 58], [0, 0], [62, 0]], ['#c01320', '#ee3440']]] });
buku('p-s-juara', { kertas: ['#ffffff', '#fffafa'], awan: '#fdf0f0', tepi: '#ea8f8f', bayang: '#4a0508', L: [
  ['a', [[0, 0], [116, 0], [0, 92]], ['#d10812', '#ff2f38']], ['a', [[126, 0], [138, 0], [0, 108], [0, 99]], ['#ff2f38', '#ff6a70']],
  ['b', [[66, 118], [160, 54], [216, 40], [278, 0], [196, 0]], ['#ff2f38', '#d10812']], ['b', [[0, 152], [0, 66], [78, 0], [178, 0]], ['#c60710', '#ff2f38']], ['b', [[0, 88], [0, 0], [104, 0]], ['#0f1014', '#33353c'], { isi: 'karbon' }], ['b', [[0, 62], [0, 48], [56, 0], [74, 0]], ['#e30f1a', '#ff4b53']]] });
buku('p-s-emashitam', { kertas: ['#ffffff', '#fefcf6'], awan: '#fbf5e6', tepi: '#d8b05a', bayang: '#2a1c04', L: [
  ['a', [[0, 0], [100, 0], [0, 82]], ['#121418', '#3a3e47'], { kasar: '#c98a1c' }], ['a', [[106, 0], [152, 0], [0, 142], [0, 88]], ['#ee9712', '#ffc64a'], { kasar: '#d97f04' }],
  ['b', [[60, 112], [180, 58, 430, 10], [230, 28, 60, 112]], NV], ['b', [[404, 0], [290, 12, 214, 32], [252, 0]], NV], ['b', [[0, 136], [0, 60], [80, 0], [250, 0], [156, 44], [84, 66]], ['#f09a14', '#ffc64a'], { kasar: '#d97f04' }], ['b', [[0, 84], [0, 0], [106, 0]], ['#0d1b30', '#243c60']], ['b', [[0, 58], [0, 52], [64, 0], [72, 0]], EM]] });
buku('p-s-lime', { kertas: ['#ffffff', '#fdfef9'], awan: '#f6f9e8', tepi: '#b6cc4a', bayang: '#14170a', L: [
  ['a', [[0, 0], [68, 0], [0, 52]], ['#a6c40c', '#dcf04c']], ['a', [[72, 0], [142, 0], [0, 112], [0, 56]], ['#101216', '#353943'], { isi: 'karbon', kasar: '#c9e01c' }],
  ['b', [[62, 162], [206, 60], [152, 64]], ['#101216', '#353943']], ['b', [[150, 64], [330, 36], [388, 0], [230, 0]], ['#1c1f25', '#3c414c'], { isi: 'karbon' }], ['b', [[0, 194], [0, 150], [180, 0], [230, 0]], ['#c3dc0c', '#eefa52']], ['b', [[0, 150], [0, 60], [74, 0], [182, 0]], ['#0f1115', '#353943'], { isi: 'karbon' }], ['b', [[0, 80], [0, 64], [78, 0], [98, 0]], ['#c3dc0c', '#eefa52']], ['b', [[0, 50], [0, 0], [62, 0]], ['#7e960a', '#b4cf20']]] });
