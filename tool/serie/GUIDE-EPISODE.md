# Écrire et filmer un épisode de « L'école de Riko »

**Installer le studio** (machine neuve, une fois) : cloner aussi le dépôt du site, puis `python3 tool/serie/studio.py <site> <studio>` et `. <studio>/env.sh` (à refaire dans chaque commande : `$STUDIO`, `$REPLIQUES`, `$ATELIER`…). Il faut node, Playwright et Chromium, ffmpeg, ImageMagick, et `npm ci` dans `jeux-src/`. Lancer ensuite la file de tournage : `nohup bash tool/serie/tourne.sh > $STUDIO/file/sortie.txt 2>&1 &`. Les personnages 3D sont protégés : jamais dans un dépôt public.
Dans ce guide, `s01eNN` veut dire l'épisode en cours, quelle que soit la saison.

Lire d'abord trois modèles : `dialogues/s01e02.json` + `episodes/s01e02.mjs`, `dialogues/s01e03.json` + `episodes/s01e03.mjs`, puis l'en-tête de `dessin.mjs` (toutes les actions).
L'histoire de chaque épisode est dans `s01.txt` … `s12.txt` (une saison par fichier, un épisode par ligne, dans l'ordre) (ligne : leçon|titre|décor|début|problème|réplique|fin), la leçon dans `assets/data/ia-enfants.json` et `assets/voix/index.json` (cours-NNN, quiz-NNN-k).

