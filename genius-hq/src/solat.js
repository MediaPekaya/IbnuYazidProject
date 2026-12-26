// Bilik solat: waktu solat, ruang, wuduk, sejadah, telekung dan pergerakan solat penuh.
// Hanya watak Muslim (perempuan bertudung, lelaki berkopiah) yang solat.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, tembus, W } from './pejabat.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), r = (a, b) => a + Math.random() * (b - a), licin = T.MathUtils.smoothstep;

// ---- waktu solat (kiraan astronomi, Kuala Lumpur, Subuh & Isyak 18°, Asar Syafie, tambah 2 minit)
export function waktuSolat(d = new Date(), lat = 3.139, lon = 101.687, zon = 8) {
  const R = PI / 180, k = new Date(+d + zon * 36e5), H = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()), n = H / 864e5 + 2440587.5 - 2451545 + .5 - lon / 360;
  const g = (357.529 + .98560028 * n) * R, q = 280.459 + .98564736 * n, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * n) * R, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / R / 15, dec = Math.asin(Math.sin(e) * Math.sin(L));
  let eq = q / 15 - ra; eq -= Math.round(eq / 24) * 24; const zh = 12 + zon - lon / 15 - eq, h = a => Math.acos((Math.sin(a * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec))) / R / 15, as = Math.atan(1 / (1 + Math.tan(Math.abs(lat * R - dec)))) / R;
  const m = x => new Date(H + (x - zon) * 36e5 + 12e4); return { hari: k.toISOString().slice(0, 10), Subuh: m(zh - h(-18)), Syuruk: new Date(+m(zh - h(-.833)) - 24e4), Zohor: m(zh), Asar: m(zh + h(as)), Maghrib: m(zh + h(-.833)), Isyak: m(zh + h(-18)) };
}
export const RAKAAT = { Subuh: 2, Zohor: 4, Asar: 4, Maghrib: 3, Isyak: 4, Dhuha: 2 };
export function waktuKini(d = new Date()) {
  const w = waktuSolat(d); if (d < w.Subuh) return { nama: 'Isyak', kunci: new Date(+d + 8 * 36e5 - 864e5).toISOString().slice(0, 10) + 'Isyak', w }; if (d >= w.Syuruk && d < w.Zohor) return { nama: +d > +w.Syuruk + 168e4 && +d < +w.Zohor - 6e5 ? 'Dhuha' : '', sunat: true, kunci: '', w };
  const n = ['Isyak', 'Maghrib', 'Asar', 'Zohor', 'Subuh'].find(k => d >= w[k]); return { nama: n, kunci: w.hari + n, w };
}

// ---- ruang (sebelah kiri pejabat). Kiblat = dinding kiri.
export const XS = -18.2, ZB = -6, ZD = 2, ZP = -.3; // dinding kiri, belakang, depan, pintu
const KIBLAT = -PI / 2, SAF = { imam: -16.72, lelaki: -15.36, wanita: -14.0 }, LAJUR = [-2.55, -3.55, -1.55, -4.5, -.6];
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const bintang = (c, x, y, R, f, q = .765, a0 = PI / 8, n = 8) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < n * 2; i++) { const p = i % 2 ? R * q : R, a = i / n * PI + a0; c.lineTo(x + Math.cos(a) * p, y + Math.sin(a) * p); } c.closePath(); c.fill(); };
const lengkung = (c, x, y, w, h) => { const s = y - h * .56; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, s); c.bezierCurveTo(x - w / 2, y - h * .8, x - w * .2, y - h * .87, x, y - h); c.bezierCurveTo(x + w * .2, y - h * .87, x + w / 2, y - h * .8, x + w / 2, s); c.lineTo(x + w / 2, y); c.closePath(); };
const WS = [['#7d1f33', '#f6e7c8', '#d9a648', '#4f1220'], ['#1f5a4c', '#f3ecd6', '#dcae55', '#123b32'], ['#1f3f77', '#f4ead2', '#dfb15a', '#142a52'], ['#5a2f6e', '#f6e9dd', '#e0b45c', '#3a1c49']];
const texSejadah = [];
const gambarSejadah = i => texSejadah[i] ??= kanvas(384, 704, (c, w, h) => { const [A, B, C, E] = WS[i]; c.fillStyle = E; c.fillRect(0, 0, w, h); c.strokeStyle = C; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, h - 28); for (let y = 34; y < h; y += 40) for (const x of [34, w - 34]) bintang(c, x, y, 13, C); for (let x = 74; x < w - 40; x += 40) for (const y of [34, h - 34]) bintang(c, x, y, 13, C); c.fillStyle = B; c.fillRect(54, 54, w - 108, h - 108); c.fillStyle = A; c.fillRect(62, 62, w - 124, h - 124);
  c.fillStyle = C; lengkung(c, w / 2, h - 74, w - 150, h - 170); c.fill(); c.fillStyle = B; lengkung(c, w / 2, h - 74, w - 164, h - 186); c.fill(); c.fillStyle = A; lengkung(c, w / 2, h - 74, w - 190, h - 214); c.fill();
  for (const [x, y] of [[96, 100], [w - 96, 100]]) { bintang(c, x, y, 26, C); bintang(c, x, y, 18, E); } c.strokeStyle = C; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 150); c.lineTo(w / 2, 236); c.stroke(); bintang(c, w / 2, 262, 30, C, .6); bintang(c, w / 2, 262, 18, B, .6); for (let k = 0; k < 5; k++) { bintang(c, w / 2, 350 + k * 58, 24 - k % 2 * 8, C); bintang(c, w / 2, 350 + k * 58, 15 - k % 2 * 6, k % 2 ? B : E); } });
// sejadah yang boleh digulung dan dibentang. Titik asal = hujung kaki.
export class Sejadah {
  constructor(i) {
    this.i = i; const L = this.L = 1.2, w = .66; this.g = new T.Group(); const G = new T.PlaneGeometry(w, L, 1, 24); G.rotateX(-PI / 2); G.translate(0, 0, -L / 2); this.uv0 = G.attributes.uv.array.slice(); this.kain = new T.Mesh(G, toon({ map: gambarSejadah(i), side: T.DoubleSide })); this.kain.receiveShadow = true;
    const c = new T.CylinderGeometry(1, 1, w, 20); c.rotateZ(PI / 2); this.gulung = new T.Mesh(c, toon({ color: WS[i][0] })); this.gulung.castShadow = true; this.jumbai = new T.Mesh(new T.BoxGeometry(w, .004, .05), toon({ color: '#f6e7c8' })); this.g.add(this.kain, this.gulung, this.jumbai); this.bentang(0);
  }
  bentang(q) { const n = Math.max(.001, q), a = this.kain.geometry.attributes; this.kain.scale.z = n; for (let i = 0; i < a.uv.count; i++) a.uv.array[i * 2 + 1] = this.uv0[i * 2 + 1] * n; a.uv.needsUpdate = true; const R = .014 + .046 * Math.sqrt(1 - q); this.gulung.scale.set(1, R, R); this.gulung.position.set(0, R, -this.L * n); this.gulung.visible = q < .995; this.kain.position.y = .036; this.gulung.position.y += .03; this.jumbai.position.set(0, .035, .025); this.kain.visible = this.jumbai.visible = q > .01; }
}

