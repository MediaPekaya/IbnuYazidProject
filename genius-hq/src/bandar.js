// Rumput, bandar dan bukit di kejauhan, langit dan awan. Pagar utama, jalan awam, rumah jiran dan kereta: pagarutama.js.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { binaIstana } from './istana.js';
import { batu } from './gaya.js';
import { tumbuh } from './pokok.js';
import { rumputTx } from './tapak.js';
import { XG, ZG, SJ } from './pelankota.js';
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const PI = Math.PI; export const TN = -.07, JR = -21; // aras rumput, garis tengah jalan raya
const kabus = new T.Color('#c4dcee');
const cat = (G, c, d = 0) => { if (G.index) G = G.toNonIndexed(); G.deleteAttribute('uv'); const k = new T.Color(c).lerp(kabus, Math.min(.74, Math.max(0, (d - 40) / 130))), n = G.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); G.setAttribute('color', new T.BufferAttribute(a, 3)); return G; };
const prisma = (w, h, d) => { const s = new T.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(p => new T.Vector2(...p))), G = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); G.translate(0, 0, -d / 2); return G; };
const limas = (w, h, d) => { const r = Math.min(w, d) / 2, P = [[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2], [-w / 2 + r, h, 0], [w / 2 - r, h, 0]], F = [[3, 2, 5], [3, 5, 4], [1, 0, 4], [1, 4, 5], [0, 3, 4], [2, 1, 5]], a = []; for (const f of F) for (const i of f) a.push(...P[i]); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(a, 3)); G.computeVertexNormals(); return G; };

