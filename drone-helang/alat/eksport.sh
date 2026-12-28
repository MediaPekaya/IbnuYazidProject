#!/usr/bin/env bash
# Eksport model Blender -> GLB termampat. guna: FON=... ./eksport.sh dok kokpit drone pipit layang rajawali enggang camar
set -euo pipefail; cd "$(dirname "$0")"
declare -A PENUH=([drone]=.0001 [dok]=.0003 [kokpit]=.00015 [pipit]=.00006 [layang]=.00007 [rajawali]=.0002 [enggang]=.00025 [camar]=.0003) RINGAN=([drone]=.0005 [dok]=.001 [kokpit]=.0005 [pipit]=.00025 [layang]=.0003 [rajawali]=.0009 [enggang]=.0011 [camar]=.0013) BAYANG=([drone]=.003 [pipit]=.0015 [layang]=.0015 [rajawali]=.006 [enggang]=.007 [camar]=.008)
# model padat -> versi PC, versi ringan telefon/tablet dan bentuk bayang (alat/ringankan.mjs). Lepas itu naikkan VA dalam src/drone.js dan N dalam sw.js.
for s in "$@"; do P="${TMPDIR:-/tmp}/hlx_$s.glb"; M=$s; [[ $s =~ ^(drone|dok|kokpit)$ ]] && M=
  if [ -n "${SEMULA:-}" ] && [ -f "$P" ]; then :; elif [ -n "$M" ]; then MODEL=$M python3 blender.py glb "$P" >/dev/null 2>&1; else SET=$s MODEL= python3 blender.py glb "$P" >/dev/null 2>&1; fi
  (cd .. && node alat/ringankan.mjs "$P" "aset/$s.glb" "${PENUH[$s]}" | grep aset/ && node alat/ringankan.mjs "$P" "aset/$s-ringan.glb" "${RINGAN[$s]}" | grep aset/); [ -z "${BAYANG[$s]:-}" ] || (cd .. && node alat/ringankan.mjs "$P" "aset/$s-bayang.glb" "${BAYANG[$s]}" bayang | grep aset/); done
