# Prompt Muse : publier « L'école de Riko » (version payante) sur Google Play

Muse pilote le navigateur, tu restes devant l'écran. Muse ne tape jamais un mot de passe, un code, un e-mail ou un moyen de paiement.
Ouvre d'abord tes sessions Google (Play Console) et GitHub, puis colle le texte ci-dessous.

À régler avant : les 7 amis IA rappellent des marques connues. Ils sont présentés comme « Personnages inventés, non officiels », sans logo,
mais Google ou une marque peut demander leur retrait. Le mieux est d'avoir un avis avant l'envoi.

---

```text
Tu pilotes mon navigateur pour préparer la publication de l'application Android « L'école de Riko » sur Google Play.
Je suis devant l'écran. Package : com.braindcode.renardeau.payant (c'est la version payante, à ne pas confondre avec
com.braindcode.renardeau, une autre application : n'y touche pas).

RÈGLES
- Ne tape jamais un mot de passe, un code, un e-mail, un prix ou un moyen de paiement : arrête-toi, je le fais.
- Ne clique sur aucun bouton qui publie, envoie en examen, déploie, paie ou supprime sans me montrer d'abord ce qui
  va partir et attendre mon « oui » écrit.
- N'invente rien. Si une question n'est pas prévue ici, ou si la page ne ressemble pas à la description, dis-moi ce
  que tu vois et demande-moi.
- Ne touche ni aux autres applications, ni aux utilisateurs et autorisations, ni aux paiements du compte.
- À la fin de chaque étape, dis en une ligne ce qui est fait et ce qui reste.

ÉTAPE 1 : récupérer les fichiers
Ouvre https://github.com/braindcode1/App-flutter-renardo/releases/tag/payant-latest et télécharge :
- renardeau-payant.aab (l'application, plus de 500 Mo : attends la fin du téléchargement ; c'est normal, Google compte à part le paquet de médias) ;
- play-icon.png, play-feature-graphic.png, play-phone-01 à 08.png, play-tablette-01 à 08.png.
Les textes sont ici (bouton « Raw » pour les copier), sur la branche claude/renardeau-payant :
https://github.com/braindcode1/App-flutter-renardo/tree/claude/renardeau-payant/play
(fr-FR/title.txt, fr-FR/short-description.txt, fr-FR/full-description.txt et NOTES-DE-VERSION.txt).

ÉTAPE 2 : l'application dans la console
Ouvre https://play.google.com/console et cherche com.braindcode.renardeau.payant.
- Si elle existe : ouvre-la, et dis-moi quelle version est en ligne ou en brouillon. Ne remplace rien sans mon accord.
- Si elle n'existe pas : « Créer une application ». Nom : L'école de Riko. Langue : français (France). Application (pas
  un jeu). Payante. Montre-moi les déclarations avant de les cocher, puis attends mon « oui » avant « Créer ».
  Attention : une application publiée gratuitement ne peut plus devenir payante. Vérifie bien « Payante ».
- Prix : demande-moi le prix, je le tape. Si la console réclame un profil de paiement, arrête-toi : c'est à moi.

ÉTAPE 3 : contenu de l'application (Règles > Contenu de l'application)
- Règles de confidentialité : https://renardeau-aventure-apprend.lovable.app/confidentialite (ouvre-la d'abord : elle
  doit s'afficher et parler de « L'école de Riko »).
- Accès à l'application : tout est disponible sans identifiant. Un code parental peut être créé par l'adulte dans
  l'application ; il n'y en a pas au départ.
- Annonces : non. Identifiant publicitaire : non.
- Public cible : 6-8 ans et 9-12 ans. Programme Familles : montre-moi chaque engagement avant de cocher.
- Classification du contenu : catégorie Éducation / Référence. Violence, peur, sexualité, langage grossier, drogue,
  jeux d'argent, position, achats dans l'application : non.
  Précisions, si la question est posée :
  · des leçons « Mon corps et les autres » apprennent à dire oui ou non, à se respecter et à parler à un adulte de
    confiance, sans aucune image ni contenu sexuel ;
  · on peut jouer à plusieurs, seulement sur le même Wi-Fi, avec un code et l'accord d'un parent. On n'échange que des
    phrases toutes faites : ni texte libre, ni voix, ni image, ni inconnu. Lis-moi la question avant de répondre.
- Sécurité des données : aucune donnée collectée, aucune donnée partagée. Pas de compte, pas de traceur. Le surnom,
  le jour d'anniversaire (facultatif, sans l'année) et les progrès restent dans le téléphone. Internet sert seulement à
  recevoir les vidéos, les livres et le sujet du jour.
- Liens externes : une page montre nos publications ; les boutons vers TikTok, YouTube, Instagram, Facebook et le
  magasin s'ouvrent dans une autre application, après une question réservée à l'adulte. Aucun module de ces réseaux
  n'est dans l'application. Si une question porte sur ces liens, dis-le ainsi et montre-moi la question.
- Contenu créé par une IA dans l'application : non. L'application explique ce qu'est une IA, elle n'en contient pas.
- Actualités, santé, finance, administration : non.

ÉTAPE 4 : fiche Play Store principale
- Nom, description courte, description complète : copie les fichiers de l'étape 1 sans rien changer.
- Icône : play-icon.png. Image de présentation : play-feature-graphic.png. Téléphone : play-phone-01 à 08 dans l'ordre.
  Tablettes 7 et 10 pouces : play-tablette-01 à 08 dans l'ordre, les mêmes dans les deux cases.
- Vidéo de présentation : Google accepte une seule vidéo, par un lien YouTube. Demande-moi le lien. La vidéo doit être
  publique ou non répertoriée, sans publicité, sans limite d'âge. Si je n'ai pas de lien, laisse la case vide.
- Si le menu « Play Shorts » existe (vidéos courtes debout, aujourd'hui aux États-Unis et sur invitation), dis-le-moi
  sans rien envoyer.
- Catégorie : Éducation. Site : https://renardeau-aventure-apprend.lovable.app. E-mail de contact : je le tape.
Enregistre en brouillon.

ÉTAPE 5 : la version
Tests > Tests internes > Créer une version.
- Signature Play : garde la clé gérée par Google. Importe renardeau-payant.aab.
- Si la console refuse le fichier (code de version déjà utilisé, taille, signature), copie-moi le message exact.
- Notes de version (fr-FR) : le contenu de NOTES-DE-VERSION.txt.
- Testeurs : je tape les adresses. Montre-moi les avertissements, puis attends mon « oui » avant de lancer le test interne.
J'installe alors l'application sur mon téléphone et je l'essaie avec le son.

ÉTAPE 6 : la production, seulement quand je dis « l'essai est bon »
- Si la console demande un test fermé avant la production (12 testeurs pendant 14 jours pour certains comptes
  personnels), dis-le-moi et aide-moi à le préparer.
- Sinon : Production > Créer une version > reprendre la version testée. Pays : demande-moi.
- « Vérifier la version » : note toutes les erreurs et tous les avertissements.
- Arrête-toi avant « Envoyer pour examen », montre-moi le récapitulatif et attends mon « oui ».

À LA FIN, donne-moi : le numéro de version envoyé, l'état (test interne, examen, production), les rubriques encore
incomplètes, et tous les avertissements affichés.
```

---

L'examen de Google peut prendre plusieurs jours, davantage pour une application destinée aux enfants. Les vidéos, les épisodes et les clips
s'ajoutent ensuite par le site, sans nouvelle version.
