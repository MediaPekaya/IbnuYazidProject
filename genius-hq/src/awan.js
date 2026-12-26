// Akaun dan simpanan awan (Firebase). Dibina berasingan (awan.js) dan dimuat selepas laman dibuka, supaya pejabat tidak lambat.
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache, doc, onSnapshot, setDoc, connectFirestoreEmulator } from 'firebase/firestore';
// Tetapan awam Firebase (bukan rahsia). Yang menjaga data ialah log masuk dan firestore.rules.
const app = initializeApp({ projectId: 'genius-digital-hq', appId: '1:684316856492:web:c10f913dcf1a852454cf09', apiKey: 'AIzaSyBix8sPp7khnqxMRxbHfQDDABqlQIX4dSg', authDomain: 'genius-digital-hq.firebaseapp.com' });
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }), db = initializeFirestore(app, { localCache: memoryLocalCache() }); auth.languageCode = 'ms';
if (location.hostname === 'localhost' && localStorage.emu === '1') { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
const RALAT = { 'auth/invalid-credential': 'Email atau kata laluan tak betul.', 'auth/wrong-password': 'Email atau kata laluan tak betul.', 'auth/user-not-found': 'Akaun ni belum ada. Tekan Buat akaun baru.', 'auth/email-already-in-use': 'Email ni dah ada akaun. Tekan Log masuk.', 'auth/weak-password': 'Kata laluan terlalu mudah.', 'auth/invalid-email': 'Email tak betul.', 'auth/too-many-requests': 'Terlalu banyak cubaan. Tunggu sekejap, kemudian cuba lagi.', 'auth/network-request-failed': 'Tiada internet. Cuba lagi.' };
const bungkus = f => async (...a) => { try { return await f(...a); } catch (e) { throw Error(RALAT[e.code] || 'Tak berjaya (' + (e.code || e.message) + ').'); } };
export const masuk = bungkus((e, k) => signInWithEmailAndPassword(auth, e, k)), daftar = bungkus((e, k) => createUserWithEmailAndPassword(auth, e, k)), lupa = bungkus(e => sendPasswordResetEmail(auth, e)), keluar = bungkus(() => signOut(auth));
const dok = n => doc(db, 'users', auth.currentUser.uid, 'office', n);
export const tulis = (n, isi, gabung) => setDoc(dok(n), isi, { merge: !!gabung });
export function pantau({ akaun, tetapan, langsung, ralat }) {
  let L = []; onAuthStateChanged(auth, u => {
    L.forEach(f => f()); L = []; akaun(u ? { uid: u.uid, email: u.email } : null); if (!u) return;
    for (const [n, f] of [['tetapan', tetapan], ['langsung', langsung]]) L.push(onSnapshot(dok(n), { includeMetadataChanges: true }, s => { if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) f(s.exists() ? s.data() : null); }, e => ralat(e.code)));
  });
}
