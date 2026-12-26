// Aircon dinding: badan putih, paparan suhu, bilah bergerak perlahan dan hembusan angin sejuk.
import * as T from 'three';
import { toon, tembus } from './pejabat.js';
const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export function pasangAircon(pj, x, y, z, suhu, emas) {
  const a = pj.aras, w = 1.24, h = .28, d = .25, zc = z + d / 2; pj.aras = .4;
  pj.kotak(w, h, d, x, y - h / 2, zc, '#ffffff', .07); pj.kotak(w - .1, .012, .012, x, y - .035, z + d + .001, emas ? '#d9a94a' : '#c9d6ea', .004); pj.kotak(w - .16, .03, .15, x, y - h / 2 - .004, zc + .03, '#3a4256', .01); // celah angin gelap
  for (let i = 0; i < 9; i++) pj.kotak(.1, .008, .13, x - .48 + i * .12, y + h / 2 - .002, zc, '#cfd8e6', .003); // gegelung udara masuk
  const G = []; pj.kotak(w - .18, .014, .11, 0, -.007, .05, '#f1f5fb', .006, 0, G); const bilah = pj.siap(G, false); bilah.position.set(x, y - h / 2 + .01, z + d - .13); pj.s.add(bilah); pj.aras = a;
  const ld = new T.Mesh(new T.PlaneGeometry(.2, .085), tembus(new T.MeshBasicMaterial({ transparent: true, map: kanvas(192, 80, c => { c.fillStyle = '#1fb6ff'; c.font = '800 66px Montserrat, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(suhu + '°', 158, 44); c.fillStyle = '#27d07d'; c.beginPath(); c.arc(176, 24, 9, 0, 7); c.fill(); }) }))); ld.position.set(x + w / 2 - .2, y + .035, z + d + .004); pj.s.add(ld);
  // hembusan: dua helai angin melengkung ke bawah
  const m = pj._angin ??= (() => { const t = kanvas(256, 256, c => { for (let i = 0; i < 20; i++) { const X = 8 + i * 12.6, L = 60 + (i * 47) % 90, Y = (i * 83) % 256; for (const o of [0, -256]) { const g = c.createLinearGradient(0, Y + o, 0, Y + o + L); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X, Y + o, 3.4, L); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return new T.MeshBasicMaterial({ map: t, color: '#a9defc', transparent: true, depthWrite: false, side: T.DoubleSide, vertexColors: true, opacity: .6 }); })();
  const g = new T.PlaneGeometry(w - .24, 1, 1, 10), P = g.attributes.position, C = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) { const v = .5 - P.getY(i); P.setY(i, -v * .95); P.setZ(i, Math.sin(v * 1.5) * .62); C.set([1, 1, 1, Math.sin(Math.min(1, v * 5) * 1.57) * (1 - v) ** 1.3], i * 4); } g.setAttribute('color', new T.BufferAttribute(C, 4));
  const an = new T.Mesh(g, m); an.position.set(x, y - h / 2 - .02, z + d - .08); an.renderOrder = 4; pj.s.add(an); (pj.aircon ??= []).push({ bilah, an, f: x });
}
export function majuAircon(pj, dt) {
  if (pj._angin) pj._angin.map.offset.y = (pj._angin.map.offset.y + dt * .42) % 1;
  for (const A of pj.aircon) { const s = Math.sin(pj.t * .55 + A.f); A.bilah.rotation.x = .62 + s * .34; A.an.rotation.x = s * .16; }
}
