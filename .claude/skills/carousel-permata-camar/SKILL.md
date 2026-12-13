---
name: carousel-permata-camar
description: Templat TETAP poster/carousel saiz 2x2 (segi empat sama, 3840×3840 4K) dengan 2 gambar setiap slaid TANPA bingkai, untuk Kompleks Anak Yatim Permata Camar (logo CAMAR, laman web + 3 media sosial di footer). Guna bila user beri gambar untuk carousel/poster Permata Camar atau minta slaid 2 gambar.
---

# Carousel 2 Gambar — Permata Camar (TEMPLAT DIKUNCI)

Templat ini **kekal**. Jangan ubah reka bentuk, saiz, susun atur, footer atau laman web
kecuali user minta secara jelas. Fail: `templates/carousel-permata-camar/`.

## Arahan user (wajib ikut)
- **Saiz 2x2 = segi empat sama 1:1.** Eksport lalai **3840×3840 (4K)**; pilihan 2160 / 1080.
- **Gambar TANPA bingkai.** Tiada border, tiada frame Islamik, tiada hiasan bintang/kubah. Hanya gambar bersih, bucu sedikit bulat (14px) + bayang lembut.
- 2 gambar setiap slaid (A & B), gambar sentiasa tajam (tiada regangan tanpa amaran).
- Latar estetik moden: krim lembut + aura kabur emas/marun + kilauan serong halus + butiran filem. **Bukan corak Islamik.**

## Reka bentuk tetap
- Kepala: logo CAMAR (`aset/logo-camar.png`) tengah atas; tajuk (Playfair Display 700, marun) & sub-tajuk (Poppins 500, emas) pilihan; pil nombor slaid `01 / 05 →` kanan atas.
- Atas footer: `permatacamar.org` (ikon glob) **di atas** satu garisan grid emas.
- Footer marun (garis emas di atas): **Facebook (Permata Camar), Instagram (@permatacamar_official), TikTok (@permatacamarofficial)** — sumber permatacamar.org. YouTube ada dalam `config.js` tetapi `enabled:false`.
- Warna: marun `#6E0F17` / `#4A000A`, emas `#B08D24` / `#E6C862`, krim `#FBF6EC`.

## 7 susun atur (2 gambar)
| Kunci | Gaya |
|---|---|
| `kiri-kanan` | Dua lajur sama besar |
| `atas-bawah` | Dua baris sama besar (sesuai landskap 1920×1080) |
| `lebar-sempit` | A lebar 62% + B sempit |
| `atas-besar` | A besar atas 62% + B bawah |
| `berperingkat` | Dua lajur selang tinggi |
| `bertindih` | B kecil bertindih atas A |
| `pepenjuru` | Satu ruang dibelah serong |

`auto`: 2 landskap → `atas-bawah`; 2 potret → `kiri-kanan`; campur → `lebar-sempit` (landskap jadi A).

## Cara guna
**Bila user beri gambar dalam chat** (Claude jana terus):
```bash
cd templates/carousel-permata-camar
node render.mjs --auto gambar1.jpg gambar2.jpg gambar3.jpg gambar4.jpg --out /laluan/output
node render.mjs contoh-projek.json /laluan/output   # kawalan penuh: layout, tajuk, zoom, x/y
```
Gambar dipasang 2 setiap slaid ikut turutan. Output papar nilai `dibesarkan k×`: gambar 1920 dalam 3840 biasanya 1.6–1.9× (beritahu user; 2160px = piksel asli). `⚠` (>2.2×) = cadangkan susun atur lain atau gambar lebih besar. Lihat hasil sebelum hantar.

**User guna sendiri**: https://mediapekaya.github.io/IbnuYazidProject/carousel-camar/ → *Tambah gambar (pukal)* → pilih susun atur → seret / zum → *Muat turun*.
