import 'dart:math';

import 'package:flutter/material.dart';

import '../jeux/catalogue.dart';
import 'aventure.dart';
import 'cartes.dart';
import 'contenu.dart';
import 'devoirs.dart';
import 'monde.dart';
import 'saisons.dart';
import 'perfection.dart';
import 'progres.dart';

/// Le nom de la carte la plus forte. Un seul endroit à changer pour la renommer partout (la voix « cartes-cri » le dit
/// aussi).
const nomUltra = 'Ultra Instinct';

/// Les cinq éléments des cartes. Chacun est fort contre le suivant : l'eau éteint le feu, le feu réchauffe l'air, l'air
/// monte jusqu'à l'éther (le ciel des étoiles), l'éther porte la terre, la terre boit l'eau. Le sixième, l'[amour], n'a
/// pas de carte et ne bat personne : il réunit les familles. La connaissance les relie tous.
enum ElementCarte {
  eau('Eau', 'L\'Eau', Icons.water_drop_rounded, Color(0xFF1492C8), Color(0xFF9BE8FF), Color(0xFF07365C)),
  feu('Feu', 'Le Feu', Icons.local_fire_department_rounded, Color(0xFFE8481C), Color(0xFFFFC55A), Color(0xFF5C1206)),
  air('Air', 'L\'Air', Icons.air_rounded, Color(0xFF35A79C), Color(0xFFD8FFF4), Color(0xFF0B4540)),
  ether('Éther', 'L\'Éther', Icons.auto_awesome_rounded, Color(0xFF8A5BE0), Color(0xFFE6D6FF), Color(0xFF2B1660)),
  terre('Terre', 'La Terre', Icons.terrain_rounded, Color(0xFF3F9A3A), Color(0xFFF2E27A), Color(0xFF173F16));

  const ElementCarte(this.nom, this.avecArticle, this.icone, this.couleur, this.clair, this.sombre);
  final String nom, avecArticle;
  final IconData icone;
  final Color couleur, clair, sombre;

  ElementCarte get faible => values[(index + 1) % values.length];
  bool bat(ElementCarte autre) => faible == autre;
  String get embleme => 'assets/cartes/ultra/element-$name.webp';
  String get decor => 'assets/cartes/ultra/ultra-$name.webp';

  /// L'élément d'une matière : son monde dans l'aventure.
  static ElementCarte deMatiere(String id) => lieuxElements.firstWhere((m) => m.matieres.contains(id), orElse: () => mondesElements.first).element;
}

/// Le sixième élément, celui qui réunit : le cœur au milieu de la ronde, et le bonus des amis de la nature.
const amour = (nom: 'Amour', icone: Icons.favorite_rounded, couleur: Color(0xFFE0446A), clair: Color(0xFFFFC2D2), sombre: Color(0xFF6B1230));

/// Les trois formes d'une carte : elle se métamorphose avec les étoiles de la leçon.
const formes = ['Éveil', 'Énergie', 'Super'];

/// Un élève de la classe de Riko, dans sa forme transformée ([image], tool/enfants/eleves.json).
class EleveUltra {
  const EleveUltra(this.id, this.nom, this.element);
  final String id, nom;
  final ElementCarte element;
  String get image => 'assets/cartes/ultra/eleve-$id.webp';
}

/// Cinq élèves par élément.
const elevesUltra = [
  EleveUltra('noe', 'Noé', ElementCarte.terre),
  EleveUltra('hugo', 'Hugo', ElementCarte.terre),
  EleveUltra('aya', 'Aya', ElementCarte.terre),
  EleveUltra('samuel', 'Samuel', ElementCarte.terre),
  EleveUltra('rayan', 'Rayan', ElementCarte.terre),
  EleveUltra('kenji', 'Kenji', ElementCarte.feu),
  EleveUltra('chloe', 'Chloé', ElementCarte.feu),
  EleveUltra('emma', 'Emma', ElementCarte.feu),
  EleveUltra('nathan', 'Nathan', ElementCarte.feu),
  EleveUltra('fatou', 'Fatou', ElementCarte.feu),
  EleveUltra('adam', 'Adam', ElementCarte.eau),
  EleveUltra('lucas', 'Lucas', ElementCarte.eau),
  EleveUltra('malik', 'Malik', ElementCarte.eau),
  EleveUltra('jade', 'Jade', ElementCarte.eau),
  EleveUltra('mei', 'Mei', ElementCarte.eau),
  EleveUltra('awa', 'Awa', ElementCarte.ether),
  EleveUltra('ines', 'Inès', ElementCarte.ether),
  EleveUltra('leo', 'Léo', ElementCarte.ether),
  EleveUltra('zoe', 'Zoé', ElementCarte.ether),
  EleveUltra('priya', 'Priya', ElementCarte.ether),
  EleveUltra('lina', 'Lina', ElementCarte.air),
  EleveUltra('ibrahim', 'Ibrahim', ElementCarte.air),
  EleveUltra('lucia', 'Lucía', ElementCarte.air),
  EleveUltra('tom', 'Tom', ElementCarte.air),
  EleveUltra('sofia', 'Sofia', ElementCarte.air),
];

