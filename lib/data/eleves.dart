import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import 'personnages.dart';

/// Un élève de la classe : le corps et les gestes communs, sa tête, et la tenue choisie par l'enfant.
class Eleve extends Personnage {
  const Eleve(String id, String nom, String role, Color couleur, {required this.cheveux, required this.pull, required this.lunettes}) : super(id, nom, role, '', couleur);

  final Color cheveux;

  /// Sa tenue de départ : le rang de son pull dans [pulls], et s'il porte des lunettes.
  final int pull;
  final bool lunettes;

  @override
  String get image => 'assets/eleves/$id.webp';

  Tenue get tenue => Tenue(pull, null, lunettes);
}

/// Les 25 élèves de la classe (tool/enfants/enfants.py).
const eleves = <Eleve>[
  Eleve('lina', 'Lina', 'Une élève', Color(0xFFE9B01E), cheveux: Color(0xFF4A2A1A), pull: 3, lunettes: false),
  Eleve('noe', 'Noé', 'Un élève', Color(0xFF2E8B57), cheveux: Color(0xFFA9471A), pull: 4, lunettes: false),
  Eleve('awa', 'Awa', 'Une élève', Color(0xFF8E4FB0), cheveux: Color(0xFF1F1512), pull: 0, lunettes: false),
  Eleve('kenji', 'Kenji', 'Un élève', Color(0xFFC0392B), cheveux: Color(0xFF17161A), pull: 5, lunettes: true),
  Eleve('sofia', 'Sofia', 'Une élève', Color(0xFFE86A92), cheveux: Color(0xFF7A4A22), pull: 1, lunettes: false),
  Eleve('adam', 'Adam', 'Un élève', Color(0xFF2F78C4), cheveux: Color(0xFF20150F), pull: 2, lunettes: false),
  Eleve('chloe', 'Chloé', 'Une élève', Color(0xFFF08A3C), cheveux: Color(0xFFD9A441), pull: 7, lunettes: false),
  Eleve('ibrahim', 'Ibrahim', 'Un élève', Color(0xFFE9B01E), cheveux: Color(0xFF15100E), pull: 3, lunettes: false),
  Eleve('mei', 'Mei', 'Une élève', Color(0xFF36A8A0), cheveux: Color(0xFF14131A), pull: 6, lunettes: false),
  Eleve('lucas', 'Lucas', 'Un élève', Color(0xFF2F78C4), cheveux: Color(0xFF8A5A2C), pull: 2, lunettes: false),
  Eleve('fatou', 'Fatou', 'Une élève', Color(0xFFF08A3C), cheveux: Color(0xFF17100D), pull: 7, lunettes: false),
  Eleve('hugo', 'Hugo', 'Un élève', Color(0xFF2E8B57), cheveux: Color(0xFFE0B050), pull: 4, lunettes: true),
  Eleve('ines', 'Inès', 'Une élève', Color(0xFF8E4FB0), cheveux: Color(0xFF2A1812), pull: 0, lunettes: false),
  Eleve('rayan', 'Rayan', 'Un élève', Color(0xFF36A8A0), cheveux: Color(0xFF1A120E), pull: 6, lunettes: false),
  Eleve('emma', 'Emma', 'Une élève', Color(0xFFC0392B), cheveux: Color(0xFFA8602C), pull: 5, lunettes: false),
  Eleve('tom', 'Tom', 'Un élève', Color(0xFFF08A3C), cheveux: Color(0xFF5A3A20), pull: 7, lunettes: false),
  Eleve('priya', 'Priya', 'Une élève', Color(0xFFE86A92), cheveux: Color(0xFF17110F), pull: 1, lunettes: false),
  Eleve('leo', 'Léo', 'Un élève', Color(0xFF8E4FB0), cheveux: Color(0xFFC9822E), pull: 0, lunettes: false),
  Eleve('aya', 'Aya', 'Une élève', Color(0xFF2E8B57), cheveux: Color(0xFF1D1410), pull: 4, lunettes: true),
  Eleve('malik', 'Malik', 'Un élève', Color(0xFF2F78C4), cheveux: Color(0xFF130F0D), pull: 2, lunettes: false),
  Eleve('jade', 'Jade', 'Une élève', Color(0xFF2F78C4), cheveux: Color(0xFF33201A), pull: 2, lunettes: true),
  Eleve('nathan', 'Nathan', 'Un élève', Color(0xFFC0392B), cheveux: Color(0xFF3A2418), pull: 5, lunettes: false),
  Eleve('lucia', 'Lucía', 'Une élève', Color(0xFFE9B01E), cheveux: Color(0xFF3B2015), pull: 3, lunettes: false),
  Eleve('samuel', 'Samuel', 'Un élève', Color(0xFF2E8B57), cheveux: Color(0xFF120E0C), pull: 4, lunettes: true),
  Eleve('zoe', 'Zoé', 'Une élève', Color(0xFF8E4FB0), cheveux: Color(0xFFE3B45C), pull: 0, lunettes: false),
];

