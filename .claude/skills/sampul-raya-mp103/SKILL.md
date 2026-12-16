---
name: sampul-raya-mp103
description: Reka bentuk sampul duit raya (envelope) ikut die-line pencetak MP103 — ukuran tepat 179×201.5 mm, saiz siap 154×81.5 mm, bleed, garis lipat, safe zone depan/belakang, flap belakang diputar 180°. Guna bila user minta sampul raya/sampul surat/envelope ikut templat MP103 atau templat PDF pencetak yang serupa.
---

# Sampul Duit Raya MP103

Fail: `templates/sampul-raya-mp103/` (baca `README.md` untuk jadual ukuran penuh).

## Reka bentuk
- Reka 1: depan marun/emas + belakang krim (logo, khat, web).
- Reka 2 (spesifikasi user): depan marun + emas terang, belakang latar krim (tulisan marun) seperti Reka 1; depan logo + khat Jawi emas sebelah-menyebelah (tinggi selari) + nama kompleks + Salam Aidilfitri + Maaf Zahir & Batin; belakang akaun bank Maybank & CIMB (tanpa tajuk) + nama badan kebajikan + https://permatacamar.org paling bawah. Teks dalam `config.js` → `reka2`. Semak semula nombor akaun dengan user sebelum cetak.

## Langkah
1. Ubah teks/warna dalam `config.js` (depan: ucapan; belakang: nama, laman web, logo, khat).
2. Reka bentuk ada dalam `sampul.html` (SVG unit mm). Jangan ubah geometri `G`, `DIE`, `SLIT` — disalin tepat dari PDF-MP103.
3. Jana: `node templates/sampul-raya-mp103/render.mjs --out <folder> [--reka 1|2]` (lalai kedua-dua).
4. Semak `design-N-mockup.png` (depan & belakang dilipat) dan tindih `design-N-cetak.pdf` atas `PDF-MP103-asal.pdf` untuk pastikan sejajar.
5. Hantar `design-N-cetak.pdf` (dan `design-N-semak.pdf` untuk rujukan) kepada pencetak.

## Peraturan
- Fail utama untuk user: `design-N-lengkap.pdf` (ruang gam kiri/kanan diwarnakan + semua garisan PDF rujukan: bleed, potong, lipat, safe zone + label Gluing Part; tiada tulisan lain). User mahu ruang gam kelihatan dalam PDF.
- Latar mesti sampai garis bleed (hijau); semua teks/logo dalam safe zone (biru).
- Isi flap bawah & flap atas diputar 180° pada lembaran rata (supaya tegak selepas lipat).
- Jangan guna `<mask>` SVG — Chromium tidak mencetaknya betul dalam PDF; guna clipPath/evenodd.
- Elakkan isi penting di kawasan celah lidah (slit) dan di bawah flap atas pada belakang.
- Untuk templat pencetak lain: ekstrak vektor dengan pdfplumber (`page.curves/rects/lines`, tukar pt→mm ×25.4/72) dan ikut cara yang sama.
