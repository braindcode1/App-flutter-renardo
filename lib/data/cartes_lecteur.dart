import 'bibliotheque.dart';
import 'eleves.dart';
import 'familles.dart';
import 'perfection.dart';
import 'progres.dart';
import 'saisons.dart';

/// Les sept niveaux du grand lecteur. À chaque niveau, l'avatar de l'enfant prend la forme d'une carte Perfect : une flamme pour les
/// garçons, une princesse et son château pour les filles. Le dernier niveau réunit toutes les couleurs.
enum NiveauLecteur {
  apprenti('Apprenti lecteur', 'Apprentie lectrice', FlammePerfect.cp),
  explorateur('Explorateur des pages', 'Exploratrice des pages', FlammePerfect.ce1),
  gardien('Gardien des histoires', 'Gardienne des histoires', FlammePerfect.ce2),
  magicien('Magicien des mots', 'Magicienne des mots', FlammePerfect.cm1),
  heros('Héros de la bibliothèque', 'Héroïne de la bibliothèque', FlammePerfect.cm2),
  legende('Légende des livres', 'Légende des livres', FlammePerfect.sixieme),
  expert('Expert de la lecture', 'Experte de la lecture', FlammePerfect.sixieme);

  const NiveauLecteur(this._lui, this._elle, this.flamme);
  final String _lui, _elle;
  final FlammePerfect flamme;
  String nom(Eleve e) => e.fille ? _elle : _lui;
  bool get dernier => this == expert;

  /// La lumière autour des cartes du niveau.
  ElementCarte get element => const [ElementCarte.terre, ElementCarte.feu, ElementCarte.feu, ElementCarte.eau, ElementCarte.eau, ElementCarte.air, ElementCarte.ether][index];
  List<CarteLecteur> get cartes => [for (final c in CarteLecteur.values) if (c.niveau == this) c];
}

/// Les trente-cinq cartes « Grand lecteur » : une tous les cinquante livres, chacune avec son super-pouvoir. Quatre compagnons par
/// niveau, puis la cinquième carte est celle de l'enfant transformé. Voix : `lecteur-<numero>`.
enum CarteLecteur implements PouvoirCarte {
  // 50 à 250
  oeil('L\'œil du hibou', 'Tu vois chaque lettre, même toute petite. 10 points de plus.', 106, points: 10),
  oreille('L\'oreille du lapin', 'Tu entends tous les sons des mots. Tu gagnes les égalités.', 8, egalite: true),
  carapace('La carapace calme', 'Tu prends ton temps, et rien ne t\'arrête. Si tu perds, elle te protège.', 41, protege: true),
  patience('Le fil de l\'araignée', 'Tu relies les mots pour faire une phrase. 15 points de plus.', 123, points: 15),
  eveil('L\'éveil de la lecture', 'Ta première transformation\u00a0! 20 points de plus.', null, points: 20),
  // 300 à 500
  ailes('Les ailes du faucon', 'Tes yeux volent d\'un mot à l\'autre. 20 points de plus.', 25, points: 20),
  couleurs('Les mille couleurs', 'Tu changes de voix comme de personnage. Tu échanges les deux forces.', 110, echange: true),
  boussole('La boussole de l\'hirondelle', 'Tu retrouves toujours ta page. 10 points de plus, et tu gagnes les égalités.', 40, points: 10, egalite: true),
  bond('Le grand bond', 'Tu sautes par-dessus les mots difficiles. Une manche gagnée compte double.', 702, doubleManche: true),
  aventure('Le souffle de l\'aventure', 'Ta deuxième transformation\u00a0! 25 points de plus.', null, points: 25),
  // 550 à 750
  memoire('La mémoire de l\'éléphant', 'Tu te souviens de toutes les histoires. 25 points de plus.', 704, points: 25),
  masque('Le masque du raton', 'Aucune énigme ne te résiste. Tu échanges les deux forces.', 107, echange: true),
  bouclier('Le bouclier de l\'ours', 'Tu protèges les histoires et tes amis. 10 points de plus, et elle te protège.', 28, points: 10, protege: true),
  roue('La roue du paon', 'Tu lis à voix haute, et tout le monde écoute. Une manche gagnée compte double.', 717, doubleManche: true),
  serment('Le serment des histoires', 'Ta troisième transformation\u00a0! 30 points de plus.', null, points: 30),
  // 800 à 1000
  lune('La lumière de la chouette', 'Tu lis même entre les lignes. 30 points de plus.', 722, points: 30),
  miel('Le miel des mots', 'Tu choisis toujours le mot juste. 20 points de plus, et tu gagnes les égalités.', 137, points: 20, egalite: true),
  onde('Le chant du dauphin', 'Tes mots voyagent sous la mer. Tu échanges les forces, et tu gagnes les égalités.', 678, echange: true, egalite: true),
  rire('Le vent du zèbre', 'Tu lis vite, et tu comprends tout. 30 points de plus.', 733, points: 30),
  magie('La magie des mots', 'Ta quatrième transformation\u00a0! 35 points de plus.', null, points: 35),
  // 1050 à 1250
  griffe('Le courage du tigre blanc', 'Aucun gros livre ne te fait peur. 35 points de plus.', 700, points: 35),
  bois('Les bois du grand cerf', 'Tes histoires grandissent comme une forêt. 20 points de plus, et elle te protège.', 400, points: 20, protege: true),
  glace('Le trésor des neiges', 'Tu gardes la tête froide. Tu échanges les forces, et elle te protège.', 708, echange: true, protege: true),
  aigle('L\'envol de l\'aigle', 'De là-haut, tu vois toute l\'histoire. 25 points de plus, et la manche compte double.', 402, points: 25, doubleManche: true),
  coeur('Le cœur des héros', 'Ta cinquième transformation\u00a0! 40 points de plus.', null, points: 40),
  // 1300 à 1500
  baleine('Le livre de la baleine', 'Des océans d\'histoires tiennent dans ta tête. 40 points de plus.', 157, points: 40),
  panda('Le souffle du panda', 'Calme et fort à la fois. 30 points de plus, et elle te protège.', 720, points: 30, protege: true),
  loup('L\'appel du loup', 'Toute la meute lit avec toi. 30 points de plus, et la manche compte double.', 719, points: 30, doubleManche: true),
  renne('L\'étoile du renne', 'Tu éclaires les nuits de lecture. Tu échanges les forces, et la manche compte double.', 707, echange: true, doubleManche: true),
  legende('La couronne des légendes', 'Ta sixième transformation\u00a0! 45 points de plus.', null, points: 45),
  // 1550 à 1750
  papillon('Les ailes de papier', 'Chaque page te fait voler. 45 points de plus.', 155, points: 45),
  gazelle('La course des mille pages', 'Tu lis plus vite que le vent. 35 points de plus, et tu gagnes les égalités.', 714, points: 35, egalite: true),
  cygne('La plume du cygne', 'Maintenant, tu peux écrire tes histoires. 35 points de plus, et elle te protège.', 718, points: 35, protege: true),
  sage('La sagesse des chouettes', 'Tu sais lire, et tu sais raconter. 40 points de plus, et la manche compte double.', 762, points: 40, doubleManche: true),
  expert('Le livre infini', 'Ta transformation finale\u00a0! 50 points de plus, elle te protège, et la manche compte double.', null, points: 50, protege: true, doubleManche: true);

