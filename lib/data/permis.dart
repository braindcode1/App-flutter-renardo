import 'dart:convert';

import 'package:flutter/services.dart';

import 'aventure.dart';
import 'progres.dart';

typedef FamillePanneaux = ({String id, String titre, String forme, String regle, String couleur});

/// Un vrai panneau de la route, avec son sens expliqué aux enfants.
class Panneau {
  const Panneau({required this.id, required this.famille, required this.nom, required this.sens, required this.route});
  final String id, famille, nom, sens;

  /// Souvent vu depuis la voiture : proposé dans « En voiture ! ».
  final bool route;
  String get image => 'assets/jeux/images/panneau-$id.webp';
}

/// Une marque de voiture. Les noms et les logos appartiennent à leurs propriétaires ; ils servent ici à les reconnaître.
class Marque {
  const Marque({required this.id, required this.nom, required this.terre, required this.an, required this.modeles, required this.signe, required this.savais});
  final String id, nom, terre, signe, savais;
  final int? an;
  final List<String> modeles;
  String get image => 'assets/jeux/images/marque-$id.webp';
}

/// Le code de la route des enfants (`tool/permis/creer.py` → assets/data/permis.json, partagé avec les jeux en 3D).
class CodeDeLaRoute {
  CodeDeLaRoute(String brut) {
    final j = jsonDecode(brut) as Map<String, dynamic>;
    List<Map<String, dynamic>> l(String c) => (j[c] as List).cast<Map<String, dynamic>>();
    familles = [for (final f in l('familles')) (id: f['id'] as String, titre: f['titre'] as String, forme: f['forme'] as String, regle: f['regle'] as String, couleur: f['couleur'] as String)];
    panneaux = [for (final p in l('panneaux')) Panneau(id: p['id'] as String, famille: p['famille'] as String, nom: p['nom'] as String, sens: p['sens'] as String, route: p['route'] == true)];
    marques = [
      for (final m in l('marques'))
        Marque(id: m['id'] as String, nom: m['nom'] as String, terre: m['terre'] as String, an: m['an'] as int?, modeles: (m['modeles'] as List).cast<String>(), signe: m['signe'] as String, savais: m['savais'] as String? ?? ''),
    ];
  }
  late final List<FamillePanneaux> familles;
  late final List<Panneau> panneaux;
  late final List<Marque> marques;
  static CodeDeLaRoute? _lu;
  static Future<CodeDeLaRoute> charger() async => _lu ??= CodeDeLaRoute(await rootBundle.loadString('assets/data/permis.json'));
}

/// Bonnes réponses demandées à l'examen (jeux-src/jeux/permis-riko.js).
const seuilPermis = 17;

/// Les leçons du code de la route, dans l'ordre (chapitres 160 à 162).
const premiereLeconCode = 751, derniereLeconCode = 765;

extension PermisDeRiko on Progres {
  static const _cleDate = 'permis_le_v1', _cleFete = 'permis_fete_v1';

  List<String> get _decouvertes => [if (aventure.sac['contes'] case final List l) for (final e in l) if (e is String) e];

  /// Les missions de la route réussies dans le Grand Monde, et les panneaux notés en y roulant.
  int get missionsRoute => _decouvertes.where((e) => e.startsWith('route-') && e != 'route-tuto').length;
  int get panneauxCroises => _decouvertes.where((e) => e.startsWith('panneau-')).length;

  /// Le jour où le permis a été fêté (null tant qu'il ne l'a pas été).
  DateTime? get datePermis => DateTime.tryParse(prefs.getString(cle(_cleDate)) ?? '');
  bool get permisFete => prefs.getBool(cle(_cleFete)) ?? false;
  Future<void> feterPermis() async {
    await prefs.setBool(cle(_cleFete), true);
    if (datePermis == null) await prefs.setString(cle(_cleDate), DateTime.now().toIso8601String());
    rafraichir();
  }

  static const _cle = 'vus_en_route_v1';
  int get meilleurExamen => recordJeu('permis-riko');
  bool get permisObtenu => meilleurExamen >= seuilPermis;

  /// Panneaux et marques repérés en vrai, depuis la voiture : « panneau-ab4 », « marque-renault ».
  Set<String> get vusEnRoute => {...?prefs.getStringList(cle(_cle))};
  Future<void> cocherEnRoute(String id) async {
    final v = vusEnRoute;
    if (!v.remove(id)) v.add(id);
    await prefs.setStringList(cle(_cle), v.toList());
    rafraichir();
  }
}
