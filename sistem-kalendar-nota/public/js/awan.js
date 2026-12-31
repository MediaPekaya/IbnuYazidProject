/* Firebase: log masuk, simpanan awan masa nyata, luar talian. */
import { initializeApp, deleteApp } from '../aset/lib/firebase-app.js';
import * as A from '../aset/lib/firebase-auth.js';
import * as F from '../aset/lib/firebase-firestore.js';
import { _t, KOD } from './bahasa.js';
import { FIREBASE, ADMIN, BAHARU_SEJAK } from './konfig.js';
export const EMU = ['localhost', '127.0.0.1'].includes(location.hostname) && localStorage.emu === '1';
const KONFIG = EMU ? { ...FIREBASE, authDomain: location.host } : FIREBASE;
/* Beberapa akaun pada satu peranti: setiap akaun duduk dalam "slot" sendiri (sesi log masuk dan salinan luar talian berasingan),
   jadi nota, tetapan dan pelan Pro tidak bercampur. Slot '' = akaun pertama (sesi sedia ada sebelum ciri ini). */
const SLOT = /^a[a-z0-9]{8}$/, slotKini = () => (SLOT.test(localStorage.kn_akaun || '') ? localStorage.kn_akaun : '');
export const slot = slotKini(), slotBaharu = () => 'a' + [...crypto.getRandomValues(new Uint8Array(8))].map((x) => (x % 36).toString(36)).join('');
export const semuaAkaun = () => { try { return JSON.parse(localStorage.kn_senarai || '[]').filter((x) => x && typeof x.u === 'string' && typeof x.e === 'string' && (x.s === '' || SLOT.test(x.s))); } catch { return []; } };
const tulisSenarai = (L) => { if (L.length) localStorage.kn_senarai = JSON.stringify(L); else delete localStorage.kn_senarai; };
export const buangDaripadaSenarai = (s) => tulisSenarai(semuaAkaun().filter((x) => x.s !== s));
export function catatAkaun(x) { const L = semuaAkaun(), i = L.findIndex((q) => q.s === slot), b = { s: slot, ...x }; if (i < 0) L.push(b); else L[i] = b; try { tulisSenarai(L); } catch { tulisSenarai(L.map((q) => ({ ...q, f: '' }))); } }
/** guna slot lain: halaman dimuat semula dengan akaun itu */
export function pakaiSlot(s) { if (s) localStorage.kn_akaun = s; else delete localStorage.kn_akaun; history.replaceState({ kn: 1 }, '', '#kalendar'); location.reload(); }
addEventListener('storage', (e) => { if (e.key === 'kn_akaun' && slotKini() !== slot) location.reload(); });
const app = initializeApp(KONFIG, slot || undefined);
export const aplikasi = app;
/* Akaun yang sudah pernah dibuka di sini terus dibuka daripada peranti. Secara lalai Firebase memuat bingkai Google dan bertanya kepada pelayan
   dahulu sebelum aplikasi keluar, jadi talian yang lemah membuat aplikasi tersekat berpuluh saat. Kini bingkai itu hanya dimuat pada skrin
   log masuk, dan pertanyaan pertama ditangguhkan: akaun disahkan di latar belakang sejurus selepas aplikasi keluar. */
