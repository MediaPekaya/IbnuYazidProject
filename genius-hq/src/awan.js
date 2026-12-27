// Simpanan awan (Firestore). Dibina berasingan (awan.js) dan dimuat selepas laman dibuka, supaya pejabat tidak lambat.
import { initializeApp } from 'firebase/app';
import { initializeFirestore, memoryLocalCache, doc, onSnapshot, setDoc, deleteDoc, connectFirestoreEmulator } from 'firebase/firestore';
// Tetapan awam Firebase (bukan rahsia).
const db = initializeFirestore(initializeApp({ projectId: 'genius-digital-hq', appId: '1:684316856492:web:c10f913dcf1a852454cf09', apiKey: 'AIzaSyBix8sPp7khnqxMRxbHfQDDABqlQIX4dSg' }), { localCache: memoryLocalCache() });
if (location.hostname === 'localhost' && localStorage.emu === '1') connectFirestoreEmulator(db, '127.0.0.1', 8080);
let lepas = []; const dok = n => doc(db, 'office', n);
export const tulis = (n, isi, gabung) => setDoc(dok(n), isi, { merge: !!gabung });
export function pantau({ tetapan, langsung, ralat }) {
  lepas.forEach(f => f()); lepas = [['tetapan', tetapan], ['saluran', langsung]].map(([n, f]) => onSnapshot(dok(n), { includeMetadataChanges: true }, s => { if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) f(s.exists() ? s.data() : null); }, e => ralat(e.code)));
}
// salinan lama yang disimpan dengan kod peranti (sebelum link dibuka terus): buang
export const buangLama = kod => Promise.all(['tetapan', 'langsung'].map(n => deleteDoc(doc(db, 'pejabat', kod, 'office', n))));
