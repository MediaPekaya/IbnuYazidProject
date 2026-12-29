// Perjalanan ke masjid. Bos dan isteri sentiasa pergi dan balik bersama; dari istana mereka naik kereta tanpa bumbung dan parkir di
// petak PARKING BOS paling dekat dengan gerbang belakang. Staf kadang-kadang naik kereta atau motor, selain itu berjalan kaki ikut bukaan pagar tanpa pintu.
import * as T from 'three';
import { LARANGAN } from './waktukerja.js';
import { SIKAP } from './solat.js';
import { pandu, topi } from './kenderaan.js';
import { NOD, cariNod, pintuDunia, jalanMasjid } from './laluan.js';
import { MOTOR } from './bengkel.js';
import { pintuKend, muatKend } from './kend.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Y1 = V(0, 1, 0), KIRI = [['left', 1], ['right', -1]], r = (a, b) => a + Math.random() * (b - a);
const XT = -176.75, XG = -176.5, t = (x, z, l = 0) => ({ x, z, y: 0, l, esk: 0 });
const luarPintu = (q, k, m) => { const w = V(m * k.pintu.x, 0, k.pintu.z).applyAxisAngle(Y1, q.ny); return { x: q.x + w.x, z: q.z + w.z, y: 0, l: 0 }; };
// ---- duduk dalam kereta tanpa bumbung: 0 = pemandu (kanan), 1 = sebelah pemandu
const kerusi = (k, i, o = V()) => o.set(...k.terbuka.kerusi[i]).applyAxisAngle(Y1, k.rotation.y).add(k.position), _k = V();
export function dudukKereta(a, k, i) {
  const b = a.badan, S = k.terbuka; b.akar.visible = k.visible; kerusi(k, i, _k); a.pos.set(_k.x, 0, _k.z); b.akar.rotation.y = k.rotation.y; b.akar.updateMatrixWorld();
  if (!i) for (const [s, m] of KIRI) b.capai(s, V(S.stereng[0] + m * .17, S.stereng[1] + .02, S.stereng[2]).applyAxisAngle(Y1, k.rotation.y).add(k.position), b.arah(-m * .3, .5, .8), b.arah(-m * .5, -.6, .5), b.arah(m * .7, -1, -.1));
  else for (const [s, m] of KIRI) b.capai(s, b.titik(m * .1, S.kerusi[1][1] / b.skala + .1, .34), b.arah(-m * .6, -.1, .8), b.arah(0, -1, -.1), b.arah(m, -.4, -.4));
}
export function* naikTerbuka(a, k, i) { const b = a.badan, x = a.pos.x, z = a.pos.z; b.main('dengar', { pudar: .3 }); yield* a.pusing(k.rotation.y); b.sikap(SIKAP.kereta(b, k.terbuka.kerusi[i][1]), .9); yield* a.tunggu(1, (d, q) => { const u = T.MathUtils.smoothstep(q, 0, .95); dudukKereta(a, k, i); a.pos.set(x + (_k.x - x) * u, Math.sin(u * Math.PI) * .1, z + (_k.z - z) * u); }); }
// kereta berbumbung: buka pintu, duduk di kerusi, tutup pintu. i: 0 pemandu (kanan), 1 penumpang (kiri)
const ts = (q, a) => T.MathUtils.smoothstep(q, 0, a), tempat = (k, i, o = V()) => { const [x, y, z] = k.sebenar.u.kerusi; return o.set(i ? -x : x, y, z).applyAxisAngle(Y1, k.rotation.y).add(k.position); };
export function* naikKereta(a, k, i) {
  const b = a.badan, s = i ? 1 : -1; if (k.terbuka) { yield* naikTerbuka(a, k, i); return; } if (!k.sebenar) { b.akar.visible = false; return; } muatKend(k.sebenar.n).catch(() => { });
  try { yield* a.tunggu(.6, (d, q) => { b.capai(i ? 'right' : 'left', b.titik(i ? -.2 : .2, .95, .42), b.arah(0, .2, 1), b.arah(0, -1, 0)); pintuKend(k, s, Math.min(1, q / .55)); }); b.lepas(); const x = a.pos.x, z = a.pos.z; b.main('dengar', { pudar: .3 }); b.sikap(SIKAP.kereta(b, k.sebenar.u.kerusi[1]), .8); yield* a.tunggu(.95, (d, q) => { const u = ts(q, .9); tempat(k, i, _k); a.pos.set(x + (_k.x - x) * u, 0, z + (_k.z - z) * u); }); yield* a.tunggu(.5, (d, q) => pintuKend(k, s, 1 - Math.min(1, q / .45))); } finally { pintuKend(k, s, 0); b.lepas(); b.akar.visible = false; }
}
export function* turunKereta(a, k, i) {
  const b = a.badan, s = i ? 1 : -1; if (k.terbuka || !k.sebenar) return; const x = a.pos.x, z = a.pos.z, r = k.rotation.y, p = tempat(k, i); b.akar.visible = true; b.akar.rotation.y = r; b.sikap(SIKAP.kereta(b, k.sebenar.u.kerusi[1]), .01); a.pos.x = p.x; a.pos.z = p.z;
  try { yield* a.tunggu(.5, (d, q) => pintuKend(k, s, Math.min(1, q / .45))); b.gk = 0; b.main('dengar', { pudar: .5 }); yield* a.tunggu(.8, (d, q) => { const u = ts(q, .75); a.pos.x = p.x + (x - p.x) * u; a.pos.z = p.z + (z - p.z) * u; }); yield* a.tunggu(.45, (d, q) => pintuKend(k, s, 1 - Math.min(1, q / .4))); } finally { pintuKend(k, s, 0); b.gk = 0; b.lepas(); a.pos.x = x; a.pos.z = z; }
}
export const turunTerbuka = b => { b.gk = 0; b.lepas(); };
// barisan kenderaan: tunggu sebentar kalau ada kenderaan lain bergerak dekat petak ini
function* giliran(a, k) { const L = () => a.w.asas.pj.kenderaan || []; let h = 0; while (h < 14 && L().some(o => o !== k && o.laju > .05 && Math.hypot(o.position.x - k.position.x, o.position.z - k.position.z) < 13)) h += yield; }

