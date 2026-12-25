import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';

import '../app/version.dart';
import 'aventure.dart';
import 'progres.dart';
import 'videos_site.dart';

/// Un film de la série : le fichier, et où commencent ses trois séquences (les cinématiques de sa mission).
class Film {
  const Film(this.video, [this.sequences = const []]);
  final VideoSite video;

  /// En secondes : début de l'ouverture, du milieu, de la fin.
  final List<int> sequences;
}

class Saison {
  const Saison(this.n, this.titre, this.element, this.resume, this.image);
  final int n;
  final String titre, element, resume, image;
}

/// Un épisode de « L'école de Riko et les sept éléments ». Sans [film], il est encore en fabrication.
class Episode {
  const Episode({required this.id, required this.n, required this.titre, required this.resume, required this.lecon, required this.apprend, this.film, this.teaser, this.images = const {}});
  final String id, titre, resume, apprend;

  /// Son numéro dans toute la série, à partir de 1.
  final int n;
  final int lecon;
  final Film? film;

  /// Son affiche de cinéma ; [scene], la même image sans le titre, en grand (seulement pour les films prêts).
  String get affiche => 'affiche-$id';
  String get scene => 'grande-$id';
  String get afficheTeaser => 'teaser-$id';

  /// Les images d'un épisode ajouté sur le site (« affiche », « scene », « teaser ») ; les autres sont dans l'application.
  final Map<String, Uri> images;

  /// Les dix secondes d'annonce.
  final VideoSite? teaser;
}

/// Où en est un épisode pour cet enfant.
enum EtatEpisode { ouvert, prochain, ferme }

/// Le livre des histoires (assets/data/histoires.json, tool/serie/histoires.py ; le même fichier est sur le site). Le premier épisode est ouvert. Ensuite,
/// un épisode s'ouvre de deux façons : l'enfant réussit sa mission dans le jeu des six éléments, ou il attend son dimanche.
class Histoires {
  Histoires(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>, site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des films doit être en https');
    version = j['version'] as int;
    premierDimanche = DateTime.parse(j['premierDimanche'] as String);
    // un lien ne peut mener que vers le site, ou vers les fichiers publiés du projet
    Uri? lien(Object? x) {
      if (x is! String || x.isEmpty) return null;
      final u = site.resolve(x);
      return u.scheme == 'https' && (u.host == site.host || (u.host == 'github.com' && u.path.startsWith('/braindcode1/App-flutter-renardo/releases/download/'))) ? u : null;
    }

    VideoSite? film(Object? x, String nom) {
      if (x is! Map<String, dynamic>) return null;
      final u = lien(x['chemin']);
      return u == null ? null : VideoSite(nom: nom, adresse: u, taille: x['taille'] as int? ?? 0, sha256: x['sha256'] as String? ?? '', duree: x['duree'] as int?);
    }

    saisons = [for (final s in (j['saisons'] as List).cast<Map<String, dynamic>>()) Saison(s['n'] as int, s['titre'] as String, s['element'] as String, s['resume'] as String, s['image'] as String)];
    episodes = [
      for (final (i, e) in (j['episodes'] as List).cast<Map<String, dynamic>>().indexed)
        Episode(
          id: e['id'] as String,
          n: i + 1,
          titre: e['titre'] as String,
          resume: e['resume'] as String,
          lecon: e['lecon'] as int,
          apprend: e['apprend'] as String,
          film: switch (film(e['film'], 'serie-${e['id']}')) {
            null => null,
            final f => Film(f, [...?((e['film'] as Map)['sequences'] as List?)?.cast<int>()]),
          },
          teaser: film(e['teaser'], 'teaser-${e['id']}'),
          images: {
            for (final MapEntry(:key, :value) in ((e['images'] as Map<String, dynamic>?) ?? const {}).entries)
              if (lien(value) case final u?) key: u,
          },
        ),
    ];
    if (episodes.isEmpty || saisons.isEmpty) throw const FormatException('Catalogue vide');
  }

  /// Le livre montré : celui de l'application, puis celui du site dès qu'il est plus récent.
  static final ValueNotifier<Histoires?> livre = ValueNotifier(null);

  /// Remplaçable dans les tests.
  static HttpClient Function() client = HttpClient.new;
  static Future<Directory> Function() dossier = getApplicationSupportDirectory;

