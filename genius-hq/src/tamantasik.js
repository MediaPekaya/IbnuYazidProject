// Taman Tasik Genius Digital: tasik bebendul marmar dengan pulau bangsal di tengah, dua jambatan melengkung, pancutan, teratai dan angsa,
// laluan keliling berlampu, taman bunga di utara dan selatan, deretan sakura dan palma. Koordinat dunia; pusat tasik (TX, TZ).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alatTapak } from './tapak.js';
import { tumbuh } from './pokok.js';
import { ktk, sld, bla, warnai, mesh, rn } from './zon.js';
import { batu } from './gaya.js';
import { marmar } from './masjid.js';
const PI = Math.PI, EM = '#dca53a', MR = '#fbf5ea', MR2 = '#efe3cf';
export const TX = -153, TZ = 185, RA = 25, RB = 29.5; // separuh lebar dan separuh panjang tasik
export const tepiTasik = (q, t) => { const k = 1 + .045 * Math.cos(4 * t); return [TX + Math.sin(t) * RA * q * k, TZ + Math.cos(t) * RB * q * k]; };
// petak taman dan bangsal (dibina sekali bersama taman masjid): pulau tengah, plaza utara, plaza selatan
export const PETAK_TASIK = [['bangsal', TX, TZ, 2, .92], ['taman', TX - 23, 145.4, 0, .92], ['taman', TX + 23, 145.4, 0, .92], ['taman', TX - 23, 225.6, 0, .92], ['taman', TX + 23, 225.6, 0, .92]];
const gelung = (q, n = 96) => Array.from({ length: n }, (_, i) => tepiTasik(q, i / n * 2 * PI));

