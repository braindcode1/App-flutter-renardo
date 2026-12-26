import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import 'progres.dart';

/// « La cantine FoodEatUp » : près de 1 500 recettes à cuisiner avec un adulte, plus de 300 aliments présentés par leur végéfruité, et les menus.
/// Fabriqué par `tool/cantine/` ; valeurs des aliments : table Ciqual 2025 de l'ANSES.
enum Repas {
  petitDej('petit-dej', 'Petit déjeuner', 'Petits déjeuners', Icons.wb_twilight_rounded, Color(0xFFD98200)),
  entree('entree', 'Entrée', 'Entrées', Icons.eco_rounded, Color(0xFF2E8B57)),
  plat('plat', 'Plat', 'Plats', Icons.dinner_dining_rounded, Color(0xFFC9560C)),
  accompagnement('accompagnement', 'Accompagnement', 'Accompagnements', Icons.rice_bowl_rounded, Color(0xFF7A6A1E)),
  fromage('fromage', 'Fromage', 'Fromages', Icons.breakfast_dining_rounded, Color(0xFFB97A00)),
  dessert('dessert', 'Dessert', 'Desserts', Icons.cake_rounded, Color(0xFFB3266E)),
  gouter('gouter', 'Goûter', 'Goûters', Icons.cookie_rounded, Color(0xFF7754BC)),
  boisson('boisson', 'Boisson', 'Boissons', Icons.local_drink_rounded, Couleurs.bleu);

  const Repas(this.id, this.nom, this.pluriel, this.icone, this.couleur);
  final String id, nom, pluriel;
  final IconData icone;
  final Color couleur;
}

/// Les fêtes qui ont leurs recettes.
const fetesCantine = {'noel': ('Noël', '🎄'), 'nouvel-an': ('Jour de l\'an', '🎆'), 'paques': ('Pâques', '🐣'), 'halloween': ('Halloween', '🎃')};

class EtapeRecette {
  const EtapeRecette(this.titre, this.texte, this.minutes, this.adulte);
  final String titre, texte;
  final int minutes;

  /// Feu, four, couteau ou appareil : c'est l'adulte qui fait, l'enfant regarde.
  final bool adulte;
}

typedef Ingredient = ({String nom, Object? quantite, String unite});

class Recette {
  Recette.lire(Map<String, dynamic> j)
      : n = j['n'] as int,
        id = j['id'] as String,
        nom = j['nom'] as String,
        repas = Repas.values.firstWhere((r) => r.id == j['repas']),
        pour = j['pour'] as int,
        preparation = j['prep'] as int,
        cuisson = j['cuit'] as int,
        repos = j['repos'] as int,
        niveau = j['niveau'] as int,
        texte = j['texte'] as String,
        kcal = j['kcal'] as int,
        proteines = j['prot'] as int,
        glucides = j['glu'] as int,
        lipides = j['lip'] as int,
        ingredients = [for (final i in j['ing'] as List) (nom: i[0] as String, quantite: i[1] as Object?, unite: i[2] as String)],
        _personnages = {for (final i in j['ing'] as List) if (i.length > 3 && i[3] != null) i[0] as String: i[3] as String},
        _photos = {for (final i in j['ing'] as List) if (i.length > 4) i[0] as String: i[4] as String},
        etapes = [for (final e in j['etapes'] as List) EtapeRecette(e[0] as String, e[1] as String, (e[2] as num).round(), e[3] == 'a')],
        allergenes = (j['allergenes'] as List).cast<String>(),
        sorte = j['sorte'] as String,
        aliments = (j['al'] as List).cast<String>(),
        hote = j['hote'] as String?,
        mot = j['mot'] as String?,
        astuce = j['astuce'] as String?,
        garde = j['garde'] as String?,
        four = j['four'] as int?,
        pays = j['pays'] as String?,
        code = j['code'] as String?,
        fete = j['fete'] as String?;
  final int n, pour, preparation, cuisson, repos, niveau, kcal, proteines, glucides, lipides;
  final String id, nom, texte, sorte;
  final Repas repas;
  final List<Ingredient> ingredients;
  final Map<String, String> _personnages, _photos;