export function binaSolat(pj) {
  const s = pj.s, bw = .25, xm = (XS - W - bw) / 2, lb = -XS - W - bw, dk = '#2f6b5c', cr = '#f4f1e4'; const S = pj.solat = { guna: new Map(), taps: [], gulung: [], telekung: [], waktu: null };
  pj.aras = .4;
  pj.kotak(lb + bw * 2, .35, ZD - ZB + bw * 2, xm, -.36, (ZB + ZD) / 2, '#4b3a78', .1);
  // dinding kiblat & belakang, depan rendah, pembahagi kaca ke pejabat
  pj.kotak(bw, 3.5, ZD - ZB + bw * 2, XS - bw / 2, 0, (ZB + ZD) / 2, cr, .01); pj.kotak(bw + .1, .1, ZD - ZB + bw * 2 + .06, XS - bw / 2, 3.5, (ZB + ZD) / 2, dk, .02); pj.kotak(lb + bw, 3.5, bw, xm, 0, ZB - bw / 2, cr, .01); pj.kotak(lb + bw + .06, .1, bw + .1, xm, 3.5, ZB - bw / 2, dk, .02); pj.kotak(lb + bw, .3, bw, xm, 0, ZD + bw / 2, cr, .02); pj.kotak(lb + bw, .07, bw + .08, xm, .3, ZD + bw / 2, dk, .02);
  pj.kotak(.05, .12, ZD - ZB, XS + .02, 0, (ZB + ZD) / 2, dk, .01); pj.kotak(lb, .12, .05, xm, 0, ZB + .02, dk, .01);
  // karpet saf
  const kp = kanvas(512, 512, (c, w) => { c.fillStyle = '#2f7564'; c.fillRect(0, 0, w, w); c.globalAlpha = .5; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { bintang(c, x * 128 + 64, y * 128 + 64, 46, '#3f8d79'); bintang(c, x * 128 + 64, y * 128 + 64, 30, '#2a6a5a'); bintang(c, x * 128 + 64, y * 128 + 64, 14, '#d9b768'); bintang(c, x * 128, y * 128, 14, '#3f8d79'); } c.globalAlpha = 1; const g = c.getImageData(0, 0, w, w), p = g.data; for (let i = 0; i < p.length; i += 4) { const k = (Math.random() - .5) * 16; p[i] += k; p[i + 1] += k; p[i + 2] += k; } c.putImageData(g, 0, 0); }); kp.wrapS = kp.wrapT = T.RepeatWrapping; kp.repeat.set(lb / 1.4, 6.3 / 1.4);
  const lantai = (w, d, x, y, z, m) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), m); q.rotation.x = -PI / 2; q.position.set(x, y, z); q.receiveShadow = true; s.add(q); return q; }; lantai(lb, 6.3, xm, .012, ZB + 3.15, toon({ map: kp })); for (const x of Object.values(SAF)) { lantai(.07, 5.4, x + .28, .016, -2.55, toon({ color: '#e6c677' })); lantai(.02, 5.4, x + .36, .016, -2.55, toon({ color: '#f4ead2' })); }
  const jb = kanvas(256, 256, c => { c.fillStyle = '#dff1ee'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { c.fillStyle = (i + j) % 2 ? '#d1e8e6' : '#eef8f6'; c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); bintang(c, i * 128 + 64, j * 128 + 64, 26, '#8cc4bd'); bintang(c, i * 128 + 64, j * 128 + 64, 14, '#eef8f6'); } }); jb.wrapS = jb.wrapT = T.RepeatWrapping; jb.repeat.set(lb / 1.1, 1.7 / 1.1); lantai(lb, 1.7, xm, .012, 1.15, toon({ map: jb }));
  // pembahagi ruang wuduk
  pj.aras = .4; pj.dinding(XS, .3, -14.2, .3, '#cfe6e2', { bawah: .55, h: 1.25 });
  // mihrab pada dinding kiblat
  const mh = kanvas(1024, 1024, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#c99a45'; lengkung(c, 512, 1010, 760, 990); c.fill(); c.fillStyle = '#f7efdc'; lengkung(c, 512, 1010, 720, 950); c.fill(); c.fillStyle = '#1f5a4c'; lengkung(c, 512, 1010, 660, 890); c.fill(); c.save(); lengkung(c, 512, 1010, 660, 890); c.clip(); for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const X = x * 94 + (y % 2) * 47, Y = y * 94; bintang(c, X, Y, 40, '#2b7562'); bintang(c, X, Y, 26, '#1f5a4c'); bintang(c, X, Y, 11, '#d9b768'); } c.restore(); c.strokeStyle = '#d9b768'; c.lineWidth = 10; lengkung(c, 512, 1010, 540, 760); c.stroke(); c.fillStyle = '#174639'; lengkung(c, 512, 1010, 524, 742); c.fill(); c.strokeStyle = '#d9b768'; c.lineWidth = 5; c.beginPath(); c.moveTo(512, 270); c.lineTo(512, 470); c.stroke(); bintang(c, 512, 560, 96, '#d9b768', .7); bintang(c, 512, 560, 74, '#fff2c9', .7); bintang(c, 512, 560, 34, '#d9b768', .7); });
  const papan = (t, w, h, x, y, z, ry, lut) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), tembus(toon({ map: t, transparent: !!lut, alphaTest: lut ? .5 : 0 }))); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; s.add(m); return m; }; papan(mh, 2.5, 2.9, XS + .03, 1.5, -2.55, PI / 2, 1);
  const ck = kanvas(512, 1024, (c, w, h) => { c.fillStyle = '#e9dfc4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f6b5c'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28); c.save(); c.beginPath(); c.rect(34, 34, w - 68, h - 68); c.clip(); for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) { bintang(c, x * 128, y * 128, 62, '#2f6b5c'); bintang(c, x * 128, y * 128, 50, '#f7f1df'); bintang(c, x * 128, y * 128, 34, '#c99a45'); bintang(c, x * 128, y * 128, 24, '#f7f1df'); bintang(c, x * 128 + 64, y * 128 + 64, 24, '#7fb3a4', .5, 0, 4); } c.restore(); }); for (const z of [-5.05, -.55]) papan(ck, .85, 1.9, XS + .03, 1.75, z, PI / 2);
  // papan waktu solat (dilukis semula bila hari berubah)
  S.cv = document.createElement('canvas'); S.cv.width = 1024; S.cv.height = 640; S.tek = new T.CanvasTexture(S.cv); S.tek.colorSpace = T.SRGBColorSpace; S.tek.anisotropy = 8; pj.aras = 1.4; pj.kotak(2.12, 1.36, .05, -16.75, 1.98, ZB + .03, '#c99a45', .03); const wb = new T.Mesh(new T.PlaneGeometry(2.02, 1.26), tembus(new T.MeshBasicMaterial({ map: S.tek }))); wb.position.set(-16.75, 2.66, ZB + .062); s.add(wb); tembus(pj.plak('BILIK SOLAT', 1.9, .4, -13.95, 2.95, ZB + .04, 0, '#1f5a4c', '#fff2c9').material); tembus(pj.plak('BILIK SOLAT', 1.3, .28, -W + .1, 2.62, ZP, PI / 2, '#1f5a4c', '#fff2c9').material);
  const kb = kanvas(512, 200, (c, w, h) => { c.fillStyle = '#1f5a4c'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 36); c.fill(); c.strokeStyle = '#d9b768'; c.lineWidth = 8; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 28); c.stroke(); c.fillStyle = '#fff2c9'; c.font = '92px Bangers'; c.letterSpacing = '6px'; c.textBaseline = 'middle'; c.fillText('KIBLAT', 170, 106); c.beginPath(); c.moveTo(44, 100); c.lineTo(100, 56); c.lineTo(100, 84); c.lineTo(146, 84); c.lineTo(146, 116); c.lineTo(100, 116); c.lineTo(100, 144); c.fill(); }); papan(kb, .9, .35, -17.4, 1.55, ZB + .04, 0, 1);
  // rak sejadah: gulungan sebenar yang diambil dan dipulangkan
  pj.aras = 1.2; const zr = ZB + .27; pj.kotak(1.6, 1.0, .42, -15.7, 0, zr, '#a8713f', .03); for (let j = 0; j < 2; j++) pj.kotak(1.46, .4, .06, -15.7, .08 + j * .45, zr + .19, '#6e4327', .01); pj.kotak(1.7, .05, .48, -15.7, 1.0, zr, '#c98f5e', .02); const cy = new T.CylinderGeometry(.075, .075, .34, 20); cy.rotateX(PI / 2);
  for (let i = 0; i < 12; i++) { const m = new T.Group(), a = new T.Mesh(cy, toon({ color: WS[i % 4][0] })), b = new T.Mesh(new T.TorusGeometry(.045, .012, 8, 20), toon({ color: WS[i % 4][2] })); b.position.z = .172; const c = new T.Mesh(new T.CircleGeometry(.03, 16), toon({ color: WS[i % 4][1] })); c.position.z = .173; m.add(a, b, c); m.position.set(-16.3 + (i % 6) * .24, .175 + Math.floor(i / 6) * .45, zr + .1); s.add(m); S.gulung.push(m); }
  for (let i = 0; i < 3; i++) { pj.silinder(.092, .096, .075, -16.2 + i * .28, 1.05, zr, ['#ffffff', '#f3ead2', '#2a2a33'][i], undefined, 28); } pj.kotak(.5, .1, .34, -15.15, 1.05, zr, '#f4ead2', .03); pj.kotak(.44, .09, .3, -15.15, 1.15, zr, '#ffffff', .03); pj.blok(-15.7, zr, 1.7, .5); pj.tapak(-15.7, zr, 1.8, .7); S.rakSejadah = { x: -15.7, z: ZB + 1.0, yaw: PI };
  // rel telekung
  for (const x of [-14.6, -12.75]) { pj.silinder(.02, .02, 1.72, x, 0, zr, '#c99a45', undefined, 10); pj.kotak(.05, .04, .42, x, 0, zr, '#a8713f', .01); } const rl = new T.CylinderGeometry(.016, .016, 1.9, 10); pj.tambah(rl, '#c99a45', -13.675, 1.72, zr, 0, 0, PI / 2);
  const kt = (() => { const n = 26, m = 20, G = new T.PlaneGeometry(1, 1, n, m), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = .5 - a.getY(i), w = .06 + .15 * Math.pow(licin(v, .04, .32), .7) + .06 * v, b = Math.abs(u); a.setXYZ(i, u * w, 1.63 - v * 1.12 - b * b * .05 * (1 - v), Math.cos(u * 1.5) * (.035 + .05 * v) + Math.sin(u * 13 + v * 2) * .013 * licin(v, .15, .6)); } G.computeVertexNormals(); return G; })();
  for (let i = 0; i < 5; i++) { const m = new T.Group(), f = toon({ color: ['#ffffff', '#fff6fa', '#f4f8ff', '#fffaf0', '#ffffff'][i], side: T.DoubleSide }), a = new T.Mesh(kt, f), b = new T.Mesh(kt, f); b.rotation.y = PI; b.scale.set(1, .96, 1); b.position.y = .06; const h = new T.Mesh(new T.TorusGeometry(.03, .006, 6, 16, 4.4), toon({ color: '#c99a45' })); h.position.y = 1.69; m.add(a, b, h); m.position.set(-14.35 + i * .34, 0, zr); m.rotation.y = .5; m.traverse(o => o.castShadow = true); s.add(m); S.telekung.push(m); }
  pj.blok(-13.675, zr, 1.95, .5); pj.tapak(-13.675, zr, 2.1, .8); S.rakTelekung = { x: -13.6, z: ZB + 1.05, yaw: PI };
  // rak al-Quran dengan rehal
  pj.kotak(.8, .95, .36, -17.35, 0, zr - .04, '#a8713f', .03); pj.kotak(.88, .05, .42, -17.35, .95, zr - .04, '#c98f5e', .02); for (let j = 0; j < 2; j++) { pj.kotak(.7, .37, .04, -17.35, .08 + j * .43, zr + .13, '#6e4327', .01); for (let i = 0; i < 8; i++) { const w = ['#1f5a4c', '#7d1f33', '#1f3f77', '#c99a45'][(i + j) % 4]; pj.kotak(.065, .27, .16, -17.65 + i * .085, .09 + j * .43, zr + .1, w, .008); pj.kotak(.067, .02, .162, -17.65 + i * .085, .28 + j * .43, zr + .1, '#ecd08a', .004); } }
  for (const a of [-1, 1]) { pj.tambah(new RoundedBoxGeometry(.2, .018, .24, 2, .008), '#8a5a30', -17.35 + a * .075, 1.09, zr, 0, 0, a * .55); pj.tambah(new RoundedBoxGeometry(.18, .02, .22, 2, .008), '#fffdf2', -17.35 + a * .078, 1.108, zr, 0, 0, a * .55); } pj.blok(-17.35, zr, .9, .45); pj.tapak(-17.35, zr, 1, .7);
  // tempat wuduk: dua paip
  pj.kotak(.3, 1.02, 1.5, XS + .15, 0, 1.13, '#bfe0db', .03); pj.kotak(.36, .06, 1.56, XS + .16, 1.02, 1.13, '#ffffff', .02); pj.kotak(.42, .1, 1.5, XS + .5, 0, 1.13, '#9fcdc6', .03); for (const z of [.78, 1.48]) { pj.kotak(.03, .3, .4, XS + .31, .6, z, '#e8f7f5', .01); pj.tambah(new T.CylinderGeometry(.018, .018, .17, 12), '#c9cfe0', XS + .38, .93, z, 0, 0, PI / 2); pj.silinder(.016, .016, .05, XS + .455, .885, z, '#c9cfe0', undefined, 12); pj.kotak(.04, .03, .1, XS + .38, .95, z, '#ffd166', .01);
    const pc = new T.Mesh(new T.CylinderGeometry(.011, .017, .78, 10), new T.MeshBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: .72 })); pc.position.set(XS + .455, .49, z); pc.visible = false; s.add(pc); const bh = new T.InstancedMesh(new T.SphereGeometry(.014, 8, 6), new T.MeshBasicMaterial({ color: '#e4f7ff' }), 14); bh.visible = false; bh.frustumCulled = false; s.add(bh); S.taps.push({ x: XS + .88, z, yaw: KIBLAT, pc, bh, px: XS + .455, guna: null }); }
  tembus(pj.plak('TEMPAT WUDUK', 1.35, .26, XS + .035, 2.15, 1.13, PI / 2, '#2c7f8f').material); pj.blok(XS + .3, 1.13, .62, 1.6);
  // rak kasut & tumbuhan
  pj.kotak(.3, .5, .9, -12.5, 0, 1.25, '#c98f5e', .02); for (let j = 0; j < 2; j++) pj.kotak(.04, .18, .8, -12.66, .06 + j * .22, 1.25, '#6e4327', .01); for (let i = 0; i < 3; i++) for (const q of [-.045, .045]) pj.kotak(.2, .07, .07, -12.5, .5, 1.0 + i * .25 + q, ['#ff9fc0', '#37315a', '#ffffff'][i], .03); pj.blok(-12.5, 1.25, .4, 1);
  // tempat bentang
  S.tempat = {}; for (const k in SAF) S.tempat[k] = LAJUR.slice(0, k === 'imam' ? 1 : 5).map(z => ({ x: SAF[k], z, yaw: KIBLAT, guna: null }));
  pj.lampuTitik(-15.2, 2.7, -2.6, '#ffe7bd', 5, 8); const lp = []; pj.aras = 1.4; for (const z of [-4.2, -.9]) { pj.silinder(.008, .008, .55, -15.2, 2.75, z, '#c99a45', undefined, 6); pj.tambah(new T.SphereGeometry(.15, 8, 10), '#ffe9b8', -15.2, 2.62, z); pj.tambah(new T.TorusGeometry(.15, .014, 8, 24), '#c99a45', -15.2, 2.62, z, 0, PI / 2); pj.tambah(new T.ConeGeometry(.1, .12, 8), '#c99a45', -15.2, 2.8, z); } pj.aras = undefined;
  papanWaktu(pj);
}
const jm = d => { const k = new Date(+d + 8 * 36e5), h = k.getUTCHours(); return (h % 12 || 12) + ':' + String(k.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' pagi' : h < 13 ? ' tgh' : h < 19 ? ' ptg' : ' mlm'); };
export function papanWaktu(pj) {
  const S = pj.solat, n = waktuKini(), k = n.w.hari + n.nama; if (S.waktu === k) return; S.waktu = k; const c = S.cv.getContext('2d'); c.fillStyle = '#123b32'; c.fillRect(0, 0, 1024, 640); c.fillStyle = '#fff2c9'; c.font = '74px Bangers'; c.letterSpacing = '4px'; c.textAlign = 'center'; c.fillText('WAKTU SOLAT', 512, 84); c.letterSpacing = '0px'; c.font = '700 26px "Comic Neue"'; c.fillStyle = '#a8d3c6'; c.fillText('Anggaran, Kuala Lumpur', 512, 120);
  ['Subuh', 'Zohor', 'Asar', 'Maghrib', 'Isyak'].forEach((w, i) => { const y = 146 + i * 94, a = w === n.nama; c.fillStyle = a ? '#d9a648' : '#1f5a4c'; c.beginPath(); c.roundRect(60, y, 904, 80, 20); c.fill(); c.fillStyle = a ? '#2b1a05' : '#fff8e2'; c.font = '700 50px "Comic Neue"'; c.textAlign = 'left'; c.fillText(w, 100, y + 57); c.textAlign = 'right'; c.fillText(jm(n.w[w]), 924, y + 57); }); S.tek.needsUpdate = true;
}
export function majuSolat(pj, dt) {
  const S = pj.solat; S.t = (S.t || 0) + dt; if ((S.k = (S.k || 0) - dt) < 0) { S.k = 20; papanWaktu(pj); } const m = S.m4 ??= new T.Matrix4();
  for (const t of S.taps) if (t.pc.visible) { t.pc.scale.x = t.pc.scale.z = 1 + Math.sin(S.t * 41) * .13; for (let i = 0; i < 14; i++) { const q = (S.t * 1.9 + i / 14) % 1, a = i * 2.4; m.makeScale(1 - q, 1 - q, 1 - q).setPosition(t.px + Math.cos(a) * q * .13, .12 + q * (1 - q) * .42, t.z + Math.sin(a) * q * .13); t.bh.setMatrixAt(i, m); } t.bh.instanceMatrix.needsUpdate = true; }
}

