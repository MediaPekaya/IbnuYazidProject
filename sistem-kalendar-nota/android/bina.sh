#!/usr/bin/env bash
# Bina & tandatangan KalendarNota.apk. Naikkan versionCode dalam build.gradle setiap kali.
# Perlu: ANDROID_HOME (platforms;android-35, build-tools;35.0.0), KUNCI (laluan penuh .jks), KUNCI_KATA. JANGAN commit kunci.
set -euo pipefail; cd "$(dirname "$0")"
: "${ANDROID_HOME:?}" "${KUNCI:?}" "${KUNCI_KATA:?}"; KELUAR="$(realpath -m "${1:-../apk/KalendarNota.apk}")"
mkdir -p res/raw; cp ../public/aset/bunyi/*.mp3 res/raw/
${GRADLE:-gradle} --no-daemon -q assembleRelease
cp build/outputs/apk/release/*-release.apk "$KELUAR"; "$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --print-certs "$KELUAR" | head -2; ls -la "$KELUAR"
