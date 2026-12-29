# HELANG X

Drone 3D sebenar milik Genius Digital: boleh dilihat 360 darjah, diterbangkan dari dalam kokpit atau dari luar, merakam video 4K 60 fps dan 1080p 120 fps, dan mengambil gambar 4K. Live: https://drone-helang-x.web.app (Firebase `drone-helang-x`, pelan percuma, tanpa kad).

| Bahagian | Fail |
|---|---|
| Model (ukiran SDF, dipasang dan dipanggang AO dalam Blender) | `alat/sdf.py`, `bentuk.py`, `dok.py`, `bina.py`, `blender.py`, `eksport.sh` → `aset/*.glb` |
| Armada sebelas drone lain | `alat/armada/*.py` (satu fail setiap drone, bahagian kongsi `kit.py`), `alat/armada_bina.py`, ukuran sebenar `alat/ukur.py`; sifat terbang, kamera dan spesifikasi `src/model.js` |
| Dunia (pulau, pokok 64 arah, langit HDRI) | `alat/pulau.py`, `impostor.py`, `langit.py`, `bumi.py` → `aset/dunia`, `aset/langit`; `src/dunia.js` |
| Fizik, kawalan | `src/terbang.js` (langkah tetap 1/120 s), `src/kawalan.js` |
| Rakaman | `src/rakam.js`, `src/main.js` (`janaVideo`): keadaan drone direkod 120 kali sesaat, kemudian setiap bingkai dilukis semula pada resolusi penuh. Jadi video sentiasa tepat 60 / 120 fps walaupun peranti perlahan |
| Bunyi enjin | `src/enjin.js` (12 profil disintesis setiap sampel: silinder, gear, turbo, kipas, jet), `src/bunyi.js` |
| Warna | `src/bahan.js` (`WARNA`), `src/warna.js`: badan, bingkai dan lampu disimpan ikut drone |
| Skrin melintang dan penuh | `layar.js` (dimuat dalam `<head>`), papan kawalan titik tiga `#papan` dalam `index.html` dan `gaya.css` |
| Simpan video di latar belakang | `src/latar.js` (barisan dan pengawal kelajuan), `jana.js` (aplikasi kedua tanpa skrin dalam Web Worker dan OffscreenCanvas): permainan terus berjalan semasa video dijana; penjana berehat lebih lama bila permainan menjadi berat. Peranti yang tidak mampu dua serentak (mod jimat, RAM bawah 4 GB, tiada OffscreenCanvas) menjana selepas drone mendarat. Telefon yang pernah tertutup semasa menyimpan guna cara itu seterusnya (`latarX`) |
| Latar halaman masuk | `src/tayang.js`: tayangan bergerak setiap drone, 6.5 saat setiap satu, dilukis terus oleh enjin pada ketajaman dan kelajuan skrin (4K dan sehingga 120 fps di PC). Drone baharu masuk sendiri; letak slaidnya dalam `SLAID` |
| Galeri | `src/simpan.js` (IndexedDB + OPFS dalam peranti), `src/galeri.js` |
| API awan | `src/awan.js`, `firestore.rules`: dokumen `drone/{sha256(API key)}`, arahan, telemetri, warna, media. Setiap drone ada key sendiri (`src/halapi.js`) |
| Alamat setiap drone | `alat/laman.mjs` menjana `/<model>/`, `/<model>/sdk.js`, `/<model>/info.json` semasa `terbit.sh` (tidak disimpan dalam git) |
| SDK bandar | `sdk.js` (`src/sdk.js`, `sdk-inti.js`, `sdk-hud.js`), kawalan jauh `klien.js`, contoh `contoh/` |

## Armada

| Drone | Jenis | Saiz |
|---|---|---|
| HELANG X | pro, empat kipas, kamera tiga lensa | 637 mm antara motor |
| PIPIT | saku, empat kipas | 251 mm |
| LAYANG | FPV, kipas dalam saluran | 163 mm |
| RAJAWALI | sinema, enam kipas | 1,140 mm |
| ENGGANG | kargo, lapan kipas berkembar | 1,230 mm |
| CAMAR | sayap tetap, naik menegak (kipas angkat berhenti bila laju) | sayap 2,426 mm |
| KELIP | kelip-kelip mikro, paling kecil | 92 mm |
| TEBUAN | jentera lumba | 404 mm |
| PURNAMA | bola dalam sangkar | 530 mm |
| CAKERA | piring terbang UFO | 1,870 mm |
| KILAT | jet dengan pembakar lanjut, paling laju (612 km/j) | sayap 1,330 mm |
| GARUDA | gergasi, paling besar | 8,380 mm |

