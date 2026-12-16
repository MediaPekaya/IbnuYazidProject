# Sampul Duit Raya — die-line MP103

Reka bentuk sampul duit raya ikut **templat pencetak PDF-MP103** (ukuran tepat, disalin terus dari vektor PDF asal).
Templat asal: `PDF-MP103-asal.pdf`.

## Ukuran (mm)
| Bahagian | Ukuran | Kedudukan pada lembaran |
|---|---|---|
| Fail / halaman | 179 × 201.5 (507.402 × 571.182 pt) | — |
| Full bleed (hijau) | 164 × 201.5 | x 7.5–171.5 |
| **Saiz siap (dilipat)** | **154 × 81.5** | x 12.5–166.5, y 41–122.5 |
| Garis lipat | y 41 (flap atas) · y 122.5 (flap bawah) | — |
| Flap atas (lidah bulat) | dalam 39, lidah hingga y 2 | — |
| Flap bawah (belakang) | 150 × 77 | x 14.5–164.5, y 122.5–199.5 |
| Celah lidah (slit) | lengkung y 168.9–172.3 | x 72.1–106.9 |
| Gluing part | 12.5 lebar, kiri & kanan | x 0–12.5 · 166.5–179 |
| Safe zone depan | 144 × 69.5 | x 17.5–161.5, y 47–116.5 |
| Safe zone belakang | 140 × 37 | x 19.5–159.5, y 126.5–163.5 |

**Penting:** isi flap bawah (belakang) dan flap atas dicetak **terbalik 180°** pada lembaran rata,
supaya tegak bila sampul dilipat dan diterbalikkan. `sampul.html` sudah buat ini automatik.

## Dua reka bentuk
- **Reka 1**: depan marun/emas (Selamat Hari Raya Aidilfitri, ketupat), belakang krim (logo + khat + permatacamar.org).
- **Reka 2** (spesifikasi user): depan marun + emas terang, belakang krim (tulisan marun) seperti Reka 1. Depan: logo CAMAR + khat Jawi sebelah-menyebelah (saiz selari; khat 68 mm, vektor `khat-sampul.js`),
  *Kompleks Anak Yatim Permata Camar*, **Salam Aidilfitri**, Maaf Zahir & Batin. Belakang: akaun bank
  (MAYBANK 5560 9324 1185 · CIMB BANK 8603 2193 87) + Badan Kebajikan Anak Anak Yatim dan Miskin Nadwah Permata Camar + https://permatacamar.org (paling bawah).
  Teks dalam `config.js` → `reka2`.

## Fail
- `config.js` — teks & warna (ubah di sini).
- `sampul.html` — penjana SVG (`?reka=1|2` & `?mod=cetak` | `semak` | `mockup` | `dieline`).
- `khat-sampul.js` — khat Jawi Permata Camar (vektor) untuk diwarnakan emas.
- `render.mjs` — `node render.mjs [--out folder] [--reka 1|2]` → setiap reka dalam `reka-N/`: `design-N-cetak.pdf`, `design-N-semak.pdf`, `design-N-cetak-600dpi.png`, `design-N-mockup.png`.
- `hasil/reka-1/`, `hasil/reka-2/` — versi terkini siap jana.

## Hantar ke pencetak
- `design-N-lengkap.pdf` = reka bentuk + **ruang gam kiri & kanan berwarna** + semua garisan PDF rujukan (bleed hijau, potong merah, lipat putus-putus, safe zone biru, label Gluing Part), tanpa tulisan lain — fail utama untuk user.
- `design-N-cetak.pdf` = reka bentuk sahaja, saiz halaman sama dengan PDF-MP103 (boleh terus diletak atas templat mereka, sejajar 0,0).
- `design-N-semak.pdf` = dengan die-line/lipat/safe zone untuk semakan.
- PDF dalam RGB; jika pencetak minta CMYK, minta mereka tukar (warna marun/emas mungkin berubah sedikit) — minta proof dulu.
- Warna emas ialah warna cetak biasa (bukan hot-stamping). Jika mahu foil emas, perlu fail spot berasingan.
