# Kalendar Nota

Kalendar Malaysia/dunia, peringatan berbunyi, nota peribadi dengan 36 templat (satu senarai tanpa bahagian), dua bahasa, dan panel admin.

- **Laman/aplikasi:** https://kalendar-nota-bayu.firebaseapp.com
- **APK Android (Huawei, Honor, dll.):** https://mediapekaya.github.io/IbnuYazidProject/kalendar-nota/KalendarNota.apk
- **Projek Firebase:** `kalendar-nota-bayu` (Auth, Firestore, Hosting; pelan percuma Spark)


> Menyambung kerja ini dari akaun Claude atau komputer lain? Baca [`SERAH-TUGAS.md`](SERAH-TUGAS.md) dahulu. Ujian ada dalam `ujian/`.
## Susunan
| Fail | Fungsi |
|---|---|
| `public/js/app.js` | Laluan, latar, sesi, auto-kemas kini |
| `public/js/awan.js` | Firebase, log masuk, peti kata laluan (peranti sahaja) |
| `public/js/kalendar.js`, `lokasi.js`, `peringatan.js` | Kalendar (tablet/laptop/PC: statik satu skrin, `suai()` + `@media` "kalendar statik" dalam `gaya.css`), cuti/zon/cuaca/solat, penggera |
| `public/js/nota.js`, `dokumen.js` | Senarai, editor, PDF & cetak |
| `public/js/adegan.js`, `reka-seni.js`, `reka-senarai.js` | 18 reka bentuk beranimasi (canvas) dan senarai nama semua reka |
| `public/js/latar-skrin.js`, `latar-kerja.js`, `irama.js` | Latar dilukis dalam pekerja (Web Worker) pada resolusi penuh skrin; berehat semasa animasi laman |
| `public/js/lakaran.js`, `public/aset/kertas/`, `public/aset/lakaran/` | Gambar kertas nota dan gambar kecil siap jana: `node alat/lakaran.mjs [id …]` |
| `public/js/peristiwa.js`, `data-peristiwa.js` | Tarikh Hijrah, hari penting Hijrah & Masihi, jadual notifikasinya |
| `public/js/reka-gambar.js`, `public/aset/reka/` | 11 reka bentuk 3D (Lelaki, Kerja): gambar dirender dengan Blender, gerakan halus dilukis di atasnya. Sumber: `alat/render3d/` |
| `public/js/bahasa.js`, `kamus.js` | Bahasa Inggeris (asal) / Melayu |
| `public/js/akaun.js` | Tukar akaun: setiap akaun ada slot Firebase sendiri (`localStorage.kn_akaun`, `kn_senarai`), jadi nota dan pelan tidak bercampur; paling banyak 8 akaun |
| `public/js/kemas-apk.js`, `apk.js`, `public/apk.json`, `alat/apk-json.mjs` | Butang Kemas kini aplikasi Android dan maklumat versi terkini |
| `public/js/sambungan.js`, `public/api/` | Sambungan AI: URL + API key, akaun admin sahaja |
| `public/sw.js`, `public/js/luar.js`, `alat/fail-json.mjs` | Guna tanpa internet, simpanan peranti dan kemas kini atom |
| `public/js/menu-fon.js` | Menu fon dengan mahkota emas untuk fon Pro |
| `public/js/tetapan.js`, `admin.js`, `masuk.js`, `pasang.js` | Tetapan/profil, admin, log masuk, pemasangan |
| `firestore.rules` | Pemilik sahaja boleh baca nota; admin baca profil |
| `public/js/pena.js`, `dakwat.js` | Mod Pen dalam nota: tangkapan pen laju, 10 berus, pemadam, laso, pembaris; enjin dakwat dan simpanan `users/{uid}/dakwat` |
| `public/js/basah.js`, `lembar.js` | Paparan pen 120 bingkai sesaat: dakwat basah di bawah mata pen, dan halaman kering sebagai kepingan gambar pegun |
| `public/js/makluman.js`, `public/kemas-kini.json`, `alat/maklum.mjs` | Makluman kemas kini: kad dalam aplikasi, daftar push, penghantar |
| `android/` | Bingkai APK (Java, Gradle): `bina.sh`; pop-up akaun Google asli telefon |

