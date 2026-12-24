#!/usr/bin/env bash
# Bina & tandatangan KalendarNota.apk tanpa Gradle.
# Perlu: ANDROID_SDK (platforms;android-35, build-tools;35.0.0), KUNCI (fail .jks), KUNCI_KATA. JANGAN commit kunci.
set -euo pipefail; cd "$(dirname "$0")"
: "${ANDROID_SDK:?}" "${KUNCI:?}" "${KUNCI_KATA:?}"; BT="$ANDROID_SDK/build-tools/35.0.0"; JAR="$ANDROID_SDK/platforms/android-35/android.jar"; O=$(mktemp -d); KELUAR="${1:-KalendarNota.apk}"
cp ../public/aset/bunyi/*.mp3 res/raw/
"$BT/aapt2" compile --dir res -o "$O/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java "$O/gen" -o "$O/a.apk" "$O/res.zip" --auto-add-overlay
mkdir "$O/kelas"; javac -nowarn -source 17 -target 17 -classpath "$JAR" -d "$O/kelas" $(find src "$O/gen" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$O" $(find "$O/kelas" -name '*.class')
(cd "$O" && zip -q a.apk classes.dex); "$BT/zipalign" -f -P 16 4 "$O/a.apk" "$O/b.apk"
"$BT/apksigner" sign --ks "$KUNCI" --ks-pass env:KUNCI_KATA --out "$KELUAR" "$O/b.apk"; "$BT/apksigner" verify --print-certs "$KELUAR" | head -2; rm -rf "$O"; ls -la "$KELUAR"