  /// L'aliment du marché qui correspond à cet ingrédient, s'il y en a un.
  String? alimentDe(Ingredient i) => _personnages[i.nom];

  /// L'image d'un ingrédient : son personnage, ou à défaut sa photo.
  String? imageDe(Ingredient i) => _personnages[i.nom] != null ? 'assets/cantine/a/${_personnages[i.nom]}.webp' : _photos[i.nom] != null ? 'assets/cantine/i/${_photos[i.nom]}.webp' : _eau.hasMatch(i.nom) ? 'assets/cantine/a/eau.webp' : null;
  static final _eau = RegExp(r'^(eau|glaçons)\b(?! de (coco|rose|fleur))', caseSensitive: false);
  final List<EtapeRecette> etapes;
  final List<String> allergenes, aliments;
  final String? hote, mot, astuce, garde, pays, code, fete;
  final int? four;

  String get image => 'assets/cantine/r/$id.webp';
  String? get imageHote => hote == null ? null : 'assets/cantine/persos/$hote.webp';
  String? get drapeau => code == null ? null : 'assets/drapeaux/$code.webp';
  int get minutes => preparation + cuisson;
  bool get vegetarienne => sorte == 'vege';
  late final cherche = simple('$nom ${ingredients.map((i) => i.nom).join(' ')} ${pays ?? ''}');
}

/// La quantité d'un ingrédient pour [personnes], arrondie comme à la cuisine.
String quantite(Ingredient i, int pour, int personnes) {
  final q = i.quantite;
  if (i.unite == 'au goût') return 'au goût';
  if (q is! num) return [if (q != null) '$q', i.unite].where((x) => x.isNotEmpty).join(' ');
  final x = q * personnes / pour, pas = x >= 100 ? 5 : x >= 20 ? 1 : x >= 3 ? .5 : .25, r = max(pas, (x / pas).round() * pas).toDouble();
  final e = r.floor(), f = r - e, frac = f == .25 ? '¼' : f == .5 ? '½' : f == .75 ? '¾' : null;
  final n = f == 0 ? '$e' : frac == null ? r.toStringAsFixed(1).replaceAll('.', ',') : e == 0 ? frac : '$e $frac';
  const pluriel = {'gousse', 'pincée', 'tranche', 'feuille', 'botte', 'tige', 'brin', 'sachet', 'boîte', 'poignée', 'cube', 'bouquet', 'branche', 'goutte', 'tasse', 'boule'};
  return i.unite.isEmpty ? n : '$n ${i.unite}${pluriel.contains(i.unite) && r >= 2 ? 's' : ''}';
}

/// Les rayons du garde-manger, dans l'ordre de l'étal.
enum Rayon {
  legumes('Légumes', 'Croquants, colorés, à chaque repas.', Color(0xFF2E8B57)),
  fruits('Fruits', 'Sucrés et pleins d\'eau : un à chaque pause.', Color(0xFFC93A56)),
  legumineuses('Légumes secs', 'Lentilles, pois chiches et haricots : des protéines végétales.', Color(0xFF8A6A1F)),
  feculents('Féculents', 'Pain, riz, pâtes, pommes de terre : l\'énergie qui dure.', Color(0xFFB97A00)),
  poissons('Poissons', 'Deux fois par semaine, dont un poisson gras.', Couleurs.bleu),
  crustaces('Fruits de mer', 'Crevettes, moules, crabe : ils viennent de la mer.', Color(0xFFC9560C)),
  viandes('Viandes et œufs', 'Des protéines pour grandir, pas à tous les repas.', Color(0xFFA83232)),
  laitiers('Produits laitiers', 'Du calcium pour les os et les dents.', Color(0xFF4A7FB5)),
  noix('Noix et graines', 'Une petite poignée, sans sel.', Color(0xFF8B5A2B)),
  gras('Matières grasses', 'Un peu, en variant les huiles.', Color(0xFF9A8200)),
  herbes('Herbes et épices', 'Le goût sans ajouter de sel.', Color(0xFF3F7D3A)),
  epicerie('Épicerie', 'Pour assaisonner, en petite quantité.', Color(0xFF7754BC)),
  sucres('Produits sucrés', 'Pour le plaisir, de temps en temps.', Color(0xFFB3266E)),
  algues('Algues', 'Les légumes de la mer.', Color(0xFF1F6B63));