/// Les cinq cartes d'une famille.
enum Membre {
  animal('L\'animal', '1 étoile', Icons.pets_rounded),
  vege('Le Végéfruité', '2 étoiles', Icons.eco_rounded),
  pays('Le pays', '3 étoiles', Icons.public_rounded),
  nature('La nature', 'le devoir', Icons.local_florist_rounded),
  element('L\'élément', 'le jeu du cours', Icons.auto_awesome_rounded);

  const Membre(this.nom, this.gain, this.icone);
  final String nom, gain;
  final IconData icone;
}

/// La famille d'une leçon : l'animal, le Végéfruité, la nature (ou le matériel), le pays et l'élément. Réunie, elle
/// fait apparaître la carte la plus forte. Tout se calcule avec les progrès de l'enfant : rien ne s'achète, rien n'est
/// tiré au hasard.
class FamilleCartes {
  FamilleCartes(this.lecon, this.album);
  final Activite lecon;
  final Album album;
  Progres get progres => album.progres;
  int get num => lecon.num;

  late final CarteAlbum? animal = album.deLecon(lecon, dans: Collection.foret), vege = album.deLecon(lecon, dans: Collection.vege);
  late final CarteDevoir? nature = CarteDevoir.toutes[num];

  /// Le pays de la leçon ; sinon, celui de la plante ou de l'objet.
  late final Pays? pays = Monde.pays.where((p) => p.code == (TourDuMonde.paysDe(num) ?? nature?.pays)).firstOrNull;
  late final MatiereEcole matiere = album.contenu.salleDuChapitre(lecon.chap).matiere;
  late final ElementCarte element = ElementCarte.deMatiere(matiere.id);
  late final int etoiles = progres.etoiles(num);

  /// L'élève qui se transforme sur la carte la plus forte.
  late final EleveUltra eleve = elevesUltra.where((x) => x.element == element).elementAt(num % 5);

  late final Set<Membre> gagnees = {
    if (etoiles >= 1) Membre.animal,
    if (etoiles >= 2) Membre.vege,
    if (etoiles >= 3) Membre.pays,
    if (progres.devoirFait(num)) Membre.nature,
    if (progres.faite(num) && (jeuxDesCours(album.contenu)[num] == null || progres.etoilesJeu(jeuxDesCours(album.contenu)[num]!.id) > 0)) Membre.element,
  };
  bool get complete => gagnees.length == Membre.values.length;

  /// Les forces de la carte réunie : celles de l'animal en or, et cinquante de plus.
  (int, int, int) get forces {
    final f = animal?.forces ?? (50, 50, 50);
    return (f.$1 + 50, f.$2 + 50, f.$3 + 50);
  }

  static List<FamilleCartes> toutes(Album a) => [for (final l in a.contenu.activites) if (Album.catalogue.containsKey('${l.num}')) FamilleCartes(l, a)];
}

/// Les cartes magiques : un kart, des chaussures ou un artefact du jeu des éléments, transformé, pour chaque matière.
const objetsMagiques = {
  'biologie': 'Le kart de la forêt',
  'cuisine': 'La maison citrouille',
  'histoire': 'Le château',
  'geographie': 'Le tunnel du vieux tronc',
  'techno': 'Le bolide de feu',
  'ia': 'La fusée de jeu',
  'art': 'L\'arc de ballons',
  'sport': 'Les baskets de vent',
  'securite': 'Le phare',
  'chimie': 'La fontaine à l\'étoile',
  'maths': 'Le kart des vagues',
  'argent': 'La boîte surprise',
  'emc': 'La grande roue',
  'francais': 'Le kart du vent',
  'anglais': 'La montgolfière',
  'espagnol': 'Le grand manège',
  'contes': 'Le dragon de bois',
  'musique': 'La tribune',
  'terre': 'Le kart des nuages',
  'temps': 'Le moulin',
  'logique': 'La pierre des énigmes',
  'apprendre': 'L\'Arbre-Livre',
  'monde': 'Les semelles à ressorts',
  'citoyennete': 'La lanterne',
  'cultures': 'La boussole des cœurs',
  'evar': 'Le bouclier du respect',
  'langues': 'Le coquillage des paroles',
};

