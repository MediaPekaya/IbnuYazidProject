// Kawasan luar yang diperluas: jalan utama lurus, parkir staf, lot pejabat laman web, bahagian kedua (dewan, auditorium, masjid), taman dan jalan diraja ke istana.
import { tapakPengawal } from './pospengawal.js';
import * as T from 'three';
import { batu, licin } from './gaya.js';
import { tumbuh } from './pokok.js';
import { GU, GD, GL, GB, JT } from './istana.js';
import { tapakAuditorium } from './auditorium.js';
import { tapakMasjid } from './tamanmasjid.js';
import { tapakIstana } from './istanadigital.js';
import { tapakAsrama } from './asrama.js';
import { AUD, DU, ISTD } from './pelantepi.js';
import { tapakLuar } from './pagarutama.js';
import { tapakMenara } from './menara.js';
import { tapakTasik } from './tamantasik.js';
import { lukisTepi, parkir } from './tapak.js';
const PI = Math.PI;
// petak kereta: [x, z, arah] arah 1 = muncung ke +x. Yang pertama petak khas bos.
export const PETAK1 = { bos: [21.65, -5.1, -1], kereta: [[21.65, 10.6, -1], [21.65, 13, -1], [21.65, 15.4, -1], [21.65, 17.8, -1], [30, 2.2, 1], [30, 7.4, 1], [30, 9.8, 1], [30, 12.2, 1], [30, 14.6, 1], [30, 17, 1]], motor: Array.from({ length: 7 }, (_, i) => [29.5, -5.79 + i * 1.02, 1]) };
export const PETAK2 = { bos: [73.3, 8.9, -1], kereta: [[81.2, -9.6, 1], [81.2, -7.2, 1], [81.2, -4.8, 1], [81.2, -2.4, 1], [81.2, 0, 1], [81.2, 2.4, 1], [81.2, 4.8, 1], [81.2, 7.2, 1], [81.2, 9.6, 1], [81.2, 12, 1], [81.2, 14.4, 1], [81.2, 16.8, 1], [73, 13.4, -1], [73, 15.8, -1], [73, 18.2, -1], [73, -3, -1], [73, -5.4, -1], [73, -7.8, -1]], motor: [] };
export const PETAKI = Array.from({ length: 8 }, (_, i) => [...DU(ISTD.lot.d1 + (i + .5) * 2.7, 24.9), 2]); // petak diraja, muncung menghadap istana