  const Rayon(this.nom, this.texte, this.couleur);
  final String nom, texte;
  final Color couleur;
}

class Aliment {
  Aliment.lire(Map<String, dynamic> j)
      : id = j['id'] as String,
        nom = j['nom'] as String,
        rayon = Rayon.values.byName(j['rayon'] as String),
        perso = j['perso'] as String,
        mois = (j['mois'] as List).cast<int>(),
        valeurs = [for (final v in j['v'] as List) (v as num?)?.toDouble()],
        riche = (j['riche'] as List).cast<String>(),
        source = (j['source'] as List).cast<String>(),
        allergenes = (j['allergenes'] as List).cast<String>(),
        souvent = j['souvent'] as String,
        ciqual = j['ciqual'] as String;
  final String id, nom, perso, souvent, ciqual;
  final Rayon rayon;
  final List<int> mois;

  /// Pour 100 g : calories, protéines, glucides, dont sucres, lipides, fibres, sel. `null` : la table ne le dit pas.
  final List<double?> valeurs;
  final List<String> riche, source, allergenes;
  String get image => 'assets/cantine/a/$id.webp';
  bool deSaison(DateTime j) => mois.contains(j.month);
}

typedef Nutriment = ({String id, String nom, String perso, String force, String ou});

/// Un moment de la journée, expliqué à l'enfant.
class Moment {
  const Moment(this.nom, this.heure, this.icone, this.couleur, this.pourquoi, this.assiette, this.astuce, this.lecon);
  final String nom, heure, pourquoi, astuce;
  final IconData icone;
  final Color couleur;
  final List<String> assiette;

  /// La leçon qui en parle.
  final int lecon;
}

const moments = [
  Moment('Le petit déjeuner', 'le matin', Icons.wb_twilight_rounded, Color(0xFFD98200), 'Tu n\'as rien mangé depuis la veille. Le petit déjeuner te donne de l\'énergie pour jouer et apprendre toute la matinée.', ['Une boisson : de l\'eau ou du lait', 'Un produit céréalier : du pain, des flocons d\'avoine', 'Un fruit, entier plutôt qu\'en jus', 'Un produit laitier si tu veux'], 'Pas faim le matin ? Bois un verre d\'eau, et emporte un fruit et du pain.', 727),
  Moment('Le déjeuner', 'le midi', Icons.lunch_dining_rounded, Color(0xFFC9560C), 'C\'est le grand repas du milieu de la journée. À la cantine, on y goûte de tout, et on partage un moment avec ses amis.', ['Des légumes, crus ou cuits', 'Un féculent : pâtes, riz, pain, pommes de terre', 'Un œuf, du poisson, de la viande ou des légumes secs', 'Un produit laitier et un fruit', 'De l\'eau'], 'Goûte une bouchée de ce que tu ne connais pas : on a le droit de ne pas aimer.', 728),
  Moment('Le goûter', 'l\'après-midi', Icons.cookie_rounded, Color(0xFF7754BC), 'Après l\'école, ton corps a encore des choses à faire. Le goûter t\'aide à attendre le dîner sans grignoter.', ['Un fruit', 'Du pain ou un gâteau fait à la maison', 'Un laitage ou un verre de lait', 'De l\'eau'], 'On goûte assis, sans écran : on sent mieux quand on n\'a plus faim.', 729),
  Moment('Le dîner', 'le soir', Icons.nightlight_round, Couleurs.bleu, 'Le soir, on se retrouve en famille. Un repas simple aide à bien dormir, et à avoir faim le lendemain matin.', ['Une soupe ou des légumes', 'Un féculent', 'Un peu de protéines s\'il n\'y en a pas eu assez le midi', 'Un yaourt ou un fruit'], 'Mets la table, et raconte le meilleur moment de ta journée !', 730),
];

/// Un repas composé pour un jour.
class Menu {
  const Menu(this.plats, {this.fruit, this.laitage, this.pain = false, this.theme});
  final List<Recette> plats;
  final Aliment? fruit, laitage;
  final bool pain;
  final String? theme;
}

