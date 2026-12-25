/* Bahasa aplikasi: Inggeris (asal) atau Melayu. Teks dalam kod ditulis dalam Bahasa Melayu dan dibalut _t('…') atau _t`… ${x} …`; kamus.js memberi versi Inggeris.
   Pilihan disimpan dalam profil setiap pengguna (profil.bahasa), jadi ia ikut akaun ke semua peranti. localStorage hanya salinan supaya skrin pertama terus betul. Kandungan nota pengguna tidak pernah diterjemah. */
import { EN } from './kamus.js';
export const BAHASA = [['en', 'English'], ['ms', 'Bahasa Melayu']];
const sah = (b) => BAHASA.some((x) => x[0] === b);
const pilih = window.KN_B || localStorage.kn_bahasa; /* KN_B: halaman log masuk luar aplikasi */
export const KOD = sah(pilih) ? pilih : 'en';
export const INGGERIS = KOD === 'en';
document.documentElement.lang = KOD; try { window.KNApp?.bahasa?.(KOD); } catch { /* APK lama */ }
const isi = (t, x) => { let i = 0; return typeof t === 'function' ? t(...x) : t.replace(/\{\}/g, () => x[i++]); };
/* 'Nota|satu': bahagian selepas | hanya penanda makna untuk kamus */
export function _t(s, ...x) { const templat = Array.isArray(s), k = templat ? s.join('{}') : s; const t = INGGERIS ? EN[k] : undefined; if (t !== undefined) return templat ? isi(t, x) : t; return templat ? s.reduce((a, b, i) => a + x[i - 1] + b) : s.split('|')[0]; }
/* data luar (nama cuti, cuaca) datang dalam Bahasa Melayu; yang tiada dalam kamus dipapar seperti asal */
const FRASA = [['Ribut petir', 'Thunderstorms'], ['Tiada hujan', 'No rain'], ['Hujan lebat', 'Heavy rain'], ['Hujan', 'Rain'], ['Berjerebu', 'Hazy'], ['di beberapa tempat', 'in several places'], ['di satu dua tempat', 'in one or two places'], ['di kebanyakan tempat', 'in most places'], ['di kawasan pedalaman', 'in inland areas'], ['di kawasan pantai', 'in coastal areas'], ['menyeluruh', 'widespread'], ['sepanjang hari', 'all day'], ['lewat petang', 'late afternoon'], ['pagi', 'morning'], ['tengah hari', 'midday'], ['petang', 'afternoon'], ['malam', 'night'], [' dan ', ' and ']];
export const cuacaT = (s) => (INGGERIS && s ? EN[s] || FRASA.reduce((a, [m, e]) => a.replace(new RegExp(m, 'gi'), e), s) : s);
export function cutiT(s) {
  if (!INGGERIS || !s) return s; if (EN[s]) return EN[s]; let m; const n = (x) => x.trim();
  if ((m = s.match(/^(.*?)\s*\(?Hari Kedua\)?$/))) return `${cutiT(n(m[1]))} (Second Day)`; if ((m = s.match(/^(.*?)\s*\(?Hari Ketiga\)?$/))) return `${cutiT(n(m[1]))} (Third Day)`; if ((m = s.match(/^(.*?)\s*\(Cuti Tambahan\)$/))) return `${cutiT(n(m[1]))} (Additional Holiday)`;
  if ((m = s.match(/^Hari (?:Keputeraan|Jadi) (?:TYT )?Yang di-Pertua Negeri (.+)$/))) return `Birthday of the Governor of ${m[1]}`; if ((m = s.match(/^Hari (?:Ulang Tahun )?Keputeraan (Sultan|Raja) (.+)$/))) return `Birthday of the ${m[1]} of ${m[2]}`; if ((m = s.match(/^Hari Hol (.+)$/))) return `Hol Day of ${m[1]}`;
  if ((m = s.match(/^Cuti Perayaan (.+?)( \(KPM\).*)?$/))) return `${cutiT(m[1])} school holiday`; if ((m = s.match(/^Cuti Penggal (\d)$/))) return `Term ${m[1]} school holiday`; return s;
}
/* pilih bahasa: simpan, kemudian muat semula supaya semua teks bertukar serentak */
export function tetapkan(b) { if (!sah(b) || b === KOD) return false; localStorage.kn_bahasa = b; location.reload(); return true; }
