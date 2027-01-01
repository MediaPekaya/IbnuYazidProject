// Penghuni bandar: orang keluar masuk rumah ikut pintu, berjalan di kaki lima, melintas bila jalan selamat, beli barang di kedai dan gerai,
// balik menjinjing beg, singgah rumah jiran, duduk di bangku taman, dan berehat di pantai. Bukan agent OpenBot dan tidak menghantar mesej.
// Simulasi hanya untuk kawasan yang sedang dilihat; lukisan oleh ramai.js.
import * as T from 'three';
import { aset } from './aset.js';
import { Ramai } from './ramai.js';
import { KLIP } from './rangka.js';
import { XG, ZG, SJ, adaJalan, laluan } from './pelankota.js';
import { garisPantai, tinggiPantai, MULA } from './pantai.js';
import { lorek } from './geo2d.js';
import { jamDinding } from './masa.js';
import { cuaca } from './suasana.js';
import { batu } from './gaya.js';
const PI = Math.PI, YK = .1, HH = .86, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), r = (a, b) => a + Math.random() * (b - a), pilih = L => L[Math.floor(Math.random() * L.length)], beza = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), T3 = 1.4, LAJU = KLIPV => KLIPV * HH;
// pintu setiap jenis rumah: p = [x, y, z muka, lebar, tinggi, warna daun], jalan = laluan dari pintu ke luar pagar (ruang rumah, z 0 = pagar)
const RUMAH = {
  0: { p: [2.4, .1, -7.75, 1.3, 2.5, '#5f3a22'], j: [[2.4, .1, -7.4], [2.7, .09, -5.9], [2.9, .05, -1.5], [6.6, .09, -.9], [6.8, 0, .6]] },
  1: { p: [0, .45, -8.35, 1.7, 2.4, '#6b3b1f'], j: [[0, .45, -8], [0, .4, -5.1], [0, .1, -4.1], [-2.9, .05, -3.3], [-3.2, .09, -.8], [-3.3, 0, .6]] },
  2: { p: [0, .4, -7.75, 1.9, 2.7, '#4a2c1a'], j: [[0, .4, -7.4], [.1, .4, -5.6], [.35, .4, -4.55], [.9, .05, -4], [1.7, .09, -2.9], [1.75, 0, .6]] },
  3: { p: [1.6, .1, -8.75, 1.4, 2.5, '#6b3b1f'], j: [[1.7, .1, -8.4], [2.7, .09, -7.9], [6.6, .09, -7.5], [6.85, .09, -5], [6.85, 0, .6]] },
  4: { p: [2.2, .1, -8.15, 1.5, 2.4, '#6f4226'], j: [[2.2, .1, -7.8], [2, .25, -6.2], [1.5, .05, -4.7], [-3, .09, -3.2], [-3.3, 0, .6]] },
  t: { p: [1.85, .1, -5.84, 1.0, 2.25, '#5d3d28'], j: [[1.85, .1, -5.4], [1.9, .1, -3.4], [1.95, .1, -.6], [1.95, 0, .6]] },
  kampung: { p: [0, 1.82, -7.74, 1.1, 2.13, '#4a2f1b'], j: [[0, 1.82, -7.4], [0, 1.82, -5.75], [0, .1, -3.75], [0, 0, -2], [0, 0, .5]] },
  kampung2: { p: [1, .35, -6.22, 1.1, 2.25, '#5a3822'], j: [[1, .35, -5.9], [1, .35, -2.7], [1, .05, -2.1], [1, 0, .5]] },
  p: { p: [0, .02, -4.84, 1.6, 2.5, '#56606c'], j: [[0, 0, -4.4], [0, 0, -2], [0, 0, 1]] },
  kedai: { p: [1.975, .18, -8.27, 1.25, 2.5, '#5a6672'] },
};
const WARNA = ['#ffffff', '#fff3e2', '#e9f1ff', '#ffe6e0', '#e6f3e4', '#f4e9ff', '#d9e6f2', '#f7e2c4', '#e2d6cc', '#cfe0dc'].map(c => new T.Color(c)).map(c => [c.r, c.g, c.b]);
const ruang = (x, z, ry, a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)];

