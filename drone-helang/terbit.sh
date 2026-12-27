#!/usr/bin/env bash
# Bina, cop versi dan terbitkan ke Firebase Hosting (pelan percuma). Aplikasi terbuka memuat semula sendiri bila drone di darat.
set -euo pipefail; cd "$(dirname "$0")"
[ -d node_modules ] || npm ci --silent
npm run -s bina
echo "{\"v\":\"$(date -u +%Y%m%d%H%M%S)\"}" > version.json
npx -y firebase-tools@latest deploy --only hosting,firestore --project drone-helang-x --non-interactive
