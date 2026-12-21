# Prompt Muse — première publication de Renardeau sur Google Play

À coller dans Muse (agent qui pilote le navigateur). Muse fait les clics ; **l'humain reste devant l'écran** et
tape lui-même tout ce qui est secret (mots de passe, codes 2FA, clé JSON). Aucun secret n'est écrit dans ce prompt.

Avant de lancer Muse :
1. Publie le site Lovable « Ateliers de Renardeau » (bouton Publier de l'éditeur) pour que la page
   https://renardeau-atelier-reservations.lovable.app/confidentialite-application soit en ligne.
2. Sur ton ordinateur : `./tool/creer-cle.sh` (crée la clé d'envoi et pose les 4 secrets GitHub avec `gh`, sans
   rien afficher). Sans `gh`, Muse t'ouvrira la page des secrets à l'étape 1 et tu colleras les valeurs toi-même.
3. Fusionne la PR sur `main` : la CI publie `renardeau.aab` dans la pré-version `app-latest`.
4. Donne à Muse le fichier `kit-muse-renardeau.zip` (textes, icône, image de présentation, 8 captures,
   `FICHE-A-REMPLIR.md`). Il ne contient aucun secret.

Compte de test : il n'y en a pas, et il n'en faut pas. L'application n'a ni connexion ni compte ; la réponse
à donner à Google est « Toutes les fonctionnalités sont disponibles sans accès spécial ». N'écris jamais
d'e-mail ni de mot de passe dans un prompt : les adresses des testeurs, tu les tapes toi-même.

---

```text
Tu pilotes mon navigateur pour créer la fiche Google Play de l'application « Renardeau » et préparer sa
première version en TEST INTERNE. Je suis devant l'écran.

RÈGLES
- Ne saisis jamais un mot de passe, un code de validation, une clé ou un moyen de paiement : arrête-toi et
  demande-moi de le taper moi-même.
- Ne clique sur aucun bouton qui publie, envoie en examen, déploie, paie ou supprime sans me montrer d'abord
  ce qui va partir et attendre mon « oui » écrit. Boutons concernés : « Envoyer pour examen », « Publier »,
  « Lancer le déploiement », « Enregistrer et publier », « Supprimer », tout paiement.
- N'invente aucune information (adresse, numéro, site, âge) : si un champ n'est pas couvert ci-dessous,
  demande-moi.
- Si une page ne ressemble pas à ce qui est décrit (Google change souvent la console), décris ce que tu vois
  et demande-moi quoi faire, sans improviser.
- À la fin de chaque étape, dis en une ligne ce qui est fait et ce qui reste.

ÉTAPE 1 — Vérifier les secrets GitHub (lecture seule)
Ouvre https://github.com/braindcode1/App-flutter-renardo/settings/secrets/actions et vérifie que ces quatre
noms existent : ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_PASSWORD, ANDROID_KEY_ALIAS.
S'il en manque un, arrête-toi et dis-moi de lancer ./tool/creer-cle.sh. Si je te réponds que je préfère les
coller à la main, clique sur « New repository secret », écris seulement le NOM du secret, puis laisse-moi
coller la valeur et cliquer sur « Add secret » : tu ne lis, ne saisis et ne copies jamais une valeur.
Ouvre ensuite https://github.com/braindcode1/App-flutter-renardo/releases/tag/app-latest et vérifie que le
fichier renardeau.aab est présent. Télécharge renardeau.aab dans le dossier Téléchargements. Les textes et les
images sont dans le dossier kit-muse-renardeau que je t'ai fourni (dézippé) : suis FICHE-A-REMPLIR.md.

ÉTAPE 2 — Créer l'application
Ouvre https://play.google.com/console et choisis le compte développeur BraindCode. « Créer une application » :
- Nom : Renardeau : l'IA des enfants
- Langue par défaut : Français (France) – fr-FR
- Application (pas jeu) — Gratuite
- Coche les deux déclarations (règles du programme pour les développeurs, lois sur l'exportation) après me
  les avoir montrées.
Montre-moi le récapitulatif avant de cliquer sur « Créer l'application ».

ÉTAPE 3 — Contenu de l'application (menu « Règles > Contenu de l'application »)
- Politique de confidentialité : https://renardeau-atelier-reservations.lovable.app/confidentialite-application
  (ouvre d'abord cette adresse dans un onglet : si la page ne s'affiche pas, arrête-toi et dis-moi de
  publier le site).
- Accès aux applications : « Toutes les fonctionnalités sont disponibles sans accès spécial ».
- Annonces : « Non, mon application ne contient pas d'annonces ».
- Classification du contenu : catégorie « Éducation / Référence » ; réponds « Non » à toutes les questions
  (violence, sexualité, langage, substances, jeux d'argent, partage de position, achats, échanges entre
  utilisateurs). Montre-moi le résultat avant d'envoyer.
- Public cible : 6-8 ans et 9-12 ans. L'application s'adresse aux enfants : accepte le programme
  « Conçu pour les familles » s'il est proposé, et montre-moi chaque engagement avant de cocher.
- Sécurité des données : « L'application ne collecte ni ne partage aucune donnée utilisateur ».
  (Vrai : pas de compte, pas de traceur ; les étoiles et le surnom restent sur l'appareil.)
- Application d'actualités : Non. Santé : aucune fonctionnalité. Finance : aucune. Administration : Non.
- Identifiant publicitaire : l'application n'utilise pas d'identifiant publicitaire.

ÉTAPE 4 — Fiche Play Store (menu « Développer > Fiche Play Store principale »)
- Nom, description courte et description complète : copie-les depuis les fichiers du kit
  textes/titre.txt, textes/description-courte.txt, textes/description-complete.txt, sans rien changer.
- Icône : images/icone-512.png. Image de présentation : images/image-de-presentation-1024x500.png.
  Captures téléphone : les 8 fichiers de images/captures-telephone/, dans l'ordre des numéros.
- Catégorie : Éducation. Coordonnées : demande-moi l'e-mail de contact à afficher et le site
  (https://renardeau-atelier-reservations.lovable.app).
Enregistre comme brouillon. Ne l'envoie pas en examen.

ÉTAPE 5 — Test interne
Menu « Tester > Tests internes » > « Créer une release ».
- Signature d'application Play : accepte la clé gérée par Google (choix par défaut).
- Importe renardeau.aab.
- Nom de la release : laisse le numéro proposé. Notes de version (fr-FR) :
  « Première version : 41 activités, 22 jeux 3D avec Renardeau, voix et musique, espace parents. »
- Testeurs : demande-moi la liste d'e-mails (ou le groupe Google) à ajouter.
Montre-moi les avertissements de la console. Arrête-toi avant « Lancer le déploiement en test interne » et
attends mon « oui ».

ÉTAPE 6 — Donner accès au compte de service (pour les mises à jour par le MCP ReleaseSync)
Menu « Utilisateurs et autorisations » > « Inviter de nouveaux utilisateurs ».
- Adresse e-mail : demande-moi l'adresse du compte de service ReleaseSync (elle finit par
  .iam.gserviceaccount.com, je la copie depuis mon coffre) ; ne la devine pas.
- Autorisations pour l'application Renardeau uniquement : « Gérer les releases de test », « Publier en
  production, exclure des appareils et utiliser la signature d'application Play », « Gérer la présence sur
  le Play Store ». Aucune autorisation financière, aucune autorisation sur les autres applications.
Montre-moi le récapitulatif avant « Inviter l'utilisateur ».

FIN
Ne publie rien en production. Donne-moi : l'identifiant du package (attendu : com.braindcode.renardeau), l'état de la release interne,
la liste des sections de « Contenu de l'application » encore incomplètes, et tout avertissement affiché.
```

---

## Après Muse : les mises à jour par le MCP (ReleaseSync)

Une fois l'application créée et le compte de service invité, Claude peut faire le reste, toujours en deux temps
(aperçu, accord, puis envoi) :

1. `register_app` : `packageName: com.braindcode.renardeau`, `name: Renardeau`, `githubRepo:
   braindcode1/app-flutter-renardo`, `githubTag: app-latest`, `githubAsset: renardeau.aab`.
2. `google_play_publish_release` avec `dryRun: true` (piste `internal`) → montrer le résultat → accord →
   `dryRun: false`.
3. `google_play_update_listing` et `google_play_upload_images` pour la fiche, mêmes règles.
4. `google_play_promote_release` (interne → fermé → production) quand les tests sont bons.

À savoir : Google impose aux **nouveaux comptes développeur personnels** un test fermé avec au moins 12 testeurs
pendant 14 jours avant la production. Le nom de package `com.braindcode.renardeau` est définitif une fois publié.
