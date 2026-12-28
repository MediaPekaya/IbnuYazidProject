#!/usr/bin/env bash
# Bina kabin -> aset/kabin/<model>.glb (PC) dan -ringan.glb (telefon, tablet). guna: ./kabin.sh [model ...]
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p ../aset/kabin; export D="${TMPDIR:-/tmp}"
[ $# -gt 0 ] || set -- helang pipit layang rajawali enggang camar kelip tebuan purnama cakera kilat garuda mahkota nusantara jerung pari
printf '%s\n' "$@" | xargs -P3 -I{} bash -c 'm={}; e=.0005; r=.002; case $m in garuda|mahkota) e=.0007; r=.0028;; nusantara) e=.0009; r=.0035;; esac
  python3 kabin.py $m $D/hlx_kabin_$m.glb >/dev/null; cd ..; node alat/ringankan.mjs $D/hlx_kabin_$m.glb aset/kabin/$m.glb $e; node alat/ringankan.mjs $D/hlx_kabin_$m.glb aset/kabin/$m-ringan.glb $r' 2>&1 | grep "aset/.*->"
