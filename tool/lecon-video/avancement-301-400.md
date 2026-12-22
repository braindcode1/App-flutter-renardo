# Avancement des vidéos 301 à 400

Mis à jour le 22/12/2026, 13 h 50.

- **Crédits ElevenLabs** : compte « starter » (40 000 par mois, remise MCP de 50 % jusqu'au 31/12/2026, aucun crédit ajouté). Environ 0,5 crédit par caractère, soit environ 540 crédits par leçon. Solde partagé avec la session 201-300 : environ 13 000 crédits restants à 13 h 50. Le compte se recharge le 22/01/2027. Il manque environ 30 000 crédits pour finir les 100 leçons.
- **Flow ElevenLabs** : uiLsOQj26hT0Ev0yezqx (« Renardeau, voix 301 à 400 »).
- **Voix faites** : 301 à 315 (une génération par scène, aucune relance). Les ids de chaque voix sont dans les commits.
- **Scénarios relus** : 301 à 315. Corrections : 305 s8 (vêtements absents de l'explication), 306 s8 (« de gauche à droite »), 314 s1, s4 et s8, 315 s6.
- **Images réutilisées** (au lieu d'être refaites) : 302-campagne et 303-campagne ← 38-campagne ; 303-ville et 307-ville ← 38-ville ; 304-littoral ← 38-littoral ; 315-robinet ← 256-robinet ; 316-drapeau-europe ← 67-drapeau-europe (12 étoiles comptées) ; 320-sablier ← 43-sablier ; 342-course ← 209-course ; 346-dormir ← 88-dormir.
- **Images du lot 7** : 249 images demandées à Lovable le 22/12 à 13 h 41 (message umsg_01maezrf6keqj8wpef4re0ddx9). Consignes ajoutées dans le message : leçon 317, aucun animal ne regarde le Soleil ; leçon 327, la chouette ne regarde pas le Soleil au télescope ; 8 planètes ; pour 315 et 316, un puzzle de formes simples si la carte ne peut pas être juste.
- **Images refusées** : aucune pour l'instant.
- **Problèmes** :
  - Leçon 329 : 5 images citées ne sont pas dans images-a-creer.json. Elles iront dans le lot 8.
  - ElevenLabs renvoie 429 au-delà d'environ 5 générations en parallèle. Un 429 ne coûte rien.
  - `voix.py importer` attend les ids séparés par des virgules.
- **Leçons publiées** : aucune.
- **Reprendre à** : relecture de la 316, puis voix des leçons 316 et suivantes tant que le solde le permet. Rendus dès que les images du lot 7 sont placées. Scénarios 347 à 400 à écrire, puis lot 8.