## L'histoire
- Un vrai dessin animé pour enfants de 6 à 11 ans : un problème concret, des essais drôles, une découverte (la leçon, exacte), une émotion à la fin. Poésie et humour, phrases courtes, français simple. 6 scènes environ, 2 à 2 min 40 de film.
- Style : narrateur tendre et précis. S'inspirer d'un esprit, ne rien copier (aucun nom, réplique, pouvoir ou musique d'une œuvre existante).
- Héros : Lina (questions), Noé (faim, rêveur), un ou deux professeurs ou amis. Jamais de renard ni de Renardeau, ni dans le texte ni à l'image. Aucune marque. Rien d'effrayant.
- Fidélité à la leçon : vérifier chaque affirmation. Rien d'inventé en science.
- Solène dit une phrase à la fin. Le dernier plan : `{ titre: 'À dimanche !', petit: 'Épisode N+1 : <titre>', d: 3 }`.

## Les voix : payer le moins possible (1 lettre = 1 crédit)
Budget : **1 200 lettres neuves par épisode au plus**, plafond absolu 1 500. D'abord ce qui est déjà enregistré :
- **Narrateur = Simon**, la voix de tous les cours. `{ "texte": "Un insecte a six pattes, …", "voix": "cours-201", "phrases": [2] }` prend une ou des phrases qui se suivent ; `"voix": "quiz-201-1"` prend la phrase entière. Chercher dans `assets/voix/index.json` (4 000 textes de Simon : cours, quiz, dit, recre, aide, page…). La leçon elle-même doit venir de là. Attention : une phrase de quiz peut être FAUSSE (réponses dans ia-enfants.json) ; elle peut servir si un personnage la corrige.
- **Lina = `avatar-fille-*`, Noé = `avatar-garcon-*`, Riko = `avatar-homme-*`** : 80 petites phrases chacun (Oui !, J'ai une idée !, On y va !, J'ai faim !, Regarde !, Ah, j'ai compris !, Je respire, tout va bien., Chut, c'est un secret !…). En mettre plusieurs par épisode, là où elles tombent juste.
- Une réplique d'un autre épisode : `{ "texte": "…", "de": "s01e02/l6" }` (Solène, le Caillou, le Boudeur, Papi Hulot, Fraisie…).
Voix neuves (ElevenLabs) : `creative_generate_speech`, `model_id` eleven_v4, `generations_count` 1, `flow_id` 2tNRoMJVTKbnX8EkJkhK, `voice_id` de `voix.json` seulement, **un seul appel par personnage et par épisode** : ses répliques neuves dans l'ordre, séparées par `\n[long pause]\n`, avec une indication de jeu en anglais au début si utile ([curious], [laughs softly]…). Ne JAMAIS relancer pour réessayer. Un personnage qui n'a que des voix déjà payées ne coûte rien.
Puis `creative_get_flow_run_status` jusqu'à la fin, et :
`python3 tool/serie/recolter.py <journal.jsonl de l'agent> $STUDIO/recolte s01eNN && python3 tool/serie/decouper.py s01eNN $REPLIQUES/s01eNN $STUDIO/recolte/s01eNN.json`
(sans aucune voix neuve, decouper.py tout seul). Le narrateur a aussi une réplique `annonce` (≤ 90 lettres) : la phrase dite pendant le teasing de cet épisode à la fin du précédent (« Dimanche prochain… »).

## Le film
Pièges déjà vus : les scènes de la planche se comptent à partir de 1 (`s1:3` = 3 s dans la première scène) ; un `plan` lancé pendant qu'un personnage arrive demande `suit: true` ; `fx: 'lumieres'` éblouit, à éviter de près ; un petit objet près de la caméra paraît énorme ; un objet ne doit jamais flotter ; garder la planche sous 1 500 points de large (`L=250 K=8x`).
L'objet `pancarte` tient 6 lettres au plus ; le décor `jardin-fleurs` est déjà fleuri (sans fleurs : `potager`) ; `bete('grenouille', h, …)` donne un petit animal animé.
`. $STUDIO/env.sh` avant toute commande. Fichiers : `dialogues/s01eNN.json`, `episodes/s01eNN.mjs`.
- Décors (`decor('nom', sol)`) : bibliotheque chateau-brumes ciel desert ecole-foret espace foret-automne foret-hiver foret-nuit foret-printemps forge grotte jardin-fleurs laboratoire marche mer montagne moyen-age musee portail-temps potager riviere scene-fete temple terrier village-champignons ville-antique ville. Hauteur du sol : reprendre celle des modèles (~0.6).
- Personnages : `eleve('lina')` (28 élèves : `ls $ELEVES`), `prof('riko')` (`ls $ATELIER/glb-prof-*` : faon = Flore, riko, ours, loup, chat, …), `carte('id', hauteur)` (animaux et Végéfruités : `grep glb- $SITE/src/data/atelier-titres.json` ; en ajouter un : `python3 tool/serie/studio.py $SITE $STUDIO <id>`), `chose('vilain-caillou', h)` (`ls assets/3d/aventure`), objets dessinés `objet('gateau')` (objets.js). Un objet manquant se modèle en quelques lignes dans `objets.js` : joli, arrondi, couleurs franches, 0,2 à 1 m ; nom unique.
- Gestes des élèves et professeurs : S_Ecoute S_Parle1..4 S_Tend et Applaudir Bailler Bisou Chatouilles Chut Coeur Compter DeuxPouces Dormir Fache Fort Grimace GrimaceJoues Hourra Idee JouesGonflees LeverLaMain LeverLesBras Lire MontrerEnBas MontrerEnHaut PouceLeve PresenterADroite PresenterAGauche PresenterEcran Reflechir Reverence Rire Surpris Timide TopLa Tourner Triste . Gestes des cartes (carte()) : Coucou Surprise Triste Rire Idee Reflechit Peur Colere Boude Fier Applaudit Danse_Twist Saut_De_Joie Dort_Couche Mange Boit Porte Nage Vole Montre_Devant Trebuche Emerveille Oui_Tete Non_Doigt… (liste complète : les animations du .glb).
- Un plan toutes les 3 à 6 secondes, les visages vers la caméra, personne ne se traverse (0,55 m au moins entre deux personnages), les pieds au sol, rien de coupé. Des déplacements dans chaque scène. Bruitages (assets/sons, assets/musique/effets).
- Contrôles obligatoires avant de livrer :
  1. `CONTROLE=1 node tool/serie/dessin.mjs tool/serie/episodes/s01eNN.mjs x` (têtes) ;
  2. `VOIR=1 L=300 K=8x node tool/serie/dessin.mjs tool/serie/episodes/s01eNN.mjs $STUDIO/planches/s01eNN.jpg <24 secondes bien choisies, au moins 3 par scène>` puis REGARDER l'image avec Read ; corriger tout ce qui cloche, refaire seulement les secondes corrigées.
- Livrer : ajouter les nouveaux personnages dans `comediens.mjs` (surnom drôle et court) ; `python3 tool/serie/fiche.py s01eNN fiche.json` avec `{"titre", "decor": ["Nom", "decor-x.jpg"], "resume", "fin", "scenes": [une phrase par scène], "extraits": [[début, 2.3], [début, 2.2], [début, 5.5]]}` (trois moments du film, le dernier contient une réplique entière et drôle, sans dévoiler la fin) ; puis `touch $STUDIO/file/s01eNN.pret` : la file d'attente filme, monte et compresse toute seule (`$STUDIO/file/journal.txt`). Ne jamais lancer un film complet soi-même.

## Livrer : mettre le film en ligne, dans l'application et dans le jeu

L'application lit `/serie/catalogue.json` sur le site : dès qu'un film y est, l'épisode apparaît dans « Les histoires de Riko », et le jeu des six éléments le joue en cinématique quand la mission du même numéro est réussie. Les 360 missions existent déjà (`assets/data/missions.json`, une par épisode). Rien à changer dans l'application, pas de nouvelle version.

1. Regarder le film fini (`$STUDIO/film/web/serie-s01eNN.mp4`) : une planche d'images sur toute la durée, le son entre −16 et −14 LUFS, aucun silence de plus de 3 secondes, 45 Mo au plus. Un défaut ? Corriger l'épisode, effacer `epNN.mp4` et les films qui en viennent, remettre le `.pret`.
2. Les images : `python3 tool/serie/images.py $SITE s01eNN <seconde>` puis regarder `$SITE/public/serie/images/affiche-s01eNN.webp` : le héros doit être beau, de face, sous le titre. L'affiche de l'épisode suivant (son annonce) se fait en même temps que lui.
3. Les textes et les voix sur le site : `python3 tool/serie/assembler.py $STUDIO/asm && cp $STUDIO/asm/s??.json $SITE/src/data/serie/ && cp $STUDIO/asm/index.json $SITE/src/data/serie.json && python3 tool/serie/voix-site.py $REPLIQUES $SITE`
4. Dans le site : `bunx prettier --write` sur les fichiers changés, `bunx tsc --noEmit`, `bunx vitest run histoires serie mcp`, puis commit et envoi sur `main` du site.
5. Les films, par quatre ou cinq : un zip sans compression avec `serie-*.mp4` et `teaser-*.mp4` (250 Mo au plus). Outils Lovable, projet `03ffc2bc-dfc6-4646-8fc3-5914e4dbedd2` : `get_file_upload_url`, envoi du fichier à l'adresse reçue (PUT, avec les en-têtes reçus), puis `send_message` (`wait: false`) : « Range chaque vidéo du zip comme asset du projet, sans la modifier, sous `src/assets/serie/<nom du fichier>.asset.json`. Ne change rien d'autre. » Attendre avec `get_message` que ce soit fini.
6. Attendre une minute après le dernier envoi (Lovable doit le recevoir), `deploy_project`, attendre encore une minute, puis ouvrir `https://renardeau-aventure-apprend.lovable.app/serie/catalogue.json` : l'épisode doit avoir `film`, `teaser` et `images`. Un épisode n'est livré que quand cette page le montre ; sinon, republier une fois.

Dans les missions du jeu, l'application ne montre que l'histoire : elle passe les 46 premières secondes (la chanson) et les 32 dernières (« À dimanche », le générique, l'annonce). Un film monté sans l'annonce d'un épisode suivant (dernier d'une saison) doit être ajouté à `HISTOIRE_SEULE` dans `src/lib/histoires.ts` du site : `[46, durée du film − 18]`.

## Tenir un objet dans la main
`objet('cuillere_s03e01', [0, 0], { h: .42, sur: 'noe', main: 'G', bat: [.3, 2.6] })` : l'objet suit la main (`D` droite, `G` gauche) ; `prise` = où on le tient depuis le bas, `penche`, `bat` = il tape entre ces deux secondes. Déclarer l'objet après celui qui le tient, et donner au personnage un geste des bras (`S_Parle2`, `S_Tend`).

## Des objets qui suivent l'histoire (saison 4)
- Un objet peut changer d'état sans une seule seconde écrite en dur : dans `objets.js`, lire `etat_s04(x, u)` ; dans le scénario, `{ humeur: 'porte', est: 'ouvre' }`. Quand les vraies voix changent les durées, rien n'est à recaler.
- **Écho** : `objet('echo_s04e01', place, { h: .92, tetu: false, borne: 62 })`. Son écran suit `humeur` : content, joie, surpris, triste, pense, dort, coeur, sur (très sûre d'elle), pixels, ou un mot (`'=BONJOUR'`).
- **La voix d'Écho** est celle de Noé passée dans un filtre (`FILTRES`, `decouper.py`) : aucun crédit de plus. Ses 80 petites phrases gratuites sont `avatar-robot-*`. Noé et Écho dans le même épisode : deux enregistrements, départagés par leur texte.
- `teinte: '#2f7bff'` donne une autre couleur à un petit animal (le chien bleu de s04e05).
- `cours-NN` qui contiennent « I.A. » : l'écrire « IA » dans le dialogue et compter les phrases comme si c'était un seul mot.

### Fermer les yeux

`{ humeur: 'noe', est: 'ferme' }` ferme les yeux d'un élève ou d'un professeur, jusqu'à l'humeur suivante (`content`, `joie`…). Voir s03e18, scène 2.

### Marcher plié en avant

`eleve('lina', place, { courbe: .5 })` : le personnage se penche quand il marche (sous une fumée, sous une branche) et se redresse à l'arrêt. Voir s03e21, scène 3.

## Des mouvements sans à-coups

Les vidéos neuves sont à 30 images par seconde (`IPS=24` pour l'ancienne cadence ; avec `REPRISE`, 24 par défaut comme le début déjà filmé). Les gestes sont calculés 60 fois par seconde puis arrondis, et un geste glisse vers le suivant en 0,42 s.

- Laisser au moins 0,5 s entre deux gestes de la même personne.
- Un geste qui tourne en boucle doit porter `boucle: true`, sinon le corps repasse par la pose neutre à chaque tour.
- Les poings et le doigt pointé se montrent de côté (`n` vers l'intérieur) : de face, la main paraît ouverte.
- `node tool/serie/gestes-film.test.mjs` après chaque nouveau geste.

Gestes de cinéma (`gestes-film.js`), pour les 28 élèves :

- dire sans parler : `F_HausserEpaules`, `F_NonDoigt`, `F_NonTete`, `F_OuiTete`, `F_Attends`, `F_Viens`, `F_RegardeLa`, `F_CestMoi`, `F_CestToi`, `F_Compter`, `F_SecretOreille`, `F_TopeLa`, `F_PoingContrePoing`, `F_SerrerMain`, `F_CoeurMains`, `F_CoeurPoitrine`, `F_Prier`, `F_CachettesYeux`, `F_ChercherLoin`
- ressentir : `F_Colere`, `F_Bouder`, `F_BrasCroises`, `F_Soupir`, `F_OufSoulage`, `F_Sursaut`, `F_TremblerFroid`, `F_AvoirChaud`, `F_Fatigue`, `F_Fier`, `F_Impatient`, `F_Curieux`, `F_Eureka`, `F_Amoureux`
- bouger : `F_Sauter`, `F_SauterJoie`, `F_Etoile`, `F_Esquiver`, `F_SAccroupir`, `F_ShootBallon`, `F_LancerBalle`, `F_RattraperBalle`, `F_CourirSurPlace`, `F_PousserFort`, `F_TirerCorde`, `F_Grimper`, `F_Nager`, `F_Voler`, `F_Equilibre`, `F_TourDansant`
- danser : `F_DanseVague`, `F_DanseHanches`, `F_DanseDisco`, `F_DansePasCote`, `F_DanseRobotDoux`, `F_DanseCoude`
- à l'école, à la maison : `F_LeverMainMoi`, `F_LireDebout`, `F_EcrireCarnet`, `F_Balayer`, `F_PorterLourd`, `F_ToquerPorte`, `F_ManetteJeu`
- de l'aventure : `F_PoseHeros`, `F_LancerSort`, `F_Bouclier`, `F_MarcheDiscrete`, `F_Magicien`, `F_RegarderCarte`, `F_CelebrerVictoire`
