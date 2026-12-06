---
name: drone-color-grading
description: Color correction & grading footage drone (D-Log, D-Log M, HLG, Normal) — convert log, balance, padankan klip, look sinematik. Guna bila user minta warna/grade/LUT untuk video drone atau aerial.
---

# Color Grading Drone

## Urutan nod (DaVinci Resolve, cara pro)
1. **Input transform** — Color Space Transform (CST): DJI D-Log/D-Gamut → DaVinci Wide Gamut/Intermediate. (Atau LUT rasmi DJI D-Log M → Rec.709.)
2. **Exposure / balance** — set putih & hitam (parade), white balance pada objek neutral.
3. **Contrast & saturation** — S-curve lembut, Color Boost/Vibrance dahulu sebelum Saturation.
4. **Secondary** — langit (qualifier biru, turunkan luma sedikit, tambah sat), hijau pokok (kurangkan kuning-neon), kulit/bangunan.
5. **Dehaze / atmosfera** — midtone detail/contrast untuk jerebu; jangan berlebihan.
6. **Look** — split-tone (teal bayang/oren highlight, atau golden-hour hangat), film grain halus.
7. **Output transform** — CST → Rec.709 Gamma 2.4 (atau sRGB untuk media sosial).

## Padankan klip (shot matching)
- Pilih satu klip rujukan ("hero"), padankan yang lain guna scopes, bukan mata sahaja.
- Klip dari drone/kamera lain: guna Color Match atau color chart jika ada.
- Klip dari masa siang berbeza: sengaja kekalkan sedikit perbezaan supaya nampak semula jadi.

## Kesilapan biasa drone
- Langit putih terbakar → turunkan highlight / gunakan HDR wheel; seterusnya rakam dengan ND & ETTR yang betul.
- Hijau neon dan biru langit cyan → hue-vs-hue kecil.
- Banding pada langit (8-bit) → tambah grain halus, eksport 10-bit jika boleh.
- Noise dalam bayang pada waktu malam → denoise temporal sebelum grade.

## Versi ffmpeg (Claude boleh jalankan terus)
```bash
# Guna LUT .cube (contoh LUT rasmi DJI D-Log M to Rec.709)
ffmpeg -i in.MP4 -vf "lut3d=08_LUT/DLogM_to_Rec709.cube,eq=contrast=1.05:saturation=1.1,unsharp=5:5:0.4" \
  -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a copy out.mp4
# Grade ringan footage Normal: warm + contrast + vignette
ffmpeg -i in.MP4 -vf "colorbalance=rs=.04:bs=-.04:rh=.03:bh=-.03,eq=contrast=1.08:saturation=1.12,vignette=PI/6" -c:v libx264 -crf 16 out.mp4
```
LUT rasmi: muat turun dari laman DJI (halaman produk drone > Downloads). Jangan guna LUT dari sumber tak dikenali.

## Look mengikut genre
| Genre | Look |
|---|---|
| Travel/epik | kontras tinggi, langit biru dalam, teal-oren halus |
| Real estate | bersih, neutral, cerah, hijau rumput sihat, tiada look berat |
| Wedding | hangat, lembut, highlight pastel |
| Dokumentari/alam | naturalistik, sat sederhana |
| Bandar malam | cyan-magenta, hitam dalam, lampu tak terbakar |