## Terbitkan kemas kini
1. `./terbit.sh` (cop versi)
2. Deploy `hosting` (dan `firestore` jika rules berubah) ke `kalendar-nota-bayu`.

Aplikasi yang terbuka semak `version.json` setiap 30 saat dan memuat versi baharu sendiri apabila pengguna tidak menyentuh skrin 7 saat. APK memuat laman yang sama, jadi APK hanya perlu dibina semula jika folder `android/` berubah (naikkan `versionCode` dalam `android/build.gradle`, guna kunci tandatangan yang sama; kunci TIDAK disimpan dalam repo).

## Kemas kini aplikasi Android (APK 1.8+)
Kandungan aplikasi berubah sendiri; fail APK hanya untuk ikon dan fungsi telefon. Apabila `VERSI_APK` lebih tinggi daripada APK pengguna, kad *Versi baharu aplikasi sedia* muncul (sekali sehari) dan butang *Kemas kini aplikasi* ada dalam Tetapan → Aplikasi. Satu tekan: `KemasKini.java` membaca `https://…/apk.json`, memuat turun, menyemak saiz, SHA-256 dan nama pakej, kemudian membuka pemasang Android **di atas versi lama** (nota dan log masuk kekal). Android 12 ke atas, selepas kebenaran sumber diberi sekali: `SemakJob` memasangnya sendiri di latar belakang; jika tidak, satu notifikasi setiap versi. APK 1.7 dan lebih lama tiada pemasang, jadi butang itu membuka muat turun dalam pelayar untuk kali terakhir.

Keluaran APK: naikkan `Aplikasi.VERSI`, `VERSI_APK`, `versionCode`, `versionName` → `android/bina.sh` → salin ke `apk/` → `terbit.sh` (menjana `apk.json`) → **push `main` dahulu** → `NODE_USE_ENV_PROXY=1 node alat/apk-json.mjs --semak-main` → deploy hosting. Sumber pertama ialah fail di `main` (raw), kedua GitHub Pages, jadi kemas kini tidak bergantung pada GitHub Actions. Laman web memeriksa saiz fail di Pages dan menggunakan `main` jika Pages lapuk (`apk.js`).

## Simpan PDF dan fail lain
`js/fail.js` → APK 1.9+: `SimpanFail.java` menulis terus ke folder Download (bukan subfolder, arahan user), menyemak saiznya, memberi notifikasi yang boleh ditekan, kemudian memanggil `window.knFail(id, berjaya, nama)`; jangan paparkan "disimpan" sebelum itu. APK 1.0 hingga 1.8 tidak pernah menyimpan atau mencetak fail (`createTempFile("kn")` ditolak kerana awalan kurang 3 huruf, sedangkan laman tetap menulis "siap disimpan"), jadi `perluKemas()` menawarkan kemas kini satu butang. Jambatan Android mesti diuji sendiri pada simulasi: WebView tidak hidup di situ, jadi panggil `new Jambatan()` terus daripada binaan ujian. iPhone/iPad: helaian kongsi Apple perlu satu tekanan baharu selepas PDF siap dijana. Ujian: `ujian/simpan-fail.mjs`.

