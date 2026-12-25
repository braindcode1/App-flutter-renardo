# Écrire et filmer un épisode de « L'école de Riko »

Lire d'abord trois modèles : `dialogues/s01e02.json` + `episodes/s01e02.mjs`, `dialogues/s01e03.json` + `episodes/s01e03.mjs`, puis l'en-tête de `dessin.mjs` (toutes les actions).
L'histoire de chaque épisode est dans `s01.txt` (ligne : leçon|titre|décor|début|problème|réplique|fin), la leçon dans `assets/data/ia-enfants.json` et `assets/voix/index.json` (cours-NNN, quiz-NNN-k).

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
`python3 tool/serie/recolter.py <journal.jsonl de l'agent> $S/serie/recolte s01eNN && python3 tool/serie/decouper.py s01eNN $S/serie/voix/s01eNN $S/serie/recolte/s01eNN.json`
(sans aucune voix neuve, decouper.py tout seul). Le narrateur a aussi une réplique `annonce` (≤ 90 lettres) : la phrase dite pendant le teasing de cet épisode à la fin du précédent (« Dimanche prochain… »).

## Le film
Pièges déjà vus : les scènes de la planche se comptent à partir de 1 (`s1:3` = 3 s dans la première scène) ; un `plan` lancé pendant qu'un personnage arrive demande `suit: true` ; `fx: 'lumieres'` éblouit, à éviter de près ; un petit objet près de la caméra paraît énorme ; un objet ne doit jamais flotter ; garder la planche sous 1 500 points de large (`L=250 K=8x`).
L'objet `pancarte` tient 6 lettres au plus ; le décor `jardin-fleurs` est déjà fleuri (sans fleurs : `potager`) ; `bete('grenouille', h, …)` donne un petit animal animé.
`. $S/env.sh` avant toute commande. Fichiers : `dialogues/s01eNN.json`, `episodes/s01eNN.mjs`.
- Décors (`decor('nom', sol)`) : bibliotheque chateau-brumes ciel desert ecole-foret espace foret-automne foret-hiver foret-nuit foret-printemps forge grotte jardin-fleurs laboratoire marche mer montagne moyen-age musee portail-temps potager riviere scene-fete temple terrier village-champignons ville-antique ville. Hauteur du sol : reprendre celle des modèles (~0.6).
- Personnages : `eleve('lina')` (28 élèves : `ls $S/serie/eleves-l`), `prof('riko')` (`ls $S/camp/atelier-l/glb-prof-*` : faon = Flore, riko, ours, loup, chat, …), `carte('id', hauteur)` (animaux et Végéfruités : `ls $S/glb/perso $S/glb/tout`), `chose('vilain-caillou', h)` (`ls assets/3d/aventure`), objets dessinés `objet('gateau')` (objets.js). Un objet manquant se modèle en quelques lignes dans `objets.js` : joli, arrondi, couleurs franches, 0,2 à 1 m ; nom unique.
- Gestes des élèves et professeurs : S_Ecoute S_Parle1..4 S_Tend et Applaudir Bailler Bisou Chatouilles Chut Coeur Compter DeuxPouces Dormir Fache Fort Grimace GrimaceJoues Hourra Idee JouesGonflees LeverLaMain LeverLesBras Lire MontrerEnBas MontrerEnHaut PouceLeve PresenterADroite PresenterAGauche PresenterEcran Reflechir Reverence Rire Surpris Timide TopLa Tourner Triste . Gestes des cartes (carte()) : Coucou Surprise Triste Rire Idee Reflechit Peur Colere Boude Fier Applaudit Danse_Twist Saut_De_Joie Dort_Couche Mange Boit Porte Nage Vole Montre_Devant Trebuche Emerveille Oui_Tete Non_Doigt… (liste complète : les animations du .glb).
- Un plan toutes les 3 à 6 secondes, les visages vers la caméra, personne ne se traverse (0,55 m au moins entre deux personnages), les pieds au sol, rien de coupé. Des déplacements dans chaque scène. Bruitages (assets/sons, assets/musique/effets).
- Contrôles obligatoires avant de livrer :
  1. `CONTROLE=1 node tool/serie/dessin.mjs tool/serie/episodes/s01eNN.mjs x` (têtes) ;
  2. `VOIR=1 L=300 K=8x node tool/serie/dessin.mjs tool/serie/episodes/s01eNN.mjs $S/serie/planche-eNN.jpg <24 secondes bien choisies, au moins 3 par scène>` puis REGARDER l'image avec Read ; corriger tout ce qui cloche, refaire seulement les secondes corrigées.
- Livrer : ajouter les nouveaux personnages dans `comediens.mjs` (surnom drôle et court) ; `python3 tool/serie/fiche.py s01eNN fiche.json` avec `{"titre", "decor": ["Nom", "decor-x.jpg"], "resume", "fin", "scenes": [une phrase par scène], "extraits": [[début, 2.3], [début, 2.2], [début, 5.5]]}` (trois moments du film, le dernier contient une réplique entière et drôle, sans dévoiler la fin) ; puis `touch $S/file/s01eNN.pret` : la file d'attente filme, monte et compresse toute seule (`$S/file/journal.txt`). Ne jamais lancer un film complet soi-même.