Pilih melalui butang nama drone di atas kanan. Drone dimuat bila dipilih sahaja dan yang lama dibuang daripada memori.

**Laju:** mod Sinema, Biasa, Sukan, dan Turbo bagi drone yang mempunyai `turbo` dalam `src/model.js`; laju maksimum dikira oleh `lajuMaks`.

**Bunyi (arahan user: tiada dua drone sama):** setiap drone ada profil sendiri dalam `src/enjin.js`; drone baharu mesti ada profil baharu.

**URL dan API key (arahan user: satu drone satu URL dan satu key):** URL `https://drone-helang-x.web.app/<model>`. Key dijana dalam aplikasi, kekal dalam peranti (`kunci` untuk HELANG X, `kunci_<model>` untuk yang lain; jangan tukar nama itu supaya sambungan sedia ada tidak putus). User mengisi sendiri dalam bandarnya.

SDK: `pasangDrone({ url, kunci, pos, ... })` untuk satu drone, `pasangArmada({ ..., drone: [{ url, kunci, pos }] })` untuk beberapa drone serentak (tekstur, kokpit dan butang dikongsi). Uji di `contoh/?enam=kelip,tebuan,purnama,cakera,kilat,garuda`.

**Rumah (arahan user: setiap drone ada rumah sendiri):** diukir `alat/rumah.py` (HELANG X: `alat/dok.py`), tinggi, lebar dan sudut pintu dalam `dok` di `src/model.js`. KELIP bunga berkubah kaca, TEBUAN sarang lebah, PURNAMA bulan yang terbelah, CAKERA pangkalan kubah bertingkap, KILAT hangar jet, GARUDA hangar gergasi, PIPIT sarang atas tiang, LAYANG kapsul kubah kaca, RAJAWALI stesen lapan segi berlaci bateri, ENGGANG depoh kargo, CAMAR hangar (pintu depan dan belakang). Pintu tutup sendiri selepas drone pulang dan terbuka sebelum berlepas. `python3 alat/semak_rumah.py` memastikan badan dan kipas muat dengan pintu tertutup. Drone baharu mesti ada rumah baharu.

Tambah drone: ukir `alat/armada/<nama>.py`, `python3 alat/armada_bina.py <nama>`, `alat/eksport.sh <nama>`, ukir rumah, tambah entri dalam `src/model.js`, profil bunyi dalam `src/enjin.js` dan gambar `aset/armada/<nama>.webp`.

## Aplikasi

- PC, Mac, iPad, iPhone: PWA (`manifest.webmanifest`, `sw.js`), dipasang dari tab Pasang (`#pasang`, `src/pasang.js`). Boleh dibuka tanpa internet selepas bukaan pertama.
- Android: `android/`, memuat laman langsung. `UtamaActivity` membuka laman dalam enjin pelayar telefon (Trusted Web Activity, skrin penuh; perlu `.well-known/assetlinks.json` dengan cap jari kunci tandatangan), kerana di situ grafik berjalan dalam proses berasingan dan memori grafik yang penuh tidak menutup aplikasi. `WebActivity` (WebView) ialah sandaran untuk telefon tanpa pelayar yang menyokong, dan kekal digunakan pada pemasangan lama yang sihat supaya galeri dan key di dalamnya tidak berpindah. `Jaga.java` mengesan aplikasi yang pernah tertutup sendiri (rekod Android 11 ke atas dan tanda sendiri) lalu menukar kepada enjin pelayar atau `?jimat=N`. Dibina dengan `android/bina.sh` ke `apk/HelangX.apk` dan disalin ke GitHub Pages oleh workflow: https://mediapekaya.github.io/IbnuYazidProject/helang-x/HelangX.apk. Firebase pelan percuma tidak menerima fail APK. Jangan tukar `applicationId` atau kunci tandatangan, dan jangan commit kunci; pemilik menyimpannya.
- Penjaga peranti (`jaga.js`, dimuat sebelum aplikasi; `src/jimat.js`): `JAGA.aras` 0 penuh, 1 jimat, 2 paling jimat. Naik sendiri bila aplikasi tertutup semasa di skrin, konteks WebGL hilang, RAM 2 GB ke bawah, atau di dalam WebView. Anggaran memori GPU di bandar pada saiz telefon: 457, 271 dan 218 MB. Cuba sendiri dengan `?jimat=1` atau `?jimat=2`. Tekstur besar baharu mesti dimuat melalui pemuat three.js atau `saizImej` supaya turut dikecilkan. Pakej disasarkan kepada Chrome 80 dan Safari 14 (`alat/bungkus.mjs`).
- Semua versi kemas kini sendiri tanpa butang: `terbit.sh` mengecop versi yang sama dalam `version.json` dan `index.html`, dan nama cache `sw.js` ikut isi `aset/`. Aplikasi menyemak setiap 45 saat, bila dibuka semula dan bila internet kembali; tidak mengganggu semasa terbang, merakam atau menonton. APK hanya perlu dibina semula bila kod dalam `android/` berubah.
- Ikon: `blender.py render ikon.png ikon 1024 40`, kemudian `alat/ikon.py`.

