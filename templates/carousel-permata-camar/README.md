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

## Tajuk
Tajuk & sub-tajuk diguna pada semua slaid secara lalai (kanvas, jalur bawah dan fail eksport). Nyahtanda *semua slaid* untuk tajuk berasingan.

## 3 bahagian: Templat · Copywriting · Berita 5W1H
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
