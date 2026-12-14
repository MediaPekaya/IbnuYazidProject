# Templat Carousel 2 Gambar – Permata Camar

Templat poster carousel **saiz 2x2 (segi empat sama)** dengan ruang gambar ikut saiz TikTok 9:16 (1080×1920) atau 16:9, 2 gambar setiap slaid dengan **bingkai moden kemas** (mat krim + garis emas, bukan Islamik) dan latar krim berornamen Islamik pudar, untuk Kompleks Anak Yatim Permata Camar.
**Reka bentuk dikunci** — lihat skill `.claude/skills/carousel-permata-camar/SKILL.md`.

| Fail | Fungsi |
|---|---|
| `index.html` | Aplikasi "MedSoc Permata Camar": pilih banyak gambar / link Google Drive, 12 susun atur, seret/zum, eksport PNG 3840px (4K), simpan kerja automatik |
| `decode.js` | Terima SEMUA jenis gambar (HEIC, RAW kamera, TIFF, PSD, SVG, JXL… ditukar automatik); video ditolak |
| `drive.js` | Kesan semua gambar dalam folder Google Drive (perlu API key, disimpan dalam pelayar sahaja) |
| `manifest.webmanifest`, `sw.js` | Aplikasi boleh dipasang (PWA) + kemas kini automatik (`version.json` dijana semasa deploy) |
| `engine.js` | Enjin lukisan kanvas (reka bentuk tetap, bingkai moden setiap gambar) |
| `config.js` | Laman web + media sosial (FB, IG, TikTok; YouTube sedia tapi dimatikan) |
| `render.mjs` | Jana PNG terus dari fail gambar (Node + Playwright) |
| `pratonton.mjs` | Jana pratonton: halaman web untuk artifact Claude (`--html`, link boleh tekan + butang Salin) atau PDF (`--out`) |
| `contoh-projek.json` | Contoh projek untuk `render.mjs` |
| `aset/` | Logo aplikasi & ikon (`aset/app/`), logo CAMAR, khat Jawi marun (vektor), fon Poppins & Playfair Display (OFL) |

```bash
node render.mjs --auto a.jpg b.jpg c.jpg d.jpg --out output
```

Kualiti: eksport lalai 3840×3840 (4K); pilihan 2560 / 1920. Dalam ruang 9:16 / 16:9, gambar 1080×1920 atau
1920×1080 masuk penuh (tak dipotong) dan dibesarkan ~1.2–1.35× sahaja pada 4K (sistem papar nilainya).
Ikon jenama: Simple Icons (CC0). Fon: Google Fonts (SIL OFL).

Live: https://mediapekaya.github.io/IbnuYazidProject/medsocpermatacamar/

## Arkib ikut bulan (GitHub private)
- Bila gambar baharu dimasukkan, sesi lama disimpan automatik ke repo private `GeniusDigitalDeveloper/medsoc-camar-arkib` (`config.js` → `archive`), dan jalur slaid hanya tunjuk gambar baharu.
- Folder: `YYYY-MM/index.json`, `YYYY-MM/<sesi>/slaid.json`, `gambar/`, `kecil/`. Satu commit setiap sesi (Git Data API). Kod: `arkib.js`.
- Bahagian **Arkib ikut bulan** dalam aplikasi: lihat folder bulan + bilangan gambar, buka bulan, **Buka semula** sesi.
- Token GitHub fine-grained (repo arkib sahaja, *Contents: Read and write*) dimasukkan sekali setiap peranti; disimpan dalam pelayar sahaja — jangan commit.

