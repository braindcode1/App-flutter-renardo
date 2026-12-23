import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;

import 'contenu.dart';
import 'progres.dart';
import 'revisions.dart';

/// Le métal d'une carte ou d'un diplôme.
enum Metal {
  bronze('Bronze', Color(0xFFB87333), Color(0xFFF0C9A0), Color(0xFF7A4A1E)),
  argent('Argent', Color(0xFF9AA5B1), Color(0xFFF1F4F7), Color(0xFF55616D)),
  or('Or', Color(0xFFE0A21B), Color(0xFFFFF0B8), Color(0xFF8A5E00));

  const Metal(this.nom, this.couleur, this.eclat, this.sombre);
  final String nom;
  final Color couleur, eclat, sombre;

  /// 1, 2 ou 3 étoiles : bronze, argent ou or.
  static Metal? desEtoiles(int n) => n <= 0 ? null : values[n.clamp(1, 3) - 1];
}

/// L'effet d'un pouvoir dans le jeu de cartes (assets/data/cartes.json, champ « effet »).
const effets = {
  'S': '+20 en Savoir pendant cette manche.',
  'C': '+20 en Courage pendant cette manche.',
  'V': '+20 en Vitesse pendant cette manche.',
  'D': 'Double ta force la plus basse.',
  'R': 'Change de force après avoir vu la carte adverse.',
  'B': 'Si tu perds la manche, garde quand même ta carte.',
  'P': 'Si tu gagnes, prends une carte de plus.',
  'X': 'Échange tes trois forces avec la carte adverse.',
};

/// Une carte de l'album : l'animal d'une leçon, ou Renardeau pour une matière entière.
class CarteAlbum {
  const CarteAlbum({required this.cle, required this.numero, required this.nom, required this.espece, required this.pouvoir, required this.effet, required this.lecon, required this.matiere, required this.image, required this.forces, this.maitresse = false});
  final String cle, numero, nom, espece, pouvoir, effet, lecon, image;
  final MatiereEcole matiere;

  /// Savoir, Courage, Vitesse : 150 points en tout, répartis autrement sur chaque carte.
  final (int, int, int) forces;

  /// Carte de Renardeau, gagnée avec toute une matière.
  final bool maitresse;

  /// Une carte plus précieuse est plus forte : +10 par force en argent, +20 en or.
  List<(String, int, Color)> forcesEn(Metal m) => [
        ('Savoir', forces.$1 + 10 * m.index, const Color(0xFF2864B7)),
        ('Courage', forces.$2 + 10 * m.index, const Color(0xFFC0392B)),
        ('Vitesse', forces.$3 + 10 * m.index, const Color(0xFF2E8B57)),
      ];
}

/// Le diplôme d'une matière : toutes ses leçons faites.
class DiplomeMatiere {
  const DiplomeMatiere(this.matiere, this.lecons, this.faites, this.etoiles);
  final MatiereEcole matiere;
  final int lecons, faites, etoiles;
  /// La même note que sur la carte « Mon école » (au demi-point) : « 18,5/20 », ou « … » avant la première leçon.
  String get note {
    if (faites == 0) return '…';
    final n = (etoiles / (faites * 3) * 40).round() / 2;
    return '${n == n.roundToDouble() ? n.round() : n.toString().replaceAll('.', ',')}/20';
  }

  bool get gagne => lecons > 0 && faites == lecons;

  /// Or avec toutes les étoiles, argent avec les deux tiers, bronze sinon.
  Metal get metal => etoiles == lecons * 3 ? Metal.or : (etoiles >= lecons * 2 ? Metal.argent : Metal.bronze);
}

/// L'album d'un enfant. Tout se calcule à partir de ses étoiles : aucune carte n'est tirée au hasard ni achetée.
class Album {
  Album(this.contenu, this.progres);
  final Contenu contenu;
  final Progres progres;

  /// Les cartes des leçons (assets/data/cartes.json, écrit par tool/cartes/cartes.py).
  static Map<String, dynamic> catalogue = const {};
  static Future<void> charger() async => catalogue = jsonDecode(await rootBundle.loadString('assets/data/cartes.json')) as Map<String, dynamic>;

  static (int, int, int) _forces(int n) {
    final s = 30 + 5 * (n * 7 % 9), c = 30 + 5 * ((n * 4 + n ~/ 9) % 9);
    return (s, c, 150 - s - c);
  }

  /// La carte d'une leçon, ou null si elle n'a pas encore été écrite.
  CarteAlbum? deLecon(Activite a) {
    final d = catalogue['${a.num}'] as Map<String, dynamic>?;
    if (d == null) return null;
    return CarteAlbum(
      cle: 'lecon-${a.num}',
      numero: '${a.num}',
      nom: d['nom'] as String,
      espece: d['animal'] as String,
      pouvoir: d['pouvoir'] as String,
      effet: effets[d['effet']]!,
      lecon: a.titre,
      matiere: contenu.salleDuChapitre(a.chap).matiere,
      image: 'assets/cartes/carte-${a.num}.webp',
      forces: _forces(a.num),
    );
  }

  CarteAlbum deMatiere(Salle s) => CarteAlbum(
        cle: 'matiere-${s.id}',
        numero: '★',
        nom: 'Renardeau',
        espece: 'Carte maîtresse',
        pouvoir: 'Maître renard',
        effet: 'Une fois par partie, gagne la manche sans comparer.',
        lecon: '${s.activites.length} leçons',
        matiere: s.matiere,
        image: 'assets/renardeau/renardeau-${s.matiere.pose}.webp',
        forces: const (80, 80, 80),
        maitresse: true,
      );

  Metal? metalLecon(int num) => Metal.desEtoiles(progres.etoiles(num));

  int _etoiles(Salle s) => s.activites.fold(0, (n, a) => n + progres.etoiles(a.num));

  /// La carte de Renardeau : bronze au tiers des étoiles de la matière, argent aux deux tiers, or avec toutes.
  Metal? metalMatiere(Salle s) {
    final e = _etoiles(s), max = s.activites.length * 3;
    return e == max ? Metal.or : (e * 3 >= max * 2 ? Metal.argent : (e * 3 >= max ? Metal.bronze : null));
  }

  DiplomeMatiere diplome(Salle s) => DiplomeMatiere(s.matiere, s.activites.length, s.activites.where((a) => progres.faite(a.num)).length, _etoiles(s));

  /// Les cartes d'une matière avec leur métal (null : pas encore gagnée) ; Renardeau d'abord.
  List<(CarteAlbum, Metal?)> cartes(Salle s) => [
        (deMatiere(s), metalMatiere(s)),
        for (final a in s.activites)
          if (deLecon(a) case final c?) (c, metalLecon(a.num)),
      ];

  late final List<(CarteAlbum, Metal)> gagnees = [
    for (final s in contenu.salles)
      for (final (c, m) in cartes(s))
        if (m != null) (c, m),
  ];
  late final int possibles = contenu.salles.fold(0, (n, s) => n + cartes(s).length);
  int combien(Metal m) => gagnees.where((g) => g.$2 == m).length;
  late final List<DiplomeMatiere> diplomes = [for (final s in contenu.salles) diplome(s)];

  /// Le score total Renardeau, et d'où il vient.
  late final List<(String, int)> detailScore = [
    ('Étoiles des leçons', progres.total * 10),
    ('Étoiles des jeux', progres.etoilesJeux * 5),
    ('Questions acquises', progres.revisions.where((r) => r.acquise).length * 5),
    ('Défis du jour réussis', progres.joursDefis.length * 20),
  ];
  int get score => detailScore.fold(0, (n, d) => n + d.$2);
}
