import 'dart:convert';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'cantine.dart';
import 'eleves.dart';

/// Les produits de la maison, à ajouter d'un geste : jamais de texte libre dans la liste.
const produitsMaison = <String, (String, IconData)>{
  'eau': ('Eau', Icons.water_drop_rounded),
  'pain': ('Pain', Icons.bakery_dining_rounded),
  'gouter': ('Goûter', Icons.cookie_rounded),
  'serviettes': ('Serviettes en papier', Icons.layers_rounded),
  'essuie-tout': ('Essuie-tout', Icons.receipt_long_rounded),
  'papier-toilette': ('Papier toilette', Icons.album_rounded),
  'savon': ('Savon', Icons.soap_rounded),
  'shampoing': ('Shampoing', Icons.shower_rounded),
  'dentifrice': ('Dentifrice', Icons.sentiment_very_satisfied_rounded),
  'vaisselle': ('Produit vaisselle', Icons.countertops_rounded),
  'lessive': ('Lessive', Icons.local_laundry_service_rounded),
  'eponges': ('Éponges', Icons.cleaning_services_rounded),
  'sacs-poubelle': ('Sacs-poubelle', Icons.delete_rounded),
  'papier-cuisson': ('Papier cuisson', Icons.description_rounded),
  'piles': ('Piles', Icons.battery_full_rounded),
  'animal': ('Pour l\'animal', Icons.pets_rounded),
};

/// Une ligne de la liste : le même ingrédient de plusieurs recettes est additionné.
class LigneCourses {
  LigneCourses(this.cle, this.nom, this.rayon, {this.aliment, this.photo, this.icone});
  final String cle, nom;

  /// null : un produit de la maison.
  final Rayon? rayon;
  final Aliment? aliment;
  final IconData? icone;

  /// La photo d'un ingrédient sans personnage.
  final String? photo;
  String? get image => aliment?.image ?? photo;

  static const cuilleres = {'c. à soupe', 'c. à café', 'pincée', 'goutte'};

  /// La quantité, par unité.
  final quantites = <String, double>{};
  final recettes = <Recette>{};

  /// Seulement des cuillères et des pincées : on regarde d'abord dans le placard.
  bool placard = true;

  String get combien {
    final l = <String>[];
    void ajoute(String s) => l.add(s);
    // au magasin, on n'achète pas une cuillère : elle ne compte que si l'on n'a rien d'autre
    final autres = quantites.keys.any((u) => !cuilleres.contains(u));
    for (var MapEntry(key: u, value: q) in quantites.entries) {
      if (q <= 0 || autres && cuilleres.contains(u)) continue;
      if (u == 'g' && q < 1000) q = _arrondi(q, q > 50 ? 10 : 5);
      if (u != 'g' && u != 'ml' && !cuilleres.contains(u)) q = q.ceilToDouble();
      if (u == 'g' && q >= 1000) {
        ajoute('${_nombre(_arrondi(q / 1000, .05))} kg');
      } else if (u == 'ml') {
        ajoute(q >= 1000 ? '${_nombre(_arrondi(q / 1000, .05))} l' : q >= 100 ? '${_nombre((q / 10).ceilToDouble())} cl' : '${_nombre(q.ceilToDouble())} ml');
      } else if (u.isEmpty) {
        ajoute('${q.ceil()}'); // on n'achète pas un demi-citron
      } else {
        ajoute(quantite((nom: nom, quantite: q, unite: u), 1, 1));
      }
    }
    return l.join(' + ');
  }

  static double _arrondi(double v, double pas) => (v / pas).ceil() * pas;
  static String _nombre(double v) => v == v.roundToDouble() ? '${v.round()}' : v.toStringAsFixed(2).replaceAll(RegExp(r'0+$'), '').replaceAll('.', ',');
}

/// Ce que contient la liste, écrit de façon à pouvoir se mélanger entre plusieurs téléphones :
/// chaque case garde le numéro de sa dernière modification, et la plus récente gagne partout.
///
/// Les cases : `r:<recette>` nombre de personnes, `a:<aliment>` et `m:<produit>` nombre, `c:<ligne>` l'élève qui l'a prise,
/// `d:<ligne>` déjà à la maison. Aucune ne peut porter un texte libre : [_juste] refuse tout le reste.
class Courses extends ChangeNotifier {
  Courses._(this._cantine, this._prefs, this._noms);

  static const _cle = 'courses_v1', maxRecettes = 40;
  static Courses? _seule;
  final Cantine _cantine;
  final SharedPreferences _prefs;

  /// Les ingrédients sans personnage : leur nom sur la liste et leur rayon.
  final Map<String, (String, Rayon, String?)> _noms;
  final _cases = <String, (int, Object)>{};
  int _horloge = 0;

