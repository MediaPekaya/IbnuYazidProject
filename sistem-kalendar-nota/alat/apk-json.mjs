/* Jana public/apk.json daripada apk/KalendarNota.apk. Aplikasi Android membacanya untuk tahu ada versi baharu, dan menyemak saiz + SHA-256 sebelum memasang.
   Dijalankan oleh terbit.sh. APK mesti sudah dipush ke `main` sebelum hosting dideploy, kerana aplikasi memuat turunnya dari GitHub.
   --semak-main: pastikan fail di `main` sama dengan apk.json (jalankan sebelum deploy). */
import fs from 'fs'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const A = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), baca = (p, r) => { const m = fs.readFileSync(A(p), 'utf8').match(r); if (!m) throw new Error('tidak dijumpai dalam ' + p); return m[1]; };
const URLS = ['https://raw.githubusercontent.com/MediaPekaya/IbnuYazidProject/main/sistem-kalendar-nota/apk/KalendarNota.apk', 'https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk'];
const versi = +baca('android/src/org/pekaya/kalendarnota/Aplikasi.java', /static final int VERSI = (\d+)/), web = +baca('public/js/konfig.js', /VERSI_APK\s*=\s*(\d+)/), nama = baca('android/build.gradle', /versionName '([^']+)'/);
if (versi !== web) { console.error(`VERSI Android (${versi}) tidak sama dengan VERSI_APK dalam konfig.js (${web})`); process.exit(1); }
const b = fs.readFileSync(A('apk/KalendarNota.apk')), sha256 = createHash('sha256').update(b).digest('hex'), baharu = JSON.stringify({ versi, nama, saiz: b.length, sha256, url: URLS }, null, 1) + '\n', lama = fs.existsSync(A('public/apk.json')) ? JSON.parse(fs.readFileSync(A('public/apk.json'), 'utf8')) : {};
if (lama.versi === versi && lama.sha256 !== sha256 && !process.argv.includes('--ganti')) { console.error(`APK berubah tetapi versinya masih ${nama}. Naikkan VERSI, VERSI_APK, versionCode dan versionName; peranti yang sudah memasang ${nama} tidak akan menerima fail ini.`); process.exit(1); }
if (process.argv.includes('--semak-main')) { const r = await fetch(URLS[0] + '?x=' + Date.now()), d = createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'); if (d !== sha256) { console.error('APK di `main` belum sama. Push dahulu, kemudian deploy.'); process.exit(1); } console.log('APK di `main` sama dengan apk.json'); }
else { fs.writeFileSync(A('public/apk.json'), baharu); console.log(`apk.json: versi ${versi} (${nama}), ${(b.length / 1048576).toFixed(1)} MB`); }