// ---- kedudukan badan (meter, hadapan = z, asal = tapak kaki berdiri)
// y,z pinggang · p condong pinggang · s,c tulang belakang · n,h leher & kepala · a buku lali [y,z] · t arah kaki · l arah lutut
const KY = b => b.kakiY;
export const SIKAP = {
  berdiri: b => ({ y: .858, z: 0, p: 0, s: 0, c: 0, n: .1, h: .12, ay: KY(b), az: -.025, ax: .085, t: 0, ly: 0, lz: 1 }),
  tegak: b => ({ y: .858, z: 0, p: 0, s: 0, c: 0, n: .02, h: 0, ay: KY(b), az: -.025, ax: .085, t: 0, ly: 0, lz: 1 }),
  rukuk: b => ({ y: .842, z: -.15, p: 1.12, s: .16, c: .12, n: .04, h: .1, ay: KY(b), az: -.025, ax: .085, t: 0, ly: 0, lz: 1 }),
  lutut: () => ({ y: .42, z: .27, p: .35, s: .1, c: .1, n: .1, h: .15, ay: .11, az: -.02, ax: .08, t: 1.15, ly: -.3, lz: 1 }),
  sujud: b => ({ y: .43, z: .28, p: Math.acos(T.MathUtils.clamp(-.27 / b.tinggiBadan, -.9, 0)) - .3, s: .28, c: .22, n: -.3, h: -.35, ay: .11, az: -.02, ax: .08, t: 1.15, ly: -.6, lz: 1 }),
  duduk: () => ({ y: .235, z: .06, p: .06, s: .02, c: .02, n: .12, h: .16, ay: .075, az: -.03, ax: .075, t: 2.5, ly: .1, lz: 1 }),
  bentang: b => ({ y: .50, z: -.13, p: .85, s: .25, c: .2, n: -.1, h: -.05, ay: KY(b), az: -.025, ax: .11, t: 0, ly: .2, lz: 1 }),
};
const E = V(), sisi2 = [['left', 1], ['right', -1]];
export const GERAK = {
  *kePose(nama, s = 1, tiap) { const b = this.badan; b.sikap(SIKAP[nama](b), s); yield* this.tunggu(s, tiap); },
  // tangan: fungsi (bahagian, tanda) -> [kedudukan, jari, tapak, siku]
  tangan(k) { const b = this.badan, w = !this.lelaki; for (const [s, q] of sisi2) { const [p, j, t, e] = { takbir: [[q * .155, 1.285, .075], [0, 1, .05], [0, .1, 1], [q, -.7, -.1]], dada: s === 'left' ? [[.075, w ? 1.045 : .985, .185], [-1, .04, .1], [0, 0, -1], [1, -.8, -.1]] : [[-.055, w ? 1.075 : 1.015, .215], [1, .02, .06], [0, 0, -1], [-1, -.8, -.1]], lutut: [[q * .10, .53, -.02], [0, -1, .12], [0, -.12, -1], [q, .1, -.2]], lantai: [[q * .185, .045, .64], [-q * .05, 0, 1], [0, -1, 0], [q * .8, .35, -.7]], peha: [[q * .10, w ? .30 : .262, .25], [0, -.22, 1], [0, -1, -.2], [q, -.3, -.6]], doa: [[q * .075, this._rendah ? .56 : 1.06, .24], [-q * .12, .8, .6], [0, .6, -.8], [q * .7, -1, 0]], tapakan: [[q * .2, .16, .42], [0, -.35, 1], [0, -1, 0], [q, .2, -.4]] }[k]; b.capai(s, b.titik(...p), b.arah(...j), b.arah(...t), b.arah(...e)); } },
  // --- pakai & tanggal
  *tukarTudung(ke) { const b = this.badan; b.genggam.left = b.genggam.right = .4; let q0 = 0; yield* this.tunggu(1.5, (d, q) => { q0 = q; const u = licin(q, .1, 1.1), g = licin(q, 1.0, 1.4); for (const [s, k] of sisi2) b.capai(s, b.titik(k * (.17 - g * .04), .98 + .42 * u, .2 - .12 * u), b.arah(-k * .5, .9, .1), b.arah(-k, 0, -.2), b.arah(k, -.3, 0)); }); b.pakai(ke); yield* this.tunggu(1.4, (d, q) => { const u = licin(q, 0, 1.2); for (const [s, k] of sisi2) b.capai(s, b.titik(k * (.13 + Math.sin(u * PI) * .1), 1.4 - .42 * u, .08 + .15 * u), b.arah(-k * .5, .9 - u, .2 + u * .5), b.arah(-k, 0, -.4), b.arah(k, -.4, 0)); }); b.lepas(); b.genggam.left = b.genggam.right = .22; },
  get kainTudung() { const m = this.model || '', w = m.includes('sakura') ? '#ff9fbd' : m.includes('salju') ? '#ffffff' : m.includes('puteri') ? '#ffc6cd' : m.includes('biru') ? '#a9c8e6' : m.includes('raya') ? '#ffc9cf' : this.badan.kopiah ? '#ffffff' : '#ffffff'; return w; },
  *almari(buka) { // buka = tanggal & simpan; sebaliknya ambil & pakai semula
    const A = this.w.pj.almari, b = this.badan; let n = 0; if (!b.bolehTanggal || (buka ? b.kepalaKini === 'rambut' : b.kepalaKini !== 'rambut')) return; this.sibuk = true; const nm = this.lelaki ? 'kopiah' : 'tudung'; try {
      while (A.guna && A.guna !== this && n < 25) n += yield; A.guna = this; this.buat = buka ? 'Simpan ' + nm + ' dalam almari' : 'Ambil ' + nm; yield* this.jalan(A, A.yaw);
      if (buka) { b.pandang = null; yield* this.tukarTudung('rambut'); } const kain = A.kain(this.lelaki, this.kainTudung); if (buka) pegangKain(this, kain);
      yield* this.tunggu(.8, (d, q) => { if (buka) dukung(this, 0); b.capai(buka ? 'left' : 'right', b.titik(buka ? .12 : -.12, 1.0, .3 + .14 * Math.min(1, q)), b.arah(0, 0, 1), b.arah(0, -1, 0)); }); A.tuju = 1; this.sfx('kreek', '#c98f61'); b.pandang = V(A.x, 1.2, A.z - 1);
      yield* this.tunggu(.8, () => buka && dukung(this, 0)); if (!buka) { A.ambil(this); }
      yield* this.tunggu(1.1, (d, q) => { const u = licin(q, .1, .9); if (buka) dukung(this, u); else for (const [s, k] of sisi2) b.capai(s, b.titik(k * .1, 1.05 + .25 * u, .2 + .28 * u), b.arah(0, .2, 1), b.arah(-k, 0, 0)); });
      if (buka) { kain.removeFromParent(); this.barang = null; A.simpan(this, kain); } else { A.kosongkan(this); pegangKain(this, kain); } b.genggam.left = b.genggam.right = .3; yield* this.tunggu(.7, (d, q) => { if (!buka) dukung(this, 1 - licin(q, 0, .7)); else b.lepas(); }); A.tuju = 0; if (!buka) { kain.removeFromParent(); this.barang = null; yield* this.tukarTudung(this.lelaki ? 'kopiah' : 'tudung'); } b.pandang = null; yield* this.tunggu(.4);
    } finally { if (A.guna === this) A.guna = null; A.tuju = 0; b.pandang = null; this.sibuk = false; b.lepas(); if (!buka && b.kepalaKini === 'rambut') { b.pakai(this.lelaki ? 'kopiah' : 'tudung'); A.kosongkan(this); } }
  },
  // --- wuduk
  *wuduk() {
    const S = this.w.pj.solat, b = this.badan; this.buat = 'Pergi ambil wuduk'; let t, n = 0; while (!(t = S.taps.find(x => !x.guna)) && n < 60) n += yield; t ??= S.taps[0]; t.guna = this; try {
      yield* this.jalan(t, t.yaw); this.buat = 'Ambil wuduk'; t.pc.visible = t.bh.visible = true; this.sfx('srrrrr', '#3d9be0'); b.condong = .3; b.pandang = b.titik(0, .7, .45); const air = [.0, .78, .42], bawah = (u = 0) => { for (const [s, k] of sisi2) b.capai(s, b.titik(k * .05 + Math.sin(u * 9) * .015 * k, air[1], air[2] + Math.cos(u * 9) * .015), b.arah(-k * .45, -.1, 1), b.arah(-k * .5, .85, 0)); };
      b.genggam.left = b.genggam.right = .3; yield* this.tunggu(2.4, (d, q) => bawah(q)); // tapak tangan
      const kali = function* (a, s, f) { for (let i = 0; i < 2; i++) { yield* a.tunggu(.75, () => bawah(0)); yield* a.tunggu(s, f); } };
      yield* kali(this, 1, (d, q) => { b.mulut(E); b.capai('right', E.add(b.arah(-.06, -.05, .07).multiplyScalar(1)), b.arah(.6, .7, -.1), b.arah(.3, .2, -1), b.arah(-1, -.6, .1)); b.capai('left', b.titik(.05, .8, .4), b.arah(-.4, 0, 1), b.arah(-.4, 1, 0)); }); // kumur & hidung
      b.condong = .22; yield* kali(this, 1.3, (d, q) => { b.kepala(E); const u = licin(q, .1, 1); for (const [s, k] of sisi2) b.capai(s, V().copy(E).add(b.arah(k * .06, .015 - .11 * u, .16)), b.arah(-k * .25, 1, .05), b.arah(-k * .15, 0, -1), b.arah(k, -.7, .1)); }); // muka
      for (const [s, k, o] of [['right', -1, 'left'], ['left', 1, 'right']]) for (let i = 0; i < 2; i++) yield* this.tunggu(1.5, (d, q) => { const u = licin(q, .15, 1.2); b.capai(s, b.titik(k * .03, .83, .44), b.arah(-k * .3, -.15, 1), b.arah(-k, .2, 0), b.arah(k, -.7, -.5)); b.capai(o, b.titik(k * (.04 + u * .12), .87 + u * .1, .40 - u * .2), b.arah(k * .8, -.2, .4), b.arah(-k * .2, -1, 0), b.arah(-k, -.6, 0)); }); // tangan hingga siku
      yield* this.tunggu(.7, () => bawah(0)); b.condong = .1; yield* this.tunggu(1.5, (d, q) => { b.kepala(E); const u = Math.sin(licin(q, .1, 1.3) * PI); for (const [s, k] of sisi2) b.capai(s, V().copy(E).add(b.arah(k * .06, .2 + .03 * u, .1 - .12 * u)), b.arah(-k * .5, .6, -.5), b.arah(0, -1, -.3), b.arah(k, -.3, .2)); }); // kepala
      yield* this.tunggu(1.2, (d, q) => { b.kepala(E); for (const [s, k] of sisi2) b.capai(s, V().copy(E).add(b.arah(k * .125, .05 + Math.sin(q * 8) * .012, .02)), b.arah(-k * .1, 1, .1), b.arah(-k, 0, 0), b.arah(k, -.6, 0)); }); // telinga
      b.condong = 0; b.lepas(); yield* this.kePose('bentang', .9); for (const k of [-1, 1]) yield* this.tunggu(1.9, (d, q) => { const g = Math.sin(q * 7) * .05; b.capai(k > 0 ? 'left' : 'right', b.titik(k * .11, .17, .02 + g), b.arah(0, -.3, 1), b.arah(0, -1, 0)); b.capai(k > 0 ? 'right' : 'left', b.titik(k * .03, .19, .07 - g), b.arah(k * .5, -.3, .8), b.arah(0, -1, 0)); }); b.lepas(); yield* this.kePose('tegak', .9); yield* b.tamatSikap(this); // kaki
      t.pc.visible = t.bh.visible = false; b.pandang = null; yield* this.tunggu(1.8, () => this.tangan('doa'));
    } finally { t.pc.visible = t.bh.visible = false; if (t.guna === this) t.guna = null; b.condong = 0; b.pandang = null; b.lepas(); b.gayaMati(); }
  },
  *kasut(ada) { const b = this.badan, R = { x: -13.05, z: 1.25, yaw: PI / 2 }; yield* this.jalan(R, R.yaw); this.buat = ada ? 'Pakai kasut' : 'Buka kasut'; yield* this.kePose('bentang', .8); let k = 0; yield* this.tunggu(1.3, (d, q) => { for (const [s, z] of sisi2) b.capai(s, b.titik(z * .09, .14, .1), b.arah(0, -.6, 1), b.arah(-z, -.2, 0)); if (q > .7 && !k) { k = 1; b.kasut(ada); } }); b.lepas(); b.sikap(SIKAP.tegak(b), .8); yield* this.tunggu(.85); yield* b.tamatSikap(this); },
  // --- satu solat penuh
  *solat(sesi) {
    const S = this.w.pj.solat, b = this.badan, pj = this.w.pj; sesi ??= { ahli: new Set([this]), sedia: new Set(), nama: waktuKini().nama || 'Dhuha' }; sesi.ahli.add(this); this.sibuk = true; this.solatKini = true; let tp, sj, tk, gl; const asal = b.kepalaKini, wanita = !this.lelaki && b.ada.Telekung;
    try {
      if (b.kepalaKini === 'rambut') { yield* this.almari(false); this.sibuk = true; }
      yield* this.kasut(false); yield* this.wuduk();
      if (wanita) { this.buat = 'Pakai telekung'; const R = S.rakTelekung; let n = 0; while (R.guna && R.guna !== this && n < 20) n += yield; R.guna = this; try { yield* this.jalan({ x: R.x + r(-.25, .25), z: R.z }, R.yaw); tk = S.telekung.find(x => x.visible); yield* this.tunggu(1, (d, q) => { for (const [s, k] of sisi2) b.capai(s, b.titik(k * .12, 1.3, .3 + .2 * Math.min(1, q)), b.arah(0, .4, 1), b.arah(-k, 0, 0)); }); if (tk) tk.visible = false; yield* this.tukarTudung('telekung'); } finally { if (R.guna === this) R.guna = null; } }
      // ambil sejadah
      this.buat = 'Ambil sejadah'; const Q = S.rakSejadah; let n = 0; while (Q.guna && Q.guna !== this && n < 20) n += yield; Q.guna = this; gl = S.gulung.findLast(x => x.visible) || S.gulung[0]; const wi = S.gulung.indexOf(gl) % 4; sj = new Sejadah(wi); const gul = sj.g; try { yield* this.jalan({ x: gl.position.x * .6 - 15.7 * .4, z: Q.z }, Q.yaw); b.condong = .25; yield* this.tunggu(1.1, (d, q) => b.capai('right', V(gl.position.x, gl.position.y + .08, gl.position.z + .28), b.arah(0, -.1, 1), b.arah(0, -1, 0))); gl.visible = false; b.condong = 0; pj.s.add(gul); } finally { if (Q.guna === this) Q.guna = null; }
      const kelek = () => { b.capai('right', b.titik(-.2, .93, .2), b.arah(.35, .05, 1), b.arah(1, .2, 0), b.arah(-1, -.8, -.3)); gul.position.copy(b.titik(-.17, .87, .27)); gul.rotation.set(0, b.akar.rotation.y + PI / 2 + .25, 0); gul.children[1].position.set(0, .06, 0); };
      // pilih tempat: imam lelaki di depan bila berjemaah, lelaki saf kedua, perempuan di belakang
      const lel = [...sesi.ahli].filter(a => a.lelaki); const imam = this.lelaki && sesi.ahli.size > 1 && (sesi.imam ??= lel[0]) === this; const L = S.tempat[imam ? 'imam' : this.lelaki ? 'lelaki' : 'wanita']; tp = L.find(x => !x.guna) || S.tempat.lelaki.find(x => !x.guna) || L[0]; tp.guna = this; this.buat = 'Bentang sejadah';
      yield* bawaSambilJalan(this, this.jalan({ x: tp.x + .02, z: tp.z }, tp.yaw), kelek);
      b.pindah(tp.x, tp.z, tp.yaw); b.lepas(); gul.position.set(tp.x + .22, 0, tp.z); gul.rotation.set(0, PI / 2, 0); sj.bentang(0); b.pandang = b.titik(0, .05, .9); b.sikap(SIKAP.bentang(b), .9); const g0 = b.titik(0, .87, .27), g1 = V(tp.x - .25, 0, tp.z); gul.position.copy(g0); yield* this.tunggu(.9, (d, q) => { const u = licin(q, 0, .85); gul.position.lerpVectors(g0, g1, u); this.tangan('tapakan'); }); b.pandang = null;
      const x0 = tp.x + .16; yield* this.tunggu(1.5, (d, q) => { const u = licin(q, 0, 1.4); gul.position.x = T.MathUtils.lerp(tp.x - .25, x0, Math.min(1, u * 1.6)); sj.bentang(Math.max(.02, u)); this.tangan('tapakan'); }); gul.position.x = x0; sj.bentang(1); b.lepas(); yield* this.kePose('tegak', .9);
      // tunggu jemaah lain, kemudian mula serentak
      sesi.sedia.add(this); this.buat = sesi.ahli.size > 1 ? 'Tunggu jemaah' : 'Bersedia solat'; let h = 0; while (!sesi.mula && [...sesi.ahli].some(a => !sesi.sedia.has(a) && !a.pergi && a.solatKini) && h < 110) h += yield; sesi.mula = true; if (sesi.imam && sesi.imam !== this) yield* this.tunggu(.45);
      this.buat = 'Solat ' + sesi.nama; b.emosi = 'relaxed'; b.khusyuk = 1; yield* this.gerakSolat(RAKAAT[sesi.nama] || 2); this.w.selesaiSolat?.(this, sesi); b.khusyuk = 0;
      // bangun, gulung, pulangkan
      this.buat = 'Lipat sejadah'; b.lepas(); yield* this.kePose('lutut', 1); yield* this.kePose('bentang', .8); yield* this.tunggu(1.4, (d, q) => { sj.bentang(1 - licin(q, 0, 1.3)); this.tangan('tapakan'); }); const g2 = gul.position.clone(); b.sikap(SIKAP.tegak(b), .8); yield* this.tunggu(.8, (d, q) => { gul.position.lerpVectors(g2, b.titik(-.17, .87, .27), licin(q, 0, .8)); b.capai('right', b.titik(-.2, .5 + .43 * licin(q, 0, .8), .3), b.arah(.35, .05, 1), b.arah(1, .2, 0)); }); yield* b.tamatSikap(this); tp.guna = null; tp = null;
      yield* bawaSambilJalan(this, this.jalan({ x: gl.position.x * .6 - 15.7 * .4, z: Q.z }, Q.yaw), kelek); b.condong = .25; yield* this.tunggu(.9, (d, q) => { b.capai('right', V(gl.position.x, gl.position.y + .1, gl.position.z + .3), b.arah(0, -.1, 1), b.arah(0, -1, 0)); gul.position.lerp(V(gl.position.x, gl.position.y - .06, gl.position.z + .1), licin(q, 0, .9)); }); gul.removeFromParent(); gl.visible = true; b.condong = 0; b.lepas();
      if (wanita) { this.buat = 'Simpan telekung'; const R = S.rakTelekung; yield* this.jalan({ x: R.x + r(-.25, .25), z: R.z }, R.yaw); yield* this.tukarTudung('tudung'); if (tk) tk.visible = true; tk = null; }
      yield* this.kasut(true); b.emosi = 'happy'; yield* this.tunggu(.4);
    } finally { b.kasut(true); sj?.g.removeFromParent(); if (gl) gl.visible = true; if (tk) tk.visible = true; if (tp) tp.guna = null; b.gayaMati(); b.khusyuk = 0; b.tunjuk = 0; b.lepas(); b.condong = 0; b.pandang = null; if (b.kepalaKini === 'telekung') b.pakai('tudung'); this.sibuk = false; this.solatKini = false; sesi.ahli.delete(this); }
  },
  *gerakSolat(n) {
    const b = this.badan, tahan = (k, s) => this.tunggu(s, () => this.tangan(k)), ke = (p, s, k) => this.kePose(p, s, () => k && this.tangan(k)); this._rendah = false; b.genggam.left = b.genggam.right = .06; const takbir = function* (a) { yield* a.tunggu(1.1, () => a.tangan('takbir')); };
    yield* ke('berdiri', .8); yield* this.tunggu(1.2); yield* takbir(this); yield* tahan('dada', 7);
    for (let i = 1; i <= n; i++) {
      if (i > 1) yield* tahan('dada', 5); yield* takbir(this); yield* ke('rukuk', 1.25, 'lutut'); yield* tahan('lutut', 2.6); b.sikap(SIKAP.tegak(b), 1.2); yield* this.tunggu(1.2, (d, q) => q < .5 ? this.tangan('lutut') : this.tangan('takbir')); b.lepas(); yield* this.tunggu(1.5);
      yield* ke('lutut', 1.15, null); yield* ke('sujud', 1, 'lantai'); yield* tahan('lantai', 2.8); yield* ke('duduk', 1.2, 'peha'); yield* tahan('peha', 1.7); yield* ke('sujud', 1.05, 'lantai'); yield* tahan('lantai', 2.8);
      if (i === 2 || i === n) { yield* ke('duduk', 1.2, 'peha'); b.genggam.right = .75; yield* tahan('peha', 2.4); b.tunjuk = 1; yield* tahan('peha', i === n ? 5.5 : 2.6); b.tunjuk = 0; b.genggam.right = .06; if (i < n) { yield* ke('lutut', 1, null); yield* ke('berdiri', 1.15); yield* takbir(this); } }
      else { yield* ke('lutut', .9, null); b.lepas(); yield* ke('berdiri', 1.15); }
    }
    for (const y of [-1, 1]) { b.toleh = y * 1.15; yield* tahan('peha', 2.1); b.toleh = 0; yield* tahan('peha', .8); } // salam kanan, kiri
    this._rendah = true; b.genggam.left = b.genggam.right = .12; this.buat = 'Berdoa'; yield* tahan('doa', 6); yield* this.tunggu(1.2, (d, q) => { b.kepala(E); const u = licin(q, .1, 1); for (const [s, k] of sisi2) b.capai(s, V().copy(E).add(b.arah(k * .055, .01 - .11 * u, .15)), b.arah(-k * .25, 1, .05), b.arah(-k * .15, 0, -1), b.arah(k, -.7, .1)); }); this._rendah = false; b.lepas(); b.genggam.left = b.genggam.right = .22; yield* this.tunggu(.6);
  },
};
function* bawaSambilJalan(a, jln, tiap) { const lama = a.berdiri; a.berdiri = function* () { }; try { let x; while (!(x = jln.next(a._dt || .016)).done) { tiap(); a._dt = yield; } tiap(); } finally { delete a.berdiri; } }
// kain tudung / kopiah dalam tangan
function pegangKain(a, k) { a.badan.akar.add(k); a.barang = k; a.badan.genggam.left = a.badan.genggam.right = .45; dukung(a, 0); }
function dukung(a, u) { const b = a.badan, k = a.barang; if (!k) return; const y = 1.02 + .2 * u, z = .27 + .22 * u; k.position.set(0, y, z); for (const [s, q] of sisi2) b.capai(s, b.titik(q * .105, y - .01, z - .06), b.arah(-q * .15, .1, 1), b.arah(-q * .8, .6, 0), b.arah(q, -.8, -.2)); }