  /// La liste de la famille : la même pour tous les profils de ce téléphone.
  static Future<Courses> charger(Cantine c, SharedPreferences prefs) async {
    if (_seule case final s? when identical(s._cantine, c) && identical(s._prefs, prefs)) return s;
    final m = jsonDecode(await rootBundle.loadString('assets/data/courses.json')) as Map<String, dynamic>;
    final s = Courses._(c, prefs, {for (final e in m.entries) e.key: ((e.value as List)[0] as String, Rayon.values.byName(e.value[1] as String), (e.value as List).length > 2 ? 'assets/cantine/i/${e.value[2]}.webp' : null)});
    try {
      s._avaler(jsonDecode(prefs.getString(_cle) ?? '{}'));
    } on FormatException {
      // une liste abîmée repart de zéro
    }
    return _seule = s;
  }

  late final Set<String> _lignesConnues = {for (final a in _cantine.aliments) a.id, for (final v in _noms.values) '=${simple(v.$1)}', for (final p in produitsMaison.keys) 'm-$p'};

  /// Une case bien écrite, avec une valeur permise.
  bool _juste(String cle, Object? v) {
    if (cle.length < 3 || cle[1] != ':') return false;
    final s = cle.substring(2);
    return switch (cle[0]) {
      'r' => _cantine.parId.containsKey(s) && v is int && v >= 0 && v <= 24,
      'a' => _cantine.alimentDe.containsKey(s) && v is int && v >= 0 && v <= 20,
      'm' => produitsMaison.containsKey(s) && v is int && v >= 0 && v <= 20,
      'c' => _lignesConnues.contains(s) && v is String && (v.isEmpty || eleves.any((e) => e.id == v)),
      'd' => _lignesConnues.contains(s) && v is int && (v == 0 || v == 1),
      _ => false,
    };
  }

  bool _avaler(Object? j) {
    if (j is! Map) return false;
    var change = false;
    for (final MapEntry(key: k, value: e) in j.entries) {
      if (k is! String || e is! List || e.length != 2 || e[0] is! int || !_juste(k, e[1] as Object?)) continue;
      final t = e[0] as int, v = e[1] as Object, a = _cases[k];
      if (t < 1 || t > 1 << 40) continue;
      _horloge = max(_horloge, t);
      if (a == null || t > a.$1 || t == a.$1 && '$v'.compareTo('${a.$2}') > 0) {
        _cases[k] = (t, v);
        change = true;
      }
    }
    return change;
  }

  /// Ce qui part vers les autres téléphones.
  Map<String, Object?> get etat => {for (final e in _cases.entries) e.key: [e.value.$1, e.value.$2]};

  /// Un autre téléphone a changé quelque chose.
  void recevoir(Object? j) {
    if (_avaler(j)) _garder();
  }

  /// Prévenu de chaque changement fait ici, pour l'envoyer aux autres.
  void Function(Map<String, Object?>)? envoyer;

  void _poser(Map<String, Object> cases) {
    final t = ++_horloge, fait = <String, Object?>{};
    for (final MapEntry(key: k, value: v) in cases.entries) {
      if (!_juste(k, v) || _cases[k]?.$2 == v) continue;
      _cases[k] = (t, v);
      fait[k] = [t, v];
    }
    if (fait.isEmpty) return;
    envoyer?.call(fait);
    _garder();
  }

  void _garder() {
    _lignes = null;
    _prefs.setString(_cle, jsonEncode(etat));
    notifyListeners();
  }

  int _n(String k) => (_cases[k]?.$2 as int?) ?? 0;

  // ---- les gestes
  Map<Recette, int> get recettes => {for (final e in _cases.entries) if (e.key.startsWith('r:') && (e.value.$2 as int) > 0) _cantine.parId[e.key.substring(2)]!: e.value.$2 as int};
  int personnes(Recette r) => _n('r:${r.id}');
  int nombre(Aliment a) => _n('a:${a.id}');
  int produit(String id) => _n('m:$id');
  void mettre(Recette r, int personnes) => _poser({'r:${r.id}': personnes, ..._decocher([r])});
  void mettreTout(Iterable<Recette> l, int personnes) => _poser({for (final r in l) if (this.personnes(r) == 0) 'r:${r.id}': personnes, ..._decocher(l)});
  void ajouter(Aliment a, int n) => _poser({'a:${a.id}': n, if (n > nombre(a)) 'c:${a.id}': ''});
  void ajouterProduit(String id, int n) => _poser({'m:$id': n, if (n > produit(id)) 'c:m-$id': ''});

  /// Une recette de plus : ce qu'elle demande n'est plus « déjà pris ».
  Map<String, Object> _decocher(Iterable<Recette> l) => {for (final r in l) if (personnes(r) == 0) for (final i in r.ingredients) if (_ou(i, r) case (final cle, _, _, _, _)) 'c:$cle': ''};

  /// L'élève qui a pris cette ligne ; null : elle est encore à prendre.
  Eleve? prisPar(LigneCourses l) => switch (_cases['c:${l.cle}']?.$2) { final String s when s.isNotEmpty => eleves.where((e) => e.id == s).firstOrNull, _ => null };
  bool dejaLa(LigneCourses l) => _n('d:${l.cle}') == 1;
  void prendre(LigneCourses l, Eleve? qui) => _poser({'c:${l.cle}': qui?.id ?? ''});
  void aLaMaison(LigneCourses l, bool oui) => _poser({'d:${l.cle}': oui ? 1 : 0});
  void vider() => _poser({for (final e in _cases.entries) e.key: e.value.$2 is int ? 0 : ''});

