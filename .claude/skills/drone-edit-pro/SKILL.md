---
name: drone-edit-pro
description: Aliran kerja penuh edit video drone (DJI, Autel, FPV) cara editor profesional — ingest, grade, stabil, cerita, bunyi, eksport. Guna bila user minta edit/susun footage drone atau aerial (BM/EN).
---

# Drone Edit Pro (skill induk)

Mula di sini untuk apa-apa kerja footage drone. Skill ini memanggil skill pakar mengikut langkah.

## Pipeline 7 langkah
1. **Brief** — tanya: platform (YouTube 16:9 / Reels/TikTok 9:16 / klien), tempoh, mood (epik, tenang, real-estate, travel, wedding), lagu, ada voiceover atau tidak.
2. **Ingest & cull** → `drone-footage-prep` (backup 3-2-1, proxy, baca profil warna & metadata, pilih klip terbaik).
3. **Fix teknikal** → `drone-stabilize-and-fix` (horizon, jello, flicker, noise, prop dalam frame).
4. **Grade** → `drone-color-grading` (convert log → Rec.709, balance, look, padankan antara klip).
5. **Susun cerita** → `drone-cinematic-storytelling` (opening reveal, struktur, cut ikut beat, speed ramp).
6. **Bunyi** → `drone-sound-design` (muzik, ambien, whoosh; buang bunyi angin/propeller).
7. **Eksport** → `drone-export-delivery` (codec, bitrate, reframe vertical, thumbnail).

## Peraturan editor pro
- Satu klip drone jarang lebih 3–5 s dalam montaj; biarkan lebih lama hanya untuk shot "hero".
- Jangan cut di tengah pergerakan kamera yang berubah arah; cut pada pergerakan yang sama arah (motion match) atau pada beat.
- Grade sebelum potong halus hanya jika klien perlu preview; sebaliknya: kunci edit → grade → bunyi → eksport.
- Sentiasa semak dalam monitor/telefon sebenar sebelum serah.
- Jika ada suara user bercakap: subtitle WAJIB ikut `video-subtitle-style`.

## Pilihan alat (tiada default — pilih ikut tugas)
- **DaVinci Resolve** (percuma): grade, stabil, deflicker (Studio), Fairlight. Terbaik untuk kerja pro.
- **ffmpeg** (dalam container ini): batch convert, LUT, stabil vidstab, eksport — boleh dijalankan terus oleh Claude.
- **Premiere / Final Cut / CapCut**: jika user sudah biasa.
- **Remotion / Hyperframes**: overlay teks, peta, tajuk lokasi animasi.
- **Higgsfield MCP**: upscale video, isi shot hilang dengan AI (sahkan kos kredit dahulu).
- **Jana shot drone dengan AI** (reveal/orbit/flyover/top-down) bila tiada footage → `muapi-drone-style-video` (muapi / Veo 3.1) atau Higgsfield; sahkan kos dahulu.

Checklist ringkas: `.claude/templates/video/drone-edit-checklist.md`.
