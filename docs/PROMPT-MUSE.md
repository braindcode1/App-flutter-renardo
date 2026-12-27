# Prompt Muse : publier « L'école de Riko » (version payante) sur Google Play

Muse pilote le navigateur, tu restes devant l'écran. Muse ne tape jamais un mot de passe, un code, un e-mail ou un moyen de paiement.
Ouvre d'abord tes sessions Google (Play Console) et GitHub, puis colle le texte ci-dessous.

À régler avant : les 7 amis IA rappellent des marques connues. Ils sont présentés comme « Personnages inventés, non officiels », sans logo,
mais Google ou une marque peut demander leur retrait. Le mieux est d'avoir un avis avant l'envoi.

---

```text
Tu pilotes mon navigateur pour préparer puis publier l'application Android « L'école de Riko » sur Google Play.
Je suis devant l'écran. Package : com.braindcode.renardeau.payant (c'est la version payante, à ne pas confondre avec
com.braindcode.renardeau, une autre application : n'y touche pas).

RÈGLES
- Ne tape jamais un mot de passe, un code, un e-mail, un prix ou un moyen de paiement : arrête-toi, je le fais.
- Ne clique sur aucun bouton qui publie, envoie en examen, déploie, paie ou supprime sans me montrer d'abord ce qui
  va partir et attendre mon « oui » écrit.
- Ne lance aucune publicité payante et n'active aucune option payante.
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
Télécharge aussi les vidéos (ouvre le lien, puis « Enregistrer la vidéo ») :
- A. VIDÉO BROCHURE, horizontale, 7 min 30 : https://renardeau-aventure-apprend.lovable.app/presentation-riko/brochure.mp4
- B. VIDÉO TIKTOK, verticale, 7 min 30 : https://renardeau-aventure-apprend.lovable.app/presentation-riko/presentation.mp4
- C. RIKO CHAQUE JOUR, verticale, 37 s : https://renardeau-aventure-apprend.lovable.app/presentation-riko/riko-chaque-jour.mp4
- D. LA BIBLIOTHÈQUE, verticale, 1 min : https://renardeau-aventure-apprend.lovable.app/bibliotheque-riko/presentation.mp4

ÉTAPE 1 BIS : publier les vidéos
1. YouTube : ouvre https://studio.youtube.com sur la chaîne « L'école de Riko » (@lecolederiko). Vérifie le nom de la chaîne.
   Mets en ligne A, B, C et D. Visibilité : publique. Aucune limite d'âge. Aucune monétisation ni publicité.
   Public : YouTube demande si la vidéo est « conçue pour les enfants ». Lis-moi la question, c'est moi qui réponds.
   Si YouTube signale un droit d'auteur, arrête-toi et montre-le-moi.
   - A, titre : L'école de Riko : visite complète de l'application (CP à la 6e)
   - B, titre : L'école de Riko : une journée dans l'application
   - C, titre : Riko chaque jour : un nouveau sujet chaque matin
   - D, titre : La bibliothèque de Riko : plus de 1 500 livres pour enfants
   Description des quatre : « L'école de Riko, l'application pour apprendre en jouant du CP à la 6e : 765 leçons, 220 jeux et
   plus de 1 500 livres. Sans publicité, sans abonnement, sans compte. Une classe comprise, les autres en option. » puis, à la ligne :
   https://play.google.com/store/apps/details?id=com.braindcode.renardeau.payant (seulement si cette page s'ouvre ; sinon,
   ajoute le lien après la publication) et https://renardeau-aventure-apprend.lovable.app
   Donne-moi les quatre liens YouTube : A et B servent à l'étape 4.
2. TikTok : ouvre https://www.tiktok.com/tiktokstudio/upload sur mon compte (@michael.kebailali2, ou son nouveau nom).
   Mets en ligne B. Si TikTok refuse la durée, dis-le-moi et mets C à la place.
   Légende : « Bienvenue à L'école de Riko ! Des leçons, des jeux et des livres, du CP à la 6e. 🐰
   #ecole #primaire #apprendreenjouant #parents #lecture »
3. YouTube et TikTok demandent si la vidéo contient des éléments créés par IA (voix, images) : lis-moi la question, je réponds.
4. Avant chaque clic sur « Publier », montre-moi la vidéo, le titre et le compte, et attends mon « oui ».

ÉTAPE 2 : l'application dans la console
Ouvre https://play.google.com/console et cherche com.braindcode.renardeau.payant.
- Si elle existe : ouvre-la, et dis-moi quelle version est en ligne ou en brouillon. Ne remplace rien sans mon accord.
- Si elle n'existe pas : « Créer une application ». Nom : L'école de Riko. Langue : français (France). Application (pas
  un jeu). Payante. Montre-moi les déclarations avant de les cocher, puis attends mon « oui » avant « Créer ».
  Attention : une application publiée gratuitement ne peut plus devenir payante. Vérifie bien « Payante ».
- Pays : voir l'étape 4 BIS.
- Prix : demande-moi le prix, je le tape. Si la console réclame un profil de paiement, arrête-toi : c'est à moi.

ÉTAPE 2 BIS : les classes et les enfants à débloquer (Monétiser avec Play > Produits > Produits ponctuels)
L'application s'achète 9,90 € et comprend un enfant et une classe. Le reste se paie une seule fois : 9 produits.
La console n'accepte ces produits qu'après l'envoi d'un fichier .aab qui contient la facturation Google : si elle le
réclame, fais d'abord l'étape 5 (test interne), puis reviens ici.
- Si la console réclame un profil de paiement ou un compte marchand, arrête-toi : c'est à moi.
- Crée ces 9 produits. L'identifiant doit être recopié exactement : il ne se change plus jamais et ne se réutilise pas.
  Pour chacun : option d'achat « Acheter » (jamais « Louer »), quantité multiple désactivée, compatible avec les anciennes
  versions de la facturation si la case existe.
  Prix : 14,90 € TTC pour chacun. Je tape le premier prix, tu me montres les 8 autres avant de les enregistrer.

  Identifiant      | Nom                       | Description
  classe_cp        | La classe de CP           | Toutes les leçons, les quiz et les jeux du CP, pour toute la famille.
  classe_ce1       | La classe de CE1          | Toutes les leçons, les quiz et les jeux du CE1, pour toute la famille.
  classe_ce2       | La classe de CE2          | Toutes les leçons, les quiz et les jeux du CE2, pour toute la famille.
  classe_cm1       | La classe de CM1          | Toutes les leçons, les quiz et les jeux du CM1, pour toute la famille.
  classe_cm2       | Le CM2, et la 6e offerte  | Les leçons, les quiz et les jeux du CM2 et de la sixième, pour toute la famille.
  classe_sixieme   | La classe de 6e           | Toutes les leçons, les quiz et les jeux de la sixième, pour toute la famille.
  enfant_2         | Un 2e enfant              | Sa progression à lui, et sa première classe offerte.
  enfant_3         | Un 3e enfant              | Sa progression à lui, et sa première classe offerte.
  enfant_4         | Un 4e enfant              | Sa progression à lui, et sa première classe offerte.

- Pays : les mêmes que l'application. Montre-moi les prix convertis avant d'enregistrer. Un prix plus doux au Maghreb et en
  Afrique : demande-moi.
- Si la console demande une catégorie de taxe, une adresse ou une déclaration, lis-moi la question.
- À mon « oui », active les 9 produits. Un produit qui n'est pas « Actif » n'apparaît pas dans l'application.
- Essai sans payer : Paramètres > Tests de licence. Je tape l'adresse du compte de mon téléphone. Réponse : LICENSED.
- Essai à faire avec moi, avec l'application installée depuis le lien de test interne (jamais depuis le fichier APK de GitHub :
  les achats n'y marchent pas) : Espace Parents > « Classes et enfants à ajouter ».
  1. les 9 prix s'affichent ; 2. j'achète le CM2 avec la carte de test : l'animation et le film se lancent, le CM2 ET la 6e
  s'ouvrent ; 3. j'ajoute un 2e enfant : il choisit sa première classe, offerte ; 4. je désinstalle, je réinstalle, je
  touche « Retrouver mes achats » : tout revient. Note ce qui ne marche pas.
- Anciens acheteurs : une application déjà utilisée reste complète après la mise à jour. Si l'un d'eux change de téléphone et
  ne retrouve pas tout, propose-moi de lui offrir des codes promotionnels de ces produits (Monétiser > Promotions).
- Il est interdit de pousser un enfant à acheter. Dans l'application, l'enfant ne voit aucun prix : la page est derrière la
  question réservée aux adultes. Si la console pose une question là-dessus, dis-le ainsi.

ÉTAPE 3 : contenu de l'application (Règles > Contenu de l'application)
- Règles de confidentialité : https://renardeau-aventure-apprend.lovable.app/confidentialite (ouvre-la d'abord : elle
  doit s'afficher et parler de « L'école de Riko »).
- Accès à l'application : tout est disponible sans identifiant. Un code parental peut être créé par l'adulte dans
  l'application ; il n'y en a pas au départ.
- Annonces : non. Identifiant publicitaire : non. Achats intégrés : oui, 9 produits à paiement unique, sans abonnement.
- Public cible : 6-8 ans et 9-12 ans. Programme Familles : montre-moi chaque engagement avant de cocher.
- Classification du contenu : catégorie Éducation / Référence. Violence, peur, sexualité, langage grossier, drogue,
  jeux d'argent, position : non. Achats dans l'application : OUI (voir l'étape 2 BIS).
  Précisions, si la question est posée :
  · des leçons « Mon corps et les autres » apprennent à dire oui ou non, à se respecter et à parler à un adulte de
    confiance, sans aucune image ni contenu sexuel ;
  · on peut jouer à plusieurs, seulement sur le même Wi-Fi, avec un code et l'accord d'un parent. On n'échange que des
    phrases toutes faites : ni texte libre, ni voix, ni image, ni inconnu. Lis-moi la question avant de répondre.
- Sécurité des données : aucune donnée collectée, aucune donnée partagée. Pas de compte, pas de traceur. Le surnom,
  le jour d'anniversaire (facultatif, sans l'année) et les progrès restent dans le téléphone. Internet sert seulement à
  recevoir les vidéos, les livres et le sujet du jour. Les achats passent par Google Play : l'application ne garde que la liste
  des classes ouvertes, sur l'appareil. Si la question « historique d'achats » est posée, lis-la-moi.
- Liens externes : une page montre nos publications ; les boutons vers TikTok, YouTube, Instagram, Facebook et le
  magasin s'ouvrent dans une autre application, après une question réservée à l'adulte. Aucun module de ces réseaux
  n'est dans l'application. Si une question porte sur ces liens, dis-le ainsi et montre-moi la question.
- IA : l'application ne contient aucune IA et ne génère rien ; elle explique seulement ce qu'est une IA. En revanche, des
  voix et des images ont été préparées avec des outils d'IA. Si une question porte là-dessus, montre-la-moi.
- Actualités, santé, finance, administration : non.

ÉTAPE 4 : fiche Play Store principale
- Nom, description courte, description complète : copie les fichiers de l'étape 1 sans rien changer.
- Icône : play-icon.png. Image de présentation : play-feature-graphic.png. Téléphone : play-phone-01 à 08 dans l'ordre.
  Tablettes 7 et 10 pouces : play-tablette-01 à 08 dans l'ordre, les mêmes dans les deux cases.
- Vidéo de présentation : Google accepte une seule vidéo par fiche, par un lien YouTube. Mets la vidéo A (brochure).
  La vidéo B (TikTok) va sur la fiche « français (Canada) », juste en dessous : les deux seront ainsi sur Google Play.
- Texte alternatif des images, si la console le propose, dans l'ordre :
  Téléphone : 1 L'accueil de Riko et le parcours du jour · 2 Une leçon en vidéo avec Riko · 3 Un jeu pour retenir la leçon ·
  4 La bibliothèque et ses livres pour enfants · 5 Riko explore le monde de la Terre · 6 L'album des cartes gagnées ·
  7 Le sujet du jour de Riko · 8 L'espace parents et les progrès de l'enfant.
  Tablette : 1 Un livre lu à voix haute · 2 L'atelier pour apprendre à lire · 3 Les dessins animés de Riko · 4 Un match de
  football à la récré · 5 L'auto-école pour apprendre la route · 6 Des jeux à imprimer et à fabriquer · 7 La cantine et ses
  recettes · 8 Les fêtes du monde.
- Traductions : ajoute « français (Canada) – fr-CA » avec les mêmes textes et les mêmes images, et la vidéo B.
  N'ajoute pas d'autre langue : l'application parle français.
- Si le menu « Play Shorts » existe (vidéos courtes debout, aujourd'hui aux États-Unis et sur invitation), dis-le-moi
  sans rien envoyer.
- Balises (5 au maximum) : choisis dans la liste de Google celles qui décrivent vraiment l'application, par exemple
  éducation, apprentissage pour enfants, lecture, mathématiques, jeux éducatifs. Montre-moi les cinq avant d'enregistrer.
- Catégorie : Éducation. Site : https://renardeau-aventure-apprend.lovable.app. E-mail de contact : je le tape.
Enregistre en brouillon.

ÉTAPE 4 BIS : les pays francophones (Production > Pays et régions)
Coche ces 30 pays. Google y accepte les applications payantes (liste officielle, version 2026/01) :
- Europe : France, Belgique, Suisse, Luxembourg, Monaco.
- Amérique : Canada, Haïti.
- Maghreb et Proche-Orient : Maroc, Algérie, Tunisie, Liban.
- Afrique : Bénin, Burkina Faso, Cameroun, Comores, Congo-Brazzaville, Congo-Kinshasa, Côte d'Ivoire, Djibouti, Gabon,
  Guinée, Mali, Maurice, Niger, Rwanda, Sénégal, Seychelles, Tchad, Togo.
- Océanie : Vanuatu.
Coche aussi « Reste du monde » : c'est la seule façon d'avoir Madagascar, Burundi, Mauritanie, République centrafricaine,
Guinée équatoriale et Andorre. Cette case ajoute aussi une vingtaine d'autres petits pays : montre-la-moi avant de cocher.
La Guadeloupe, la Martinique, la Guyane, La Réunion, la Polynésie et la Nouvelle-Calédonie n'ont pas de case à part dans
cette liste : si tu en vois une, coche-la.
Si un pays manque ou réclame une obligation (impôts, identité du vendeur, avis officiel), n'invente rien : note-le.
Prix par pays : pars du prix que je tape en euros, laisse Google convertir, puis montre-moi le tableau. Demande-moi si je
veux un prix plus doux au Maghreb et en Afrique.
Active la distribution sur tablettes et Chromebook si la console la propose, sauf si elle affiche une incompatibilité.

ÉTAPE 5 : la version
Tests > Tests internes > Créer une version.
- Signature Play : garde la clé gérée par Google. Importe renardeau-payant.aab.
- Si la console refuse le fichier (code de version déjà utilisé, taille, signature), copie-moi le message exact.
- Notes de version (fr-FR) : le contenu de NOTES-DE-VERSION.txt.
- Testeurs : je tape les adresses. Montre-moi les avertissements, puis attends mon « oui » avant de lancer le test interne.
J'installe alors l'application sur mon téléphone et je l'essaie avec le son.

ÉTAPE 6 : publier, quand je dis « l'essai est bon »
- Si la console demande un test fermé avant la production (comptes personnels créés après le 13 novembre 2023 : 12 testeurs
  inscrits 14 jours de suite), dis-le-moi, prépare ce test, puis arrête-toi : on ne peut pas passer outre.
- Sinon : Production > Créer une version > reprendre la version testée, avec les pays de l'étape 4 BIS.
- « Vérifier la version » : corrige ce que ce prompt prévoit, montre-moi le reste (erreurs et avertissements).
- Publication gérée : laisse-la désactivée, pour que l'application sorte dès que Google l'accepte.
- Montre-moi le récapitulatif. À mon « oui », clique sur « Envoyer pour examen » : l'application est alors publiée après
  l'accord de Google.

ÉTAPE 7 : la visibilité (le jour de la sortie, puis chaque mois)
Le jour de la sortie :
- Ouvre la page du magasin et vérifie : titre, 8 images, vidéo, prix, pays. Ajoute son lien sous les vidéos YouTube.
- « Approuvé par les enseignants » : il n'y a pas de formulaire connu. Google choisit parmi les applications dont le public
  cible comprend des enfants. Vérifie seulement que l'étape 3 est complète, et dis-moi si la console en parle.
- Codes promotionnels (Monétiser > Promotions) : 500 par trimestre au maximum pour une application payante. Propose-moi un
  premier lot de 50 pour des enseignants et des parents. N'offre jamais un code contre un avis ou une note.
- Avis : montre-moi chaque nouvel avis avec une réponse polie et courte. Je dis « oui » avant l'envoi. Jamais d'info privée.
- Liens de suivi : crée une URL de campagne par source (tiktok, youtube, instagram, facebook, site) et donne-les-moi.
Après deux à quatre semaines, dès qu'il y a assez de visites :
- Rapport d'acquisition : donne-moi les 10 recherches qui amènent le plus de monde et le taux d'installation par pays.
- Fiches personnalisées (50 au maximum) : propose-m'en trois, par mots recherchés, si ces mots amènent du monde :
  « apprendre à lire », « jeux éducatifs CP CE1 », « leçons CM1 CM2 ». Mets en premier l'image qui correspond.
- Tests A/B de la fiche : un seul changement à la fois. D'abord l'image 1, puis l'icône, puis la description courte.
  Laisse tourner au moins 7 jours et montre-moi le résultat avant d'appliquer.
- Promotion de prix (application payante) : 10 % au moins, 1 à 14 jours, 30 jours entre deux promotions. Propose-moi la
  rentrée et Noël. Je décide.
- Contenus promotionnels : si le menu existe pour cette application, dis-le-moi, sinon passe.
- Android Vitals : signale-moi les plantages et les blocages au-dessus des seuils affichés par Google.
Interdit, Google peut retirer l'application : faux avis, avis achetés, listes de mots-clés, « n° 1 », « meilleure
application », prix ou promotion dans le titre, l'icône ou les images, émojis dans le titre, noms d'autres marques.

À LA FIN, donne-moi : le numéro de version envoyé, l'état (test interne, examen, production), les pays ouverts, les liens
YouTube et TikTok, les rubriques encore incomplètes, et tous les avertissements affichés.
```

---

L'examen de Google peut prendre plusieurs jours, davantage pour une application destinée aux enfants. Les vidéos, les épisodes et les clips
s'ajoutent ensuite par le site, sans nouvelle version.
