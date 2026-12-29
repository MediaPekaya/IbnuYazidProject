#!/usr/bin/env bash
# Bina, cop versi (version.json, index.html, sw.js) dan terbitkan ke Firebase Hosting (pelan percuma). Aplikasi terbuka mengemas kini sendiri bila drone di darat, tanpa butang.
set -euo pipefail; cd "$(dirname "$0")"
[ -d node_modules ] || npm ci --silent
npm run -s bina
V=$(date -u +%Y%m%d%H%M%S); echo "{\"v\":\"$V\"}" > version.json
sed -i "s/<meta name=\"versi\" content=\"[0-9]*\">/<meta name=\"versi\" content=\"$V\">/" index.html; grep -q "content=\"$V\"" index.html
node alat/laman.mjs
node alat/cap.mjs "$V"
npx -y firebase-tools@latest deploy --only hosting,firestore --project drone-helang-x --non-interactive
