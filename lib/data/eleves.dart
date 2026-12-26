import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import 'accessoires.dart';
import 'finition_eleves.dart';
import 'croissance_avatar.dart';
import 'visage_avatar.dart';
import 'personnages.dart';

/// Un élève de la classe : le corps et les gestes communs, sa tête, et la tenue choisie par l'enfant.
class Eleve extends Personnage {
  const Eleve(String id, String nom, String role, Color couleur, {required this.cheveux, required this.pull, required this.lunettes}) : super(id, nom, role, '', couleur);

  final Color cheveux;

  /// Sa tenue de départ : le rang de son pull dans [pulls], et s'il porte des lunettes.
  final int pull;
  final bool lunettes;

  bool get fille => role == 'Une élève';

  @override
  String get image => 'assets/eleves/$id.webp';

  Tenue get tenue => Tenue(pull, null, lunettes);
}

/// Les 28 élèves de la classe (tool/enfants/enfants.py).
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
  Eleve('wei', 'Weï', 'Un élève', Color(0xFFC0392B), cheveux: Color(0xFF15141A), pull: 5, lunettes: false),
  Eleve('yuki', 'Yuki', 'Une élève', Color(0xFF8E4FB0), cheveux: Color(0xFF1A161B), pull: 0, lunettes: false),
  Eleve('arjun', 'Arjun', 'Un élève', Color(0xFFF08A3C), cheveux: Color(0xFF15100F), pull: 7, lunettes: false),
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

/// Ce que porte un élève. [cheveux] : rang dans [teintes] ; null : sa couleur à lui. [lunettes] : ses lunettes de tous les jours.
/// [accessoires] : ce qu'il porte à chaque endroit de [placards].
class Tenue {
  const Tenue(this.pull, this.cheveux, this.lunettes, [this.accessoires = const {}]);

  /// Relit [code] ; ce qui n'existe pas (ou plus) laisse la tenue de départ de l'élève.
  factory Tenue.lire(String? code, Eleve e) {
    final c = (code ?? '').split('|');
    if (c.length != 3 && c.length != 4) return e.tenue; // trois morceaux : une tenue d'avant les accessoires
    final p = int.tryParse(c[0]) ?? -1, h = int.tryParse(c[1]) ?? -1;
    return Tenue(p >= 0 && p < pulls.length ? p : e.pull, h >= 0 && h < teintes.length ? h : null, c[2] == '1', c.length == 4 ? lireAccessoires(c[3]) : const {});
  }

  final int pull;
  final int? cheveux;
  final bool lunettes;
  final Map<String, Porte> accessoires;

  /// La même tenue avec [porte] à l'[endroit] ; null : plus rien. Des lunettes de fête remplacent celles de tous les jours.
  Tenue avec(String endroit, Porte? porte) => Tenue(pull, cheveux, lunettes && !(endroit == 'yeux' && porte != null), {...accessoires}..remove(endroit)..addAll({endroit: ?porte}));

  /// Un chapeau couvre le dessus des cheveux.
  bool get chapeau => chapeaux.contains(accessoires['tete']?.id);

  Color teinte(Eleve e) => cheveux == null ? e.cheveux : teintes[cheveux!].couleur;

  String get code => '$pull|${cheveux ?? ''}|${lunettes ? 1 : 0}${accessoires.isEmpty ? '' : '|${codeAccessoires(accessoires)}'}';
}

/// La couleur d'un écran en lumière, comme l'attend le format 3D.
List<double> _lineaire(Color c) => [for (final v in [c.r, c.g, c.b]) v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4).toDouble()];

/// Le fichier 3D de [e] ([octets] : assets/3d/eleves/`id`.bin), dans la [tenue] choisie : `debut`, puis le pull, puis commun.bin, puis
/// `fin`. Les cheveux et les poignets prennent leur couleur ; [accessoires] (accessoires.bin) donne ce qui est porté. Avec [tout], rien
/// n'est retiré : la scène montre et cache elle-même, sans recharger l'élève.
({Uint8List debut, Uint8List fin}) habiller(Uint8List octets, Eleve e, Tenue tenue, {Uint8List? accessoires, Uint8List? accessoiresPlus, Uint8List? regards, bool tout = false, int croissance = 0, bool portraitV12 = const bool.fromEnvironment('RIKO_PORTRAIT_V12')}) {
  final b = ByteData.sublistView(octets), n = b.getUint32(12, Endian.little);
  final g = jsonDecode(utf8.decode(Uint8List.sublistView(octets, 20, 20 + n))) as Map<String, dynamic>;
  final suite = Uint8List.fromList(Uint8List.sublistView(octets, 20 + n));
  finitionEleve(g, Uint8List.sublistView(suite, 8));
  final matieres = (g['materials'] as List).cast<Map<String, dynamic>>();
  void teindre(String nom, Color c) {
    for (final m in matieres.where((m) => m['name'] == nom)) {
      (m['pbrMetallicRoughness'] as Map)['baseColorFactor'] = [..._lineaire(c), 1];
    }
  }

  teindre('Cheveux', tenue.teinte(e));
  teindre('Tissu', pulls[tenue.pull].couleur);
  if (!tout) {
    for (final m in g['meshes'] as List) {
      ((m as Map)['primitives'] as List).removeWhere((p) => switch (matieres[(p as Map)['material'] as int]['name']) { 'Lunettes' => !tenue.lunettes, 'Accessoires' => tenue.chapeau, _ => false });
      if (!tenue.chapeau) continue;
      for (final p in (m['primitives'] as List).cast<Map<String, dynamic>>()) {
        // les cheveux qui dépassent du chapeau sont rangés les premiers
        if ((p['extras'] as Map?)?['sousChapeau'] case final int reste) ((g['accessors'] as List)[p['indices'] as int] as Map)['count'] = reste;
      }
    }
  }
  final long = ((g['buffers'] as List).first as Map)['byteLength'] as int;
  final fin = BytesBuilder(copy: false);
  if (tenue.accessoires.isNotEmpty || tout) {
    for (final paquet in [accessoires, accessoiresPlus]) {
      if (paquet != null) {
        fin.add(poserAccessoires(g, paquet, tenue.accessoires, _lineaire, tous: tout));
      }
    }
  }
  fin.add(visageAvatar(g, Uint8List.sublistView(suite, 8), e.id, regards: regards, portraitV12: portraitV12));
  croissanceAvatar(g, croissance);
  final complement = fin.takeBytes();
  var json = utf8.encode(jsonEncode(g));
  json = Uint8List.fromList([...json, for (var i = json.length; i % 4 != 0; i++) 32]);
  final r = Uint8List(20 + json.length + suite.length)
    ..setAll(0, Uint8List.sublistView(octets, 0, 20))
    ..setAll(20, json)
    ..setAll(20 + json.length, suite);
  final total = long + complement.length; // le tampon, en-tête de morceau compris juste après le JSON
  ByteData.sublistView(r)
    ..setUint32(8, 28 + json.length + total, Endian.little)
    ..setUint32(12, json.length, Endian.little)
    ..setUint32(20 + json.length, total, Endian.little);
  return (debut: r, fin: complement);
}
