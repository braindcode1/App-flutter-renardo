import 'progres.dart';

part 'ateliers_complements.dart';

/// Exercices pratiques relus, liés à un numéro de leçon stable. Ils complètent
/// le quiz existant : ils n'en changent ni les réponses, ni les étoiles.
/// Aucun contenu généré à partir d'une affirmation vrai/faux non vérifiée.
enum OrigineAtelier { redige, langue, carnet, notions }

enum GestePratique {
  ordonner('Remettre dans l’ordre'),
  relier('Relier les paires'),
  classer('Classer les éléments'),
  assembler('Assembler les pièces'),
  observer('Observer et repérer'),
  enqueter('Résoudre une situation');

  const GestePratique(this.nom);
  final String nom;
}

class DefiPratique {
  const DefiPratique(
    this.lecon,
    this.geste,
    this.titre,
    this.consigne,
    this.choix,
    this.solution,
    this.aide,
    this.explication, {
    this.cibles = const [],
    this.situation = '',
    this.colonnes = 0,
    this.prolongement = '',
    this.origine = OrigineAtelier.redige,
  });
  final int lecon;
  final GestePratique geste;
  final String titre, consigne, aide, explication, situation;

  /// Étiquettes des emplacements pour assembler ; éléments à relier/classer.
  final List<String> cibles;

  /// Pour observer : cases de gauche à droite, du haut vers le bas.
  final List<String> choix;
  final List<int> solution;
  final int colonnes;
  final String prolongement;
  final OrigineAtelier origine;
  String get id => 'atelier-$lecon-v1';
  bool get ciblesNommees => const {
    GestePratique.relier,
    GestePratique.classer,
    GestePratique.assembler,
  }.contains(geste);
  bool get libre => geste == GestePratique.classer;
  bool get choixUnique =>
      geste == GestePratique.enqueter || geste == GestePratique.observer;
  bool accepte(List<int?> reponses) =>
      reponses.length == solution.length &&
      solution.indexed.every((e) => reponses[e.$1] == e.$2);
}

