import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;

import 'contenu.dart';
import 'personnages.dart';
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

/// Les deux collections de cartes. Chaque enfant choisit la sienne et peut en changer quand il veut : mêmes leçons,
/// mêmes pouvoirs, mêmes forces.
enum Collection {
  foret('Les animaux', 'de la forêt', 'carte', 48, Color(0xFF1F5B45), Color(0xFF3E9A72), Color(0xFFE3F3E9), ['souris', 'ours', 'loup', 'faon', 'ecureuil', 'castor', 'herisson', 'chat', 'blaireau', 'marmotte', 'mouton', 'raton']),
  vege('Les Végéfruités', 'du jardin', 'vege', 1, Color(0xFFB5500F), Color(0xFFF08A35), Color(0xFFFFE7D1), ['fraise', 'citron', 'myrtille', 'tomate', 'citrouille', 'pomme', 'aubergine', 'orange', 'poire', 'brocoli', 'petitpois', 'champignon']);

  const Collection(this.nom, this.lieu, this.fichier, this.vedette, this.couleur, this.vif, this.clair, this.equipe);
  final String nom, lieu, fichier;
  final int vedette;

  /// Les couleurs du dos des cartes : sapin pour les animaux, orange pour les Végéfruités.
  final Color couleur, vif, clair;

  /// Les profs dessinés en ronde au dos des cartes (identifiants de `personnages`).
  final List<String> equipe;
  /// Les images du dos, à charger avant d'imprimer.
  List<String> get imagesDos => ['assets/renardeau/renardeau-tete.webp', for (final id in equipe) Equipe.de(id).image];
  /// Les titres du dos des cartes (tool/cartes/fiches.txt).
  List<(String, IconData)> get rubriques => this == foret
      ? const [('Il vit', Icons.forest_rounded), ('Il mange', Icons.restaurant_rounded), ('Sa taille', Icons.straighten_rounded), ('Sa vie', Icons.hourglass_bottom_rounded), ('Le savais-tu ?', Icons.lightbulb_rounded)]
      : const [('Sa saison', Icons.calendar_month_rounded), ('Son origine', Icons.public_rounded), ('Pour 100 g', Icons.local_fire_department_rounded), ('En cuisine', Icons.soup_kitchen_rounded), ('Le savais-tu ?', Icons.lightbulb_rounded)];
  String image(int lecon) => 'assets/cartes/$fichier-$lecon.webp';
}

extension ChoixCollection on Progres {
  Collection get collection => Collection.values.asNameMap()[prefs.getString(cle('collection_v1'))] ?? Collection.foret;
  Future<void> choisirCollection(Collection c) async {
    await prefs.setString(cle('collection_v1'), c.name);
    rafraichir();
  }
}

/// Une carte de l'album : l'animal ou le Végéfruité d'une leçon, ou le prof pour une matière entière.
class CarteAlbum {
  const CarteAlbum({required this.cle, required this.numero, required this.nom, required this.espece, required this.pouvoir, required this.effet, required this.lecon, required this.matiere, required this.image, required this.forces, this.maitresse = false, this.collection = Collection.foret, this.fiche = const [], this.code = ''});
  final Collection collection;

  /// La lettre de son pouvoir ([effets]).
  final String code;

  /// Le dos de la carte : cinq informations dans l'ordre de [Collection.rubriques].
  final List<String> fiche;
  final String cle, numero, nom, espece, pouvoir, effet, lecon, image;
  final MatiereEcole matiere;

  /// Savoir, Courage, Vitesse : 150 points en tout, répartis autrement sur chaque carte.
  final (int, int, int) forces;

  /// Carte maîtresse : le prof lui-même, gagné avec toute une matière.
  final bool maitresse;

  /// Le prof de la matière, dessiné sur la carte (Riko quand une matière n'a pas de prof à elle).
  Personnage get prof => Equipe.de(Equipe.presentateur(matiere.id, toujours: true));

  /// Les images des deux faces, à charger avant d'imprimer.
  List<String> get images => {image, prof.image, if (fiche.isEmpty) ...collection.imagesDos}.toList();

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
  late final Collection collection = progres.collection;

  /// Les cartes des leçons (assets/data/cartes.json, écrit par tool/cartes/cartes.py).
  static Map<String, dynamic> catalogue = const {};
  static Future<void> charger() async => catalogue = jsonDecode(await rootBundle.loadString('assets/data/cartes.json')) as Map<String, dynamic>;

  static (int, int, int) _forces(int n) {
    final s = 30 + 5 * (n * 7 % 9), c = 30 + 5 * ((n * 4 + n ~/ 9) % 9);
    return (s, c, 150 - s - c);
  }

  /// La carte d'une leçon, ou null si elle n'a pas encore été écrite.
  /// [dans] : la collection voulue (sinon celle que l'enfant a choisie).
  CarteAlbum? deLecon(Activite a, {Collection? dans}) {
    final collection = dans ?? this.collection;
    final d = catalogue['${a.num}'] as Map<String, dynamic>?;
    if (d == null) return null;
    final v = collection == Collection.vege ? d['vege'] as Map<String, dynamic> : const <String, dynamic>{};
    return CarteAlbum(
      cle: 'lecon-${a.num}',
      numero: '${a.num}',
      nom: (v['nom'] ?? d['nom']) as String,
      espece: (v['animal'] ?? d['animal']) as String,
      pouvoir: (v['pouvoir'] ?? d['pouvoir']) as String,
      effet: effets[d['effet']]!,
      code: d['effet'] as String,
      lecon: a.titre,
      matiere: contenu.salleDuChapitre(a.chap).matiere,
      image: collection.image(a.num),
      collection: collection,
      fiche: (((catalogue['fiches'] as Map<String, dynamic>?)?[v['fiche'] ?? d['fiche']] as List?) ?? const []).cast<String>(),
      forces: _forces(a.num),
    );
  }

  CarteAlbum deMatiere(Salle s) => CarteAlbum(
        cle: 'matiere-${s.id}',
        numero: '★',
        nom: Equipe.de(Equipe.presentateur(s.matiere.id, toujours: true)).nom,
        espece: 'Carte maîtresse',
        pouvoir: Equipe.de(Equipe.presentateur(s.matiere.id, toujours: true)).role,
        effet: 'Une fois par partie, gagne la manche sans comparer.',
        lecon: '${s.activites.length} leçons',
        matiere: s.matiere,
        image: Equipe.de(Equipe.presentateur(s.matiere.id, toujours: true)).image,
        forces: const (80, 80, 80),
        maitresse: true,
        collection: collection,
      );

  Metal? metalLecon(int num) => Metal.desEtoiles(progres.etoiles(num));

  int _etoiles(Salle s) => s.activites.fold(0, (n, a) => n + progres.etoiles(a.num));

  /// La carte du prof : bronze au tiers des étoiles de la matière, argent aux deux tiers, or avec toutes.
  Metal? metalMatiere(Salle s) {
    final e = _etoiles(s), max = s.activites.length * 3;
    return e == max ? Metal.or : (e * 3 >= max * 2 ? Metal.argent : (e * 3 >= max ? Metal.bronze : null));
  }

  DiplomeMatiere diplome(Salle s) => DiplomeMatiere(s.matiere, s.activites.length, s.activites.where((a) => progres.faite(a.num)).length, _etoiles(s));

  /// Les cartes d'une matière avec leur métal (null : pas encore gagnée) ; le prof d'abord.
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
