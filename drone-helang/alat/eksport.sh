#!/usr/bin/env bash
# Eksport model Blender -> GLB termampat. guna: FON=... ./eksport.sh dok kokpit drone pipit layang rajawali enggang camar dok_pipit dok_layang dok_rajawali dok_enggang dok_camar
set -euo pipefail; cd "$(dirname "$0")"
declare -A PENUH=([drone]=.0001 [dok]=.0003 [kokpit]=.00015 [pipit]=.00006 [layang]=.00007 [rajawali]=.0002 [enggang]=.00025 [camar]=.0003 [dok_pipit]=.00018 [dok_layang]=.0002 [dok_rajawali]=.0007 [dok_enggang]=.0004 [dok_camar]=.0006) RINGAN=([drone]=.0005 [dok]=.001 [kokpit]=.0005 [pipit]=.00025 [layang]=.0003 [rajawali]=.0009 [enggang]=.0011 [camar]=.0013 [dok_pipit]=.0006 [dok_layang]=.0009 [dok_rajawali]=.0022 [dok_enggang]=.002 [dok_camar]=.0045) BAYANG=([drone]=.003 [pipit]=.0015 [layang]=.0015 [rajawali]=.006 [enggang]=.007 [camar]=.008)
# model padat -> versi PC, versi ringan telefon/tablet dan bentuk bayang (alat/ringankan.mjs).
for s in "$@"; do P="${TMPDIR:-/tmp}/hlx_$s.glb"; M=$s; [[ $s =~ ^(drone|dok|dok_.*|kokpit)$ ]] && M=
  if [ -n "${SEMULA:-}" ] && [ -f "$P" ]; then :; elif [ -n "$M" ]; then MODEL=$M python3 blender.py glb "$P" >/dev/null 2>&1; else SET=$s MODEL= python3 blender.py glb "$P" >/dev/null 2>&1; fi
  (cd .. && node alat/ringankan.mjs "$P" "aset/${s/_/-}.glb" "${PENUH[$s]}" | grep aset/ && node alat/ringankan.mjs "$P" "aset/${s/_/-}-ringan.glb" "${RINGAN[$s]}" | grep aset/); [ -z "${BAYANG[$s]:-}" ] || (cd .. && node alat/ringankan.mjs "$P" "aset/$s-bayang.glb" "${BAYANG[$s]}" bayang | grep aset/); done
