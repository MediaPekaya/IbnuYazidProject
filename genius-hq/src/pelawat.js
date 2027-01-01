// Orang awam: datang berjalan kaki dari rumah jiran waktu gerbang utama dibuka, melawat dan ambil gambar bangunan, masuk masjid,
// atau ke ruang tetamu pejabat utama untuk buat tempahan (staf melayan). Semua keluar sebelum gerbang ditutup pukul 6 petang.
// Mereka tidak masuk pejabat, istana, auditorium, dewan atau asrama. Pelawat bukan agent OpenBot (tiada dalam W.agents) dan tidak menghantar mesej.
import { aset } from './aset.js';
import * as T from 'three';
import { Agent } from './hidup.js';
import { Watak } from './rangka.js';
import { NOD, cariNod, jalurDunia, pintuDunia } from './laluan.js';
import { PINTU, minit, TUTUP_TETAP } from './gerbang.js';
import { jamDinding, kini, waktuSolat } from './masa.js';
import { waktuPejabat } from './waktukerja.js';
import { batu } from './gaya.js';
import { MJ } from './masjid.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), r = (a, b) => a + Math.random() * (b - a), pilih = L => L[Math.floor(Math.random() * L.length)];
// Mulai 6 petang orang Islam datang ke masjid sahaja, ikut gerbang belakang, untuk Maghrib dan Isyak (jadual dalam gerbang.js).
const siang = () => PINTU.fasa === 'siang';
// solat malam yang patut dihadiri sekarang: { k: kunci lawatan, nama }. Tanpa waktu solat sebenar mereka hanya melawat masjid sekali
const JEMAAH = 17 * 6e4;
function solatMalam(R) {
  if (!R.islam || PINTU.fasa !== 'malam') return null; const d = kini(), w = waktuSolat(d), m = minit();
  if (!w) { const k = jamDinding().d.toISOString().slice(0, 10); return R.malam !== k && m >= 18 * 60 + 5 + R.no * 9 && m < TUTUP_TETAP * 60 - 60 ? { k } : null; }
  for (const n of ['Maghrib', 'Isyak']) if (w[n] - d < JEMAAH + R.no * 6e4 && w[n] - d > 2 * 6e4 && R.malam !== w.hari + n) return { k: w.hari + n, nama: n, kunci: w.hari + n }; return null;
}
const bolehDatang = (m = minit()) => m >= 8 * 60 && m < 17 * 60 + 5, masaBalik = (m = minit()) => m >= 17 * 60 + 25 || m < 7 * 60 + 30;
// tempat melawat ikut susunan dari gerbang: [nod, sasaran gambar, ayat status, ruang di hadapan untuk bergaya, sisih kiri kanan]
const TEMPAT = {
  web: { nod: 'w2', arah: [55, 4.5, 5], n: 'pejabat laman web' }, dewan: { nod: 'mg', arah: [48, 4, 46], n: 'Dewan Utama' },
  air: { nod: 'g2', arah: [-90, 15, 53], n: 'Masjid Genius Digital', depan: 2.3 }, taman: { nod: 't3', arah: [-35.2, 1, 30.6], n: 'taman bunga masjid' },
  masjid: { dalam: [[-104.6, 57.5], [-106.4, 49.5]], arah: [-105, 9.6, 33], n: 'ruang dalam masjid', depan: 2.2 }, istana: { nod: 'a4', arah: [88, 7, 111], n: 'istana dari luar' },
  laman: { nod: 'b1', arah: [88, 8, 111], n: 'laman hadapan istana' }, auditorium: { nod: 'a3', arah: [-18, 7, 179.4], n: 'Auditorium Genius Digital' }, tempah: { n: 'ruang tetamu' },
};
const URUT = ['web', 'tempah', 'dewan', 'air', 'taman', 'masjid', 'laman', 'istana', 'auditorium'], ACARA = ['Dewan Utama', 'Auditorium Genius Digital', 'program masjid'];
const LINTAS = { x: 16.5, z1: -36.65, z2: -45.35 };
const telefon = () => { const g = new T.Group(), a = new T.Mesh(new T.BoxGeometry(.156, .076, .009), batu({ color: '#23252f', roughness: .35 })), b = new T.Mesh(new T.PlaneGeometry(.146, .068), new T.MeshBasicMaterial({ color: '#bfe3ff' })); b.position.z = -.0052; b.rotation.y = PI; g.add(a, b); for (const y of [.018, -.006]) { const c = new T.Mesh(new T.CylinderGeometry(.009, .009, .004, 12), batu({ color: '#0f1016' })); c.rotation.x = PI / 2; c.position.set(.058, y, .006); g.add(c); } return g; };
export class Pelawat extends Agent {
  constructor(i, badan, W, rom, rumah, lelaki) { super({ id: 'pelawat-' + (i + 1), nama: 'Pelawat ' + (i + 1), tugas: 'Orang awam', warna: '#5b8a72' }, badan, W); this.i = i; this.rom = rom; this.rumahLuar = rumah; this.lelaki = lelaki; this.pelawat = 1; this.dalam = false; this.nampak = false; this.geserLuar = i % 2 ? .95 : .05; this.kadarLuar = .97 + (i >> 1) * .012; this.perjalanan = 'lawat'; this.letakRumah(); }
  letakRumah() { const [x, z] = this.rumahLuar[0]; this.pos.set(x + (this.i % 2) * .5, 0, z); this.nod = null; this.dalam = false; this.w = this.w.asas; }
  maju(dt) {
    if (!this.gen) this.gen = this.hari(); const b = this.badan; if (this.gen.next(dt).done) this.gen = null; b.akar.visible = this.nampak && this.dalam !== 0 && this.keluarRumah; if (!b.akar.visible && !this.diDalam) return; /* rakaman duduk dan bangun mesti terus berjalan walaupun di luar pandangan */ b.kibar.value += ((this.berjalan ? .009 : .004) - b.kibar.value) * Math.min(1, dt * 3); b.maju(dt); if (this.telefon) this.ikutTangan();
  }
  // telefon sentiasa duduk di antara dua tangan walaupun panjang lengan setiap watak berbeza
  ikutTangan() { const b = this.badan, h = b.vrm.humanoid; b.akar.updateMatrixWorld(true); const [p, q] = ['left', 'right'].map(s => b.akar.worldToLocal((h.getRawBoneNode(s + 'IndexProximal') || h.getRawBoneNode(s + 'Hand')).getWorldPosition(V()))); this.telefon.position.set((p.x + q.x) / 2, (p.y + q.y) / 2 + .028, (p.z + q.z) / 2 + .02); }
  tamat() { this.diDalam = 0; this.telefon = null; this.barang?.removeFromParent(); this.barang = null; if (this.duduk) { const t = this.duduk; t.guna = null; t.kembali = 1; this.duduk = null; } this.badan.lepas(); this.badan.pandang = null; this.keluarRumah = false; this.letakRumah(); this.badan.main('dengar', { pudar: 0 }); }
  *hari() { // satu lawatan: tunggu di rumah, datang, melawat, balik
    const R = this.rom; this.keluarRumah = false; if (this.nod == null && !R.terus) { const u = Math.sin(R.no * 12.9 + (this.kali || 0) * 78.2) * 43758.5; let h = r(0, 3) + (this.kali ? 60 + (u - Math.floor(u)) * 180 : R.no * 14); while (h > 0 || !bolehDatang()) { const t = solatMalam(R) || R.kini; if (t) { yield* this.keJemaah(t); return; } h -= yield; } }
    this.kali = (this.kali || 0) + 1; yield* this.serentak('mula', 90); if (this === R.ketua) R.rancang(); yield; const L = R.senarai; this.keluarRumah = true;
    if (R.terus) { const n = NOD[R.terus]; this.pos.set(n[0] + (this.i % 2) * .5, 0, n[1]); this.nod = R.terus; this.dalam = true; yield* this.serentak('terus'); if (this === R.ketua) R.terus = null; } // sebahagian sudah berada di dalam bila aplikasi dibuka
    else yield* this.masuk();
    for (const [i, k] of L.entries()) { if (masaBalik()) break; const s = TEMPAT[k]; if (k === 'tempah') yield* this.tempah(); else if (s.dalam) yield* this.lawatMasjid(s, i); else { this.buat = 'Berjalan ke ' + s.n; yield* this.keNod(s.nod); yield* this.gambar(s, i); } }
    yield* this.balik(); this.keluarRumah = false; if (this === R.ketua) R.kali++;
  }
  // malam: terus ke masjid ikut gerbang belakang, solat berjemaah, kemudian balik
  *keJemaah(t) {
    const R = this.rom, S = this.w.asas, wn = !this.lelaki, P = wn ? 'masjidbw' : 'masjidb'; R.kini = t; R.malam = t.k; yield* this.serentak('malam', 60); if (this === R.ketua) { R.tiba = {}; R.senarai = []; R.jemaah = t; R.giliranku = R.lulus = false; } yield; this.keluarRumah = true; yield* this.masuk();
    this.buat = t.nama ? 'Ke masjid untuk solat ' + t.nama : 'Melawat masjid'; yield* this.keNod('bg2'); yield* this.jalur(cariNod('bg2', P)); this.nod = P; this.w = S.dunia.masjid; this.pos.y = this.w.peta.y; this.diDalam = 1;
    try {
      if (t.kunci) { let h = 0; const cari = () => S.sesi?.kunci === t.kunci && !S.sesi.mula ? S.sesi : null; yield* this.kasut(false); yield* this.wuduk(); yield* this.jalan(this.w.peta.lapang(MJ.x - 12, MJ.z + (wn ? 14 : 6)) ? { x: MJ.x - 12 + (this.i % 2), z: MJ.z + (wn ? 14 : 6) + (this.i >> 1) * 1.1 } : { x: this.pos.x + 4, z: this.pos.z }); this.buat = 'Tunggu waktu ' + t.nama; while (!cari() && h < 1500 && PINTU.utama && !S.sesi?.mula) h += yield; const s = cari(); if (s) yield* this.solat(s, true); else yield* this.kasut(true); }
      else { this.badan.kasut(false); const q = TEMPAT.masjid; R.tiba.g90 = null; delete R.tiba.g90; if (!S.sesi) { const d = q.dalam[this.i % 2]; yield* this.jalan({ x: d[0], z: d[1] }, this.sasar(q)); yield* this.gambar({ ...q, depan: 0 }, 90); } }
      yield* this.jalan(pintuDunia('masjid', wn, 1));
    } finally { this.badan.kasut(true); this.w = S; this.diDalam = 0; if (R.kini === t && this === R.ketua) R.kini = null; }
    yield* this.serentak('pulang', 60); this.buat = 'Balik dari masjid'; this.nod = 'bg2'; yield* this.jalur(cariNod(P, 'bg2')); yield* this.balik(); this.keluarRumah = false; if (this === R.ketua) R.jemaah = null;
  }
  // dua sekawan menunggu satu sama lain di setiap perhentian (ada had supaya tidak tersangkut)
  *serentak(k, had = 25) { const S = this.rom.tiba[k] ??= new Set(); S.add(this); let h = 0; while (S.size < this.rom.ahli.length && h < had) h += yield; if (h < had) yield; delete this.rom.tiba[k]; }
  *keNod(n) { if (this.nod !== n) { const L = cariNod(this.nod, n); this.nod = n; yield* this.jalur(L); } }
  *masuk() { const [d, p] = this.rumahLuar, t = (x, z, l = .3) => ({ x, z, y: 0, l, esk: 0 }); this.buat = 'Datang melawat Genius Digital'; yield* this.jalur([t(p[0], p[1], .1), t(p[0], LINTAS.z2 - .35, .3), t(LINTAS.x, LINTAS.z2 - .2, .3)]); yield* this.lintas(); this.nod = 'vj1'; yield* this.gerbang(); this.dalam = true; yield* this.keNod('vg2'); }
  // berhenti di hadapan gerbang: pengawal tanya urusan dahulu, baru dibenarkan masuk
  *gerbang() {
    const S = this.w.asas, R = this.rom, b = this.badan; this.buat = 'Tunggu giliran di gerbang'; yield* this.serentak('g0', 40); let h = 0; if (this === R.ketua) { R.lulus = false; while (S.penjaga && (S.penjaga.tetamu || S.penjaga.pesan) && h < 90) h += yield; if (S.penjaga) S.penjaga.pesan = R; R.giliranku = true; } else while (!R.giliranku && h < 95) h += yield;
    const j = this === R.ketua ? [21.75, -34.75] : [21.02, -35.2]; yield* this.jalur([{ x: j[0], z: j[1], y: 0, l: 0, esk: 0 }]); const G = S.penjaga; if (!G) { R.giliranku = false; return; } this.nod = 'vg1'; this.buat = 'Beritahu urusan kepada pengawal'; yield* this.pusing(Math.atan2(G.pos.x - this.pos.x, G.pos.z - this.pos.z)); b.pandang = v => G.badan.kepala(v); yield* this.serentak('g1');
    if (this === R.ketua) { G.tetamu = R; G.pesan = null; } h = 0; while (!R.lulus && h < 45) h += yield; b.pandang = null; if (this === R.ketua) { R.giliranku = false; if (G.tetamu === R) G.tetamu = null; }
  }
  *lintas(balik) { const J = this.w.asas.pj.bandar.istana.luar.lalu; this.buat = 'Tunggu untuk melintas'; yield* this.pusing(balik ? PI : 0); J.tunggu.add(this); let h = 0; while (h < 20 && (h < .8 || !J.selamat(LINTAS.x))) h += yield; this.buat = 'Melintas jalan'; const x = LINTAS.x + (this.i % 2 ? .55 : -.55); try { yield* this.jalur([{ x, z: balik ? LINTAS.z2 - .1 : LINTAS.z1 + .1, y: 0, l: 0, esk: 0 }]); } finally { J.tunggu.delete(this); } }
  *balik() { const [d, p] = this.rumahLuar, t = (x, z, l = .3) => ({ x, z, y: 0, l, esk: 0 }); this.buat = 'Balik ke rumah'; yield* this.keNod('vj1'); yield* this.lintas(true); this.nod = null; this.dalam = false; yield* this.jalur([t(p[0], LINTAS.z2 - .35, .3), t(p[0], p[1], .1), t(d[0], d[1], .1)]); }
  sasar(s) { const q = s.arah; return Math.atan2(q[0] - this.pos.x, q[2] - this.pos.z); }
  // ambil gambar bangunan, kemudian seorang bergaya di hadapan dan seorang lagi mengambil gambarnya
  *gambar(s, i) {
    const b = this.badan, R = this.rom, k = R.ahli.find(a => a !== this); this.buat = 'Ambil gambar ' + s.n; const y = this.sasar(s); if (this.i % 2 && !s.dalam) { const x = Math.cos(y) * .62, z = -Math.sin(y) * .62; yield* this.jalur([{ x: this.pos.x + x, z: this.pos.z + z, y: this.pos.y, l: 0, esk: 0 }]); } yield* this.pusing(this.sasar(s)); yield* this.serentak('g' + i);
    if (this.i % 2 === 0 || Math.random() < .6) yield* this.klik(V(...s.arah), r(4.5, 7.5)); else { b.pandang = V(...s.arah); b.emosi = 'happy'; yield* this.tunggu(r(4, 6)); }
    if (s.depan && k) { yield* this.serentak('h' + i); const gaya = this.i % 2; if (gaya) { const o = k.pos, a = Math.atan2(s.arah[0] - o.x, s.arah[2] - o.z), tj = { x: o.x + Math.sin(a) * s.depan, z: o.z + Math.cos(a) * s.depan, y: o.y, l: 0, esk: 0 }; yield* this.jalur([tj]); yield* this.pusing(a + PI); } yield* this.serentak('i' + i);
      if (gaya) { b.pandang = v => k.badan.kepala(v); b.emosi = 'happy'; const L = Math.random() < .5; yield* this.tunggu(6.5, (d, q) => { if (q > .4 && q < 5.8) { if (L) b.capai('right', b.titik(-.2, 1.24, .17), b.arah(.1, 1, .1), b.arah(0, 0, 1), b.arah(-1, -.8, 0)); else for (const [n, m] of [['left', 1], ['right', -1]]) b.capai(n, b.titik(m * .035, .92, .2), b.arah(-m * .8, .1, .5), b.arah(-m * .3, 0, -1)); } else b.lepas(); }); b.lepas(); } else yield* this.klik(v => k.badan.kepala(v), 6); }
    b.pandang = null; b.emosi = 'relaxed'; yield* this.serentak('j' + i); yield* this.tunggu(r(.5, 1.5));
  }
  *klik(sasar, lama) {
    const b = this.badan, g = telefon(); b.akar.add(g); this.barang = this.telefon = g; b.pandang = sasar; b.genggam.left = b.genggam.right = .5; let q0 = 0, n = 0; const P = V(); try { yield* this.tunggu(lama, (d, q) => { const u = Math.min(1, q / .7, (lama - q) / .5), e = u * u * (3 - 2 * u); P.copy(typeof sasar === 'function' ? (sasar(P), P) : sasar); const t = Math.atan2(P.y - this.pos.y - 1.3, Math.hypot(P.x - this.pos.x, P.z - this.pos.z)) * .8, y = .86 + e * (.41 + Math.sin(t) * .3), z = .24 + e * .1; g.rotation.set(-t - (1 - e) * .9, 0, 0); for (const [s, m] of [['left', 1], ['right', -1]]) b.capai(s, b.titik(m * .088, y - .03, z - .015), b.arah(-m * .25, .75, .6), b.arah(-m * 1, .1, .25), b.arah(m * .55, -1, -.1)); if (q > 1.6 + n * 2.1 && q < lama - .8) { n++; this.sfx('klik!', '#4f7dff'); } }); } finally { b.lepas(); b.genggam.left = b.genggam.right = .22; g.removeFromParent(); this.barang = this.telefon = null; b.pandang = null; }
  }
  // masjid terbuka untuk pelawat di luar waktu solat; kasut ditanggalkan di dalam
  *lawatMasjid(s, i) {
    const S = this.w.asas, wn = !this.lelaki, sibuk = () => !!S.sesi; if (sibuk()) return; this.buat = 'Melawat masjid'; yield* this.jalur(jalurDunia(this.nod, 'masjid', wn)); this.nod = 'masjid'; this.w = S.dunia.masjid; this.pos.y = this.w.peta.y; this.badan.kasut(false);
    try { if (!sibuk() && !masaBalik()) { const q = s.dalam[this.i % 2]; yield* this.jalan({ x: q[0], z: q[1] }, this.sasar(s)); yield* this.gambar({ ...s, depan: 0 }, i); } yield* this.jalan(pintuDunia('masjid', wn)); } finally { this.badan.kasut(true); this.w = S; }
    this.buat = 'Keluar dari masjid'; this.nod = 'g2'; yield* this.jalur(jalurDunia('masjid', 'g2', wn));
  }
  // ruang tetamu pejabat utama: duduk di meja bincang, seorang staf datang melayan
  *tempah() {
    const S = this.w.asas, R = this.rom, T_ = S.pj.tamu.filter(t => t.jenis === 'baca'), k = T_.filter(t => !t.guna)[0]; if (!waktuPejabat() || !k || !S.agents.some(bolehLayan(S))) return; k.guna = this; this.buat = 'Pergi ke ruang tetamu'; let duduk = 0;
    try { yield* this.keNod('utama'); this.diDalam = 1; yield* this.dudukDi(k); duduk = 1; this.buat = 'Tunggu staf di ruang tetamu'; yield* this.serentak('t'); if (this === R.ketua) { R.tetap ??= pilih(ACARA); let h = 0; while (!R.staf && h < 25) { const a = S.agents.filter(bolehLayan(S)).sort((a, b) => (a.nama === 'Admin' ? -1 : 0) - (b.nama === 'Admin' ? -1 : 0))[0], t = T_.find(t => !t.guna); if (a && t) { t.guna = a; R.staf = a; a.mulaKan(layanTetamu.call(a, R, t)); } h += yield; } }
      let h = 0; while (!R.staf && h < 26) h += yield; h = 0; while (R.staf && !R.sedia && h < 60) { h += yield; } if (R.staf && R.sedia) { this.buat = 'Buat tempahan ' + R.tetap; const b = this.badan; b.pandang = v => R.staf?.badan.kepala(v); b.emosi = 'happy'; let q = 0; while (R.staf && R.sedia && q < 45) { const d = yield; q += d; b.cakap = R.giliran === this ? 1 : 0; if (R.giliran !== this && Math.random() < d * .25) b.angguk = 1.2; } b.cakap = 0; b.pandang = null; } }
    finally { this.badan.cakap = 0; if (!duduk && k.guna === this) k.guna = null; }
    yield* this.serentak('u'); yield* this.berdiri(); yield* this.jalan(pintuDunia('utama')); this.nod = 'utama'; this.diDalam = 0; R.staf = null;
  }
}
const bolehLayan = S => a => a.w === S && !a.rumah && !a.anak && !a.laman && !a.pergi && !a.mejaKu?.ketua && a.bolehGanggu && !a.jauh;
function* layanTetamu(R, t) { // dijalankan oleh staf pejabat utama
  const b = this.badan; this.sibuk = true; this.buat = 'Pergi melayan tetamu'; let g = null, ada = 0; try {
    yield* this.dudukDi(t); ada = 1; this.buat = 'Layan tetamu: tempahan ' + R.tetap; g = new T.Group(); g.add(new T.Mesh(new T.BoxGeometry(.21, .008, .28), batu({ color: '#3a4a7d' }))); const k = new T.Mesh(new T.BoxGeometry(.195, .004, .26), batu({ color: '#fffdf5' })); k.position.y = .006; g.add(k); const p = new T.Mesh(new T.CylinderGeometry(.006, .006, .13, 8), batu({ color: '#d2a03c' })); b.akar.add(g, p); g.position.set(-.02, t.alas.y + .015, t.alas.d + .02); this.barang = g; g.pen = p; R.sedia = true; const O = [this, ...R.ahli]; let i = 0; b.genggam.right = .7;
    for (let q = 0; q < 9 && !this.desak; q++) { const o = R.giliran = O[i++ % O.length], tulis = o !== this, m = R.ahli[q % R.ahli.length]; yield* this.tunggu(r(2.2, 3.4), (d, h) => { b.pandang = tulis && h > .8 ? b.titik(-.02, t.alas.y, t.alas.d) : v => m.badan.kepala(v); b.cakap = tulis ? 0 : 1; const x = -.05 + (tulis ? Math.sin(h * 2.1) * .04 : 0), z = t.alas.d + .02 + (tulis ? Math.cos(h * 7) * .008 : 0), y = t.alas.y + (tulis ? .06 : .1); b.capai('right', b.titik(x - .03, y, z - .05), b.arah(.25, -.35, 1), b.arah(.5, -1, 0)); p.position.set(x, y - .005, z); p.rotation.set(-.5, 0, -.35); }); }
  } finally { b.cakap = 0; b.lepas(); b.pandang = null; b.genggam.right = .22; g?.pen?.removeFromParent(); g?.removeFromParent(); this.barang = null; R.giliran = null; R.sedia = false; R.staf = null; if (!ada && t.guna === this && this.duduk !== t) t.guna = null; this.sibuk = false; }
  b.emosi = 'happy'; yield* this.berdiri(); b.emosi = 'relaxed';
}
// watak pelawat: berpasangan [fail, lelaki, tetapan]. Lapan model wajah Asia Tenggara dibina alat/orang_rupa.py. Pasangan Muslim (perempuan bertudung) sahaja yang masuk ruang dalam masjid
export const ORANG = [['awam-jubah', 1, {}], ['hijab-p', 0, {}], ['awam-l', 1, {}], ['awam-p', 0, {}], ['hud-l', 1, {}], ['gaya-p', 0, {}], ['pakcik', 1, {}], ['makcik', 0, {}], ['awam-kafiyeh', 1, {}], ['awam-raya', 0, {}]], MUSLIM = new Set([0, 4]);
export async function binaPelawat(W, sc, bil, rupa) {
  const L = W.pelawat = [], fr = new T.Frustum(), m = new T.Matrix4(), bo = new T.Sphere(V(), 2.8), RM = W.pj.bandar.istana.luar.rumah, dalam = bolehDatang();
  for (let j = 0; j < bil; j += 2) {
    const R = { no: j / 2, islam: MUSLIM.has(j / 2), ahli: [], tiba: {}, kali: 0, senarai: [], terus: dalam && j < 6 ? ['g3', 'a4', 'vg2'][j / 2] : null, get ketua() { return this.ahli[0]; }, jawab() { const J = this.jemaah; if (J) return 'Waalaikumussalam. Kami nak ' + (J.nama ? `solat ${J.nama} berjemaah di masjid.` : 'ke masjid.'); const n = this.senarai.filter(k => k !== 'tempah').map(k => TEMPAT[k].n), t = this.senarai.includes('tempah'), w = n.slice(0, t ? 1 : 2).join(' dan '); if (t) this.tetap = pilih(ACARA); return 'Waalaikumussalam. ' + (t ? `Kami nak buat tempahan ${this.tetap}` + (w ? `, kemudian melawat ${w}.` : '.') : `Kami nak melawat ${w}.`); }, rancang() { this.tiba = {}; this.staf = null; this.sedia = false; this.tetap = null; this.giliranku = false; this.lulus = false; const n = Math.round(r(3, 5)), S = new Set(); if (this.kali % 2 === this.no % 2) S.add('tempah'); if (this.no === 0) S.add('masjid'); const U = this.islam ? URUT : URUT.filter(k => k !== 'masjid'); while (S.size < n) S.add(pilih(U)); this.senarai = URUT.filter(k => S.has(k)); if (this.terus === 'a4') this.senarai.sort((a, b) => (/laman|istana|audi/.test(b) ? 1 : 0) - (/laman|istana|audi/.test(a) ? 1 : 0)); } };
    for (let i = j; i < Math.min(bil, j + 2); i++) { const [f, lk, op] = ORANG[i], b = await Watak.cipta(aset(`${f}.vrm`), op || rupa(f)); await W.siapkan(b.akar); b.akar.visible = false; sc.add(b.akar); b.genggam.left = b.genggam.right = .22; const a = new Pelawat(i, b, W, R, RM[R.no % RM.length], !!lk); R.ahli.push(a); L.push(a); b.vrm.springBoneManager?.reset(); for (let k = 0; k < 20; k++) b.maju(1 / 30); }
  }
  let tm = 0;
  W.majuPelawat = (dt, cam, had) => {
    fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if ((tm -= dt) < 0) { tm = 1; if (PINTU.habis) for (const a of L) if (a.dalam) { a.solatKini = false; try { a.gen?.return(); } catch { } a.gen = null; a.tamat(); a.rom.tiba = {}; a.rom.staf = null; a.rom.kali++; } }
    for (const a of L) { bo.center.copy(a.pos); bo.center.y += 1; a.nampak = !!a.keluarRumah && a.pos.distanceToSquared(cam.position) < had * had && fr.intersectsSphere(bo); try { a.maju(dt); } catch (e) { console.error(a.nama, e); a.gen = null; a.tamat(); } }
  };
}
