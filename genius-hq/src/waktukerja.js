// Waktu pejabat 8 pagi hingga 5 petang pada hari kerja yang ditetapkan pengguna (asal: Isnin hingga Jumaat, ikut Pahang) dan kehidupan staf di asrama.
// Luar waktu kerja staf duduk di bilik sendiri; dia masuk pejabat hanya bila ada kerja sebenar (mesej channel) atau disuruh.
import { jamDinding } from './masa.js';
import { LS, SS, SIMPAN } from './data.js';
const r = (a, b) => a + Math.random() * (b - a);
export const MULA = 8, TAMAT = 17;
// tetapan pengguna: hari kerja (0 = Ahad) dan suis 'semua staf kerja sekarang' yang mengatasi hari cuti dan luar waktu
let K = null; const ASAL_HARI = [1, 2, 3, 4, 5], segar = () => { const o = LS('kerja') || {}; K = { hari: Array.isArray(o.hari) ? o.hari.filter(h => h >= 0 && h < 7) : ASAL_HARI, semua: !!o.semua }; };
export const kerja = () => { if (!K) segar(); return K; }, segarKerja = () => { K = null; }, simpanKerja = o => { const k = { ...kerja(), ...o }; SS('kerja', { hari: [...k.hari].sort(), semua: k.semua ? 1 : 0 }); };
SIMPAN.push(k => { if (k === 'kerja') K = null; });
export const hariKerja = (j = jamDinding()) => kerja().hari.includes(j.d.getUTCDay());
export const waktuPejabat = (j = jamDinding()) => { if (kerja().semua) return true; const m = j.j * 60 + j.m; return hariKerja(j) && m >= MULA * 60 - 10 && m < TAMAT * 60; }; // bertolak sepuluh minit awal
const malamStaf = (j = jamDinding()) => j.j >= 23 || j.j < 6;
export const ASRAMA = n => n === 'asramal' || n === 'asramap';
// kawasan peribadi bos dan isteri: agent lain hanya boleh masuk bila dipanggil pengguna, bos atau isteri bos
export const LARANGAN = n => n === 'istana' || n === 'istana-atas' || n === 'bangsal';
export const STAF = {
  get dibenar() { return !!this.rumah || (this.izin || 0) > Date.now(); },
  // dalam istana: 0 = aras bawah, 1 = aras atas
  *keAras(a) { const n = this.w.nama; if (n !== 'istana' && n !== 'istana-atas') return; yield* this.keDunia(a ? 'istana-atas' : 'istana'); },
  *mengadap() { yield* this.dudukSantai(this.w.pj.tetamuRasmi || [], 'Mengadap di ruang tetamu istana', 45); },
  // pejabat tempat dia bekerja: staf laman web di pejabat kedua
  get pejabatKu() { return this.laman ? 'web' : 'utama'; },
  get diAsrama() { return ASRAMA(this.w?.nama); },
  // di mana staf ini patut berada sekarang
  get patutDi() { return this.rumah ? '' : this.dibenar ? 'istana' : !this.bilik || waktuPejabat() || this.perlu > Date.now() ? this.pejabatKu : this.bilik.nama; },
  panggilKerja(minit = 10, dari = Date.now()) { if (!this.rumah && !waktuPejabat()) this.perlu = Math.max(this.perlu || 0, dari + minit * 6e4); },
  *hidupAsrama() {
    const malam = malamStaf(); if (malam && this.tenaga < .97) { this.tidurLama = true; try { yield* this.tidurlah(); } finally { this.tidurLama = false; } return; } if (malam) this.tenaga = .5;
    const s = [['tidurlah', (1 - this.tenaga) * 1.7 - .3], ['makan', (1 - this.lapar) * 1.9 - .1], ['minum', (1 - this.haus) * 1.5 - .1], ['tonton', .75], ['bacaSofa', .6], ['jalanJalan', .4], ['regang', .35]]; for (const x of s) if (x[0] === this.akhir) x[1] *= .3; let b = 'tonton', bs = -1; for (const [n, v] of s) { const q = v * r(.55, 1.25); if (q > bs) { bs = q; b = n; } } this.akhir = b; if (b === 'jalanJalan') this.buat = 'Kemas bilik'; yield* this[b]();
  },
  *bacaSofa() { const k = this.w.pj.sofa.find(x => !x.guna); if (!k) { yield* this.jalanJalan(); return; } k.guna = this; this.buat = 'Lepak di sofa'; yield* this.bacaDi(k); },
  // disuruh buat sesuatu yang hanya ada di pejabat: dia berjalan ke pejabat dahulu
  *masukKerja(buat) { this.buat = 'Pergi ke pejabat'; yield* this.keDunia(this.pejabatKu); yield* this[buat](); },
  tidurHabis() { return !malamStaf() || this.patutDi !== this.w.nama; }
};
// beri setiap staf bilik sendiri ikut jantina; sama di semua peranti kerana ikut susunan ahli
export function beriBilik(W, a) {
  if (a.rumah || a.anak) return; const n = a.lelaki ? 'asramal' : 'asramap'; if (a.bilik?.nama === n) { W.pj.zon[n].tulisNama(); return; } lepasBilik(W, a); const z = W.pj.zon[n], u = z.unit.find(x => !x.guna); if (!u) return;
  u.guna = a; const w = Object.create(W.dunia[n]); w.pj = u.pj; a.bilik = { nama: n, u, w }; z.tulisNama(); if (a.diAsrama) letakBilik(a);
}
export function lepasBilik(W, a) { const b = a.bilik; if (!b) return; b.u.guna = null; b.u.pj.almari.kosongkan(a); a.bilik = null; W.pj.zon[b.nama].tulisNama(); }
export function letakBilik(a) { if (a.duduk) { a.duduk.guna = null; a.duduk = null; } const q = a.bilik.u.pj.tempatJalan[0]; a.w = a.bilik.w; a.badan.posisi.set(q.x, 0, q.z); a.badan.akar.rotation.y = q.yaw; }
