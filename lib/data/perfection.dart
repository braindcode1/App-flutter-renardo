import 'package:flutter/material.dart';

import 'eleves.dart';
import 'personnages.dart';
import 'profils.dart';
import 'progres.dart';

/// Les six cartes cachées « Perfect » : une par classe, gagnée avec de l'or à toutes les leçons de la classe. L'élève
/// choisi par l'enfant se transforme : les cheveux des garçons deviennent des flammes, les filles deviennent princesses et
/// leur château sort de terre. La couleur suit celles d'un feu, de plus en plus chaud. Images : assets/cartes/perfect/`classe`-`élève`.webp.
enum FlammePerfect {
  cp(NiveauScolaire.cp, 'Flamme d\'or', 'Princesse du Soleil', Color(0xFFFFC21A), Color(0xFFFFF3A8), Color(0xFF5A3500)),
  ce1(NiveauScolaire.ce1, 'Flamme orange', 'Princesse d\'Ambre', Color(0xFFFF7A1A), Color(0xFFFFD08A), Color(0xFF5A1F00)),
  ce2(NiveauScolaire.ce2, 'Flamme rubis', 'Princesse des Roses', Color(0xFFE8202E), Color(0xFFFFA08A), Color(0xFF4A0410)),
  cm1(NiveauScolaire.cm1, 'Flamme azur', 'Princesse du Ciel', Color(0xFF3FB4FF), Color(0xFFCDF0FF), Color(0xFF06314F)),
  cm2(NiveauScolaire.cm2, 'Flamme saphir', 'Princesse des Étoiles', Color(0xFF2B55FF), Color(0xFFA9C0FF), Color(0xFF070F4F)),
  sixieme(NiveauScolaire.sixieme, 'Flamme blanche', 'Princesse de Cristal', Color(0xFFDDE6F5), Color(0xFFFFFFFF), Color(0xFF2B3350));

  const FlammePerfect(this.niveau, this.nom, this.princesse, this.couleur, this.claire, this.sombre);
  final NiveauScolaire niveau;
  final String nom, princesse;
  final Color couleur, claire, sombre;

  static FlammePerfect de(NiveauScolaire n) => values.firstWhere((f) => f.niveau == n);
  /// Le dessin en petit, dans l'application ; en grand, il est dans le paquet de l'élève (lib/data/paquets.dart).
  String image(String eleve) => 'assets/cartes/perfect/$name-$eleve.webp';

  /// Le château de la princesse, qui sort de terre dans l'animation.
  String get chateau => 'assets/cartes/perfect/chateau-$name.webp';
  String titre(Eleve e) => e.fille ? princesse : nom;
  static String paquet(String eleve) => 'perfect-$eleve';
}

/// Une carte cachée gagnée : sa flamme, et l'élève qui était l'avatar de l'enfant ce jour-là.
typedef CarteSecrete = ({FlammePerfect flamme, Eleve eleve});

extension Perfection on Progres {
  static const _cle = 'perfect_v1';

  /// L'élève de la carte : l'avatar de l'enfant ; sans avatar, la première de la classe.
  static Eleve get eleveChoisi => Equipe.de(Equipe.guide.value) is Eleve ? Equipe.de(Equipe.guide.value) as Eleve : eleves.first;

  List<CarteSecrete> get cartesCachees => [
        for (final e in prefs.getStringList(cle(_cle)) ?? const <String>[])
          if (e.split('|') case [final f, final x])
            if (FlammePerfect.values.asNameMap()[f] case final flamme?)
              if (eleves.where((y) => y.id == x).firstOrNull case final eleve?) (flamme: flamme, eleve: eleve),
      ];

  /// Garde la carte d'une classe parfaite ; la première gagnée reste, même si l'enfant change d'avatar.
  Future<CarteSecrete> gagnerCarteSecrete(NiveauScolaire n) async {
    final f = FlammePerfect.de(n), deja = cartesCachees.where((c) => c.flamme == f).firstOrNull;
    if (deja != null) return deja;
    await prefs.setStringList(cle(_cle), [...?prefs.getStringList(cle(_cle)), '${f.name}|${eleveChoisi.id}']);
    rafraichir();
    return (flamme: f, eleve: eleveChoisi);
  }
}