## Lancar di telefon, tablet dan PC

- Semua peranti sentuh guna versi ringan (`ringan` dalam `src/main.js`): model `aset/*-ringan.glb`, bayang ringkas `drone-bayang.glb`, shader bumi dan pokok yang lebih murah. Uji di PC dengan `?ringan`.
- Pokok, batu dan bumi ada tahap perincian ikut jarak dan yang di luar pandangan tidak dilukis (`tapis` dalam `src/dunia.js`). Semakan mudah: `HLX.r.info.render.triangles` sekitar 0.1 hingga 0.5 juta segi tiga setiap bingkai di telefon.
- **4K terus (arahan user):** PC melukis 3840 × 2160 sejak dibuka dan rakaman bermula pada 4K 60; telefon dan tablet guna ketajaman penuh skrin sendiri. User tidak perlu menukar apa-apa. Peranti lemah diturunkan sendiri oleh pelaras, kemudian dinaikkan semula.
- **Sentiasa melintang dan skrin penuh (arahan user):** `layar.js` mengunci orientasi, atau memutar paparan 90 darjah jika pelayar tidak membenarkan (iPhone). Skrin terbang hanya ada dua kayu kawalan, bacaan kecil dan butang titik tiga; semua butang lain dalam papan kawalan. Koordinat sentuhan mesti melalui `LYR.titik` dan `LYR.kotak`, saiz melalui `LYR.w` dan `LYR.h`. Safari iPhone tidak menyokong skrin penuh sebenar melainkan aplikasi dipasang ke Skrin Utama.
- Kanvas kekal setajam skrin; hanya dunia 3D dilukis pada saiz dalaman lebih kecil dan dibesarkan semula dengan penajam (`src/pos.js`). Pelaras `ukur` dalam `src/main.js` memilih saiz itu mengikut kelajuan peranti (60 fps, atau 30 fps mantap jika peranti lemah).
- Rakaman dan gambar tidak terjejas: sentiasa dilukis pada resolusi penuh.
- Bila aset berubah: jana dengan `alat/eksport.sh`, `N` (`sw.js`) dicop sendiri oleh `terbit.sh`.

Bina `npm run bina`, terbitkan `./terbit.sh` (memerlukan `FIREBASE_TOKEN`). `alat/_binaan` tidak disimpan: jana semula dengan `python3 alat/bina.py`, `alat/armada_bina.py` dan `alat/rumah.py`.

Had pelan percuma: gambar dan video sehingga 90 MB dihantar ke awan, 400 MB untuk HELANG X dan 50 MB untuk setiap drone lain (jumlah di bawah 1 GB percuma Firestore), yang lama dibuang dahulu. Video lebih besar kekal dalam peranti; dari bandar ia dipindah melalui butang Galeri. API key tidak pernah dihantar atau disimpan dalam repo.

Bahan CC0 daripada Poly Haven (langit, tekstur, pokok, batu). Fon Michroma dan Saira (OFL).

