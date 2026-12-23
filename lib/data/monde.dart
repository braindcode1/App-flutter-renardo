import 'dart:convert';
import 'dart:math';

import 'package:flutter/services.dart' show rootBundle;

import 'cartes.dart';
import 'contenu.dart';
import 'progres.dart';

/// Un pays de l'album ultime (assets/data/monde.json, écrit par tool/monde/monde.py).
class Pays {
  Pays(this.code, Map<String, dynamic> d)
      : nom = d['nom'] as String,
        capitale = d['capitale'] as String,
        langues = d['langues'] as String,
        monnaie = d['monnaie'] as String,
        histoire = d['histoire'] as String,
        culture = d['culture'] as String,
        plat = d['plat'] as String,
        continent = d['continent'] as String,
        population = d['population'] as String,
        fois = d['fois'] as String,
        sommet = d['sommet'] as String,
        aire = (d['aire'] as num).toDouble(),
        densite = d['densite'] as int,
        voisins = (d['voisins'] as List).cast<String>(),
        mer = d['mer'] as bool,
        lat = (d['lat'] as num).toDouble(),
        lng = (d['lng'] as num).toDouble();
  final String code, nom, capitale, langues, monnaie, histoire, culture, plat, continent, population, fois, sommet;
  final double aire, lat, lng;
  final int densite;
  final List<String> voisins;
  final bool mer;

  String get drapeau => 'assets/drapeaux/$code.webp';
  String get paysage => 'assets/monde/pays-$code.webp';
  String get ville => 'assets/monde/capitale-$code.webp';

  /// Le nom de la capitale sans la précision entre parenthèses.
  String get capitaleCourte => capitale.split(' (').first;
  String get superficie => '${milliers(aire)} km²';
  String get altitude => sommet.split(', ').last;

  static String milliers(double n) {
    if (n < 10) return n.toStringAsFixed(n < 1 ? 2 : 0).replaceAll('.', ',');
    final s = n.round().toString();
    return [for (var i = 0; i < s.length; i++) '${i > 0 && (s.length - i) % 3 == 0 ? '\u202f' : ''}${s[i]}'].join();
  }
}

/// Le tour du monde : deux leçons en or ouvrent un pays à conquérir. Avec toutes les leçons en or, le monde entier.
abstract final class Monde {
  static List<Pays> pays = const [];

  /// Les contours par pays, en dixièmes de degré : [longitude, latitude, longitude, latitude…]. Clé vide : les autres terres.
  static Map<String, List<List<int>>> contours = const {};
  static Pays de(String code) => pays.firstWhere((p) => p.code == code);

  static Future<void> charger() async => lire(await rootBundle.loadString('assets/data/monde.json'), await rootBundle.loadString('assets/data/contours.json'));

  static void lire(String monde, String lignes) {
    pays = [for (final e in (jsonDecode(monde) as Map<String, dynamic>).entries) Pays(e.key, e.value as Map<String, dynamic>)]..sort((a, b) => _tri(a.nom).compareTo(_tri(b.nom)));
    contours = {for (final e in (jsonDecode(lignes) as Map<String, dynamic>).entries) e.key: [for (final p in e.value as List) _continu((p as List).cast<int>())]};
  }

  /// Un pays à cheval sur la ligne de changement de date garde des longitudes qui se suivent (au-delà de 180°).
  static List<int> _continu(List<int> p) {
    for (var i = 2; i < p.length; i += 2) {
      while (p[i] - p[i - 2] > 1800) {
        p[i] -= 3600;
      }
      while (p[i] - p[i - 2] < -1800) {
        p[i] += 3600;
      }
    }
    return p;
  }

  static String _tri(String s) => s.replaceAll('É', 'E').replaceAll('Î', 'I');
  static List<String> get continents => {for (final p in pays) p.continent}.toList()..sort();
}

extension TourDuMonde on Progres {
  static const _cle = 'pays_v1';

  int lecons3(Contenu c) => c.activites.where((a) => etoiles(a.num) == 3).length;

  /// Le pays offert par une leçon (tool/monde/lecons.txt) : gagné dès qu'elle est en or.
  static String? paysDe(int lecon) => (Album.catalogue['$lecon'] as Map<String, dynamic>?)?['pays'] as String?;
  Set<String> get _choisis => {...?prefs.getStringList(cle(_cle))};
  Set<String> get paysConquis => {
        ..._choisis,
        for (final n in faites)
          if (etoiles(n) == 3) ?paysDe(n),
      };
  bool mondeOuvert(Contenu c) => lecons3(c) > 0 || paysConquis.isNotEmpty;

  /// Les pays qu'il reste à choisir : un dès la première leçon en or, puis un toutes les deux.
  /// Les leçons qui offrent leur pays ne comptent pas ici.
  int paysAConquerir(Contenu c) {
    final libres = c.activites.where((a) => etoiles(a.num) == 3 && paysDe(a.num) == null).length;
    return max(0, min((libres + 1) ~/ 2 - _choisis.length, Monde.pays.length - paysConquis.length));
  }

  Future<void> conquerir(String code) async {
    await prefs.setStringList(cle(_cle), {..._choisis, code}.toList());
    rafraichir();
  }
}