class JourCantine {
  const JourCantine(this.date, this.petitDej, this.dejeuner, this.gouter, this.diner);
  final DateTime date;
  final Menu petitDej, dejeuner, gouter, diner;
  List<Menu> get repas => [petitDej, dejeuner, gouter, diner];
}

/// Le dimanche de Pâques (calcul grégorien).
DateTime paquesDe(int annee) {
  final a = annee % 19, b = annee ~/ 100, c = annee % 100, d = b ~/ 4, e = b % 4, g = (8 * b + 13) ~/ 25, h = (19 * a + b - d - g + 15) % 30, i = c ~/ 4, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) ~/ 451;
  return DateTime(annee, (h + l - 7 * m + 114) ~/ 31, (h + l - 7 * m + 114) % 31 + 1);
}

/// La fête du jour, si elle a ses recettes.
String? feteDu(DateTime j) {
  if (j.month == 12 && (j.day == 24 || j.day == 25)) return 'noel';
  if (j.month == 12 && j.day == 31 || j.month == 1 && j.day == 1) return 'nouvel-an';
  final p = paquesDe(j.year), n = DateTime.utc(j.year, j.month, j.day).difference(DateTime.utc(p.year, p.month, p.day)).inDays;
  return n == 0 || n == 1 ? 'paques' : null;
}

/// Minuscules, sans accents : pour chercher.
/// Le nom d'un enregistrement : `clipVoix('apporte', 'vitamine B9')` → `apporte-vitamine-b9`.
String clipVoix(String sorte, String s) => '$sorte-${simple(s).replaceAll(RegExp('[^a-z0-9]+'), '-').replaceAll(RegExp(r'^-|-$'), '')}';

String simple(String s) {
  const de = 'àâäáãéèêëîïíìôöóòõùûüúçñœæ', vers = 'aaaaaeeeeiiiiooooouuuucnoa';
  final b = StringBuffer();
  for (final c in s.toLowerCase().split('')) {
    final i = de.indexOf(c);
    b.write(i < 0 ? c : c == 'œ' ? 'oe' : vers[i]);
  }
  return b.toString();
}

class Cantine {
  Cantine(this.recettes, this.aliments, this.nutriments);
  final List<Recette> recettes;
  final List<Aliment> aliments;
  final List<Nutriment> nutriments;
  late final parId = {for (final r in recettes) r.id: r};
  late final alimentDe = {for (final a in aliments) a.id: a};

  /// Les pays qui ont leurs recettes, dans l'ordre alphabétique.
  late final pays = {for (final r in recettes) if (r.pays != null) r.pays!}.toList()..sort((a, b) => simple(a).compareTo(simple(b)));

  static Cantine lire(String recettes, String aliments) {
    final a = jsonDecode(aliments) as Map<String, dynamic>;
    return Cantine(
      [for (final r in jsonDecode(recettes) as List) Recette.lire(r as Map<String, dynamic>)],
      [for (final x in a['aliments'] as List) Aliment.lire(x as Map<String, dynamic>)],
      [for (final x in a['nutriments'] as List) (id: x['id'] as String, nom: x['nom'] as String, perso: x['perso'] as String, force: x['force'] as String, ou: x['ou'] as String)],
    );
  }

  static Future<Cantine>? _chargee;

  /// Posée par les tests.
  @visibleForTesting
  static set prete(Cantine c) => _chargee = SynchronousFuture(c);

  /// Trois mégaoctets : lus à la première ouverture de la cantine, hors du fil de l'interface.
  static Future<Cantine> charger() => _chargee ??= () async {
        final r = await rootBundle.loadString('assets/data/recettes.json', cache: false), a = await rootBundle.loadString('assets/data/aliments.json', cache: false);
        return compute((x) => lire(x.$1, x.$2), (r, a));
      }();

  List<Recette> avec(Aliment a) => [for (final r in recettes) if (r.aliments.contains(a.id)) r];

  // ---- Les menus : les mêmes pour tout le monde le même jour, sans jamais demander Internet.

