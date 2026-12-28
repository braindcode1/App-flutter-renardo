import 'package:flutter/material.dart' show Color;

import '../app/theme.dart';
import 'boutique.dart';
import 'progres.dart';
import 'scolarite.dart';

/// Classe choisie par l'adulte : ses leçons et ses jeux passent devant, sans en verrouiller aucun (voir scolarite.dart).
enum NiveauScolaire {
  cp('CP', 6),
  ce1('CE1', 7),
  ce2('CE2', 8),
  cm1('CM1', 9),
  cm2('CM2', 10),
  sixieme('6e', 11);

  const NiveauScolaire(this.libelle, this.age);
  final String libelle;
  final int age;

  /// Même niveau d'abord, puis les niveaux voisins (le plus accessible en cas d'égalité).
  int distance(int ageLecon) => ageLecon == 0 ? 99 : (age - ageLecon).abs() * 2 + (ageLecon > age ? 1 : 0);
}

/// Un enfant de la famille. Le premier a un identifiant vide : ses données sont celles d'avant les profils.
class Profil {
  const Profil(this.id, this.surnom, this.rang, {this.niveau});
  final NiveauScolaire? niveau;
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
  static const _cleNiveau = 'niveau_scolaire_v1';

  List<String> get _ids => ['', ...?prefs.getStringList(_cleListe)];

  List<Profil> get profils => [
        for (final (i, id) in _ids.indexed) Profil(id, prefs.getString(Progres.cleDe(id, 'surnom_v1')) ?? '', i, niveau: niveauScolairePour(id)),
      ];
  Profil get profil => profils.firstWhere((p) => p.id == profilActif, orElse: () => profils.first);

  NiveauScolaire? niveauScolairePour(String id) {
    final valeur = prefs.getString(Progres.cleDe(id, _cleNiveau));
    return NiveauScolaire.values.where((n) => n.name == valeur).firstOrNull;
  }

  NiveauScolaire? get niveauScolaire => niveauScolairePour(profilActif);

  /// [annee] : l'année d'école concernée (par défaut, celle en cours, ou la rentrée pendant l'été).
  Future<void> changerNiveauScolaire(String id, NiveauScolaire? niveau, {int? annee}) async {
    if (!_ids.contains(id)) return;
    final cle = Progres.cleDe(id, _cleNiveau);
    if (niveau == null) {
      await prefs.remove(cle);
    } else {
      await prefs.setString(cle, niveau.name);
      await offrirClasse(id, niveau); // sa première classe est comprise
      await noterAnnee(id, niveau, annee ?? Scolarite.anneeDe(Progres.maintenant()));
    }
    rafraichir();
  }

  Future<void> choisirProfil(String id) async {
    if (!_ids.contains(id)) return;
    await prefs.setString('profil_actif_v1', id);
    rafraichir();
  }

  /// Ajoute un enfant et rend son identifiant (null s'il n'y a plus de place).
  Future<String?> ajouterProfil(String surnom) async {
    final ids = _ids.skip(1).toList();
    if (ids.length + 1 >= placesEnfants) return null;
    var n = 2;
    while (ids.contains('p$n')) {
      n++;
    }
    await prefs.setString(Progres.cleDe('p$n', 'surnom_v1'), surnom.trim());
    await prefs.setStringList(_cleListe, [...ids, 'p$n']);
    rafraichir();
    return 'p$n';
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
