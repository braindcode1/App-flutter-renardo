# Avancement des vidéos 301 à 400

Mis à jour le 22/12/2026, après la vérification du lot 7.

- **Crédits ElevenLabs** : compte « starter » (40 000 par mois, remise MCP de 50 % jusqu'au 31/12/2026, aucun crédit ajouté). Environ 0,5 crédit par caractère, soit environ 540 crédits par leçon. Solde partagé avec la session 201-300 : environ 13 000 crédits restants à 13 h 50. Le compte se recharge le 22/01/2027. Il manque environ 30 000 crédits pour finir les 100 leçons.
- **Flow ElevenLabs** : uiLsOQj26hT0Ev0yezqx (« Renardeau, voix 301 à 400 »).
- **Voix faites** : 301 à 318 (un agent continue les suivantes, solde relu avant chaque leçon) (une génération par scène, aucune relance). Les ids de chaque voix sont dans les commits.
- **Scénarios relus** : 301 à 400 (tous en statut « relu »). Corrections : 305 s8 (vêtements absents de l'explication), 306 s8 (« de gauche à droite »), 314 s1, s4 et s8, 315 s6.
- **Images réutilisées** (au lieu d'être refaites) : 302-campagne et 303-campagne ← 38-campagne ; 303-ville et 307-ville ← 38-ville ; 304-littoral ← 38-littoral ; 315-robinet ← 256-robinet ; 316-drapeau-europe ← 67-drapeau-europe (12 étoiles comptées) ; 320-sablier ← 43-sablier ; 342-course ← 209-course ; 346-dormir ← 88-dormir.
- **Images du lot 7** : 249 images demandées à Lovable le 22/12 à 13 h 41 (message umsg_01maezrf6keqj8wpef4re0ddx9). Consignes ajoutées dans le message : leçon 317, aucun animal ne regarde le Soleil ; leçon 327, la chouette ne regarde pas le Soleil au télescope ; 8 planètes ; pour 315 et 316, un puzzle de formes simples si la carte ne peut pas être juste.
- **Lot 7 reçu** : 249 images téléchargées, toutes regardées, 245 acceptées et placées.
- **Images refusées (lot 7, à refaire en -v2 après le lot 8)** : 327-systeme-solaire (visages sur le Soleil et les planètes) ; 335-route-inondee (une voiture roule dans l'eau : mauvais geste) ; 335-vigilance (carte de France approximative, à remplacer par des pictogrammes météo) ; 338-saut (image coupée en deux panneaux).
- **Lot 8** : 276 images (329 et 347 à 400) demandées à Lovable le 22/12 (message umsg_01maf1a3vsfavbzh1em94s4fzf), plafond 20 crédits.
- **Erreurs ou imprécisions des sources (ia-enfants.json non modifié)** :
  - 351 : la phrase sur les bâtonnets est confuse ; le scénario dit « Avec plus de bâtonnets, c'est pareil : tu laisses 6 à l'autre, puis 3 ».
  - 353 : la promotion du pion est imprécise ; le scénario dit « une autre pièce de ton choix, sauf un roi, et souvent une dame ».
- **Rendus** : 301 à 318 préparés, 0 erreur au lint (avertissements de tweens de durée nulle sur les confettis), file de rendu lancée.
- **Problèmes** :
  - Leçon 329 : 5 images citées ne sont pas dans images-a-creer.json. Elles iront dans le lot 8.
  - ElevenLabs renvoie 429 au-delà d'environ 5 générations en parallèle. Un 429 ne coûte rien.
  - `voix.py importer` attend les ids séparés par des virgules.
- **Leçons publiées** : aucune.
- **Reprendre à** : planches des rendus 301 à 318, versions site ; montage des suivantes au fil des voix ; images -v2 et lot 8.
