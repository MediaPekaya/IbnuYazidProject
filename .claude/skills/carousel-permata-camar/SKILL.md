---
name: carousel-permata-camar
description: Templat TETAP poster/carousel SAIZ 2x2 (segi empat sama, 4K 3840×3840), 2 gambar setiap slaid dengan bingkai moden kemas (bukan Islamik) + latar ornamen Islamik pudar, ruang gambar boleh ikut saiz TikTok 9:16 (1080×1920) atau 16:9 — untuk Kompleks Anak Yatim Permata Camar (logo CAMAR, laman web + 3 media sosial di footer). Guna bila user beri gambar untuk carousel/poster Permata Camar atau minta slaid 2 gambar.
---

# Carousel 2 Gambar — Permata Camar (TEMPLAT DIKUNCI)

Templat ini **kekal**. Jangan ubah reka bentuk, saiz, susun atur, footer atau laman web
kecuali user minta secara jelas. Fail: `templates/carousel-permata-camar/`.

## Arahan user (wajib ikut)
- **Templat SAIZ 2x2 SAHAJA (segi empat sama 1:1)**, eksport lalai 3840×3840 (4K). Bukan templat saiz TikTok.
- **Ruang gambar DI DALAM templat ikut saiz gambar user**: ramai gambar user saiz TikTok **1080×1920 (9:16)**, jadi guna ruang 9:16 supaya gambar masuk **penuh tanpa dipotong**. Gambar melintang 1920×1080 guna ruang 16:9.
- **Tiada nombor slaid** (dibuang atas arahan user).
- **Setiap gambar ada bingkai sendiri, gaya galeri moden** (ditambah atas arahan user): mat krim 12px (#FFFEFA→#F7EFE0) + garis emas halus di luar + garis emas nipis di tepi gambar + bayang lembut, bucu bulat (gambar 14px). **Tiada frame/motif Islamik**, tiada bintang/kubah.
- **Ruang gambar kosong** (arahan user): tanda pangkah X putus-putus + label GAMBAR A/B + **nisbah** (cth 9 : 16) + **saiz cadangan** (cth 1080 × 1920 px, ikut gambar 1920px) + saiz penuh 4K, supaya user tahu saiz untuk edit gambar. **Semua tanda, ukuran & label hilang sebaik gambar dimasukkan.** (`slotSpec` dalam `engine.js`.)
- Ada **ruang lega** antara gambar dengan kepala (logo/khat) dan dengan teks link di bawah — jangan rapatkan.
- 2 gambar setiap slaid (A & B), gambar sentiasa tajam (tiada regangan tanpa amaran).
- Latar estetik: krim lembut + aura kabur emas/marun + kilauan serong halus + butiran filem + **ornamen Islamik pudar** (arahan user, Dis 2026): corak geometri bintang-8 bersambung (garis marun + bintang kecil emas, alfa ~7.5%, lebih lembut di tengah & jelas di tepi) + roset 16 bucu sangat pudar di penjuru kanan atas & kiri bawah — dilukis vektor dalam `engine.js` (`drawOrnament`), tajam pada 4K. Hanya di latar; **bingkai gambar kekal moden (tiada motif Islamik pada bingkai)**.

## Reka bentuk tetap
- Kepala: **logo CAMAR + khat Jawi "Kompleks Anak Yatim Permata Camar" sebelah-menyebelah** (satu kumpulan di tengah atas; khat = versi HITAM dari user ditukar ke **marun `#6E0F17`**, vektor `aset/khat-camar-maroon.svg`, bukan versi putih). Tajuk (Playfair Display 700, marun) & sub-tajuk (Poppins 500, emas) pilihan.
- Atas footer: **`https://permatacamar.org` (tulis penuh)** dengan ikon glob, **di atas** satu garisan grid emas.
- Footer marun (garis emas di atas): **Facebook (Permata Camar), Instagram (@permatacamar_official), TikTok (@permatacamarofficial)** — sumber permatacamar.org. YouTube ada dalam `config.js` tetapi `enabled:false`.
  **Nama/handle & label media sosial boleh diedit oleh user** dalam aplikasi (kad *Media sosial (footer)*: edit, hidup/mati, maks. 4 termasuk YouTube, *Set semula asal*; disimpan dalam localStorage `camar.socials`). Footer auto-kecil supaya nama panjang tak bertindih. `render.mjs`: `"socials": [...]` dalam projek JSON. Nilai asal tetap dari `config.js`.
- Warna: marun `#6E0F17` / `#4A000A`, emas `#B08D24` / `#E6C862`, krim `#FBF6EC`.

## 12 susun atur (2 gambar)
**Ruang ikut saiz gambar (penuh, tak dipotong) — utamakan ini:**
| Kunci | Gaya |
|---|---|
| `916-kiri-kanan` | Dua ruang TikTok 9:16 sebelah-menyebelah (lalai) |
| `916-berperingkat` | Dua ruang 9:16 selang tinggi |
| `916-bertindih` | Ruang 9:16 besar + 9:16 kecil bertindih |
| `916-landskap` | A 9:16 menegak + B 16:9 melintang |
| `169-atas-bawah` | Dua ruang 16:9 (1920×1080) atas-bawah |

**Susun atur bebas (gambar dipotong ikut ruang):** `kiri-kanan`, `atas-bawah`, `lebar-sempit`, `atas-besar`, `berperingkat`, `bertindih`, `pepenjuru`.

`auto`: 2 menegak → `916-kiri-kanan`; 2 melintang → `169-atas-bawah`; campur → `916-landskap` (menegak jadi A).
Pada 4K, gambar 1080×1920 dalam ruang 9:16 dibesarkan ~1.2–1.35× sahaja.

## Cara guna
**Bila user beri gambar dalam chat** (Claude jana terus):
```bash
cd templates/carousel-permata-camar
node render.mjs --auto gambar1.jpg gambar2.jpg gambar3.jpg gambar4.jpg --out /laluan/output
node render.mjs contoh-projek.json /laluan/output   # kawalan penuh: layout, tajuk, zoom, x/y
```
Gambar dipasang 2 setiap slaid ikut turutan. Output papar nilai `dibesarkan k×` (beritahu user jika ketara). `⚠` (>2.2×) = cadangkan susun atur lain atau gambar lebih besar. Lihat hasil sebelum hantar.

**User guna sendiri — aplikasi "MedSoc Permata Camar"**: https://mediapekaya.github.io/IbnuYazidProject/medsocpermatacamar/
(link lama `/carousel-camar/` auto-alih ke sini).
- Masukkan gambar 2 cara: **(1) pilih banyak fail sekaligus**, atau **(2) tampal link Google Drive** (folder/fail; boleh banyak link) → semua **gambar** dikesan automatik (sub-folder & shortcut diikut). **SEMUA jenis gambar diterima (arahan user), video ditolak**: `decode.js` cuba buka terus dahulu, jika tak boleh tukar ikut jenis sebenar (dikesan dari bait fail): HEIC/HEIF → heic2any; RAW kamera (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2, PEF, SRW…) → JPEG pratonton saiz penuh dalam fail RAW (hanya baseline/progressive, bukan data lossless sensor; putaran EXIF diikut); TIFF → UTIF+pako; PSD → ag-psd; SVG → dilukis semula 4000px; JPEG XL → @jsquash/jxl. Penyahkod dari jsDelivr, dimuat hanya bila perlu. **Video (MOV, MP4, …) TIDAK diterima** walaupun bercampur dalam folder Drive (tidak dimuat turun). Diuji: 18 jenis + 2 RAW Canon sebenar. **Folder dari akaun Google MANA-MANA boleh** — tiada log masuk/email, cuma dikongsi "Sesiapa yang ada pautan" (arahan user: jangan sekali-kali syaratkan email/akaun tertentu). Bila tiada gambar, aplikasi papar nama folder + apa yang ditemui (video, fail lain) untuk diagnosis. Drive perlu folder dikongsi "Sesiapa yang ada pautan" + **Google API key** (Drive API) dimasukkan sekali dalam aplikasi — disimpan dalam pelayar sahaja. **JANGAN sekali-kali commit API key ke repo (repo public).** Fail: `drive.js`.
- **Aplikasi boleh dipasang (PWA)**: butang *Pasang aplikasi* (Android/Chrome/Edge), iPhone: Kongsi → Tambah ke Skrin Utama. Ikon/logo aplikasi: `aset/app/` (`logo-app.svg` sumber).
- **Kemas kini automatik tanpa butang**: workflow tulis `version.json` (SHA commit) setiap deploy; aplikasi semak setiap 60s & bila dibuka semula → simpan kerja (IndexedDB) → muat semula sendiri. Service worker `sw.js` = network-first. Kerja user (gambar, susun atur, tajuk) kekal selepas muat semula.
- Aplikasi: jalur slaid bawah ada butang **✕** (padam slaid + **bunyi tong sampah** dijana Web Audio + *Batal* 7 saat; slaid dipadam tidak lagi disimpan). Panel **Muat turun** di kanan gambar (kualiti 4K/2K/HD, slaid ini PNG, semua slaid = satu fail **ZIP**). Link Drive dikosongkan selepas import berjaya; gambar kekal.
- **Tajuk & sub-tajuk** (arahan user): kotak *Guna tajuk & sub-tajuk ini pada semua slaid* (lalai ✓) → tajuk dipapar pada kanvas, **jalur slaid bawah** dan **fail PNG/ZIP yang dimuat turun** untuk SEMUA slaid; slaid baharu warisi tajuk. Nyahtanda untuk tajuk berbeza setiap slaid.
- **Arkib ikut bulan** (arahan user, `arkib.js`): bila gambar baharu dimasukkan (pilih fail / link Drive), sesi lama **disimpan automatik** ke repo GitHub **PRIVATE** `GeniusDigitalDeveloper/medsoc-camar-arkib` (satu commit setiap sesi, gambar asal + susunan slaid), kemudian jalur bawah hanya tunjuk gambar baharu. Struktur: `YYYY-MM/index.json` (bilangan gambar & sesi bulan itu), `YYYY-MM/<sesi>/slaid.json`, `gambar/NN-nama.jpg` (asal ≤20 MB, selain itu JPG q0.92), `kecil/NN-nama.jpg` (lakaran). Bahagian *Arkib ikut bulan*: senarai folder bulan dengan bilangan gambar, buka bulan → semua gambar ikut sesi/tarikh, **Buka semula** sesi ke editor (sesi semasa disimpan dahulu; gambar sedia ada tidak dimuat naik semula; slaid dipadam dibuang dari arkib bila disimpan). Bulan tidak digabung. Token GitHub *fine-grained* (repo arkib sahaja, Contents: Read and write) dimasukkan sekali setiap peranti — **disimpan dalam pelayar sahaja, JANGAN commit**. Tanpa token, aplikasi minta pengesahan sebelum gambar lama dibuang.
- **4 bahagian / tab** (arahan user): *🖼 Templat Gambar* · *✍️ Copywriting* · *📰 Berita 5W1H* · *🏷️ Name Tag* — tukar tab beranimasi lancar (GPU, `prefers-reduced-motion` dihormati), deep link `#copy` / `#berita` / `#nametag`, borang & hasil disimpan dalam peranti. **Copywriting** (`teks.js`): jenis hebahan/laporan/derma/terima kasih → kapsyen Facebook, TikTok, WhatsApp (format *tebal*), setiap satu WAJIB sebut `https://permatacamar.org` + media sosial footer; Salin, Salin semua, Hantar ke WhatsApp, Versi lain, ambil tajuk dari templat / dari berita. **Berita 5W1H**: 6 bar (Apa, Siapa, Bila, Di mana, Mengapa, Bagaimana) dengan contoh setiap satu (*guna contoh*), tiada medan wajib; *Jana berita* → tajuk + perenggan gaya akhbar (tiada fakta/petikan direka), muat turun .txt / Word .doc, *Jadikan copywriting*. **Tentatif PDF/gambar** (`ai.js`): PDF dibaca pdf.js (PDF imbasan → OCR), gambar (JPG/PNG/HEIC…) → OCR Tesseract BM+EN; teks dihurai jadi 5W1H (tarikh, masa, tempat, anjuran, objektif, aturcara) → *Baca & isi 5W1H* atau terus *Jana berita dari tentatif*. **Format berita sebenar:** baris tarikh `KUANTAN, 12 Disember –` + pendahuluan Siapa/Apa/Bila/Di mana, kemudian Mengapa → Bagaimana → huraian → penutup (piramid terbalik); jangan mula dengan cerita; tulis penuh 7–10 perenggan; nama bulan penuh (12 Disember, bukan 12 Dis). **3 bahagian berkait:** Templat → Copywriting (*Dari templat*) → Berita (*Ambil dari copywriting* / *Jadikan berita*; kapsyen jadi rujukan AI) dan Berita → Copywriting. **Suara admin Permata Camar:** tulis sebagai orang dalam yang kenal Permata Camar (profil laman web dalam `ai.js`), jangan perkenal seperti orang luar; pembuka Alhamdulillah / terima kasih kepada pihak / kata hikmah (hadis & ayat hanya dari senarai disahkan); FB 120–220 patah perkataan terperinci, TikTok 150–300 aksara. **Gaya (arahan user):** ayat penyata/keterangan, tenang, umum, tidak beria-ria (tiada "berjaya dengan jayanya!"), sebut nama kelab/persatuan/pihak terlibat (medan *Pihak terlibat*), user beri perkara utama sahaja dan AI karang semua ayat, variasi rawak setiap jana. **Claude percuma (lalai, tanpa key)** melalui Puter.js (`claude-sonnet-5-5`, log masuk akaun Puter percuma sekali). **Claude AI = penulis utama** (arahan user): copywriting & berita dikarang oleh Claude (`claude-opus-5-5`, SDK `@anthropic-ai/sdk` dari jsDelivr, `output_config.format` json_schema, sandaran pelayan `fallbacks:"default"`) dalam Bahasa Melayu baku + prinsip skill *humanizer* (tiada kontras "bukan sahaja… malah", tiada penutup dramatik, tiada em dash, tiada kata klise, fakta tidak direka); copywriting lengkap & cantik tetapi tidak panjang, berita lengkap 5–8 perenggan; PDF/gambar tentatif dihantar terus ke Claude. Key Claude (console.anthropic.com → API Keys, `camar.claudekey`) & key Gemini disimpan dalam pelayar sahaja — JANGAN commit. Tanpa key: *Salin arahan untuk Claude.ai*, Gemini (alternatif), atau penjana terbina; jika AI gagal, penjana terbina digunakan automatik. Latar aplikasi juga corak geometri Islamik pudar.
- **🏷️ Name Tag** (arahan user, `nametag.js`): nama pelajar (satu baris satu tag) + program (lalai *MINGGU ORIENTASI*) + kumpulan pilihan. **Saiz ikut kad bekas PVC name badge** (arahan user): melintang 95×55 · 96×60 · 104×71, menegak 57×90 · 62×97 · 70×102 · 77×102 · 94×141 mm (kod bekas 2829/2834/2833/2828/2831/2832/2835/2830); orientasi ikut bekas. Gambar latar di atas latar krim + **overlay peach** (pekat di bawah, makin pudar ke atas; warna & kelegapan boleh laras). **Logo PNG sahaja** (JPG ditolak): logo tunggal / khat Jawi / kedua-dua + logo kedua; logo bawaan `aset/logo-camar.png` sudah ada strok putih, logo PNG muat naik diberi strok putih automatik + bayang. **Khat Jawi auto**: latar cerah → hitam, latar gelap → putih (ukur kecerahan sebenar) + halo bertentangan; hanya untuk name tag (carousel kekal marun). 11 fon. **Cetak terus PDF** (jsPDF 4.2.1 MIT di `aset/lib/`, 300 dpi): pilih tag / semua, A4 susun automatik (garis potong) atau 1 tag setiap muka saiz sebenar, butang Cetak.
- **🕘 Sejarah projek** (arahan user, `sejarah.js`): butang ☰ buka panel seperti senarai chat Claude — setiap projek **bernama** (cth *RMC Club Motor*, auto dari tajuk, boleh tukar ✎) simpan gambar + slaid + copywriting + berita bersama dalam IndexedDB `camar-sejarah`, simpan automatik, klik → pulih semua; kumpulan ikut tarikh, carian, padam, *Projek baharu*. Import gambar baharu → tanya projek baharu atau ganti. Sejarah **Name Tag ikut tarikh sahaja** (masa + nama yang dijana, klik buka semula). Arkib GitHub juga simpan `copywriting.txt` & `berita.txt` + nama projek.
- Selepas ubah templat: commit → merge `main` → push; Pages deploy ~1–2 minit kemudian semua peranti dapat versi baru sendiri.

## Pratonton (WAJIB setiap kali update — arahan tetap user)
Selepas apa-apa perubahan pada templat/aplikasi (dan selepas push ke `main`), jana halaman pratonton dan terbit semula ke **artifact Claude yang sama** supaya user buka di panel kanan chat dengan link yang **boleh ditekan** (+ butang Salin):
```bash
node templates/carousel-permata-camar/pratonton.mjs --menegak a.jpg b.jpg --melintang c.jpg d.jpg \
  --nota "Ringkasan perubahan" --html <scratchpad>/artifact/index.html
```
- Artifact: slug `a49b9bc5-a1db-4209-b904-d970ede20393` (https://claude.ai/artifact/MKwGt6s2P2kzPooJBx8LgA). Republish: `get_artifact` (ambil version & read) → `publish_files` slug + `base_version` (+ `shared_live` jika read bukan owner), `as: index.html`.
- **Jangan hantar PDF sebagai pratonton panel**: panel Claude papar PDF sebagai imej, link tak boleh ditekan (user dah alami). `--out fail.pdf` hanya bila user minta PDF.
- Kandungan: link aplikasi + **Pasang** (`#pasang`), laman web & media sosial (semua ada butang Salin), contoh slaid, 12 susun atur kosong dengan nisbah + saiz gambar, cara guna. Gambar contoh tidak disimpan dalam repo. Link `…/medsocpermatacamar/#pasang` buka panduan pasang + butang *Pasang sekarang* dalam aplikasi.