const ateliersPratiquesOriginaux = <DefiPratique>[
  // Mathématiques : ordre, décomposition, calcul, unités et problèmes.
  DefiPratique(
    127,
    GestePratique.ordonner,
    'Le train des nombres',
    'Place les wagons du plus petit nombre au plus grand.',
    ['42', '17', '63', '35'],
    [1, 3, 0, 2],
    'Regarde d’abord le chiffre des dizaines.',
    '17 < 35 < 42 < 63 : on compare les dizaines, puis les unités.',
  ),
  DefiPratique(
    128,
    GestePratique.assembler,
    'Construis le nombre 34',
    'Remplis chaque case pour fabriquer 34.',
    ['4 unités', '3 unités', '4 dizaines', '3 dizaines'],
    [3, 0],
    '34 = 30 + 4.',
    'Trois dizaines font trente, et quatre unités font quatre. Ensemble, cela fait 34.',
    cibles: ['Les dizaines', 'Les unités'],
  ),
  DefiPratique(
    129,
    GestePratique.enqueter,
    'Le panier de Riko',
    'Combien reste-t-il de pommes ?',
    ['5', '7', '11'],
    [0],
    'Il faut retirer les trois pommes mangées.',
    '8 − 3 = 5. Il reste cinq pommes.',
    situation: 'Riko a 8 pommes. Il en mange 3.',
  ),
  DefiPratique(
    132,
    GestePratique.relier,
    'Le musée des solides',
    'Relie chaque objet à sa forme.',
    ['Cylindre', 'Cube', 'Boule'],
    [1, 2, 0],
    'Regarde les surfaces plates ou arrondies.',
    'Un dé courant est cubique, une balle est une boule, une boîte de conserve est cylindrique.',
    cibles: ['Un dé à six faces', 'Une balle ronde', 'Une boîte de conserve'],
  ),
  DefiPratique(
    157,
    GestePratique.ordonner,
    'La collection des grands nombres',
    'Range du plus petit au plus grand.',
    ['120 004', '12 400', '102 400', '10 240'],
    [3, 1, 2, 0],
    'Commence par le nombre de chiffres, puis compare les chiffres de gauche à droite.',
    '10 240 < 12 400 < 102 400 < 120 004.',
  ),
  DefiPratique(
    158,
    GestePratique.relier,
    'La tablette des fractions',
    'Associe chaque fraction à son écriture décimale.',
    ['0,25', '0,7', '0,05'],
    [1, 2, 0],
    'Sept dixièmes, c’est sept places sur dix.',
    '7/10 = 0,7 ; 5/100 = 0,05 ; 25/100 = 0,25.',
    cibles: ['7/10', '5/100', '25/100'],
  ),
  DefiPratique(
    159,
    GestePratique.ordonner,
    'Les nombres à virgule',
    'Range les nombres du plus petit au plus grand.',
    ['3,8', '3,08', '3,18', '3,81'],
    [1, 2, 0, 3],
    'Tu peux écrire 3,8 comme 3,80.',
    '3,08 < 3,18 < 3,80 < 3,81. Compare les centièmes après les dixièmes.',
  ),
  DefiPratique(
    166,
    GestePratique.relier,
    'La boîte à mesures',
    'Relie chaque grandeur à une unité adaptée.',
    ['Litres', 'Kilogrammes', 'Mètres'],
    [2, 1, 0],
    'Une distance n’est pas une masse ni une contenance.',
    'Une longueur se mesure en mètres, une masse en kilogrammes, une contenance en litres.',
    cibles: [
      'Longueur d’une table',
      'Masse d’un sac de pommes',
      'Contenance d’une bouteille',
    ],
  ),
  DefiPratique(
    168,
    GestePratique.enqueter,
    'Partager équitablement',
    'Combien de cartes va recevoir Riko ?',
    ['4 cartes', '6 cartes', '8 cartes'],
    [1],
    'Divise 24 en quatre parts égales.',
    'Un quart de 24 = 24 ÷ 4 = 6.',
    situation: 'Un paquet contient 24 cartes. Riko reçoit un quart du paquet.',
  ),
  // Sciences du vivant.
  DefiPratique(
    197,
    GestePratique.classer,
    'Le vivant autour de nous',
    'Classe les exemples dans les deux familles.',
    ['Être vivant', 'Objet non vivant'],
    [0, 1, 0, 1],
    'Un être vivant grandit et se nourrit ; un objet fabriqué n’est pas vivant.',
    'Le chat et le haricot vivant grandissent et se nourrissent. La chaise et le caillou ne sont pas vivants.',
    cibles: ['Un chat', 'Une chaise', 'Un plant de haricot', 'Un caillou'],
  ),
  DefiPratique(
    198,
    GestePratique.classer,
    'Animal, plante ou objet ?',
    'Range les éléments dans les trois familles.',
    ['Animal', 'Végétal vivant', 'Objet fabriqué'],
    [2, 0, 1, 1, 0],
    'Une table en bois n’est plus un arbre vivant.',
    'La table est un objet ; le merle et la fourmi sont des animaux ; le chêne et la menthe sont des végétaux.',
    cibles: [
      'Une table en bois',
      'Un merle',
      'Un chêne',
      'Une menthe en pot',
      'Une fourmi',
    ],
  ),
  DefiPratique(
    200,
    GestePratique.ordonner,
    'Du haricot à la plante',
    'Replace les étapes de la vie d’une plante.',
    [
      'Fleur puis fruit',
      'Graine',
      'Croissance des tiges et feuilles',
      'Germination',
    ],
    [1, 3, 2, 0],
    'La graine germe avant que la tige ne grandisse.',
    'Une graine germe, puis la plante grandit et peut fleurir et produire des fruits.',
  ),
  DefiPratique(
    202,
    GestePratique.classer,
    'Le repas des animaux',
    'Classe chaque animal selon ce qu’il mange principalement.',
    ['Herbivore', 'Carnivore', 'Omnivore'],
    [0, 1, 2],
    'Le lièvre mange surtout des végétaux. Le chat mange des proies. Le sanglier mange des aliments variés.',
    'Le lièvre est herbivore, le chat carnivore, le sanglier omnivore.',
    cibles: ['Lièvre', 'Chat', 'Sanglier'],
  ),
  DefiPratique(
    212,
    GestePratique.ordonner,
    'Qui mange qui ?',
    'Monte une chaîne alimentaire, de ce qui pousse vers celui qui le mange.',
    ['Chouette', 'Herbe', 'Campagnol'],
    [1, 2, 0],
    'Le campagnol peut manger de l’herbe, puis la chouette chasser le campagnol.',
    'Herbe puis campagnol puis chouette : la flèche signifie « est mangé par ».',
  ),
  DefiPratique(
    497,
    GestePratique.enqueter,
    'La petite bête mystérieuse',
    'Quelle description correspond aux indices ?',
    ['Une araignée', 'Un insecte', 'Un escargot'],
    [1],
    'Compte les pattes et observe les antennes.',
    'Un insecte possède six pattes et une paire d’antennes ; une araignée a huit pattes.',
    situation:
        'Une petite bête a six pattes, une paire d’antennes et deux ailes.',
  ),
  // Matière, transformations et expériences virtuelles.
  DefiPratique(
    217,
    GestePratique.classer,
    'Les états de la matière',
    'Range chaque exemple selon son état.',
    ['Solide', 'Liquide', 'Gaz'],
    [2, 0, 1, 1],
    'Un gaz occupe le volume dont il dispose. Un liquide coule.',
    'L’air est un gaz, le glaçon un solide, l’eau et l’huile à température ambiante des liquides.',
    cibles: ['Air', 'Glaçon', 'Eau du verre', 'Huile de cuisine'],
  ),
  DefiPratique(
    218,
    GestePratique.relier,
    'L’eau change d’état',
    'Associe chaque transformation à son nom.',
    ['Fusion', 'Solidification'],
    [1, 0],
    'Un glaçon qui fond devient de l’eau liquide.',
    'Eau liquide puis glace : solidification. Glace puis eau liquide : fusion.',
    cibles: ['Eau liquide puis glace', 'Glace puis eau liquide'],
  ),
  DefiPratique(
    224,
    GestePratique.ordonner,
    'Le filtre virtuel',
    'Construis l’expérience sur l’écran, sans boire l’eau filtrée.',
    [
      'Observer ce qui reste dans le filtre',
      'Verser le mélange d’eau et de sable',
      'Placer un filtre au-dessus du récipient',
    ],
    [2, 1, 0],
    'Il faut d’abord installer le matériel.',
    'Le filtre retient les grains de sable. L’eau ainsi filtrée n’est pas nécessairement potable.',
  ),
  DefiPratique(
    234,
    GestePratique.relier,
    'Mesure au laboratoire',
    'Choisis l’instrument adapté à chaque grandeur.',
    ['Éprouvette graduée', 'Balance'],
    [1, 0],
    'Une balance indique une masse ; une éprouvette indique un volume.',
    'Masse d’un objet : balance. Volume d’un liquide : éprouvette graduée.',
    cibles: ['Masse d’un caillou', 'Volume d’eau'],
  ),
  DefiPratique(
    516,
    GestePratique.enqueter,
    'Le caillou dans l’eau',
    'Quel est le volume du caillou ?',
    ['15 mL', '35 mL', '75 mL'],
    [0],
    'Calcule la différence entre le niveau final et le niveau de départ.',
    '35 − 20 = 15 mL. Le volume du caillou est 15 cm³, soit 15 mL.',
    situation:
        'Une éprouvette contient 20 mL d’eau. Quand un caillou est entièrement immergé, la lecture est de 35 mL.',
  ),
  // Langue française.
  DefiPratique(
    100,
    GestePratique.assembler,
    'Les syllabes du moulin',
    'Assemble les deux syllabes du mot MOUTON.',
    ['ton', 'ma', 'mou', 'li'],
    [2, 0],
    'Écoute le début du mot : mou…',
    'MOU + TON forme le mot « mouton ».',
    cibles: ['Début du mot', 'Fin du mot'],
  ),
  DefiPratique(
    102,
    GestePratique.assembler,
    'La phrase qui a du sens',
    'Construis une phrase avec une majuscule, un verbe et un point.',
    ['dans la forêt.', 'court', 'Le renard', 'mangent'],
    [2, 1, 0],
    'Qui court ? Où court-il ?',
    '« Le renard court dans la forêt. » est une phrase complète.',
    cibles: ['Sujet', 'Verbe', 'Fin de la phrase'],
  ),
  DefiPratique(
    104,
    GestePratique.relier,
    'Les mots opposés',
    'Associe chaque mot à son contraire.',
    ['Nuit', 'Froid', 'Petit'],
    [1, 2, 0],
    'Les mots de sens contraire s’opposent.',
    'Chaud / froid ; grand / petit ; jour / nuit sont des antonymes.',
    cibles: ['Chaud', 'Grand', 'Jour'],
  ),
  DefiPratique(
    106,
    GestePratique.enqueter,
    'Que s’est-il passé ?',
    'Quel indice explique le mieux pourquoi Lina a pris son parapluie ?',
    ['Elle a faim.', 'Il pleut dehors.', 'Elle joue au ballon.'],
    [1],
    'Cherche dans la scène les mots qui parlent du temps.',
    'Les gouttes sur la fenêtre et le parapluie permettent de déduire qu’il pleut.',
    situation:
        'Des gouttes frappent la fenêtre. Lina met son manteau et prend son parapluie avant de sortir.',
  ),
  DefiPratique(
    107,
    GestePratique.classer,
    'Les mots ont des métiers',
    'Classe les mots soulignés de la phrase « Le petit chat dort. ».',
    ['Nom', 'Verbe', 'Adjectif'],
    [0, 2, 1],
    'Le nom désigne ; le verbe exprime ici une action ou un état ; l’adjectif précise le nom.',
    '« chat » est un nom, « petit » un adjectif, « dort » un verbe conjugué.',
    cibles: ['chat', 'petit', 'dort'],
  ),
  DefiPratique(
    116,
    GestePratique.enqueter,
    'Lire entre les lignes',
    'Que peut-on déduire sans que le texte le dise directement ?',
    [
      'Inès s’est probablement trompée de salle.',
      'Inès a terminé son goûter.',
      'Inès a perdu son cartable.',
    ],
    [0],
    'Elle regarde un panneau puis revient sur ses pas.',
    'Le texte ne dit pas exactement pourquoi Inès revient, mais le panneau et son changement de direction permettent cette déduction.',
    situation:
        'Inès entre dans la salle 4. Elle lit « Sciences, salle 8 » sur son emploi du temps, puis ressort aussitôt.',
  ),
  DefiPratique(
    123,
    GestePratique.classer,
    'Combien de verbes conjugués ?',
    'Classe les phrases selon leur construction.',
    ['Phrase simple', 'Phrase complexe'],
    [0, 1, 0, 1],
    'Compte les verbes conjugués.',
    'Une phrase simple contient une seule proposition ; une phrase complexe en contient plusieurs.',
    cibles: [
      'Riko prépare son sac.',
      'Riko entre et Lina lui sourit.',
      'Le soleil brille.',
      'Il rentre parce qu’il pleut.',
    ],
  ),
  // Langues vivantes.
  DefiPratique(
    78,
    GestePratique.relier,
    'Hello, my friend!',
    'Associe les expressions anglaises à leur sens.',
    ['Merci', 'Bonjour', 'Au revoir'],
    [1, 0, 2],
    '« Thank you » s’utilise quand on remercie quelqu’un.',
    'Hello = bonjour, Thank you = merci, Goodbye = au revoir.',
    cibles: ['Hello', 'Thank you', 'Goodbye'],
  ),
  DefiPratique(
    79,
    GestePratique.relier,
    'Les couleurs et les nombres',
    'Relie les mots anglais à leur traduction.',
    ['Rouge', 'Deux', 'Bleu', 'Cinq'],
    [1, 3, 0, 2],
    'One, two, three, four, five.',
    'Two = deux ; five = cinq ; red = rouge ; blue = bleu.',
    cibles: ['Two', 'Five', 'Red', 'Blue'],
  ),
  DefiPratique(
    95,
    GestePratique.assembler,
    'Compare les animaux',
    'Assemble la comparaison en anglais.',
    ['bigger', 'small', 'The elephant', 'than the mouse.'],
    [2, 0, 3],
    'Bigger signifie « plus grand » et than permet de comparer.',
    'The elephant is bigger than the mouse. L’éléphant est plus grand que la souris.',
    cibles: ['Sujet', 'is …', 'Complément'],
  ),
  DefiPratique(
    96,
    GestePratique.observer,
    'Where is the museum?',
    'Depuis le parc, trouve la case située juste à droite.',
    [
      'Library',
      'Shop',
      'School',
      'Park',
      'Museum',
      'Café',
      'Station',
      'Hospital',
      'Pool',
    ],
    [4],
    'Right signifie « à droite ». Le parc est sur la deuxième ligne.',
    'The museum is next to the park, on the right : le musée est juste à droite du parc.',
    situation: 'You are at the park. The museum is on your right.',
    colonnes: 3,
  ),
  // Histoire et géographie.
  DefiPratique(
    46,
    GestePratique.ordonner,
    'La frise des grandes périodes',
    'Range les périodes de la plus ancienne à la plus récente.',
    [
      'Moyen Âge',
      'Époque contemporaine',
      'Préhistoire',
      'Antiquité',
      'Temps modernes',
    ],
    [2, 3, 0, 4, 1],
    'La Préhistoire vient avant l’Antiquité.',
    'Préhistoire puis Antiquité puis Moyen Âge puis Temps modernes puis Époque contemporaine.',
  ),
  DefiPratique(
    47,
    GestePratique.relier,
    'Les traces du passé',
    'Relie chaque trace à sa catégorie.',
    ['Objet ancien', 'Document écrit', 'Image ancienne'],
    [1, 0, 2],
    'Une lettre porte un texte ; une poterie est un objet.',
    'Une lettre est un document écrit ; une poterie est un objet ; une photographie ancienne est une image.',
    cibles: ['Lettre de 1900', 'Poterie romaine', 'Photographie de 1910'],
  ),
  DefiPratique(
    61,
    GestePratique.ordonner,
    'La chronologie de 1789',
    'Place les événements dans l’ordre.',
    [
      'Déclaration des droits de l’Homme et du citoyen : 26 août',
      'Prise de la Bastille : 14 juillet',
      'Ouverture des États généraux : 5 mai',
    ],
    [2, 1, 0],
    'Mai vient avant juillet, juillet avant août.',
    'Les États généraux ouvrent en mai ; la Bastille est prise en juillet ; la Déclaration est adoptée en août.',
  ),
  DefiPratique(
    297,
    GestePratique.observer,
    'Le plan de la classe',
    'Touche la place située juste devant le tableau.',
    [
      'Fenêtre',
      'Tableau',
      'Armoire',
      'Table A',
      'Table B',
      'Table C',
      'Porte',
      'Table D',
      'Tapis',
    ],
    [4],
    'Le plan est vu de dessus. Le tableau est au milieu de la première ligne.',
    'La table B est juste devant le tableau, sur la ligne suivante.',
    situation:
        'Le tableau est en haut du plan ; les tables regardent vers le haut.',
    colonnes: 3,
  ),
  DefiPratique(
    299,
    GestePratique.observer,
    'Un repère à gauche',
    'Touche l’objet situé juste à gauche du banc.',
    [
      'Arbre',
      'Fontaine',
      'Vélo',
      'Fleur',
      'Banc',
      'Poubelle',
      'Porte',
      'Chat',
      'Ballon',
    ],
    [3],
    'Le banc est au centre du plan. Gauche, c’est la case juste avant.',
    'La fleur est à gauche du banc.',
    situation: 'Riko observe ce plan sans le tourner.',
    colonnes: 3,
  ),
  DefiPratique(
    301,
    GestePratique.observer,
    'La boussole du village',
    'Quel lieu est juste au nord de la fontaine ?',
    [
      'Bois',
      'École',
      'Maison',
      'Mairie',
      'Fontaine',
      'Boulangerie',
      'Parc',
      'Gare',
      'Stade',
    ],
    [1],
    'Sur ce plan, le nord est vers le haut.',
    'L’école est au nord de la fontaine.',
    situation: 'Nord en haut, sud en bas, est à droite, ouest à gauche.',
    colonnes: 3,
  ),
  DefiPratique(
    312,
    GestePratique.ordonner,
    'Du champ à la tartine',
    'Place les étapes de fabrication du pain.',
    [
      'Cuire le pain',
      'Récolter le blé',
      'Moudre le grain en farine',
      'Acheter une baguette',
    ],
    [1, 2, 0, 3],
    'Le blé est récolté avant d’être transformé.',
    'On récolte le blé, le grain est moulu, puis la farine permet de fabriquer le pain vendu en boulangerie.',
  ),
  // Technologie, logique numérique et IA.
  DefiPratique(
    277,
    GestePratique.relier,
    'La boîte des objets utiles',
    'Relie chaque objet à son usage principal.',
    ['Éclairer', 'Couper', 'Mesurer'],
    [1, 2, 0],
    'Choisis la fonction que l’objet a été conçu pour remplir.',
    'Ciseaux : couper ; règle : mesurer ; lampe : éclairer.',
    cibles: ['Ciseaux', 'Règle', 'Lampe'],
  ),
  DefiPratique(
    283,
    GestePratique.enqueter,
    'Allume la lampe virtuelle',
    'Quel circuit peut allumer l’ampoule ?',
    [
      'Pile puis fil puis lampe puis retour à la pile sans coupure',
      'Pile puis fil puis lampe, retour débranché',
      'Lampe seule sans source d’énergie',
    ],
    [0],
    'Le courant a besoin d’un chemin fermé.',
    'Une petite pile et une ampoule adaptée forment un circuit qui fonctionne si le chemin électrique est fermé. Ne manipule jamais une prise.',
    situation:
        'Cette activité est un modèle à l’écran, sans électricité réelle.',
  ),
  DefiPratique(
    293,
    GestePratique.assembler,
    'Programme le robot',
    'Choisis les commandes qui font aller le robot à gauche puis tout droit deux fois.',
    [
      'Avancer d’une case',
      'Tourner à droite',
      'Avancer de deux cases',
      'Tourner à gauche',
    ],
    [3, 2],
    'Il doit tourner avant d’avancer.',
    'Le programme tourne à gauche puis avance de deux cases dans la nouvelle direction.',
    cibles: ['Instruction 1', 'Instruction 2'],
  ),
  DefiPratique(
    294,
    GestePratique.classer,
    'Les sens et les gestes du robot',
    'Classe les éléments selon leur rôle.',
    ['Capteur : reçoit une information', 'Actionneur : agit'],
    [0, 1, 0, 1],
    'Un capteur détecte ; un actionneur provoque un mouvement ou un effet.',
    'Un capteur de lumière ou de distance mesure une information ; un moteur ou une LED produit un effet.',
    cibles: [
      'Capteur de lumière',
      'Moteur des roues',
      'Capteur de distance',
      'LED',
    ],
  ),
  DefiPratique(
    545,
    GestePratique.enqueter,
    'Fabrique le bon parapluie',
    'Quel matériau convient le mieux pour une toile qui protège de la pluie ?',
    ['Un tissu imperméable', 'Du papier absorbant', 'Une éponge'],
    [0],
    'Le matériau doit empêcher la pluie de traverser.',
    'Un tissu imperméable convient pour une toile de parapluie ; le papier absorbant et l’éponge retiennent l’eau.',
    situation:
        'Le cahier des charges demande une toile souple qui laisse couler l’eau sans la laisser passer.',
  ),
  DefiPratique(
    3,
    GestePratique.classer,
    'Entraîne un tri d’exemples',
    'Donne au modèle les étiquettes correctes des exemples.',
    ['Fruit', 'Animal'],
    [0, 1, 1, 0],
    'Un modèle supervisé reçoit des exemples et leurs étiquettes.',
    'Pomme et poire sont des fruits ; chat et renard sont des animaux. De bons exemples étiquetés aident l’apprentissage.',
    cibles: ['Pomme', 'Chat', 'Renard', 'Poire'],
  ),
  DefiPratique(
    6,
    GestePratique.enqueter,
    'L’IA peut se tromper',
    'Quelle est la meilleure action ?',
    [
      'Répéter la réponse sans vérifier',
      'Vérifier sur une carte fiable',
      'Croire seulement parce que la phrase est bien écrite',
    ],
    [1],
    'Vérifie le fait avec une source fiable.',
    'Paris est en France. Une IA peut produire une réponse fausse avec assurance : il faut vérifier.',
    situation: 'Une IA écrit : « Paris est en Italie. »',
  ),
  DefiPratique(
    7,
    GestePratique.enqueter,
    'Écris une question claire',
    'Quelle demande aidera le mieux à obtenir l’explication souhaitée ?',
    [
      'Explique tout.',
      'Fais un truc sur les plantes.',
      'Explique comment une graine germe en trois phrases, pour un enfant de huit ans.',
    ],
    [2],
    'Une bonne demande donne le sujet, le niveau et la forme souhaitée.',
    'La troisième demande précise le sujet, le nombre de phrases et le public.',
    situation:
        'Riko veut comprendre la germination, avec une explication courte à son âge.',
  ),
  DefiPratique(
    9,
    GestePratique.relier,
    'La chasse aux sources',
    'Associe chaque question à une première source pertinente.',
    ['Dictionnaire', 'Service météo officiel', 'Atlas'],
    [2, 0, 1],
    'Cherche une source faite pour répondre à la question.',
    'Un atlas renseigne sur les lieux, un dictionnaire sur les mots, un service météo sur les prévisions. Compare ensuite plusieurs sources lorsque c’est possible.',
    cibles: [
      'Où est un pays ?',
      'Que signifie un mot ?',
      'Quel temps est annoncé ?',
    ],
  ),
  DefiPratique(
    347,
    GestePratique.assembler,
    'La suite des lucioles',
    'Complète les deux termes qui suivent 2, 4, 6.',
    ['8', '9', '10', '11'],
    [0, 2],
    'Ajoute 2 à chaque étape.',
    '2, 4, 6, 8, 10. Tous ces nombres augmentent de deux.',
    cibles: ['4e nombre', '5e nombre'],
  ),
  DefiPratique(
    349,
    GestePratique.enqueter,
    'Les chapeaux mystérieux',
    'Quelle couleur reste-t-il pour Lina ?',
    ['Bleu', 'Vert', 'Rouge'],
    [1],
    'Élimine les couleurs déjà attribuées.',
    'Riko a le rouge et Noé le bleu ; il ne reste que le vert.',
    situation:
        'Trois amis portent chacun une couleur différente : rouge, bleu, vert. Riko porte du rouge, Noé du bleu.',
  ),
  DefiPratique(
    350,
    GestePratique.observer,
    'La case du sudoku',
    'Repère l’unique case qui crée une répétition à la fois dans sa ligne et dans sa colonne.',
    [
      'Lune',
      'Étoile',
      'Étoile',
      'Soleil',
      'Cœur',
      'Soleil',
      'Lune',
      'Étoile',
      'Étoile',
      'Lune',
      'Soleil',
      'Cœur',
      'Soleil',
      'Cœur',
      'Étoile',
      'Lune',
    ],
    [2],
    'Deux étoiles sont sur la première ligne et deux sur la troisième colonne. Où ces répétitions se croisent-elles ?',
    'La case de la première ligne et de la troisième colonne doit être un cœur, pas une étoile.',
    situation:
        'Chaque ligne et colonne doit contenir quatre symboles différents. Une seule case a été mal recopiée.',
    colonnes: 4,
  ),
  // Vie quotidienne, cuisine, citoyenneté et protection de la planète.
  DefiPratique(
    379,
    GestePratique.ordonner,
    'Le marché de Riko',
    'Classe ces prix du moins cher au plus cher.',
    ['2,09 €', '1,95 €', '2,90 €', '1,50 €'],
    [3, 1, 0, 2],
    'Compare d’abord les euros puis les centimes.',
    '1,50 € < 1,95 € < 2,09 € < 2,90 €.',
  ),
  DefiPratique(
    380,
    GestePratique.enqueter,
    'Un budget de cinq euros',
    'Quel panier respecte le budget ?',
    ['2 € + 2 €', '3 € + 4 €', '4 € + 2 €'],
    [0],
    'Additionne les prix, sans dépasser cinq euros.',
    'Deux plus deux font quatre euros. Il reste un euro.',
    situation: 'Riko a 5 €. Il veut acheter deux choses.',
  ),
  DefiPratique(
    387,
    GestePratique.relier,
    'La dégustation imaginaire',
    'Relie chaque aliment courant à une saveur dominante typique.',
    ['Acide', 'Sucré', 'Salé', 'Amer'],
    [1, 0, 2, 3],
    'Le citron est souvent acide ; le sucre est sucré.',
    'Sucre : sucré ; citron : acide ; sel : salé ; café noir non sucré : amer. Les perceptions peuvent varier.',
    cibles: ['Sucre', 'Citron', 'Sel', 'Café noir non sucré'],
  ),
  DefiPratique(
    390,
    GestePratique.ordonner,
    'Des mains propres',
    'Place les gestes du lavage des mains dans le bon ordre.',
    [
      'Rincer',
      'Mouiller les mains',
      'Savonner et frotter toutes les surfaces',
      'Sécher',
    ],
    [1, 2, 0, 3],
    'Commence avec de l’eau et termine avec un séchage.',
    'On mouille, on frotte au savon, on rince puis on sèche les mains.',
  ),
  DefiPratique(
    393,
    GestePratique.enqueter,
    'Une recette pour huit',
    'Combien faut-il de farine ?',
    ['100 g', '200 g', '400 g'],
    [2],
    'Huit personnes, c’est deux fois quatre personnes.',
    '200 × 2 = 400 g de farine.',
    situation:
        'La recette pour quatre personnes demande 200 g de farine. Riko cuisine pour huit personnes.',
  ),
  DefiPratique(
    237,
    GestePratique.enqueter,
    'Les émotions de Lina',
    'Quelle émotion Lina exprime-t-elle par ses mots ?',
    ['Joie', 'Peur', 'Colère'],
    [0],
    'Écoute ce qu’elle dit, plutôt que de deviner seulement à son visage.',
    'Lina dit qu’elle est heureuse. On ne peut pas toujours deviner les émotions de quelqu’un sans l’écouter.',
    situation: 'Lina sourit et dit : « Je suis heureuse de te retrouver ! »',
  ),
  DefiPratique(
    242,
    GestePratique.relier,
    'La devise à l’école',
    'Associe chaque mot à un exemple.',
    [
      'Aider les autres',
      'Avoir les mêmes droits',
      'Pouvoir exprimer une opinion dans le respect des règles',
    ],
    [2, 1, 0],
    'Pense aux droits et à la solidarité.',
    'La liberté permet notamment de s’exprimer dans le cadre de la loi ; l’égalité garantit les mêmes droits ; la fraternité invite à la solidarité.',
    cibles: ['Liberté', 'Égalité', 'Fraternité'],
  ),
  DefiPratique(
    323,
    GestePratique.classer,
    'La lumière traverse-t-elle ?',
    'Classe les trois matériaux selon la lumière qui passe.',
    ['Transparent', 'Translucide', 'Opaque'],
    [1, 0, 2],
    'Observe si la lumière traverse et si l’on voit nettement à travers.',
    'Le verre dépoli est translucide ; le verre clair transparent ; le carton opaque.',
    cibles: ['Verre dépoli', 'Verre clair', 'Carton'],
  ),
  DefiPratique(
    326,
    GestePratique.relier,
    'La station météo',
    'Relie chaque mesure à son instrument.',
    ['Pluviomètre', 'Thermomètre', 'Anémomètre'],
    [1, 0, 2],
    'Un thermomètre mesure la température ; un anémomètre mesure la vitesse du vent.',
    'Température : thermomètre. Quantité de pluie : pluviomètre. Vitesse du vent : anémomètre.',
    cibles: ['Température', 'Quantité de pluie', 'Vitesse du vent'],
  ),
  DefiPratique(
    327,
    GestePratique.ordonner,
    'Les quatre planètes rocheuses',
    'Range les quatre planètes les plus proches du Soleil, de la plus proche à la plus éloignée.',
    ['Mars', 'Vénus', 'Mercure', 'Terre'],
    [2, 1, 3, 0],
    'Mercure est la plus proche du Soleil.',
    'Mercure puis Vénus puis Terre puis Mars.',
  ),
];

