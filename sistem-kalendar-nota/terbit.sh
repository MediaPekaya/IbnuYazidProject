#!/usr/bin/env bash
# Cop versi baharu sebelum deploy. Aplikasi pengguna semak version.json setiap 30 saat dan memuat versi baharu sendiri.
# Selepas ini: deploy "hosting" (dan "firestore" jika rules berubah) ke projek Firebase kalendar-nota-bayu.
# Setiap keluaran mesti ada makluman formal baharu dalam public/kemas-kini.json. Pembetulan kecil keluaran yang sama: ./terbit.sh --senyap
# Jika APK berubah: commit dan push ke `main` dahulu, `NODE_USE_ENV_PROXY=1 node alat/apk-json.mjs --semak-main`, baru deploy hosting.
# Selepas deploy hosting: NODE_USE_ENV_PROXY=1 node alat/maklum.mjs (push makluman ke semua peranti).
set -euo pipefail; cd "$(dirname "$0")"; [ "${1:-}" = --senyap ] || NODE_USE_ENV_PROXY=1 node alat/maklum.mjs --semak; V=$(date -u +%Y%m%d%H%M%S)
for f in public/js/*.js public/api/*.js public/sw.js; do node --check --input-type=module < "$f"; done
node alat/apk-json.mjs
sed -i -E "0,/<html lang=\"en\" data-v=\"[^\"]*\"/s//<html lang=\"en\" data-v=\"$V\"/" public/index.html; echo "{\"v\":\"$V\"}" > public/version.json; echo "Versi $V"
