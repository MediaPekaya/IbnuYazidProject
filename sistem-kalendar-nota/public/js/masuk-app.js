/* Log masuk Google dalam pelayar untuk APK (telefon tanpa perkhidmatan Google). Token disulitkan dengan kunci yang hanya ada dalam aplikasi itu. */
import { A, EMU, ralat, hantarKeApp } from './awan.js';
import { initializeApp } from '../aset/lib/firebase-app.js';
import { FIREBASE } from './konfig.js';
import { _t, KOD } from './bahasa.js';
document.getElementById('nota').textContent = _t('Pilih akaun Google anda untuk masuk ke aplikasi.');
/* sesi berasingan supaya log masuk biasa dalam pelayar ini tidak terganggu */
const auth = A.initializeAuth(initializeApp(EMU ? { ...FIREBASE, authDomain: location.host } : FIREBASE, 'luar'), { persistence: A.browserSessionPersistence, popupRedirectResolver: A.browserPopupRedirectResolver }); auth.languageCode = KOD; if (EMU) A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
import { googleG } from './ikon.js';
const k = new URLSearchParams(location.hash.slice(1)).get('k'), b = document.getElementById('g'), r = document.getElementById('r'); b.innerHTML = googleG + '<span>' + _t('Teruskan dengan Google') + '</span>'; if (k) sessionStorage.k = k; history.replaceState(null, '', location.pathname);
const siap = async (h) => { if (!h) return; const c = A.GoogleAuthProvider.credentialFromResult(h), m = await hantarKeApp(sessionStorage.k, c); delete sessionStorage.k; await A.signOut(auth); const u = 'kalendarnota://masuk#' + m; document.getElementById('nota').textContent = _t('Berjaya. Kembali ke aplikasi…'); b.innerHTML = '<span>' + _t('Buka aplikasi') + '</span>'; b.onclick = () => { location.href = u; }; location.href = u; };
const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
/* terus ke senarai akaun tanpa perlu tekan apa-apa; butang hanya sandaran */
A.getRedirectResult(auth).then((h) => { if (h) return siap(h); if (k) return A.signInWithRedirect(auth, p); }).catch((e) => { r.textContent = ralat(e); });
b.onclick = async () => { r.textContent = ''; if (!sessionStorage.k) { r.textContent = _t('Sila mulakan dari aplikasi Kalendar Nota.'); return; } try { await siap(await A.signInWithPopup(auth, p)); } catch (e) { if (e.code === 'auth/popup-blocked') return A.signInWithRedirect(auth, p); r.textContent = ralat(e); } };