export const kenal = !/masuk-app/.test(location.pathname) && semuaAkaun().some((x) => x.s === slot); const POPUP = A.browserPopupRedirectResolver;
export const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], ...(kenal ? {} : { popupRedirectResolver: POPUP }) });
if (kenal) { const asal = window.fetch, pulih = () => { window.fetch = asal; }; window.fetch = (u, o) => { if (!/accounts:lookup|securetoken\.googleapis\.com/.test(String(u?.url || u))) return asal.call(window, u, o); pulih(); return Promise.reject(new TypeError('ditangguhkan')); }; auth.authStateReady().finally(() => { pulih(); setTimeout(() => auth.currentUser?.reload().catch(() => {}), 1500); }); }
auth.languageCode = KOD;
export let db; /* boleh diganti: selepas log keluar, salinan tempatan dibuang dan sambungan baharu dibuat */
const bukaDb = () => { db = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ cacheSizeBytes: F.CACHE_SIZE_UNLIMITED /* nota yang disimpan pada peranti tidak dibuang sendiri */, tabManager: F.persistentMultipleTabManager() }) }); if (EMU) F.connectFirestoreEmulator(db, '127.0.0.1', 8080); };
if (EMU) A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); bukaDb();
/* slot yang salinan tempatannya masih perlu dibuang (log keluar semasa tab lain terbuka); '1' = format lama */
const perluBersih = () => { const v = localStorage.kn_bersih; if (!v) return []; if (v === '1') return ['']; try { return JSON.parse(v).filter((x) => x === '' || SLOT.test(x)); } catch { return ['']; } };
const tulisBersih = (L) => { if (L.length) localStorage.kn_bersih = JSON.stringify([...new Set(L)]); else delete localStorage.kn_bersih; };
const buangSalinan = () => (lupaSedia(), F.clearIndexedDbPersistence(db)).then(() => tulisBersih(perluBersih().filter((x) => x !== slot))).catch(() => { /* tab lain masih terbuka: dicuba semula pada permulaan seterusnya */ });
/* gambar dan dakwat yang sudah ada pada peranti (untuk dibuka tanpa internet), setiap akaun */
export function tandaSedia(uid, S) { let o; try { o = JSON.parse(localStorage.kn_sedia || '{}'); } catch { o = {}; } if (!S) return new Set(o[uid]); o[uid] = [...S]; try { localStorage.kn_sedia = JSON.stringify(o); } catch { delete localStorage.kn_sedia; } }
function lupaSedia() { delete localStorage.kn_sedia; }
let siapDb = perluBersih().includes(slot) ? buangSalinan() : Promise.resolve();
for (const s of perluBersih()) if (s !== slot) { const r = indexedDB.deleteDatabase(`firestore/${s || '[DEFAULT]'}/${FIREBASE.projectId}/main`); r.onsuccess = () => tulisBersih(perluBersih().filter((x) => x !== s)); }
export { A, F };

const RALAT = { 'auth/invalid-credential': _t('Email atau kata laluan tidak betul.'), 'auth/wrong-password': _t('Kata laluan tidak betul.'), 'auth/user-not-found': _t('Akaun ini belum didaftarkan.'), 'auth/email-already-in-use': _t('Email ini sudah berdaftar. Sila log masuk.'), 'auth/weak-password': _t('Kata laluan mesti sekurang-kurangnya 6 aksara.'), 'auth/invalid-email': _t('Format email tidak betul.'), 'auth/too-many-requests': _t('Terlalu banyak cubaan. Cuba lagi sebentar.'), 'auth/network-request-failed': _t('Tiada sambungan internet.'), 'auth/operation-not-allowed': _t('Log masuk Google belum dihidupkan oleh pemilik sistem. Sila guna email dahulu.'), 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/user-disabled': _t('Akaun ini telah dinyahaktifkan.'), 'auth/requires-recent-login': _t('Sila sahkan semula log masuk anda.'), 'auth/popup-blocked': _t('Pelayar menyekat tetingkap Google.'), 'auth/user-mismatch': _t('Akaun Google itu berbeza daripada akaun semasa.'), 'permission-denied': _t('Anda tiada kebenaran untuk tindakan ini.') };
export const ralat = (e) => { const k = e?.code || ''; if (k in RALAT) return RALAT[k]; console.error(e); return _t('Maaf, ada masalah. Cuba lagi. (') + (k || e?.message || 'ralat') + ')'; };

const google = () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
export async function masukGoogle() {
  if (window.KNApp?.google) return googleTelefon();
  if (window.KNApp?.bukaLuar) return googleMelaluiPelayar();
  try { return (await A.signInWithPopup(auth, google(), POPUP)).user; } catch (e) { if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) { await A.signInWithRedirect(auth, google(), POPUP); return null; } throw e; }
}
export const hasilRedirect = () => A.getRedirectResult(auth, POPUP).catch((e) => { throw e; });
/* APK 1.1+: pop-up asli yang menyenaraikan akaun Google dalam telefon. Tiada perkhidmatan Google (cth Huawei baharu) → guna pelayar. */
const googleTelefon = () => new Promise((ok, gagal) => {
  window.knGoogle = async (token, sebab) => { window.knGoogle = null; if (sebab === 'batal') return ok(null); if (!token) return ok(googleMelaluiPelayar()); try { ok((await A.signInWithCredential(auth, A.GoogleAuthProvider.credential(token))).user); } catch (e) { gagal(e); } };
  window.KNApp.google();
});
/* APK: Google melarang log masuk dalam WebView, jadi guna pelayar telefon lalu kembali dengan token tersulit. */
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function googleMelaluiPelayar() { const k = crypto.getRandomValues(new Uint8Array(32)); localStorage.kn_kunciApp = b64(k); window.KNApp.bukaLuar(location.origin + '/masuk-app.html#b=' + KOD + '&k=' + b64(k)); return null; }
export async function kembaliGoogle(muatan) { const kb = localStorage.kn_kunciApp; if (!kb) return; delete localStorage.kn_kunciApp; const u = un64(muatan), k = await crypto.subtle.importKey('raw', un64(kb), 'AES-GCM', false, ['decrypt']); const t = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)))); return A.signInWithCredential(auth, A.GoogleAuthProvider.credential(t.id)); }
export async function hantarKeApp(kunci, kelayakan) { const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey('raw', un64(kunci), 'AES-GCM', false, ['encrypt']); const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify({ id: kelayakan.idToken })))); const u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); }

