#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
if [[ -z "${ANDROID_BUILD_TOOLS:-}" ]]; then
  sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Set ANDROID_HOME or ANDROID_BUILD_TOOLS}}"
  ANDROID_BUILD_TOOLS=$(find "$sdk/build-tools" -name zipalign -type f | sort -V | tail -1 | xargs -r dirname)
fi
BT="$ANDROID_BUILD_TOOLS"
test -x "$BT/zipalign" && test -f "$BT/lib/apksigner.jar" || { echo "Install Android SDK Build Tools"; exit 1; }
if [[ ! -f assets/www/pages.json || ! -f assets/www/p/401.webp ]]; then
  python3 tools/render.py
fi
for script in assets/www/*.js; do node --check "$script"; done
node tools/test.cjs
python3 tools/package.py
"$BT/zipalign" -f 4 out/unsigned.apk out/aligned.apk
umask 077
if [[ -n "${KEYSTORE_BASE64:-}" ]]; then
  : "${STORE_PASS:?Set STORE_PASS for the keystore}"
  KEYSTORE=$(mktemp)
  trap 'rm -f "$KEYSTORE"' EXIT
  printf '%s' "$KEYSTORE_BASE64" | base64 -d > "$KEYSTORE"
elif [[ -z "${KEYSTORE:-}" ]]; then
  KEYSTORE=out/personal.p12
  if [[ ! -f "$KEYSTORE" ]]; then
    openssl rand -hex 24 > out/password
    keytool -genkeypair -storetype PKCS12 -keystore "$KEYSTORE" -storepass:file out/password -alias quest -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=PMP Quest Local'
  fi
  STORE_PASS=$(cat out/password)
fi
export STORE_PASS
target=out/PMP-Quest-4.3.apk
signer=(java -jar "$BT/lib/apksigner.jar")
"${signer[@]}" sign --ks "$KEYSTORE" --ks-pass env:STORE_PASS --out "$target" out/aligned.apk
"${signer[@]}" verify --verbose "$target"
"$BT/zipalign" -c 4 "$target"
unzip -tq "$target"
(cd out && sha256sum PMP-Quest-4.3.apk > SHA256SUMS)
ls -lh "$target"