const ateliersPratiques = <DefiPratique>[
  ...ateliersPratiquesOriginaux,
  ...ateliersComplements,
];
final atelierParLecon = Map<int, DefiPratique>.unmodifiable({
  for (final a in ateliersPratiques) a.lecon: a,
});
final idsAteliersPratiques = Set<String>.unmodifiable(
  ateliersPratiques.map((a) => a.id),
);

/// Une partie courte, sans chronomètre ni pénalité. Le moteur ne connaît ni
/// réseau, ni interface, ni progression scolaire : il vérifie des réponses.
class PartiePratique {
  PartiePratique(this.defi)
    : reponses = List<int?>.filled(defi.solution.length, null);
  final DefiPratique defi;
  final List<int?> reponses;
  int emplacement = 0;
  bool erreur = false, aide = false, reussie = false;
  bool get complete => reponses.every((i) => i != null);
  int get correctes =>
      reponses.indexed.where((e) => e.$2 == defi.solution[e.$1]).length;

  void choisirEmplacement(int i) {
    if (!reussie && i >= 0 && i < reponses.length) emplacement = i;
  }

  void placer(int i) {
    if (reussie || i < 0 || i >= defi.choix.length) return;
    if (!defi.libre) {
      final ancien = reponses.indexOf(i);
      if (ancien >= 0 && ancien != emplacement) reponses[ancien] = null;
    }
    reponses[emplacement] = i;
    erreur = false;
    final prochain = reponses.indexOf(null);
    if (prochain >= 0) emplacement = prochain;
  }

