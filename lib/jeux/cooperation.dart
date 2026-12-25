/// Les énigmes coopératives se jouent sur un seul appareil, sans réseau ni nom.
/// Le guide lit ou décrit un indice ; le constructeur assemble la solution.
/// Les deux rôles alternent après chaque énigme. Une erreur ne coûte rien.
enum NiveauDuo {
  decouverte('CP–CE2'),
  explorateur('CM1–6e');

  const NiveauDuo(this.nom);
  final String nom;
}

class EpreuveDuo {
  const EpreuveDuo({required this.titre, required this.consigne, required this.indice, required this.aide, required this.choix, required this.solution, required this.explication, this.ordre = true});
  final String titre, consigne, indice, aide, explication;
  final List<String> choix;
  final List<int> solution;
  final bool ordre;

  bool accepte(List<int> places) {
    if (places.length != solution.length || places.toSet().length != places.length) return false;
    if (ordre) return List.generate(solution.length, (i) => places[i] == solution[i]).every((x) => x);
    return places.toSet().containsAll(solution);
  }
}

class MissionDuo {
  const MissionDuo(this.id, this.element, this.titre, this.decouverte, this.explorateur);
  // Les identifiants sont ceux de l'aventure : vent = Air, air = Éther.
  final String id, element, titre;
  final List<EpreuveDuo> decouverte, explorateur;
  List<EpreuveDuo> epreuves(NiveauDuo niveau) => niveau == NiveauDuo.decouverte ? decouverte : explorateur;
  String badge(NiveauDuo niveau) => '$id-${niveau.name}';
}

