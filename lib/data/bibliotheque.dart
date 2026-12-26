import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show rootBundle;

import '../app/version.dart';
import 'progres.dart';
import 'videos_site.dart';

/// Une étagère de la bibliothèque : « Super-héros », « Les fables de La Fontaine »…
class Rayon {
  Rayon.fromJson(Map<String, dynamic> j)
      : id = j['id'] as String,
        nom = j['nom'] as String,
        accroche = j['accroche'] as String,
        couleur = j['couleur'] as String,
        clair = j['clair'] as String,
        famille = j['famille'] as String,
        sorte = j['sorte'] as String;

  /// [sorte] : le genre d'un seul de ses livres (« Fable », « Manga »).
  final String id, nom, accroche, couleur, clair, famille, sorte;
}

/// Un livre du catalogue. Sa fiche et sa petite couverture sont dans l'application ; ses pages et ses sons arrivent
/// d'Internet quand on l'ouvre (tool/livres/application.py).
class LivreRiko {
  LivreRiko.fromJson(Map<String, dynamic> j)
      : id = j['i'] as String,
        titre = j['t'] as String,
        resume = j['r'] as String,
        age = j['a'] as String,
        pages = j['n'] as int,
        octets = j['o'] as int,
        sha256 = j['s'] as String,
        lecons = ((j['l'] as List?) ?? const []).cast<int>(),
        episode = j['e'] as String?,
        recette = j['c'] as String?,
        pays = j['p'] as String?,
        persos = ((j['x'] as List?) ?? const []).cast<String>(),
        voix = j['v'] as int? ?? 0;
  final String id, titre, resume, sha256;

  /// « 3-4 », « 5 » … « 10 », « 11+ ».
  final String age;
  final int pages, octets;

  /// Ce qu'on retrouve dans l'application après la dernière page : des leçons, un épisode (« s01e02 » de la série, « m01e03 »
  /// de la cantine), une recette, un pays.
  final List<int> lecons;
  final String? episode, recette, pays;
  final List<String> persos;

  /// Le nombre de pages lues à voix haute.
  final int voix;
  String get rayon => id.substring(0, id.lastIndexOf('-'));
  String get couverture => 'assets/bibliotheque/$id.webp';
  String get ages => '${age.replaceAll('-', ' à ')} ans${age.endsWith('+') ? '' : ''}'.replaceAll('+ ans', ' ans et plus');
}

/// Les âges, comme sur les étiquettes des livres.
const agesLivres = ['3-4', '5', '6', '7', '8', '9', '10', '11+'];

/// Une syllabe chantée : quand, et où sur la page (en millièmes de la page).
typedef Syllabe = ({int debut, int duree, double x, double y, double l, double h});

class PageLivre {
  const PageLivre({required this.image, required this.texte, this.son, this.chant = const []});
  final Uint8List image;
  final Uint8List? son;
  final String texte;
  final List<Syllabe> chant;
}

/// La fiche du prof : chaque mot, comment on le dit, ce qu'il veut dire, et sa voix si elle existe.
typedef MotDuProf = ({String mot, String son, String sens, String? clip});

/// Un livre ouvert : ses pages et ses sons, en mémoire.
class LivreOuvert {
  LivreOuvert._(this.pages, this.prof, this.nomProf, this.mots);
  final List<PageLivre> pages;
  final String? prof, nomProf;
  final List<MotDuProf> mots;
  bool get chante => pages.any((p) => p.chant.isNotEmpty);

  static const signature = 'RIKOLIV1';

  /// « RIKOLIV1 », la longueur du sommaire, le sommaire, puis pour chaque page son image et son son (tool/livres/fabrique.py).
  factory LivreOuvert.lire(Uint8List o) {
    if (o.length < 12 || ascii.decode(o.sublist(0, 8), allowInvalid: true) != signature) throw const FormatException('Ce fichier n\'est pas un livre');
    final n = ByteData.sublistView(o).getUint32(8, Endian.little);
    if (12 + n > o.length) throw const FormatException('Livre incomplet');
    final j = jsonDecode(utf8.decode(Uint8List.sublistView(o, 12, 12 + n))) as Map<String, dynamic>;
    var i = 12 + n;
    Uint8List prendre(int l) => Uint8List.sublistView(o, i, i += l);
    final pages = [
      for (final p in (j['pages'] as List).cast<Map<String, dynamic>>())
        PageLivre(
          image: prendre(p['i'] as int),
          son: p['a'] == 0 ? null : prendre(p['a'] as int),
          texte: p['t'] as String? ?? '',
          chant: [
            for (final s in ((p['k'] as List?) ?? const []).cast<List<dynamic>>())
              (debut: (s[0] as num).round(), duree: (s[1] as num).round(), x: (s[2] as num) / 1000, y: (s[3] as num) / 1000, l: (s[4] as num) / 1000, h: (s[5] as num) / 1000),
          ],
        ),
    ];
    if (i != o.length || pages.isEmpty) throw const FormatException('Livre incomplet');
    final a = j['aide'] as Map<String, dynamic>?;
    return LivreOuvert._(pages, a?['prof'] as String?, a?['nom'] as String?, [
      for (final m in ((a?['mots'] as List?) ?? const []).cast<List<dynamic>>()) (mot: m[0] as String, son: m[1] as String, sens: m[2] as String, clip: m.length > 3 ? m[3] as String? : null),
    ]);
  }
}