export const KEMASJID = {
  // kaki antara petak masjid dan pintu barat masjid melalui gerbang belakang
  *dariPetakMasjid(P) { const wn = !this.lelaki, pintu = wn ? 'masjidbw' : 'masjidb'; this.perjalanan = 'masjid'; let ok = 0; try { yield* this.jalur([t(XT, this.pos.z), t(XG, this.pos.z), t(NOD.bg2[0], NOD.bg2[1], .3), ...cariNod('bg2', pintu)]); ok = 1; } finally { const q = NOD[pintu]; if (!ok) { this.pos.x = q[0]; this.pos.z = q[1]; } this.perjalanan = null; this.w = this.w.asas.dunia.masjid; this.pos.y = this.w.peta.y; } },
  *kePetakMasjid(s) { const wn = !this.lelaki, pintu = wn ? 'masjidbw' : 'masjidb'; yield* this.jalan(pintuDunia('masjid', wn, 1)); this.perjalanan = 'masjid'; yield* this.jalur([...cariNod(pintu, 'bg2'), t(XG, s.z), t(XT, s.z), s]); },
  // ---- pergi
  *pergiMasjid() {
    const n = this.w.nama; if (n === 'masjid') return; this.solatDari = n; if (this.rumah) { yield* this.pergiBerdua(); return; }
    if (!LARANGAN(n) && Math.random() < (this.w.asas.ujiKend ?? .45)) { const k = this.kendSolat(n); if (k && (yield* this.kendara(k, n, 'masjid'))) return; }
    yield* this.keDunia('masjid');
  },
  *balikMasjid(n) {
    const k = this.kendDibawa; if (this.rumah) { yield* this.balikBerdua(n); return; }
    if (k) { yield* this.kendara(k, 'masjid', k.asalDunia); this.kendDibawa = null; if (this.w.nama !== n) yield* this.keDunia(n); return; } if (n !== 'masjid') yield* this.keDunia(n);
  },
  // kenderaan yang boleh dipakai dari sini: kereta atau motor sendiri di pejabat, motor asrama di asrama
  kendSolat(n) { const S = this.w.asas, z = S.pj.zon.masjid; let k = n === 'utama' ? this.kend : n === 'asramal' || n === 'asramap' ? S.motorAsrama?.find(m => m.asalDunia === n && !m.guna && m.petak === m.rumah) : null; if (!k || k.guna || k.petak !== k.rumah) return null; k.asalDunia ??= n; const T1 = (k.jenis === 'motor' ? z.slotMotor : z.slotStaf).find(s => !s.guna); return T1 ? k : null; },
  *kendara(k, dari, ke) { // seorang diri: true bila sampai (atau terputus selepas bergerak)
    const S = this.w.asas, z = S.pj.zon.masjid, b = this.badan, km = k.jenis === 'motor', pergi = ke === 'masjid', P = k.petak, T1 = pergi ? (km ? z.slotMotor : z.slotStaf).find(s => !s.guna) : k.rumah; if (!T1 || k.guna && k.guna !== this) return false;
    k.guna = this; if (pergi) T1.guna = this; const sb = this.sibuk; this.sibuk = true; let naik = 0, helm; const ikut = () => { this.pos.x = k.position.x; this.pos.z = k.position.z; if (km) { b.akar.rotation.y = k.rotation.y; this.pos.y = 0; b.akar.updateMatrixWorld(); for (const [s, m] of KIRI) b.capai(s, V(m * k.tangan[0], k.tangan[1], k.tangan[2]).applyAxisAngle(Y1, k.rotation.y).add(k.position), b.arah(-m * .25, -.35, 1), b.arah(0, -1, -.25), b.arah(m, -.35, -.3)); } };
    try {
      const s = luarPintu(P, k, 1); this.buat = km ? 'Pergi ke motor' : 'Pergi ke kereta'; if (dari === 'masjid') yield* this.kePetakMasjid(s); else if (dari === 'utama') yield* this.jalan(s); else { yield* this.jalan(pintuDunia(dari)); yield* this.jalur([t(pintuDunia(dari).x + .9, 168), t(s.x - .3, 167.3), s]); }
      yield* this.pusing(P.ny); yield* giliran(this, k); this.sfx(km ? 'cekak!' : 'klik!', '#5b6b8f'); yield* this.tunggu(.7, () => b.capai('right', b.titik(-.12, km ? 1.0 : .82, .36), b.arah(0, 0, 1), b.arah(0, -1, 0))); b.lepas();
      if (km) { helm = topi(this.warna); const hd = b.h.getRawBoneNode('head'); b.akar.updateWorldMatrix(true, true); helm.position.copy(b.kepala(V())).add(V(0, .1, 0)); helm.quaternion.copy(b.akar.quaternion); b.akar.parent.add(helm); helm.updateWorldMatrix(true, true); hd.attach(helm); b.main('dengar', { pudar: .5 }); b.sikap(SIKAP.motor(b), .7); b.genggam.left = b.genggam.right = .85; } else yield* naikKereta(this, k, 0); b.akar.visible = km;
      naik = 1; this.perjalanan = ke; k.memandu = this; this.dalamKend = k; ikut(); this.sfx(km ? 'brum brum' : 'vrooom', '#ff8a3d'); this.buat = (pergi ? 'Ke masjid naik ' : 'Balik dari masjid naik ') + k.jenis; yield* this.tunggu(1.1, ikut); const J = jalanMasjid(dari, ke, P, T1), lain = () => S.pj.kenderaan;
      yield* pandu(k, J.undur, { undur: true, v: 1.9, a: 1.2, tiap: ikut }); yield* this.tunggu(.4, ikut); yield* pandu(k, J.maju, { v: 8.5, a: 2.2, tiap: ikut, lain }); yield* this.tunggu(.5, ikut);
    } finally {
      helm?.removeFromParent(); const Q = naik ? T1 : P; if (naik) { if (P !== k.rumah) P.guna = null; k.petak = T1; this.w = S.dunia[ke]; const s = luarPintu(T1, k, 1); this.pos.set(s.x, 0, s.z); this.kendDibawa = pergi ? k : null; } else if (pergi) T1.guna = null;
      k.position.set(Q.x, 0, Q.z); k.rotation.y = Q.ny; k.guna = null; k.memandu = null; k.laju = 0; b.akar.visible = true; this.dalamKend = null; this.perjalanan = null; if (km) b.gk = 0; b.lepas(); b.genggam.left = b.genggam.right = .22; this.sibuk = sb;
    }
    if (!km && naik) { this.sibuk = true; try { yield* turunKereta(this, k, 0); } finally { this.sibuk = sb; } }
    this.sfx('dah sampai!', '#2fa884'); if (pergi) yield* this.dariPetakMasjid(T1); else if (ke !== 'utama') { const q = pintuDunia(ke); yield* this.jalur([t(this.pos.x - .3, 167.3), t(q.x + .9, 168), q]); if (this.bilik?.nama === ke) this.w = this.bilik.w; this.pos.y = this.w.peta.y; } return true;
  },
  // solat terputus di tengah jalan: kenderaan tidak ditinggalkan di masjid
  pulangkanKend() { const k = this.kendDibawa; if (!k) return; this.kendDibawa = null; if (k.guna && k.guna !== this) return; if (k.petak !== k.rumah) { k.petak.guna = null; k.petak = k.rumah; } k.position.set(k.rumah.x, 0, k.rumah.z); k.rotation.y = k.rumah.ny; k.guna = k.memandu = null; k.laju = 0; },
  // ---- bos dan isteri: tiada siapa pergi dahulu
  get temanSolat() { const p = this.pasangan; return p && !p.pergi && p.muslim && (p.solatKini || p.seru) ? p : null; },
  *pergiBerdua() {
    const p = this.temanSolat, bos = this.rumah === 'bos', S = this.w.asas; this.sediaPergi = true; let h = 0;
    try { this.buat = 'Bersiap bersama'; while (this.temanSolat && !p.sediaPergi && !(bos ? p.nakIkut : this.dipelawa) && h < 90) { this.badan.pandang = p.w === this.w && h > .6 ? v => p.badan.kepala(v) : null; h += yield; } this.badan.pandang = null; if (p?.sediaPergi) yield* this.tunggu(.4);
      const n = this.w.nama; if (bos) { const rumah = n === 'istana' || n === 'istana-atas'; if (rumah) S.keretaSolat?.(this); if (rumah || this.kend && this.letakKereta() === n) yield* this.memandu('masjid'); if (this.w.nama !== 'masjid') yield* this.jalanBerdua('masjid', p); }
      else if (p) yield* this.tungguPelawa(p, 'masjid'); if (this.w.nama !== 'masjid') yield* this.keDunia('masjid');
    } finally { this.sediaPergi = false; this.nakIkut = null; }
  },
  *balikBerdua(n) {
    const p = this.pasangan, bos = this.rumah === 'bos', S = this.w.asas; if (n === 'masjid') n = 'istana'; this.sediaBalik = true; let h = 0; const adaDia = () => p && !p.pergi && p.w.nama === 'masjid' && p.solatKini;
    try { this.buat = 'Tunggu ' + (p?.label || p?.nama || 'seketika'); if (adaDia() && !p.sediaBalik) yield* this.jalan({ x: pintuDunia('masjid', !this.lelaki, 1).x + 3.2, z: pintuDunia('masjid', !this.lelaki, 1).z }); while (adaDia() && !p.sediaBalik && h < 180) h += yield; yield* this.tunggu(.4);
      if (bos) { if (this.letakKereta() === 'masjid') yield* this.memandu(n === 'istana-atas' ? 'istana' : n); else yield* this.jalanBerdua(n, p); if (this.w.nama !== n) yield* this.keDunia(n); }
      else { if (p?.sediaBalik) yield* this.tungguPelawa(p, n); if (this.w.nama !== n) yield* this.keDunia(n); }
    } finally { this.sediaBalik = false; this.nakIkut = null; }
  },
  // isteri menunggu dipelawa: naik kereta sekali, atau berjalan sebelah menyebelah
  *tungguPelawa(o) { this.nakIkut = o; this.buat = 'Ikut ' + (o.label || o.nama); let h = 0; try { while (!this.dipelawa && !o.pergi && o.solatKini && h < 60) h += yield; } finally { this.nakIkut = null; } const f = this.dipelawa; this.dipelawa = null; if (f) yield* f(); },
  *jalanBerdua(n, p) { let h = 0; while (p && !p.pergi && p.solatKini && p.nakIkut !== this && h < 8) h += yield; if (p?.nakIkut === this) { p.dipelawa = function* () { yield* p.keDunia(n); }; } yield* this.keDunia(n); },
};
// ---- motor kongsi di halaman kedua-dua asrama
export function binaMotorAsrama(W, sc, binaKend) {
  W.motorAsrama = []; for (const n of ['asramal', 'asramap']) W.pj.zon[n].slotMotor.forEach((s, i) => { const m = i % 2 ? 'motogp' : 'ducati', k = binaKend(m, [['#1f49c9', '#d5121e', '#20232e', '#f2f2f6'], ['#c2417c', '#2e7d6b', '#f2f2f6', '#6a4fc9']][n === 'asramal' ? 0 : 1][i % 4]); k.petak = k.rumah = s; k.asalDunia = n; k.position.set(s.x, 0, s.z); k.rotation.y = s.ny; sc.add(k); W.motorAsrama.push(k); });
}
