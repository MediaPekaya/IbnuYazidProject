---
name: drone-export-delivery
description: Eksport & serahan video drone — tetapan codec/bitrate untuk YouTube, Instagram, TikTok, klien; reframe 16:9 ke 9:16; thumbnail. Guna pada langkah akhir video drone.
---

# Eksport & Serahan Drone

## Tetapan disyorkan
| Destinasi | Resolusi | Codec | Nota |
|---|---|---|---|
| YouTube | 4K UHD (walaupun sumber 2.7K → upscale untuk bitrate VP9) | H.264 high, 45–60 Mbps (4K) / H.265 | Upload 4K = kualiti lebih baik |
| YouTube HDR | 4K HLG/PQ | H.265 10-bit | hanya jika grade dalam HDR |
| Reels / TikTok / Shorts | 1080×1920 | H.264, 15–25 Mbps, 30fps | safe zone UI |
| Klien / master | sumber asal | ProRes 422 HQ / DNxHR HQX | simpan master |
| Web/WhatsApp | 1080p | H.264 CRF 20–23 | fail kecil |

```bash
# Master YouTube 4K
ffmpeg -i master.mov -c:v libx264 -preset slow -crf 16 -profile:v high -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 320k yt_4k.mp4
# Reframe 16:9 4K → 9:16 (crop tengah; ubah x= untuk ikut subjek)
ffmpeg -i in_4k.mp4 -vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920" -c:v libx264 -crf 18 -c:a copy vertical.mp4
```
- Untuk vertical, lebih baik keyframe posisi crop ikut subjek (Resolve Smart Reframe / CapCut auto-reframe) atau rakam mod vertical drone.
- Upscale AI (2.7K → 4K, malam bernoise): Higgsfield `upscale_video` — sahkan kos kredit dahulu.

## Checklist QC sebelum serah
- Tiada frame hitam/flash, tiada prop dalam frame, horizon lurus.
- Warna konsisten antara klip; semak di telefon + monitor.
- Audio: tiada klip/puncak, -14 LUFS, lagu tamat kemas.
- Teks dalam safe zone, ejaan betul; subtitle ikut `video-subtitle-style`.
- Nama fail: `PROJEK_v01_YT_4K.mp4`, `PROJEK_v01_9x16.mp4`.
- Thumbnail & tajuk: `video-thumbnail-title` (frame drone tinggi kontras + teks ringkas).

## Undang-undang & etika (Malaysia)
- Drone komersial perlu kelulusan/permit CAAM; elak kawasan larangan. Kaburkan muka/plat jika privasi orang awam terlibat.
