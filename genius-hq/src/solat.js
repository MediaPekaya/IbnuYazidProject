// Solat: TV waktu solat, wuduk, telekung dan pergerakan solat penuh. Bangunannya di masjid.js dan dalammasjid.js.
// Hanya watak Muslim (perempuan bertudung, lelaki berkopiah) yang solat.
import * as T from 'three';
import { toon } from './pejabat.js';
import { waktuSolat, waktuKini, waktuDepan, kini, teksJam, teksTarikh, teksHijrah, lokasi, jamDinding } from './masa.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), r = (a, b) => a + Math.random() * (b - a), licin = T.MathUtils.smoothstep;

export const RAKAAT = { Subuh: 2, Zohor: 4, Asar: 4, Maghrib: 3, Isyak: 4 };

const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const bintang = (c, x, y, R, f, q = .765, a0 = PI / 8, n = 8) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < n * 2; i++) { const p = i % 2 ? R * q : R, a = i / n * PI + a0; c.lineTo(x + Math.cos(a) * p, y + Math.sin(a) * p); } c.closePath(); c.fill(); };
// data solat dan kanvas TV yang dikongsi semua skrin Smart Solat
export function siapSolat(pj) { const S = pj.solat = { taps: [], tapsW: [], telekung: [], tempat: {}, waktu: null, dx: 0, dy: 0, dz: 0 }; S.cv = document.createElement('canvas'); S.cv.width = 1280; S.cv.height = 720; S.tek = new T.CanvasTexture(S.cv); S.tek.colorSpace = T.SRGBColorSpace; S.tek.anisotropy = 8; papanWaktu(pj); return S; }
// satu tempat wuduk di bawah paip (muncung di x, z; orang berdiri menghadap -z)
let _pc, _bh; export function titikWuduk(pj, x, z) { _pc ??= [new T.CylinderGeometry(.011, .017, .78, 10), new T.MeshBasicMaterial({ color: '#bfe9ff', transparent: true, opacity: .72 })]; _bh ??= [new T.SphereGeometry(.014, 8, 6), new T.MeshBasicMaterial({ color: '#e4f7ff' })]; const pc = new T.Mesh(..._pc); pc.position.set(x, .49, z); pc.visible = false; pj.s.add(pc); const bh = new T.InstancedMesh(..._bh, 14); bh.visible = false; bh.frustumCulled = false; pj.s.add(bh); return { x, z: z + .425, yaw: PI, pc, bh, px: x, pz: z, guna: null }; }
// rel telekung di pintu masuk wanita, menghadap +x
export function relTelekung(pj, S, xr, zt0) {
  const kt = (() => { const n = 26, m = 20, G = new T.PlaneGeometry(1, 1, n, m), a = G.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = .5 - a.getY(i), w = .06 + .15 * Math.pow(licin(v, .04, .32), .7) + .06 * v, b = Math.abs(u); a.setXYZ(i, u * w, 1.63 - v * 1.12 - b * b * .05 * (1 - v), Math.cos(u * 1.5) * (.035 + .05 * v) + Math.sin(u * 13 + v * 2) * .013 * licin(v, .15, .6)); } G.computeVertexNormals(); return G; })();
  for (const q of [-.7, .7]) { pj.silinder(.02, .02, 1.72, xr, 0, zt0 + q, '#c99a45', undefined, 10); pj.kotak(.42, .04, .05, xr, 0, zt0 + q, '#a8713f', .01); } pj.tambah(new T.CylinderGeometry(.016, .016, 1.56, 10), '#c99a45', xr, 1.72, zt0, PI / 2, 0, PI / 2);
  for (let i = 0; i < 6; i++) { const m = new T.Group(), f = toon({ color: ['#ffffff', '#fff6fa', '#f4f8ff', '#fffaf0', '#ffffff', '#f6fff8'][i], side: T.DoubleSide }), a = new T.Mesh(kt, f), b = new T.Mesh(kt, f); b.rotation.y = PI; b.scale.set(1, .96, 1); b.position.y = .06; const h = new T.Mesh(new T.TorusGeometry(.03, .006, 6, 16, 4.4), toon({ color: '#c99a45' })); h.position.y = 1.69; m.add(a, b, h); m.position.set(xr, 0, zt0 - .56 + i * .225); m.rotation.y = .9 - PI / 2; m.traverse(o => o.castShadow = true); pj.s.add(m); S.telekung.push(m); }
  pj.blok(xr, zt0, .5, 1.6); pj.tapak(xr, zt0, .8, 1.7); S.rakTelekung = { x: xr + .8, z: zt0, yaw: -PI / 2 };
}
// TV Smart Solat tambahan: skrin yang sama dipasang di tempat lain (pejabat satu dan dua)
export function pasangTVSolat(pj, S, tx, ty, zd, tw = 2.4) { const th = tw * 9 / 16, ar = pj.aras; pj.aras = 1.4; pj.kotak(tw + .1, th + .1, .06, tx, ty - th / 2 - .05, zd + .07, '#15131f', .025); pj.kotak(tw * .55, .5, .05, tx, ty - .25, zd + .025, '#2a2738', .02); pj.bola(.012, tx + tw / 2 - .08, ty - th / 2 - .028, zd + .103, '#49ff9b'); pj.aras = ar; const m = new T.Mesh(new T.PlaneGeometry(tw, th), new T.MeshBasicMaterial({ map: S.tek })); m.position.set(tx, ty, zd + .104); pj.s.add(m); const u = { x: tx, y: ty, z: zd + .104, w: tw, h: th, m }; return u; }
export function papanWaktu(pj) { // TV kosong sampai sistem pengguna disambung, kemudian papar data sistem itu
  const S = pj.solat, d = kini(), n = waktuKini(d), e = waktuDepan(d), c = S.cv.getContext('2d'), w = 1280, h = 720; if (!n.w) { if (S.kosong) return; S.kosong = 1; c.fillStyle = '#0b0d14'; c.fillRect(0, 0, w, h); const k = c.createLinearGradient(0, 0, w, h); k.addColorStop(.2, 'rgba(255,255,255,0)'); k.addColorStop(.42, 'rgba(255,255,255,.055)'); k.addColorStop(.55, 'rgba(255,255,255,0)'); c.fillStyle = k; c.fillRect(0, 0, w, h); S.tek.needsUpdate = true; return; } S.kosong = 0; const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0c3a31'); g.addColorStop(1, '#0a2230'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalAlpha = .1; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) bintang(c, x * 160, y * 180, 62, '#d9b768'); c.globalAlpha = 1;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.letterSpacing = '3px'; c.font = '46px Bangers'; c.fillStyle = '#f2d58e'; c.fillText('SMART SOLAT TV', 48, 74); c.letterSpacing = '0px'; c.font = '700 26px "Comic Neue"'; c.fillStyle = '#a8d3c6'; c.fillText(lokasi().nama, 50, 110); c.textAlign = 'right'; c.fillStyle = '#ffffff'; c.font = '700 30px "Comic Neue"'; c.fillText(teksTarikh(d), 1232, 68); c.fillStyle = '#f2d58e'; c.fillText(teksHijrah(d), 1232, 108);
  c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '210px Bangers'; c.letterSpacing = '8px'; c.fillText(teksJam(d, true).toUpperCase().replace(/ .*/, ''), 640, 336, 1000); c.letterSpacing = '0px'; const sl = n.kunci && d - n.mula < 9e5, k = e ? Math.max(0, Math.round((e.pada - d) / 1000)) : 0, f = x => String(x).padStart(2, '0'); c.font = '700 40px "Comic Neue"'; c.fillStyle = sl ? '#ffe08a' : '#a8d3c6'; c.fillText(sl ? 'Telah masuk waktu ' + n.nama   : !e ? '' : e.nama + ' dalam ' + f(Math.floor(k / 3600)) + ':' + f(Math.floor(k / 60) % 60) + ':' + f(k % 60), 640, 416);
  ['Subuh', 'Syuruk', 'Zohor', 'Asar', 'Maghrib', 'Isyak'].forEach((q, i) => { const x = 40 + i * 202, a = q === n.nama; c.fillStyle = a ? '#d9a648' : 'rgba(255,255,255,.09)'; c.beginPath(); c.roundRect(x, 478, 190, 190, 24); c.fill(); c.fillStyle = a ? '#2b1a05' : '#a8d3c6'; c.font = '700 34px "Comic Neue"'; c.fillText(q, x + 95, 536); c.fillStyle = a ? '#2b1a05' : '#ffffff'; const [t, u] = n.w[q] ? teksJam(n.w[q]).split(' ') : ['-']; c.font = '60px Bangers'; c.fillText(t, x + 95, 606); if (u) { c.font = '700 26px "Comic Neue"'; c.fillText(u, x + 95, 646); } }); S.tek.needsUpdate = true;
}
export function majuSolat(pj, dt) {
  const S = pj.solat; S.t = (S.t || 0) + dt; const sk = jamDinding().s; if (sk !== S.saat) { S.saat = sk; papanWaktu(pj); } const m = S.m4 ??= new T.Matrix4();
  for (const t of S.taps.concat(S.tapsW)) if (t.pc.visible) { t.pc.scale.x = t.pc.scale.z = 1 + Math.sin(S.t * 41) * .13; for (let i = 0; i < 14; i++) { const q = (S.t * 1.9 + i / 14) % 1, a = i * 2.4; m.makeScale(1 - q, 1 - q, 1 - q).setPosition(t.px + Math.cos(a) * q * .13, .12 + q * (1 - q) * .42, t.pz + Math.sin(a) * q * .13); t.bh.setMatrixAt(i, m); } t.bh.instanceMatrix.needsUpdate = true; }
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
  motor: b => ({ y: .84 / b.skala, z: -.2, p: .42, s: .12, c: .08, n: -.16, h: -.3, ay: .44, az: -.36, ax: .17, t: .55, ly: .15, lz: 1, lx: .42 }),
  // duduk dalam kereta: t = tinggi tempat duduk
  kereta: (b, t) => ({ y: (t + .11) / b.skala, z: -.04, p: -.2, s: .04, c: .08, n: .04, h: .02, ay: (t - .16) / b.skala, az: .5, ax: .1, t: -.45, ly: .8, lz: .6, lx: .12 }),
  bentang: b => ({ y: .50, z: -.13, p: .85, s: .25, c: .2, n: -.1, h: -.05, ay: KY(b), az: -.025, ax: .11, t: 0, ly: .2, lz: 1 }),
};
const E = V(), sisi2 = [['left', 1], ['right', -1]];
export const GERAK = {
  *kePose(nama, s = 1, tiap) { const b = this.badan; b.sikap(SIKAP[nama](b), s); yield* this.tunggu(s, tiap); },
  // tangan: fungsi (bahagian, tanda) -> [kedudukan, jari, tapak, siku]
  tangan(k) { const b = this.badan, w = !this.lelaki; for (const [s, q] of sisi2) { const [p, j, t, e] = { takbir: [[q * .155, 1.285, .075], [0, 1, .05], [0, .1, 1], [q, -.7, -.1]], dada: s === 'left' ? [[.075, w ? 1.045 : .985, .185], [-1, .04, .1], [0, 0, -1], [1, -.8, -.1]] : [[-.055, w ? 1.075 : 1.015, .215], [1, .02, .06], [0, 0, -1], [-1, -.8, -.1]], lutut: [[q * .10, .53, -.02], [0, -1, .12], [0, -.12, -1], [q, .1, -.2]], lantai: [[q * .185, .045, .64], [-q * .05, 0, 1], [0, -1, 0], [q * .8, .35, -.7]], peha: [[q * .10, w ? .30 : .262, .25], [0, -.22, 1], [0, -1, -.2], [q, -.3, -.6]], doa: [[q * .075, this._rendah ? .56 : 1.06, .24], [-q * .12, .8, .6], [0, .6, -.8], [q * .7, -1, 0]], tapakan: [[q * .2, .16, .42], [0, -.35, 1], [0, -1, 0], [q, .2, -.4]] }[k]; b.capai(s, b.titik(...p), b.arah(...j), b.arah(...t), b.arah(...e)); } },
  // --- pakai & tanggal
  *tukarTudung(ke) { const b = this.badan; b.genggam.left = b.genggam.right = .4; let q0 = 0; yield* this.tunggu(1.5, (d, q) => { q0 = q; const u = licin(q, .1, 1.1), g = licin(q, 1.0, 1.4); for (const [s, k] of sisi2) b.capai(s, b.titik(k * (.17 - g * .04), .98 + .42 * u, .2 - .12 * u), b.arah(-k * .5, .9, .1), b.arah(-k, 0, -.2), b.arah(k, -.3, 0)); }); b.pakai(ke); yield* this.tunggu(1.4, (d, q) => { const u = licin(q, 0, 1.2); for (const [s, k] of sisi2) b.capai(s, b.titik(k * (.13 + Math.sin(u * PI) * .1), 1.4 - .42 * u, .08 + .15 * u), b.arah(-k * .5, .9 - u, .2 + u * .5), b.arah(-k, 0, -.4), b.arah(k, -.4, 0)); }); b.lepas(); b.genggam.left = b.genggam.right = .22; },
  get kainTudung() { const m = this.model || '', w = m.includes('salwani') ? '#24335f' : m.includes('sakura') ? '#cf6f8e' : m.includes('salju') ? '#f3f1ee' : m.includes('puteri') ? '#d68d9c' : m.includes('biru') ? '#5f8bbd' : m.includes('raya') ? '#dfa58f' : this.badan.kopiah ? '#ffffff' : '#ffffff'; return w; },
  *almari(buka) { // buka = tanggal & simpan; sebaliknya ambil & pakai semula
    const A = this.rumah ? this.w.pj.almariBos : this.w.pj.almari, b = this.badan; let n = 0; if (!A) { if (!buka && b.kepalaKini === 'rambut') b.pakai(this.lelaki ? 'kopiah' : 'tudung'); return; } if (!b.bolehTanggal || (buka ? b.kepalaKini === 'rambut' : b.kepalaKini !== 'rambut')) return; this.sibuk = true; const nm = this.lelaki ? 'kopiah' : 'tudung'; try {
      while (A.guna && A.guna !== this && n < 25) n += yield; A.guna = this; this.buat = buka ? 'Simpan ' + nm + ' dalam almari' : 'Ambil ' + nm; yield* this.jalan(A, A.yaw);
      if (buka) { b.pandang = null; yield* this.tukarTudung('rambut'); } const kain = A.kain(this.lelaki, this.kainTudung); if (buka) pegangKain(this, kain);
      yield* this.tunggu(.8, (d, q) => { if (buka) dukung(this, 0); b.capai(buka ? 'left' : 'right', b.titik(buka ? .12 : -.12, 1.0, .3 + .14 * Math.min(1, q)), b.arah(0, 0, 1), b.arah(0, -1, 0)); }); A.tuju = 1; this.sfx('kreek', '#c98f61'); b.pandang = V(A.x + Math.sin(A.yaw), this.pos.y + 1.2, A.z + Math.cos(A.yaw));
      yield* this.tunggu(.8, () => buka && dukung(this, 0)); if (!buka) { A.ambil(this); }
      yield* this.tunggu(1.1, (d, q) => { const u = licin(q, .1, .9); if (buka) dukung(this, u); else for (const [s, k] of sisi2) b.capai(s, b.titik(k * .1, 1.05 + .25 * u, .2 + .28 * u), b.arah(0, .2, 1), b.arah(-k, 0, 0)); });
      if (buka) { kain.removeFromParent(); this.barang = null; A.simpan(this, kain); } else { A.kosongkan(this); pegangKain(this, kain); } b.genggam.left = b.genggam.right = .3; yield* this.tunggu(.7, (d, q) => { if (!buka) dukung(this, 1 - licin(q, 0, .7)); else b.lepas(); }); A.tuju = 0; if (!buka) { kain.removeFromParent(); this.barang = null; yield* this.tukarTudung(this.lelaki ? 'kopiah' : 'tudung'); } b.pandang = null; yield* this.tunggu(.4);
    } finally { if (A.guna === this) A.guna = null; A.tuju = 0; b.pandang = null; this.sibuk = false; b.lepas(); if (!buka && b.kepalaKini === 'rambut') { b.pakai(this.lelaki ? 'kopiah' : 'tudung'); A.kosongkan(this); } }
  },
  // --- wuduk
  *wuduk() {
    const S = this.w.pj.solat, b = this.badan; this.buat = 'Pergi ambil wuduk'; let t, n = 0; const TP = this.lelaki ? S.taps : S.tapsW; while (!(t = TP.find(x => !x.guna)) && n < 60) n += yield; t ??= TP[0]; t.guna = this; try {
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
  *kasut(ada) { const b = this.badan, K = this.w.pj.solat.kasut, dekat = q => Math.hypot(q.x - this.pos.x, q.z - this.pos.z); if (!ada || !this.rakKasut) this.rakKasut = [K.barat, K.lelaki2, K.lelaki].sort((a, b) => dekat(a) - dekat(b))[0]; const R0 = this.lelaki ? this.rakKasut : K.wanita, R = { x: R0.x + r(-.6, .6), z: R0.z + r(-.1, .25), yaw: R0.yaw }; yield* this.jalan(R, R.yaw); this.buat = ada ? 'Pakai kasut' : 'Buka kasut'; yield* this.kePose('bentang', .8); let k = 0; yield* this.tunggu(1.3, (d, q) => { for (const [s, z] of sisi2) b.capai(s, b.titik(z * .09, .14, .1), b.arah(0, -.6, 1), b.arah(-z, -.2, 0)); if (q > .7 && !k) { k = 1; b.kasut(ada); } }); b.lepas(); b.sikap(SIKAP.tegak(b), .8); yield* this.tunggu(.85); yield* b.tamatSikap(this); },
  // --- satu solat penuh
  // bilal: datang awal, berdiri di mikrofon, azan tepat bila masuk waktu, kemudian turut berjemaah
  *azanlah(sr) {
    const S0 = this.w.asas, b = this.badan, azan = S0.azan; this.sibuk = this.solatKini = true; S0.bilal = this; let siap = 0;
    try {
      if (b.kepalaKini === 'rambut') { yield* this.almari(false); this.sibuk = true; }
      this.buat = 'Pergi azan di masjid'; if (this.w.nama !== 'masjid') { yield* this.keDunia('masjid'); this.sibuk = true; } yield* this.kasut(false); yield* this.wuduk(); const t = this.w.pj.solat.bilal; this.buat = 'Pergi ke tempat azan'; yield* this.jalan({ x: t.x, z: t.z }, t.yaw); b.pindah(t.x, t.z, t.yaw); b.lepas(); yield* this.kePose('tegak', .7);
      this.buat = 'Tunggu masuk waktu ' + sr.nama; let h = 0; while (azan.kini?.kunci !== sr.kunci && h < 420 && waktuKini().kunci !== sr.kunci) h += yield; h = 0; while (azan.kini?.kunci !== sr.kunci && h < 4) h += yield;
      if (azan.belum(sr.kunci)) { this.buat = 'Azan ' + sr.nama; b.emosi = 'relaxed'; b.khusyuk = .4; b.genggam.left = b.genggam.right = .05; let q = 0; while (azan.belum(sr.kunci)) { q += yield; const u = licin(q, 0, 1.1); for (const [s, k] of sisi2) b.capai(s, b.titik(k * (.2 - .075 * u), 1.0 + .35 * u, .16 - .08 * u), b.arah(-k * .1, 1, -.12), b.arah(-k * .55, 0, 1), b.arah(k, -.35, .1)); b.cakap = Math.sin(q * .62) > -.72 ? 1 : 0; } b.cakap = 0; b.lepas(); b.khusyuk = 0; yield* this.tunggu(1.2); }
      siap = 1;
    } finally { b.cakap = 0; b.khusyuk = 0; b.lepas(); S0.bilal = null; if (!siap) { this.sibuk = this.solatKini = false; this.seru = null; b.gayaMati(); b.kasut(true); } }
    yield* b.tamatSikap(this); const s = S0.sesi?.kunci === sr.kunci && !S0.sesi.mula ? S0.sesi : undefined; if (s) yield* this.solat(s, true); else { this.sibuk = this.solatKini = false; this.seru = null; yield* this.kasut(true); }
  },
  *solat(sesi, sudahDiMasjid) {
    if (sesi?.bilal) { yield* this.azanlah(sesi); return; }
    const asalW = this.w, S = this.w.pj.solat, b = this.badan, pj = this.w.pj; sesi ??= { ahli: new Set([this]), sedia: new Set(), nama: waktuKini().nama || 'Isyak' }; sesi.ahli.add(this); this.sibuk = true; this.solatKini = true; let tp, tk; const asal = b.kepalaKini, wanita = !this.lelaki && b.ada.Telekung;
    try {
      if (b.kepalaKini === 'rambut') { yield* this.almari(false); this.sibuk = true; }
      if (!sudahDiMasjid) { this.buat = 'Pergi ke masjid'; if (asalW.nama !== 'masjid') { yield* this.pergiMasjid(); this.sibuk = true; } yield* this.kasut(false); yield* this.wuduk(); }
      if (wanita) { this.buat = 'Pakai telekung'; const R = S.rakTelekung; let n = 0; while (R.guna && R.guna !== this && n < 20) n += yield; R.guna = this; try { yield* this.jalan({ x: R.x, z: R.z + r(-.25, .25) }, R.yaw); tk = S.telekung.find(x => x.visible); yield* this.tunggu(1, (d, q) => { for (const [s, k] of sisi2) b.capai(s, b.titik(k * .12, 1.3, .3 + .2 * Math.min(1, q)), b.arah(0, .4, 1), b.arah(-k, 0, 0)); }); if (tk) tk.visible = false; yield* this.tukarTudung('telekung'); } finally { if (R.guna === this) R.guna = null; } }
      // lelaki berkumpul dan berpakat siapa jadi imam. Sesiapa pun boleh.
      if (this.lelaki) yield* this.pakatImam(sesi);
      // ambil tempat dalam saf: imam di mihrab, lelaki di dewan utama, wanita di ruang sendiri. Karpet sudah bersaf
      const imam = sesi.imam === this, L = S.tempat[imam ? 'imam' : this.lelaki ? 'lelaki' : 'wanita']; tp = L.find(x => !x.guna) || S.tempat.lelaki.find(x => !x.guna) || L[0]; tp.guna = this; this.buat = imam ? 'Pergi ke mihrab' : 'Penuhkan saf'; yield* this.jalan({ x: tp.x, z: tp.z }, tp.yaw); b.pindah(tp.x, tp.z, tp.yaw); b.lepas(); yield* this.kePose('tegak', .7);
      // tunggu jemaah lain, kemudian mula serentak
      sesi.sedia.add(this); const azan = this.w.asas.azan; if (azan?.belum(sesi.kunci)) { this.buat = 'Dengar azan'; while (azan.belum(sesi.kunci)) yield; yield* this.tunggu(3); } // jangan solat selagi azan belum habis
      this.buat = sesi.ahli.size > 1 && [...sesi.ahli].some(a => a.lelaki) ? 'Tunggu jemaah' : 'Bersedia solat'; let h = 0; const adaLelaki = () => [...sesi.ahli].some(a => a.lelaki), sendiri = !adaLelaki(); while (!sendiri && adaLelaki() && !sesi.mula && [...sesi.ahli].some(a => !sesi.sedia.has(a) && !a.pergi) && h < 640) h += yield; if (!sendiri) sesi.mula = true; if (sesi.imam && sesi.imam !== this) yield* this.tunggu(.45);
      this.buat = (sesi.imam === this ? 'Imam solat ' : 'Solat ') + sesi.nama + (sendiri && sesi.ahli.size > 1 ? ' (sendiri)' : ''); b.emosi = 'relaxed'; b.khusyuk = 1; yield* this.gerakSolat(RAKAAT[sesi.nama] || 2); this.w.selesaiSolat?.(this, sesi); b.khusyuk = 0;
      b.lepas(); yield* this.kePose('lutut', 1); yield* this.kePose('tegak', 1); yield* b.tamatSikap(this); tp.guna = null; tp = null;
      if (wanita) { this.buat = 'Simpan telekung'; const R = S.rakTelekung; yield* this.jalan({ x: R.x, z: R.z + r(-.25, .25) }, R.yaw); yield* this.tukarTudung('tudung'); if (tk) tk.visible = true; tk = null; }
      yield* this.kasut(true); b.emosi = 'happy'; yield* this.tunggu(.4); this.seru = null; if (asalW !== this.w || this.rumah) { this.buat = 'Balik dari masjid'; yield* this.balikMasjid(asalW.nama); }
    } finally { b.kasut(true); if (tk) tk.visible = true; if (tp) tp.guna = null; b.gayaMati(); b.khusyuk = 0; b.tunjuk = 0; b.lepas(); b.condong = 0; b.pandang = null; if (b.kepalaKini === 'telekung') b.pakai('tudung'); this.sibuk = false; this.solatKini = false; this.seru = null; sesi.ahli.delete(this); this.pulangkanKend?.(); }
  },
  gurau(teks, lama = 2.6) { this.ucap(teks, 'biasa', lama); this.badan.emosi = 'happy'; if (this.w.dengar?.(this)) this.w.suara?.sebut(this, teks); },
  *pakatImam(sesi) {
    const b = this.badan, S = this.w.pj.solat, L = () => [...sesi.ahli].filter(a => a.lelaki && !a.pergi); if (sesi.imam && !sesi.ahli.has(sesi.imam)) sesi.imam = null; if (sesi.imam || sesi.mula) return; this.buat = 'Berkumpul'; sesi.kumpul ??= new Set(); const k = S.kumpul.find(x => !x.guna) || S.kumpul[0]; k.guna = this;
    try {
      yield* this.jalan(k, Math.atan2(S.pusatKumpul.x - k.x, S.pusatKumpul.z - k.z)); sesi.kumpul.add(this); let h = 0; while (!sesi.imam && L().some(a => !sesi.kumpul.has(a)) && h < 520) h += yield; if (sesi.imam) { if (sesi.ramai) yield* this.tunggu(1.6); return; }
      let A = L().filter(a => sesi.kumpul.has(a)); const orangHQ = A.filter(a => !a.pelawat); if (orangHQ.length === 1 && A.length > 1) { sesi.imam = orangHQ[0]; return; } if (orangHQ.length) A = orangHQ; if (A.length < 2) { if (sesi.ahli.size > 1) sesi.imam = this; return; }
      if (sesi.ketuaPakat && sesi.ahli.has(sesi.ketuaPakat) && sesi.ketuaPakat !== this) { while (!sesi.imam && sesi.ahli.has(sesi.ketuaPakat) && h < 640) { h += yield; const p = sesi.penutur; if (p && p !== this) { b.pandang = v => p.badan.kepala(v); if (sesi.kepada === this && !this._tolak) { this._tolak = 1; } } else b.pandang = null; } yield* this.tunggu(1.4); return; }
      const diri = this; sesi.ketuaPakat = this; sesi.ramai = 1; this.buat = 'Berpakat siapa imam'; const nm = a => (a.label || a.nama).split(' ')[0], pl = q => q[Math.floor(Math.random() * q.length)], tunjuk = function* (a, ke, teks, gaya) { sesi.penutur = a; sesi.kepada = ke; const g = a.badan; g.pandang = v => ke.badan.kepala(v); a.gurau(teks); yield* diri.tunggu(2.9, (d, q) => { const u = licin(q, .1, .6) * (1 - licin(q, 2.1, 2.7)); if (gaya === 'silakan') g.capai('right', g.titik(-.2 - .16 * u, .95 + .22 * u, .22 + .2 * u), g.arah(-.3, .1, 1), g.arah(.5, 1, 0)); else if (gaya === 'tolak') for (const [s, z] of sisi2) g.capai(s, g.titik(z * .14 + Math.sin(q * 7) * .03, 1.12, .2 + .14 * u), g.arah(0, 1, .1), g.arah(0, 0, 1)); else g.capai('right', g.titik(-.05, 1.12, .17), g.arah(.7, .5, -.1), g.arah(0, 0, -1)); }); g.lepas(); if (ke.badan) ke.badan.angguk = gaya === 'silakan' ? 0 : 1.2; };
      let a = A[Math.floor(Math.random() * A.length)], n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const ke = pl(A.filter(x => x !== a)); yield* tunjuk(a, ke, i ? pl(['Eh, ' + nm(ke) + ' lah imam hari ni.', 'Tak nak, tak nak. ' + nm(ke) + ' lagi sedap bacaannya.', 'Haha, aku dah semalam. Giliran ' + nm(ke) + '.', nm(ke) + ' yang paling depan tadi, dialah imam!']) : pl(['Jom ' + nm(ke) + ', silakan jadi imam.', 'Hari ni ' + nm(ke) + ' imam ya.', 'Silakan, ' + nm(ke) + '. Kau jadi imam.']), i ? 'tolak' : 'silakan'); a = ke; }
      const lain = pl(A.filter(x => x !== a)); yield* tunjuk(a, lain, pl(['Yalah, yalah. Aku mengalah. Aku jadi imam.', 'Baiklah, aku mengalah kali ni.', 'Okey, okey. Biar aku imam.']), 'dada'); sesi.imam = a; for (const x of A) { x.badan.emosi = 'happy'; if (x !== a) x.badan.angguk = 1.2; }
    } finally { k.guna = null; b.pandang = null; b.lepas(); this._tolak = 0; if (sesi.ketuaPakat === this && !sesi.imam) sesi.ketuaPakat = null; }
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
  A.simpan = (a, k) => { A.kosongkan(a); const n = A.lelaki, i = [...Array(6).keys()].find(j => ![...A.gantung.values()].some(o => o.slot === j)) ?? 0; k.slot = i; const w = pj.ditanam, Y = w ? pj.dy : 0, t = (v, y) => { const q = w ? pj.ke(x - .55 + i * .22, z + v) : [x - .55 + i * .22, z + v]; k.position.set(q[0], y + Y, q[1]); k.rotation.y = w ? pj.ry : 0; }; if (a.lelaki) t(.1, .66); else { t(-.02, 1.66); k.rotation.y += 1.1; k.scale.y = 1.5; } pj.s.add(k); A.gantung.set(a.id, k); };
  A.ambil = () => { }; A.kosongkan = a => { A.gantung.get(a.id)?.removeFromParent(); A.gantung.delete(a.id); };
  A.maju = dt => { A.q += (A.tuju - A.q) * Math.min(1, dt * 4.5); for (const [m, s] of A.pintu) m.rotation.y = s * A.q * 1.9; };
}