// ---- kaki lima: gelang di setiap blok, disambung oleh lintasan di simpang
function rangkaianKaki(kota) {
  const B = kota.blok.filter(b => b.P && b.senarai); for (const b of B) { const R = 5 - T3; b.gelang = laluan((q => [...q, q[0]])(lorek([[b.x1 + T3, b.z1 + T3, R], [b.x2 - T3, b.z1 + T3, R], [b.x2 - T3, b.z2 - T3, R], [b.x1 + T3, b.z2 - T3, R]], true, 7))); b.lintas = []; }
  const di = (x, z) => B.find(b => x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2), N = [];
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) for (const [dx, dz, ada] of [[1, 0, adaJalan('m', i, j)], [-1, 0, adaJalan('m', i - 1, j)], [0, 1, adaJalan('t', i, j)], [0, -1, adaJalan('t', i, j - 1)]]) { if (!ada) continue; const x = XG[i] + dx * 10.05, z = ZG[j] + dz * 10.05, u = SJ + T3, a = di(x + dz * u, z + dx * u), b = di(x - dz * u, z - dx * u); if (!a || !b || a === b) continue; const L = { x, z, dx, dz }, na = { b: a, p: [x + dz * u, z + dx * u], L }, nb = { b, p: [x - dz * u, z - dx * u], L }; na.lain = nb; nb.lain = na; for (const n of [na, nb]) { n.s = n.b.gelang.dekat(...n.p).s; n.id = N.length; N.push(n); n.b.lintas.push(n); } }
  return { B, N };
}
const jarakG = (g, a, b) => { const d = Math.abs(a - b) % g.L; return Math.min(d, g.L - d); };
// titik sepanjang gelang dari s1 ke s2 melalui arah yang dekat
function lengkok(g, s1, s2) { const P = [], L = g.L; let d = ((s2 - s1) % L + L) % L; if (d > L / 2) d -= L; const n = Math.max(1, Math.ceil(Math.abs(d) / 2)), o = {}; for (let i = 0; i <= n; i++) { g.p(((s1 + d * i / n) % L + L) % L, o); P.push([o.x, YK, o.z, .42]); } return P; }
// laluan antara dua titik kaki lima: senarai { P } (jalan kaki) dan { L, ke } (melintas)
function cariLaluan(K, bA, sA, bB, sB, had = 700) {
  if (bA === bB) return [{ P: lengkok(bA.gelang, sA, sB) }]; const D = new Map(), dari = new Map(), dah = new Set(), Q = []; for (const n of bA.lintas) { D.set(n, jarakG(bA.gelang, sA, n.s)); Q.push(n); } let akhir = null, bt = had;
  while (Q.length) { let i = 0; for (let k = 1; k < Q.length; k++) if (D.get(Q[k]) < D.get(Q[i])) i = k; const n = Q.splice(i, 1)[0], d = D.get(n); if (d >= bt) break; if (dah.has(n)) continue; dah.add(n); const m = n.lain, dm = d + 16; if (dah.has(m)) continue; dah.add(m); dari.set(m, n); if (m.b === bB) { const t = dm + jarakG(bB.gelang, m.s, sB); if (t < bt) { bt = t; akhir = m; } } for (const q of m.b.lintas) if (!dah.has(q)) { const t = dm + jarakG(m.b.gelang, m.s, q.s); if (t < (D.get(q) ?? 1e9)) { D.set(q, t); q.dari = m; dari.set(q, m); Q.push(q); } } }
  if (!akhir) return null; const J = []; let m = akhir, s = sB; for (;;) { J.unshift({ P: lengkok(m.b.gelang, m.s, s) }); const n = dari.get(m); J.unshift({ L: n.L, dari: n.p, ke: m.p }); const q = dari.get(n); if (!q || q === m) { J.unshift({ P: lengkok(bA.gelang, sA, n.s) }); return J; } s = n.s; m = q; }
}

