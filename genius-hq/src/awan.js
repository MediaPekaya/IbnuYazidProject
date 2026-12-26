// Simpanan awan (Firestore). Dibina berasingan (awan.js) dan dimuat selepas laman dibuka, supaya pejabat tidak lambat.
import { initializeApp } from 'firebase/app';
import { initializeFirestore, memoryLocalCache, doc, collection, query, orderBy, limit, onSnapshot, getDocFromServer, setDoc, updateDoc, deleteDoc, serverTimestamp, connectFirestoreEmulator } from 'firebase/firestore';
// Tetapan awam Firebase (bukan rahsia). Yang menjaga data ialah kod peranti dan firestore.rules.
const db = initializeFirestore(initializeApp({ projectId: 'genius-digital-hq', appId: '1:684316856492:web:c10f913dcf1a852454cf09', apiKey: 'AIzaSyBix8sPp7khnqxMRxbHfQDDABqlQIX4dSg' }), { localCache: memoryLocalCache() });
if (location.hostname === 'localhost' && localStorage.emu === '1') connectFirestoreEmulator(db, '127.0.0.1', 8080);
let L = [], kod = ''; const dok = n => doc(db, 'pejabat', kod, 'office', n), utama = doc(db, 'pemilik', 'utama'), M = r => doc(db, 'minta', r), segar = f => s => { if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) f(s); };
export const tulis = (n, isi, gabung) => setDoc(dok(n), isi, { merge: !!gabung });
export function pantau(k, { tetapan, langsung, minta, ralat }) {
  L.forEach(f => f()); kod = k; const e = x => ralat(x.code);
  L = [['tetapan', tetapan], ['langsung', langsung]].map(([n, f]) => onSnapshot(dok(n), { includeMetadataChanges: true }, segar(s => f(s.exists() ? s.data() : null)), e));
  L.push(onSnapshot(query(collection(db, 'minta'), orderBy('masa', 'desc'), limit(5)), s => minta(s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) })).map(d => ({ ...d, masa: d.masa?.toMillis?.() || 0 }))), () => { }));
}
export const adaPemilik = async () => (await getDocFromServer(utama)).exists(), tuntut = cap => setDoc(utama, { cap });
export const minta = (r, d) => setDoc(M(r), { ...d, masa: serverTimestamp() }), tunggu = (r, f) => onSnapshot(M(r), s => f(s.data()?.jawab), () => { }), jawab = (r, j) => updateDoc(M(r), { jawab: j }), buang = r => deleteDoc(M(r)).catch(() => { });
