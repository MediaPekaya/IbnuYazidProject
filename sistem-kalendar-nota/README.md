# Kalendar Nota

Kalendar Malaysia/dunia, peringatan berbunyi, nota peribadi dengan 18 reka bentuk, dan panel admin.

- **Laman/aplikasi:** https://kalendar-nota-bayu.firebaseapp.com
- **APK Android (Huawei, Honor, dll.):** https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk
- **Projek Firebase:** `kalendar-nota-bayu` (Auth, Firestore, Hosting; pelan percuma Spark)

## Susunan
| Fail | Fungsi |
|---|---|
| `public/js/app.js` | Laluan, latar, sesi, auto-kemas kini |
| `public/js/awan.js` | Firebase, log masuk, peti kata laluan (peranti sahaja) |
| `public/js/kalendar.js`, `lokasi.js`, `peringatan.js` | Kalendar, cuti/zon/cuaca/solat, penggera |
| `public/js/nota.js`, `dokumen.js` | Senarai, editor, PDF & cetak |
| `public/js/adegan.js`, `reka-seni.js` | 18 reka bentuk beranimasi (canvas) |
| `public/js/tetapan.js`, `admin.js`, `masuk.js`, `pasang.js` | Tetapan/profil, admin, log masuk, pemasangan |
| `firestore.rules` | Pemilik sahaja boleh baca nota; admin baca profil |
| `android/` | Bingkai APK (Java, Gradle): `bina.sh`; pop-up akaun Google asli telefon |

## Terbitkan kemas kini
1. `./terbit.sh` (cop versi)
2. Deploy `hosting` (dan `firestore` jika rules berubah) ke `kalendar-nota-bayu`.

Aplikasi yang terbuka semak `version.json` setiap 30 saat dan memuat versi baharu sendiri apabila pengguna tidak menyentuh skrin 7 saat. APK memuat laman yang sama, jadi APK hanya perlu dibina semula jika folder `android/` berubah (naikkan `versionCode` dalam `android/build.gradle`, guna kunci tandatangan yang sama; kunci TIDAK disimpan dalam repo).

## Log masuk Google
Web: pop-up pilih akaun. APK 1.1+: pop-up akaun Google dalam telefon (Credential Manager; perlu SHA-1 kunci tandatangan berdaftar pada aplikasi Android dalam Firebase). Telefon tanpa perkhidmatan Google: pelayar terus ke senarai akaun, kemudian kembali ke aplikasi.

## Admin
Seorang sahaja: UID `QoIrQblrRYRa1SpZYeALsVRVG6K2`, dikunci dalam `firestore.rules` (fungsi `admin()`) dan `public/js/konfig.js` (`ADMIN`, untuk paparan). Tiada cara melantik admin lain dari aplikasi. Jika akaun bertukar, ubah kedua-duanya dan deploy `firestore,hosting`.

## Sumber data
MyCal (jadual cuti kabinet.gov.my & cuti sekolah KPM), waktusolat.app (JAKIM), api.data.gov.my (MET Malaysia), date.nager.at (cuti dunia), open-meteo.com. Fon: Google Fonts (OFL). Ikon: Lucide (ISC). Bunyi: disintesis sendiri.

## Jika APK ranap ("keeps stopping")
`android/.../Aplikasi.java` menyimpan punca ranap dan menaikkan tahap sendiri: 0 biasa → 1 ringan (`html.ringan`: tiada kabur kaca, kanvas kecil, 15 fps) → 2 ringan tanpa GPU → 3 skrin pemulihan. Punca boleh dibaca di skrin pemulihan atau Tetapan → Aplikasi → *Maklumat teknikal* (`KNApp.diagnos()`). APK sebelum 1.2 tiada pengesan, jadi laman sentiasa memberi mod ringan kepadanya.
