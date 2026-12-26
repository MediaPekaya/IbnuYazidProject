#!/usr/bin/env bash
# Bina, cop versi baharu dan terbitkan ke Firebase Hosting. Aplikasi yang dipasang muat semula sendiri.
set -euo pipefail; cd "$(dirname "$0")"
[ -d node_modules ] || npm ci --silent
npm run -s bina
echo "{\"v\":\"$(date -u +%Y%m%d%H%M%S)\"}" > version.json
npx -y firebase-tools@latest deploy --only functions,hosting,firestore --project genius-digital-hq --non-interactive
