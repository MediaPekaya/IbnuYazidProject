// Firebase Authentication (pelan percuma). Dimuat berasingan supaya aplikasi tidak menunggunya.
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, EmailAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithCredential, signInWithEmailAndPassword, linkWithCredential, updatePassword, updateProfile, reauthenticateWithPopup, reauthenticateWithCredential, signOut } from 'firebase/auth';
import { PROJEK, KUNCI_WEB } from './konfig.js';
// halaman log masuk Google dibuka dari alamat aplikasi sendiri, supaya pelayar yang menyekat kuki pihak ketiga tetap boleh masuk
const hos = /\.(web\.app|firebaseapp\.com)$/.test(location.hostname) ? location.hostname : PROJEK + '.firebaseapp.com';
const auth = initializeAuth(initializeApp({ projectId: PROJEK, apiKey: KUNCI_WEB, authDomain: hos }, 'akaun'), { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }); auth.languageCode = 'ms';
const pembekal = emel => { const p = new GoogleAuthProvider(); p.setCustomParameters(emel ? { login_hint: emel } : { prompt: 'select_account' }); return p; }, GAGAL = (kod, m) => Object.assign(new Error(m || kod), { code: kod });
// aplikasi Android: akaun Google yang ada dalam telefon; pulangkan token identiti
const tokenApk = () => new Promise((ya, x) => { window.hlxGoogle = (t, sebab) => { delete window.hlxGoogle; t ? ya(GoogleAuthProvider.credential(t)) : x(GAGAL(sebab === 'batal' ? 'auth/user-cancelled' : 'auth/google-apk', sebab)); }; window.HelangApk.google(); });
const apk = () => window.HelangApk && window.HelangApk.google;
export const kini = () => auth.currentUser;
let arah; export const sedia = async () => { arah = arah || getRedirectResult(auth).catch(() => null); await arah; await auth.authStateReady(); return auth.currentUser; };
export const google = async () => { if (apk()) return (await signInWithCredential(auth, await tokenApk())).user; try { return (await signInWithPopup(auth, pembekal())).user; } catch (e) { if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) { await signInWithRedirect(auth, pembekal()); return null; } throw e; } };
export const emel = async (a, b) => (await signInWithEmailAndPassword(auth, a, b)).user;
export const adaKata = u => u.providerData.some(p => p.providerId === 'password');
// tindakan sensitif: jika sesi sudah lama, sahkan semula dengan Google yang sama
const segar = async f => { try { return await f(); } catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; const u = auth.currentUser; if (apk()) await reauthenticateWithCredential(u, await tokenApk()); else await reauthenticateWithPopup(u, pembekal(u.email)); return f(); } };
export const kata = k => segar(async () => { const u = auth.currentUser; if (!adaKata(u)) try { await linkWithCredential(u, EmailAuthProvider.credential(u.email, k)); return; } catch (e) { if (!['auth/email-already-in-use', 'auth/provider-already-linked'].includes(e.code)) throw e; } /* emel itu milik akaun ini sendiri */ await updatePassword(u, k); await u.reload(); });
export const nama = n => updateProfile(auth.currentUser, { displayName: n });
export const sah = async () => { try { await auth.currentUser.getIdToken(true); return true; } catch (e) { return !['auth/user-token-expired', 'auth/user-disabled', 'auth/user-not-found', 'auth/invalid-user-token'].includes(e.code); } };
export const keluar = () => signOut(auth);