## Kokpit setiap drone
Setiap drone ada kabin sendiri yang tertutup 360 darjah: `alat/kabin.py` (alat: kerusi, papan pemuka, skrin, tuil, pencahayaan dipanggang pada warna bucu) dan `alat/kabin_armada.py` (14 reka bentuk). Bina semula dengan `alat/kabin.sh [model ...]` ke `aset/kabin/`. `src/kabin.js` memuatkannya; kedalaman kabin ditulis dahulu supaya bahagian bandar yang terlindung tidak dilukis. Bahan kabin dipanaskan (`panasKokpit`) semasa drone dimuatkan, dan paparan skrin berhenti sebentar semasa kepala ditoleh, supaya tiada sangkut. Lampu suluh drone mesti kekal dalam adegan (`Drone.sorok`): jika bilangan lampu berubah, semua bahan disusun semula dan paparan tersangkut. SDK bandar masih guna `aset/kokpit.glb`.

## Pulau, tanah besar dan trafik
- `src/pangkalan.js` menyusun semua tapak drone di pulau (`PETAK`), meratakan tanah dan laluan; `src/pelantar.js` membina kawasan diraja. NUSANTARA memakai kubah dua kelopak (bentuk pusingan) yang masuk ke bawah tanah bila dibuka; `rk`, `hw`, `n`, `zc` dalam `src/model.js` mesti lebih besar daripada hujung sayap.
- `src/daratan.js` mengira tanah besar daripada fungsi tentu (tiada fail besar): pantai, teluk, sungai, gunung, ladang, jalan luar bandar, jambatan dan kampung. Rumah kampung ada dalam senarai bangunan bandar (`kp`), jadi boleh rosak, dipadamkan dan dibina semula.
- Grid bandar 24 × 24 (`PB`), blok jenis 0 = tiada bandar. `OI` = lajur mula pusat bandar.
- `src/hidup.js`: `trafik` (lorong kiri, lampu isyarat, simpang dikosongkan, beri laluan kepada siren), `pandu` (kenderaan kecemasan). Kereta baharu muncul hanya jauh dari drone.

## Radar polis dan drone polis
- `src/radar.js`: peta bulat di skrin (berpusing ikut haluan drone; tekan untuk jauhkan). Bulatan = jarak pengesanan sebenar yang dikira `radarPolis(K)` dalam `src/hidup.js`: helikopter, drone polis dan kereta polis; drone kecil hanya dikesan dari dekat, dan bangunan menghalang pandangan.
- Selepas serangan: kereta polis, helikopter, kemudian drone polis (`dronPolis`, dilukis `src/dronepolis.js` daripada badan RAJAWALI). Bilangannya ikut bintang. Semuanya boleh dikunci dan ditembak jatuh, tetapi bintang bertambah.
- Lolos: keluar dari semua bulatan. Di utara garisan `SEMPADAN` (pulau peribadi) polis tiada kuasa dan pencarian tamat jauh lebih cepat, paling cepat jika drone mendarat.

## Kenderaan kecemasan dan pancutan air
`alat/bandar/kecemasan.py` mengukir kereta polis, ambulans, jentera bomba, lori kontraktor, helikopter dan muncung bumbung (SDF); `alat/bandar/padatpejal.mjs` memadatkannya ke `aset/bandar/pejal.bin`. Pancutan air dan hos: `src/pancut.js` (data dalam `K`, supaya video dijana semula tepat). Pakaian seragam bomba, paramedik dan polis: `seragam` dalam `src/makhluk.js`.

## Kawalan
`src/kawalan.js` membaca papan kekunci, tetikus, sentuhan dan gamepad; `src/letak.js` menguruskan kayu yang muncul di mana jari menyentuh, susunan dan saiz butang sendiri (disimpan mengikut jenis peranti sebagai pecahan skrin) dan penukaran kekunci. Mod Mudah (asal): satu kayu, kiri kanan membelok sambil bergerak. Mod Pro: dua kayu. Tekan lama atau klik kanan pada satu tempat: drone terbang ke situ (`tuju` dalam `src/hudkota.js`).
Ketajaman: telefon dan tablet tidak turun melebihi `LANTAI` dalam `src/main.js` selagi kesan belum dikurangkan; peranti lemah dikunci pada 30 fps, bukan dikaburkan.

