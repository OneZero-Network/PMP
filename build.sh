#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
BT="${BT:-$ANDROID_HOME/build-tools/35.0.0}"
JAR="${JAR:-$ANDROID_HOME/platforms/android-35/android.jar}"
mkdir -p build/classes build/dex out
for f in assets/*.js; do node --check "$f"; done
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets build/res.zip
if [[ -n "${ECJ:-}" ]];then
 java -jar "$ECJ" -1.8 -proc:none -bootclasspath "$JAR" -d build/classes Main.java
else
 javac -source 8 -target 8 -classpath "$JAR" -d build/classes Main.java
fi
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --lib "$JAR" --min-api 24 --output build/dex $(find build/classes -name '*.class')
python3 -c "import zipfile;zipfile.ZipFile('build/base.apk','a').write('build/dex/classes.dex','classes.dex')"
"$BT/zipalign" -f 4 build/base.apk build/aligned.apk
umask 077
if [[ -n "${KEYSTORE_BASE64:-}" ]]; then
 printf '%s' "$KEYSTORE_BASE64"|base64 -d >build/ci.p12
 KEY=build/ci.p12
else
 KEY=build/local.p12
 if [[ ! -f "$KEY" ]];then
 openssl rand -hex 22 >build/pass
 keytool -genkeypair -storetype PKCS12 -keystore "$KEY" -storepass:file build/pass -alias fieldwork -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Fieldwork 2030"
 fi
 STORE_PASS=$(cat build/pass)
fi
export STORE_PASS
DEST=out/Fieldwork-2030.apk
java -jar "$BT/lib/apksigner.jar" sign --ks "$KEY" --ks-pass env:STORE_PASS --out "$DEST" build/aligned.apk
java -jar "$BT/lib/apksigner.jar" verify --verbose "$DEST"
"$BT/zipalign" -c 4 "$DEST"
"$BT/aapt" dump badging "$DEST" | head -12
