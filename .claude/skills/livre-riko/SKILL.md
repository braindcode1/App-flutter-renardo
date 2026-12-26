---
name: livre-riko
description: "Créer, corriger ou publier un livre de la bibliothèque de Riko (histoire, manga, BD, fable, chanson, recette, dictionnaire, jeu), depuis Figma ou depuis tool/livres. À utiliser quand on demande un nouveau livre, un nouveau rayon, une couverture, une voix de livre ou une planche Figma."
---

# Un livre de la bibliothèque de Riko

Le suivi complet est dans `tool/livres/LISEZMOI.md`. Le lire d'abord.

## Dessiner dans Figma
Fichier : https://www.figma.com/design/kv5e6pe6bDvxXDji0DqFFY
- Page « Modèles à modifier » : 32 pages (16 genres, une couverture et une page). Dupliquer la paire du bon genre, puis changer textes et images. Page : 900 × 1200. Titres : Baloo 2 ExtraBold. Texte : Nunito Bold.
- Une page par famille : toutes les couvertures, puis toutes les pages des livres, dix livres par planche.
- « Images créées » : les dessins des chansons et des fables, par quatre.
- Avec le MCP Figma : charger `figma-use` et `figma-generate-design`, ouvrir une session avec `create_session`, puis `use_figma` (un appel à la fois). Dépôt en nombre : `upload_assets`, 60 adresses par appel, valables dix minutes. Texte modifiable : `html_to_figma`, polices et images en base64.

## Fabriquer le livre
1. Écrire l'histoire dans `tool/livres/textes/` et ajouter le livre à `catalogue.py`, puis `python3 catalogue.py`.
2. `python3 verifie.py` : images, voix, mots interdits, bulles vides.
3. `python3 essai.py <id>` : regarder la planche-contact avant d'aller plus loin.
4. `python3 fabrique.py <sortie> 0 1 <id>`. Reprendre tous les livres (`git checkout f1a598358216f3755819473d0d774663dfc150c2 -- en-ligne/bibliotheque`), ajouter le nouveau `.livre`, pousser : c'est ce nouveau commit que l'application lira. Retirer ensuite le dossier dans un autre commit.
5. `python3 application.py <dossier> <commit>`, `python3 site.py <dépôt du site>`, `python3 planches_figma.py <dossier> <sortie>`.
6. `flutter test test/bibliotheque_test.dart`.

## Règles
- Riko est un lapin. Rien d'effrayant, science exacte, espaces et accents français corrects.
- Chansons, poèmes et fables : domaine public seulement. Ni logo réel, ni nom d'une autre série.
- Une page n'a une voix que si tout son texte a une voix. Réutiliser les voix du dépôt avant d'en créer.
- Dans l'application : le catalogue et de petites couvertures, jamais les pages ni les sons (`docs/TAILLE-APPLICATION.md`).
- Montrer le design avant de fabriquer une série. Rien n'est publié sans l'accord du propriétaire.