  static final _pasALaCantine = RegExp(r'croissant|burger|toast|sandwich|croque|kebab|tacos|hot.?dog|bagel|wrap|nuggets|papier de riz|air.?fryer|fast|homard|langouste|foie gras|caviar|truffe|raie|verrine');
  final _tas = <String, List<Recette>>{};
  List<Recette> _reserve(String cle, bool Function(Recette) garde) => _tas[cle] ??= [for (final r in recettes) if (garde(r)) r]..shuffle(Random(cle.length * 7919 + cle.codeUnitAt(0)));
  Recette _choix(String cle, int jour, bool Function(Recette) garde) {
    final t = _reserve(cle, garde);
    return t[jour % t.length];
  }

  Aliment _fruit(DateTime j, int rang) {
    final s = [for (final a in aliments) if (a.rayon == Rayon.fruits && a.deSaison(j) && !const {'citron', 'rhubarbe', 'coing', 'datte', 'groseille', 'cassis', 'figue-de-barbarie'}.contains(a.id)) a];
    return s[(j.day + rang * 2) % s.length];
  }

  /// La journée idéale : quatre repas équilibrés, un fruit de saison à trois d'entre eux.
  /// Le déjeuner suit les repères des cantines : un menu végétarien par semaine au moins, du poisson, des crudités, des légumes et des fruits.
  JourCantine jour(DateTime d) {
    final j = DateTime.utc(d.year, d.month, d.day), n = j.difference(DateTime.utc(2026)).inDays, s = (n + 3650) ~/ 7, k = n + 3650, w = j.weekday, fete = feteDu(d);
    // pas de sandwich, de burger ni de recette à la mode au menu : ils restent dans le livre
    bool calme(Recette r, int max) => r.kcal <= max && r.fete == null && !r.id.startsWith('tendance') && !_pasALaCantine.hasMatch(simple(r.nom));
    Recette de(Repas repas, String cle, int i, bool Function(Recette) garde) {
      if (fete != null) {
        final f = _reserve('$fete-${repas.id}', (r) => r.fete == fete && r.repas == repas);
        if (f.isNotEmpty) return f[k % f.length];
      }
      return _choix(cle, i, (r) => r.repas == repas && garde(r));
    }

    final monde = w == DateTime.thursday && fete == null;
    final plat = fete != null
        ? de(Repas.plat, '', 0, (_) => true)
        : switch (w) {
            DateTime.monday || DateTime.wednesday => _choix('midi-vege', 2 * s + (w == DateTime.monday ? 0 : 1), (r) => r.repas == Repas.plat && r.vegetarienne && calme(r, 560) && r.pays == null),
            DateTime.thursday => _choix('midi-monde', s, (r) => r.repas == Repas.plat && r.pays != null && calme(r, 620)),
            DateTime.friday => _choix('midi-poisson', s, (r) => r.repas == Repas.plat && r.sorte == 'poisson' && calme(r, 560)),
            _ => _choix('midi-viande', 3 * s + (w == DateTime.tuesday ? 0 : w == DateTime.saturday ? 1 : 2), (r) => r.repas == Repas.plat && r.sorte == 'viande' && calme(r, 600) && r.pays == null),
          };
    final dessertMaison = fete != null || w == DateTime.tuesday || w == DateTime.sunday;
    final laitages = [for (final id in const ['yaourt', 'comte', 'fromage-blanc-nature', 'emmental', 'faisselle', 'camembert', 'gruyere', 'fromage-de-chevre']) ?alimentDe[id]];
    final dejeuner = Menu([
      de(Repas.entree, 'midi-entree', k, (r) => r.vegetarienne && calme(r, 220)),
      plat,
      if (plat.kcal < 380) de(Repas.accompagnement, 'accompagnement', k, (r) => r.vegetarienne && calme(r, 260)),
      if (dessertMaison) de(Repas.dessert, 'dessert', k, (r) => calme(r, 320)),
    ], fruit: dessertMaison ? null : _fruit(j, 1), laitage: laitages[k % laitages.length], pain: true, theme: fete != null ? 'Menu de fête : ${fetesCantine[fete]!.$1}' : monde ? 'Tour du monde : ${plat.pays}' : w == DateTime.monday || w == DateTime.wednesday ? 'Menu végétarien' : null);
    final matin = w == DateTime.wednesday || w >= DateTime.saturday || fete == 'paques';
    final diner = [
      if (w == DateTime.tuesday) _choix('soir-poisson', s, (r) => r.repas == Repas.plat && r.sorte == 'poisson' && calme(r, 480)) else ...[
        _choix('soir-soupe', k, (r) => r.repas == Repas.entree && r.vegetarienne && calme(r, 260) && RegExp('soupe|veloute|potage|minestrone|gaspacho').hasMatch(simple(r.nom))),
        _choix('soir-plat', k, (r) => (r.repas == Repas.plat || r.repas == Repas.accompagnement) && r.vegetarienne && calme(r, 430)),
      ],
    ];
    return JourCantine(
      d,
      Menu([if (matin) de(Repas.petitDej, 'matin', k, (r) => r.vegetarienne && calme(r, 420))], fruit: _fruit(j, 0), laitage: alimentDe['lait-demi-ecreme'], pain: !matin),
      dejeuner,
      Menu([if (w == DateTime.wednesday || w >= DateTime.saturday || fete != null) de(Repas.gouter, 'gouter', k, (r) => calme(r, 300))], fruit: _fruit(j, 2), laitage: w.isEven ? alimentDe['yaourt'] : alimentDe['lait-demi-ecreme'], pain: w != DateTime.wednesday && w < DateTime.saturday && fete == null),
      Menu(diner, laitage: laitages[(k + 3) % laitages.length], pain: true),
    );
  }