const missionsDuo = <MissionDuo>[
  MissionDuo('terre', 'Terre', 'Le jardin des graines', [
    EpreuveDuo(titre: 'Faire pousser le jardin', consigne: 'Choisis trois actions, dans le bon ordre.', indice: 'La graine a besoin de terre, puis d’eau. Quand la plante grandit, on récolte.', aide: 'On ne peut pas récolter avant que la graine ait poussé.', choix: ['Récolter', 'Planter', 'Arroser', 'Mettre au congélateur'], solution: [1, 2, 0], explication: 'La terre et l’eau permettent à la graine de germer, puis la plante produit ses fruits.'),
    EpreuveDuo(titre: 'Un sol bien vivant', consigne: 'Trouve deux êtres vivants du jardin.', indice: 'Ils grandissent. L’un creuse des galeries ; l’autre a des racines.', aide: 'Un caillou ne grandit pas comme une plante.', choix: ['Ver de terre', 'Caillou', 'Fleur', 'Banc'], solution: [0, 2], ordre: false, explication: 'Le ver de terre est un animal et la fleur une plante. Un sol vivant nourrit les plantes.'),
  ], [
    EpreuveDuo(titre: 'Construire le potager', consigne: 'Choisis dans l’ordre les trois étapes qui préparent la culture.', indice: 'Le sol doit être prêt avant le semis. Ensuite, donne à la graine l’eau dont elle a besoin.', aide: 'Préparer un support, déposer la graine, puis humidifier.', choix: ['Semer', 'Arroser doucement', 'Préparer le sol', 'Récolter immédiatement'], solution: [2, 0, 1], explication: 'Le sol meuble accueille les racines. Un arrosage adapté aide la germination.'),
    EpreuveDuo(titre: 'La forêt se nourrit', consigne: 'Assemble une chaîne alimentaire, de ce qui pousse à son prédateur.', indice: 'Le lièvre mange les plantes. Le renard peut chasser le lièvre. Une chaîne commence souvent par un végétal.', aide: 'Le premier maillon produit sa matière grâce à la lumière du soleil.', choix: ['Lièvre', 'Renard', 'Chêne', 'Pierre'], solution: [2, 0, 1], explication: 'Le chêne fournit de la nourriture au lièvre ; le renard peut se nourrir du lièvre.'),
  ]),
  MissionDuo('feu', 'Feu', 'La forge lumineuse', [
    EpreuveDuo(titre: 'Éclairer sans danger', consigne: 'Choisis de quoi préparer une lampe à pile.', indice: 'Pour la lampe, prends une pile et une ampoule. Un adulte aide à les relier.', aide: 'Une pile fournit de l’énergie et une ampoule donne de la lumière.', choix: ['Pile', 'Verre d’eau', 'Ampoule', 'Feuille'], solution: [0, 2], ordre: false, explication: 'Une petite pile et une ampoule adaptée peuvent faire de la lumière ; le courant du secteur est réservé aux adultes.'),
    EpreuveDuo(titre: 'Les couleurs chaudes', consigne: 'Sélectionne les deux couleurs chaudes.', indice: 'Pense à une braise et à une orange. Les couleurs ne sont pas des températures.', aide: 'Le ciel bleu n’est pas une couleur chaude dans ce classement artistique.', choix: ['Bleu', 'Orange', 'Rouge', 'Vert'], solution: [1, 2], ordre: false, explication: 'Le rouge et l’orange sont des couleurs dites chaudes en art.'),
  ], [
    EpreuveDuo(titre: 'Restaurer le circuit', consigne: 'Choisis trois éléments d’un circuit électrique simple.', indice: 'Une source apporte l’énergie. Des fils la transportent. Une lampe utilise cette énergie.', aide: 'Pas besoin de prise de courant pour une maquette à petite pile.', choix: ['Lampe', 'Pile', 'Fils conducteurs', 'Ficelle'], solution: [0, 1, 2], ordre: false, explication: 'Un circuit fermé relie une pile à une lampe par des fils conducteurs.'),
    EpreuveDuo(titre: 'La cuisine du soleil', consigne: 'Ordonne les transformations de l’eau quand on la refroidit depuis l’état gazeux.', indice: 'Les gaz peuvent devenir liquides, puis les liquides devenir solides. C’est l’inverse du réchauffement.', aide: 'La glace est le dernier état de ce trajet.', choix: ['Eau liquide', 'Glace', 'Vapeur d’eau', 'Air'], solution: [2, 0, 1], explication: 'La vapeur d’eau se condense en eau liquide, qui peut ensuite se solidifier.'),
  ]),
  MissionDuo('eau', 'Eau', 'Le pont de la rivière', [
    EpreuveDuo(titre: 'Le voyage de l’eau', consigne: 'Replace les trois étapes du voyage d’une goutte.', indice: 'La pluie tombe. Une rivière l’emporte. Elle peut rejoindre la mer.', aide: 'Commence par le ciel et termine par la grande étendue salée.', choix: ['Rivière', 'Pluie', 'Mer', 'Étoile'], solution: [1, 0, 2], explication: 'Une goutte tombée en pluie peut rejoindre une rivière puis la mer.'),
    EpreuveDuo(titre: 'Économiser l’eau', consigne: 'Choisis deux gestes qui économisent l’eau.', indice: 'Ferme le robinet pendant le brossage et utilise un arrosoir sans gaspiller.', aide: 'Un robinet ouvert pour rien laisse partir de l’eau.', choix: ['Fermer le robinet', 'Le laisser couler', 'Jouer à jeter de l’eau', 'Arroser avec mesure'], solution: [0, 3], ordre: false, explication: 'De petits gestes économisent l’eau potable.'),
  ], [
    EpreuveDuo(titre: 'Remplir l’écluse', consigne: 'Choisis deux récipients qui apportent ensemble exactement 1 litre.', indice: 'Un litre correspond à 1000 millilitres. Additionne les quantités indiquées.', aide: 'Cherche deux nombres dont la somme est 1000.', choix: ['250 mL', '400 mL', '750 mL', '500 mL'], solution: [0, 2], ordre: false, explication: '250 + 750 = 1000 mL, soit 1 L.'),
    EpreuveDuo(titre: 'Nettoyer la rivière', consigne: 'Mets dans l’ordre : séparer du sable et du sel dissous dans l’eau.', indice: 'Le sable reste dans un filtre. Le sel dissous passe avec l’eau. L’évaporation permet ensuite de retrouver le sel.', aide: 'Filtre avant de faire évaporer l’eau, avec un adulte.', choix: ['Filtrer le mélange', 'Évaporer l’eau filtrée avec un adulte', 'Récupérer le sel', 'Ajouter du sable'], solution: [0, 1, 2], explication: 'La filtration sépare les solides non dissous ; l’évaporation sépare l’eau du sel dissous.'),
  ]),
  MissionDuo('vent', 'Air', 'Les moulins du vent', [
    EpreuveDuo(titre: 'Choisir un engin du ciel', consigne: 'Sélectionne deux objets qui utilisent l’air pour voler.', indice: 'L’un tient au bout d’une ficelle et l’autre a des ailes.', aide: 'Un bateau avance surtout sur l’eau.', choix: ['Bateau', 'Cerf-volant', 'Avion', 'Train'], solution: [1, 2], ordre: false, explication: 'Le cerf-volant et l’avion utilisent le mouvement de l’air.'),
    EpreuveDuo(titre: 'Le message du moulin', consigne: 'Construis la phrase dans l’ordre.', indice: 'Commence par le vent, puis un verbe, puis le nom de l’objet qui tourne.', aide: 'Qui fait l’action ? Que fait-il ? Sur quoi ?', choix: ['le moulin', 'fait tourner', 'Le vent', 'mange'], solution: [2, 1, 0], explication: '« Le vent fait tourner le moulin » donne un sens complet.'),
  ], [
    EpreuveDuo(titre: 'Un moulin qui tourne', consigne: 'Choisis les étapes de la transformation de l’énergie.', indice: 'Un air en mouvement entraîne les pales, puis un générateur peut produire de l’électricité.', aide: 'L’électricité arrive à la fin de la chaîne.', choix: ['Rotation des pales', 'Vent', 'Électricité', 'Glace'], solution: [1, 0, 2], explication: 'L’éolienne transforme une partie de l’énergie du vent en énergie électrique.'),
    EpreuveDuo(titre: 'Le carnet de voyage', consigne: 'Reconstruis la phrase en anglais.', indice: 'Commence par « we » (nous). Le verbe « fly » signifie voler. Termine par « a kite » (un cerf-volant).', aide: 'Sujet, verbe, complément.', choix: ['a kite', 'fly', 'We', 'swim'], solution: [2, 1, 0], explication: '« We fly a kite » signifie « Nous faisons voler un cerf-volant ».'),
  ]),
  MissionDuo('air', 'Éther', 'Les étoiles du savoir', [
    EpreuveDuo(titre: 'Le ciel et la Terre', consigne: 'Trouve les deux objets célestes que l’on voit depuis la Terre.', indice: 'L’un éclaire le jour ; l’autre change d’aspect au fil du mois.', aide: 'Le soleil est une étoile ; la lune est un satellite.', choix: ['Soleil', 'Arbre', 'Lune', 'Moulin'], solution: [0, 2], ordre: false, explication: 'Le Soleil est l’étoile de notre système, la Lune notre satellite naturel.'),
    EpreuveDuo(titre: 'Les étoiles au bon rang', consigne: 'Range trois nombres du plus petit au plus grand.', indice: 'Le premier est le nombre de roues d’un vélo. Le dernier est le nombre de doigts d’une main.', aide: 'Compare 2, 3 et 5.', choix: ['5', '2', '3', '8'], solution: [1, 2, 0], explication: '2 est plus petit que 3, qui est plus petit que 5.'),
  ], [
    EpreuveDuo(titre: 'Le code des constellations', consigne: 'Construis les trois termes suivants de la suite 3, 6, 9.', indice: 'Chaque nouvelle étoile augmente le nombre de 3. Continue la même règle.', aide: '9 + 3 = 12. Puis recommence.', choix: ['18', '12', '14', '15'], solution: [1, 3, 0], explication: 'La suite est 3, 6, 9, 12, 15, 18 : on ajoute 3 à chaque pas.'),
    EpreuveDuo(titre: 'Les orbites', consigne: 'Place ces planètes de la plus proche du Soleil à la plus éloignée.', indice: 'Mercure est avant Vénus, puis vient la Terre. Mars est encore plus loin.', aide: 'De ces choix, sélectionne les trois plus proches.', choix: ['Mars', 'Terre', 'Mercure', 'Vénus'], solution: [2, 3, 1], explication: 'Dans l’ordre depuis le Soleil : Mercure, Vénus, Terre, puis Mars.'),
  ]),
  MissionDuo('harmonie', 'Amour', 'Le village des amis', [
    EpreuveDuo(titre: 'Un ami est triste', consigne: 'Choisis deux gestes qui peuvent l’aider.', indice: 'Écoute ses mots et demande-lui ce qu’il souhaite. Il peut aussi avoir besoin d’être tranquille.', aide: 'On ne décide pas à la place de l’autre.', choix: ['Écouter', 'Se moquer', 'Forcer un câlin', 'Demander ce qui aiderait'], solution: [0, 3], ordre: false, explication: 'Être attentif et respecter les choix de l’autre aide à vivre ensemble.'),
    EpreuveDuo(titre: 'Réunir les amis', consigne: 'Mets dans l’ordre les étapes d’un accord.', indice: 'Chacun dit son idée, puis on écoute les autres, ensuite on cherche une solution ensemble.', aide: 'Il faut entendre les idées avant de décider.', choix: ['Chercher une solution', 'Dire son idée', 'Écouter les autres', 'Imposer son choix'], solution: [1, 2, 0], explication: 'La coopération écoute tout le monde et cherche un accord.'),
  ], [
    EpreuveDuo(titre: 'Partager le jardin', consigne: 'Choisis les trois gestes qui aident à résoudre un désaccord.', indice: 'Chacun exprime son besoin sans insulter, écoute l’autre et propose un compromis. On peut demander un adulte si nécessaire.', aide: 'Cherche les trois gestes respectueux plutôt que l’ordre imposé.', choix: ['Exprimer son besoin', 'Imposer sa décision', 'Écouter sans interrompre', 'Proposer un compromis'], solution: [0, 2, 3], ordre: false, explication: 'Un compromis respecte les besoins de chacun, sans violence et sans forcer quelqu’un.'),
    EpreuveDuo(titre: 'Un projet à deux', consigne: 'Ordonne les étapes pour construire un projet ensemble.', indice: 'D’abord choisir un objectif commun, ensuite répartir les rôles, enfin vérifier ensemble le résultat.', aide: 'On choisit le but avant les tâches.', choix: ['Répartir les rôles', 'Vérifier ensemble', 'Décider d’un but commun', 'Choisir seul'], solution: [2, 0, 1], explication: 'Une équipe définit un but, partage les tâches et vérifie ensemble.'),
  ]),
];

