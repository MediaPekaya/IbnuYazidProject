#!/usr/bin/env bash
# Cop versi baharu sebelum deploy. Aplikasi pengguna semak version.json setiap 30 saat dan memuat versi baharu sendiri.
# Selepas ini: deploy "hosting" (dan "firestore" jika rules berubah) ke projek Firebase kalendar-nota-bayu.
set -euo pipefail; cd "$(dirname "$0")"; V=$(date -u +%Y%m%d%H%M%S)
for f in public/js/*.js public/sw.js; do node --check --input-type=module < "$f"; done
sed -i -E "0,/<html lang=\"ms\" data-v=\"[^\"]*\"/s//<html lang=\"ms\" data-v=\"$V\"/" public/index.html; echo "{\"v\":\"$V\"}" > public/version.json; echo "Versi $V"