  const CarteLecteur(this.nom, this.texte, this.compagnon, {this.points = 0, this.protege = false, this.egalite = false, bool doubleManche = false, this.echange = false}) : double = doubleManche;
  @override
  final String nom, texte;

  /// L'animal dessiné (assets/cartes/carte-N.webp) ; null : l'enfant lui-même, transformé.
  final int? compagnon;
  @override
  final int points;
  @override
  final bool protege, egalite, double, echange;

  static const pas = 50;
  int get numero => index + 1;

  /// Combien de livres il faut avoir lus.
  int get livres => numero * pas;

  /// « 1 000 livres ».
  String get enLivres => '${livres < 1000 ? '' : '1\u00a0'}${livres < 1000 ? livres : '${livres % 1000}'.padLeft(3, '0')} livres';
  NiveauLecteur get niveau => NiveauLecteur.values[index ~/ 5];
  bool get transformation => compagnon == null;
  String? get image => compagnon == null ? null : 'assets/cartes/carte-$compagnon.webp';
  @override
  String get etiquette => 'Carte du lecteur';
  @override
  String get clip => 'lecteur-$numero';
}

/// Les cartes du grand lecteur d'un enfant : elles se comptent avec ses livres lus.
extension GrandLecteur on Progres {
  static const _vues = 'cartes_lecteur_v1', _duel = 'carte_lecteur_duel_v1';
  static const clesCartes = [_vues, _duel];

  List<CarteLecteur> get cartesLecteurGagnees => CarteLecteur.values.take(livresLus.length ~/ CarteLecteur.pas).toList();

  /// Combien de cartes l'enfant a déjà ouvertes ; les suivantes l'attendent dans leur enveloppe.
  int get cartesLecteurVues => (prefs.getInt(cle(_vues)) ?? 0).clamp(0, cartesLecteurGagnees.length);
  CarteLecteur? get carteLecteurAOuvrir => cartesLecteurVues < cartesLecteurGagnees.length ? CarteLecteur.values[cartesLecteurVues] : null;
  Future<void> voirCarteLecteur(CarteLecteur c) async {
    if (c.numero <= cartesLecteurVues) return;
    await prefs.setInt(cle(_vues), c.numero);
    rafraichir();
  }

  List<CarteLecteur> get cartesLecteur => CarteLecteur.values.take(cartesLecteurVues).toList();
  CarteLecteur? get prochaineCarteLecteur => cartesLecteurGagnees.length < CarteLecteur.values.length ? CarteLecteur.values[cartesLecteurGagnees.length] : null;

  /// Le niveau de la dernière carte ouverte ; null avant la première.
  NiveauLecteur? get niveauLecteur => cartesLecteur.lastOrNull?.niveau;

  /// La forme de l'enfant : sa dernière transformation.
  NiveauLecteur? get formeLecteur => cartesLecteur.where((c) => c.transformation).lastOrNull?.niveau;

  /// Le super-pouvoir de lecture qui s'ajoute à une carte cachée Perfect de la même couleur.
  CarteLecteur? pouvoirDe(FlammePerfect f) => cartesLecteur.where((c) => c.transformation && c.niveau.flamme == f).lastOrNull;

  /// La carte que l'enfant emporte dans ses duels.
  CarteLecteur? get carteLecteurDuel => cartesLecteur.where((c) => c.name == prefs.getString(cle(_duel))).firstOrNull;
  Future<void> emporterCarteLecteur(CarteLecteur? c) async {
    c == null ? await prefs.remove(cle(_duel)) : await prefs.setString(cle(_duel), c.name);
    rafraichir();
  }
}
