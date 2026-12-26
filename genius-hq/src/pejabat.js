// Ruang pejabat GENIUS DIGITAL HQ: lantai, dinding, perabot, cahaya ikut waktu sebenar.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const YM = .62; // meja serong supaya badan & tangan nampak dari kamera
const W = 9, D = 6, TW = 3.5;
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
let grad; const gradasi = () => { if (grad) return grad; grad = new T.DataTexture(new Uint8Array([120, 176, 222, 255]), 4, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true; return grad; };
export const toon = o => new T.MeshToonMaterial({ gradientMap: gradasi(), ...o });

export class Pejabat {
  constructor(scene) {
    this.s = scene; this.g = []; this.halang = []; this.meja = []; this.lampu = []; this.kerusi = []; this.t = 0;
    this.cahaya(); this.kulit(); this.pantri(); this.santai(); this.katil(); this.hiasan(); this.gabung();
  }
  // ---- alat binaan (semua perabot statik digabung jadi satu mesh supaya laju)
  tambah(geo, warna, x, y, z, ry = 0, rx = 0, rz = 0, ke = this.g) {
    const G = geo.index ? geo.toNonIndexed() : geo; G.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    const c = new T.Color(warna), n = G.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    G.setAttribute('color', new T.BufferAttribute(a, 3)); G.deleteAttribute('uv'); ke.push(G);
  }
  kotak(w, h, d, x, y, z, c, r = .03, ry = 0, ke) { this.tambah(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y + h / 2, z, ry, 0, 0, ke); }
  silinder(r1, r2, h, x, y, z, c, ke, n = 20) { this.tambah(new T.CylinderGeometry(r1, r2, h, n), c, x, y + h / 2, z, 0, 0, 0, ke); }
  bola(r, x, y, z, c, sy = 1, ke) { const G = new T.SphereGeometry(r, 16, 12); G.scale(1, sy, 1); this.tambah(G, c, x, y, z, 0, 0, 0, ke); }
  siap(ke, bayang = true) { const m = new T.Mesh(mergeGeometries(ke), toon({ vertexColors: true })); m.castShadow = bayang; m.receiveShadow = true; return m; }
  gabung() { this.s.add(this.siap(this.g)); this.g = []; }
  tapak(x, z, w, d, k = .32) { // bayang lembut bawah perabot
    this._tb ??= kanvas(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(38,22,60,1)'); g.addColorStop(.55, 'rgba(38,22,60,.55)'); g.addColorStop(1, 'rgba(38,22,60,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const m = new T.Mesh(new T.PlaneGeometry(w * 1.35, d * 1.45), new T.MeshBasicMaterial({ map: this._tb, transparent: true, opacity: k, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.renderOrder = 1; this.s.add(m); return m;
  }
  blok(x, z, w, d) { this.halang.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); }

  cahaya() {
    this.hemi = new T.HemisphereLight('#ffffff', '#cdb7d8', 1.7); this.s.add(this.hemi);
    const m = this.matahari = new T.DirectionalLight('#fff1dc', 2.1); m.position.set(-6, 13, 9); m.castShadow = true; m.shadow.mapSize.set(2048, 2048); const c = m.shadow.camera; c.left = -11; c.right = 11; c.top = 9; c.bottom = -9; c.near = 1; c.far = 32; m.shadow.bias = -.0006; m.shadow.normalBias = .03; m.shadow.radius = 5; this.s.add(m, m.target);
  }
  kulit() {
    // lantai kayu
    const kayu = kanvas(1024, 1024, (c, w) => { const W = ['#e9c9a0', '#e3bf93', '#edcfa8', '#dfb98c', '#e6c498']; const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
      for (let r = 0; r < 12; r++) { const h = w / 12; let x = -rnd(r) * 300; let i = 0; while (x < w) { const L = 260 + rnd(r * 9 + i) * 180; c.fillStyle = W[Math.floor(rnd(r * 31 + i * 7) * 5)]; c.fillRect(x, r * h, L, h); c.strokeStyle = 'rgba(150,100,60,.10)'; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const y = r * h + 10 + rnd(r + i * 3 + k) * (h - 20); c.beginPath(); c.moveTo(x + 8, y); c.bezierCurveTo(x + L * .3, y + 6 * (rnd(k + i) - .5), x + L * .6, y - 6 * rnd(k), x + L - 8, y); c.stroke(); } c.fillStyle = 'rgba(120,70,40,.32)'; c.fillRect(x, r * h, 2, h); x += L; i++; } c.fillStyle = 'rgba(120,70,40,.28)'; c.fillRect(0, r * h, w, 2); } });
    kayu.wrapS = kayu.wrapT = T.RepeatWrapping; kayu.repeat.set(4.4, 3);
    const lantai = new T.Mesh(new T.PlaneGeometry(W * 2, D * 2), toon({ map: kayu })); lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true; this.s.add(lantai);
    this.kotak(W * 2 + .5, .35, D * 2 + .5, 0, -.36, 0, '#4b3a78', .1);
    // dinding belakang dengan tingkap besar
    const dw = '#f3ecff', dk = '#5b4b9a', bw = .25;
    this.kotak(W * 2 + .5, .75, bw, 0, 0, -D - bw / 2, dw, .01); this.kotak(W * 2 + .5, .45, bw, 0, TW - .45, -D - bw / 2, dw, .01);
    this.kotak(W * 2 + .5, .1, bw + .06, 0, 0, -D - bw / 2 + .02, dk, .01); this.kotak(W * 2 + .56, .1, bw + .1, 0, TW, -D - bw / 2, dk, .02);
    this.kotak(6.1, TW - .1, bw, 6.15, .05, -D - bw / 2, dw, .01); this.kotak(.35, TW - .1, bw, -W, .05, -D - bw / 2, dw, .01);
    for (let i = 0; i <= 4; i++) this.kotak(.09, 2.32, .12, -8.8 + i * 2.98, .73, -D - .08, '#ffffff', .01);
    this.kotak(12, .08, .2, -2.85, .73, -D + .02, '#ffffff', .02); this.kotak(12, .06, .1, -2.85, 1.9, -D - .08, '#ffffff', .01);
    // langit + bandar (kanvas, ikut jam)
    this.cv = document.createElement('canvas'); this.cv.width = 1536; this.cv.height = 384; this.langit = new T.CanvasTexture(this.cv); this.langit.colorSpace = T.SRGBColorSpace;
    const lg = new T.Mesh(new T.PlaneGeometry(12.6, 3.1), new T.MeshBasicMaterial({ map: this.langit })); lg.position.set(-2.8, 1.95, -D - .35); this.s.add(lg); this.lukisLangit();
    // dinding kiri & kanan
    for (const s of [-1, 1]) { const pj = s > 0 ? [[-D, -.55], [.75, 2.4]] : [[-D, 2.4]]; for (const [a, b] of pj) { this.kotak(bw, TW, b - a, s * (W + bw / 2), 0, (a + b) / 2, s < 0 ? '#ebe2ff' : '#ffe9ee', .01); this.kotak(bw + .06, .1, b - a, s * (W + bw / 2 - .02), 0, (a + b) / 2, dk, .01); this.kotak(bw + .1, .1, b - a, s * (W + bw / 2), TW, (a + b) / 2, dk, .02); }
      this.kotak(bw, .42, D - 2.4, s * (W + bw / 2), 0, (D + 2.4) / 2, s < 0 ? '#ebe2ff' : '#ffe9ee', .01); this.kotak(bw + .1, .07, D - 2.4, s * (W + bw / 2), .42, (D + 2.4) / 2, dk, .02); }
    // pintu
    this.kotak(bw, TW - 2.35, 1.3, W + bw / 2, 2.35, .1, '#ffe9ee', .01); this.kotak(bw + .1, .1, 1.3, W + bw / 2, TW, .1, dk, .02);
    this.kotak(.34, 2.4, .1, W + .1, 0, -.58, '#7c5cff', .02); this.kotak(.34, 2.4, .1, W + .1, 0, .78, '#7c5cff', .02); this.kotak(.34, .1, 1.45, W + .1, 2.35, .1, '#7c5cff', .02);
    this.pintu = new T.Mesh(new RoundedBoxGeometry(.07, 2.32, 1.24, 2, .02), toon({ color: '#ffb8cf' })); this.pintu.position.set(W + .16, 1.17, .1); this.s.add(this.pintu); this.pintuBuka = 0;
    this.papanNama();
  }
  papanNama() {
    const t = kanvas(2048, 420, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle';
      const tulis = (s, y, sz, w1, w2) => { c.font = `${sz}px Bangers`; c.lineJoin = 'round'; for (const [b, l] of [[70, 26], [34, 16]]) { c.shadowColor = w1; c.shadowBlur = b; c.strokeStyle = w1; c.lineWidth = l; c.globalAlpha = .55; c.strokeText(s, w / 2, y); } c.globalAlpha = 1; c.shadowBlur = 18; c.strokeStyle = w2; c.lineWidth = 9; c.strokeText(s, w / 2, y); c.shadowBlur = 0; c.fillStyle = '#fff'; c.fillText(s, w / 2, y); };
      c.letterSpacing = '14px'; tulis('GENIUS DIGITAL HQ', h / 2, 215, '#ff4fa3', '#ff9fd0'); });
    const alas = new T.Mesh(new RoundedBoxGeometry(5.5, 1.22, .1, 3, .05), toon({ color: '#2c2158' })); alas.position.set(6.05, 2.72, -D + .06); this.s.add(alas);
    this.neon = new T.Mesh(new T.PlaneGeometry(5.35, 1.1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); this.neon.position.set(6.05, 2.72, -D + .13); this.s.add(this.neon);
    this.cahayaNeon = new T.PointLight('#ff5fae', 3, 7, 1.6); this.cahayaNeon.position.set(6, 2.5, -4.9); this.s.add(this.cahayaNeon);
  }
  lukisLangit() {
    const c = this.cv.getContext('2d'), w = this.cv.width, h = this.cv.height, d = new Date(), j = d.getHours() + d.getMinutes() / 60; this.jam = j;
    const malam = j < 6.4 || j >= 19.6, senja = (j >= 18 && j < 19.6) || (j >= 6.4 && j < 7.6); this.suasana = malam ? 'malam' : senja ? 'senja' : 'siang';
    const w1 = { siang: ['#4aa8ff', '#a6dcff', '#eaf8ff'], senja: ['#5b4bb5', '#ff8fa8', '#ffd59a'], malam: ['#0d1240', '#2b2a74', '#6a4a9c'] }[this.suasana];
    const g = c.createLinearGradient(0, 0, 0, h); w1.forEach((x, i) => g.addColorStop(i / 2, x)); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = n => { const x = Math.sin(n * 91.7) * 9973.3; return x - Math.floor(x); };
    if (malam) { c.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { c.globalAlpha = .3 + r(i) * .7; c.beginPath(); c.arc(r(i + 7) * w, r(i + 50) * h * .6, .8 + r(i + 3) * 1.6, 0, 7); c.fill(); } c.globalAlpha = 1; c.shadowColor = '#fff6c8'; c.shadowBlur = 40; c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(w * .78, h * .24, 34, 0, 7); c.fill(); c.shadowBlur = 0; }
    else { c.fillStyle = senja ? 'rgba(255,225,215,.9)' : 'rgba(255,255,255,.95)'; for (let i = 0; i < 9; i++) { const x = r(i + 1) * w, y = h * (.12 + r(i + 20) * .4), s = 22 + r(i + 5) * 34; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (k - 2.5) * s * .75, y - Math.sin(k / 5 * Math.PI) * s * .6, s * (.5 + .35 * Math.sin(k / 5 * Math.PI)), 0, 7); c.fill(); } } }
    for (let L = 0; L < 3; L++) { const cl = { siang: ['#b9d8f2', '#8db9e4', '#6493cc'], senja: ['#c98bb4', '#8f62a3', '#5a4286'], malam: ['#3b3a86', '#28276b', '#17173f'] }[this.suasana][L]; let x = -20, i = 0; while (x < w) { const bw = 44 + r(L * 50 + i) * 62, bh = h * (.24 + r(L * 80 + i * 3) * (.42 - L * .09)); c.fillStyle = cl; c.fillRect(x, h - bh, bw, bh); if (r(i + L) > .7) c.fillRect(x + bw / 2 - 2, h - bh - 26, 4, 26); if (L) { c.fillStyle = malam ? '#ffdf8a' : senja ? 'rgba(255,214,140,.8)' : 'rgba(255,255,255,.35)'; for (let a = 8; a < bw - 10; a += 13) for (let b = 12; b < bh - 8; b += 17) if (r(a * 3 + b * 7 + i * 13 + L) > (malam ? .45 : .6)) c.fillRect(x + a, h - bh + b, 6, 8); } x += bw + 3 + r(i) * 14; i++; } }
    // menara berkembar
    c.fillStyle = { siang: '#9fc6ea', senja: '#a873ac', malam: '#4a48a0' }[this.suasana]; for (const x of [w * .43, w * .487]) { for (let k = 0; k < 6; k++) c.fillRect(x - 24 + k * 4, h - 130 - k * 34, 48 - k * 8, 40); c.fillRect(x - 1.5, h - 366, 3, 44); } c.fillRect(w * .43, h - 178, w * .057, 9);
    this.langit.needsUpdate = true;
    const S = { siang: [2.0, 2.0, '#fff4e2', '#ffffff', '#d9c4e6', '#cfe6ff'], senja: [1.55, 1.9, '#ffb98f', '#ffe3e6', '#b493c8', '#f6b8c4'], malam: [1.25, 1.15, '#c9c6ff', '#cfc8ff', '#7d62a8', '#231c4d'] }[this.suasana];
    this.hemi.intensity = S[0]; this.matahari.intensity = S[1]; this.matahari.color.set(S[2]); this.hemi.color.set(S[3]); this.hemi.groundColor.set(S[4]); this.s.background = new T.Color(S[5]); this.malam = malam; this.lampu.forEach(l => l.intensity = malam ? l.userData.m : l.userData.m * .25);
  }
  lampuTitik(x, y, z, warna, m, jauh = 5) { const l = new T.PointLight(warna, m, jauh, 1.5); l.position.set(x, y, z); l.userData.m = m; l.intensity = this.malam ? m : m * .25; this.lampu.push(l); this.s.add(l); }

  // ---- meja kerja: ditambah sendiri bila ada agent baru
  tambahMeja(warna = '#7c5cff') {
    const i = this.meja.length, k = i % 4, b = Math.floor(i / 4); if (b > 2) return null;
    const x = -7.3 + k * 2.25, z = -3.3 + b * 2.75, G = [], M = new T.Group();
    this.kotak(1.6, .05, .78, 0, .58, 0, '#fffaf2', .02, 0, G); this.kotak(1.6, .035, .05, 0, .555, .37, warna, .01, 0, G);
    for (const s of [-1, 1]) { this.kotak(.06, .58, .66, s * .74, 0, 0, '#d9cdf0', .02, 0, G); }
    this.kotak(1.44, .2, .03, 0, .36, .33, warna, .01, 0, G); // panel depan
    // laptop (belakang skrin menghala kamera), rendah supaya muka nampak
    this.kotak(.36, .016, .25, 0, .63, -.17, '#c9c6da', .006, 0, G); this.kotak(.31, .005, .1, 0, .645, -.2, '#565073', .002, 0, G); this.tambah(new RoundedBoxGeometry(.36, .235, .012, 2, .006), '#dcd9ea', 0, .75, -.005, 0, .32, 0, G);
    this.silinder(.05, .042, .1, .5, .63, -.12, ['#ff8fb3', '#6fd3c7', '#ffd166', '#8fb8ff'][i % 4], G); this.kotak(.2, .04, .27, -.52, .63, -.08, '#ff9fb8', .01, .2, G); this.kotak(.18, .035, .25, -.5, .67, -.08, '#8fd3ff', .01, -.1, G);
    this.silinder(.055, .045, .09, .64, .63, .2, '#ffffff', G); for (let n = 0; n < 6; n++) this.bola(.045, .64 + Math.cos(n) * .045, .76 + (n % 2) * .04, .2 + Math.sin(n) * .045, n % 2 ? '#5fbf7f' : '#7ed79a', 1.2, G);
    const m = this.siap(G); M.add(m); M.position.set(x, 0, z); M.rotation.y = YM; this.s.add(M);
    const logo = new T.Mesh(new T.CircleGeometry(.03, 20), new T.MeshBasicMaterial({ color: warna })); logo.position.set(0, .755, .006); logo.rotation.x = .32; logo.position.z = .004; M.add(logo);
    const skrin = new T.Mesh(new T.PlaneGeometry(.33, .205), new T.MeshBasicMaterial({ color: '#8fe3ff' })); skrin.position.set(0, .75, -.014); skrin.rotation.set(.32, Math.PI, 0, 'XYZ'); skrin.rotation.set(-.32, Math.PI, 0); M.add(skrin);
    this.tapak(x, z, 1.8, 1.5); for (const u of [-.5, 0, .5]) this.blok(x + Math.cos(YM) * u, z - Math.sin(YM) * u, .82, .82);
    const kr = this.binaKerusi(warna), t = { jenis: 'meja', x: x - Math.sin(YM) * .56, z: z - Math.cos(YM) * .56, yaw: YM, tolak: .5, meja: M, kerusi: kr, guna: null, alas: { y: .645, d: .37 } };
    kr.position.set(t.x, 0, t.z); kr.rotation.y = YM; this.s.add(kr); this.blokKerusi(t); this.meja.push(t); return t;
  }
  blokKerusi() { }
  papanMeja(t, nama, warna) {
    if (t.tanda) { t.meja.remove(t.tanda); t.tanda.material.map.dispose(); }
    const x = kanvas(512, 96, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.fillStyle = warna; c.font = '54px Bangers'; c.letterSpacing = '3px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nama.toUpperCase().slice(0, 18), w / 2, h / 2 + 4, w - 40); });
    t.tanda = new T.Mesh(new T.PlaneGeometry(1.0, .187), new T.MeshBasicMaterial({ map: x, transparent: true })); t.tanda.position.set(0, .46, .348); t.meja.add(t.tanda);
  }
  binaKerusi(warna) { const G = []; this.kotak(.46, .08, .44, 0, .31, 0, warna, .035, 0, G); this.tambah(new RoundedBoxGeometry(.42, .44, .07, 3, .03), warna, 0, .68, -.235, 0, -.1, 0, G); this.kotak(.05, .2, .04, 0, .36, -.22, '#5a5378', .01, 0, G); this.silinder(.03, .03, .26, 0, .06, 0, '#5a5378', G); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; this.tambah(new T.BoxGeometry(.24, .03, .045), '#5a5378', Math.cos(a) * .12, .065, Math.sin(a) * .12, -a, 0, 0, G); this.bola(.028, Math.cos(a) * .24, .03, Math.sin(a) * .24, '#37315a', 1, G); } const g = new T.Group(); g.add(this.siap(G)); return g; }

  pantri() {
    const z = -5.62; this.kotak(4.4, .86, .66, 5.2, 0, z, '#ffd3df', .03); this.kotak(4.5, .06, .74, 5.2, .86, z + .02, '#fffdf8', .02); for (let i = 0; i < 5; i++) { this.kotak(.8, .7, .03, 3.44 + i * .88, .08, z + .34, i % 2 ? '#ffc2d2' : '#ffe0e8', .02); this.kotak(.22, .025, .03, 3.44 + i * .88, .66, z + .37, '#b8739a', .01); }
    this.kotak(.95, 1.95, .72, 8.3, 0, z + .03, '#9be3dc', .06); this.kotak(.9, .02, .03, 8.3, 1.2, z + .4, '#5fb3ab', .005); this.kotak(.03, .4, .05, 7.96, 1.35, z + .42, '#ffffff', .01); this.kotak(.03, .5, .05, 7.96, .55, z + .42, '#ffffff', .01);
    // mesin kopi, cawan, sinki, balang
    this.kotak(.42, .5, .4, 4.3, .92, z, '#4a3f78', .04); this.kotak(.34, .06, .16, 4.3, 1.28, z + .24, '#7c6bc4', .02); this.kotak(.36, .03, .22, 4.3, .93, z + .26, '#8f86b8', .01); this.silinder(.045, .038, .09, 4.3, .96, z + .27, '#fff');
    for (let i = 0; i < 4; i++) this.silinder(.045, .038, .09, 4.75 + i * .12, .92, z + .08 * (i % 2), ['#ff8fb3', '#ffd166', '#8fd3ff', '#a5e8b0'][i]); this.kotak(.3, .22, .26, 5.6, .92, z, '#ff9fb8', .06);
    this.silinder(.2, .13, .09, 6.35, .92, z + .05, '#f7e7c8'); for (let i = 0; i < 6; i++) this.bola(.062, 6.35 + Math.cos(i * 1.05) * .09, 1.03, z + .05 + Math.sin(i * 1.05) * .09, ['#ff6b6b', '#ffb347', '#8ed06c'][i % 3]);
    this.kotak(.7, .34, .5, 7.2, .92, z, '#f7f4ff', .03); this.kotak(.44, .24, .02, 7.13, .97, z + .25, '#2f2a55', .01);
    this.blok(5.8, z, 6, .78); this.tapak(5.7, z + .15, 6, .9);
    // meja makan
    const x = 5.8, mz = -2.45; this.kotak(.98, .06, 1.75, x, .56, mz, '#fff4e4', .03); this.kotak(.5, .04, .9, x, 0, mz, '#b98a63', .02); this.kotak(.12, .56, .5, x, .02, mz, '#c99a70', .02); this.silinder(.045, .04, .1, x, .62, mz, '#8fd3ff'); for (let i = 0; i < 5; i++) this.bola(.032, x + Math.cos(i * 1.3) * .035, .76 + i % 2 * .03, mz + Math.sin(i * 1.3) * .05, ['#ff8fb3', '#ffd166', '#fff'][i % 3]);
    this.blok(x, mz, 1, 1.7); this.tapak(x, mz, 1.5, 2.2); this.makan = [];
    for (const [s, dz, w] of [[-1, -.42, '#7ed7c4'], [1, -.42, '#ffb3c7'], [-1, .42, '#ffd166'], [1, .42, '#9db8ff']]) { const k = this.binaKerusi(w), t = { jenis: 'makan', x: x + s * .7, z: mz + dz, yaw: s < 0 ? Math.PI / 2 : -Math.PI / 2, tolak: .42, kerusi: k, guna: null, alas: { y: .62, d: .36 } }; k.position.set(t.x, 0, t.z); k.rotation.y = t.yaw; this.s.add(k); this.makan.push(t);
      const mk = this.binaMangkuk(); mk.position.set(t.x - s * .33, .62, t.z); mk.visible = false; this.s.add(mk); t.mangkuk = mk; }
    this.kopi = { x: 4.3, z: -4.92, yaw: Math.PI };
    // lampu gantung
    for (const lx of [5.2, 6.4]) { this.silinder(.008, .008, .8, lx, 2.7, mz, '#5a5378'); this.tambah(new T.ConeGeometry(.2, .2, 24, 1, true), '#ff8fb3', lx, 2.62, mz); this.bola(.06, lx, 2.54, mz, '#fff3c4'); } this.lampuTitik(x, 2.2, mz, '#ffd9a0', 5);
  }
  binaMangkuk() { const G = []; this.tambah(new T.SphereGeometry(.1, 24, 10, 0, 6.284, Math.PI / 2, Math.PI / 2), '#ff7a9a', 0, .1, 0, 0, 0, 0, G); this.silinder(.045, .05, .015, 0, 0, 0, '#d95c7f', G); this.silinder(.094, .094, .012, 0, .082, 0, '#fff6e2', G); for (let i = 0; i < 9; i++) this.bola(.017, Math.cos(i * 2.4) * .06 * (i % 3) / 2, .1, Math.sin(i * 2.4) * .06 * (i % 3) / 2, ['#ff9b54', '#7ac74f', '#ffd166'][i % 3], .8, G); const g = new T.Group(); g.add(this.siap(G)); return g; }

  santai() {
    const x = 5.3, z = 1.9; const c = '#8b7bea', c2 = '#a497f5'; this.kotak(2.9, .22, .74, x, .08, z - .11, c, .07); for (let i = -1; i <= 1; i++) { this.kotak(.8, .13, .56, x + i * .83, .24, z - .01, c2, .06); this.tambah(new RoundedBoxGeometry(.8, .5, .2, 3, .08), c2, x + i * .83, .62, z - .34, 0, -.14); } for (const s of [-1, 1]) this.kotak(.24, .5, .85, x + s * 1.42, .08, z - .05, c, .09); this.kotak(2.9, .62, .2, x, .1, z - .46, c, .08);
    this.tambah(new RoundedBoxGeometry(.36, .36, .14, 3, .07), '#ffd166', x - 1.1, .56, z - .1, .3, -.3); this.tambah(new RoundedBoxGeometry(.36, .36, .14, 3, .07), '#ff9fc0', x + 1.1, .56, z - .1, -.3, -.3);
    this.blok(x, z, 3.2, 1.15); this.tapak(x, z, 3.3, 1.3); this.sofa = [-1, 0, 1].map(i => ({ jenis: 'sofa', x: x + i * .83, z: z + .12, yaw: 0, tolak: 0, guna: null }));
    this.permaidani(x, z + 1.35, 1.9, 1.15, '#ffd6e4', '#ff9fc0', '#fff');
    this.silinder(.5, .5, .05, x, .3, z + 1.55, '#fffaf0'); this.silinder(.05, .05, .3, x, 0, z + 1.55, '#c99a70'); this.silinder(.25, .28, .03, x, 0, z + 1.55, '#c99a70'); this.kotak(.26, .03, .18, x - .15, .35, z + 1.5, '#8fd3ff', .01, .3); this.kotak(.24, .025, .17, x - .13, .38, z + 1.51, '#ffd166', .01, .1); this.silinder(.045, .038, .08, x + .22, .35, z + 1.6, '#ff8fb3'); this.blok(x, z + 1.55, 1.05, 1.05);
    // rak buku & lampu lantai
    this.rak(8.72, 3.55); this.silinder(.16, .18, .03, 8.35, 0, 1.55, '#5a5378'); this.silinder(.015, .015, 1.5, 8.35, 0, 1.55, '#5a5378'); this.silinder(.15, .22, .28, 8.35, 1.45, 1.55, '#ffe7b0'); this.blok(8.5, 1.55, .5, .5); this.lampuTitik(8.2, 1.5, 1.75, '#ffcf8a', 4);
    // permaidani sembang di tengah
    this.permaidani(2.35, .7, 1.55, 1.55, '#d8f3ff', '#6fc9f0', '#ffffff', true);
  }
  permaidani(x, z, a, b, w1, w2, w3, bintang) { const t = kanvas(512, 512, (c, w) => { c.translate(256, 256); for (const [r, f] of [[254, w2], [234, w3], [222, w1], [120, w2], [108, w3]]) { c.fillStyle = f; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); } c.fillStyle = w2; if (bintang) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 34 : 82, q = i / 10 * 6.283 - 1.571; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); } for (let i = 0; i < 24; i++) { const q = i / 24 * 6.283; c.beginPath(); c.arc(Math.cos(q) * 172, Math.sin(q) * 172, i % 2 ? 11 : 18, 0, 7); c.fill(); } }); const m = new T.Mesh(new T.CircleGeometry(1, 48), toon({ map: t })); m.rotation.x = -Math.PI / 2; m.scale.set(a, b, 1); m.position.set(x, .016, z); m.receiveShadow = true; this.s.add(m); }
  rak(x, z) { this.kotak(.42, 1.9, 1.3, x, 0, z, '#c9976b', .02); const w = ['#ff7a9a', '#8fd3ff', '#ffd166', '#7ed7a4', '#a497f5', '#fff', '#ffab6b']; for (let r = 0; r < 4; r++) { this.kotak(.05, .36, 1.18, x - .2, .1 + r * .44, z, '#8a5f3f', .005); let q = -.55, i = 0; while (q < .5) { const t = .04 + ((r * 7 + i * 3) % 4) * .012, h = .24 + ((r * 5 + i * 7) % 5) * .02; if ((i + r) % 8 === 6) { this.bola(.07, x - .22, .1 + r * .44 + .07, z + q + .08, w[(i + r) % 7]); q += .18; } else { this.kotak(.16, h, t, x - .19, .1 + r * .44, z + q + t / 2, w[(i * 3 + r) % 7], .004); q += t + .004; } i++; } } this.blok(x, z, .5, 1.35); }
  katil() {
    this.tidur = []; [['#8fd3ff', -5.95], ['#ffb3c7', -3.6], ['#b9a8ff', -1.25]].forEach(([w, x], i) => { const z = 4.55;
      this.kotak(2.16, .2, 1.04, x, .06, z, '#d9a679', .05); this.kotak(2.06, .2, .98, x, .17, z, '#fffdf8', .08); this.tambah(new RoundedBoxGeometry(.1, .72, 1.08, 3, .04), '#c98f61', x - 1.08, .42, z); this.kotak(.09, .4, 1.08, x + 1.08, .04, z, '#c98f61', .03);
      this.tambah(new RoundedBoxGeometry(.4, .13, .62, 4, .06), w, x - .8, .425, z - .05, 0, 0, .14); this.blok(x, z, 2.25, 1.05); this.tapak(x, z, 2.4, 1.3);
      const g = new T.PlaneGeometry(1.42, 1.3, 30, 26); g.rotateX(-Math.PI / 2); const t = kanvas(256, 256, (c, s) => { c.fillStyle = w; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(255,255,255,.55)'; for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { c.beginPath(); c.arc(a * 32 + (b % 2) * 16 + 8, b * 32 + 16, 6, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.fillRect(0, 0, 26, s); });
      const sl = new T.Mesh(g, toon({ map: t, side: T.DoubleSide })); sl.position.set(x + .32, 0, z); sl.castShadow = sl.receiveShadow = true; this.s.add(sl);
      const k = { jenis: 'katil', x: x - .02, z: z + .3, yaw: 0, tolak: 0, guna: null, selimut: sl, tarik: 0, tuju: 0, nafas: 0, tidurPada: { x, z } }; this.tidur.push(k); this.selimut(k, 0); });
    this.lampuTitik(-4.5, 1.6, 3.6, '#ffb8d8', 2.5);
  }
  selimut(k, dt) { // kain selimut ikut bentuk badan, naik turun dengan nafas
    k.tarik += (k.tuju - k.tarik) * Math.min(1, dt * 2.6); if (dt) k.nafas += dt * 1.5; const a = k.selimut.geometry.attributes.position, tr = k.tarik, nf = Math.sin(k.nafas) * .5 + .5, mn = k.miring ? 1 : 0;
    for (let i = 0; i < a.count; i++) { const u = (i % 31) / 30, v = Math.floor(i / 31) / 26, lipat = 1 - tr; const x = T.MathUtils.lerp(u * 1.31 - .6, .42 + u * .3, lipat), z = (v - .5) * 1.3; const tepi = Math.max(0, Math.abs(z) - .49); let y = .385 - Math.min(.3, tepi * 2.2) + Math.sin(x * 14 + z * 9) * .006 + (tepi > 0 ? Math.sin(x * 22) * .012 : 0);
      const pz = -.06, b = Math.exp(-Math.pow((z - pz) / (mn ? .25 : .29), 4)), hj = T.MathUtils.lerp(mn ? .3 : .25, mn ? .2 : .15, T.MathUtils.smoothstep(x, -.1, .75)) + .1 * Math.exp(-Math.pow((x + .12) / .3, 2)); y += b * (hj + nf * .022 * (1 - u)) * tr + lipat * (.05 + Math.sin(u * 9.4) * .03) * (tepi > 0 ? 0 : 1); a.setXYZ(i, x, y, Math.sign(z) * Math.min(Math.abs(z), .5 + tepi * .12)); }
    a.needsUpdate = true; k.selimut.geometry.computeVertexNormals();
  }
  hiasan() {
    const pokok = (x, z, s = 1, w = '#ff9fb8') => { this.silinder(.17 * s, .13 * s, .3 * s, x, 0, z, w); this.silinder(.15 * s, .15 * s, .02, x, .29 * s, z, '#6b4a35'); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .1 + (i % 4) * .05, G = new T.SphereGeometry(.17 * s, 10, 8); G.scale(.34, 1.5, .12); G.translate(0, .24 * s, 0); this.tambah(G, ['#4fb477', '#6fce8e', '#3f9c69'][i % 3], x + Math.cos(a) * r * .5 * s, (.34 + (i % 3) * .07) * s, z + Math.sin(a) * r * .5 * s, -a, 0, -.35 - (i % 4) * .13); } this.blok(x, z, .4 * s, .4 * s); this.tapak(x, z, .5 * s, .5 * s); };
    pokok(8.45, -.95, 1.5, '#7c5cff'); pokok(-8.5, 3.2, 1.35); pokok(2.55, -5.6, 1.5, '#ffd166'); pokok(.75, 5.1, 1.1, '#8fd3ff'); pokok(8.5, 5.4, 1.25);
    // papan putih di dinding kiri
    this.kotak(.05, 1.35, 2.2, -W + .04, 1, .2, '#7c5cff', .02); this.papan = document.createElement('canvas'); this.papan.width = 1024; this.papan.height = 600; this.papanT = new T.CanvasTexture(this.papan); this.papanT.colorSpace = T.SRGBColorSpace; const pm = new T.Mesh(new T.PlaneGeometry(2.06, 1.21), new T.MeshBasicMaterial({ map: this.papanT })); pm.rotation.y = Math.PI / 2; pm.position.set(-W + .075, 1.675, .2); this.s.add(pm); this.tulisPapan(['Idea hari ini', '1. Kerja kemas', '2. Rehat cukup', '3. Saling bantu']); this.papanTempat = { x: -8.42, z: .3, yaw: -Math.PI / 2 };
    // rak pelayan berkelip
    this.kotak(.75, 1.75, .7, -8.5, 0, -5.45, '#3a3166', .04); this.led = []; const gl = new T.PlaneGeometry(.035, .02); for (let r = 0; r < 7; r++) { this.kotak(.62, .17, .03, -8.5, .16 + r * .215, -5.09, '#4d4386', .01); for (let k = 0; k < 4; k++) { const m = new T.Mesh(gl, new T.MeshBasicMaterial({ color: ['#6bffb8', '#7fd8ff', '#ff8fd0', '#ffe27a'][(r + k) % 4] })); m.position.set(-8.7 + k * .07, .245 + r * .215, -5.07); this.s.add(m); this.led.push(m); } } this.blok(-8.5, -5.45, .8, .75);
    // jam dinding (betul)
    this.jamG = new T.Group(); const jt = kanvas(256, 256, (c) => { c.fillStyle = '#7c5cff'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#5b4b9a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.arc(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90, i % 3 ? 5 : 9, 0, 7); c.fill(); } });
    this.jamG.add(new T.Mesh(new T.CircleGeometry(.3, 40), new T.MeshBasicMaterial({ map: jt }))); const jr = (l, w, c) => { const g = new T.PlaneGeometry(w, l); g.translate(0, l / 2 - .02, .01); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c })); this.jamG.add(m); return m; }; this.jarum = [jr(.14, .028, '#3a3166'), jr(.2, .018, '#ff5f9e')]; this.jamG.rotation.y = -Math.PI / 2; this.jamG.position.set(W - .02, 2.5, -2.2); this.s.add(this.jamG);
    // tali lampu kecil di tingkap
    const n = 34, G = new T.SphereGeometry(.035, 8, 6), im = new T.InstancedMesh(G, new T.MeshBasicMaterial(), n), m4 = new T.Matrix4(); for (let i = 0; i < n; i++) { const u = i / (n - 1), x = -8.7 + u * 11.7; m4.setPosition(x, 3.02 - Math.abs(Math.sin(u * Math.PI * 5)) * .22, -D + .1); im.setMatrixAt(i, m4); im.setColorAt(i, new T.Color(['#ffd98a', '#ff9fd0', '#9fe0ff'][i % 3])); } this.s.add(im);
    this.lampuTitik(-4, 2.6, -2, '#ffe0b8', 4.5, 7);
  }
  tulisPapan(baris) { const c = this.papan.getContext('2d'); c.fillStyle = '#fdfdff'; c.fillRect(0, 0, 1024, 600); c.strokeStyle = '#e8e2ff'; c.lineWidth = 2; for (let y = 120; y < 600; y += 70) { c.beginPath(); c.moveTo(40, y); c.lineTo(984, y); c.stroke(); } baris.slice(0, 7).forEach((b, i) => { c.fillStyle = i ? ['#3a3166', '#2f7fd0', '#d0457f', '#2d9a6a'][i % 4] : '#7c5cff'; c.font = i ? '700 46px "Comic Neue"' : '74px Bangers'; c.fillText(b, 56, i ? 100 + i * 70 : 88, 910); }); this.papanT.needsUpdate = true; }
  maju(dt) {
    this.t += dt; const b = 1 + Math.sin(this.t * 2.2) * .05 + (Math.sin(this.t * 31) > .985 ? -.35 : 0); this.neon.material.opacity = Math.min(1, b); this.cahayaNeon.intensity = (this.malam ? 9 : 2.5) * b;
    this.led.forEach((m, i) => m.visible = Math.sin(this.t * (3 + i % 5) + i * 1.9) > -.35); const d = new Date(), mn = d.getMinutes() + d.getSeconds() / 60; this.jarum[0].rotation.z = -(d.getHours() % 12 + mn / 60) / 12 * 6.2832; this.jarum[1].rotation.z = -mn / 60 * 6.2832;
    this.tl = (this.tl || 0) + dt; if (this.tl > 120) { this.tl = 0; this.lukisLangit(); } this.tidur.forEach(k => { if (k.tuju || k.tarik > .01) this.selimut(k, dt); });
    this.pintu.position.z += ((this.pintuBuka > 0 ? 1.25 : .1) - this.pintu.position.z) * Math.min(1, dt * 4); this.pintuBuka -= dt;
  }
}
