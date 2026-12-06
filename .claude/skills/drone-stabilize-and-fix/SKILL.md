---
name: drone-stabilize-and-fix
description: Baiki masalah teknikal footage drone — horizon senget, jello/rolling shutter, goyang, flicker, noise, prop dalam frame, speed ramp, hyperlapse. Guna bila klip drone ada kecacatan.
---

# Stabil & Baiki Footage Drone

| Masalah | Penyelesaian pro (Resolve) | ffmpeg |
|---|---|---|
| Horizon senget | Transform > Rotation + zoom 2–4%; atau Stabilizer "Camera Lock" off | `rotate=-1.2*PI/180:ow=iw:oh=ih,scale=iw*1.04:-2,crop=...` |
| Goyang (angin/FPV) | Stabilizer Perspective/Similarity, Smooth 0.2–0.4 | vidstab (di bawah) |
| Jello / rolling shutter | Stabilizer + Rolling Shutter correction; seterusnya: balance prop, ND | — |
| Flicker (hyperlapse, lampu LED, prop shadow) | Deflicker (Studio) | `deflicker=size=5:mode=pm` |
| Noise malam | Temporal NR 2–3 frame, Spatial ringan | `hqdn3d=1.5:1.5:6:6` |
| Prop/landing gear dalam frame | Crop/zoom, atau object removal / AI fill | crop |
| Exposure lari (auto) | Keyframe gain | `eq=brightness` |

## Stabil dengan ffmpeg vidstab (2 pas)
```bash
ffmpeg -i in.MP4 -vf vidstabdetect=shakiness=6:accuracy=15:result=t.trf -f null -
ffmpeg -i in.MP4 -vf "vidstabtransform=input=t.trf:smoothing=30:zoom=3,unsharp=5:5:0.6" -c:v libx264 -crf 16 out.mp4
```
FPV dengan Gyroflow: guna data gyro (Blackbox / GoPro) di **Gyroflow** (percuma) — lebih baik daripada stabil berasaskan imej.

## Speed ramp & slow-mo
- Rakam 60/120fps → conform ke 24/25/30fps untuk slow-mo bersih.
- Speed ramp: laju (200–400%) → perlahan (50%) pada titik reveal/beat; ease in-out.
- Optical flow hanya bila perlu; semak artifak pada pokok/air.
```bash
# 60fps ke slow-mo 24fps (2.5x perlahan), buang audio
ffmpeg -i in60.MP4 -vf "setpts=2.5*PTS" -r 24 -an slow.mp4
```

## Hyperlapse drone
- Gabung foto/video, stabil, deflicker, kemudian blur gerakan sedikit (`tmix=frames=3`).

## Motion blur buatan (shutter terlalu laju)
`ffmpeg -i in.mp4 -vf "minterpolate=fps=120,tmix=frames=5,fps=24" out.mp4` (lambat; uji pada klip pendek dahulu).
