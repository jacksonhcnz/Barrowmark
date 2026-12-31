#!/bin/bash
# Builds Barrowmark.apk. On Ubuntu: apt-get install aapt apksigner dalvik-exchange zipalign libandroid-23-java default-jdk
# Usage: KEYSTORE=/path/to/barrowmark.keystore KEYPASS=... android/build.sh [output.apk]
# Always use the same keystore: Android only installs an update over the old app if the signature matches. Never commit it.
set -e
here=$(cd "$(dirname "$0")" && pwd); root=$(dirname "$here"); out=$(realpath -m "${1:-$here/build/Barrowmark.apk}"); b=$here/build
jar=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
: "${KEYSTORE:?set KEYSTORE}" "${KEYPASS:?set KEYPASS}"
ver=$(sed -n "s/^const VERSION = '\([^']*\)'.*/\1/p" "$root/js/data.js")
grep -q "versionName=\"$ver\"" "$here/AndroidManifest.xml" || { echo "error: VERSION in js/data.js is $ver but AndroidManifest.xml differs (raise versionCode too)"; exit 1; }
rm -rf "$b"; mkdir -p "$b/classes" "$b/assets" "$(dirname "$out")"
cp -r "$root/index.html" "$root/js" "$b/assets/"
javac -nowarn --release 8 -cp "$jar" -d "$b/classes" "$here"/src/com/barrowmark/game/*.java
dalvik-exchange --dex --min-sdk-version=24 --output="$b/classes.dex" "$b/classes"
aapt package -f -M "$here/AndroidManifest.xml" -S "$here/res" -A "$b/assets" -I "$jar" -F "$b/raw.apk"
(cd "$b" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 "$b/raw.apk" "$b/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out "$out" "$b/aligned.apk"
apksigner verify --verbose --min-sdk-version 24 "$out" | grep -E "^Verified"
echo "$out"