/// La carte magique d'une matière : elle se gagne quand toutes les familles de la matière sont réunies. Dans un duel,
/// elle ajoute [Duel.magie] points, une seule fois.
class CarteMagique {
  CarteMagique(this.matiere, this.familles);
  final MatiereEcole matiere;
  final List<FamilleCartes> familles;

  late final int reunies = familles.where((f) => f.complete).length;
  int get total => familles.length;
  bool get gagnee => reunies == total;
  String get id => matiere.id;
  String get nom => objetsMagiques[id]!;
  ElementCarte get element => ElementCarte.deMatiere(id);
  String get image => 'assets/cartes/ultra/magie-$id.webp';

  static List<CarteMagique> toutes(Album a, [List<FamilleCartes>? familles]) {
    final par = <String, List<FamilleCartes>>{};
    for (final f in familles ?? FamilleCartes.toutes(a)) {
      (par[f.matiere.id] ??= []).add(f);
    }
    return [for (final l in par.values) if (objetsMagiques.containsKey(l.first.matiere.id)) CarteMagique(l.first.matiere, l)];
  }
}

/// La fin du jeu : toutes les cartes magiques réunies font apparaître la carte suprême, et tous les objets de
/// l'aventure sont offerts.
class FinDuJeu {
  FinDuJeu(this.magies);
  FinDuJeu.de(Album a) : this(CarteMagique.toutes(a));
  final List<CarteMagique> magies;
  static const image = 'assets/cartes/ultra/supreme-riko.webp', ciel = 'assets/cartes/ultra/fin-ciel.webp';

  int get total => magies.length;
  late final int gagnees = magies.where((m) => m.gagnee).length, familles = magies.fold(0, (n, m) => n + m.total);
  bool get finie => total > 0 && gagnees == total;
}

extension Familles on Progres {
  static const cleUltras = 'ultras_v1', cleDuels = 'duels_v1', cleMagies = 'magies_v1', cleFin = 'fin_v1';

  /// Les cartes magiques dont l'enfant a déjà vu la fête.
  Set<String> get magiesVues => {...?prefs.getStringList(cle(cleMagies))};
  Future<void> voirMagie(String matiere) async {
    await prefs.setStringList(cle(cleMagies), [...{...magiesVues, matiere}]);
    rafraichir();
  }

  /// L'enfant a vu la fin du jeu : la carte suprême est à lui, et l'aventure lui offre tous ses objets.
  bool get finVue => prefs.getBool(cle(cleFin)) ?? false;
  Future<void> voirFin() async {
    await prefs.setBool(cle(cleFin), true);
    await consigner('fin-du-jeu');
    rafraichir();
  }

  /// Les familles réunies dont l'enfant a déjà vu la fête.
  Set<int> get ultrasVues => {for (final e in prefs.getStringList(cle(cleUltras)) ?? const <String>[]) ?int.tryParse(e)};
  Future<void> voirUltra(int lecon) async {
    await prefs.setStringList(cle(cleUltras), [for (final n in {...ultrasVues, lecon}) '$n']);
    rafraichir();
  }

  int get duelsGagnes => prefs.getInt(cle(cleDuels)) ?? 0;
  Future<void> gagnerDuel() async {
    await prefs.setInt(cle(cleDuels), duelsGagnes + 1);
    await consigner('duel');
    rafraichir();
  }
}

// ——— Le duel ———

enum Force {
  savoir('Savoir', Icons.menu_book_rounded, Color(0xFF2864B7)),
  courage('Courage', Icons.shield_rounded, Color(0xFFC0392B)),
  vitesse('Vitesse', Icons.bolt_rounded, Color(0xFF2E8B57));

  const Force(this.nom, this.icone, this.couleur);
  final String nom;
  final IconData icone;
  final Color couleur;
}

