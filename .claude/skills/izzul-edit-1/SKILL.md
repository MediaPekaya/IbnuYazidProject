---
name: izzul-edit-1
description: Gaya edit "Izzul Edit 1" untuk video ayat al-Quran SAHAJA (rakaman bacaan mp3 + ayat + maksud), kamera 3D tanpa potongan, teks Uthmani bercahaya, zarah putih, latar ikut tema ayat. Guna bila user sebut "Izzul Edit 1", atau beri rakaman bacaan Quran bersama ayat/maksud (PDF atau teks) dan minta dijadikan video. Jangan guna untuk video lain (promosi, drone, infografik, ceramah).
---

# Izzul Edit 1

Enjin: `templates/izzul-edit-1/` (percuma, tiada API key). Semua gaya sudah ada dalam enjin. Kerja kau ialah teks yang betul, masa yang tepat dan tema latar yang sesuai.

## Yang tetap dan yang berubah

Arahan user: **latar belakang sahaja berubah ikut tema ayat.** Yang lain kekal sehingga user minta ubah.

| Tetap | Nilai |
|---|---|
| Potongan | Tiada. Satu kamera 3D dari mula sampai habis |
| Pembukaan | Nama surah kabur, kemudian tajam dalam kira-kira 1.4 saat sambil kamera mara |
| Pindah ayat | Kamera menyapu laju ke ayat seterusnya, kabur gerakan 180°, puncak tepat ketika ayat baharu mula dibaca |
| Semasa bacaan | Kamera mara perlahan dan berayun sedikit, tidak pernah berhenti |
| Ayat diulang | Kamera kekal pada ayat yang sama dan berundur perlahan, tidak pindah |
| Penutup | Kamera mara dan gambar menjadi kabur (songsang pembukaan) |
| Teks Arab | Amiri Quran, putih, bayang hitam di kanan bawah, nombor ayat dalam bingkai |
| Maksud | Cinzel Decorative huruf kecil-besar, putih, di bawah ayat |
| Cahaya | Sinar memancar dari tengah skrin mengikut bentuk huruf |
| Zarah | Titik putih halus dalam ruang 3D |
| Warna sinar | Ikut warna latar secara automatik |

Gaya subtitle biru `#38BDF8` dalam `video-subtitle-style` **tidak** dipakai di sini. Ayat dan maksud ialah isi gambar, dan user meminta rupa seperti video rujukan.

## Langkah kerja

1. **Kenal pasti fail.** Baca PDF (`pdftotext -layout`, dan lihat muka surat sebagai gambar) untuk tahu surah, nombor ayat dan maksud. Setiap mp3 biasanya satu video. Jika tidak jelas, tanya sekali sahaja.
2. **Sediakan folder projek di luar repo** (scratchpad). Jangan commit rakaman, PDF atau video siap.
3. **Teks ayat.** Salin maksud daripada PDF user perkataan demi perkataan ke `maksud.json` (`{"26:87":"..."}`), kemudian:
   ```bash
   cd templates/izzul-edit-1
   python3 alat/ayat.py 26:87-89 --maksud maksud.json --tema gradien --audio rakaman.mp3 --keluar <folder>/projek.json
   ```
   Teks Arab diambil daripada Tanzil Uthmani. **Jangan salin Arab daripada PDF dan jangan taip sendiri.** Jika Arab dalam PDF berbeza ayat daripada nombor yang tertulis, beritahu user.