## Tanpa internet (simpanan peranti dahulu)
Aplikasi **tidak pernah menunggu internet untuk dibuka**. Diukur pada tablet simulasi: talian lemah 20 saat → 0.3 saat.
- `alat/fail-json.mjs` (dipanggil `terbit.sh`) menulis `public/fail.json`: setiap fail dengan cincang SHA-256. `public/sw.js` menyimpan semuanya (kira-kira 15 MB) dalam cache `kn-isi` mengikut cincang, dan menjawab daripada simpanan dahulu. Hanya `sw.js`, `version.json`, `apk.json`, `fail.json` dan `/api/` terus ke pelayan.
- **Kemas kini atom:** `terbit.sh` mengecop versi dalam `index.html`, `version.json` dan `sw.js`. Apabila versi berubah, `sw.js` baharu memuat turun fail yang berubah sahaja, mengesahkan cincangnya, dan versi itu mula digunakan serentak pada pembukaan seterusnya (`luar.js` memuat semula halaman apabila pengguna tidak sedang menulis). Terputus di tengah jalan = versi lama terus digunakan dan disambung kemudian. Jika laman rosak, pelayar tetap mengesan `sw.js` keluaran berikutnya. **Jangan sunting `public/` tanpa menjalankan `terbit.sh`**, kerana cincang tidak akan sepadan.
- **Log masuk:** `kenal` dalam `awan.js`: akaun yang sudah pernah dibuka terus dibuka daripada peranti. Bingkai Google (`popupRedirectResolver`) hanya dimuat pada skrin log masuk, dan pengesahan akaun dengan pelayan dibuat selepas aplikasi keluar. Peraturan Firestore tetap menjaga data.
- **Data:** Firestore menulis ke peranti dahulu dan menyegerak sendiri. Gambar dan dakwat setiap nota, waktu solat 12 bulan dan cuti tahun hadapan disediakan lebih awal (`sediakan` dalam `luar.js`, `sediaTahun` dalam `lokasi.js`).
- **Lama tidak bersambung:** notifikasi pada peranti sendiri 14 hari selepas semakan terakhir (penggera Android, tiada internet diperlukan) dan kad dalam aplikasi. Push disimpan 28 hari oleh pelayan dan sampai sebaik peranti bersambung; peranti yang langsung tiada internet tidak boleh menerima push.
- Perlu internet: daftar, log masuk kali pertama, reset kata laluan, kod promo, cuaca, kesan zon baharu.

## Kad ucapan bergambar
Entri `public/kemas-kini.json` dengan `"ucapan": true` (kapsyen `tajuk` dan `ringkas`, dua bahasa, berbeza daripada ayat pada gambar) dihantar sebagai push seperti kemas kini biasa. Terbit dan deploy dahulu, kemudian `node alat/maklum.mjs --gambar kad.webp` (WebP 16:9, paling besar 640 KB). Kad keluar sekali apabila aplikasi dibuka, dalam tempoh 10 hari, dan kekal dalam peti notifikasi (`js/ucapan.js`). Pengguna tidak boleh memuat turunnya (arahan user): gambar disimpan dalam dokumen `notis` untuk pengguna yang log masuk sahaja dan dilukis sebagai latar; jangan letak gambar siap dalam `public/` atau repo ini kerana kedua-duanya awam. Tangkapan skrin tidak dapat disekat. Contoh: `promosi/tahun-baru/`. Ujian: `ujian/ucapan.mjs`.

## Tetapan berbahagian
`BAHAGIAN` dalam `tetapan.js`: Akaun saya, Notifikasi, Versi Pro, Paparan, Lokasi & zon, Aplikasi, dan untuk admin Sambungan AI serta Panel admin. Telefon dan tablet tegak: senarai, tekan untuk masuk. Skrin 900 px ke atas: senarai di kiri, isi di kanan. Alamat `#tetapan/<bahagian>` atau `#tetapan/<kad>` (contoh `#tetapan/bahasa`); kad baharu mesti didaftarkan dalam `BAHAGIAN` dan `RUMAH`.

## Lokasi automatik
Dikesan sendiri semasa aplikasi dibuka atau kembali ke hadapan; tiada butang Kesan. APK 1.8+: `Lokasi.java` terus daripada telefon (rangkaian dan GPS serentak, tanpa perkhidmatan Google, jadi Huawei dan Honor juga berfungsi), dibundarkan kira-kira 1 km. Memilih negeri atau zon sendiri mematikan mod automatik. Lokasi tidak pernah dianggar daripada alamat IP.

## Sambungan AI (URL + API key)
**Akaun admin sahaja, arahan pemilik**; pengguna lain tidak nampak bahagian ini dan `firestore.rules` menolaknya. Key `kn_<uid>_<32 aksara>` disimpan di `sambungan/{uid}` dan hanya boleh **menambah**: kiriman masuk ke `api_masuk` (Firestore REST, kerana pelan percuma tiada pelayan sendiri), aplikasi admin memindahkannya ke kalendar atau nota apabila dibuka, kemudian memadamnya dari situ. Dokumentasi untuk AI: `/api/` dan `/api/openapi.json`. Sembang AI biasa tidak boleh menghantar permintaan web, jadi arahan yang disalin menyuruhnya memberi link `/api/#key=…`; satu tekan menyimpan, tanpa log masuk, dan link yang ditekan dua kali tidak berganda. Jangan sebut ciri ini dalam makluman pengguna.