export const adaKata = (u) => u.providerData.some((p) => p.providerId === 'password');
export const adaGoogle = (u) => u.providerData.some((p) => p.providerId === 'google.com');
export async function daftar(email, kata) { const { user } = await A.createUserWithEmailAndPassword(auth, email, kata); await peti.simpan(user.uid, kata); A.sendEmailVerification(user).catch(() => {}); return user; }
export async function masuk(email, kata) { const { user } = await A.signInWithEmailAndPassword(auth, email, kata); await peti.simpan(user.uid, kata); return user; }
export async function pautKata(user, kata) { try { await A.linkWithCredential(user, A.EmailAuthProvider.credential(user.email, kata)); } catch (e) { if (e.code !== 'auth/email-already-in-use') throw e; await A.updatePassword(user, kata); await user.reload(); } await peti.simpan(user.uid, kata); }
export async function tukarKata(user, baru, lama) {
  const cuba = () => A.updatePassword(user, baru);
  try { if (lama) await A.reauthenticateWithCredential(user, A.EmailAuthProvider.credential(user.email, lama)); await cuba(); } catch (e) { if (e.code === 'auth/requires-recent-login' && adaGoogle(user) && !window.KNApp) { await A.reauthenticateWithPopup(user, google(), POPUP); await cuba(); } else throw e; }
  await peti.simpan(user.uid, baru);
}
export const sahKata = async (user, kata) => { await A.reauthenticateWithCredential(user, A.EmailAuthProvider.credential(user.email, kata)); await peti.simpan(user.uid, kata); };
export const lupaKata = (email) => A.sendPasswordResetEmail(auth, email);
export const tungguDb = () => siapDb.catch(() => {});
/** ada tulisan yang belum sampai ke awan (cth tiada internet)? */
export const belumSegerak = () => Promise.race([F.waitForPendingWrites(db).then(() => false, () => false), new Promise((r) => setTimeout(() => r(true), 3500))]);
/* Log keluar: tiada nota, profil atau kata laluan ditinggalkan pada peranti (penting untuk komputer kongsi). */
export async function keluar() {
  const u = auth.currentUser?.uid; if (u) await peti.buang(u).catch(() => {}); tutupData(); buangDaripadaSenarai(slot); tulisBersih([...perluBersih(), slot]); for (const k of ['kn_dering', 'kn_mula', 'kn_kunciApp']) delete localStorage[k];
  siapDb = (async () => { await A.signOut(auth); try { await F.terminate(db); await buangSalinan(); } finally { bukaDb(); } })(); await siapDb;
}