4. **Masa bacaan.** `pip install faster-whisper scipy` dalam venv, kemudian `python3 alat/masa.py <folder>/projek.json`. Ia mengesan ayat yang diulang. Baris `<- SEMAK` dan amaran ayat tiada mesti disemak dengan tangan. Banding setiap masa `mula` dengan rehat nafas dalam gelombang bunyi. Betulkan terus dalam `bacaan`. Jika rakaman bergema, model kecil kerap silap dengar: dengar setiap rangkai kata berasingan, dan cari permulaannya pada spektrogram (`showspectrumpic`). Cara paling tepat untuk rakaman bergema: `python3 alat/jajar.py rakaman.m4a 33:63-69 [--ulang 33:67 33:66@5]` memberi masa setiap perkataan daripada teks yang sudah diketahui. Bahagian yang diulang imam: bandingkan `skor` dengan dan tanpa `--ulang`. Isti'azah dan Basmalah di awal tidak perlu blok; nama surah kekal di skrin waktu itu.
5. **Ayat panjang.** Lebih daripada kira-kira 12 perkataan Arab: pecahkan kepada beberapa blok ikut tempat waqaf, `ayat` sama, maksud dipecah selari, `tanda` hanya pada blok terakhir (yang lain `""`). Selepas itu jalankan semula `masa.py` dan `python3 alat/ayat.py --semak <folder>/projek.json`. Ia mesti keluar SAMA untuk semua ayat.
6. **Pilih latar** (jadual di bawah).
   Setiap ayat boleh ada latar sendiri. Latar bertukar semasa kamera menyapu:
   ```json
   "latar":[{"tema":"bulan-belah","blok":[0,2]},{"fail":"api64.mp4","blok":[3,3],"masuk":"naik","terang":0.8,"gelap":0.5}]
   ```
   `blok` ialah julat indeks blok. `masuk:"naik"` = latar baharu membakar naik dari bawah. `gelap` = gelapkan belakang teks. `teks:[bawah,atas]` (-1 hingga 1) = ruang teks menegak jika ada grafik di atas.
7. **Uji bingkai dulu:** `node render.mjs <folder>/projek.json --frame 45,110,240,400`. Lihat gambarnya. "frame terpotong" mesti 0, teks mesti jelas, maksud tidak bertindih dengan ayat.
8. **Pratonton dahulu.** Hantar pratonton bergerak (`--saiz 720x1280 --crf 20`): satu dua ayat pertama, kemudian pratonton penuh. Jana versi akhir 1080x1920 hanya selepas user setuju.
9. **Jana:** `node render.mjs <folder>/projek.json`. Saiz untuk TikTok: `"saiz":"1080x1920"`. Lain-lain: `--saiz 3840x2160`, `--saiz 1920x1080`, `--dari 5 --hingga 9` untuk sebahagian. Jana di latar belakang (1080×1920 120fps: kira-kira 3 hingga 5 bingkai sesaat, guna `setsid nohup` supaya tidak diputuskan had masa); selepas bingkai siap ia masih mengekod seketika. Tunggu baris `siap`.
   **Serahan: 1080×1920, 60fps.** iPhone menganggap video 120fps sebagai Slo-mo: laju biasa beberapa saat, kemudian perlahan dan tiada suara (user kena masalah ini). Jika user minta 120fps, beritahu hal ini dahulu dan sertakan salinan 60fps (`-vf fps=60`, H.264 High 4.2, `-c:a copy`).
   **120fps (permintaan user):** `--fps 120`. Rakaman latar mesti dijadikan 120fps dahulu supaya ia tidak tersekat: `python3 alat/licin.py b65.mp4 l/b65.mp4 --saat 22`. Jana berperingkat ikut babak (`--dari`, `--hingga`), kemudian sambung dengan `ffmpeg -f concat -c copy` dan satu trek audio penuh.
10. **Semak sebelum hantar:** tonton helaian bingkai (`fps=1,tile`), pastikan setiap ayat muncul ketika dibaca, bunyi sekitar -14 LUFS. Hantar dengan `SendUserFile`.

## Pilih latar ikut tema ayat

Baca maksud ayat, pilih satu tema yang paling dekat dengan isi utamanya, dan terangkan pilihan itu kepada user dalam satu ayat.

| `latar.tema` | Untuk ayat tentang |
|---|---|
| `gradien` | hari kiamat, amaran (merah, sama seperti video rujukan) |
| `langit-malam` | malam, bintang, bulan, penciptaan langit, tahajud |
| `laut` | laut, kapal, sungai, kisah Nabi Musa dan Nabi Yunus |
| `api` | neraka, azab |
| `awan` | langit, angin, rezeki, rahmat |
| `cahaya` | hidayah, al-Quran, doa, ketenangan |
| `gunung` | bumi, gunung, padang pasir, kisah para nabi, sabar |
| `taman` | syurga, kebun, tumbuhan, nikmat |
| `hujan` | hujan, ribut, kesedihan, ujian, taubat |
| `fajar` | subuh, harapan, kesenangan selepas kesusahan, dhuha |
| `bulan-belah` | kiamat sudah dekat (54:1, dirujuk Ibn Kathir pada 33:63). Bulan retak, kemudian terbelah ketika blok terakhir babak dibaca |