export async function binaPenghuni(W, sc, orang, { ringan = 0, rupa, rehat, siap } = {}) {
  const kota = W.pj.bandar.kota, lalu = W.pj.bandar.istana.luar.lalu; if (!kota) return; const g = new T.Group(); g.name = 'penghuni'; sc.add(g); const K = rangkaianKaki(kota), BIL = ringan ? 20 : 64, DEKAT = ringan ? 11 : 24, JAUH = ringan ? 95 : 175, RZ = ringan ? 90 : 165, R = new Ramai(g, BIL);
  // ---- tempat: pintu rumah, kedai, gerai, bangku, pantai
  const P_ = { pintu: [], kedai: [], gerai: [], bangku: [], pantai: [] };
  for (const b of K.B) { const S = b.senarai, daftar = (x, z, ry, k, a0 = 0) => { const q = RUMAH[k], [px, pz] = ruang(x, z, ry, a0 + q.p[0], q.p[2]), jl = q.j.map(([a, y, c]) => { const [X, Z] = ruang(x, z, ry, a0 + a, c); return [X, YK + y, Z, 0]; }); const t = jl[jl.length - 1], e = b.gelang.dekat(t[0], t[2]); if (e.d > 5) return null; return { b, s: e.s, x: px, z: pz, y: YK + q.p[1], ry, q, jl }; };
    for (const [x, z, ry, k] of S.pintu || []) { const kk = k === 'k' ? (S.r.find(a => Math.hypot(a[1] - x, a[3] - z) < .1)?.[0] || 'kampung') : k; if (!RUMAH[kk]) continue; const d = daftar(x, z, ry, kk); if (d) { d.rumah = 1; P_.pintu.push(d); } }
    for (const [x, z, ry, q] of S.kedai || []) { if (q == null) continue; const o = -19.5 + q * 6.5 + 3.25, xp = o + 1.975; let bt = -16.5; for (let j = 0; j < 12; j++) { const a = -16.5 + j * 3, tiang = Math.min(...Array.from({ length: 7 }, (_, i) => Math.abs(a + 19.5 - i * 6.5))); if (tiang > .7 && Math.abs(a - xp) < Math.abs(bt - xp)) bt = a; } const rel = a => a - o, pt = (a, c, y) => { const [X, Z] = ruang(x, z, ry, rel(a), c + 7); return [X, YK + y, Z, 0]; }, jl = [pt(xp, -7.8, .18), pt(xp, -7.2, .18), pt(bt, -6.9, .18), pt(bt, -5.5, .18), pt(bt, -5.2, 0), pt(bt, .6, 0)], t = jl[jl.length - 1], e = b.gelang.dekat(t[0], t[2]); if (e.d > 5) continue; const [px, pz] = ruang(x, z, ry, 1.975, -1.27); P_.kedai.push({ b, s: e.s, x: px, z: pz, y: YK + .18, ry, q: RUMAH.kedai, jl }); }
    for (const [k, x, y, z, ry] of S.r) { if (k.startsWith('gerai')) P_.gerai.push({ b, x, y, z, ry }); if (k === 'bangku') P_.bangku.push({ b, x, y, z, ry }); } }
  for (const b of kota.blok) if (!b.P && b.senarai) for (const [k, x, y, z, ry] of b.senarai.r) { if (k.startsWith('gerai')) P_.gerai.push({ b, x, y, z, ry }); else if (k.startsWith('payung')) for (const s of [-1, 1]) P_.pantai.push({ x: ruang(x, z, ry, s * 1.05, .78)[0], z: ruang(x, z, ry, s * 1.05, .78)[1], y, ry }); else if (k === 'bangku') P_.bangku.push({ b, x, y, z, ry }); }
  // ---- halangan di kaki lima
  const PETAK = new Map(), kunci = (x, z) => Math.floor(x / 4) * 4096 + Math.floor(z / 4), isi = (x, z, j) => { const k = kunci(x, z); (PETAK.get(k) || PETAK.set(k, []).get(k)).push([x, z, j]); }; for (const [x, z] of kota.lampuJalan || []) isi(x, z, .12); for (const b of kota.blok) for (const [j, x, , z, s] of b.senarai?.pokok || []) isi(x, z, /pokok|tua|sakura|palma|cemara/.test(j) ? .18 * s : .42 * s);
  const halangan = (x, z, f) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of PETAK.get(kunci(x + i * 4, z + j * 4)) || []) f(q); };

  // ---- pintu yang terbuka: ruang dalam rumah dan daun pintu berengsel
  const nP = 12, gr = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), a = x.createLinearGradient(0, 0, 0, 256); a.addColorStop(0, '#6b5138'); a.addColorStop(.62, '#8d6d4b'); a.addColorStop(.7, '#4b3523'); a.addColorStop(1, '#8a633f'); x.fillStyle = a; x.fillRect(0, 0, 128, 256); x.fillStyle = '#2e2118'; x.fillRect(34, 62, 60, 118); const b = x.createRadialGradient(64, 96, 4, 64, 96, 74); b.addColorStop(0, 'rgba(255,214,150,.95)'); b.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = b; x.fillRect(0, 0, 128, 256); for (const [u, v] of [[0, 1], [128, -1]]) { const s = x.createLinearGradient(u, 0, u + v * 34, 0); s.addColorStop(0, 'rgba(20,12,8,.85)'); s.addColorStop(1, 'rgba(20,12,8,0)'); x.fillStyle = s; x.fillRect(0, 0, 128, 256); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const mGr = new T.MeshBasicMaterial({ map: gr, color: '#8a8078' }), iG = new T.InstancedMesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), mGr, nP), iD = new T.InstancedMesh(new T.BoxGeometry(1, 1, .045).translate(.5, .5, .024), batu({ color: '#ffffff', roughness: .55 }), nP), iT = new T.InstancedMesh(new T.SphereGeometry(.035, 8, 6), batu({ color: '#d9b45c', roughness: .3, metalness: .6 }), nP); iD.castShadow = true; for (const q of [iG, iD, iT]) { q.count = 0; q.frustumCulled = false; q.userData.gerak = 1; g.add(q); } iD.setColorAt(0, new T.Color());
  const BUKA = new Set(), m4 = new T.Matrix4(), m5 = new T.Matrix4(), q4 = new T.Quaternion(), Y = V(0, 1, 0), v1 = V(), v2 = V(), wr = new T.Color();
  const lukisPintu = dt => { let n = 0; for (const d of BUKA) { d.a = (d.a || 0) + ((d.minta > 0 ? 1 : 0) - (d.a || 0)) * Math.min(1, dt * 4.5); if (d.minta > 0) d.minta -= dt; else if (d.a < .012) { d.a = 0; BUKA.delete(d); continue; } if (n >= nP) continue; const [, , , w, h, c] = d.q.p; q4.setFromAxisAngle(Y, d.ry); iG.setMatrixAt(n, m4.compose(v1.set(d.x, d.y, d.z), q4, v2.set(w, h, 1))); const [hx, hz] = ruang(d.x, d.z, d.ry, -w / 2, .015); q4.setFromAxisAngle(Y, d.ry - d.a * 1.75); iD.setMatrixAt(n, m4.compose(v1.set(hx, d.y + .01, hz), q4, v2.set(w, h - .02, 1))); iD.setColorAt(n, wr.set(c)); iT.setMatrixAt(n, m5.makeTranslation(w - .1, 1.02, .075).premultiply(m4.compose(v1, q4, v2.set(1, 1, 1)))); n++; } for (const q of [iG, iD, iT]) { q.count = n; if (n) q.instanceMatrix.needsUpdate = true; } if (n) iD.instanceColor.needsUpdate = true; };
  const buka = (d, s = 1.6) => { d.minta = Math.max(d.minta || 0, s); BUKA.add(d); };
  // beg yang dijinjing selepas membeli
  const BEG = (() => { const mk = (w, h, d) => { const b = new T.BoxGeometry(w, h, d, 2, 3, 2), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) * (1 - t * .25)); p.setZ(i, p.getZ(i) * (1 - t * .55)); } b.translate(0, -h / 2 - .16, 0); b.computeVertexNormals(); return b; }, im = new T.InstancedMesh(mk(.3, .32, .15), batu({ color: '#ffffff', roughness: .7 }), BIL), tl = new T.InstancedMesh(new T.TorusGeometry(.085, .007, 5, 14, PI).translate(0, -.17, 0).scale(1, 1.9, 1).translate(0, .15, 0), batu({ color: '#efe9dc', roughness: .7 }), BIL); for (const q of [im, tl]) { q.count = 0; q.frustumCulled = false; q.castShadow = true; q.userData.gerak = 1; g.add(q); } im.setColorAt(0, new T.Color()); return { im, tl, w: ['#c98b4a', '#f4f4f0', '#d94f45', '#3f7fb5', '#e7c35a', '#5f9a5c'].map(c => new T.Color(c)) }; })();
  const lukisBeg = () => { let n = 0; for (const o of O) { if (!o.ada || !o.tampak || o.beg == null || o.klip === 'duduk') continue; R.tangan(o, v1); q4.setFromAxisAngle(Y, o.r + PI / 2); m4.compose(v1, q4, v2.setScalar(1)); BEG.im.setMatrixAt(n, m4); BEG.tl.setMatrixAt(n, m4); BEG.im.setColorAt(n++, BEG.w[o.beg % 6]); } for (const q of [BEG.im, BEG.tl]) { q.count = n; if (n) q.instanceMatrix.needsUpdate = true; } if (n) BEG.im.instanceColor.needsUpdate = true; };

  // ---- orang
  const pejalan = lalu.pejalan = new Set(), O = [];
  class Orang {
    constructor(i) { this.i = i; this.pos = V(); this.position = this.pos; this.r = 0; this.ada = false; this.klip = 'dengar'; this.klip0 = null; this.t = this.t0 = 0; this.pudar = 1; this.kadar = 1; this.lama = .3; this.u = 0; this.warna = WARNA[0]; this.skala = 1; this.beg = null; }
    main(k, kadar = 1, lama = .3) { if (this.M.tenang && /^(cakap|gelak)/.test(k)) k = 'tunggu'; /* selendang panjang: tangan tidak diangkat */ this.kadar = kadar; if (this.klip === k) return; this.klip0 = this.klip; this.t0 = this.t; this.klip = k; this.t = k === 'dengar' || k === 'tunggu' ? r(0, 6) : 0; this.pudar = 0; this.lama = lama; }
    hidup(gen) { this.M = R.model[(this.i * 7 + (this.no = (this.no || 0) + 1) * 3) % R.model.length]; this.warna = pilih(WARNA); this.skala = r(.955, 1.035); this.langkah = r(.94, 1.12); this.lorong = r(-.26, .26); this.beg = null; this.gen = gen; this.ada = true; this.u = 0; this.klip = 'dengar'; this.klip0 = null; this.pudar = 1; this.kadar = 1; }
    mati() { this.ada = false; this.gen = null; pejalan.delete(this); this.tempat && (this.tempat.guna = null); this.tempat = null; }
    maju(dt) { if (this.gen) { let d = false; try { d = this.gen.next(dt).done; } catch (e) { console.warn('penghuni', e); d = true; } if (d) { this.mati(); return; } } this.t += dt * this.kadar; if (this.pudar < 1) this.pudar = Math.min(1, this.pudar + dt / this.lama); }
    *tunggu(s) { while (s > 0) s -= yield; }
    *pusing(y) { let d; while (Math.abs(d = beza(this.r, y)) > .04) { const dt = yield; this.r += Math.sign(d) * Math.min(Math.abs(d), dt * (1.2 + Math.abs(d) * 2.4)); } }
    // ikut garis P = [x, y, z, lebar lorong]
    *jalan(P, { mula = 0 } = {}) {
      if (P.length < 2) return; const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); const L = S[S.length - 1]; let s = mula, i = 0, laju = .4, tb = 0, ut = this.lorong; const di = (x, o) => { x = Math.max(0, Math.min(L, x)); let j = Math.max(0, i - 1); while (j < P.length - 2 && S[j + 1] < x) j++; const t = (x - S[j]) / (S[j + 1] - S[j] || 1), a = P[j], b = P[j + 1], l = S[j + 1] - S[j] || 1; o.x = a[0] + (b[0] - a[0]) * t; o.y = a[1] + (b[1] - a[1]) * t; o.z = a[2] + (b[2] - a[2]) * t; o.l = a[3] + (b[3] - a[3]) * t; o.dx = (b[0] - a[0]) / l; o.dz = (b[2] - a[2]) / l; o.j = j; return o; }, a = {}, k = {};
      if (mula) { di(mula, a); this.pos.set(a.x, a.y, a.z); this.r = Math.atan2(a.dx, a.dz); } this.main('jalan', this.langkah, .28);
      while (s < L - .12) {
        const dt = yield; di(s, k); i = k.j; di(s + .75, a); let tahan = 1; if ((tb -= dt) < 0) { tb = .18; ut = this.lorong * Math.min(1, a.l / .4); const nx = k.dz, nz = -k.dx; /* kiri arah jalan */
          const elak = (x, z, j, orang) => { const ex = x - this.pos.x, ez = z - this.pos.z, f = ex * k.dx + ez * k.dz; if (f < -.25 || f > 2.3) return; const lat = (x - k.x) * nx + (z - k.z) * nz, had = j + .3; if (Math.abs(ut - lat) < had) { const kiri = lat + had, kanan = lat - had; let p = orang ? kiri : Math.abs(kiri - ut) < Math.abs(kanan - ut) ? kiri : kanan; if (Math.abs(p) > Math.max(.62, a.l + .2)) p = p === kiri ? kanan : kiri; if (Math.abs(p) <= Math.max(.8, a.l + .35)) ut = p; else if (orang && f < .8) tahan = .15; } };
          for (const o of O) if (o !== this && o.ada && Math.abs(o.pos.x - this.pos.x) + Math.abs(o.pos.z - this.pos.z) < 3.2 && Math.abs(o.pos.y - this.pos.y) < 1.2) elak(o.pos.x, o.pos.z, .28, 1); halangan(this.pos.x, this.pos.z, q => elak(q[0], q[1], q[2], 0)); }
        this.u += (ut - this.u) * Math.min(1, dt * 2.6); const tx = a.x + a.dz * this.u, tz = a.z - a.dx * this.u, d = beza(this.r, Math.atan2(tx - this.pos.x, tz - this.pos.z)); this.r += Math.sign(d) * Math.min(Math.abs(d), dt * (1 + Math.abs(d) * 3.4)); laju += ((s > L - .7 ? .6 : 1) * Math.max(.1, Math.cos(d)) * tahan - laju) * Math.min(1, dt * 4); this.kadar = this.langkah * Math.max(.4, laju); const v = KLIP.jalan.v * HH * this.skala * this.langkah * laju * dt; this.pos.x += Math.sin(this.r) * v; this.pos.z += Math.cos(this.r) * v;
        s = Math.max(s, s + (Math.sin(this.r) * k.dx + Math.cos(this.r) * k.dz) * v); const nx = k.dz, nz = -k.dx, lat = (this.pos.x - k.x) * nx + (this.pos.z - k.z) * nz, lebih = lat - Math.max(-1, Math.min(1, lat)); this.pos.x -= nx * lebih * Math.min(1, dt * 5); this.pos.z -= nz * lebih * Math.min(1, dt * 5); this.pos.y += (k.y - this.pos.y) * Math.min(1, dt * 14);
      }
    }
    diam(k = Math.random() < .5 ? 'dengar' : 'tunggu') { this.main(k, 1, .35); }
    *melintas({ L, dari, ke }) {
      const y = Math.atan2(ke[0] - dari[0], ke[1] - dari[1]), sx = ke[0] - dari[0], sz = ke[1] - dari[1], l = Math.hypot(sx, sz), t = 1.05 / l; yield* this.jalan([[this.pos.x, this.pos.y, this.pos.z, 0], [dari[0] + sx * t, YK, dari[1] + sz * t, 0]]); this.diam('dengar'); yield* this.pusing(y); let h = r(.4, 1); while (h > 0 || !selamat(L)) h -= yield; pejalan.add(this); const q = (f, yy) => [dari[0] + sx * f, yy, dari[1] + sz * f, .3]; try { yield* this.jalan([[this.pos.x, YK, this.pos.z, 0], q(1.5 / l, -.01), q(1 - 1.5 / l, -.01), q(1 - 1.1 / l, YK), q(1, YK)]); } finally { pejalan.delete(this); }
    }
    *ikut(J, mula) { for (const [i, q] of J.entries()) { if (q.L) yield* this.melintas(q); else { const P = q.P, a = P[0]; if (!mula && Math.hypot(a[0] - this.pos.x, a[2] - this.pos.z) > .3) P.unshift([this.pos.x, this.pos.y, this.pos.z, 0]); yield* this.jalan(P, { mula: !i && mula ? mula : 0 }); } } }
    *keluarPintu(d) { const P = d.jl, [x, z] = ruang(d.x, d.z, d.ry, 0, -.75); this.pos.set(x, P[0][1], z); this.r = d.ry; this.diam('dengar'); buka(d, 2.6); yield* this.tunggu(.55); yield* this.jalan([[x, P[0][1], z, 0], ...P]); }
    *masukPintu(d, ketuk) { const P = [...d.jl].reverse(), [x, z] = ruang(d.x, d.z, d.ry, 0, -.9); yield* this.jalan([[this.pos.x, this.pos.y, this.pos.z, 0], ...P]); if (ketuk) { this.diam('dengar'); yield* this.pusing(d.ry + PI); yield* this.tunggu(r(1.5, 3.5)); } buka(d, 2.2); yield* this.tunggu(.35); yield* this.jalan([[this.pos.x, this.pos.y, this.pos.z, 0], [x, this.pos.y, z, 0]]); }
    *kePintu(d, ketuk) { const J = cariLaluan(K, this.b, this.s, d.b, d.s); if (!J) return false; yield* this.ikut(J); yield* this.masukPintu(d, ketuk); this.b = d.b; this.s = d.s; return true; }
    hilang() { this.pos.y = -60; }
    // seorang penghuni: keluar rumah, buat urusan, balik
    *penghuni(d, mula) {
      this.b = d.b; this.s = d.s; const kedai = dekatDari(P_.kedai, d, 330), jiran = P_.pintu.filter(q => q !== d && q.b === d.b && jarakG(d.b.gelang, d.s, q.s) < 110), u = Math.random();
      if (kedai.length && u < .5) { const k = pilih(kedai.slice(0, 8)), J = cariLaluan(K, d.b, d.s, k.b, k.s); if (mula && J) { const p = J[0].P; yield* this.ikut(J, r(.1, .9) * Math.min(60, 2 * p.length)); yield* this.masukPintu(k); this.b = k.b; this.s = k.s; } else { yield* this.keluarPintu(d); if (!(yield* this.kePintu(k))) return; } this.hilang(); yield* this.tunggu(r(9, 30)); this.beg = Math.floor(r(0, 6)); yield* this.keluarPintu(k); yield* this.kePintu(d); this.hilang(); return; }
      if (!mula) yield* this.keluarPintu(d); else { const e = d.jl[d.jl.length - 1]; this.pos.set(e[0], e[1], e[2]); }
      if (jiran.length && u < .68) { const q = pilih(jiran); yield* this.kePintu(q, 1); this.hilang(); yield* this.tunggu(r(20, 50)); yield* this.keluarPintu(q); yield* this.kePintu(d); this.hilang(); return; }
      // bersiar satu pusingan blok; berhenti berbual jika bertemu orang
      const g = d.b.gelang, arah = Math.random() < .5 ? 1 : -1, L = Math.min(g.L, 260), P = Array.from({ length: Math.ceil(L / 2) }, (_, i) => { const o = {}; g.p(((d.s + arah * i * 2) % g.L + g.L) % g.L, o); return [o.x, YK, o.z, .42]; }); yield* this.jalan([[this.pos.x, this.pos.y, this.pos.z, 0], ...P], { mula: mula ? r(.05, .8) * L : 0 }); this.s = g.dekat(this.pos.x, this.pos.z).s; yield* this.kePintu(d); this.hilang();
    }
    *duduk(x, z, ry, y, lama) { const f = V(Math.sin(ry), 0, Math.cos(ry)); yield* this.pusing(ry); this.pos.set(x, y, z); void f; this.main('duduk', 1.1, .3); yield* this.tunggu(KLIP.duduk.lama / 1.1); while (lama > 0) { this.main(Math.random() < .75 ? 'dudukdiam' : 'silang', 1, .5); const t = r(5, 11); lama -= t; yield* this.tunggu(t); } this.main('bangun', 1, .4); yield* this.tunggu(KLIP.bangun.lama - .1); }
    // duduk di bangku taman atau kerusi pantai: kekal di situ, sesekali bangun meregang
    *rehatDuduk(t) { t.guna = this; this.tempat = t; const a = this.M.pinggang.dudukdiam, [x, z] = ruang(t.x, t.z, t.ry, 0, (t.maju ?? .0) - a[2] * this.skala); this.r = t.ry; this.pos.set(x, t.y + (t.alas ?? .46) - .47, z); this.klip = 'dudukdiam'; this.t = r(0, 5); for (;;) { yield* this.tunggu(r(8, 20)); this.main(this.klip === 'silang' ? 'dudukdiam' : 'silang', 1, .6); } }
    // pelanggan dan penjaga gerai
    *gerai(t, jaga) { if (jaga) { t.guna = this; this.tempat = t; const [x, z] = ruang(t.x, t.z, t.ry, r(-.5, .5), -.1); this.pos.set(x, t.y, z); this.r = t.ry; for (;;) { this.main(pilih(['tunggu', 'dengar', 'cakap1', 'cakap2']), 1, .4); yield* this.tunggu(r(5, 12)); } }
      let q = t; for (;;) { const [x, z] = ruang(q.x, q.z, q.ry, this.sl ??= r(-1, 1), 1.95 + Math.abs(this.sl) * .12); if (this.pos.distanceToSquared(v1.set(x, q.y, z)) > 900) { this.pos.set(x, q.y, z); this.r = q.ry + PI; } else yield* this.jalan([[this.pos.x, this.pos.y, this.pos.z, 0], [x, q.y, z, 0]]); this.diam(); yield* this.pusing(q.ry + PI); this.main(Math.random() < .5 ? 'cakap1' : 'tunggu', 1, .4); yield* this.tunggu(r(7, 16)); if (Math.random() < .6) this.beg = Math.floor(r(0, 6)); const L = P_.gerai.filter(g => g !== q && g.b === q.b && Math.abs(Math.sin(g.ry - q.ry)) < .1 && Math.cos(g.ry - q.ry) > .9 && Math.abs((g.x - q.x) * Math.sin(q.ry) + (g.z - q.z) * Math.cos(q.ry)) < 1 && Math.hypot(g.x - q.x, g.z - q.z) < 9); if (L.length) q = pilih(L); this.sl = r(-1, 1); } }
    // berbual berdua atau bertiga sambil berdiri
    *bual(k, i) { const a = k.a + i / k.n * 2 * PI + (k.n === 2 ? .2 : 0), R1 = k.n === 2 ? .52 : .66; this.pos.set(k.x + Math.sin(a) * R1, k.y(k.x + Math.sin(a) * R1, k.z + Math.cos(a) * R1), k.z + Math.cos(a) * R1); this.r = a + PI + r(-.12, .12); this.klip = 'tunggu'; this.t = r(0, 6); const ak = (k.ahli ??= []); ak[i] = this; for (;;) { if (i === 0 && !((k.t = (k.t ?? 0) - 1) > 0)) { k.cakap = (k.cakap + 1 || 0) % k.n; k.t = 1; } this.main(k.cakap === i ? pilih(['cakap1', 'cakap2']) : Math.random() < .12 ? 'gelak' : 'dengar', 1, .45); yield* this.tunggu(r(3.5, 6)); } }
    // pantai: bersiar di gigi air, berhenti memandang laut
    *siarPantai(x) { const dr = r(-13.5, -10.5), P = (x0, x1) => { const n = Math.ceil(Math.abs(x1 - x0) / 2), A = []; for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n, Z = garisPantai(X) + dr + Math.sin(X * .21) * .5; A.push([X, tinggiPantai(X, Z), Z, .5]); } return A; }; let h = Math.random() < .5 ? 1 : -1, X = x; this.pos.set(x, tinggiPantai(x, garisPantai(x) + dr), garisPantai(x) + dr); this.r = h * PI / 2; this.langkah *= .88;
      for (;;) { let ke = X + h * r(22, 70); if (!bebasPantai(X, ke)) { h = -h; ke = X + h * r(14, 40); if (!bebasPantai(X, ke)) { this.diam(); yield* this.pusing(0); yield* this.tunggu(r(10, 20)); continue; } } yield* this.jalan(P(X, ke)); X = this.pos.x; if (Math.random() < .6) { this.diam(); yield* this.pusing(r(-.4, .4)); yield* this.tunggu(r(5, 14)); } else h = -h; } }
  }
  for (let i = 0; i < BIL; i++) O.push(new Orang(i));
  const dekatDari = (L, d, had) => L.filter(q => Math.abs(q.x - d.x) + Math.abs(q.z - d.z) < had).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z));
  const bebasPantai = (a, b) => { const x1 = Math.min(a, b), x2 = Math.max(a, b); return x1 > -585 && x2 < 285 && ![[-545, -415], [-62, -30], [140, 158], [187, 207]].some(([p, q]) => x2 > p && x1 < q); };
  // tiada kereta yang menghampiri lintasan
  const selamat = L => !lalu.K.some(k => { const dx = L.x - k.x, dz = L.z - k.z, d = dx * Math.sin(k.r) + dz * Math.cos(k.r), l = Math.abs(dx * Math.cos(k.r) - dz * Math.sin(k.r)); if (Math.hypot(dx, dz) < 4.6) return true; return k.v > .7 && d > -2 && d < 5 + k.v * 3 && l < 4.6; });
  const tinggi = () => YK;

  // ---- berapa ramai: ikut waktu dan cuaca
  const ramai = () => { const j = jamDinding(), h = j.j + j.m / 60, T_ = [[0, .04], [5.5, .05], [6.5, .35], [7.5, 1], [9.5, .85], [12, 1], [14, .8], [16.5, 1], [19, .9], [21, .5], [23, .15], [24, .04]]; let i = 0; while (i < T_.length - 2 && T_[i + 1][0] < h) i++; const [a, x] = T_[i], [b, y] = T_[i + 1]; return (x + (y - x) * (h - a) / (b - a)) * (cuaca.hujan > .2 ? .3 : 1); };
  const nampak = (x, z, cam) => { if (Math.hypot(x - cam.position.x, z - cam.position.z, cam.position.y) > JAUH * .62 * Math.max(1, 30 / cam.fov)) return false; R.bo.center.set(x, 1, z); return R.F.intersectsSphere(R.bo); };
  const f = V(), f0 = V(1e6, 0, 0), arah = V(); let tk = 0, lompat = 1;
  // pusat kawasan yang dilihat
  const pusat = cam => { cam.getWorldDirection(arah); const c = cam.position, t = arah.y < -.03 ? Math.min(RZ * .75, c.y / -arah.y) : RZ * .5; return f.set(c.x + arah.x * t, 0, c.z + arah.z * t); };
  const KELOMPOK = []; // kumpulan yang sedang berbual
  function lahir(o, cam, awal) {
    const jr = q => Math.hypot(q.x - f.x, q.z - f.z), pilih = L => { if (L.length < 4) return L[Math.floor(Math.random() * L.length)]; /* yang dekat dengan pandangan lebih kerap */ let a = null; for (let i = 0; i < 3; i++) { const q = L[Math.floor(Math.random() * L.length)]; if (!a || jr(q) < jr(a)) a = q; } return a; }, L = [], laut = f.z > MULA - 15 ? 3 : 1, tamb = (w, fn) => L.push([w, fn]); const boleh = (x, z) => awal || !nampak(x, z, cam);
    const D = P_.pintu.filter(d => jr(d) < RZ); if (D.length) tamb(Math.min(40, D.length) * 1.2, () => { const d = pilih(D), e = d.jl[d.jl.length - 1], mula = boleh(e[0], e[2]) && Math.random() < .7; o.hidup(null); o.gen = o.penghuni(d, mula); return true; });
    const Kd = P_.kedai.filter(d => jr(d) < RZ * .9); if (Kd.length) tamb(Math.min(24, Kd.length), () => { const a = pilih(Kd), R_ = Kd.filter(q => q !== a && (q.b === a.b)), b = pilih(R_); if (!b) return false; o.hidup(null); const e = a.jl[a.jl.length - 1], m = boleh(e[0], e[2]); o.gen = (function* () { o.b = a.b; o.s = a.s; if (m) { const J = cariLaluan(K, a.b, a.s, b.b, b.s); yield* o.ikut(J, r(.1, .8) * 2 * J[0].P.length); yield* o.masukPintu(b); o.b = b.b; o.s = b.s; } else { o.beg = Math.random() < .7 ? Math.floor(r(0, 6)) : null; yield* o.keluarPintu(a); yield* o.kePintu(b); } o.hilang(); yield* o.tunggu(r(8, 20)); o.beg = Math.floor(r(0, 6)); yield* o.keluarPintu(b); yield* o.kePintu(pilih(R_)); o.hilang(); })(); return true; });
    const Ge = P_.gerai.filter(d => !d.guna && jr(d) < RZ && boleh(d.x, d.z)); if (Ge.length) { tamb(Math.min(12, Ge.length) * .8, () => { const t = pilih(Ge); o.hidup(null); o.gen = o.gerai(t, 1); return true; }); tamb(Math.min(18, Ge.length) * 1.1, () => { const t = pilih(Ge); o.hidup(null); o.pos.set(1e5, 0, 0); o.gen = o.gerai(t, 0); return true; }); }
    const Bk = P_.bangku.filter(d => !d.guna && jr(d) < RZ && boleh(d.x, d.z)); if (Bk.length) tamb(Math.min(14, Bk.length) * .7, () => { const t = pilih(Bk); o.hidup(null); t.alas = .46; t.maju = -.02; o.gen = o.rehatDuduk(t); return true; });
    if (f.z > MULA - RZ && f.x > -600 && f.x < 300) { const Py = P_.pantai.filter(d => !d.guna && jr(d) < RZ && boleh(d.x, d.z)); if (Py.length) tamb(Math.min(20, Py.length) * .9 * laut, () => { const t = pilih(Py); o.hidup(null); t.alas = .36; o.gen = o.rehatDuduk(t); return true; });
      tamb(16 * laut, () => { const x = f.x + r(-RZ, RZ) * .55; if (!bebasPantai(x - 3, x + 3) || !boleh(x, garisPantai(x) - 11)) return false; o.hidup(null); o.gen = o.siarPantai(x); return true; });
      tamb(11 * laut, () => { let k = KELOMPOK.find(k => k.ada < k.n && jr(k) < RZ && k.pasir); if (!k) { const x = f.x + r(-RZ, RZ) * .5, z = garisPantai(x) - r(14, 24); if (!bebasPantai(x - 2, x + 2) || !boleh(x, z) || P_.pantai.some(p => Math.hypot(p.x - x, p.z - z) < 3)) return false; k = { x, z, n: Math.random() < .6 ? 2 : 3, ada: 0, a: r(0, 6), cakap: 0, pasir: 1, y: tinggiPantai }; KELOMPOK.push(k); } if (!boleh(k.x, k.z) && !awal) return false; o.hidup(null); o.gen = o.bual(k, k.ada++); o.kel = k; return true; }); }
    // jiran berbual di hadapan pagar
    if (D.length) tamb(Math.min(20, D.length) * .5, () => { let k = KELOMPOK.find(k => k.ada < k.n && jr(k) < RZ && !k.pasir); if (!k) { const d = pilih(D); if (d.q === RUMAH.p) return false; const e = d.jl[d.jl.length - 1], [x, z] = ruang(e[0], e[2], d.ry, r(1.2, 2.4), .35); let sesak = 0; halangan(x, z, q => { if (Math.hypot(q[0] - x, q[1] - z) < 1.1) sesak = 1; }); if (sesak || !boleh(x, z) || KELOMPOK.some(k => Math.hypot(k.x - x, k.z - z) < 12)) return false; k = { x, z, n: 2, ada: 0, a: d.ry + PI / 2, cakap: 0, y: tinggi }; KELOMPOK.push(k); } if (!boleh(k.x, k.z)) return false; o.hidup(null); o.gen = o.bual(k, k.ada++); o.kel = k; return true; });
    if (!L.length) return; let w = L.reduce((a, q) => a + q[0], 0) * Math.random(); for (const [q, fn] of L) if ((w -= q) <= 0) { if (fn()) o.maju(1 / 60); return; }
  }
  const PG = W.penghuni = window.HQpenghuni = { O, R, K, P_, ada: () => O.filter(o => o.ada).length, aktif: false };
  PG.maju = (dt, cam) => {
    if (!R.model.length) return; PG.cam = cam; pusat(cam); if (Math.hypot(f.x - f0.x, f.z - f0.z) > 120) { f0.copy(f); lompat = 1; } const tinggiK = cam.position.y > 190; if ((tk -= dt) < 0 || lompat) { tk = .25; const mahu = tinggiK ? 0 : Math.round(BIL * ramai()); let n = 0; for (const o of O) { if (!o.ada) continue; const d = Math.hypot(o.pos.x - f.x, o.pos.z - f.z); if (d > RZ * 1.45 && (lompat || !nampak(o.pos.x, o.pos.z, cam))) { lepas(o); continue; } n++; if (n > mahu && !nampak(o.pos.x, o.pos.z, cam)) { lepas(o); n--; } } let kali = lompat ? BIL * 2 : 2; for (const o of O) { if (n >= mahu || kali <= 0) break; if (!o.ada) { kali--; lahir(o, cam, lompat); if (o.ada) n++; } } if (lompat > 0) lompat = 0; }
    for (const o of O) if (o.ada) { o.maju(dt); if (!o.ada) lepas(o); }
  };
  const lepas = o => { if (o.kel) { const i = KELOMPOK.indexOf(o.kel); if (i >= 0) { KELOMPOK.splice(i, 1); for (const q of O) if (q !== o && q.kel === o.kel) { q.kel = null; if (nampak(q.pos.x, q.pos.z, PG.cam)) continue; q.mati(); } } o.kel = null; } o.mati(); };
  PG.lukis = (cam, dt) => { if (!R.model.length) return; R.lukis(O, cam, DEKAT, JAUH); lukisPintu(dt); lukisBeg(); };
  // pintu gerbang rumah dan warna ruang dalam ikut waktu
  PG.suasana = s => mGr.color.set({ siang: '#8a8078', senja: '#d8b48c', malam: '#ffd9a0' }[s] || '#8a8078');
  for (const [fail, , op] of orang) { const M = await R.tambah(aset(`${fail}.vrm`), op && Object.keys(op).length ? op : rupa(fail), rehat); if (siap) await R.sedia(M, () => siap(M.L.flatMap(l => l.J))); R.model.push(M); } lompat = 1; return PG;
}
