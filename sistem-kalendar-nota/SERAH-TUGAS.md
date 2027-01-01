# Serah tugas: Kalendar Nota (Calendar Note)

Untuk Claude atau pembangun baharu yang menyambung kerja ini. Baca fail ini dahulu, kemudian `README.md` dan bahagian "Sistem Kalendar Nota" dalam `CLAUDE.md` di akar repo.

**Sistem ini sedang digunakan oleh pengguna sebenar. Yang bertukar hanya siapa yang mengedit kod. Link, projek Firebase, akaun dan data pengguna mesti kekal.**

## Jangan sekali-kali
1. Jangan cipta projek Firebase baharu, tukar `projectId`, atau pindah hosting. Link `https://kalendar-nota-bayu.firebaseapp.com` terikat pada projek `kalendar-nota-bayu`.
2. Jangan padam, kosongkan atau import semula pangkalan data Firestore atau senarai pengguna Auth. Perlindungan padam pangkalan data sudah hidup; jangan matikan. Tiada salinan sandaran automatik.
3. Jangan tukar nama atau struktur medan sedia ada dalam Firestore. Tambah medan baharu sahaja, dan jadikan ia pilihan, supaya nota lama masih boleh dibuka. Medan baharu perlu ditambah dalam `firestore.rules`.
4. Jangan longgarkan `firestore.rules` atau CSP dalam `firebase.json`. Pengguna hanya boleh baca data sendiri. Admin seorang sahaja (UID dalam `firestore.rules`).
5. Jangan ubah cara log masuk tanpa diminta.
6. Jangan tukar `applicationId` (`org.pekaya.kalendarnota`) atau kunci tandatangan APK. APK dengan kunci lain tidak boleh dipasang atas yang lama.
7. Jangan sentuh projek Firebase lain milik pemilik.
8. Repo ini **terbuka kepada umum**. Jangan commit token, kunci APK, kata laluan, atau data pengguna.

## Akses yang diperlukan
| Perkara | Untuk apa | Cara |
|---|---|---|
| GitHub `MediaPekaya/IbnuYazidProject` (boleh push) | Kod, APK, GitHub Pages | Sambungkan GitHub pada akaun Claude, pilih repo ini semasa mula sesi |
| `FIREBASE_TOKEN` | Terbitkan laman dan rules | Pemboleh ubah persekitaran dalam tetapan persekitaran awan Claude. Jana dengan `npx firebase-tools login:ci` pada komputer, log masuk akaun Google pemilik projek. Jangan tampal token dalam sembang |
| Rangkaian | Terbit dan uji laman | Akses rangkaian penuh, atau sekurang-kurangnya `*.googleapis.com`, `*.firebaseapp.com`, `*.github.io` dan pendaftar pakej |
| `kalendar-nota.jks` dan kata laluannya | Hanya bila APK perlu dibina semula | Disimpan oleh pemilik. Minta hanya apabila perlu, letak di luar repo |

Semak akses Firebase tanpa mengubah apa-apa:
```bash
cd sistem-kalendar-nota && npx -y firebase-tools@14 hosting:channel:list --project kalendar-nota-bayu
```

## Terbitkan kemas kini
Perubahan laman sampai ke semua aplikasi (web, PWA dan APK) dalam lebih kurang 30 saat. Pengguna tidak perlu tekan apa-apa dan tidak terkeluar dari akaun.
```bash
cd sistem-kalendar-nota
# 1. tulis makluman baharu di atas public/kemas-kini.json (id seterusnya, Melayu + Inggeris, ayat formal)
./terbit.sh                                                                   # cop versi baharu, catat nombor versi
npx -y firebase-tools@14 deploy --only hosting --project kalendar-nota-bayu    # tambah ",firestore:rules" hanya jika rules berubah
ujian/sah.sh <versi>                                                          # laman live mesti sama dengan kod
NODE_USE_ENV_PROXY=1 node alat/maklum.mjs --uji                               # kira penerima, tiada yang dihantar
NODE_USE_ENV_PROXY=1 node alat/maklum.mjs                                     # push makluman ke bar notifikasi semua peranti
```
Kemudian commit dan push `main`. **Jika APK berubah, push `main` sebelum deploy hosting** (README, *Kemas kini aplikasi Android*). APK dibina dengan `android/bina.sh` (naikkan `versionCode` dahulu) hanya jika folder `android/` atau ikon APK berubah; push `main` akan menyalinnya ke GitHub Pages.

