// Rumah pengawal di setiap pintu istana, gerbang parkir dan tiang CCTV besar di semua pintu kompleks. Polisnya dalam pengawal.js.
import { limpahIstana } from './limpah.js';
import * as T from 'three';
import { toon } from './gaya.js';
import { TAPAK_IST, ZI, ISTD } from './pelantepi.js';
import { warnai, ktk, sld, mesh, kanvas } from './zon.js';
import { gapura } from './gapura.js';
import { kubahEmas, cincin } from './auditorium.js';
const PI = Math.PI, V = () => new T.Vector3(), KRIM = '#f6dfb2', KRIM2 = '#ecca90', PUTIH = '#fff3da', EMAS = '#e8ae35', NILA = '#143a9c', HITAM = '#1b1d26';
const T0 = TAPAK_IST, XS = T0.x1 + ISTD.pintu, XP = T0.x1 + ISTD.lot.m;
// [x, z, arah tingkap hadapan]
export const RUMAH_PENGAWAL = [[35.4, ZI - 5.05, -PI / 2], [35.4, ZI + 5.05, -PI / 2], [XS + 4.15, T0.z1 + 1.55, PI], [XS + 4.35, T0.z2 - 1.55, 0], [XP - 8.4, T0.z2 - 1.6, 0]];
// tiang CCTV: [x, z, arah]
export const CCTV = [[32.4, ZI - 6.65, -PI / 2], [32.4, ZI + 6.65, -PI / 2], [XS + 6.1, T0.z1 + .95, PI], [XS - 3.9, T0.z2 - .9, 0], [XP + 7.6, T0.z2 - 1, 0], [30.0, -14.4, PI], [30.0, 25.9, 0], [81.2, -14.4, PI], [81.2, 25.9, 0], [18.4, 43.4, PI / 2], [-175.2, 61.2, -PI / 2], [17.6, 189.9, PI / 2], [72.7, 162.4, PI]];

