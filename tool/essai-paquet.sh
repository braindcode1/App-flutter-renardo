#!/usr/bin/env bash
# Installe l'application d'essai (tool/essai_paquet_main.dart) sur le téléphone branché et attend son compte rendu.
#   bash tool/essai-paquet.sh <essai.apks> <bundletool.jar>
set -euo pipefail
nom=com.braindcode.renardeau.payant
java -jar "$2" install-apks --apks "$1"
adb shell pm path "$nom"
adb logcat -c
adb shell monkey -p "$nom" -c android.intent.category.LAUNCHER 1 > /dev/null
for _ in $(seq 60); do
  sleep 5
  journal=$(adb logcat -d | grep -o 'PAQUET .*' || true)
  if grep -q 'PAQUET absents' <<< "$journal"; then
    echo "$journal"
    grep -q 'PAQUET absents 0 sur' <<< "$journal"
    exit
  fi
done
adb logcat -d | grep -iE 'flutter|AndroidRuntime' | tail -40
exit 1