## Uji sebelum terbit
Ujian guna emulator dengan data palsu, bukan data pengguna. Perlu Node, Java 21, Python 3 dan Playwright.
```bash
cd sistem-kalendar-nota/ujian
./mula.sh                             # emulator + pelayan 5056
./semua.sh u1 u2 u4 u8 u9 u10 jam     # fungsi utama
./semua.sh pen pen-laju makluman      # mod pen dan makluman kemas kini (tambah `telefon`: node pen.mjs telefon)
node pen-lancar.mjs 4 sw          # bingkai sesaat ketika menulis, sasaran jauh melebihi 120
./semua.sh keselamatan peraturan2     # data pengguna tidak boleh dibaca orang lain
./statik.sh                           # kalendar muat satu skrin pada 12 saiz ke atas
./henti.sh
node live6.mjs; node live7.mjs        # laman sebenar, dengan akaun ujian yang dipadam sendiri
node live-push.mjs                    # laman sebenar: aplikasi mendaftar push (--hantar menghantar kepada semua pengguna)
```

## Kehendak tetap pemilik
- Setiap kemas kini terus diterbitkan ke semua aplikasi, commit, dan push `main`.
- Setiap kemas kini dihantar sebagai notifikasi push kepada semua pengguna (`alat/maklum.mjs`): apa yang dikemas kini, ditambah baik dan ditambah. Ayat formal dan kemas, bukan ayat sembang.
- Hujung setiap balasan tentang Kalendar Nota (projek ini sahaja, jangan dalam balasan projek lain), beri 3 link:
  1. Buka aplikasi: https://kalendar-nota-bayu.firebaseapp.com
  2. APK Android: https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk
  3. Pasang di iPhone, iPad, Mac dan PC: https://kalendar-nota-bayu.firebaseapp.com/#pasang
- Bahasa asal Inggeris, boleh tukar ke Melayu. Setiap teks baharu ada dalam `public/js/kamus.js`.
- Aplikasi Android mesti boleh dikemas kini dengan satu butang di atas versi lama: jangan sekali-kali suruh pengguna padam dan pasang semula.
- API key (Sambungan AI) untuk akaun admin sahaja; jangan paparkan atau sebut kepada pengguna lain.
- Aplikasi mesti boleh digunakan tanpa internet dan tidak menunggu internet untuk dibuka (README, *Tanpa internet*). Uji dengan `ujian/luar.mjs asas` dan `ujian/luar.mjs kemas` setiap kali `sw.js`, `luar.js` atau `awan.js` diubah.
- Jam asal 12 jam. Warna cerah sahaja. Gambar mesti tajam dan nampak 3D siap, bukan lukisan 2D. Animasi licin.
- Kalendar pada tablet, laptop dan PC muat satu skrin tanpa scroll. Telefon boleh scroll.
- Link produk untuk promosi dan QR: `https://geniusdigital.space/products/calendar-note`.

## Keadaan semasa (31 Disember 2026)
- APK 1.9 (`versionCode` 10): PDF terus ke folder Download. Ia juga mengandungi pemasang kemas kini dalam aplikasi, Tetapan berbahagian, tukar akaun, lokasi automatik, Sambungan AI (admin sahaja), logo ungu emas, 36 templat nota (8 percuma), peti notifikasi, halaman Versi Pro "AKAN DATANG" (RM6.00 sebulan, RM30.00 setahun, potongan melalui kod promo sahaja) dan poster dalam `promosi/pro/`.
- **Pembayaran (BCL Malaysia) ditahan atas arahan pemilik.** Jangan bina atau hidupkan sehingga diminta; rahsia API tidak boleh berada dalam kod pelayar.
- Belum disahkan pada telefon sebenar: notifikasi di bar telefon semasa aplikasi ditutup, ikon APK, kalendar satu skrin pada tablet Huawei, kelajuan pen (M-Pencil, S Pen, Apple Pencil), dan push pada Android, iPhone serta Huawei tanpa perkhidmatan Google.
- Cadangan pengerasan akaun: pemilik hidupkan pengesahan 2 langkah pada akaun Google admin.
