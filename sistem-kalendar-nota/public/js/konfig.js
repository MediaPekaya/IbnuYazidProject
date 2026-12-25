/* Konfigurasi awam Firebase (bukan rahsia — keselamatan dikawal oleh firestore.rules). */
export const FIREBASE = { apiKey: 'AIzaSyD2ufgr88KnGT0FD1X8byN0p0ItKIxIaKY', authDomain: 'kalendar-nota-bayu.firebaseapp.com', projectId: 'kalendar-nota-bayu', storageBucket: 'kalendar-nota-bayu.firebasestorage.app', messagingSenderId: '635813719046', appId: '1:635813719046:web:b9bb9b04405ba9056fa787' };
/* Satu-satunya admin. Kuasa sebenar dikawal oleh firestore.rules; nilai ini hanya untuk papar tab Admin. */
export const ADMIN = 'QoIrQblrRYRa1SpZYeALsVRVG6K2';
export const HOS = 'https://kalendar-nota-bayu.firebaseapp.com/';
export const APK = 'https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk';
export const NAMA = 'Kalendar Nota';
export const TEMA = [
  { id: 'sakura', nama: 'Sakura', a: '#d13a76', b: '#ff9cc0', l: '#ffe9f1' }, { id: 'langit', nama: 'Langit', a: '#1c73c9', b: '#7cc5ff', l: '#e4f3ff' }, { id: 'pudina', nama: 'Pudina', a: '#0d7f55', b: '#7fdcb4', l: '#e0f8ee' },
  { id: 'mangga', nama: 'Mangga', a: '#b95708', b: '#ffc46b', l: '#fff2dc' }, { id: 'lavender', nama: 'Lavender', a: '#7448cb', b: '#c0a6ff', l: '#f0eaff' }, { id: 'laut', nama: 'Laut', a: '#08788d', b: '#77dbe8', l: '#dff8fb' },
  { id: 'karang', nama: 'Karang', a: '#c9402f', b: '#ffa694', l: '#ffebe7' }, { id: 'lemon', nama: 'Lemon', a: '#7d6a00', b: '#ffe45c', l: '#fffbd9' },
];
export const BUNYI = [['kotak_muzik', 'Kotak Muzik'], ['kalimba', 'Kalimba'], ['loceng_angin', 'Loceng Angin'], ['burung_pagi', 'Burung Pagi'], ['marimba_ceria', 'Marimba Ceria']];
