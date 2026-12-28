#!/usr/bin/env bash
# Bina, cop versi (version.json, index.html, sw.js) dan terbitkan ke Firebase Hosting (pelan percuma). Aplikasi terbuka mengemas kini sendiri bila drone di darat, tanpa butang.
set -euo pipefail; cd "$(dirname "$0")"
[ -d node_modules ] || npm ci --silent
npm run -s bina
V=$(date -u +%Y%m%d%H%M%S); echo "{\"v\":\"$V\"}" > version.json
sed -i "s/<meta name=\"versi\" content=\"[0-9]*\">/<meta name=\"versi\" content=\"$V\">/" index.html; grep -q "content=\"$V\"" index.html
node alat/laman.mjs
A=$(find aset -type f | LC_ALL=C sort | xargs sha1sum | sha1sum | cut -c1-10); sed -i "s/^const N = '[^']*'/const N = 'helang-$A'/" sw.js; grep -q "helang-$A" sw.js
npx -y firebase-tools@latest deploy --only hosting,firestore --project drone-helang-x --non-interactive
