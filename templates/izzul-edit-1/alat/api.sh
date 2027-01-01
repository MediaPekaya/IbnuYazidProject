#!/bin/bash
# Bina latar api menegak untuk ayat neraka: bash alat/api.sh keluar.mp4 [saat]
# Rakaman api sebenar daripada Mixkit (Stock Video Free License). Jangan commit klip asal atau hasilnya.
# Jangan cermin klip yang sama kiri kanan: api simetri nampak seperti muka makhluk.
set -e; K="$1"; L="${2:-12}"; T="${TMPDIR:-/tmp}/izzul-api"; mkdir -p "$T"
for i in 52284 52292 52304 52310 48299 3463; do [ -s "$T/$i.mp4" ] || (for r in 1080 720; do curl -sSfL -m 90 -A 'Mozilla/5.0' -o "$T/$i.part" "https://assets.mixkit.co/videos/$i/$i-$r.mp4" 2>/dev/null && mv "$T/$i.part" "$T/$i.mp4" && break; done) & done; wait
N="setpts=N/30/TB,fps=30"; F="setsar=1,format=gbrp"
ffmpeg -v error -y -ss 1 -i "$T/52304.mp4" -i "$T/52310.mp4" -i "$T/52284.mp4" -i "$T/52292.mp4" -ss 4 -i "$T/48299.mp4" -i "$T/3463.mp4" \
 -f lavfi -i "gradients=s=1080x1920:c0=0x050100:c1=0x5a1200:x0=540:y0=300:x1=540:y1=1920:r=30:speed=0.00001" \
 -f lavfi -i "gradients=s=1080x1500:c0=black:c1=white:x0=540:y0=0:x1=540:y1=760:r=30:speed=0.00001" -i "$T/52304.mp4" -filter_complex "
[7]format=gbrp,split=3[m0][m1][m2];
[8]$N,hflip,tpad=start_duration=4.2:stop_mode=clone:stop_duration=20,scale=-2:1500,crop=1080:1500:700:0,$F[h];[h][m2]blend=all_mode=multiply,pad=1080:1920:0:420:black[h1];
[0]$N,tpad=stop_mode=clone:stop_duration=20,scale=-2:1500,crop=1080:1500:300:0,$F[a];[a][m0]blend=all_mode=multiply,pad=1080:1920:0:420:black[a1];
[1]$N,tpad=stop_mode=clone:stop_duration=20,scale=-2:1500,crop=1080:1500:900:0,$F[b];[b][m1]blend=all_mode=multiply,pad=1080:1920:0:420:black[b1];
[2]$N,tpad=stop_mode=clone:stop_duration=20,scale=1080:1920,$F[c];
[3]$N,hflip,scale=1240:-2,crop=1080:1920:80:120,$F[d];
[4]$N,scale=-2:1920,crop=1080:1920,$F[e];[5]$N,tpad=stop_mode=clone:stop_duration=20,scale=1080:1920,$F[f];
[6]$F[g];[g][a1]blend=all_mode=screen:all_opacity=.95[x0];[x0][h1]blend=all_mode=screen:all_opacity=.9[x];[x][b1]blend=all_mode=screen:all_opacity=.8[x1];[x1][c]blend=all_mode=screen:all_opacity=.45[x2];[x2][d]blend=all_mode=screen:all_opacity=.5[x3];
[x3][e]blend=all_mode=screen:all_opacity=.35[x4];[x4][f]blend=all_mode=screen:all_opacity=.9,colorchannelmixer=rr=1.08:gg=.80:bb=.42[o]" \
 -map "[o]" -t "$L" -c:v libx264 -crf 14 -preset veryfast -pix_fmt yuv420p "$K"
