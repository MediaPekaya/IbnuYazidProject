# GENIUS DIGITAL HQ

Pejabat maya 3D bergaya anime untuk agent AI. Agent berjalan, bekerja, makan, minum, tidur dan bersembang dengan belon manga. Bila disambung ke OpenBot, ahli channel baru masuk pejabat sendiri dan mesej channel keluar sebagai belon hijau.

Live: https://genius-digital-hq.web.app

- Terbit: `./terbit.sh` (bina, cop versi, deploy ke Firebase Hosting projek `genius-digital-hq`, pelan percuma Spark). Link lama GitHub Pages hanya ubah hala ke sini.
- Uji: buka `?uji=1` melalui pelayan tempatan, objek `window.HQ` tersedia.
- Auto kemas kini: `terbit.sh` tulis `version.json`, aplikasi semak dan muat semula sendiri.
- Imej: 4K, 2K atau 1080p. Auto uji kad grafik dan pilih yang paling tajam yang masih muat 60 fps.
- Bilik: butang Bilik bawa kamera ke semua ruang (`BILIK` dalam `src/main.js`). Dinding antara kamera dan watak lut sendiri (`tembus` dalam `src/pejabat.js`).
- Watak: `PILIHAN` dalam `src/main.js`, pengguna tukar pada kad agent. Enam watak muslimah dibina oleh `alat/muslimah.py` (Blender; `muslimah-salwani` khas untuk isteri bos) dan ada mesh `Rambut`, `Tudung`, `Telekung`. Lima watak lelaki (serban, kafiyeh, jubah, ridak, langit) dibina oleh `alat/muslimin.py`, penutup kepala dalam mesh `Kopiah`, pelitup muka dalam `Pelitup` (dibuka masa makan minum). Adam dan Hakim guna model asas + `binaKopiah`.
- Baju kerja: `python3 alat/kot.py masuk.vrm badan.vrm keluar.vrm gaya` (fail dibuka dengan `node alat/padat.mjs --buka`, dimampat semula dengan `node alat/padat.mjs`) menambah kot, kemeja, tali leher dan slacks pada watak anime. Nod `BajuRehat` dan `BajuKerja` ditukar oleh `Watak.pakaiBaju` / `tukarBaju`: kot waktu kerja, baju labuh waktu rehat, malam dan solat.
- Muslim = watak bertudung atau berkopiah (`Agent.muslim`). Hanya mereka solat, dan hanya bila masuk waktu (dalam 20 minit pertama, `TEMPOH` dalam `src/main.js`): `aturSolat` memanggil semua serentak (`a.seru`), yang tidur bangun, yang sibuk habiskan dulu (`Agent.desak`), kemudian satu jemaah. Waktu datang daripada Smart Solat TV pengguna sahaja. Gerak solat dalam `src/solat.js`.
- Ruang solat sedalam bilik tidur. Menghadap kiblat: lelaki kanan, wanita kiri. Saf depan penuh lelaki, ruang wanita bermula saf kedua (`SAF` dalam `src/solat.js`). Pengadang mesti sekurang-kurangnya 1.3 m di depan saf supaya kepala tidak terlanggar masa sujud.
- Jadual bos sekeluarga (`jadualTidur` dalam `src/keluarga.js`): tidur 10 malam hingga 5 pagi, qailullah 12 tengah hari hingga masuk Zohor (1 petang kalau waktu solat belum disambung). Suami isteri tidur dan jaga bersama.
- Lampu bilik air bos menyala bila ada yang masuk mandi sahaja (`majuRumahBos`).
- Sebelum tidur, tudung atau kopiah disimpan dalam almari dan dipakai semula selepas bangun.
- Nama dan jawatan: Tetapan > Nama & jawatan (`setNama`, `jawatan`), keluar pada meja, kad dan papan. Kenderaan setiap orang dipilih di situ juga.
- Laporan pejabat: bila disambung, `src/laporan.js` hantar kedudukan semua agent ke program PC, disimpan sebagai `%LOCALAPPDATA%\GeniusHQ\pejabat.md` dan `pejabat.jpg`. Agent OpenBot baca fail itu untuk tahu dia di mana. Hanya dikemas kini semasa pejabat dibuka.
- Kenderaan: `src/bengkel.js` (rupa, tanpa logo jenama) dan `src/kenderaan.js` (pandu). Rumah bos, kolam dan tempat letak kereta: `src/rumahbos.js`.
- Smart Solat TV: kosong sehingga pengguna isi URL dan API key. Waktu solat dan audio azan datang daripada sistem itu sahaja; jangan ambil azan dari tempat lain.
- Masjid gaya Taj Mahal: `src/masjid.js` (bangunan, menara, eskalator), `src/dalammasjid.js` (ruang dalam), `src/tamanmasjid.js` (taman, gerbang, koridor berbumbung, parkir), `src/gapura.js` (gerbang besar, dikongsi dengan istana).
- Suara: `src/suara.js` guna suara pelayar (percuma). Suara lelaki atau perempuan bagi setiap agent dipilih pada kad watak (`hq_jantina`).
- Tiada mesej rekaan: belon dan papan kerja hanya papar mesej sebenar OpenBot.
- Mesej sebenar: OpenBot tiada CORS, jadi program kecil di PC pengguna, `pc/hq.ps1` (localhost:47821, baca sahaja, laman ini sahaja), yang membacanya. `pc/pasang.ps1` pasang dan hidupkan bersama Windows, `pc/buang.ps1` buang. Uji dengan `-Port`, `-Hulu`, `-Awan` dan `-Rumah`. Fail .ps1 mesti ASCII dan jalan pada PowerShell 5.1. Jangan commit kunci.