/// Un mot avec son image et sa voix, pour les jeux de lecture.
typedef MotImage = ({String mot, String clip, String image});

/// Un poème à apprendre : ses strophes, ses voix (`<clip>-0` le titre, `-1`, `-2`… les strophes, `-a` l'astuce).
class Poeme {
  Poeme.fromJson(Map<String, dynamic> j)
      : livre = j['i'] as String,
        clip = j['c'] as String,
        astuce = j['a'] as String,
        auteur = j['par'] as String?,
        strophes = [for (final s in j['v'] as List) (s as List).cast<String>()];
  final String livre, clip, astuce;
  final String? auteur;
  final List<List<String>> strophes;
  List<String> get vers => [for (final s in strophes) ...s];
}

/// La bibliothèque de Riko.
class Bibliotheque {
  Bibliotheque(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>;
    site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des livres doit être en https');
    familles = (j['familles'] as Map<String, dynamic>).cast<String, String>();
    rayons = [for (final r in (j['rayons'] as List).cast<Map<String, dynamic>>()) Rayon.fromJson(r)];
    livres = [for (final l in (j['livres'] as List).cast<Map<String, dynamic>>()) LivreRiko.fromJson(l)];
    poemes = [for (final x in ((j['poemes'] as List?) ?? const []).cast<Map<String, dynamic>>()) Poeme.fromJson(x)];
    mots = [for (final x in ((j['mots'] as List?) ?? const []).cast<List<dynamic>>()) (mot: x[0] as String, clip: x[1] as String, image: 'assets/cantine/a/${x[2]}.webp')];
    for (final l in livres) {
      (_parRayon[l.rayon] ??= []).add(l);
      _parId[l.id] = l;
    }
  }
  late final Uri site;

  /// « histoires » → « Histoires ».
  late final Map<String, String> familles;
  late final List<Rayon> rayons;
  late final List<LivreRiko> livres;

  /// Les poèmes à savoir par cœur, et les mots qui ont une image et une voix.
  late final List<Poeme> poemes;
  late final List<MotImage> mots;
  final _parRayon = <String, List<LivreRiko>>{};
  final _parId = <String, LivreRiko>{};

  static Future<Bibliotheque>? _chargee;
  static Bibliotheque? ouverte;
  static Future<Bibliotheque> charger() => _chargee ??= () async {
        final b = Bibliotheque(await rootBundle.loadString('assets/data/bibliotheque.json'));
        return ouverte = b;
      }();

  /// Pour les essais.
  static set prete(Bibliotheque b) => _chargee = SynchronousFuture(ouverte = b);

  LivreRiko? parId(String id) => _parId[id];
  Rayon rayon(LivreRiko l) => rayons.firstWhere((r) => r.id == l.rayon);
  List<LivreRiko> duRayon(String id, {String? age}) => [for (final l in _parRayon[id] ?? const <LivreRiko>[]) if (age == null || l.age == age) l];
  List<Rayon> deLaFamille(String? f) => [for (final r in rayons) if (f == null || r.famille == f) r];

  /// Sans majuscule ni accent : « Éléphant » se trouve avec « elephant ».
  static String simple(String t) {
    final o = StringBuffer();
    for (final c in t.toLowerCase().split('')) {
      o.write(_accents[c] ?? c);
    }
    return '$o';
  }

  static final _accents = {
    for (final (c, v) in const [('a', 'àâäáã'), ('e', 'éèêë'), ('i', 'îïí'), ('o', 'ôöóõ'), ('u', 'ùûüú'), ('c', 'ç'), ('n', 'ñ')])
      for (final x in v.split('')) x: c,
    'œ': 'oe',
    'æ': 'ae',
    '’': '\'',
  };
  late final _index = {for (final l in livres) l: simple('${l.titre} ${l.persos.join(' ')} ${rayon(l).nom} ${rayon(l).sorte} ${l.resume}')};

  /// Les livres où tous les mots cherchés se trouvent ; ceux dont le titre commence ainsi d'abord.
  List<LivreRiko> chercher(String q) {
    final mots = simple(q).split(RegExp(r'\s+')).where((m) => m.isNotEmpty).toList();
    if (mots.isEmpty) return const [];
    int rang(LivreRiko l) => simple(l.titre).startsWith(mots.first) ? 0 : (simple(l.titre).contains(mots.first) ? 1 : 2);
    final v = [for (final l in livres) if (mots.every(_index[l]!.contains)) l];
    final r = [for (var k = 0; k < 3; k++) ...v.where((l) => rang(l) == k)];
    return r;
  }

