/* Dijalankan sebelum halaman dilukis. Diletak dalam fail (bukan dalam HTML) supaya polisi keselamatan boleh menyekat semua skrip sisipan. */
if (location.hostname === 'kalendar-nota-bayu.web.app') location.replace('https://kalendar-nota-bayu.firebaseapp.com' + location.pathname + location.search + location.hash);
/* APK: mod ringan jika telefon pernah ranap (atau APK lama yang tiada pengesan ranap) */
(function (k) { try { if (k && (!k.ringan || k.ringan())) document.documentElement.classList.add('ringan'); } catch (e) { /* APK lama */ } })(window.KNApp);