## 🏷️ Name Tag (`nametag.js`, arahan user)
- Tab ke-4 *🏷️ Name Tag* (deep link `#nametag`): satu nama setiap baris → satu tag setiap nama; teks program (lalai *MINGGU ORIENTASI*) + baris kumpulan pilihan.
- **Saiz ikut kad bekas PVC name badge** (arahan user, butang tunjuk kod model bekas): melintang 95×55 (2829) · 96×60 (2834) · 104×71 (2833); menegak 57×90 (2828) · 62×97 (2831) · 70×102 (2832) · 77×102 (2835) · 94×141 (2830) mm. Orientasi ikut bekas. Tetapan lama (3 saiz asal) ditukar automatik ke 95×55 / 57×90.
- **3 gaya reka bentuk** (arahan user, ikut contoh kad "Seminar Nasional" & poster panel merah; warna utama **maroon** `#6E0F17`, boleh tukar): **Jalur nama** (lalai: tajuk program besar, tulisan tangan, teks besar bergaris di latar, nama dalam jalur maroon, peranan dalam kotak kecil, tahun + bar hiasan di bawah) · **Panel tegak** (panel maroon kiri, teks besar tegak penuh + garis luar di jalur kanan, logo kecil di atas jalur, khat Jawi putih dalam panel, nama dalam kotak putih) · **Klasik peach**. Teks boleh ubah: tulisan tangan, teks besar latar, peranan, tahun, fon tulisan tangan. Logo & khat kekal kecil.
- **Gambar latar + overlay peach** (`#FFCBA4` boleh tukar): gambar di atas latar krim, overlay peach pekat di bawah dan makin pudar ke atas; kelegapan overlay & gambar, zum dan kedudukan boleh laras.
- **Logo PNG sahaja** (semak tandatangan fail; JPG ditolak): logo tunggal, khat Jawi, atau logo + Jawi, + logo kedua. Logo lalai `aset/logo-camar.png` sudah ada strok putih; logo PNG yang dimuat naik diberi strok putih automatik + bayang supaya jelas atas gambar.
- **Khat Jawi warna automatik**: latar cerah → hitam, latar gelap → putih (diukur kecerahan sebenar di bawah khat) + garis halo warna bertentangan; boleh paksa hitam / putih / asal. (Templat carousel kekal khat marun.)
- 11 pilihan fon (Poppins, Playfair Display + Google Fonts: Montserrat, Nunito, Fredoka, Oswald, Bebas Neue, Lora, Merriweather, Dancing Script, Great Vibes) untuk nama & program, warna boleh tukar, HURUF BESAR pilihan.
- **Cetak terus PDF** (jsPDF 4.2.1 MIT, `aset/lib/jspdf.umd.min.js`, dimuat bila perlu): pilih tag (✓ setiap tag / Pilih semua) → *PDF dipilih* / *PDF semua* / *Cetak*. A4 susun automatik (menegak/melintang ikut muat paling banyak, garis potong pilihan) atau satu tag setiap muka saiz sebenar; tag dirender 300 dpi.
- Tetapan & gambar disimpan dalam peranti (`camar.nt` + IndexedDB `camar-sejarah`).

## 🕘 Sejarah projek (`sejarah.js`, arahan user)
- **Panel sisi kekal** (arahan user): ☰ buka panel Sejarah di kiri dan ia kekal terbuka (tidak tutup bila klik di luar / Esc / buka projek); hanya ✕ atau ☰ menutupnya, keadaan diingat (`camar.sjOpen`). Skrin ≥760px: panel **menolak kandungan ke kanan** (`body.sj-dock`), jadi panel Sejarah + panel kawalan Templat kelihatan serentak; skrin kecil: panel di atas kandungan. Tinggi kepala aplikasi diukur (`--hh`) supaya susun atur tidak tergelincir bila kepala jadi 2 baris.
- Butang ☰ (kiri atas) buka panel sejarah seperti senarai chat: setiap **projek bernama** (cth *RMC Club Motor*) menyimpan **gambar + susunan slaid + tajuk, copywriting dan berita** bersama-sama; klik → semua dipulihkan, tidak hilang.
- Nama automatik dari tajuk slaid / tajuk copywriting / tajuk berita (boleh tukar ✎); kumpulan Hari ini · Semalam · 7 hari lepas · 30 hari lepas · bulan; carian; padam 🗑; *+ Projek baharu*.
- Simpan automatik setiap perubahan (IndexedDB `camar-sejarah`, `navigator.storage.persist()`). Bila import gambar baharu, aplikasi tanya: *projek baharu* atau *ganti gambar dalam projek ini*.
- Tab **Name Tag** dalam panel: sejarah ikut **tarikh sahaja** (tiada nama projek) — setiap entri tunjuk masa, bilangan & senarai nama yang dijana; klik → buka semula dalam Name Tag.
- Arkib GitHub juga simpan `copywriting.txt` & `berita.txt` + nama projek bagi setiap sesi.

## Tajuk
Tajuk & sub-tajuk diguna pada semua slaid secara lalai (kanvas, jalur bawah dan fail eksport). Nyahtanda *semua slaid* untuk tajuk berasingan.