  // ---- la liste
  (String, String, Rayon, Aliment?, String?)? _ou(Ingredient i, Recette r) {
    if (r.alimentDe(i) case final id?) {
      final a = _cantine.alimentDe[id];
      if (a != null) return (a.id, a.nom, a.rayon, a, null);
    }
    final n = _noms[i.nom.toLowerCase()];
    return n == null ? null : ('=${simple(n.$1)}', n.$1[0].toUpperCase() + n.$1.substring(1), n.$2, null, n.$3);
  }

  List<LigneCourses>? _lignes;

  /// Tout ce qu'il faut, par rayon.
  List<LigneCourses> get lignes => _lignes ??= _calculer();
  List<LigneCourses> _calculer() {
    final m = <String, LigneCourses>{};
    for (final MapEntry(key: r, value: personnes) in recettes.entries) {
      for (final i in r.ingredients) {
        if (_ou(i, r) case (final cle, final nom, final rayon, final a, final photo)) {
          final l = m[cle] ??= LigneCourses(cle, nom, rayon, aliment: a, photo: photo);
          l.recettes.add(r);
          final q = i.quantite, n = simple(i.nom);
          if (q is! num) continue;
          final (u, f) = switch (i.unite) { 'kg' => ('g', 1000), 'l' => ('ml', 1000), 'cl' => ('ml', 10), 'branches' => ('branche', 1), 'tranches' || 'tranches épaisses' => ('tranche', 1), 'gouttes' => ('goutte', 1), final x => (x, 1) };
          final cuillere = LigneCourses.cuilleres.contains(u);
          // « 3 cl de jus de citron » : on achète le citron
          final v = q * f * personnes / r.pour;
          if (a != null && n.startsWith('jus d') && const {Rayon.fruits, Rayon.legumes}.contains(a.rayon) && (u == 'ml' || cuillere)) {
            l.quantites[''] = (l.quantites[''] ?? 0) + (u == 'ml' ? v : v * (u == 'c. à soupe' ? 15 : u == 'c. à café' ? 5 : 1)) / 45;
            l.placard = false;
            continue;
          }
          if (a != null && n.startsWith('zeste') && const {Rayon.fruits}.contains(a.rayon)) {
            l.quantites[''] = max(l.quantites[''] ?? 0, 1);
            l.placard = false;
            continue;
          }
          if (!cuillere && !const {'sel', 'poivre'}.contains(cle)) l.placard = false;
          l.quantites[u] = (l.quantites[u] ?? 0) + v;
        }
      }
    }
    for (final MapEntry(key: k, value: (_, v)) in _cases.entries) {
      if (v is! int || v == 0) continue;
      final id = k.substring(2);
      if (k.startsWith('a:')) {
        final a = _cantine.alimentDe[id]!, l = m[id] ??= LigneCourses(id, a.nom, a.rayon, aliment: a);
        l.quantites[''] = (l.quantites[''] ?? 0) + v;
        l.placard = false;
      } else if (k.startsWith('m:')) {
        final (nom, icone) = produitsMaison[id]!;
        m['m-$id'] = LigneCourses('m-$id', nom, null, icone: icone)
          ..quantites[''] = v.toDouble()
          ..placard = false;
      }
    }
    return m.values.toList()..sort((a, b) => a.rayon?.index == b.rayon?.index ? simple(a.nom).compareTo(simple(b.nom)) : (a.rayon?.index ?? 99) - (b.rayon?.index ?? 99));
  }

  List<LigneCourses> get aAcheter => [for (final l in lignes) if (!l.placard && !dejaLa(l)) l];
  List<LigneCourses> get placard => [for (final l in lignes) if (l.placard && !dejaLa(l)) l];
  List<LigneCourses> get aLaMaisonDeja => [for (final l in lignes) if (dejaLa(l)) l];
  int get prises => aAcheter.where((l) => prisPar(l) != null).length;
}

/// Ce qu'une recette apporte, pour une portion ou pour toute la famille.
typedef Apports = ({int kcal, int proteines, int glucides, int lipides});
Apports apports(Recette r, [int portions = 1]) => (kcal: r.kcal * portions, proteines: r.proteines * portions, glucides: r.glucides * portions, lipides: r.lipides * portions);

/// D'où vient l'énergie : 4 kcal par gramme de protéines ou de glucides, 9 par gramme de lipides. Des parts entières, dont la somme fait 100.
({int proteines, int glucides, int lipides}) partsEnergie(Recette r) {
  final p = 4 * r.proteines, g = 4 * r.glucides, l = 9 * r.lipides, t = max(1, p + g + l);
  final a = (100 * p / t).round(), c = (100 * l / t).round();
  return (proteines: a, glucides: max(0, 100 - a - c), lipides: c);
}
