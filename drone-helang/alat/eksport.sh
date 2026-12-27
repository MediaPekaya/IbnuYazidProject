#!/usr/bin/env bash
# Eksport model Blender -> GLB termampat. guna: FON=... ./eksport.sh dok kokpit drone
set -euo pipefail; cd "$(dirname "$0")"
for s in "$@"; do SET=$s python3 blender.py glb "/tmp/hlx_$s.glb" >/dev/null 2>&1; (cd .. && npx gltf-transform meshopt "/tmp/hlx_$s.glb" "aset/$s.glb" --level medium --quantize-normal 12 2>&1 | tail -1); done
