import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import 'aventure.dart';
import 'progres.dart';

/// Les familles de cartes à gagner avec les devoirs.
enum FamilleDevoir {
  arbre('Arbres', 'Une carte nature'),
  fleur('Fleurs', 'Une carte nature'),
  objet('Matériel', 'Une carte matériel'),
  jeu('Jeu des 5 éléments', 'Un objet pour ton aventure');

  const FamilleDevoir(this.nom, this.gain);
  final String nom, gain;
  bool get nature => this == arbre || this == fleur;
}

/// La carte d'un devoir : une par leçon, toujours la même (assets/data/cartes-devoirs.json, fait par
/// tool/cartes-devoirs/creer.py).
class CarteDevoir {
  CarteDevoir.fromJson(Map<String, dynamic> j)
      : num = j['num'] as int,
        id = j['id'] as String,
        famille = FamilleDevoir.values.byName(j['type'] as String),
        nom = j['nom'] as String,
        latin = j['latin'] as String? ?? '',
        rayon = j['rayon'] as String,
        savais = j['savais'] as String,
        sorte = j['sorte'] as String?,
        cle = j['cle'] as String?,
        prix = j['prix'] as int? ?? 0,
        pays = j['pays'] as String,
        pouvoir = j['pouvoir'] as String,
        effet = j['effet'] as String,
        sert = j['sert'] as String,
        saison = j['saison'] as String? ?? '',
        mange = j['mange'] as String? ?? '',
        donne = j['donne'] as String? ?? '',
        lien = j['lien'] as String? ?? '',
        animal = j['animal'] as String?,
        energie = j['energie'] as String? ?? '',
        matiere = j['matiere'] as String? ?? '';

  /// La leçon dont le devoir fait gagner cette carte.
  final int num;
  final String id, nom, latin, savais;

  /// Où pousse la plante, ou le rayon de l'objet.
  final String rayon;
  final FamilleDevoir famille;

  /// Pour un objet du jeu des cinq éléments : « kart », « artefact », « baskets » ou « ressorts », son nom dans le jeu,
  /// et ce qu'il y coûte.
  final String? sorte, cle;
  final int prix;

  /// Le dos de la carte (tool/cartes-devoirs/dos-*.txt). [pays] : code ISO ; [effet] : son pouvoir dans le duel ;
  /// [animal] : l'espèce (fiche de assets/data/cartes.json) liée à la plante, [lien] : la phrase qui le dit.
  final String pays, pouvoir, effet, sert, saison, mange, donne, lien, energie, matiere;
  final String? animal;
  String get image => 'assets/cartes/devoirs/$id.webp';

  static Map<int, CarteDevoir> toutes = const {};
  static Future<void> charger() async => lire(await rootBundle.loadString('assets/data/cartes-devoirs.json'));
  static void lire(String json) => toutes = {for (final j in jsonDecode(json) as List) (j as Map<String, dynamic>)['num'] as int: CarteDevoir.fromJson(j)};
  static List<CarteDevoir> de(FamilleDevoir f) => [for (final c in toutes.values) if (c.famille == f) c];
}

/// Les devoirs terminés. Les cartes et les crédits s'en déduisent. Refaire un devoir entraîne l'enfant, mais ne rapporte
/// pas une deuxième fois. Demander de l'aide n'enlève rien.
extension Devoirs on Progres {
  static const cleDevoirs = 'devoirs_v1';

  /// Les crédits (pièces du jeu des cinq éléments) gagnés avec chaque devoir.
  static const credits = 20;

  /// Les leçons dont le devoir est fait, dans l'ordre.
  List<int> get devoirs => [for (final e in prefs.getStringList(cle(cleDevoirs)) ?? const <String>[]) ?int.tryParse(e)];
  bool devoirFait(int lecon) => devoirs.contains(lecon);
  List<CarteDevoir> get cartesDevoirs => [for (final n in devoirs) ?CarteDevoir.toutes[n]];

  /// Note un devoir ; faux s'il était déjà fait.
  Future<bool> terminerDevoir(int lecon) async {
    final faits = devoirs;
    if (faits.contains(lecon)) return false;
    await prefs.setStringList(cle(cleDevoirs), [for (final n in [...faits, lecon]) '$n']);
    await consigner('devoir:$lecon');
    rafraichir();
    return true;
  }

  /// Les cadeaux que l'aventure n'a pas encore rangés dans le sac. C'est la scène 3D qui les range (elle a toujours le
  /// sac le plus récent) : elle retient dans `sac.devoirs` combien de devoirs elle a déjà comptés.
  List<Map<String, Object?>> cadeauxDevoirs(int deja) {
    final faits = devoirs;
    return [
      for (var i = deja; i < faits.length; i++)
        {
          'n': i + 1,
          'pieces': credits,
          if (CarteDevoir.toutes[faits[i]] case final c? when c.sorte != null) ...{'sorte': c.sorte, 'cle': c.cle, 'prix': c.prix, 'nom': c.nom},
        },
    ];
  }

  /// Les pièces du sac, avec les crédits des devoirs que l'aventure n'a pas encore rangés.
  int get creditsAventure {
    final sac = aventure.sac;
    return ((sac['pieces'] as int?) ?? 0) + cadeauxDevoirs((sac['devoirs'] as int?) ?? 0).length * credits;
  }
}