// almari pakaian: pintu betul-betul buka, tudung yang disimpan nampak tergantung
export function binaAlmari(pj, x, z) {
  const G = [], c = '#fff4ee', d = '#e7c9b4'; pj.kotak(1.5, .08, .5, 0, 0, 0, c, .02, 0, G); pj.kotak(1.54, .07, .54, 0, 1.86, 0, c, .02, 0, G); pj.kotak(1.5, 1.9, .04, 0, 0, -.23, d, .01, 0, G); for (const s of [-1, 1]) pj.kotak(.05, 1.88, .5, s * .725, 0, 0, c, .015, 0, G); pj.kotak(1.42, .03, .42, 0, .52, 0, d, .008, 0, G); pj.kotak(1.42, .03, .42, 0, .27, 0, d, .008, 0, G); pj.tambah(new T.CylinderGeometry(.014, .014, 1.42, 10), '#c99a45', 0, 1.7, -.02, 0, 0, PI / 2, G);
  for (let i = 0; i < 4; i++) { pj.kotak(.26, .07, .3, -.5 + i * .33, .55, 0, ['#ff9fbd', '#8fd3ff', '#ffd166', '#b9a8ff'][i], .025, 0, G); pj.kotak(.24, .06, .28, -.5 + i * .33, .3, 0, ['#fff', '#ffc6cd', '#a9c8e6', '#7ed7a4'][i], .025, 0, G); } pj.pasang(G, x, z, 0); pj.blok(x, z, 1.55, .55); pj.tapak(x, z, 1.7, .8);
  const A = pj.almari = { x: x + .05, z: z + .98, yaw: PI, guna: null, tuju: 0, q: 0, pintu: [], gantung: new Map(), n: 0 };
  for (const s of [-1, 1]) { const P = []; pj.kotak(.72, 1.74, .035, -s * .36, .1, 0, '#ffd9e4', .015, 0, P); pj.kotak(.56, 1.5, .012, -s * .36, .22, .02, '#ffeef3', .01, 0, P); pj.bola(.026, -s * .65, 1, .035, '#e0b063', 1, P); const m = new T.Group(); m.add(pj.siap(P)); m.position.set(x + s * .725, 0, z + .265); pj.s.add(m); A.pintu.push([m, s]); }
  const kainG = (() => { const G = new T.PlaneGeometry(1, 1, 16, 14), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = .5 - a.getY(i); a.setXYZ(i, u * (.105 + v * .03), -v * .5 + .02, .035 * Math.cos(u * 1.4) * (1 - v * .4) + Math.sin(u * 9 + v * 3) * .012 * v); } G.computeVertexNormals(); return G; })();
  A.kain = (lelaki, w) => { const g = new T.Group(); if (lelaki) { const k = new T.Mesh(new T.CylinderGeometry(.092, .098, .08, 28), toon({ color: w })); g.add(k); } else { const m = toon({ color: w, side: T.DoubleSide }), p = new T.Mesh(kainG, m), q = new T.Mesh(kainG, m); q.rotation.y = PI; q.scale.y = .86; g.add(p, q); } g.traverse(o => o.castShadow = true); return g; };
  A.simpan = (a, k) => { A.kosongkan(a); const n = A.lelaki, i = [...Array(6).keys()].find(j => ![...A.gantung.values()].some(o => o.slot === j)) ?? 0; k.slot = i; if (a.lelaki) k.position.set(x - .55 + i * .22, .66, z + .1); else { k.position.set(x - .55 + i * .22, 1.66, z - .02); k.rotation.y = 1.1; k.scale.y = 1.5; } pj.s.add(k); A.gantung.set(a.id, k); };
  A.ambil = () => { }; A.kosongkan = a => { A.gantung.get(a.id)?.removeFromParent(); A.gantung.delete(a.id); };
  A.maju = dt => { A.q += (A.tuju - A.q) * Math.min(1, dt * 4.5); for (const [m, s] of A.pintu) m.rotation.y = s * A.q * 1.9; };
}
