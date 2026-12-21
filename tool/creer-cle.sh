#!/usr/bin/env bash
# Crée la clé d'envoi Google Play et l'enregistre dans les secrets GitHub du dépôt.
# À lancer UNE fois, sur l'ordinateur de la personne responsable de l'application (jamais dans une CI,
# jamais dans une conversation). Les mots de passe ne sont ni affichés ni écrits dans le dépôt.
#   ./tool/creer-cle.sh            → crée ~/cles/renardeau-upload.jks et pose les 4 secrets avec `gh`
# Besoin de : keytool (Java), openssl, gh (connecté : `gh auth login`).
set -euo pipefail
DEPOT="${DEPOT:-braindcode1/app-flutter-renardo}"
DOSSIER="${DOSSIER:-$HOME/cles}"
CLE="$DOSSIER/renardeau-upload.jks"
ALIAS="upload"
mkdir -p "$DOSSIER" && chmod 700 "$DOSSIER"
if [ -e "$CLE" ]; then echo "La clé existe déjà : $CLE (rien n'est écrasé)." >&2; exit 1; fi
MDP="$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-24)"
keytool -genkeypair -v -keystore "$CLE" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 \
  -alias "$ALIAS" -storepass "$MDP" -keypass "$MDP" \
  -dname "CN=Renardeau, O=BraindCode, C=FR" >/dev/null
chmod 600 "$CLE"
printf '%s' "$MDP" > "$DOSSIER/renardeau-upload.motdepasse" && chmod 600 "$DOSSIER/renardeau-upload.motdepasse"
base64 < "$CLE" | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64 --repo "$DEPOT"
printf '%s' "$MDP"   | gh secret set ANDROID_KEYSTORE_PASSWORD --repo "$DEPOT"
printf '%s' "$MDP"   | gh secret set ANDROID_KEY_PASSWORD --repo "$DEPOT"
printf '%s' "$ALIAS" | gh secret set ANDROID_KEY_ALIAS --repo "$DEPOT"
echo "Clé créée : $CLE"
echo "Mot de passe : $DOSSIER/renardeau-upload.motdepasse (à ranger dans un gestionnaire de mots de passe)."
echo "4 secrets posés sur $DEPOT. SAUVEGARDE la clé : sans elle, plus aucune mise à jour possible"
echo "(sauf demande de réinitialisation de la clé d'envoi à Google)."
echo "Empreinte SHA-1 de la clé d'envoi :"
keytool -list -v -keystore "$CLE" -alias "$ALIAS" -storepass "$MDP" 2>/dev/null | grep -m1 'SHA1:' || true