## 4 bahagian: Templat · Copywriting · Berita 5W1H · Name Tag
- **Copywriting** (`teks.js`, `alat.js`): Facebook, TikTok, WhatsApp — semua sebut https://permatacamar.org + media sosial footer.
- **Berita 5W1H**: 6 bar dengan contoh, tiada medan wajib → *Jana berita*; muat turun .txt / .doc.
- **Tentatif PDF / gambar** (`ai.js`): pdf.js + OCR Tesseract (BM+EN) → isi 5W1H automatik → *Jana berita dari tentatif*.
- **Format berita sebenar (arahan user, rujukan panduan karangan berita)**: tajuk → perenggan pertama dimulakan dengan baris tarikh `NAMA TEMPAT (huruf besar), tarikh/hari –` (contoh `KUANTAN, 12 Disember –`, dikira oleh `CamarTeks.dateline`, ditambah automatik jika AI terlupa) → ayat pendahuluan yang merumuskan Siapa, Apa, Bila, Di mana (bukan terus bercerita) → Mengapa → Bagaimana (aturcara) → huraian kurang penting → penutup + laman web (piramid terbalik). Berita ditulis PENUH, bukan ringkasan (7–10 perenggan, ±400–650 patah perkataan). Nama bulan sentiasa penuh (`12 Disember`, bukan `12 Dis`; `CamarTeks.bulanPenuh` menukar singkatan dalam berita & copywriting).
- **3 bahagian berkait (arahan user)**: Templat Gambar → Copywriting (*↙ Dari templat*) → Berita (*↙ Ambil dari copywriting* atau butang *📰 Jadikan berita* di Copywriting): tajuk, pihak terlibat, tarikh/masa, tempat & isi diisi ke 5W1H, dan kapsyen Facebook dihantar kepada AI sebagai rujukan butiran (boleh dibuang). Berita → Copywriting juga ada (*Jadikan copywriting*). AI hanya mengisi bar 5W1H yang kosong.
- **Suara admin Permata Camar (arahan user)**: AI menulis sebagai orang dalam yang sudah kenal Permata Camar (profil dari permatacamar.org: Kuantan, kerjasama Badan Nadwah Islamiah Pahang, slogan "Corak Anak Mengikut Ajaran Rasulullah", Model Minda 6T) dan tidak memperkenalkannya seperti orang luar. Pembuka: Alhamdulillah / terima kasih terus kepada pihak terlibat / kata-kata hikmah (hadis & ayat hanya dari senarai yang disahkan). Facebook 120–220 patah perkataan, terperinci dengan senarai aktiviti & doa penghargaan; TikTok 150–300 aksara + hashtag; contoh gaya disertakan dalam arahan.
- **Gaya tulisan (arahan user)**: ayat penyata & keterangan yang tenang dan umum (tidak beria-ria), sebut nama kelab / persatuan / pihak terlibat (medan *Pihak terlibat*), pengguna beri perkara utama sahaja dan AI mengarang keseluruhan ayat; setiap penjanaan diberi variasi rawak supaya hasil berbeza.
- **Claude percuma tanpa API key (lalai)**: melalui Puter.js (`js.puter.com/v2`, model `claude-sonnet-5-5`); pengguna log masuk akaun Puter percuma sekali (tetingkap timbul dari klik butang), kos ditanggung peruntukan percuma akaun Puter pengguna. Boleh dimatikan.
- **Claude AI (API key, pilihan)**: Copywriting & Berita dikarang oleh Claude (`claude-opus-5-5`, SDK rasmi `@anthropic-ai/sdk` dari jsDelivr, output JSON berstruktur) dalam Bahasa Melayu baku, gaya *humanizer* (tiada ayat klise AI, tiada fakta direka), copywriting lengkap tetapi padat (FB 90–160 patah perkataan, TikTok ≤220 aksara + hashtag, WhatsApp 70–130), berita 5–8 perenggan lengkap. PDF/gambar tentatif dihantar terus ke Claude. Key dari console.anthropic.com → API Keys (perlu kredit), disimpan dalam pelayar sahaja (`camar.claudekey`) — JANGAN commit. Tanpa key: butang *Salin arahan untuk Claude.ai* (tampal di claude.ai), atau Gemini (alternatif percuma, arahan gaya sama), atau penjana terbina luar talian.
- Latar aplikasi & latar poster: ornamen geometri Islamik pudar (bingkai gambar kekal moden).