/** Keluarkan akaun yang tidak sedang digunakan daripada peranti ini. → false jika masih ada tulisan yang belum sampai ke awan. */
export async function keluarkanAkaun(x) {
  if (x.s === slot) return false; const a = initializeApp(KONFIG, x.s || undefined);
  try {
    const au = A.initializeAuth(a, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] }); if (EMU) A.connectAuthEmulator(au, 'http://127.0.0.1:9099', { disableWarnings: true }); await au.authStateReady();
    if (au.currentUser) { const d = F.initializeFirestore(a, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); if (EMU) F.connectFirestoreEmulator(d, '127.0.0.1', 8080); const beres = await Promise.race([F.waitForPendingWrites(d).then(() => true, () => false), new Promise((r) => setTimeout(r, 6000, false))]); await F.terminate(d); if (!beres) return false; tulisBersih([...perluBersih(), x.s]); await F.clearIndexedDbPersistence(d).then(() => tulisBersih(perluBersih().filter((q) => q !== x.s))).catch(() => {}); await A.signOut(au); }
    await peti.buang(x.u).catch(() => {}); buangDaripadaSenarai(x.s); return true;
  } finally { await deleteApp(a).catch(() => {}); }
}

/* Peti kata laluan: disulitkan dengan kunci peranti yang tidak boleh dieksport, simpan pada peranti ini SAHAJA (tidak dihantar ke awan). */
const buka = () => new Promise((ok, x) => { const r = indexedDB.open('kn-peti', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => x(r.error); });
const idb = async (mod, f) => { const d = await buka(); return new Promise((ok, x) => { const t = d.transaction('p', mod), r = f(t.objectStore('p')); t.oncomplete = () => { ok(r?.result); d.close(); }; t.onerror = () => x(t.error); }); };
export const peti = {
  async kunci() { let k = await idb('readonly', (s) => s.get('kunci')); if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); await idb('readwrite', (s) => s.put(k, 'kunci')); } return k; },
  async simpan(uid, kata) { try { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.kunci(), new TextEncoder().encode(kata)); await idb('readwrite', (s) => s.put({ iv, c }, uid)); } catch (e) { console.warn('peti', e); } },
  async baca(uid) { try { const r = await idb('readonly', (s) => s.get(uid)); return r ? new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.iv }, await this.kunci(), r.c)) : null; } catch { return null; } },
  buang: (uid) => idb('readwrite', (s) => s.delete(uid)),
};

