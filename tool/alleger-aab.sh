#!/usr/bin/env bash
# Retire les symboles de débogage d'un .aab, les range dans un zip, puis signe de nouveau le bundle.
#   MAGASIN=… CLE=… ALIAS=… bash tool/alleger-aab.sh <bundle.aab> <cle.jks> <symboles.zip>
set -euo pipefail
aab=$1 jks=$2 symboles=$3 dossier=BUNDLE-METADATA/com.android.tools.build.debugsymbols
if unzip -Z1 "$aab" | grep -q "^$dossier/"; then
  zip -q "$aab" "$dossier/*" --copy --out "$symboles"
  zip -qd "$aab" "$dossier/*"
fi
zip -qd "$aab" 'META-INF/MANIFEST.MF' 'META-INF/*.SF' 'META-INF/*.RSA' 'META-INF/*.EC' 'META-INF/*.DSA' || true
# jarsigner réécrit les flux Deflate : signer d'abord puis optimiser les octets ZIP.
# Les signatures JAR portent sur les contenus décompressés et sont revérifiées.
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$jks" -storepass:env MAGASIN -keypass:env CLE "$aab" "$ALIAS" > /dev/null
python3 "$(dirname "$0")/recompresser-aab.py" "$aab" --signe
jarsigner -verify "$aab" | grep -q '^jar verified'
ls -l "$aab" "$symboles"
