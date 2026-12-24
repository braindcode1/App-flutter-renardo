# Les 1 000 vidéos des enfants — consignes des 20 sessions

Demandé par l'utilisateur : 500 vidéos « com » (format TikTok, une par jour du 1er janvier 2027 au 14 mai 2028) et 500 vidéos « devoir »
(l'élève apprend à présenter son cours avec un prompteur karaoké). 20 lots de 50 : `tool/enfants/lots/01` à `20` (25 com + 25 devoirs).

## Ta part
Ton lot NN, et rien d'autre. Ta branche : `claude/enfants-lot-NN`, créée depuis `claude/renardeau-payant`. Ne modifie que `tool/enfants/lots/NN/*.json`.
Si l'outil a un défaut, ne le corrige pas : signale-le à la session principale.

## Ce que montre une vidéo (automatique, tool/enfants/monter.mjs)
- com : l'élève salue (accroche) → la classe, le professeur ouvre → l'élève présente au tableau (`pages`, prompteur) → le jeu filmé, ou le professeur explique avec sa voix → « Bravo » → carte gagnée → pays découvert → fin.
- devoir : l'élève salue → la classe → le professeur explique avec sa voix → « À toi ! » → le devoir à lire en karaoké (`pages`) → « présente tout seul » avec les mots clés → « Bravo » → carte → fin.
Les enfants n'ont pas de voix : c'est un prompteur. Le professeur parle avec les voix du dépôt. **N'utilise ni ElevenLabs, ni Lovable, ni aucun service payant.**

## Le travail
Les 50 scénarios de départ sont écrits par un programme : phrases coupées, dessins pauvres. Tu les rends bons, un par un.
1. **Textes** (`pages[].texte`) : ce que l'élève dit à la classe. Phrases complètes, simples, vivantes, 40 à 115 lettres par page, français impeccable. L'élève parle aux autres : « je », « on », « vous », pas « tu réponds », pas « regarde l'image ». Devoir : 1. bonjour, 2. le sujet, 3. l'explication (4 à 7 pages), 4. le savais-tu, 5. la conclusion, puis « À toi » (`pause`: 9). Com : 3 à 5 pages, une accroche qui donne envie (≤ 60 lettres).
   Source : la leçon `lecon` dans `assets/data/ia-enfants.json` (titre, explication, savais, items), le jeu dans `assets/data/kits.json`, le pays dans `assets/data/monde.json`. **N'invente aucun fait, aucun chiffre, aucune date** : tout doit venir de ces fichiers.
2. **Dessins animés au tableau** (`pages[].dessin`) : à chaque page, celui qui fait comprendre LA phrase dite. L'image du cours : 2 fois au plus en com, 4 en devoir.
   - `{"type":"image","src":300,"legende":"…"}` (numéro de leçon ou chemin d'une image du dépôt ; `zoom:[x%,y%]`)
   - `{"type":"mots","mots":["…"]}` 1 à 6 mots clés · `{"type":"liste","lignes":["…"],"puces":true}` 2 à 5
   - `{"type":"etapes","lignes":["…"]}` 2 à 4 étapes avec flèches · `{"type":"cycle","lignes":["…"]}` 3 à 5, en rond
   - `{"type":"compare","gauche":{"titre":"…","lignes":["…"]},"droite":{…},"signe":"≠"}`
   - `{"type":"calcul","etapes":["45 + 37","5 + 7 = 12","= 82"]}` · `{"type":"parts","total":8,"prises":3}` (fractions)
   - `{"type":"frise","dates":[{"date":"1789","texte":"…"}]}` 2 à 4 · `{"type":"question","texte":"…"}`
3. Mets `"relu": true`. Tu peux aussi changer `accroche`, `badge`, `consigne` (≤ 40 lettres), `bravo.texte`, `fin`, `prof_dessins` (un dessin par phrase du professeur). **Ne change pas** `id`, `date`, `lecon`, `eleve`, `matiere`, `carte`, `jeu.kit`.
   Jeu : `jeu.debut` / `jeu.duree` = secondes de la vidéo du jeu à montrer.

Travaille avec plusieurs agents en même temps : par exemple 4 rédacteurs (12 à 13 vidéos chacun), puis 2 relecteurs qui n'ont pas écrit les textes (faits, orthographe, dessin en accord avec la phrase).

## Contrôler et monter
- `python3 tool/enfants/verifier-lot.py NN` → 0 erreur. L'outil ne juge pas si le contenu est juste : relis.
- Essai sur ta machine : `npm i --prefix tool/enfants/outils gsap`, `bash tool/enfants/telecharger-scenes.sh`, puis `node tool/enfants/monter.mjs tool/enfants/lots/NN/com-XXX.json /tmp/essai.mp4 --planche` et regarde l'image `/tmp/essai.jpg`. Fais-le pour une com « cours », une « jeu », une « monde » et un devoir. Si des scènes 3D manquent encore, elles sont en cours de calcul : attends ou commence par les textes.
- Commit, puis `git push -u origin claude/enfants-lot-NN` : GitHub monte les 50 vidéos (≈ 1 h, « Vidéos des enfants ») et les garde dans `videos-lot-NN` et `planches-lot-NN`. **Pousse seulement quand les 50 sont prêtes** : chaque envoi recommence tout. Vérifie d'abord que `telecharger-scenes.sh` dit « tout est là ».
- Regarde ensuite toutes les planches (`gh api repos/braindcode1/App-flutter-renardo/actions/artifacts/<id>/zip`), corrige, renvoie une fois si besoin.

## Interdit
Rien publier (réseaux, Google Play, site), rien fusionner, pas de demande de fusion, pas de push sur `main` ni `claude/renardeau-payant`, aucun achat, aucun message Lovable.

## À la fin
Envoie un message court à la session principale `session_0191gutBpB5n2TsaWF4pL4na` : numéro du lot, nombre de vidéos montées, numéro du calcul GitHub, ce qui reste à revoir. Réponds en français simple.
