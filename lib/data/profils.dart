import 'package:flutter/material.dart' show Color;

import '../app/theme.dart';
import 'progres.dart';

/// Un enfant de la famille. Le premier a un identifiant vide : ses données sont celles d'avant les profils.
class Profil {
  const Profil(this.id, this.surnom, this.rang);
  final String id, surnom;
  final int rang;
  String get nom => surnom.isEmpty ? 'Enfant ${rang + 1}' : surnom;
  String get pose => const ['eleve-marche', 'eleve-livre', 'eleve-tablette', 'eleve-trophee'][rang % 4];
  Color get couleur => const [Couleurs.orange, Couleurs.bleu, Couleurs.violet, Couleurs.vert][rang % 4];
}

/// Plusieurs enfants sur le même téléphone : étoiles, jeux, défis, révisions et limite de temps séparés.
extension Profils on Progres {
  static const maximum = 4;
  static const _cleListe = 'profils_v1';

  List<String> get _ids => ['', ...?prefs.getStringList(_cleListe)];

  List<Profil> get profils => [
        for (final (i, id) in _ids.indexed) Profil(id, prefs.getString(Progres.cleDe(id, 'surnom_v1')) ?? '', i),
      ];
  Profil get profil => profils.firstWhere((p) => p.id == profilActif, orElse: () => profils.first);

  Future<void> choisirProfil(String id) async {
    if (!_ids.contains(id)) return;
    await prefs.setString('profil_actif_v1', id);
    rafraichir();
  }

  Future<void> ajouterProfil(String surnom) async {
    final ids = _ids.skip(1).toList();
    if (ids.length + 1 >= maximum) return;
    var n = 2;
    while (ids.contains('p$n')) {
      n++;
    }
    await prefs.setString(Progres.cleDe('p$n', 'surnom_v1'), surnom.trim());
    await prefs.setStringList(_cleListe, [...ids, 'p$n']);
    rafraichir();
  }

  Future<void> renommerProfil(String id, String surnom) async {
    await prefs.setString(Progres.cleDe(id, 'surnom_v1'), surnom.trim());
    rafraichir();
  }

  /// Retire un enfant et toutes ses données. Le premier ne se retire pas (il s'efface dans l'espace Parents).
  Future<void> retirerProfil(String id) async {
    if (id.isEmpty) return;
    if (profilActif == id) await prefs.setString('profil_actif_v1', '');
    await prefs.setStringList(_cleListe, _ids.skip(1).where((x) => x != id).toList());
    for (final c in prefs.getKeys().where((c) => c.startsWith('$id.')).toList()) {
      await prefs.remove(c);
    }
    rafraichir();
  }
}