export class Bandar {
  constructor(scene) {
    this.g = new T.Group(); scene.add(this.g); const r = rng(77), J = [];
    const ktk = (L, w, h, d, x, y, z, c, ry = 0, j = 0) => { const G = new T.BoxGeometry(w, h, d); if (ry) G.rotateY(ry); G.translate(x, y + h / 2, z); L.push(cat(G, c, j)); };
    // rumput
    const rm = rumputTx().clone(); rm.needsUpdate = true; { const w = XG[6] - XG[3] - 2 * SJ, d = ZG[6] - ZG[4] - 2 * SJ; rm.repeat.set(w / 7, d / 7);
    this.tanah = new T.Mesh(new T.PlaneGeometry(w, d), batu({ map: rm })); this.tanah.rotation.x = -PI / 2; this.tanah.position.set((XG[3] + XG[6]) / 2, TN, (ZG[4] + ZG[6]) / 2); } this.tanah.receiveShadow = true; this.g.add(this.tanah);
    // pokok: batang + daun gebu
    const pokok = (L, x, z, s, i, j = 0) => tumbuh(i % 7 === 3 ? 'sakura' : i % 2 ? 'pokok' : 'tua', x, TN, z, s * (j ? 1.25 : 1)), semak = (L, x, z, s, i) => { tumbuh(i % 2 ? 'semak' : 'bola', x, TN, z, s * 1.05); tumbuh(['ros', 'melur', 'kuning'][i % 3], x + .85 * s, TN, z + .12, s * .8); };
    // pagar, gerbang dan taman istana: istana.js
    for (const [x, z, s] of [[-22, -12.4, 1.15], [-15.5, -12.8, .95], [-9, -13.2, 1.05], [-2.5, -12.6, .9], [3.5, -13.2, 1.1], [10, -12.6, .95], [16.5, -13, 1.1], [-22.9, 4.6, .85], [-22.9, -4, .85]]) pokok(0, x, z, s, Math.round(x + z + 90)); for (let i = 0; i < 16; i++) semak(0, -18.5 + i * 2.35, -9.1 - (i % 2) * .2, .85, i); for (let i = 0; i < 13; i++) if (Math.abs(-18 + i * 2.45 + 1) > 2.7) semak(0, -18 + i * 2.45, 18.75, .7, i); for (let i = 0; i < 6; i++) semak(0, -21.4, -6 + i * 2.4, .7, i); for (let i = 0; i < 4; i++) semak(0, -21.7, 9 + i * 2.4, .7, i);
    // bukit di kejauhan sahaja; jalan, rumah dan menara bandar: kota.js
    for (let k = 0; k < 46; k++) { const t = k / 46 * 2 * PI + .1, R = 880 + r() * 130, G = new T.SphereGeometry(95 + r() * 60, 20, 8); G.scale(1.5, .5 + r() * .3, 1.5); G.translate(-30 + Math.sin(t) * R, -14, 50 + Math.cos(t) * R); J.push(cat(G, ['#6f9fb0', '#7fae9f', '#86b59a'][k % 3], 96)); }
    this.istana = binaIstana(this);
    this.jauh = new T.Mesh(mergeGeometries(J), batu({ vertexColors: true, side: T.DoubleSide })); this.g.add(this.jauh);
    // langit dan awan gebu
    this.cv = document.createElement('canvas'); this.cv.width = 1024; this.cv.height = 512; this.lt = new T.CanvasTexture(this.cv); this.lt.colorSpace = T.SRGBColorSpace; this.lt.wrapS = T.RepeatWrapping; this.lt.repeat.x = 2; this.lt.offset.x = .12;
    { const G = new T.SphereGeometry(430, 48, 20, 0, 2 * PI, 0, PI * .56), u = G.attributes.uv; const l = this.langit = new T.Mesh(G, new T.MeshBasicMaterial({ map: this.lt, fog: false, side: T.BackSide, depthWrite: false })); l.frustumCulled = false; l.renderOrder = -10; l.onBeforeRender = (r, s, c) => { const e = c.matrixWorld.elements; l.matrixWorld.makeTranslation(e[12], -20, e[14]); }; this.g.add(l); }
    this.awan = []; for (let i = 0; i < 14; i++) { const q = rng(i * 31 + 5), t = kanvas(512, 256, (c, w, h) => { for (let L = 0; L < 3; L++) for (let k = 0; k < 26; k++) { const u = q(), x = 80 + u * 352, s = (28 + q() * 46) * Math.sin(PI * (.12 + u * .76)), y = 178 - q() * 86 * Math.sin(PI * u) + L * -7, g = c.createRadialGradient(x - s * .25, y - s * .35, s * .1, x, y, s); g.addColorStop(0, L ? 'rgba(255,255,255,.95)' : 'rgba(198,212,236,.9)'); g.addColorStop(.65, L ? 'rgba(250,252,255,.55)' : 'rgba(190,206,232,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); } }); const m = new T.Mesh(new T.PlaneGeometry(230 + q() * 150, 96 + q() * 46), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .95, fog: false })); m.userData.v = .5 + q() * .7; m.userData.t = i / 14 * 2 * PI; m.userData.y = 210 + q() * 150; this.g.add(m); this.awan.push(m); }
  }
  suasana(s) {
    this.maju(0); this.istana.suasana(s);
    const c = this.cv.getContext('2d'), w = 1024, h = 512, W = { siang: ['#2f8fe6', '#7cc4f7', '#d9f0fc'], senja: ['#4a4aa8', '#f08a8f', '#ffd9a0'], malam: ['#070b2a', '#1a2058', '#4b3f86'] }[s]; const g = c.createLinearGradient(0, 0, 0, h * .8); W.forEach((x, i) => g.addColorStop(i / 2, x)); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rng(4);
    if (s === 'malam') { for (let i = 0; i < 320; i++) { c.fillStyle = r() > .8 ? '#ffe9c0' : '#fff'; c.globalAlpha = .25 + r() * .75; c.beginPath(); c.arc(r() * w, r() * h * .62, .4 + r() * 1.1, 0, 7); c.fill(); } c.globalAlpha = 1; const m = c.createRadialGradient(600, 250, 5, 600, 250, 60); m.addColorStop(0, '#fffbe6'); m.addColorStop(.24, '#fff3c4'); m.addColorStop(.27, 'rgba(255,240,190,.28)'); m.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = m; c.fillRect(500, 150, 200, 200); }
    else { const x = s === 'senja' ? 560 : 640, y = s === 'senja' ? 335 : 200, m = c.createRadialGradient(x, y, 5, x, y, 150); m.addColorStop(0, '#fffdf0'); m.addColorStop(.1, s === 'senja' ? '#ffe2a8' : '#fff6d2'); m.addColorStop(.14, 'rgba(255,232,180,.5)'); m.addColorStop(1, 'rgba(255,232,180,0)'); c.fillStyle = m; c.fillRect(0, 0, w, h); } this.lt.needsUpdate = true;
    const t = { siang: '#ffffff', senja: '#ffd3bd', malam: '#7f88c4' }[s]; for (const m of [this.jauh]) m.material.color.set(t); this.tanah.material.color.set({ siang: '#ffffff', senja: '#ffeadf', malam: '#a9b4dc' }[s]); this.kota?.suasana(s); this.skrg = s; for (const a of this.awan) { a.material.color.set({ siang: '#ffffff', senja: '#ffc9bd', malam: '#4c5290' }[s]); a.material.opacity = s === 'malam' ? .5 : .95; }
  }
  // kota dibina di belakang selepas aplikasi dibuka
  pasangKota(k) { this.kota = k; k.pasangIsyarat(this.istana.luar.lalu.J); if (this.skrg) k.suasana(this.skrg); return k; }
  maju(dt, K) { this.istana.maju(dt, K); this.kota?.majuIsyarat(this.istana.luar.lalu.t); for (const a of this.awan) { const u = a.userData; u.t += u.v * dt / 520; a.position.set(Math.sin(u.t) * 860 - 30, u.y, 60 + Math.cos(u.t) * 860); a.rotation.y = u.t + PI; } }
}
