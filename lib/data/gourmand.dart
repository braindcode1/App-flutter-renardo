import 'dart:math';

import 'cantine.dart';
import 'courses.dart';
import 'progres.dart';

/// Le pays Gourmand : la cantine, posée dans le grand monde 3D (jeux-src/aventure-gourmand.js).
/// Les recettes, les menus et les aliments sont ceux du jour, les mêmes que dans la cantine.
abstract final class Gourmand {
  static Cantine? _cantine;
  static Courses? _courses;

  /// La cantine pèse trois mégaoctets : elle n'est lue que lorsque l'enfant part au pays Gourmand.
  static Future<void> charger(Progres p) async {
    final c = await Cantine.charger();
    _courses = await Courses.charger(c, p.prefs);
    _cantine = c;
  }

  /// Ce que le monde montre aujourd'hui ; null tant que la cantine n'est pas lue.
  static Map<String, Object?>? donnees(Progres p, {required List<({String id, String nom})> jeux, DateTime? date}) {
    final c = _cantine, l = _courses;
    if (c == null || l == null) return null;
    final d = date ?? Progres.maintenant(), jour = c.jour(d), cartes = CartesRecettes.de(p);
    final recettes = recettesDuJour(c, d);
    // Choisir une recette jouable dans la cantine : la carte gagnée y valide
    // le premier objectif. Le mini-jeu est stable pour ce jour, même après réussite.
    final recetteDefi = recettes.where((r) => r.aliments.length >= 3).firstOrNull ?? recettes.firstOrNull;
    final jeuDefi = jeux.isEmpty ? null : jeux[_rang(d) % jeux.length];
    return {
      'recettes': [for (final r in recettes) {'id': r.id, 'nom': r.nom, 'metal': switch (cartes[r.id]) { 1 => 'argent', 2 => 'or', _ => null }}],
      'repas': [
        for (final (i, m) in jour.repas.indexed)
          // la photo du repas : son plat principal, ou son fruit
          {'id': i, 'nom': moments[i].nom, 'recette': (m.plats.where((r) => r.repas == Repas.plat).firstOrNull ?? m.plats.firstOrNull)?.id, 'aliment': m.fruit?.id},
      ],
      'saison': [for (final a in alimentsDuJour(c, d)) {'id': a.id, 'nom': a.nom}],
      'courses': {'total': l.aAcheter.length, 'prises': l.prises},
      'minijeux': [for (final j in jeux) {'id': j.id, 'nom': j.nom, 'etoiles': p.etoilesJeu('cantine-${j.id}').clamp(0, 3)}],
      'cuisinees': cartes.keys.where(c.parId.containsKey).length,
      'defi': {'recette': recetteDefi?.id, 'jeu': jeuDefi?.id},
    };
  }

  static int _rang(DateTime d) => DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(2026)).inDays + 3650;

  /// Cinq recettes pour aujourd'hui : le plat de midi, puis quatre recettes simples, qui changent chaque jour.
  static List<Recette> recettesDuJour(Cantine c, DateTime d) {
    final tas = [for (final r in c.recettes) if (r.fete == null && r.niveau <= 1 && !r.id.startsWith('tendance')) r]..shuffle(Random(7));
    final midi = c.jour(d).dejeuner.plats, l = <Recette>{?midi.where((r) => r.repas == Repas.plat).firstOrNull};
    for (var i = 0; i < tas.length && l.length < 5; i++) {
      l.add(tas[(_rang(d) * 4 + i) % tas.length]);
    }
    return l.toList();
  }

  /// Cinq fruits et légumes de saison, qui changent chaque jour.
  static List<Aliment> alimentsDuJour(Cantine c, DateTime d) {
    final s = [for (final a in c.aliments) if ((a.rayon == Rayon.fruits || a.rayon == Rayon.legumes) && a.deSaison(d)) a]..shuffle(Random(d.month));
    return [for (var i = 0; i < min(5, s.length); i++) s[(_rang(d) * 5 + i) % s.length]];
  }
}
