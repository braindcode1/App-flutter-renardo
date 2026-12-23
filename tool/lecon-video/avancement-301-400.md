# Avancement des vidéos 301 à 400

Mis à jour le 23/12/2026 : voix et montage 326 à 349 terminés (voir le plan à jour en bas).

- **Crédits ElevenLabs** : compte « starter » (40 000 par mois, remise MCP de 50 % jusqu'au 31/12/2026, aucun crédit ajouté). Environ 0,5 crédit par caractère, soit environ 540 crédits par leçon. Solde partagé avec la session 201-300 : environ 13 000 crédits restants à 13 h 50. Le compte se recharge le 22/01/2027. Il manque environ 30 000 crédits pour finir les 100 leçons.
- **Flow ElevenLabs** : uiLsOQj26hT0Ev0yezqx (« Renardeau, voix 301 à 400 »).
- **Voix faites** : 301 à 325 (une génération par scène, aucune relance). Les ids de chaque voix sont dans les commits.
- **Scénarios relus** : 301 à 400 (tous en statut « relu »). Corrections : 305 s8 (vêtements absents de l'explication), 306 s8 (« de gauche à droite »), 314 s1, s4 et s8, 315 s6.
- **Images réutilisées** (au lieu d'être refaites) : 302-campagne et 303-campagne ← 38-campagne ; 303-ville et 307-ville ← 38-ville ; 304-littoral ← 38-littoral ; 315-robinet ← 256-robinet ; 316-drapeau-europe ← 67-drapeau-europe (12 étoiles comptées) ; 320-sablier ← 43-sablier ; 342-course ← 209-course ; 346-dormir ← 88-dormir.
- **Images du lot 7** : 249 images demandées à Lovable le 22/12 à 13 h 41 (message umsg_01maezrf6keqj8wpef4re0ddx9). Consignes ajoutées dans le message : leçon 317, aucun animal ne regarde le Soleil ; leçon 327, la chouette ne regarde pas le Soleil au télescope ; 8 planètes ; pour 315 et 316, un puzzle de formes simples si la carte ne peut pas être juste.
- **Lot 7 reçu** : 249 images téléchargées, toutes regardées, 245 acceptées et placées.
- **Images refusées (lot 7, à refaire en -v2 après le lot 8)** : 327-systeme-solaire (visages sur le Soleil et les planètes) ; 335-route-inondee (une voiture roule dans l'eau : mauvais geste) ; 335-vigilance (carte de France approximative, à remplacer par des pictogrammes météo) ; 338-saut (image coupée en deux panneaux).
- **Lot 8** : 276 images (329 et 347 à 400) demandées à Lovable le 22/12 (message umsg_01maf1a3vsfavbzh1em94s4fzf), plafond 20 crédits. Terminé (7,3 crédits) ; pas encore téléchargé ni regardé.
- **Voix 326** : 9 générations lancées dans l'ancien espace ElevenLabs, restées en attente puis devenues inaccessibles (le connecteur est passé à un autre espace de travail). Mika a accepté de les refaire.
- **Blocage ElevenLabs (22/12, 17 h 55 UTC)** : nouvel espace, flow t6O3xQmYQeKzPPFAJxHi ; toute génération est refusée (« Query rejected by admin query settings », code 411), sans crédit consommé (5 668 / 40 000). Voix 326 à 350 en attente.
- **Erreurs ou imprécisions des sources (ia-enfants.json non modifié)** :
  - 351 : la phrase sur les bâtonnets est confuse ; le scénario dit « Avec plus de bâtonnets, c'est pareil : tu laisses 6 à l'autre, puis 3 ».
  - 353 : la promotion du pion est imprécise ; le scénario dit « une autre pièce de ton choix, sauf un roi, et souvent une dame ».
- **Rendus** : 301 à 325 rendus, planches regardées, versions site faites (960×540, 2,9 à 4,1 Mo). 317 refaite : l'image du lever de Soleil montrait des animaux qui le regardaient, remplacée par 301-lever-soleil. 313 scène 5 : le badge « L'aéroport » reste affiché quand l'image passe au port de marchandises (laissé tel quel). Images de couverture de 301, 303, 307, 311, 320 et 321 (illustrations existantes de l'appli) : un écureuil roux, gardées.
- **Problèmes** :
  - Leçon 329 : 5 images citées ne sont pas dans images-a-creer.json. Elles iront dans le lot 8.
  - ElevenLabs renvoie 429 au-delà d'environ 5 générations en parallèle. Un 429 ne coûte rien.
  - `voix.py importer` attend les ids séparés par des virgules.
- **Leçons publiées** : 301 à 325, le 22/12/2026 vers 18 h 10 UTC (message Lovable umsg_01mafennp0fcks8011n0s9989r, 1,7 crédit, commit du site 71f0a3e). Vérifié : lecons.json +275 lignes, aucune retirée ; seuls de nouveaux pointeurs de médias ; les 25 MP4 publics répondent 200, video/mp4, même SHA-256 que les fichiers envoyés ; /videos affiche 123 vidéos et les filtres « La géographie » (16) et « La Terre et l'espace » (9). La publication a aussi mis en ligne les leçons 67 à 83 ajoutées juste avant par une autre session.
- **Nouvelle tentative ElevenLabs (22/12/2026, UTC)** : une seule génération, scène 1 de 326 (flow créé automatiquement, voix Simon, eleven_v4). Refus « Query rejected by admin query settings » (code 411), à nouveau. Aucune génération lancée, aucun crédit consommé. Aucune relance faite. Arrêt : voix 326 à 350 toujours bloquées côté ElevenLabs (réglages admin du compte ou de l'espace de travail à vérifier).
- **Ancien point de reprise (22/12, dépassé : voir le plan du 23/12 ci-dessous)** : voix 326 à 349 (session dédiée lancée le 22/12/2026, bloquée par ElevenLabs : connecteur MCP en 404, clé API en 401). Reste à faire, dans l'ordre : 1) voix 326 à 349 ; 2) prépare, génère, lint, `pret` pour chaque leçon ; 3) lot 8 : refus -v2 envoyés (327, 335 ×2, 338, 392, 368, 352-coin-clair), à relire quand Lovable répond ; 4) application : PR #20 déjà fusionnée sur main ; reste liste-site.py, tests, PR brouillon, et ta validation avant fusion. Fusion vers main : non faite, en attente du « oui » écrit de Mika (la mission interdit tout push direct sur main).

## Plan à jour (23/12/2026, session voix 326 à 349)
- **ElevenLabs débloqué** : le connecteur répond de nouveau. Flow : evgXoUd0IVGkbHlxMVU6. Une génération par scène, aucune relance.
- **Voix faites** : 326 à 349 (202 scènes), importées dans `tool/lecon-video/NN/voix/`. Non écoutées (impossible pour l'agent).
- **Montage** : 326 à 349 préparées et générées sans image ni voix manquante, lint 0 erreur, `pret` posé.
- **Attention** : `build/` est ignoré par git. Les images, la timeline, `hf/` et `pret` restent dans le conteneur de cette session. La session de rendu doit reprendre les images dans Lovable (projet des images, `media/images/`), puis relancer preparer, generer et lint.
- **Images -v2 relues et acceptées** : 327-systeme-solaire (8 planètes dans l'ordre, sans visage), 335-route-inondee (voiture arrêtée avant l'eau), 335-vigilance (pictogrammes), 338-saut (un seul sujet). Utiliser les fichiers `-v2` à la place des premiers.
- **Réserves sur des images déjà acceptées (laissées telles quelles)** : 328-lever-soleil et 328-soleil-minuit montrent des animaux tournés vers le Soleil bas ; 328-france-caledonie place le pique-nique « en France » sur l'Amérique ; 335-vigilance ne montre pas les couleurs vert, jaune, orange, rouge ; 349-tableau et 349-loupe-indices montrent une grille décorative, qui ne correspond pas exactement au tableau du raisonnement.
- **Images réutilisées** : 342-course vient de lecon-209-course ; 346-dormir vient de lecon-88-dormir.
- **Crédits ElevenLabs épuisés** : 0 restant sur 40 000 le 23/12/2026 à 10 h 53 UTC. Recharge le 22/01/2027. Aucun achat. Le compteur `account_get_usage` a du retard : attendre que toutes les scènes soient finies avant de calculer le reste.
- **Voix 350 à 380** : faites le 23/12/2026 (accord de Mika : dans l'ordre, jusqu'à épuisement des crédits, sans achat). Même flow, une génération par scène, non écoutées. Montage 350+ non fait.
- **Rendu 326 à 349** : en cours dans cette session depuis le 23/12 à 10 h 36 UTC (Mika l'a demandé), puis publication sur le site et application.
- **Voix 381 à 400 : faites** le 23/12/2026 (accord de Mika), sur un nouveau compte ElevenLabs relié par Mika (offre Starter, flow tDmsA4icfYtnIO7nA24x). Même voix (même voice_id), même modèle. 381 : scènes 7 à 9 ajoutées aux 6 premières. Une génération par scène, aucune relance, aucun refus. 162 fichiers, un par scène, sans doublon, nombre de mots contrôlé. Non écoutées. Compteur après : 9 139 crédits utilisés sur 32 366. Montage 381 à 400 non fait.
- **À relire** : 396 scène 4 range le Mexique en « Amérique centrale » (il est plutôt classé en Amérique du Nord). Texte et voix laissés tels quels.
- **Cadrage corrigé** : la carte de la vidéo est plus carrée que les images et zoome jusqu'à 1,16 ; seuls environ 70 % de la largeur restent visibles. Dans 327-systeme-solaire Neptune ne se voyait jamais, dans 329-orbite la Terre sortait du cadre. Fond étoilé élargi, planètes non retouchées : fichiers dans `tool/lecon-video/images-corrigees/`, à utiliser à la place des images de Lovable. Le cadrage des 120 autres images de 328 à 349 a été simulé et regardé : rien d'autre à refaire. À faire aussi pour 350 et suivantes avant le rendu.
- **Partage du travail (Mika, 23/12/2026)** : le montage de 350 à 380 est fait par un autre agent ; cette session monte et publie seulement 326 à 349. Pour 350 à 380 : vérifier le cadrage des images (voir « Cadrage corrigé ») avant le rendu.
- **Montage 350 à 380 (23/12)** : preparer, generer et lint faits pour 350 à 380 (0 erreur de lint, 71 avertissements d'animation sur certaines leçons). Marqueur `pret` posé sur 350, 351, 353 à 366, 368 à 378, 380 (28 leçons, relecture des images par planches de vignettes). **Non prêtes** : 352 (échiquier à vérifier en grand : 8 × 8 et case claire en bas à droite), 367 (silhouette de piéton sur un panneau : interdit), 379 (étiquette de prix sur le panier : interdit). Voix 381 : 6 scènes sur 9 ; 382 à 400 : aucune voix. Le compte ElevenLabs est à 40 000 crédits sur 40 000 (recharge le 22/01/2027), rien n'est généré. Les marqueurs `pret` et le dossier `build/` restent dans le conteneur de cette session.
- **Images corrigées 367 et 379 (23/12)** : trois images « -v2 » générées par Lovable (1,3 crédit), relues en pleine résolution (aucun panneau, aucun texte, aucune étiquette de prix). Rangées sous les noms d'origine ; les anciennes versions sont gardées hors du dépôt. Marqueur `pret` posé sur 367 et 379. 352 reste non prête (échiquier à vérifier). Voix 381 à 400 : pas encore poussées par l'autre session au moment de cette mise à jour.
- **Étiquettes qui restaient sur la mauvaise image (23/12)** : quand une scène a une deuxième image, l'étiquette de la première reste affichée sauf si l'élément a un champ `fin` (mot où elle disparaît). Corrigé dans 336 scène 5 (« Bretagne » sur la Méditerranée ; vidéo à refaire) et 342 scène 6 (« Au repos » sur la course). À regarder avant le rendu, même défaut possible : 370 scène 5, 377 scène 6, 387 scènes 3 et 4, 390 scène 7, 391 scène 3, 394 scène 4, 395 scène 4, 396 scènes 5 et 6, 398 scènes 4 et 5.
- **Montage 381 à 384 (23/12)** : voix poussées par l'autre session (381 complète, 382 à 384 : 8 scènes chacune, mots.json présents). Preparer, generer et lint faits (0 erreur). Images relues par planches de vignettes (aucun texte, aucune étiquette de prix, aucun humain). Marqueur `pret` posé sur 381 à 384. Voix 385 à 400 : pas encore poussées.
- **Leçons 401 à 406 (23/12/2026, demande de Mika)** : la liste des cours s'arrête à 406, donc 6 leçons à faire. Scénarios écrits (8 scènes chacun). **Voix faites** : 48 fichiers, une génération par scène, aucune relance, aucun échec, sans doublon (même voix, même modèle, flow tDmsA4icfYtnIO7nA24x). Non écoutées. **Lot 9** : 51 images demandées à Lovable (message umsg_01mahfmpnbe7bvh48bnph6f3f0, plafond 13 crédits), à télécharger, regarder et placer. Montage ensuite. 23/12, 13 h 20 UTC : 51 images du lot 9 regardées une par une et rangées (5 refaites, noms en -v2) ; montage des 6 leçons fait, 0 erreur au contrôle, images fixes regardées ; rendus dans la file, après 349.
- **352 prête (23/12)** : échiquier revu en pleine résolution, case claire en bas à droite, cases qui alternent, huit cases par rangée à l'œil. Marqueur `pret` posé. Le compte de cases n'est pas une mesure automatique.
- **Rendus 381 à 391 (23/12, 15 h 40 UTC, session dédiée)** : les 11 leçons sont montées et rendues (0 erreur de lint, Renardeau présent sur toutes les images), planches et fins de scène regardées. 54 images du lot 8 regardées : aucun humain, aucun texte, aucun prix ; calculs vérifiés. Refaites après correction : 384 (étiquettes sur le visage du castor), 385 et 386 (résultat de l'addition affiché trop tard : le résultat arrive 1,3 s après l'ancre « au » d'une « equation »), 389 (étiquette sur les yeux de la vache). Voix non écoutées. Les MP4 sont seulement dans le conteneur de cette session ; **publiées sur le site le 23/12/2026 vers 15 h 55 UTC**, avec l'accord de Mika (message Lovable umsg_01mahsf9tfer9a4zknwcp3x09j, 2,3 crédits, commit du site c2bc493) : 339 → 350 vidéos, anciennes entrées identiques, 22 empreintes contrôlées à l'adresse publique, matière « L'argent » ajoutée. Application (`videos-cours.json`) : pas encore mise à jour.
- **Reprendre à** : rendu de 336 (refait) et de 339 à 349 (cette session) ; montage de 392 à 400 (voir les lignes des autres sessions).
- **Reste ensuite** : publication du lot 326 à 349, application (liste-site.py, tests, PR brouillon).

## Publication de 326 à 332 (23/12/2026)

- Planches de 326 à 332 regardées : bonnes. Le son n'a pas été écouté.
- Site : les 7 vidéos sont ajoutées à `src/data/lecons.json` (236 → 243, anciennes entrées identiques, empreintes contrôlées à l'adresse publique).
- **Site publié** le 23/12 à 12 h 11 UTC, avec l'accord de Mika : 273 vidéos (dont 141 à 148, 151 à 170, 299 et 300 ajoutées par une autre session), page Store, application gratuite.
- Application : PR 28 fusionnée, `videos-cours.json` 226 → 243. Les 30 vidéos de l'autre session n'y sont pas encore.
- Suite : voir « Publication de 333 à 344 ».

## Publication de 333 à 344 (23/12/2026)

- Planches de 333 à 344 regardées : bonnes. Le son n'a pas été écouté.
- Site : 285 vidéos, publié à 13 h 55 UTC avec l'accord de Mika. 24 empreintes sur 24 conformes sur le site public, lecture contrôlée à 1280 et 390 px, filtre « Le sport et le corps » (8 vidéos).
- Application : PR #32, `videos-cours.json` 243 → 285 (42 vidéos, dont 141 à 148, 151 à 170, 299 et 300), 77 tests réussis. Fusionnée le 23/12 avec l'accord de Mika.
- Suite : voir « Publication de 345 à 349 et 401 à 406 ».

## Rendu et publication de 392 à 400 (23/12/2026)

- Rendu : 9 leçons sur 9, Renardeau présent sur toutes les images, planches regardées. Le son n'a pas été écouté.
- Site : 9 vidéos ajoutées (316 → 325, anciennes entrées identiques), publié à 15 h 18 UTC avec l'accord de Mika. 18 empreintes sur 18 conformes sur le site public, lecture de 392 et 400 contrôlée à 1280 et 390 px, filtres « La cuisine et le goût » (5) et « Contes, mythes et métiers » (4).
- Application : PR 36 fusionnée dans main le 23/12 avec l'accord de Mika (285 → 336 vidéos, dont 392 à 400). Visible après la prochaine mise à jour de l'application. Google Play non touché.
- Gardé tel quel, avec l'accord de Mika : 392 scène 2 (lignes ondulées dans le livre), 396 scène 4 (la voix associe le Mexique à l'Amérique centrale), 397 (poule brune, puis blanche à la fin).
- Vu ensuite, non corrigé : 398, tête du chat coupée sur la couverture ; 393 et 396, écureuil roux sur la couverture ; 400 scène 6, étiquette « Les ennemis » sur des animaux gentils autour d'une clé.

## Publication de 345 à 349 et 401 à 406 (23/12/2026)

- Planches des 11 vidéos regardées : bonnes. Le son n'a pas été écouté.
- Site : 336 vidéos, publié à 15 h 21 UTC. 22 empreintes sur 22 conformes sur le site public, lecture contrôlée à 1280 et 390 px, filtre « Logique et échecs » (3 vidéos). 392 à 400 publiées juste avant par une autre session.
- Application : PR #36, `videos-cours.json` 285 → 336 (reprend aussi les vidéos de la PR #35). Fusion à faire valider par Mika.
- Leçons sans vidéo sur le site : 149, 150, 171 à 186, 194 à 200, 296 à 298, 350 à 391 (70).

## Vidéos corrigées, bruitages et voix des jeux en papier (23/12/2026)

- Site : 11 leçons remplacées par leur version corrigée (149, 171, 173, 175, 182, 184, 186, 194, 195, 197, 200), publié vers 20 h 01 UTC avec l'accord de Mika, avec « Les cartes » et les nouveautés pour les parents. Nouvelles adresses ; les anciennes vidéos restent en ligne pour l'application installée. 22 empreintes sur 22 conformes, 415 vidéos, le reste de `lecons.json` identique.
- Application : PR #43 (383 → 402 vidéos, plus les 11 corrigées) et PR #45 (377 à 380) fusionnées dans main avec l'accord de Mika : les 406 leçons ont leur vidéo, visible après la prochaine mise à jour. Google Play non touché.
- Site : 377 à 380 publiées à 20 h 24 UTC, 419 vidéos.
- 196 et 199 corrigées à leur tour (étiquettes) : publiées sur le site vers 20 h 40 UTC et fusionnées dans l'application (PR #46) avec l'accord de Mika. Anciennes vidéos toujours en ligne.
- Bruitages : 16 sur 16 dans `sons-appli/` (bruts). Sept sont très faibles (crête sous -19 dB : rideau, étoile 1, étoile 2, carte, monde, papier, ciseaux) : monter le volume au montage, sans les générer de nouveau.
- Voix des jeux en papier : 71 sur 83 dans `kits-appli/` (brutes, voix Simon). Manquent les 12 « intro » : crédits insuffisants, recharge le 23/01/2027.
- Coût : 2 589 crédits ElevenLabs, une seule génération par ligne ; reste 284. Aucun son n'a été écouté.