## Jambatan diraja
`src/jambatan.js`: jambatan kabel sepanjang 1.1 km yang lurus dari pintu gerbang pulau ke jalan utama bandar (gerbang kedua di hujung bandar). Geladak marmar, jalur emas bergerak, dua pasang menara marmar bersayap emas dan lampu hias yang menyala waktu malam. Cahaya lampu dikira dalam shader geladak, jadi tiada `PointLight` baharu. `arasJambatan(x, z)` memberi aras geladak: drone boleh mendarat di atasnya, terbang di bawahnya (`langgarJambatan`) dan pengguna boleh berjalan kaki sampai ke bandar. Kedudukan dalam `JB1`; jika menara diubah, semak `halangJambatan` dan `KOTAK_BINA` dalam `src/main.js` (satah dekat kamera).

## Masa dunia dan cuaca

- `src/langit.js`: langit mengikut jam sebenar peranti. Matahari terbit di timur dan terbenam di barat (`arahMatahari`), malam ada bintang dan bulan. Empat gambar langit HDRI (Poly Haven, CC0) dan satu langit mendung (`alat/mendung.py`) dicampur menjadi satu tekstur `tLangit`, cahaya persekitaran dan warna matahari dikira daripada tekstur itu. `JAM` dan `HARI` ialah pilihan dalam Tetapan (Masa, Cuaca); asalnya "Ikut masa dunia" dan "Ikut dunia".
- Cuaca automatik (`cuacaDunia`) bertukar setiap 25 minit dan sama di semua peranti: cerah, mendung, hujan, ribut petir.
- `src/hujan.js`: titisan hujan, kilat bercabang, guruh lewat mengikut jarak dan bunyi hujan. Semuanya fungsi masa dunia permainan supaya video dijana semula tepat; langit dibekukan semasa merakam.
- Permukaan basah, lopak dan riak: `basah`/`hujan` dalam `kabutkan` (`src/dunia.js`). Lampu jalan malam dikira terus dalam shader (`LAMPU_JALAN`), jangan tambah `PointLight`.
- Ujian: `?uji&jam=malam&hari=ribut`.

## Bangunan dan tumbuhan
Muka bangunan (`src/bandar.js`, pelorek `BILIK` dan `MUKA`): bilik di sebalik kaca dikira dengan menjejak sinar ke dinding, siling dan perabot; papan kedai daripada kanvas `tNama`. Birai dan bumbung kaki lima (`rias`) sentiasa ada; balkoni, ambang dan penyaman udara (`kiniDekat`, `butir`) hanya dibina di sekitar kamera. Sel yang pecah dilukis oleh `src/rangka.js` (papak bergerigi, tetulang, tiang, dinding dalam) dan dinding bergerigi `GERIGI`. Semuanya fungsi tentu daripada benih, jadi video tetap boleh diulang tepat. Rumput dan bunga: `src/rumput.js`, sekitar kamera sahaja.

## Laut dan drone air
JERUNG dan PARI (`selam: true` dalam `src/model.js`) boleh terbang dan menyelam; fizik air dalam `src/terbang.js`. Mereka bertapak di dermaga (`src/pangkalan.js`) dan tidak dimasukkan ke `armada.json` (ditapis dalam `alat/senarai.mjs`). Dasar laut, karang dan haiwan: `src/laut.js`, `src/karang.js`, `src/hidupanlaut.js`; bentuk haiwan `alat/bandar/haiwan.py` (muka segi tiga mesti menghala ke luar, isi padu positif) kemudian `alat/bandar/padat.mjs`. Peluru di dalam air menjadi torpedo.

## Grafik
`suaikan()` dalam `src/main.js`: Auto (PC 4K; telefon dan tablet bermula 1080 garis, paling rendah 810) atau pilihan tetap 720, 1080, 2K, 4K (`GRAFIK`, `setGrafik`). Pilihan tetap tidak dikurangkan oleh pelaras `ukur`, hanya kesan dan kadar bingkai. Grafik melebihi 1080 yang menyebabkan aplikasi terhenti diturunkan sendiri ke 1080 pada bukaan seterusnya (`grafikUji`).

## Lampu malam, banyak jari dan zum