/// Une carte posée dans un duel. [effet] : S, C, V (+20 dans une force), D (double la plus basse), P (deux points si tu
/// gagnes), B (si tu perds, l'autre ne marque pas).
class CarteDuel {
  const CarteDuel({required this.famille, required this.membre, required this.metal, required this.nom, required this.forces, required this.effet, this.amis = const {}});
  final FamilleCartes famille;

  /// null : la carte réunie, la plus forte.
  final Membre? membre;
  final Metal metal;
  final String nom, effet;
  final (int, int, int) forces;

  /// Les animaux que l'enfant possède : ils aident la plante qu'ils aiment.
  final Set<String> amis;
  ElementCarte get element => famille.element;
  bool get ultra => membre == null;
  String get cle => '${famille.num}-${membre?.name ?? 'ultra'}';

  int brute(Force f) => switch (f) { Force.savoir => forces.$1, Force.courage => forces.$2, Force.vitesse => forces.$3 };
  bool get aidee => jardinAmour.matieres.contains(famille.matiere.id) || membre == Membre.nature && amis.contains(famille.nature?.animal);

  /// L'Amour donne dix points : à la plante que ton animal aime, et aux cartes du jardin (« Le monde et nous »).
  static const bonusAmour = 10;

  /// Ce que vaut une force, avec le pouvoir et l'animal ami, avant l'élément.
  int valeur(Force f) {
    final basse = Force.values.reduce((a, b) => brute(b) < brute(a) ? b : a);
    final plus = switch (effet) { 'S' when f == Force.savoir => 20, 'C' when f == Force.courage => 20, 'V' when f == Force.vitesse => 20, 'D' when f == basse => brute(f), _ => 0 };
    return brute(f) + plus + (aidee ? bonusAmour : 0);
  }

  /// Avec l'avantage de l'élément.
  int contre(CarteDuel autre, Force f) => valeur(f) + (element.bat(autre.element) ? 20 : 0);

  static CarteDuel animal(FamilleCartes f, Metal m) => CarteDuel(famille: f, membre: Membre.animal, metal: m, nom: f.animal!.nom, forces: _en(f.animal!.forces, m), effet: _effet(Album.catalogue['${f.num}']?['effet'] as String?));
  static CarteDuel vege(FamilleCartes f, Metal m) => CarteDuel(famille: f, membre: Membre.vege, metal: m, nom: f.vege!.nom, forces: _en(f.vege!.forces, m), effet: _effet(Album.catalogue['${f.num}']?['effet'] as String?));
  static CarteDuel nature(FamilleCartes f, Metal m, Set<String> amis) => CarteDuel(famille: f, membre: Membre.nature, metal: m, nom: f.nature!.nom, forces: _en((f.animal!.forces.$3, f.animal!.forces.$1, f.animal!.forces.$2), m), effet: f.nature!.effet, amis: amis);
  static CarteDuel reunie(FamilleCartes f) => CarteDuel(famille: f, membre: null, metal: Metal.or, nom: f.animal!.nom, forces: f.forces, effet: 'P');
  static (int, int, int) _en((int, int, int) f, Metal m) => (f.$1 + 10 * m.index, f.$2 + 10 * m.index, f.$3 + 10 * m.index);

  /// Les pouvoirs qui demandent deux joueurs autour d'une table (R, X) deviennent « double ta force la plus basse ».
  static String _effet(String? e) => 'SCVDPB'.contains(e ?? '?') ? e! : 'D';
}

/// Les phrases des pouvoirs, enregistrées par le professeur (clips « cartes-effet-… »).
const effetsDuel = {
  'S': 'Son pouvoir : vingt points de Savoir en plus.',
  'C': 'Son pouvoir : vingt points de Courage en plus.',
  'V': 'Son pouvoir : vingt points de Vitesse en plus.',
  'D': 'Son pouvoir : elle double sa force la plus basse.',
  'P': 'Son pouvoir : si tu gagnes, tu marques deux points.',
  'B': 'Son pouvoir : si tu perds la manche, Riko ne marque pas.',
};