## Bahasa
Asal **Inggeris**. Pengguna tukar di Tetapan → *App language* atau di skrin log masuk; pilihan disimpan dalam `users/{uid}.bahasa`, jadi ia ikut akaun ke semua peranti. Dalam kod, tulis teks dalam Bahasa Melayu dan balut `_t('…')` atau ``_t`… ${x} …` ``, kemudian tambah versi Inggeris dalam `kamus.js` (`{}` = pemboleh ubah). Aplikasi Android: `Aplikasi.t(c, "ms", "en")`. Kandungan nota pengguna tidak diterjemah.

## Notifikasi
APK 1.3+: `Penggera.java` memasang penggera jam (`setAlarmClock`) dan notifikasi keluar di bar telefon dengan bunyi walaupun aplikasi ditutup. iPhone dan komputer: notifikasi keluar semasa aplikasi terbuka sahaja (tiada pelayan push); alternatif ialah *Masukkan semua ke kalendar telefon* (.ics). Ujian: Tetapan → Bunyi & notifikasi → *Cuba notifikasi*.

## Makluman kemas kini (push)
Setiap keluaran ada satu makluman formal di atas `public/kemas-kini.json` (`id` menaik, `ms` dan `en`: `tajuk`, `ringkas` untuk bar notifikasi, `isi` untuk butiran). `terbit.sh` berhenti jika tiada makluman baharu atau ayatnya bahasa sembang; `--senyap` hanya untuk pembetulan kecil keluaran yang sama. Selepas deploy: `NODE_USE_ENV_PROXY=1 node alat/maklum.mjs` (`--uji` untuk kiraan sahaja). Selamat diulang jika terputus, tetapi jangan jalankan semula beberapa hari kemudian: peranti yang baru mendaftar sudah melihat makluman itu dalam aplikasi.
- **Web (PC, Mac, Android, iPhone/iPad 16.4+ yang dipasang ke skrin utama):** Firebase Cloud Messaging; alamat push dalam `users/{uid}/peranti`, dibuang semasa log keluar. Service worker memaparkan notifikasi walaupun aplikasi ditutup.
- **APK 1.5+:** `PushService.java` (perkhidmatan Google) dan `SemakJob.java` (semakan setiap jam untuk Huawei/Honor tanpa perkhidmatan Google). Nombor `id` memastikan setiap makluman keluar sekali sahaja.
- **APK lama:** notifikasi keluar apabila aplikasi dibuka, dan butang pasang versi terkini ada dalam "Apa yang baharu".
Hanya peranti yang membenarkan notifikasi menerimanya. Percuma, tanpa kad; rekod penghantaran di `maklum/{id}` (pelayan sahaja).

## Mod Pen
Satu halaman = dokumen `dakwat/{nid-hal}` (jalur termampat, had 940 KB); nota menyimpan `dk` (versi setiap halaman) dan `lk` (gambar kecil untuk kad). Dakwat ialah vektor, jadi tajam pada semua zum dan dalam PDF. Semua titik pen (titik bergabung) dilukis sekali setiap bingkai dengan ramalan hujung; tapak tangan diabaikan selepas pen dikesan. Had: aplikasi web tidak boleh selaju aplikasi asli sepenuhnya, dan tekanan bergantung pada pen peranti.

