---
name: drone-sound-design
description: Reka bunyi untuk video drone — pilih muzik, ambien, SFX whoosh/wind, buang bunyi propeller, mixing & loudness. Guna semasa polish audio video drone.
---

# Reka Bunyi Drone

- **Audio drone asal = bunyi propeller → buang/mute.** Video drone pro sentiasa dibina semula bunyinya.
- **Muzik** dahulu: pilih ikut mood & tempo; potong lagu supaya tamat pada hujung frasa (jangan fade mendadak). Guna muzik berlesen (YouTube Audio Library, Artlist, Epidemic, Musicbed).
- **Ambien berlapis**: angin tinggi, ombak, burung, bandar — padankan dengan shot, crossfade 0.5–1 s pada setiap cut.
- **SFX**: whoosh pada speed ramp/transition, "riser" sebelum klimaks, sub-hit pada reveal. Jangan setiap cut.
- **Voiceover** (jika ada): duck muzik 12–18 dB; subtitle ikut `video-subtitle-style`.
- **Loudness**: YouTube/media sosial ~ -14 LUFS integrated, true peak ≤ -1 dBTP; broadcast -23/-24 LUFS.

```bash
# Gabung video bisu + muzik, normalkan -14 LUFS, fade out 3s pada hujung (ganti 57 = tempoh-3)
ffmpeg -i video.mp4 -i music.mp3 -filter_complex "[1:a]loudnorm=I=-14:TP=-1:LRA=11,afade=t=out:st=57:d=3[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -shortest out.mp4
# Kurangkan bunyi angin pada audio luaran (high-pass)
ffmpeg -i vo.wav -af "highpass=f=120,afftdn=nf=-25" vo_clean.wav
```
Rujuk juga `video-sound-and-captions`.
