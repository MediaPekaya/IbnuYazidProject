// Pilihan kenderaan bos dan staf. Bentuknya model sebenar dalam aset/kend (kend.js, alat/kereta.mjs).
import { buatKend, buatMotor } from './kend.js';
// kereta sebenar: kend.js. Kunci lama kekal supaya pilihan yang dah disimpan user tidak hilang
const K = (n, l) => (m, w) => { const g = buatKend(n, w); g.model = m; if (l) l(g); return g; };
export const KERETA = {
  lambo: ['Lamborghini', '#f2b21b', K('lambo')], gtr: ['Nissan GT-R', '#1f4fa8', K('gtr')], mclaren: ['Sedan mewah', '#17181d', K('sedan')], alfa: ['Tesla', '#c3122f', K('elektrik')], velfire: ['Range Rover', '#f3f1ee', K('rangers')],
  kabrio: ['BMW tanpa bumbung', '#f4f1ea', K('kabrio', g => { g.terbuka = KABRIO; })],
};
const KABRIO = { kerusi: [[-.37, .45, -.24], [.37, .45, -.24]], stereng: [-.37, .76, .36] };
const TANGAN = { sukan: [.24, 1.13, .4], klasik: [.33, 1.08, .37] }, S = n => (m, w) => { const g = buatMotor(n, w, TANGAN[n]); g.model = m; return g; };
export const MOTOR = { ducati: ['Motor klasik', '#a81224', S('klasik')], motogp: ['Motor sukan', '#1f49c9', S('sukan')] };
export const KEND = { ...KERETA, ...MOTOR };
export const binaKend = (m, w) => KEND[m][2](m, w || KEND[m][1]);
