#!/usr/bin/env bash
# Bina dan tandatangan HelangX.apk. Aplikasi memuat laman langsung, jadi APK hanya perlu dibina semula bila kod dalam folder ini berubah (naikkan versionCode).
# Perlu: ANDROID_HOME (platforms;android-35, build-tools;35.0.0), KUNCI (laluan penuh .jks), KUNCI_KATA. JANGAN commit kunci.
set -euo pipefail; cd "$(dirname "$0")"
: "${ANDROID_HOME:?}" "${KUNCI:?}" "${KUNCI_KATA:?}"; KELUAR="$(realpath -m "${1:-../apk/HelangX.apk}")"
${GRADLE:-gradle} --no-daemon -q assembleRelease
cp build/outputs/apk/release/*-release.apk "$KELUAR"; "$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --print-certs "$KELUAR" | head -2; ls -la "$KELUAR"