export function tapakTasik(H) {
  const { g, TN, ML } = H, A = alatTapak(H, 0, 0), { B, luas, bebendul, lampu, bunga, pagarHijau, palma, pokok } = A, L = [], X1 = -190.4, X2 = -115, Z1 = 137, Z2 = 233.6, kt = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  // ---- turapan: laluan keliling tasik, dua plaza, paksi masuk dari jalan parkir masjid
  luas(gelung(1.27), .05, B.krim, 2, [gelung(1.035)]); bebendul(gelung(1.27), true, .24, .14, '#fff6e6');
  for (const [a, b] of [[Z1, 153.4], [217.6, Z2]]) { luas(kt(X1 + 3, X2 - 3, a, b), .044, B.krim, 2); } luas(kt(TX - 1.8, TX + 1.8, 128.27, Z1), .085, B.krim, 2);
  // pintu masuk taman tasik: laluan lurus berbebendul antara petak parkir, diapit bunga, dua tiang gerbang di garisan pagar
  for (const s of [-1, 1]) { const x = TX + s * 1.8; bebendul([[x, 128.3], [x, Z1]], false, .24, .17, '#fff6e6'); { const P = kt(...[TX + s * 1.92, TX + s * 3.3].sort((p, q) => p - q), 133.05, Z1 - .1); luas(P, .1, B.rumput, 4); bebendul(P, true, .16, .19, '#f3ead8'); bunga([[TX + s * 2.35, 133.5], [TX + s * 2.35, Z1 - .5]], .62, .62, s > 0 ? 2 : 3); }
    const px = TX + s * 3.05, pz = 134; ktk(L, .95, .5, .95, px, TN, pz, MR2); ktk(L, .72, 2.3, .72, px, TN + .5, pz, MR); ktk(L, .5, 1.5, .76, px, TN + .9, pz, MR2); ktk(L, .95, .14, .95, px, TN + 2.8, pz, MR2); ktk(L, .8, .06, .8, px, TN + 2.94, pz, EM); bla(L, .27, px, TN + 3.24, pz, MR); ML.tambah(px, TN + 3.24, pz, { besar: 2.6, tanah: TN + .1 }); }
  for (const s of [-1, 1]) luas(kt(...(s < 0 ? [X1 + 3, X1 + 6] : [X2 - 6, X2 - 3]), 153.4, 217.6), .044, B.krim, 2);
  // ---- tasik: bebendul marmar bertingkat, dasar, air, pulau
  bebendul(gelung(1.02), true, 1.1, .34, MR); bebendul(gelung(1.02), true, .5, .46, MR2); bebendul(gelung(.995), true, .12, .5, EM);
  const isi = (q, y, m) => { const V = [], P = gelung(q); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; V.push(TX, y, TZ, a[0], y, a[1], b[0], y, b[1]); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); const U = []; for (let i = 0; i < V.length; i += 3) U.push(V[i] / 60, V[i + 2] / 60); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.computeVertexNormals(); const M = new T.Mesh(G, m); M.receiveShadow = true; g.add(M); return M; };
  isi(1, TN + .09, H.dasarKolam ??= new T.MeshStandardMaterial({ color: '#2f9fd0', roughness: .5 })); isi(1, TN + .27, H.mMuka);
  // pulau bulat: batu marmar, rumput, bunga di tepi
  const RP = 10.4, bulat = (r, n = 64) => Array.from({ length: n }, (_, i) => [TX + Math.cos(i / n * 2 * PI) * r, TZ + Math.sin(i / n * 2 * PI) * r]);
  sld(L, RP, RP + .3, .42, TX, TN + .02, TZ, MR, 72); luas(bulat(RP - .25), .455, B.krim, 2); bebendul(bulat(RP), true, .4, .2, MR2, H.S, .4); bebendul(bulat(RP + .02), true, .1, .24, EM, H.E, .4);
  for (let i = 0; i < 68; i++) { const a = i / 68 * 2 * PI; if (Math.abs(Math.sin(a)) * RP < 2.3) continue; tumbuh(i % 2 ? 'hidra' : 'ungu', TX + Math.cos(a) * (RP - .9), TN + .44, TZ + Math.sin(a) * (RP - .9), .72); }
  // ---- dua jambatan marmar melengkung dari timur dan barat ke pulau
  for (const s of [-1, 1]) {
    const a = RP - .5, b = RA * 1.045 + 1.4, m = (a + b) / 2, w = 1.6, n = 28, y = x => TN + .44 + 1.25 * Math.cos((x - m) / (b - a) * PI) ** 1.2 * 1 || TN + .44, yy = x => TN + (x < m ? .44 : .44 * (1 - (x - m) / (b - m)) + .06) + 1.3 * Math.max(0, Math.cos((x - m) / (b - a) * PI)); void y;
    const S = new T.Shape(); S.moveTo(a, yy(a)); for (let i = 1; i <= n; i++) S.lineTo(a + (b - a) * i / n, yy(a + (b - a) * i / n)); S.lineTo(b, TN - .05); S.lineTo(b - 1.5, TN - .05); for (let i = 1; i < n; i++) { const t = i / n, x = b - 1.5 - (b - a - 3) * t; S.lineTo(x, TN - .05 + 1.12 * Math.sin(t * PI) ** .7); } S.lineTo(a + 1.5, TN - .05); S.lineTo(a, TN - .05);
    const G = new T.ExtrudeGeometry(S, { depth: w * 2, bevelEnabled: false, curveSegments: 1 }); G.translate(0, 0, -w); if (s < 0) G.rotateY(PI); G.translate(TX, 0, TZ); warnai(G, MR, L);
    for (const k of [-1, 1]) { // susur berbalustrad, garis emas
      const V = f => Array.from({ length: n + 1 }, (_, i) => { const x = a + .3 + (b - a - .6) * i / n; return new T.Vector3(TX + s * x, yy(x) + f, TZ + k * (w - .14)); }), tiub = (f, r, c) => warnai(new T.TubeGeometry(new T.CatmullRomCurve3(V(f)), n, r, 6), c, L); tiub(.86, .1, MR2); tiub(.98, .035, EM); tiub(.1, .07, MR2);
      for (let i = 0; i <= 26; i++) { const x = a + .3 + (b - a - .6) * i / 26; if (i % 13 === 0) { ktk(L, .34, 1.16, .34, TX + s * x, yy(x) - .02, TZ + k * (w - .14), MR); ktk(L, .42, .08, .42, TX + s * x, yy(x) + 1.14, TZ + k * (w - .14), EM); bla(L, .17, TX + s * x, yy(x) + 1.36, TZ + k * (w - .14), '#fff4d2'); ML.tambah(TX + s * x, yy(x) + 1.36, TZ + k * (w - .14), { besar: 3.4, tanah: yy(x) + .03, halo: 1.3 }); } else sld(L, .045, .075, .76, TX + s * x, yy(x) + .06, TZ + k * (w - .14), MR, 8); } }
  }
  // ---- pancutan: dua air pancut besar di atas air, dan gelang jet kecil bergerak
  for (const s of [-1, 1]) H.pancutBesar(TX, TZ + s * 19.6, 3.3); const JT = []; for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; JT.push([TX + Math.cos(a) * 5.4, TN + .28, TZ + s * 19.6 + Math.sin(a) * 5.4, i]); }
  for (let i = 0; i < 14; i++) { const t = .55 + i / 14 * 2 * PI, [x, z] = tepiTasik(.86, t); if (Math.abs(z - TZ) < 5) continue; JT.push([x, TN + .28, z, i]); }
  for (const [x, y, z] of JT) sld(L, .05, .09, .2, x, y - .12, z, EM, 8);
  // ---- teratai: daun terapung dan bunga merah jambu
  for (let k = 0; k < 9; k++) { const t = .35 + k / 9 * 2 * PI, [cx, cz] = tepiTasik(.74, t); if (Math.abs(cz - TZ) < 4.4 || Math.abs(Math.abs(cz - TZ) - 19.6) < 5 && Math.abs(cx - TX) < 6.4) continue; for (let i = 0; i < 9; i++) { const a = rn(k * 11 + i) * 2 * PI, d = Math.sqrt(rn(k * 7 + i + 40)) * 2.5, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, r = .3 + rn(k + i * 3) * .26, G = new T.CircleGeometry(r, 14, .3, 5.7); G.rotateX(-PI / 2); G.rotateY(a); G.translate(x, TN + .3 + i * .001, z); warnai(G, i % 3 ? '#3f9a45' : '#57b04f', L); if (i % 3 === 0) for (const [n, R, y, c] of [[7, .2, .05, '#ffb7d2'], [6, .13, .11, '#ff8fb8']]) for (let j = 0; j < n; j++) { const p = new T.SphereGeometry(.1, 6, 4); p.scale(.5, .35, 1.2); p.rotateX(-.55); p.translate(0, y, R * .6); p.rotateY(j / n * 2 * PI); p.translate(x, TN + .33, z); warnai(p, c, L); } } }
  // ---- jalur bunga di kedua-dua tepi laluan, bangku menghadap air, tiang lampu
  const jalur = (q, jenis, n, s) => { for (let i = 0; i < n; i++) { const t = i / n * 2 * PI, [x, z] = tepiTasik(q, t); if (Math.abs(z - TZ) < 3.4 || q > 1.2 && Math.abs(x - TX) < 3.2) continue; tumbuh(jenis[i % jenis.length], x, TN + .03, z, s); } };
  jalur(1.075, ['hidra', 'hidra', 'hidra', 'ungu'], 236, .7); jalur(1.315, ['ros', 'melur', 'ros', 'kuning'], 170, .74);
  luas(gelung(1.42), .03, B.rumput, 5, [gelung(1.275)]); 
  for (let i = 0; i < 24; i++) { const t = (i + .5) / 24 * 2 * PI, [x, z] = tepiTasik(1.245, t); if (Math.abs(z - TZ) < 3) continue; lampu(x, z, 3.5); }
  for (let i = 0; i < 24; i++) { const t = i / 24 * 2 * PI, [x, z] = tepiTasik(1.225, t); if (Math.abs(z - TZ) < 4 || i % 12 === 0) continue; const ry = Math.atan2(TX - x, TZ - z), c = Math.cos(ry), s = Math.sin(ry), q = (w, h, d, a, y, b, k) => ktk(L, w, h, d, x + a * c + b * s, TN + y, z - a * s + b * c, k, ry); for (const e of [-1, 1]) { q(.1, .42, .5, e * .78, .05, 0, EM); q(.08, .5, .07, e * .78, .45, -.24, EM); } for (let j = 0; j < 4; j++) q(1.8, .045, .11, 0, .46, -.17 + j * .13, '#9a6238'); for (let j = 0; j < 3; j++) q(1.8, .11, .04, 0, .6 + j * .14, -.27, '#9a6238'); }
  // ---- plaza utara dan selatan: bulatan bunga di tengah, pagar hijau, lampu
  for (const z of [145.4, 225.6]) { const P = Array.from({ length: 48 }, (_, i) => [TX + Math.cos(i / 48 * 2 * PI) * 4.6, z + Math.sin(i / 48 * 2 * PI) * 4.6]), R = k => P.map(p => [TX + (p[0] - TX) * k, z + (p[1] - z) * k]); if (z > 200) { luas(P, .1, B.rumput, 4); bebendul(P, true, .3, .26, MR); bebendul(P, true, .09, .3, EM, H.E); for (const [k, j, n, s] of [[.84, 'hidra', 22, .8], [.62, 'ungu', 18, .74], [.42, 'ros', 12, .72], [.2, 'kuning', 5, .7]]) R(k).filter((_, i) => i % Math.max(1, Math.round(48 / n)) === 0).forEach(p => tumbuh(j, p[0], TN + .1, p[1], s)); tumbuh('sakura', TX, TN + .1, z, 1.35); } else H.pancutBesar(TX, z, 3.4); for (const [a, b] of [[-7.6, -5.4], [7.6, -5.4], [-7.6, 5.4], [7.6, 5.4]]) lampu(TX + a, z + b, 3.6); }
  // ---- empat sudut berumput: kelompok sakura, cemara dan hidrangea yang tersusun dalam lengkung
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x0 = sx < 0 ? X1 + 7 : X2 - 7, z0 = TZ + sz * 31.2, cx = x0, cz = z0; for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2, u = -sx * Math.cos(a), v = -sz * Math.sin(a); tumbuh('cemara', cx + u * 5.4 + sx * .4, TN, cz + v * 9 + sz * .2, .95); } for (let i = 0; i <= 12; i++) { const a = i / 12 * PI / 2; tumbuh(i % 2 ? 'hidra' : 'melur', cx - sx * Math.cos(a) * 4.2, TN + .02, cz - sz * Math.sin(a) * 7.4, .85); } for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; tumbuh('ungu', cx - sx * Math.cos(a) * 3, TN + .02, cz - sz * Math.sin(a) * 5.6, .85); } tumbuh('sakura', cx - sx * .6, TN, cz - sz * 1.6, 1.5); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = 157.5 + i * 6.9; tumbuh(i % 2 ? 'sakura' : 'palma', s < 0 ? X1 + 1.2 : X2 - 1.2, TN, z, i % 2 ? 1.05 : 1.15); if (i < 8) { tumbuh('bola', s < 0 ? X1 + 1.2 : X2 - 1.2, TN, z + 2.3, .85); tumbuh('hidra', s < 0 ? X1 + 1.2 : X2 - 1.2, TN, z + 4.5, .85); } }
  pagarHijau([[X1, Z1 - .4], [TX - 3, Z1 - .4]], false, .7, .75); pagarHijau([[TX + 3, Z1 - .4], [X2, Z1 - .4], [X2, Z2 + .3], [X1, Z2 + .3], [X1, Z1 - .4]], false, .7, .75);
  for (let i = 0; i < 12; i++) { const x = X1 + 4 + i * 6.35; if (Math.abs(x - TX) < 4) continue; tumbuh(i % 2 ? 'palma' : 'sakura', x, TN, Z1 + .9, i % 2 ? 1.1 : .95); }
  H.siram(); A.siap(); g.add(mesh(L, marmar({ vertexColors: true, side: T.DoubleSide })));
  // ---- angsa putih berenang perlahan
  const S = [], b = (r, sx, sy, sz, x, y, z, c, rx = 0) => { const G = new T.SphereGeometry(r, 16, 12); G.scale(sx, sy, sz); if (rx) G.rotateX(rx); G.translate(x, y, z); warnai(G, c, S); }; b(.34, .78, .62, 1.35, 0, .12, 0, '#ffffff'); b(.2, .7, .55, 1.2, 0, .24, -.42, '#ffffff', .5); for (const k of [-1, 1]) { b(.27, .32, .62, 1.4, k * .2, .22, -.06, '#fdfbf6', .14); b(.2, .22, .5, 1.3, k * .24, .29, -.22, '#f4f0e6', .22); } warnai(new T.TubeGeometry(new T.CatmullRomCurve3([[0, .2, .36], [0, .42, .5], [0, .66, .43], [0, .84, .42], [0, .88, .54]].map(p => new T.Vector3(...p))), 18, .062, 10), '#ffffff', S); b(.085, .85, .85, 1.15, 0, .88, .57, '#ffffff'); { const G = new T.ConeGeometry(.04, .15, 8); G.rotateX(PI / 2); G.translate(0, .86, .71); warnai(G, '#f08a2c', S); b(.03, 1, 1, 1, 0, .895, .645, '#26262c'); }
  const an = new T.InstancedMesh(mergeGeometries(S), batu({ vertexColors: true, roughness: .6 }), 6); an.castShadow = true; an.frustumCulled = false; g.add(an);
  const G = new T.CylinderGeometry(.015, .055, 1, 8, 1, true); G.translate(0, .5, 0); const J = new T.InstancedMesh(G, new T.MeshBasicMaterial({ color: '#e4f6ff', transparent: true, opacity: .55, depthWrite: false }), JT.length * 4); J.frustumCulled = false; g.add(J);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(1, 1, 1), jl = (i, t) => { const u = t * .028 * (i % 2 ? 1 : -1) + i * 1.05, k = .62 + .05 * Math.sin(t * .11 + i * 2); return tepiTasik(k, u); };
  return (t, dekat = true) => { if (!dekat) return; for (let i = 0; i < 6; i++) { const [x, z] = jl(i, t), [x2, z2] = jl(i, t + .4); let X = x, Z = z; if (Math.abs(Z - TZ) < 2.6) Z = Z; e.set(0, Math.atan2(x2 - x, z2 - z), Math.sin(t * 1.3 + i) * .03); an.setMatrixAt(i, m.compose(v.set(X, TN + .27 + Math.sin(t * 1.6 + i) * .015, Z), q.setFromEuler(e), s.set(1.15, 1.15, 1.15))); } an.instanceMatrix.needsUpdate = true;
    JT.forEach(([x, y, z, i], n) => { const h = 1.25 + .5 * Math.sin(t * 1.4 + i * .8); for (let k = 0; k < 4; k++) { const a = k / 3 * 2 * PI + i; e.set(k ? Math.cos(a) * .22 : 0, 0, k ? Math.sin(a) * .22 : 0); J.setMatrixAt(n * 4 + k, m.compose(v.set(x, y, z), q.setFromEuler(e), s.set(1, h * (k ? .7 : 1), 1))); } }); J.instanceMatrix.needsUpdate = true; };
}
