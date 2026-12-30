import { _t } from './bahasa.js';
/* Konfigurasi awam Firebase (bukan rahsia — keselamatan dikawal oleh firestore.rules). */
export const FIREBASE = { apiKey: 'AIzaSyD2ufgr88KnGT0FD1X8byN0p0ItKIxIaKY', authDomain: 'kalendar-nota-bayu.firebaseapp.com', projectId: 'kalendar-nota-bayu', storageBucket: 'kalendar-nota-bayu.firebasestorage.app', messagingSenderId: '635813719046', appId: '1:635813719046:web:b9bb9b04405ba9056fa787' };
/* Satu-satunya admin. Kuasa sebenar dikawal oleh firestore.rules; nilai ini hanya untuk papar tab Admin. */
export const ADMIN = 'QoIrQblrRYRa1SpZYeALsVRVG6K2';
export const HOS = 'https://kalendar-nota-bayu.firebaseapp.com/';
export const APK = 'https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk';
/* sambungan AI: halaman penerangan & link satu tekan, dan alamat penghantaran (Firestore REST, percuma, tanpa pelayan sendiri) */
export const API_URL = HOS + 'api/', API_HANTAR = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/api_masuk`;
export const NAMA = 'Kalendar Nota';
export const TEMA = [
  { id: 'sakura', nama: _t('Sakura'), a: '#d13a76', b: '#ff9cc0', l: '#ffe9f1' }, { id: 'langit', nama: _t('Langit'), a: '#1c73c9', b: '#7cc5ff', l: '#e4f3ff' }, { id: 'pudina', nama: _t('Pudina'), a: '#0d7f55', b: '#7fdcb4', l: '#e0f8ee' },
  { id: 'mangga', nama: _t('Mangga'), a: '#b95708', b: '#ffc46b', l: '#fff2dc' }, { id: 'lavender', nama: _t('Lavender'), a: '#7448cb', b: '#c0a6ff', l: '#f0eaff' }, { id: 'laut', nama: _t('Laut'), a: '#08788d', b: '#77dbe8', l: '#dff8fb' },
  { id: 'karang', nama: _t('Karang'), a: '#c9402f', b: '#ffa694', l: '#ffebe7' }, { id: 'lemon', nama: _t('Lemon'), a: '#7d6a00', b: '#ffe45c', l: '#fffbd9' },
];
export const BUNYI = [['kotak_muzik', _t('Kotak Muzik')], ['kalimba', _t('Kalimba')], ['loceng_angin', _t('Loceng Angin')], ['burung_pagi', _t('Burung Pagi')], ['marimba_ceria', _t('Marimba Ceria')]];
/* versi APK terkini (Aplikasi.VERSI); APK lebih lama ditawarkan butang kemas kini */
export const VERSI_APK = 8;
/* Pelan asal; admin boleh mengubahnya di Panel admin (umum/pelan). Harga dalam RM; satu-satunya potongan harga ialah kod promo. */
export const PELAN = { harga: { bulan: 6, tahun: 30 }, reka: ['p-botani', 'p-kelabu', 'p-pink', 'p-laut', 'p-s-keluli', 'p-s-jingga', 'p-s-malam', 'p-s-merah'], fon: ['Poppins', 'Poppins SemiBold', 'Lora', 'Fredoka', 'Patrick Hand'] };
/* akaun yang didaftarkan mulai masa ini menerima notis aluan pengguna baharu (sepadan dengan medan "sejak" dalam notis_baharu/aluan) */
export const BAHARU_SEJAK = Date.parse('2026-12-31T00:00:00+08:00');
