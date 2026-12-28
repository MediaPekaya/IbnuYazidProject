#!/usr/bin/env bash
# Eksport model Blender -> GLB termampat. guna: FON=... ./eksport.sh dok kokpit drone
set -euo pipefail; cd "$(dirname "$0")"
declare -A PENUH=([drone]=.0001 [dok]=.0003 [kokpit]=.00015) RINGAN=([drone]=.0005 [dok]=.001 [kokpit]=.0005)
# model padat -> versi PC dan versi ringan telefon/tablet (alat/ringankan.mjs). Lepas itu naikkan VA dalam src/drone.js dan N dalam sw.js.
for s in "$@"; do P="/tmp/hlx_$s.glb"; SET=$s python3 blender.py glb "$P" >/dev/null 2>&1; (cd .. && node alat/ringankan.mjs "$P" "aset/$s.glb" "${PENUH[$s]}" | grep aset/ && node alat/ringankan.mjs "$P" "aset/$s-ringan.glb" "${RINGAN[$s]}" | grep aset/); [ "$s" != drone ] || (cd .. && node alat/ringankan.mjs "$P" aset/drone-bayang.glb .003 bayang | grep aset/); done