/// Les pulls (assets/3d/eleves/pull-`rang`.bin, tool/enfants/application.py). [cours] : les leçons à réussir pour le gagner.
const pulls = <({String nom, Color couleur, int cours})>[
  (nom: 'violet', couleur: Color(0xFF8E4FB0), cours: 0),
  (nom: 'rose', couleur: Color(0xFFE86A92), cours: 0),
  (nom: 'bleu', couleur: Color(0xFF2F78C4), cours: 0),
  (nom: 'jaune', couleur: Color(0xFFE9B01E), cours: 0),
  (nom: 'vert', couleur: Color(0xFF2E8B57), cours: 3),
  (nom: 'rouge', couleur: Color(0xFFC0392B), cours: 5),
  (nom: 'turquoise', couleur: Color(0xFF36A8A0), cours: 10),
  (nom: 'orange', couleur: Color(0xFFF08A3C), cours: 15),
];

/// Les couleurs de cheveux proposées, en plus de celle de l'élève.
const teintes = <({String nom, Color couleur})>[
  (nom: 'noirs', couleur: Color(0xFF17110F)),
  (nom: 'bruns', couleur: Color(0xFF4A2A1A)),
  (nom: 'châtains', couleur: Color(0xFF8A5A2C)),
  (nom: 'roux', couleur: Color(0xFFA9471A)),
  (nom: 'blonds', couleur: Color(0xFFD9A441)),
];

/// Ce que porte un élève. [cheveux] : rang dans [teintes] ; null : sa couleur à lui.
class Tenue {
  const Tenue(this.pull, this.cheveux, this.lunettes);

  /// Relit [code] ; ce qui n'existe pas (ou plus) laisse la tenue de départ de l'élève.
  factory Tenue.lire(String? code, Eleve e) {
    final c = (code ?? '').split('|');
    if (c.length != 3) return e.tenue;
    final p = int.tryParse(c[0]) ?? -1, h = int.tryParse(c[1]) ?? -1;
    return Tenue(p >= 0 && p < pulls.length ? p : e.pull, h >= 0 && h < teintes.length ? h : null, c[2] == '1');
  }

  final int pull;
  final int? cheveux;
  final bool lunettes;

  Color teinte(Eleve e) => cheveux == null ? e.cheveux : teintes[cheveux!].couleur;

  String get code => '$pull|${cheveux ?? ''}|${lunettes ? 1 : 0}';
}

/// Le début du fichier 3D de [e] ([octets] : assets/3d/eleves/`id`.bin), dans la [tenue] choisie : les cheveux et les poignets
/// prennent leur couleur, les lunettes sont retirées si l'élève n'en porte pas (sauf [garderLunettes] : la scène les cache). La suite du fichier : le pull, puis commun.bin.
Uint8List habiller(Uint8List octets, Eleve e, Tenue tenue, {bool garderLunettes = false}) {
  final b = ByteData.sublistView(octets), n = b.getUint32(12, Endian.little);
  final g = jsonDecode(utf8.decode(Uint8List.sublistView(octets, 20, 20 + n))) as Map<String, dynamic>;
  final matieres = (g['materials'] as List).cast<Map<String, dynamic>>();
  void teindre(String nom, Color c) {
    double lineaire(double v) => v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4).toDouble();
    for (final m in matieres.where((m) => m['name'] == nom)) {
      (m['pbrMetallicRoughness'] as Map)['baseColorFactor'] = [lineaire(c.r), lineaire(c.g), lineaire(c.b), 1];
    }
  }

  teindre('Cheveux', tenue.teinte(e));
  teindre('Tissu', pulls[tenue.pull].couleur);
  if (!tenue.lunettes && !garderLunettes) {
    for (final m in g['meshes'] as List) {
      ((m as Map)['primitives'] as List).removeWhere((p) => matieres[(p as Map)['material'] as int]['name'] == 'Lunettes');
    }
  }
  var json = utf8.encode(jsonEncode(g));
  json = Uint8List.fromList([...json, for (var i = json.length; i % 4 != 0; i++) 32]);
  final suite = Uint8List.sublistView(octets, 20 + n);
  final r = Uint8List(20 + json.length + suite.length)
    ..setAll(0, Uint8List.sublistView(octets, 0, 20))
    ..setAll(20, json)
    ..setAll(20 + json.length, suite);
  ByteData.sublistView(r)
    ..setUint32(8, b.getUint32(8, Endian.little) - n + json.length, Endian.little)
    ..setUint32(12, json.length, Endian.little);
  return r;
}