enum PhaseDuo { guide, constructeur, reussie, terminee }

/// Règles d'une partie, sans interface ni persistance.
class PartieDuo {
  PartieDuo(this.mission, this.niveau);
  final MissionDuo mission;
  final NiveauDuo niveau;
  int numero = 0;
  PhaseDuo phase = PhaseDuo.guide;
  final List<int> _places = [];
  bool essai = false, aide = false;
  List<int> get places => List.unmodifiable(_places);
  List<EpreuveDuo> get epreuves => mission.epreuves(niveau);
  EpreuveDuo get epreuve => epreuves[numero];
  bool get guideAdulte => numero.isEven;
  bool get complete => phase == PhaseDuo.terminee;

  void passerAuConstructeur() {
    if (phase == PhaseDuo.guide) phase = PhaseDuo.constructeur;
  }

  void revoirIndice() {
    if (phase == PhaseDuo.constructeur) phase = PhaseDuo.guide;
  }

  void ajouter(int i) {
    if (phase != PhaseDuo.constructeur || i < 0 || i >= epreuve.choix.length || _places.contains(i) || _places.length >= epreuve.solution.length) return;
    _places.add(i);
    essai = false;
  }

  void retirer(int i) {
    if (phase != PhaseDuo.constructeur) return;
    _places.remove(i);
    essai = false;
  }

  void effacer() {
    if (phase != PhaseDuo.constructeur) return;
    _places.clear();
    essai = false;
  }

  void demanderAide() => aide = true;

  bool valider() {
    if (phase != PhaseDuo.constructeur || _places.length != epreuve.solution.length) return false;
    if (!epreuve.accepte(_places)) {
      essai = true;
      return false;
    }
    phase = PhaseDuo.reussie;
    return true;
  }

  void suivante() {
    if (phase != PhaseDuo.reussie) return;
    if (numero + 1 == epreuves.length) {
      phase = PhaseDuo.terminee;
    } else {
      numero++;
      phase = PhaseDuo.guide;
      _places.clear();
      essai = false;
      aide = false;
    }
  }
}