  /// Une petite étagère qui change chaque jour, à l'âge demandé : un livre de rayons différents.
  List<LivreRiko> duJour(DateTime jour, {String? age, int combien = 12}) {
    final n = DateTime.utc(jour.year, jour.month, jour.day).millisecondsSinceEpoch ~/ Duration.millisecondsPerDay;
    return [
      for (var k = 0; k < combien && k < rayons.length; k++)
        if (duRayon(rayons[(n + k * 7) % rayons.length].id, age: age) case final v when v.isNotEmpty) v[(n ~/ 3 + k) % v.length],
    ];
  }

  /// Le fichier d'un livre, rangé avec les vidéos du téléphone.
  VideoSite fichier(LivreRiko l) => VideoSite(nom: 'livre-riko-${l.id}', adresse: site.resolve('${l.id}.livre'), taille: l.octets, sha256: l.sha256);

  /// Les livres déjà dans ce téléphone : ils se lisent sans Internet.
  final ValueNotifier<Set<String>> dansLeTelephone = ValueNotifier(const {});
  Future<void> regarderLeTelephone() async {
    try {
      final v = await VideothequeSite.instance.inventaire();
      dansLeTelephone.value = {for (final l in livres) if (v.presente(fichier(l))) l.id};
    } catch (_) {
      // pas de dossier sur cet appareil : on ne montre rien
    }
  }

  /// Va chercher un livre et le garde. La première fois, il faut Internet.
  Future<Uint8List> telecharger(LivreRiko l, {void Function(double)? avance, bool Function()? annule}) async {
    if (Version.horsLigne) throw const FormatException('Livre absent de cette version');
    final o = await (await VideothequeSite.instance.obtenir(fichier(l), avance: avance, annule: annule)).readAsBytes();
    dansLeTelephone.value = {...dansLeTelephone.value, l.id};
    return o;
  }

  Future<LivreOuvert> ouvrir(LivreRiko l, {void Function(double)? avance, bool Function()? annule}) async => LivreOuvert.lire(await telecharger(l, avance: avance, annule: annule));

  Future<void> retirer(LivreRiko l) async {
    await VideothequeSite.instance.effacer([fichier(l)]);
    dansLeTelephone.value = {...dansLeTelephone.value}..remove(l.id);
  }
}

/// Ce que l'enfant a lu, aimé, ou gardé pour plus tard, et la page où il s'est arrêté.
extension LecteurDeRiko on Progres {
  static const _lus = 'livres_lus_v1', _aimes = 'livres_aimes_v1', _plusTard = 'livres_a_lire_v1', _pages = 'livres_pages_v1';
  static const cles = [_lus, _aimes, _plusTard, _pages];

  /// Dans l'ordre où ils ont été lus.
  List<String> get livresLus => prefs.getStringList(cle(_lus)) ?? const [];
  List<String> get livresAimes => prefs.getStringList(cle(_aimes)) ?? const [];
  List<String> get livresPlusTard => prefs.getStringList(cle(_plusTard)) ?? const [];

  /// Vrai la première fois. Un livre lu quitte la pile « À lire ».
  Future<bool> marquerLivreLu(String id) async {
    final neuf = !livresLus.contains(id);
    if (neuf) await prefs.setStringList(cle(_lus), [...livresLus, id]);
    await prefs.setStringList(cle(_plusTard), [...livresPlusTard]..remove(id));
    await garderPage(id, 0);
    return neuf;
  }

  Future<void> _basculer(String k, List<String> v, String id) async {
    await prefs.setStringList(cle(k), v.contains(id) ? ([...v]..remove(id)) : [...v, id]);
    rafraichir();
  }

  Future<void> aimerLivre(String id) => _basculer(_aimes, livresAimes, id);
  Future<void> garderPourPlusTard(String id) => _basculer(_plusTard, livresPlusTard, id);

  /// « fables-03:5 » : le livre s'est arrêté à sa sixième page.
  Map<String, int> get livresEnCours => {for (final e in prefs.getStringList(cle(_pages)) ?? const <String>[]) e.split(':').first: int.tryParse(e.split(':').last) ?? 0};
  Future<void> garderPage(String id, int page) async {
    final m = {...livresEnCours}..remove(id);
    await prefs.setStringList(cle(_pages), [for (final e in m.entries.toList().reversed.take(29).toList().reversed) '${e.key}:${e.value}', if (page > 0) '$id:$page']);
    rafraichir();
  }

  /// Les paliers du lecteur : trois médailles, puis une carte tous les cinquante livres (lib/data/cartes_lecteur.dart).
  static final paliersLecteur = [5, 10, 25, for (var n = 50; n <= 1750; n += 50) n];
  int get prochainPalierLecteur => paliersLecteur.firstWhere((p) => p > livresLus.length, orElse: () => paliersLecteur.last);
}
