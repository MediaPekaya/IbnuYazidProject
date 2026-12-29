// Tetapan awam sistem (bukan rahsia: keselamatan dijaga oleh firestore.rules dan API key pengguna)
export const PROJEK = 'drone-helang-x', LAMAN = 'https://drone-helang-x.web.app';
export const REST = `https://firestore.googleapis.com/v1/projects/${PROJEK}/databases/(default)/documents`;
export const KUNCI_WEB = 'AIzaSyDHZoxjZVsW1rDILuMs2HZ4G2hoEJqEUWM'; // pengenal awam projek Firebase untuk log masuk; memang dihantar kepada setiap pelayar