export function binaKawasan(H) {
  const { g, r, TN, V, ML, BATU, BATU2, NILA, EMAS, DAUN, X0, X1, X2, X3, ZB2, ktk, sil, bola, beri, globe, pagar, gerbang, jalan, hijau, kon, katil, palma, tl, pancut, siram, kubah, pusing } = H, bahan = [], kt = (w, h, d, x, y, z, c, ry) => ktk(H.S, w, h, d, x, y, z, c, ry);
  const kv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }, lam = o => { const m = batu(o); m.asal = '#' + m.color.getHexString(); bahan.push(m); return m; };
  // ---- turapan
  const turap = kv(512, 512, (c, w) => { c.fillStyle = '#5b6076'; c.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { c.fillStyle = ['rgba(255,255,255,.07)', 'rgba(20,20,45,.12)', 'rgba(170,180,215,.09)'][i % 3]; c.fillRect(r() * w, r() * w, 3, 3); } }), mTurap = lam({ map: turap }), mGaris = lam({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), mEmasG = lam({ color: '#f0c64f', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const granit = kv(512, 512, (c, w) => { c.fillStyle = '#9aa3bd'; c.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9c1d6', '#aeb7cf', '#c3cade'][(i * 2 + j) % 3]; c.fillRect(i * 128 - (j % 2) * 64 + 2, j * 64 + 2, 124, 60); c.fillRect(i * 128 - (j % 2) * 64 + 514, j * 64 + 2, 124, 60); } }), mPetak = lam({ map: granit });
  const Gs = new Map(), lapis = (m, x1, x2, z1, z2, y, u = 3) => { const G = new T.PlaneGeometry(x2 - x1, z2 - z1); G.rotateX(-PI / 2); G.translate((x1 + x2) / 2, TN + y, (z1 + z2) / 2); const p = G.attributes.position, q = G.attributes.uv; for (let i = 0; i < 4; i++) q.setXY(i, p.getX(i) / u, p.getZ(i) / u); const M = new T.Mesh(G, m); M.receiveShadow = true; g.add(M); return M; };
  const garis = (x1, x2, z1, z2, m = mGaris) => { let L = Gs.get(m); if (!L) Gs.set(m, L = []); L.push([x1, x2, z1, z2]); };
  const kerb = (x1, x2, z1, z2) => kt(Math.max(.2, x2 - x1), .17, Math.max(.2, z2 - z1), (x1 + x2) / 2, TN - .01, (z1 + z2) / 2, '#f1ece0');
  // jalan raya menegak (sepanjang z) atau melintang; celah = bahagian tanpa bebendul (simpang)
  const raya = (x1, x2, z1, z2, tegak, { y = .05, celahA = [], celahB = [], tengah = true } = {}) => { lapis(mTurap, x1, x2, z1, z2, y); const a = tegak ? z1 : x1, b = tegak ? z2 : x2, tepi = (o, C) => { let q = a; for (const [c, d] of [...C, [b, b]]) { if (c - q > .05) tegak ? kerb(o - .1, o + .1, q, c) : kerb(q, c, o - .1, o + .1); q = d; } }; tepi(tegak ? x1 : z1, celahA); tepi(tegak ? x2 : z2, celahB); if (tengah) for (let q = a + 1; q < b - 1; q += 3) { const o = tegak ? (x1 + x2) / 2 : (z1 + z2) / 2; tegak ? garis(o - .06, o + .06, q, q + 1.5) : garis(q, q + 1.5, o - .06, o + .06); } };
  const petak = (L, lebar = 2.4, pj = 4.5, m = mGaris) => { for (const [x, z] of L) { for (const s of [-1, 1]) garis(x - pj / 2, x + pj / 2, z + s * lebar / 2 - .04, z + s * lebar / 2 + .04, m); } };
  const lintas = (x1, x2, z1, z2, tegak) => { const n = Math.round((tegak ? x2 - x1 : z2 - z1) / .8); for (let i = 0; i < n; i++) tegak ? garis(x1 + (i + .2) * (x2 - x1) / n, x1 + (i + .75) * (x2 - x1) / n, z1, z2) : garis(x1, x2, z1 + (i + .2) * (z2 - z1) / n, z1 + (i + .75) * (z2 - z1) / n); };
  const pokok = (x, z, s, w = 0, y0 = TN) => tumbuh(['pokok', 'sakura', 'tua'][w] || 'pokok', x, y0, z, s);
  const papan = (x, z, teks, anak, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(2.7, .86), new T.MeshBasicMaterial({ map: kv(768, 244, (c, w, h) => { c.fillStyle = '#143477'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0c64f'; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 74px Montserrat'; c.fillText(teks, w / 2, anak ? 92 : 126, w - 70); if (anak) { c.font = '800 38px Montserrat'; c.fillStyle = '#ffe7a8'; c.fillText(anak, w / 2, 176, w - 70); } }) })); const q = new T.Group(); m.position.set(0, 1.42, .08); q.add(m); { const b = new T.Mesh(m.geometry, m.material); b.position.set(0, 1.42, -.08); b.rotation.y = PI; q.add(b); } q.position.set(x, TN, z); q.rotation.y = ry; g.add(q); papanM.push(m.material); const c = Math.cos(ry), s = Math.sin(ry); for (const k of [-1.15, 1.15]) kt(.13, 1.95, .13, x + k * c, TN, z - k * s, NILA); kt(2.9, 1.02, .1, x, TN + .9, z, NILA, ry); kt(3, .09, .16, x, TN + 1.92, z, EMAS, ry); }, papanM = [];

  // ======== jalan utama lurus: gerbang depan -> gerbang tengah -> bahagian kedua -> istana
  const a = JT - 2, b = JT + 2;
  raya(a, b, -16.4, 27.1, 1, { celahA: [[-6.5, 8.4], [9.3, 19.1]], celahB: [[-6.6, 18.4]] });
  raya(a, b, 27.1, 28.02, 1, { tengah: false }); for (let q = 28.5; q < 196; q += 3) if (![[64, 75], [107.5, 129.5], [146.5, 158.5], [174, 185]].some(([m, n]) => q > m && q < n)) garis(JT - .06, JT + .06, q, q + 1.5); lukisTepi(H); // jalan tar lain dan kaki lima: pelantepi.js
  // ---- lot 1: petak staf belakang dan depan, satu petak khas bos
  lapis(mPetak, 19.35, a, 9.3, 19.1, .042, 3); lapis(mPetak, b, 32.35, -6.6, 18.4, .042, 3); lapis(mPetak, 19.35, a, -6.5, -3.8, .046, 3); petak(PETAK1.kereta); petak([PETAK1.bos], 2.6, 4.5, mEmasG); for (const [x, z] of PETAK1.motor) garis(x - 1.15, x + 1.15, z - .54, z - .48); garis(28.35, 30.65, 1.32, 1.38);
  papanKhas(kt, H, g, 19.55, -5.1, papanM, kv); jalan(19.25, a, -3.7, 8.4, TN + .045, 3); // halaman depan ruang tetamu
  for (const z of [-3.1, 7.8]) { kon(20.1, z, .95); } for (const z of [-1.2, 5.9]) katil(20.6, z, 1.5, 2.1, 2);
  siram();
  // ======== lot 2: pejabat laman web, dengan gerbang sendiri di sebelah kiri
  const gp = 5.2 / 2 + 1.98; gerbang(GL, 1, -1, 'GENIUS DIGITAL WEB'); gerbang(GB, 1, 1, 'GENIUS DIGITAL WEB'); pagar(X2, GL.z, GL.x - gp, GL.z, 3); pagar(GL.x + gp, GL.z, X3, GL.z, 1); pagar(X3, GL.z, X3, GB.z, 3); pagar(X2, GB.z, GB.x - gp, GB.z, 3); pagar(GB.x + gp, GB.z, X3, GB.z, 1);
  const c = GL.x - 2, d = GL.x + 2; raya(c, d, -16.4, 28.05, 1, { celahA: [[-9.2, -1.6], [3.4, 19.6]], celahB: [[-11, 18.2]] }); lapis(mPetak, d, 83.4, -11, 18.2, .042, 3); lapis(mPetak, 71.2, c, -9.2, -1.6, .042, 3); lapis(mPetak, 71.2, c, 7.5, 19.6, .042, 3); jalan(70.8, c, 3.4, 7.5, TN + .05, 3); petak(PETAK2.kereta); petak([PETAK2.bos], 2.6, 4.5, mEmasG); papanKhas(kt, H, g, 71.06, 8.9, papanM, kv, Math.PI / 2);
  // laluan dari jalan utama ke pintu utama pejabat laman web: melalui bukaan arked dan pagar, terus ke halaman anjung
  jalan(b, 33.6, 3.55, 5.75, TN + .06, 3); jalan(33.6, 38, 3.2, 8.2, TN + .056); for (const z of [1.4, 10]) { katil(36.7, z, 1.5, 2.4, 1); } for (const z of [2.75, 8.65]) kon(36.7, z, .95); lintas(a, b, 3.5, 5.8, 0);
  { const FX = 57.5; jalan(FX - 1, FX + 1, 24.85, 26.6, TN + .055); [40.5, 46.2, 51.8, 63.2, 68.4].forEach((x, i) => katil(x, 25.8, 4.2, 1.3, i)); for (const x of [43.4, 49, 54.6, 60.4, 65.8]) kon(x, 25.8, .85); for (const x of [38, 46, 54, 62, 70]) tl(x, -13.6); [[36.6, -13.4, 4.4], [73.4, -13.2, 4.6], [84.4, -13.2, 4.6], [84.2, 24.6, 4.4], [36.6, 25.4, 4]].forEach(([x, z, h], i) => palma(x, z, h, i)); for (let i = 0; i < 8; i++) hijau(1.9, .7, .5, 84.7, -9.6 + i * 3.4); for (const z of [-8, 0, 8, 16]) tl(84.3, z); tl(72.8, 21.4); tl(81.2, 21.4); [41, 47, 53, 59, 65].forEach((x, i) => pokok(x, -13.7, .8, i % 2)); }
  for (const s of [-1, 1]) { kon(GL.x + s * 3.5, GL.z + 1.9, 1.1);  }
  siram();
  // ======== bahagian kedua: pagar sambungan dan jalan melintang
  pagar(X3, GB.z, X3, 63.6, 1); pagar(29.4, 63.6, X3, 63.6, 1); siram();
  for (let q = 31.2; q < 74; q += 3) garis(q, q + 1.5, 30.44, 30.56);
  // ---- dewan utama: halaman, petak awam
  jalan(b, 35.9, 46, 54, TN + .045, 3); lapis(mPetak, b, 33.2, 34.6, 45, .042, 3); lapis(mPetak, b, 33.2, 57.4, 62.6, .042, 3); petak([[30.5, 36], [30.5, 38.4], [30.5, 40.8], [30.5, 43.2], [30.5, 58.8], [30.5, 61.2]]);
  for (const z of [47, 53]) { tl(29.4, z); katil(32, z < 50 ? 45.9 : 55.7, 4.4, 1.5, z); } [[72.5, 40], [78, 46], [72.8, 53], [79, 59], [82.5, 35.5]].forEach(([x, z], i) => pokok(x, z, 1.05 + r() * .3, i % 3)); for (const x of [40, 47, 54, 61, 68]) { tl(x, 33.9); hijau(3.2, .55, .5, x + 3.4, 34); } for (const x of [41, 50, 59, 68, 77]) pokok(x, 62.4, .8, x % 2);
  papan(34.7, 34.2, 'DEWAN UTAMA', 'Sewaan majlis & program'); siram();
  // ---- sisi masjid: jalan dan laluan pejalan kaki di muka plaza, kemudian tiga baris parkir luas
  for (const v of [117.22, 126.2]) for (let q = v < 120 ? -16.5 : -36.5; q < 20; q += 3) if (v < 120 && (q < PLX - 4.2 || q > PLX + 2.8)) garis(q, q + 1.5, v - .06, v + .06); lapis(mTurap, -17.6, 21.4, 119.4, 124.1, .042, 3); lapis(mTurap, -37.6, 21.4, 128.3, 132.9, .042, 3); const PM = []; for (let i = 0; i < 24; i++) { const x = -36.2 + i * 2.4; for (const v of [121.75, 130.6]) { if (v < 125 && x < -16) continue; PM.push([x, v]); if ((i * 7 + (v < 125 ? 0 : 3)) % 5 < 3) parkir(x, v, (i * 3) % 4 ? 0 : PI); for (const q of [-1, 1]) garis(x + q * 1.2 - .04, x + q * 1.2 + .04, v - 2.25, v + 2.25); } } for (const [v, u] of [[119.45, -17.4], [132.8, -37.4]]) garis(u, 20.2, v - .04, v + .04);
  // pokok di kiri kanan jalan utama dan sekeliling bukit
  for (let z = 31; z < 88; z += 7.2) { if (Math.abs(z - 53) < 10) continue; palma(20.2, z, 4.6, z | 0); tl(21.5, z + 3.6); } for (let z = 36; z < 45; z += 4.4) hijau(.6, .6, 3.4, 29, z); siram();
  // ======== sambungan jalan utama ke belakang: palma, bunga dan lampu di kiri kanan sampai ke jalan raya hadapan
  for (let z = 67; z < 192; z += 8) for (const s of [-1, 1]) { if (s < 0 && (z < 136 || Math.abs(z + 1 - AUD.z) < 13) || s > 0 && z < 163) continue; const x = JT + (s < 0 ? -4.8 : 3.7); palma(x, z, 5, z); if (z < 190) { tl(JT + (s < 0 ? -4.1 : 2.75), z + (s < 0 ? 1.9 : 4)); if (s < 0 || z > 160) katil(x, z + 4.4, 1.5, 3, z); } } siram();
  H.papan = papan; const majuKolam = tapakMasjid(H); siram(); const majuTasik = tapakTasik(H); siram(); tapakAuditorium(H); siram(); tapakIstana(H); siram(); tapakAsrama(H); tapakPengawal(H);
  // pokok di luar pagar
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; const X = r(), Z = r(); if (s > 0) pokok(89 + X * 16, 4 + Z * 56, 1 + r() * .7, i % 7 === 0 ? 1 : i % 3 ? 0 : 2); } for (let i = 0; i < 34; i++) pokok(-76 + i * 5.7, 231.4, 1 + (i % 3) * .1, i % 5 === 0 ? 1 : i % 3 ? 0 : 2); siram(); H.kt = kt; const luar = tapakLuar(H, bahan); siram(); const menara = tapakMenara(H, bahan);
  // garisan jalan digabung ikut warna
  for (const [m, L] of Gs) { const P = []; for (const [x1, x2, z1, z2] of L) { const y = TN + .078; P.push(x1, y, z2, x2, y, z2, x2, y, z1, x1, y, z2, x2, y, z1, x1, y, z1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); const M = new T.Mesh(G, m); M.receiveShadow = true; g.add(M); }
  // ---- kereta pelawat yang memang diletakkan di parkir awam
  return { gapura: H.gapuraDaun, bahan, papanM, petakMasjid: PM, istanaL: H.istanaL, lalu: luar.LL, rumah: luar.rumah, menara, suasana: (s, w) => { luar.suasana(s, w); menara.suasana(s); }, maju: (dt, t, K) => { luar.LL.maju(dt, K); majuKolam(H.t2 = (H.t2 || 0) + dt); majuTasik(H.t2); H.majuCCTV(dt); return H.istanaL.maju(dt, t); } };
}
const PLX = -10.1;
// papan "PARKIR KHAS BOS"
function papanKhas(kt, H, g, x, z, papanM, kv, ry = 0) { kt(.09, 1.5, .09, x, H.TN, z, H.NILA); const m = new T.Mesh(new T.PlaneGeometry(1.1, .52), new T.MeshBasicMaterial({ map: kv(512, 242, (c, w, h) => { c.fillStyle = '#5a1f33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0c64f'; c.lineWidth = 9; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ffe9b0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 104px Montserrat'; c.fillText('BOS', w / 2, 96); c.font = '600 44px Montserrat'; c.fillText('PARKIR KHAS', w / 2, 186); }) })); m.position.set(x + Math.sin(ry) * .06, 1.62, z + Math.cos(ry) * .06); m.rotation.y = ry; const q = m.clone(); q.position.set(x - Math.sin(ry) * .06, 1.62, z - Math.cos(ry) * .06); q.rotation.y = ry + Math.PI; g.add(m, q); papanM.push(m.material); }
