---
name: carousel-permata-camar
description: Templat TETAP poster/carousel SAIZ 2x2 (segi empat sama, 4K 3840×3840), 2 gambar setiap slaid TANPA bingkai, ruang gambar boleh ikut saiz TikTok 9:16 (1080×1920) atau 16:9 — untuk Kompleks Anak Yatim Permata Camar (logo CAMAR, laman web + 3 media sosial di footer). Guna bila user beri gambar untuk carousel/poster Permata Camar atau minta slaid 2 gambar.
---

# Carousel 2 Gambar — Permata Camar (TEMPLAT DIKUNCI)

Templat ini **kekal**. Jangan ubah reka bentuk, saiz, susun atur, footer atau laman web
kecuali user minta secara jelas. Fail: `templates/carousel-permata-camar/`.

## Arahan user (wajib ikut)
- **Templat SAIZ 2x2 SAHAJA (segi empat sama 1:1)**, eksport lalai 3840×3840 (4K). Bukan templat saiz TikTok.
- **Ruang gambar DI DALAM templat ikut saiz gambar user**: ramai gambar user saiz TikTok **1080×1920 (9:16)**, jadi guna ruang 9:16 supaya gambar masuk **penuh tanpa dipotong**. Gambar melintang 1920×1080 guna ruang 16:9.
- **Tiada nombor slaid** (dibuang atas arahan user).
- **Gambar TANPA bingkai.** Tiada border, tiada frame Islamik, tiada hiasan bintang/kubah. Hanya gambar bersih, bucu sedikit bulat (14px) + bayang lembut.
- 2 gambar setiap slaid (A & B), gambar sentiasa tajam (tiada regangan tanpa amaran).
- Latar estetik moden: krim lembut + aura kabur emas/marun + kilauan serong halus + butiran filem. **Bukan corak Islamik.**

## Reka bentuk tetap
- Kepala: **logo CAMAR + khat Jawi "Kompleks Anak Yatim Permata Camar" sebelah-menyebelah** (satu kumpulan di tengah atas; khat = versi HITAM dari user ditukar ke **marun `#6E0F17`**, vektor `aset/khat-camar-maroon.svg`, bukan versi putih). Tajuk (Playfair Display 700, marun) & sub-tajuk (Poppins 500, emas) pilihan.
- Atas footer: **`https://permatacamar.org` (tulis penuh)** dengan ikon glob, **di atas** satu garisan grid emas.
- Footer marun (garis emas di atas): **Facebook (Permata Camar), Instagram (@permatacamar_official), TikTok (@permatacamarofficial)** — sumber permatacamar.org. YouTube ada dalam `config.js` tetapi `enabled:false`.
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

**User guna sendiri**: https://mediapekaya.github.io/IbnuYazidProject/carousel-camar/ → *Tambah gambar (pukal)* → pilih susun atur → seret / zum → *Muat turun*.