/* ---------- data ---------- */
export const D = { uid: null, user: null, profil: null, events: new Map(), notes: new Map(), notis: new Map(), aluan: null, siaran: null, pelan: null, langganan: null, admin: false, sedia: false };
const pendengar = {}; export const dengar = (n, f) => { (pendengar[n] ||= new Set()).add(f); return () => pendengar[n].delete(f); }; export const siar = (n, ...a) => pendengar[n]?.forEach((f) => { try { f(...a); } catch (e) { console.error(e); } });
let lepas = [];
export const dok = (...p) => F.doc(db, ...p), kol = (...p) => F.collection(db, ...p);
export function tutupData() { siar('tutup'); lepas.forEach((f) => f()); lepas = []; Object.assign(D, { uid: null, user: null, profil: null, siaran: null, pelan: null, langganan: null, aluan: null, admin: false, sedia: false }); D.events = new Map(); D.notes = new Map(); D.notis = new Map(); D.sedia_events = D.sedia_notes = false; imej.clear(); }
export async function bukaData(user, asas) {
  tutupData(); await siapDb.catch(() => {}); D.user = user; D.uid = user.uid; D.admin = user.uid === ADMIN; const rp = dok('users', user.uid); /* salinan peranti dahulu; perubahan daripada pelayan tiba melalui pendengar di bawah */ let s = await F.getDocFromCache(rp).catch(() => null); if (!s?.exists()) s = await F.getDoc(rp).catch(() => null);
  if (s && !s.exists() && !s.metadata?.fromCache) { D.profil = { ...asas, email: user.email, nama: user.displayName || user.email.split('@')[0], telefon: '', foto: user.photoURL || '', dicipta: Date.now(), aktif: Date.now(), cara: adaGoogle(user) ? 'google' : 'email', bahasa: KOD /* akaun baharu bermula dengan bahasa yang sedang dipaparkan */ }; await F.setDoc(rp, D.profil); } else D.profil = { ...asas, email: user.email, nama: user.displayName || user.email.split('@')[0], ...(s?.data() || {}) };
  const tapis = (e) => { console.warn(e.code); if (e.code === 'permission-denied') siar('sekat'); };
  lepas.push(F.onSnapshot(rp, (d) => { if (d.exists()) { D.profil = { ...asas, ...d.data() }; siar('profil'); } }, tapis));
  for (const [n, k] of [['events', 'events'], ['notes', 'notes']]) lepas.push(F.onSnapshot(kol('users', user.uid, k), (q) => { q.docChanges().forEach((c) => (c.type === 'removed' ? D[n].delete(c.doc.id) : D[n].set(c.doc.id, { id: c.doc.id, ...c.doc.data() }))); D['sedia_' + n] = true; siar(n); }, tapis));
  lepas.push(F.onSnapshot(dok('umum', 'siaran'), (d) => { D.siaran = d.exists() ? d.data() : null; siar('siaran'); }, () => {}));
  lepas.push(F.onSnapshot(dok('umum', 'pelan'), (d) => { D.pelan = d.exists() ? d.data() : null; siar('pelan'); }, () => {}), F.onSnapshot(dok('langganan', user.uid), (d) => { D.langganan = d.exists() ? d.data() : null; siar('pelan'); }, () => {}));
  /* peti notifikasi: dikongsi semua pengguna, hanya admin boleh menambah atau memadam */
  lepas.push(F.onSnapshot(F.query(kol('notis'), F.orderBy('masa', 'desc'), F.limit(60)), (q) => { D.notis = new Map(q.docs.map((x) => [x.id, { id: x.id, ...x.data() }])); siar('notis'); }, () => {}));
  if ((D.profil.dicipta || 0) >= BAHARU_SEJAK || EMU) lepas.push(F.onSnapshot(dok('notis_baharu', 'aluan'), (d) => { D.aluan = d.exists() ? { id: 'aluan', senyap: true, ...d.data() } : null; siar('notis'); }, () => {}));
  lepas.push(F.onSnapshot(dok('sekatan', user.uid), (d) => { if (d.exists()) siar('sekat'); else siar('taksekat'); }, () => {}));
  if (Date.now() - (D.profil.aktif || 0) > 6e5) simpanProfil({ aktif: Date.now() });
  D.sedia = true;
}
export const simpanProfil = (u) => { Object.assign(D.profil, u); siar('profil'); return F.setDoc(dok('users', D.uid), { email: D.user.email, ...u }, { merge: true }).catch((e) => console.warn(e.code)); };
/* tulis serta-merta ke cache tempatan; penyegerakan ke awan berjalan sendiri walaupun baru pulih talian */
export const simpan = (k, id, data, gabung = true) => F.setDoc(dok('users', D.uid, k, id), data, { merge: gabung }).catch((e) => { console.warn(e); siar('gagal', e, k, id, data); });
export const buang = (k, id) => F.deleteDoc(dok('users', D.uid, k, id)).catch((e) => console.warn(e));
const imej = new Map(); export async function media(id) { if (imej.has(id)) return imej.get(id); const p = (async () => { const r = dok('users', D.uid, 'media', id); let s = await F.getDocFromCache(r).catch(() => null); if (!s?.exists()) s = await F.getDoc(r).catch(() => null); return s?.exists() ? s.data() : null; })(); imej.set(id, p); const v = await p; if (!v) imej.delete(id); return v; }
export function simpanMedia(id, d) { imej.set(id, Promise.resolve(d)); return simpan('media', id, d, false); }