## Semua peranti sama (tanpa log masuk)
- `src/segerak.js` + `src/awan.js` (Firestore `office/tetapan`, bundel berasingan `awan.js`): nama, jawatan, watak, suara, kenderaan, bos, masa, URL/key Smart Solat TV serta masa. Yang terbaru menang.
- Buka link sahaja, terus sama. Tiada log masuk dan tiada butang kebenaran (keputusan pengguna, 27 Dis 2026). Maknanya sesiapa yang ada alamat boleh tengok dan ubah data itu.
- **Mesej OpenBot** dibaca oleh program di PC yang ada OpenBot (`pc/hq.ps1`) dan dihantar ke Firestore `office/saluran`; semua peranti, PC sekali, ambil dari situ. Office tak perlu terbuka di PC. Cara ini percuma: projek kekal pelan Spark, tanpa Cloud Functions (pengguna tak mahu letak kad).
- Kunci OpenBot disimpan oleh program itu sahaja (`sambungan.dat`, disulitkan Windows untuk pengguna itu) dan dalam pelayar PC. Tidak pernah masuk Firestore.
- Program PC kemas kini sendiri: semak `pc/hq.ps1` di laman ini setiap 30 minit. **Naikkan `$Versi` setiap kali fail itu diubah**, jika tidak ia tidak diambil.
- **Jangan padam atau tukar nama** `hq_kunci`, `hq_solatApi`, `hq_pejabat` dalam mana-mana kemas kini.

## Kelip pada tablet
Punca: cip grafik tablet kurang tepat membezakan jarak. `aturNear()` dalam `main.js` menjauhkan had dekat kamera ikut zoom, dengan anggapan tiada apa lebih tinggi dari 9 m di perkarangan. Lapisan lantai mesti beza ketinggian, atau guna `polygonOffset`.

## Sayap depan
`src/sayap.js` (z 8 hingga 17.6): laluan galeri, studio media, bilik mesyuarat, lobi berakuarium dengan pintu depan, perpustakaan, gim, serta wakaf dan kolam ikan di laman kanan.
- Skrin bilik mesyuarat guna tekstur papan kerja yang sama (`papanT`), jadi isinya sentiasa mesej sebenar. Mesyuarat bos berlangsung duduk di sini (`mesyuarat` dalam `src/keluarga.js`).
- Aktiviti dalam `src/hidup.js`: `pustaka`, `senaman` (treadmill, dumbbell, regangan), `studio` (rakam video, podcast, sunting), `akuarium`, `wakaf`, `taman`. Lampu ON AIR menyala semasa rakaman sahaja (`pj.rakam`).
- Tempat duduk baharu yang berkerusi mesti masuk `pj.berkerusi`, supaya kerusi disusun balik dan laluan mengelaknya.
- Kawasan boleh dipijak ditetapkan `dalamLantai` dan `diLaman`; ruang baharu di luar kawasan itu tidak akan dilawati.

## Perkarangan istana
`src/istana.js`: pagar besi berhujung emas, gerbang utama (terbuka bila kenderaan lalu), gerbang hadapan, taman, air pancut, arked parkir, lampu malam.

## Lesen bahan

- Watak: model contoh VRoid, CC0 (melalui github.com/madjin/vrm-samples).
- Gerakan: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu (dana NSF EIA-0196217).
- three.js dan @pixiv/three-vrm: MIT. Fon Bangers dan Comic Neue: SIL OFL.

