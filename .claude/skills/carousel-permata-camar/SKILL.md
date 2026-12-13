---
name: carousel-permata-camar
description: Templat TETAP poster/carousel 2 gambar setiap slaid untuk Kompleks Anak Yatim Permata Camar (logo CAMAR, bingkai emas Islamik, laman web + 3 media sosial di footer). Guna bila user beri gambar untuk carousel/poster Permata Camar atau minta slaid 2 gambar.
---

# Carousel 2 Gambar — Permata Camar (TEMPLAT DIKUNCI)

Templat ini **kekal**. Jangan ubah reka bentuk, warna, susun atur, footer atau laman web
kecuali user minta secara jelas. Fail: `templates/carousel-permata-camar/`.

## Reka bentuk tetap
- Kanvas: Potret 4:5 (1080×1350) atau 1:1 (1080×1080), eksport **2× = 2160px (lalai, 4K)** atau 3× = 3240px. PNG tanpa mampatan.
- Latar: krim hangat + corak geometri Islamik (bintang khatam) + gerbang mihrab emas dua lapis yang bermula dari logo + butiran kertas halus.
- Kepala: logo CAMAR (`aset/logo-camar.png`) di tengah atas; tajuk (Playfair Display 700, merah marun) & sub-tajuk (Poppins 500, emas) pilihan; pil nombor slaid `01 / 05 →` di kanan atas.
- Bingkai gambar: mat krim + garis emas halus, sempadan emas metalik 8px, garis dalam krim, bayang lembut; hiasan bintang 8 bucu di puncak kubah / berlian di sudut takuk.
- Atas footer: `permatacamar.org` (ikon glob) **di atas** garisan grid emas berganda.
- Footer marun berlengkung + corak emas: **Facebook (Permata Camar), Instagram (@permatacamar_official), TikTok (@permatacamarofficial)** — sumber: permatacamar.org. YouTube (@permatacamarofficial) ada dalam `config.js` tetapi `enabled:false`.
- Warna: marun `#6E0F17` / `#4A000A`, emas `#B08D24` / `#E6C862`, krim `#FBF6EC`.

## 8 susun atur (2 gambar: A & B)
| Kunci | Gaya | Sesuai |
|---|---|---|
| `kiri-kanan` | Dua gerbang kubah sebelah-menyebelah | 2 potret |
| `kiri-kanan-takuk` | Dua bingkai takuk tinggi | 2 potret |
| `atas-bawah` | Dua bingkai takuk bertingkat | 2 landskap 1920×1080 |
| `panorama` | Kubah lebar atas + panorama bawah | utama + landskap |
| `kubah-medalion` | Kubah besar + medalion bulat bertindih | potret (A) + landskap (B) |
| `bertindih` | Dua bingkai bertindih serong + roset | dinamik |
| `dua-medalion` | Dua bulatan pepenjuru + roset | elegan |
| `pepenjuru` | Satu bingkai dibelah pepenjuru + medalion | 2 gambar sebabak |

`auto` pilih ikut orientasi: 2 landskap → `atas-bawah`; 2 potret → `kiri-kanan`; campur → `kubah-medalion` (potret jadi A).

## Cara guna
**Bila user beri gambar dalam chat** (Claude jana terus):
```bash
cd templates/carousel-permata-camar
node render.mjs --auto gambar1.jpg gambar2.jpg gambar3.jpg gambar4.jpg --out /laluan/output
# atau kawalan penuh (layout, tajuk, zoom, x/y setiap gambar):
node render.mjs contoh-projek.json /laluan/output
```
Gambar dipasang 2 setiap slaid ikut turutan. Semak amaran `⚠ diregang` dalam output: jika >1.25×, cadangkan susun atur lain (contoh landskap → `atas-bawah`) atau gambar lebih besar. Lihat hasil sebelum hantar.

**User guna sendiri**: buka `templates/carousel-permata-camar/index.html` (perlu pelayan, cth `npx serve` atau laman Pages) → *Tambah gambar (pukal)* → pilih susun atur → seret untuk ubah kedudukan, roda/slider untuk zum → *Muat turun*.

## Peraturan
- Jangan regangkan gambar melebihi resolusi asal tanpa beritahu user (sistem papar amaran).
- Jangan tukar teks footer/laman web kecuali user minta; jika akaun berubah, kemas kini `config.js` sahaja.
- Susun atur baharu boleh ditambah dalam `LAYOUTS` di `engine.js` hanya bila user minta.