  /// Ouvre le livre rangé sur l'appareil, puis demande au site s'il y a du nouveau : un épisode ajouté sur le site arrive
  /// ainsi dans l'application sans la mettre à jour. Rien n'est envoyé ; sans Internet, le dernier livre reçu reste là.
  static Future<Histoires> charger() async {
    var h = livre.value;
    if (h == null) {
      h = Histoires(await rootBundle.loadString('assets/data/histoires.json'));
      if (!Version.horsLigne) {
        try {
          final garde = Histoires(await (await _garde).readAsString());
          if (garde.version >= h.version) h = garde;
        } catch (_) {
          // rien de gardé, ou un fichier abîmé : le livre de l'application
        }
      }
      livre.value ??= h;
    }
    if (!Version.horsLigne) unawaited(actualiser());
    return livre.value!;
  }

  static Future<File> get _garde async => File('${(await dossier()).path}/histoires-v1.json');
  static const catalogue = 'https://renardeau-aventure-apprend.lovable.app/serie/catalogue.json';
  static DateTime? _demande;

  /// Va lire le catalogue du site, au plus une fois tous les quarts d'heure.
  static Future<void> actualiser({bool force = false}) async {
    if (!force && _demande != null && DateTime.now().difference(_demande!) < const Duration(minutes: 15)) return;
    _demande = DateTime.now();
    final c = client()
      ..connectionTimeout = const Duration(seconds: 10)
      ..userAgent = 'Renardeau';
    try {
      final r = await (await c.getUrl(Uri.parse(catalogue))).close().timeout(const Duration(seconds: 10));
      if (r.statusCode != HttpStatus.ok) return;
      final o = <int>[];
      await for (final m in r.timeout(const Duration(seconds: 10))) {
        o.addAll(m);
        if (o.length > 2 << 20) return;
      }
      final texte = utf8.decode(o), h = Histoires(texte);
      if (h.version <= (livre.value?.version ?? 0)) return;
      final f = await _garde, neuf = File('${f.path}.neuf');
      await neuf.writeAsString(texte, flush: true);
      await neuf.rename(f.path);
      livre.value = h;
    } catch (_) {
      _demande = null; // pas de connexion, ou un catalogue illisible : on garde le livre qu'on a
    } finally {
      c.close(force: true);
    }
  }

  late final int version;
  late final DateTime premierDimanche;
  late final List<Saison> saisons;
  late final List<Episode> episodes;

  /// Le dimanche où l'épisode s'ouvre tout seul ; l'épisode 1 est ouvert tout de suite.
  DateTime dimanche(Episode e) => DateTime(premierDimanche.year, premierDimanche.month, premierDimanche.day + 7 * (e.n - 2));

  bool _peut(Episode e, Progres p) => e.n == 1 || p.missions.contains(e.id) || !Progres.maintenant().isBefore(dimanche(e));

  EtatEpisode etat(Episode e, Progres p) {
    if (e.film != null && _peut(e, p)) return EtatEpisode.ouvert;
    return prochain(p) == e ? EtatEpisode.prochain : EtatEpisode.ferme;
  }

  /// Le premier épisode qui n'est pas encore ouvert : on montre son annonce et sa mission.
  Episode? prochain(Progres p) => episodes.where((e) => e.film == null || !_peut(e, p)).firstOrNull;

  /// Le dernier épisode ouvert : la grande affiche.
  Episode vedette(Progres p) => episodes.lastWhere((e) => e.film != null && _peut(e, p), orElse: () => episodes.first);

  /// Combien de nuits avant son dimanche (0 : c'est aujourd'hui, ou passé).
  int dodos(Episode e) {
    final t = Progres.maintenant(), d = dimanche(e);
    return DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(t.year, t.month, t.day)).inDays.clamp(0, 9999);
  }

  static const _mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  String date(Episode e) => 'dimanche ${dimanche(e).day == 1 ? '1er' : dimanche(e).day} ${_mois[dimanche(e).month - 1]}';
}

extension HistoiresVues on Progres {
  static const _cle = 'histoires_vues_v1';

  /// Les missions du jeu des six éléments déjà réussies (« s01e02 »).
  Set<String> get missions => {...?(aventure.sac['missions'] as List?)?.cast<String>()};
  Set<String> get histoiresVues => {...?prefs.getStringList(cle(_cle))};
  Future<void> marquerHistoire(String id) async {
    await prefs.setStringList(cle(_cle), {...histoiresVues, id}.toList());
    rafraichir();
  }
}