  void retirer(int i) {
    if (reussie || i < 0 || i >= reponses.length) return;
    reponses[i] = null;
    emplacement = i;
    erreur = false;
  }

  void recommencer() {
    if (reussie) return;
    reponses.fillRange(0, reponses.length, null);
    emplacement = 0;
    erreur = false;
  }

  bool verifier() {
    if (!complete || reussie) return reussie;
    reussie = defi.accepte(reponses);
    erreur = !reussie;
    return reussie;
  }
}

const _cleAtelier = 'atelier_pratique_v1';

extension ProgresAtelierPratique on Progres {
  Set<String> ateliersReussis({String? profil}) {
    final cle = Progres.cleDe(profil ?? profilActif, _cleAtelier);
    final ids = idsAteliersPratiques;
    return {
      for (final id in prefs.getStringList(cle) ?? const <String>[])
        if (ids.contains(id)) id,
    };
  }

  Future<bool> noterAtelier(DefiPratique defi, {required String profil}) async {
    if (!identical(atelierParLecon[defi.lecon], defi)) return false;
    final ids = ateliersReussis(profil: profil);
    if (!ids.add(defi.id)) return true;
    final ok = await prefs.setStringList(
      Progres.cleDe(profil, _cleAtelier),
      ids.toList()..sort(),
    );
    if (ok) rafraichir();
    return ok;
  }
}
