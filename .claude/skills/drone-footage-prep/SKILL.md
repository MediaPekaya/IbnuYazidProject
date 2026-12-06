---
name: drone-footage-prep
description: Ingest, backup, proxy, baca metadata dan cull footage drone sebelum edit. Guna bila user baru dapat footage drone atau minta susun/pilih klip.
---

# Persediaan Footage Drone

## 1. Backup (peraturan 3-2-1)
3 salinan, 2 media berbeza, 1 luar lokasi. Jangan format kad SD sebelum backup disahkan (semak saiz/hash).

## 2. Struktur folder
```
PROJEK_TARIKH_LOKASI/
  01_RAW/<drone>/<kad>   02_PROXY   03_AUDIO   04_MUSIC
  05_GFX   06_PROJECT   07_EXPORT   08_LUT
```

## 3. Kenal pasti profil warna & tetapan
```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,color_transfer,color_primaries,bit_rate -of default=nw=1 klip.MP4
```
- 10-bit (`yuv420p10le`) + transfer log ⇒ D-Log / D-Log M / HLG — perlu grade.
- 8-bit Normal/Rec.709 ⇒ grade ringan sahaja.
- Fail `.SRT` DJI = telemetri (GPS, ketinggian, ISO, shutter). Simpan; berguna untuk overlay lokasi/ketinggian.
- Semak shutter: idealnya ~1/(2×fps) (peraturan 180°, guna ND filter). Shutter terlalu laju ⇒ gerakan "choppy"; tambah motion blur dalam post jika perlu.

## 4. Proxy (komputer lemah / 4K–5.4K)
```bash
ffmpeg -i in.MP4 -vf scale=1280:-2 -c:v prores_ks -profile:v 0 -c:a copy 02_PROXY/in.mov
```

## 5. Cull (pilih klip) cara pro
- Tonton semua, tanda: ★★★ hero, ★★ guna, ★ B-roll, ✗ buang.
- Buang: mula/akhir yang goyang, takeoff/landing, prop dalam frame, fokus/exposure lari.
- Labelkan jenis shot: reveal, orbit, top-down, push-in, pull-out, tracking, fly-through, pedestal, hyperlapse.
- Catat klip 60/120fps untuk slow-mo.
- Buat "selects timeline" dahulu sebelum edit sebenar.
