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
4. **Masa bacaan.** `pip install faster-whisper scipy` dalam venv, kemudian `python3 alat/masa.py <folder>/projek.json`. Ia mengesan ayat yang diulang. Baris `<- SEMAK` dan amaran ayat tiada mesti disemak dengan tangan. Banding setiap masa `mula` dengan rehat nafas dalam gelombang bunyi. Betulkan terus dalam `bacaan`. Isti'azah dan Basmalah di awal tidak perlu blok; nama surah kekal di skrin waktu itu.
5. **Ayat panjang.** Lebih daripada kira-kira 12 perkataan Arab: pecahkan kepada beberapa blok ikut tempat waqaf, `ayat` sama, maksud dipecah selari, `tanda` hanya pada blok terakhir (yang lain `""`). Selepas itu jalankan semula `masa.py` dan `python3 alat/ayat.py --semak <folder>/projek.json`. Ia mesti keluar SAMA untuk semua ayat.
6. **Pilih latar** (jadual di bawah).
7. **Uji bingkai dulu:** `node render.mjs <folder>/projek.json --frame 45,110,240,400`. Lihat gambarnya. "frame terpotong" mesti 0, teks mesti jelas, maksud tidak bertindih dengan ayat.
8. **Jana:** `node render.mjs <folder>/projek.json` (1920×1080, 30 fps). Lain-lain: `--saiz 3840x2160`, `--saiz 1080x1920` untuk TikTok menegak, `--dari 5 --hingga 9` untuk sebahagian. Jana di latar belakang; selepas bingkai siap ia masih mengekod seketika. Tunggu baris `siap`.
9. **Semak sebelum hantar:** tonton helaian bingkai (`fps=1,tile`), pastikan setiap ayat muncul ketika dibaca, bunyi sekitar -14 LUFS. Hantar dengan `SendUserFile`.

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

- Warna lain: `"latar":{"tema":"laut","warna":["#gelap","#tengah","#terang"]}`.
- Gambar atau video sendiri: `"latar":{"fail":"latar.mp4","terang":0.6}`. Video diulang sampai habis. Utamakan stok percuma tanpa manusia, haiwan atau muzik. Turunkan `terang` jika teks kurang jelas.
- Jangan gambarkan nabi, malaikat atau rupa Allah. Kurangkan gambar sebenar untuk ayat azab.
- Tema baharu ditambah dalam `latar.js` (`TEMA` dan fungsi GLSL).

## Adab dan ketepatan

- Jangan ubah, ringkas atau potong teks ayat. `disahkan` hanya boleh jadi `true` melalui `ayat.py`.
- Maksud ikut PDF user. Jika PDF tiada maksud untuk satu ayat, `ayat.py` mengisi terjemahan Basmeih dan menandanya sebagai draf; maklumkan kepada user.
- Jangan letak muzik atau kesan bunyi di bawah bacaan. Jangan ubah kelajuan atau nada suara.
- Jangan potong rakaman di tengah ayat.

## Medan `projek.json`

`nama`, `disahkan`, `saiz`, `fps`, `tajuk` (nama surah berbaris Arab), `latar`, `audio`, `potong` [mula, tamat] saat dalam rakaman, `intro` (1.6 saat sebelum bunyi), `akhir` (2 saat selepas ayat terakhir), `blok` [{ayat, arab, tanda, maksud}], `bacaan` [{blok, mula, tamat}] saat dalam rakaman asal. Contoh: `templates/izzul-edit-1/contoh/asy-syuara-87-89.json`.

Fon dalam `fon/` semuanya lesen SIL OFL 1.1 (Amiri Quran, Cinzel, Cinzel Decorative).