## Bos dan isteri
- Lalai: bos `Izzul` (`lelaki-serban`) dan isteri `Salwani` (`muslimah-salwani`: khimar navy labuh sampai peha dan runcing di depan, niqab hitam dua lapis sampai bawah dada, abaya biru belah tengah, tiada mahkota). Tukar di Tetapan > Bos & keluarga.
- Agent OpenBot yang senama dengan bos atau isteri memakai watak rumah itu (`perananRumah` dalam `src/main.js`), jadi mesejnya keluar dari mulut watak tersebut dan tiada watak berganda.
- `src/keluarga.js`: `roundStaf` (tanya setiap staf), `mesyuarat` (kumpul depan papan kerja), `ikutSuami` dan `bawaMinum` (Salwani teman suami). Jawapan staf datang dari `W.laporKerja`: mesej channel terakhir dia atau aktiviti sebenar dalam pejabat, tiada rekaan.
- `src/langsir.js`: semua langsir tutup sendiri waktu malam (`pj.malam`) dan buka semula waktu pagi.
- Asrama staf: `src/pelanasrama.js` (ukuran), `src/asrama.js` (bangunan, 17 bilik setiap satu, perabot disalin dengan InstancedMesh, laman dan gerbang), `src/waktukerja.js` (waktu pejabat Isnin hingga Jumaat 8 pagi hingga 5 petang, `beriBilik`, `panggilKerja`, `hidupAsrama`). `a.bilik.w` ialah dunia bilik sendiri: perabot dalam `pj` bilik itu milik penghuninya sahaja.
- Bangsal rehat istana: `src/bangsal.js`, dunia `bangsal`, tingkah laku `bangsalRehat` dalam `src/keluarga.js`.
- Pagar utama, jalan awam, rumah jiran dan trafik: `src/pagarutama.js`, `src/rumahjiran.js`, `src/kumpulankereta.js` dan `src/kend.js`.
- Orang awam: `src/pelawat.js` (lapan pelawat berpasangan, empat pada peranti ringan; bukan ahli `W.agents`). Gerbang utama buka 7 pagi hingga 6 petang; pelawat masuk dari 8 pagi, mula balik 5.25 petang dan semua sudah keluar sebelum 6. Tempat melawat dalam `TEMPAT`; tempahan di ruang tetamu dilayan staf pejabat utama yang sedang lapang (`layanTetamu`), gerak sahaja tanpa mesej rekaan.

## Prestasi telefon, tablet dan iPad

- `src/satugeo.js` menggantikan `mergeGeometries` three.js: hasil padat (arah muka 8 bit, warna 16 bit) dan serpihan asal terus dilepaskan. Bentuk yang sudah digabung tidak boleh dipakai lagi.
- `aset/kerja.js` (pekerja latar) dan `satukan` dalam `src/jimat.js` menggabungkan benda diam dan membina bentuk ringan ikut jarak (`tahap`). Benda yang bergerak dikeluarkan sendiri; tanda `userData.gerak`, `userData.orang` atau `userData.tunggal` jika tidak patut digabung, `userData.satu` jika bergambar dan boleh digabung.
- `src/kanvas.js`: lukis gambar melalui `kanvasT`/`kanvasC` supaya saiznya dikecilkan di peranti sentuh. Salinan dalam memori utama dilepaskan oleh `lepasGambar` selepas semuanya siap dimuat.
- Kerja latar selepas skrin terbuka (`window.penuh` dalam `src/main.js`) mesti habis tanpa amaran. Uji aplikasi tanpa `?uji=1` juga, kerana kerja itu tidak berjalan dalam mod ujian.
- Jika telefon kehabisan memori grafik, aplikasi membuka semula dirinya (paling banyak tiga kali dalam lima minit).

## Penghuni bandar
`src/penghuni.js` (jadual harian: keluar rumah, kedai, taman, pantai, pulang) dan `src/ramai.js` (lukisan orang ramai). Mereka guna watak orang awam, bukan agent OpenBot: jangan masukkan ke `W.agents`. Di pantai semua berpakaian sopan.

## Iron dome
Kedudukan pelancar, meriam dan radar dalam `src/pelankubah.js`; tingkah laku dalam `src/kubahbesi.js`; asap dan letupan dalam `src/asapapi.js`. Meriam daripada `aset/kubah/meriam.glb` (kredit `LESEN.txt`, dibina `alat/kubah.mjs`). Jangan letak senjata di masjid.

Serangan boleh datang daripada sistem lain melalui `window.GeniusHQ`:

- `serang({ bil, arah, jenis, sasaran, lewat })`: `arah` `utara`/`selatan`/`timur`/`barat`, `jenis` `roket`/`bom`/`peluru`/`berpandu`/`dron`
- `jejak({ pos, musnah(pos) })`: daftarkan objek sendiri (peluru, pesawat) supaya dipintas; `pos` ialah Vector3 yang dikemas kini setiap bingkai
- `keadaan()`: ancaman, pemintas, baki, musnah

Butang cubaan: **Serangan** di skrin utama (bom dari langit, roket dan peluru berpandu bercampur), atau satu jenis sahaja dalam pop-up bangunan > Iron Dome.

## Dron meronda
`src/peronda.js`: dua belas dron di menara besi berlepas, meronda kompleks dan bandar, memeriksa bangunan dan pulang mengecas sendiri. Bila ada serangan semuanya meluru ke pagar arah ancaman dan menembak (`W.kubah.penembak`). Dron diraja istana dan dron air tidak ikut, dan dron meronda tidak masuk istana.

- Laluan luar: `KOMPLEKS` dan `BANDAR`; laluan dalam: `MASUK`. Aras dikira sendiri daripada peta ketinggian (`W.dron.tinggi`).
- Pintu dan ruang dalam: `src/ruangdron.js`. Hanya dron yang muat pintu boleh masuk, ketika bangunan dibuka dan bukan waktu solat. Dron yang dikawal user ikut peraturan pintu yang sama.
- Klik dron yang sedang terbang untuk ikut; butang Kawal mengambil alih dari tempat ia berada, dan bila dilepaskan ia sambung meronda.
- Bilah kipas: `src/kipasdata.js`, dijana `alat/kipas.mjs`. Jalankan semula bila model dron ditambah atau diubah.