export function tapakPengawal(H) {
  const { TN, g } = H, mS = H.mIst ??= limpahIstana(toon({ vertexColors: true, roughness: .5 }), .6), S = [], K = [], M = [], papan = [];
  // ---- gerbang parkir: lengkung sama seperti gerbang hadapan, palang automatik sentiasa terangkat bila kereta bos keluar masuk
  gapura(H, XP, T0.z2, 0, 'ISTANA GENIUS DIGITAL', 1.25, false);
  for (const s of [-1, 1]) { const x = XP + s * 3.75, z = T0.z2 - 2.1; ktk(S, .42, 1.05, .42, x, TN, z, NILA); ktk(S, .5, .08, .5, x, TN + 1.05, z, EMAS); for (let i = 0; i < 7; i++) { const G = new T.BoxGeometry(.1, .44, .07); G.translate(0, .22 + i * .44, 0); G.rotateZ(-s * -.13); G.translate(x, TN + .9, z + .25); warnai(G, i % 2 ? '#ffffff' : '#d8323c', S); } }
  // ---- rumah pengawal: dinding krim, cermin keliling, meja monitor, kubah nila
  for (const [x0, z0, ry] of RUMAH_PENGAWAL) {
    const c = Math.cos(ry), s = Math.sin(ry), q = (L, w, h, d, a, y, b, w2) => ktk(L, w, h, d, x0 + a * c + b * s, TN + y, z0 - a * s + b * c, w2, ry), B = 2.1;
    q(S, B + .3, .16, B + .3, 0, 0, 0, KRIM2); q(S, B, .92, .12, 0, .16, B / 2 - .06, KRIM); for (const k of [-1, 1]) q(S, .12, .92, B - .24, k * (B / 2 - .06), .16, 0, KRIM); q(S, B, .1, .2, 0, 1.08, B / 2 - .06, PUTIH); for (const k of [-1, 1]) { q(S, .2, .1, B - .24, k * (B / 2 - .06), 1.08, 0, PUTIH); q(S, .05, .5, 1.2, k * (B / 2 + .005), .36, 0, NILA); } q(S, 1.5, .5, .05, 0, .36, B / 2 + .005, NILA); for (const k of [-1, 1]) q(S, .035, .54, .06, k * .78, .34, B / 2 + .01, EMAS);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { q(S, .2, 2.5, .2, a * (B / 2 - .1), .16, b * (B / 2 - .1), KRIM); q(S, .26, .1, .26, a * (B / 2 - .1), 2.5, b * (B / 2 - .1), EMAS); }
    q(S, .6, 2.36, .12, -.72, .16, -B / 2 + .06, KRIM); q(S, .3, 2.36, .12, .86, .16, -B / 2 + .06, KRIM); q(S, B, .34, .12, 0, 2.28, -B / 2 + .06, KRIM); // belakang: bukaan pintu
    q(K, B - .4, 1.32, .03, 0, 1.18, B / 2 - .08, '#bfe4f4'); for (const k of [-1, 1]) q(K, .03, 1.32, B - .4, k * (B / 2 - .08), 1.18, 0, '#bfe4f4');
    q(S, B + .5, .16, B + .5, 0, 2.62, 0, PUTIH); q(S, B + .6, .08, B + .6, 0, 2.78, 0, EMAS); q(S, B + .1, .3, B + .1, 0, 2.86, 0, KRIM); q(S, B + .25, .09, B + .25, 0, 3.16, 0, PUTIH); sld(S, .86, .9, .2, x0, TN + 3.25, z0, PUTIH, 28); cincin(S, .87, .05, x0, TN + 3.46, z0); kubahEmas(S, .82, x0, TN + 3.46, z0, NILA, 10, .95);
    // dalam: meja, tiga monitor CCTV, kerusi
    q(S, 1.6, .06, .5, 0, .92, .62, '#8a5a34'); q(S, 1.5, .76, .06, 0, .16, .5, '#6f4527'); for (const [a, t] of [[-.5, .25], [0, 0], [.5, -.25]]) { q(S, .44, .3, .035, a, 1.03, .7, HITAM); q(M, .4, .25, .012, a, 1.055, .676, '#7fd0ff'); } q(S, .46, .07, .46, 0, .55, -.05, NILA); q(S, .46, .5, .07, 0, .62, -.27, NILA); q(S, .07, .4, .07, 0, .16, -.05, HITAM);
    q(M, 1.3, .03, 1.3, 0, 2.58, 0, '#fff4d2');
    papan.push([x0 + s * (B / 2 + .27), TN + 2.55, z0 + c * (B / 2 + .27), ry]); H.ML.tambah(x0, TN + 2.35, z0, { besar: 3, tanah: TN + .2, warna: '#fff0c8' });
  }
  // ---- tiang CCTV besar: tiang nila bergelang emas, dua lengan, kotak kawalan
  const plat = []; for (const [x, z, ry] of CCTV) {
    const c = Math.cos(ry), s = Math.sin(ry), q = (w, h, d, a, y, b, w2) => ktk(S, w, h, d, x + a * c + b * s, TN + y, z - a * s + b * c, w2, ry); q(.62, .22, .62, 0, 0, 0, KRIM2); sld(S, .13, .19, .7, x, TN + .22, z, HITAM, 16); sld(S, .075, .115, 4.7, x, TN + .9, z, NILA, 16); for (const y of [.92, 2.9, 5.45]) sld(S, .13, .13, .09, x, TN + y, z, EMAS, 16); q(1.9, .09, .09, 0, 5.3, 0, NILA); for (const k of [-1, 1]) { q(.09, .16, .09, k * .86, 5.16, 0, HITAM); const a = [k * .5, .36], G = new T.CylinderGeometry(.025, .025, .5, 8); G.rotateZ(k * .8); G.translate(k * .22, 5.15, 0); G.rotateY(ry); G.translate(x, TN, z); warnai(G, EMAS, S); }
    q(.34, .46, .2, 0, 1.35, .17, '#c9ced8'); q(.26, .06, .02, 0, 1.68, .275, NILA); { const G = new T.SphereGeometry(.15, 18, 12); G.translate(x, TN + 5.62, z); warnai(G, '#e7ebf2', S); } plat.push([x + s * .14, TN + 2.35, z + c * .14, ry]);
  }
  g.add(mesh(S, mS)); { const m = new T.Mesh(mesh(K, mS).geometry, H.mCermin ??= toon({ vertexColors: true, transparent: true, opacity: .3, roughness: .1, depthWrite: false })); m.renderOrder = 3; g.add(m); g.add(mesh(M, new T.MeshBasicMaterial({ vertexColors: true }), false)); }
  const tanda = (L, w, h, map) => { const P = L.map(([x, y, z, ry]) => { const G = new T.PlaneGeometry(w, h); G.rotateY(ry); G.translate(x, y, z); return G; }), Q = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) Q.setAttribute(k, new T.Float32BufferAttribute(P.flatMap(G => [...G.attributes[k].array]), P[0].attributes[k].itemSize)); Q.setIndex(P.flatMap((G, i) => [...G.index.array].map(k => k + i * 4))); const m = new T.Mesh(Q, new T.MeshBasicMaterial({ map })); g.add(m); };
  const lukis = (a, b) => (c, w, h) => { c.fillStyle = '#143477'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0c64f'; c.lineWidth = h * .05; c.strokeRect(h * .06, h * .06, w - h * .12, h * .88); c.fillStyle = '#fff6da'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * (b ? .36 : .5)}px Montserrat`; c.fillText(a, w / 2, h * (b ? .36 : .53), w * .88); if (b) { c.font = `800 ${h * .19}px Montserrat`; c.fillText(b, w / 2, h * .72, w * .88); } };
  tanda(papan, 1.7, .34, kanvas(1024, 205, lukis('PENGAWAL'))); tanda(plat, .72, .36, kanvas(512, 256, lukis('CCTV', 'RAKAMAN 24 JAM')));
  // ---- kepala kamera: badan putih, tudung, kanta, lampu merah. Berpaling perlahan ke kiri dan kanan
  const L = []; ktk(L, .3, .28, .74, 0, -.42, .1, '#eef1f6'); ktk(L, .36, .04, .92, 0, -.13, .16, '#c9ced8'); { const G = new T.CylinderGeometry(.115, .115, .1, 18); G.rotateX(PI / 2); G.translate(0, -.28, .5); warnai(G, HITAM, L); const q = new T.SphereGeometry(.085, 14, 10); q.scale(1, 1, .5); q.translate(0, -.28, .55); warnai(q, '#2b5fd0', L); const l = new T.SphereGeometry(.03, 8, 6); l.translate(.1, -.38, .48); warnai(l, '#ff2a2a', L); } ktk(L, .08, .2, .08, 0, -.16, -.05, HITAM);
  const kep = new T.InstancedMesh(mesh(L, mS).geometry, mS, CCTV.length * 2), m4 = new T.Matrix4(), qt = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), p = V(), satu = new T.Vector3(1, 1, 1); kep.castShadow = true; g.add(kep); let t = 0;
  const pusing = () => { CCTV.forEach(([x, z, ry], i) => { for (const k of [0, 1]) { const a = k ? .86 : -.86; e.set(.34, ry + (k ? .5 : -.5) + Math.sin(t * .28 + i * 1.7 + k * 2.1) * .75, 0); qt.setFromEuler(e); p.set(x + a * Math.cos(ry), TN + 5.2, z - a * Math.sin(ry)); kep.setMatrixAt(i * 2 + k, m4.compose(p, qt, satu)); } }); kep.instanceMatrix.needsUpdate = true; }; pusing(); kep.computeBoundingSphere(); H.majuCCTV = dt => { t += dt; pusing(); };
}