  /// La recette réelle la plus proche d'ingrédients choisis par l'enfant, et combien elle en a.
  (Recette, int) proche(Set<String> choisis) {
    var mieux = recettes.first, note = -1.0, communs = 0;
    for (final r in recettes) {
      if (r.aliments.isEmpty) continue;
      final c = r.aliments.where(choisis.contains).length, x = 2 * c / (r.aliments.length + choisis.length);
      if (x > note) (mieux, note, communs) = (r, x, c);
    }
    return (mieux, communs);
  }
}

/// Les cartes-recettes de l'enfant : argent quand il l'a cuisinée dans le jeu, or quand il l'a cuisinée en vrai avec un adulte.
abstract final class CartesRecettes {
  static const _cle = 'recettes_v1', _aimees = 'recettes_aimees_v1';
  static Map<String, int> de(Progres p) => {for (final e in p.prefs.getStringList(p.cle(_cle)) ?? const <String>[]) e.split(':')[0]: int.parse(e.split(':')[1])};
  static Future<void> gagner(Progres p, Recette r, {required bool enVrai}) async {
    final m = de(p), v = enVrai ? 2 : 1;
    if ((m[r.id] ?? 0) >= v) return;
    m[r.id] = v;
    await p.prefs.setStringList(p.cle(_cle), [for (final e in m.entries) '${e.key}:${e.value}']);
    p.rafraichir();
  }

  static Set<String> aimees(Progres p) => {...?p.prefs.getStringList(p.cle(_aimees))};
  static Future<void> aimer(Progres p, Recette r) async {
    final a = aimees(p);
    if (!a.remove(r.id)) a.add(r.id);
    await p.prefs.setStringList(p.cle(_aimees), a.toList());
    p.rafraichir();
  }
}

/// Les noms des allergènes, comme on les lit sur une étiquette.
const nomsAllergenes = {'lait': 'lait', 'gluten': 'gluten', 'oeufs': 'œufs', 'oeuf': 'œufs', 'fruits_a_coque': 'fruits à coque', 'fruits a coque': 'fruits à coque', 'sulfites': 'sulfites', 'poissons': 'poisson', 'poisson': 'poisson', 'moutarde': 'moutarde', 'soja': 'soja', 'sesame': 'sésame', 'celeri': 'céleri', 'crustaces': 'crustacés', 'arachides': 'arachides', 'mollusques': 'mollusques', 'lupin': 'lupin'};
String nomAllergene(String a) => nomsAllergenes[a] ?? a.replaceAll('_', ' ');
