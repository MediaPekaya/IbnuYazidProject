// Jadual pintu seluruh kompleks. Siang (7 pagi hingga 6 petang) semua bangunan dibuka.
// Mulai 6 petang semua pintu lain ditutup: hanya gerbang utama dan gerbang belakang masjid dibuka untuk orang ramai solat Maghrib dan Isyak.
// Habis solat Isyak semuanya ditutup, termasuk gerbang utama. Sepuluh minit sebelum azan Subuh gerbang utama dan masjid dibuka semula.
// Waktu solat hanya daripada Smart Solat pengguna. Selagi belum disambung, jam tetap di bawah digunakan (tiada waktu solat direka).
import { jamDinding, kini, waktuSolat } from './masa.js';
import { NOD_TUTUP } from './laluan.js';
export const BUKA = 7, TUTUP = 18, TUTUP_TETAP = 22, HAD_ISYAK = 45 * 6e4, AWAL_SUBUH = 10 * 6e4, HAD_TETAMU = 600;
export const minit = () => { const j = jamDinding(); return j.j * 60 + j.m; };
// S: dunia utama (sesi jemaah), dah: rekod solat yang sudah ditunaikan
const habisIsyak = (S, dah, d, w) => {
  const k = w.hari + 'Isyak', s = S?.sesi; if (d < w.Isyak) return false; if (d - w.Isyak > HAD_ISYAK) return true;
  if (s?.kunci === k) return !!s.mula && !s.ahli.size; return !!dah?.[k]?.length;
};
export function jadual(S, dah, m = minit()) {
  if (m >= BUKA * 60 && m < TUTUP * 60) return 'siang'; const d = kini(), w = waktuSolat(d);
  if (m >= TUTUP * 60) return (w ? habisIsyak(S, dah, d, w) : m >= TUTUP_TETAP * 60) ? 'tutup' : 'malam';
  return w && d >= w.Subuh - AWAL_SUBUH ? 'subuh' : 'tutup';
}
// keadaan pintu sekarang, dikira sekali setiap bingkai oleh main.js
export const PINTU = { fasa: 'siang', siang: true, utama: true, depan: true, belakang: true };
let tt = 0;
export function aturGerbang(S, dah, dt) {
  const f = jadual(S, dah), dalam = f === 'tutup' && (S.pelawat || []).some(a => a.dalam); tt = dalam ? tt + dt : 0; const lagi = dalam && tt < HAD_TETAMU; // orang ramai sempat keluar dahulu
  PINTU.fasa = f; PINTU.siang = f === 'siang'; PINTU.utama = f !== 'tutup' || lagi; PINTU.depan = f === 'siang' || f === 'subuh'; PINTU.belakang = PINTU.utama; PINTU.habis = f === 'tutup' && !lagi;
  NOD_TUTUP[PINTU.depan ? 'delete' : 'add']('g1'); NOD_TUTUP[PINTU.belakang ? 'delete' : 'add']('bg2'); return PINTU;
}
export const teksGerbang = () => ({ siang: 'Dibuka sekarang. Tutup pukul 6 petang untuk melawat, buka terus untuk solat Maghrib dan Isyak', malam: 'Dibuka untuk orang ramai solat di masjid. Tutup selepas solat Isyak', subuh: 'Dibuka untuk solat Subuh', tutup: 'Ditutup. Buka semula 10 minit sebelum azan Subuh' })[PINTU.fasa];