/// Une partie contre Riko : cinq cartes chacun, le premier à trois points gagne. Aucune carte n'est jamais perdue.
class Duel {
  Duel(Album album, {Random? hasard}) : _hasard = hasard ?? Random() {
    final familles = FamilleCartes.toutes(album);
    magies = CarteMagique.toutes(album, familles).where((m) => m.gagnee).toList();
    supreme = album.progres.finVue;
    noel = album.progres.carteDeDuel;
    cachees = album.progres.cartesCachees.length;
    final mesFamilles = [for (final f in familles) if (f.gagnees.isNotEmpty) f];
    final amis = {for (final f in mesFamilles) if (f.gagnees.contains(Membre.animal)) (Album.catalogue['${f.num}'] as Map)['fiche'] as String};
    final possibles = [
      for (final f in mesFamilles) ...[
        if (f.gagnees.contains(Membre.animal)) CarteDuel.animal(f, _metal(f)),
        if (f.gagnees.contains(Membre.vege)) CarteDuel.vege(f, _metal(f)),
        if (f.gagnees.contains(Membre.nature) && f.nature != null) CarteDuel.nature(f, _metal(f), amis),
      ],
    ]..shuffle(_hasard);
    final ultras = [for (final f in mesFamilles) if (f.complete) CarteDuel.reunie(f)]..shuffle(_hasard);
    main.addAll([...ultras.take(1), ...possibles.take(ultras.isEmpty ? taille : taille - 1)]);
    pretees = taille - main.length;
    // les débutants jouent avec des cartes prêtées par Riko
    final libres = [for (final f in familles) if (!main.any((c) => c.famille.num == f.num)) f]..shuffle(_hasard);
    for (var i = 0; main.length < taille; i++) {
      main.add(CarteDuel.animal(libres[i], Metal.bronze));
    }
    final niveau = main.where((c) => !c.ultra).fold(0, (n, c) => n + c.metal.index) / taille;
    for (final f in libres.reversed.take(taille)) {
      riko.add(_hasard.nextBool() ? CarteDuel.animal(f, Metal.values[niveau.round()]) : CarteDuel.vege(f, Metal.values[niveau.round()]));
    }
  }
  static const taille = 5, but = 3, magie = 30;

  /// Les cartes magiques de l'enfant : une seule se joue, une fois par duel.
  late final List<CarteMagique> magies;
  bool magieJouee = false;

  /// Avec la carte suprême, la carte magique se joue à chaque manche.
  late final bool supreme;
  /// La carte de Noël ou de la saison, si l'enfant l'a ouverte : une fois par duel, à la place de la carte magique.
  late final PouvoirCarte? noel;
  bool noelJoue = false;
  bool get noelPret => noel != null && !noelJoue;

  /// Les points de la dernière manche : (moi, Riko).
  (int, int) points = (0, 0);
  /// Les cartes cachées Perfect se jouent comme une carte magique.
  late final int cachees;
  bool get magiePrete => (magies.isNotEmpty || cachees > 0) && !magieJouee;
  final Random _hasard;
  final main = <CarteDuel>[], riko = <CarteDuel>[];
  late final int pretees;
  int moi = 0, lui = 0, manche = 0;
  static Metal _metal(FamilleCartes f) => Metal.desEtoiles(f.etoiles) ?? Metal.bronze;

  /// La carte que Riko pose à cette manche.
  CarteDuel get enFace => riko[manche.clamp(0, riko.length - 1)];
  bool get finie => moi >= but || lui >= but || manche >= taille;
  bool get gagne => moi > lui;

  /// Joue une manche : 1 gagnée, 0 égalité, -1 perdue.
  int jouer(CarteDuel c, Force f, {bool avecMagie = false, bool avecNoel = false}) {
    final aide = avecMagie && magiePrete, cadeau = avecNoel && !aide && noelPret ? noel : null;
    if (aide && !supreme) magieJouee = true;
    if (cadeau != null) noelJoue = true;
    final face = enFace;
    var a = c.contre(face, f) + (aide ? magie : 0) + (cadeau?.points ?? 0), b = face.contre(c, f);
    // l'aurore boréale échange les deux forces, si c'est utile
    if ((cadeau?.echange ?? false) && b > a) (a, b) = (b, a);
    if ((cadeau?.egalite ?? false) && a == b) a++;
    points = (a, b);
    main.remove(c);
    manche++;
    if (a > b) {
      moi += c.effet == 'P' || (cadeau?.double ?? false) ? 2 : 1;
      return 1;
    }
    if (b > a) {
      if (c.effet != 'B' && !(cadeau?.protege ?? false)) lui++;
      return -1;
    }
    return 0;
  }
}