**Kelicinan (sasaran 120 bingkai sesaat):** yang mahal bukan pengiraan garisan tetapi penghantaran kanvas ke skrin. Sebab itu (1) lapisan dakwat duduk di sebelah `.kertas`, **bukan di dalamnya** (unsur berskala memaksa seluruh kertas dilukis dua kali setiap bingkai); (2) jalur baharu dilukis pada petak kecil `basah.js` dan hanya petak yang disentuh berubah; (3) halaman kering `lembar.js` ialah `ImageBitmap` pegun yang dihantar sekali sahaja; (4) kerja berat (kering, gambar kecil, simpan) menunggu tangan berehat dan dipecah kepada ≤4 ms. Selepas ubah apa-apa di sini, jalankan `ujian/pen-lancar.mjs` (CPU 4× lebih perlahan; bacaan 300+ bingkai/s adalah biasa) dan `LAMA=1 node pen.mjs` (laluan Safari). APK 1.6+ meminta kadar skrin tertinggi (90/120/144 Hz) dan mencuba semula cip grafik selepas naik versi; skrin 60 Hz kekal 60.

## Reka bentuk 3D
`cd alat/render3d && python render.py <nama> lp tajam` (2560×1600 dan 1350×2400; perlu pakej `bpy` 5.x), kemudian `python webp.py` dan `node alat/lakaran.mjs <nama>`. Pemandangan tingkap `pejabat` ialah `luar.webp` (dirender dengan `LUAR=1 python render.py gunung l tajam`). Semak tepi jalur dan fokus pada saiz 1:1 sebelum terbit: tiada yang bergerigi atau kabur. Daftar reka dalam `REKA` (`reka-senarai.js`), `GAMBAR`, `GERAK` dan `JALUR` (`reka-gambar.js`), serta fon dan warna dalam `dokumen.js`. Fail webp disimpan kekal oleh service worker, jadi naikkan `VG` dalam `reka-gambar.js` jika gambar ditukar.

Kelancaran: jangan kecilkan resolusi latar; jika peranti perlahan, `latar-skrin.js` hanya menurunkan kadar bingkai (60 → 30 → 20 → pegun). Animasi laman guna `transform`/`opacity` sahaja. Gambar dalam `aset/kertas` dan `aset/lakaran` juga disimpan kekal: naikkan `VL` dalam `lakaran.js` jika ditukar.

## Hijrah & hari penting
Awal bulan Hijrah: data JAKIM langsung (waktusolat.app) → jadual JAKIM dalam `data-peristiwa.js` (tambah tahun baharu apabila JAKIM terbitkan) → anggaran Umm al-Qura. Setiap hari penting memberi satu notifikasi ringkas berbunyi (lalai 8:00 pagi; Tetapan → *Hari penting & Hijrah*). APK memasang sehingga 100 penggera, sekurang-kurangnya 25 untuk hari penting.

## Keselamatan data
- `firestore.rules`: semua ditutup melainkan dibenarkan. Orang luar tidak dapat apa-apa; pengguna nampak data sendiri sahaja; admin nampak profil, bukan nota. Medan, jenis dan saiz disemak. Medan profil baharu mesti ditambah dalam `medanProfil()` dan `profilSah()`, jika tidak simpanan ditolak.
- `firebase.json`: Content-Security-Policy (skrip dari laman sendiri dan Google sahaja, tiada skrip sisipan dalam HTML), tidak boleh dibingkaikan laman lain. API luar baharu mesti ditambah dalam `connect-src`.
- Log keluar membuang salinan nota, profil dan kata laluan dari peranti. Kod panel admin dimuat hanya untuk admin.
- Kunci dalam `konfig.js` memang awam (pengenal projek Firebase), bukan kata laluan pangkalan data.

## Log masuk Google
Web: pop-up pilih akaun. APK 1.1+: pop-up akaun Google dalam telefon (Credential Manager; perlu SHA-1 kunci tandatangan berdaftar pada aplikasi Android dalam Firebase). Telefon tanpa perkhidmatan Google: pelayar terus ke senarai akaun, kemudian kembali ke aplikasi.

## Admin
Seorang sahaja: UID `QoIrQblrRYRa1SpZYeALsVRVG6K2`, dikunci dalam `firestore.rules` (fungsi `admin()`) dan `public/js/konfig.js` (`ADMIN`, untuk paparan). Tiada cara melantik admin lain dari aplikasi. Jika akaun bertukar, ubah kedua-duanya dan deploy `firestore,hosting`.