**Grafik mesti ada sandaran tafsir (arahan user).** Sebelum memilih grafik, baca tafsir ayat itu: Ibn Kathir (`https://api.quran.com/api/v4/tafsirs/169/by_ayah/33:63`), al-Muyassar dan al-Jalalayn (`https://api.alquran.cloud/v1/ayah/33:63/ar.muyassar`, `ar.jalalayn`). Beritahu user sandarannya dalam satu ayat.

- Api neraka sebenar: `bash alat/api.sh <folder>/api.mp4 12` (rakaman percuma Mixkit). Jangan cermin klip kiri kanan, ia nampak seperti muka.
- Warna lain: `"latar":{"tema":"laut","warna":["#gelap","#tengah","#terang"]}`.
- Gambar atau video sendiri: `"latar":{"fail":"latar.mp4","terang":0.6}`. Video diulang sampai habis. Utamakan stok percuma tanpa manusia, haiwan atau muzik. Turunkan `terang` jika teks kurang jelas.
- Jangan gambarkan nabi, malaikat atau rupa Allah. Kurangkan gambar sebenar untuk ayat azab.
- Kesan di atas rakaman sebenar (`"kesan"` bersama `"fail"`):

| `kesan` | Rupa | Rakaman asas | Pernah dipakai |
|---|---|---|---|
| `lautan` | barisan api bersusun hingga ke ufuk | api, latar hitam (Mixkit 12417) | 33:65 kekal selama-lamanya |
| `pusar` | api berpusing ke tengah | api, latar hitam (12417) | 33:66 muka dibalik-balikkan |
| `kabus` | jalan perlahan-lahan ditelan gelap | jalan lurus menegak (4310) | 33:67 disesatkan dari jalan |
| `suria` | jalan lurus menuju cahaya | jalan lurus menegak (4310) | 33:70 perkataan yang tepat |

- Rakaman lain yang sesuai: 4113 cahaya menembusi awan (33:69), 8624 hutan hijau bercahaya (33:71), 34744 langit berbintang dan gunung (33:72), 9704 awan gelap dan 30976 matahari terbit (33:73). Ambil dari `https://assets.mixkit.co/videos/<id>/<id>-1080.mp4` atau `-720.mp4`. Matahari terbit 30976: putih dan kuning yang digelapkan enjin jadi kelabu, biru atau hijau. Guna `format=gbrp,colorchannelmixer=gg=.74:gb=.23:bb=.84`, kemudian `colorchannelmixer=gg=.77:bb=.42`, dengan `"terang":0.9,"gelap":0.26` (jangan guna `selectivecolor`, matahari jadi kelabu). Sebelum jana penuh, semak bingkai pada saat matahari sudah naik di belakang ayat.
- Tema baharu ditambah dalam `latar.js` (`TEMA` dan fungsi GLSL).

## Adab dan ketepatan

- Jangan ubah, ringkas atau potong teks ayat. `disahkan` hanya boleh jadi `true` melalui `ayat.py`.
- Maksud ikut PDF user. Jika PDF tiada maksud untuk satu ayat, `ayat.py` mengisi terjemahan Basmeih dan menandanya sebagai draf; maklumkan kepada user.
- Jangan letak muzik atau kesan bunyi di bawah bacaan. Jangan ubah kelajuan atau nada suara. Gema masjid yang ringan pada suara imam ialah permintaan user: `"gema":0.35` (0 = tiada, 0.55 = jelas).
- Jangan potong rakaman di tengah ayat.

## Medan `projek.json`

`nama`, `disahkan`, `saiz`, `fps`, `tajuk` (nama surah berbaris Arab), `latar`, `audio`, `potong` [mula, tamat] saat dalam rakaman, `intro` (1.6 saat sebelum bunyi), `akhir` (2 saat selepas ayat terakhir), `gema` (0 hingga 1), `blok` [{ayat, arab, tanda, maksud}], `bacaan` [{blok, mula, tamat}] saat dalam rakaman asal. Contoh: `templates/izzul-edit-1/contoh/asy-syuara-87-89.json`.

Fon dalam `fon/` semuanya lesen SIL OFL 1.1 (Amiri Quran, Cinzel, Cinzel Decorative).
