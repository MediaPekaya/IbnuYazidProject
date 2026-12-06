---
name: drone-free-footage
description: Dapatkan footage drone PERCUMA tanpa API key — stok drone sebenar (Pexels, Pixabay, Mixkit) atau jana sendiri di laman AI percuma (Google Flow/Veo, Kling, Wan) dengan prompt siap. Guna bila user tiada footage drone atau perlu shot tambahan.
---

# Footage Drone Percuma (tanpa API key)

Claude tak jana video di sini. Claude beri prompt dan senarai carian, user muat turun, kemudian edit dengan `drone-edit-pro`.

## Pilihan 1: Stok drone sebenar (disyorkan)
Percuma, tiada watermark, boleh guna komersial (semak lesen setiap klip):
- **Pexels** (pexels.com/videos), **Pixabay** (pixabay.com/videos), **Mixkit** (mixkit.co).
- Kata carian: `drone`, `aerial`, `aerial city`, `aerial beach`, `aerial forest`, `top down`, `drone sunset`, `aerial malaysia`, `kuala lumpur aerial`.
- Pilih 4K, 24–30fps. Simpan nama/penulis klip untuk kredit.

## Pilihan 2: Jana sendiri di laman AI percuma
Ada had harian; biasanya 720p, watermark, bukan untuk komersial. Semak had terkini di laman masing-masing.
- **Google Flow** (Veo 3.1 Lite, kredit harian), **Kling** (kredit harian), **Wan** (check-in harian).

### Templat prompt (ganti `[SUBJEK]` dan `[GAYA]`)
- **Reveal:** `Drone camera starts low, slowly ascends and reveals [SUBJEK], sweeping wide aerial perspective, [GAYA]`
- **Orbit:** `Drone camera orbits [SUBJEK] in a smooth circular arc, 360-degree aerial rotation, [GAYA]`
- **Flyover:** `Drone camera flies low and fast over [SUBJEK], tracking forward momentum, depth of field, [GAYA]`
- **Top-down:** `Perfect overhead bird's eye view of [SUBJEK], drone looking straight down, minimal distortion, [GAYA]`
- Tambah di hujung semua: `DJI-quality drone footage, stabilized gimbal, no shake, cinematic color grade, photorealistic`
- `[GAYA]` contoh: `golden hour, cinematic`, `misty morning`, `blue hour city lights`, `dramatic storm clouds`.
- Bangunan: tambah `slow orbit to reveal full building facade`. Pemandangan: `magic hour lighting`.

## Selepas dapat klip
Upscale percuma (jika perlu): Upscayl/Video2X di komputer sendiri, atau `scale=3840:-2:flags=lanczos` dalam ffmpeg. Kemudian ikut `drone-edit-pro`.

Prompt templat diadaptasi daripada skill "drone-style-video" oleh anil-matcha (Skills Directory).