## Sumber data
MyCal (jadual cuti kabinet.gov.my & cuti sekolah KPM), waktusolat.app (JAKIM), api.data.gov.my (MET Malaysia), date.nager.at (cuti dunia), open-meteo.com. Fon: Google Fonts (OFL). Ikon: Lucide (ISC). Bunyi: disintesis sendiri.

## Jika APK ranap ("keeps stopping")
`android/.../Aplikasi.java` menyimpan punca ranap dan menaikkan tahap sendiri: 0 biasa → 1 ringan (`html.ringan`: latar pegun, tetap tajam) → 2 ringan tanpa GPU → 3 skrin pemulihan. Punca boleh dibaca di skrin pemulihan atau Tetapan → Aplikasi → *Maklumat teknikal* (`KNApp.diagnos()`). APK sebelum 1.2 tiada pengesan, jadi laman sentiasa memberi mod ringan kepadanya.

## Logo "Calendar Note"
Logo 3D dijana dengan Blender: `alat/render3d/fon_logo.py` (fon) → `logo.py penuh|objek 2048 keluar.png` → `ikon_logo.py logo-penuh.png logo-objek.png` (semua ikon web, PWA dan Android). Ikon PNG disimpan 30 hari dalam pelayar, jadi jika logo berubah lagi, **tukar nama fail ikon** (`aset/ikon/logo-*.png`) dan naikkan `versionCode` APK.

## Templat nota, Versi Pro dan peti notifikasi
- **Templat:** 36 templat baharu (`p-*` dalam `public/js/reka-senarai.js`), dilukis dengan kod dalam `alat/templat/` (`node alat/templat/jana.mjs`). Hanya hiasan ditiru daripada rujukan pemilik; cara menulis kekal milik aplikasi, sama untuk Taip dan Pen. 29 reka lama tidak lagi boleh dipilih untuk nota baharu, tetapi nota sedia ada dan latar kalendar masih menggunakannya: **jangan padam failnya**.
- **Pelan (`umum/pelan`):** RM6.00 sebulan, RM30.00 setahun; percuma 8 templat dan 5 fon. Pautan pada teks dan gambar ialah ciri Pro (pautan sedia ada kekal). Ciri terkunci ditanda mahkota emas. Tiada harga langganan kali pertama, potongan hanya melalui kod promo. Admin boleh mengubahnya di Panel admin. Pembayaran **belum dibuka**: tiada butang bayar aktif.
- **Kunci:** templat Pro ditolak oleh `firestore.rules` (nota sedia ada dibenarkan). Fon dan justify dikunci dalam aplikasi sahaja. `langganan/{uid}` hanya boleh ditulis oleh admin.
- **Kod promo:** `node alat/promo.mjs` (cara guna di atas fail itu). Kod sebenar disimpan dalam Firestore sahaja, **jangan tulis dalam repo**. Kod biasa dihantar sebagai push dan masuk peti; kod akaun baharu masuk peti sahaja, tanpa pop-up.
- **Peti notifikasi (`notis/`, `public/js/notis.js`):** dalam Tetapan, kekal sehingga admin memadamnya. Diisi oleh `maklum.mjs`, `promo.mjs` dan siaran admin.

## Promosi
`promosi/pro/`: poster **AKAN DATANG** versi Pro (`calendar-note-pro.jpg`). Jana semula: `node halaman.mjs` (emulator ujian hidup), `python set3d.py 2160 set.png 34`, `node poster.mjs set.png calendar-note-pro.jpg`. Harga dan bilangan templat diambil daripada kod aplikasi.
`promosi/baharu/`: **carousel terkini** (versi baharu, 11 gambar 3D 2160×2160, README di situ). `promosi/` selebihnya: carousel pelancaran lama 10 gambar segi empat sama (`node promosi/carousel.mjs`, hasil 2160×2160), logo PNG dan penerangan produk (`penerangan-produk.md`). Teks slaid sengaja pendek. Jalur bawah: `geniusdigital.space/products/calendar-note`; QR slaid akhir: pautan yang sama (`aset/qr.svg`). Peranti dan jilid dawai dirender dengan `alat/render3d/peranti.py` dan `jilid.py`.