- `src/suluh.js`: semua lampu kawasan tapak dilukis sekali ke dalam satu peta cahaya 1280 × 800 (dilihat dari atas) dan setiap bahan membacanya sekali sahaja, jadi bilangan lampu tidak memberatkan telefon. `titik` = tiang lampu, `limpah` = lampu limpah; kedua-duanya dipanggil dalam `src/pangkalan.js`.
- `src/sentuhbanyak.js`: pelayar telefon tidak menghasilkan `click` untuk jari kedua, jadi klik dijana sendiri. Kedudukan butang baharu mesti ditambah dalam `BOLEH` (`src/letak.js`).
- Zum keluar daripada drone mengekalkan kamera pada tapak drone itu (`lepasDrone`); zum masuk semula kembali ke drone (`balikDrone`). Dalam pandangan pulau, zum masuk menuju ke arah jari atau tetikus (`zumKe`).

## Akaun
Firebase Authentication (percuma): Google dan emel/kata laluan. `src/akaun.js` (skrin masuk, profil, pengasingan data setiap akaun: `AWALAN` untuk localStorage, `SIMPANAN` untuk IndexedDB), `src/akaunawan.js` (Firebase Auth, dimuat berasingan). Pendaftaran hanya melalui Google; kata laluan dicipta dan disahkan sebelum masuk. Skrin masuk tidak keluar dalam bingkai (bandar pengguna), tetingkap `?terima` dan `?uji` (guna `?uji&masuk` untuk mengujinya). `/__/` tidak boleh dipintas oleh `sw.js`. APK: `HelangApk.google()` membuka akaun Google telefon; SHA-1 kunci tandatangan berdaftar dalam aplikasi Android projek Firebase.

## Orang bandar (muka)
Orang awam utama ialah lapan model terperinci `alat/manusia/` (halaman `/manusia/`, tukar warna baju dan seluar mengikut `W1`/`W2K` dalam `src/hidup.js`); pasukan kecemasan dan enam jenis lain daripada data MakeHuman di bawah.

16 jenis orang asal direka sendiri daripada data MakeHuman (CC0), bukan muka orang sebenar. Bentuk muka, warna kulit, kening, misai dan janggut setiap orang ada dalam `MUKA` di `alat/bandar/orang.py`. Bina semula: `MH=<assets MakeHuman> python3 orang.py <keluar>`, kemudian `padat.mjs … 6600,1700,240`. Atlas alfa menyimpan jenis kain: simpan WebP dengan `exact=True`, dan kecilkan setiap saluran berasingan (mengecilkan RGBA terus menghitamkan kulit). Jenis baharu ditambah di hujung `JENIS` dan `AWAM` (`src/hidup.js`).

## Halaman depan serta-merta

Drone mesti nampak sebaik aplikasi dibuka: tiada skrin memuat dan tiada latar kosong.

- `depan.js` (skrip biasa, sebelum `app.js`) menayangkan semua drone daripada gambar berlapis dalam `aset/depan/` (latar + drone lutsinar, 2560 × 1440). Gerakannya hanya `transform`, dijalankan oleh kad grafik, jadi kekal bergerak semasa enjin 3D dimuat. Butang TERBANG ada sejak saat pertama; jika ditekan sebelum enjin sedia, kemajuan ditunjukkan pada butang itu dan aplikasi masuk sendiri.
- Bila enjin sedia dan peranti cukup laju (45 bingkai sesaat ke atas), tayangan 3D langsung (`src/tayang.js`) mengambil alih pada pertukaran slaid. Jika tidak, tayangan bergambar diteruskan.
- **Drone baharu atau rupa drone berubah:** `node alat/depan.cjs <drone> <folder>` kemudian `python3 alat/depan.py <folder>` (folder mesti ada tangkapan semua drone, kerana `alat/depan.json` ditulis semula). `alat/laman.mjs` memberi amaran jika ada drone tanpa gambar.
- `sw.js` membuka aplikasi terus daripada simpanan peranti. `cap.js` (dijana `alat/cap.mjs` semasa `terbit.sh`) menyenaraikan cap isi setiap fail, jadi kemas kini hanya memuat turun fail yang berubah. Jangan ubah fail selepas `cap.mjs` dijalankan: cap yang tidak sepadan membuatkan pemasangan versi baharu ditolak.
