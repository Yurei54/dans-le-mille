#!/bin/bash
# Construit l'appli Android. La cle de signature (key.jks) n'est PAS dans ce depot : la garder a part.
set -e
cd "$(dirname "$0")"; P=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; K=${CLE:-key.jks}; rm -rf out gen; mkdir -p out/c gen
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I $P
javac -nowarn --release 8 -cp $P:stubs -d out/c gen/fr/flechettes/app/R.java src/fr/flechettes/app/*.java 2>&1 | grep -v -E 'warning|Picked|^$|Note' || true
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/c 2>&1 | grep -v Picked || true
aapt package -f -M AndroidManifest.xml -S res -A assets -I $P -F out/u.apk
(cd out && zip -q u.apk classes.dex); zipalign -f 4 out/u.apk out/a.apk
apksigner sign --ks "$K" --ks-pass pass:"${CLE_MDP:?mot de passe de la cle}" --min-sdk-version 26 --out dans-le-mille.apk out/a.apk 2>&1 | grep -v Picked || true
