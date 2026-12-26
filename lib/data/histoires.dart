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

/// La partie d'un film à montrer.
typedef Bornes = ({Duration debut, Duration fin});

/// Un film de la série : le fichier, et où commence et finit son histoire.
class Film {
  const Film(this.video, [this.sequences = const []]);
  final VideoSite video;

  /// En secondes : le début et la fin de l'histoire, quand ce film n'est pas monté comme les autres.
  final List<int> sequences;

  /// La chanson d'ouverture dure 46 s dans tous les films ; « À dimanche », le générique et l'annonce suivante, 32 s (tool/serie/monter.py).
  static const ouverture = Duration(seconds: 46), generique = Duration(seconds: 32);

  /// L'histoire seule, pour les missions du jeu : sans la chanson d'ouverture ni le générique. Un film trop court reste entier.
  Bornes histoire(Duration duree) {
    final debut = sequences.length == 2 ? Duration(seconds: sequences.first) : ouverture, fin = sequences.length == 2 ? Duration(seconds: sequences.last) : duree - generique;
    return debut < fin && fin <= duree ? (debut: debut, fin: fin) : (debut: Duration.zero, fin: duree - const Duration(milliseconds: 150));
  }
}

/// Un lien du catalogue ne peut mener que vers le site, ou vers les fichiers publiés du projet.
Uri? lienDuSite(Uri site, Object? x) {
  if (x is! String || x.isEmpty) return null;
  final u = site.resolve(x);
  return u.scheme == 'https' && (u.host == site.host || (u.host == 'github.com' && u.path.startsWith('/braindcode1/App-flutter-renardo/releases/download/'))) ? u : null;
}

class Saison {
  const Saison(this.n, this.titre, this.element, this.resume, this.image);
  final int n;
  final String titre, element, resume, image;
}

/// Un épisode de « L'école de Riko et les sept éléments ». Sans [film], il est encore en fabrication.
class Episode {
  const Episode({required this.id, required this.n, required this.titre, required this.resume, required this.lecon, required this.apprend, this.film, this.teaser, this.images = const {}, this.cataloguePrecedent = false});
  final String id, titre, resume, apprend;

  /// Son numéro dans toute la série, à partir de 1.
  final int n;
  int get numeroSaison => (n - 1) ~/ Histoires.episodesParSaison + 1;
  int get numeroEpisode => (n - 1) % Histoires.episodesParSaison + 1;

  /// Une fiche connue auparavant mais absente du dernier catalogue reçu.
  final bool cataloguePrecedent;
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

/// Distingue une fiche non reçue d'un épisode connu dont le film est encore en fabrication.
enum EtatPublicationEpisode { absentCatalogue, enPreparation, publie, cataloguePrecedent }

/// Le livre des histoires (assets/data/histoires.json, tool/serie/histoires.py ; le même fichier est sur le site). Le premier épisode est ouvert. Ensuite,
/// un épisode s'ouvre de deux façons : l'enfant réussit sa mission dans le jeu des six éléments, ou il attend son dimanche.
class Histoires {
  Histoires(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>, site = Uri.parse(j['site'] as String);
    _json = j;
    if (site.scheme != 'https') throw const FormatException('Le site des films doit être en https');
    version = j['version'] as int;
    premierDimanche = DateTime.parse(j['premierDimanche'] as String);
    Uri? lien(Object? x) => lienDuSite(site, x);

    VideoSite? film(Object? x, String nom) {
      if (x is! Map<String, dynamic>) return null;
      final u = lien(x['chemin']);
      return u == null ? null : VideoSite(nom: nom, adresse: u, taille: x['taille'] as int? ?? 0, sha256: x['sha256'] as String? ?? '', duree: x['duree'] as int?);
    }

    saisons = [for (final s in (j['saisons'] as List).cast<Map<String, dynamic>>()) Saison(s['n'] as int, s['titre'] as String, s['element'] as String, s['resume'] as String, s['image'] as String)]..sort((a, b) => a.n.compareTo(b.n));
    final ids = <String>{};
    Episode fiche(Map<String, dynamic> e, int n) => Episode(
      id: e['id'] as String,
      n: n,
      cataloguePrecedent: e['cataloguePrecedent'] == true,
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
    );
    episodes = [for (final e in (j['episodes'] as List).cast<Map<String, dynamic>>()) fiche(e, numero(e['id'] as String))]..sort((a, b) => a.n.compareTo(b.n));
    speciaux = [for (final e in ((j['speciaux'] as List?) ?? const []).cast<Map<String, dynamic>>()) fiche(e, 0)];
    if (episodes.any((e) => !ids.add(e.id))) throw const FormatException('Épisode en double');
    if (episodes.isEmpty || saisons.isEmpty) throw const FormatException('Catalogue vide');
  }

  static const episodesParSaison = 30;
  static final _id = RegExp(r'^s([0-9]{2})e([0-9]{2})$');

  /// Le numéro appartient à l'ID, pas à l'ordre dans un catalogue (qui peut être incomplet).
  static int numero(String id) {
    final m = _id.firstMatch(id);
    if (m == null) throw FormatException('Identifiant d épisode invalide', id);
    final s = int.parse(m[1]!), e = int.parse(m[2]!);
    if (s < 1 || e < 1 || e > episodesParSaison) throw FormatException('Identifiant d épisode invalide', id);
    return (s - 1) * episodesParSaison + e;
  }

  static String identifiant(int saison, int episode) => 's${saison.toString().padLeft(2, '0')}e${episode.toString().padLeft(2, '0')}';

  late final Map<String, dynamic> _json;

  List<Episode> episodesDeSaison(int n) => [for (final e in episodes) if (e.numeroSaison == n) e];
  Episode? parId(String id) => episodes.where((e) => e.id == id).firstOrNull;
  EtatPublicationEpisode publication(String id) {
    final e = parId(id);
    if (e == null) return EtatPublicationEpisode.absentCatalogue;
    if (e.cataloguePrecedent) return EtatPublicationEpisode.cataloguePrecedent;
    return e.film == null ? EtatPublicationEpisode.enPreparation : EtatPublicationEpisode.publie;
  }

  /// Les trous restent visibles : un épisode ne change ni d'identifiant ni de dimanche lorsqu'ils sont comblés.
  int manquantsSaison(int saison) => episodesParSaison - episodesDeSaison(saison).where((e) => !e.cataloguePrecedent).length;
  int get manquants => saisons.fold(0, (n, s) => n + manquantsSaison(s.n));

  /// Une publication partielle n'efface pas un épisode déjà reçu. Une fiche présente dans le catalogue
  /// courant remplace volontairement son ancienne version (même si le film a été retiré).
  String fusionnerAvec(Histoires ancien) {
    final courants = (_json['episodes'] as List).cast<Map<String, dynamic>>();
    final ids = {for (final e in courants) e['id']};
    final ss = (_json['saisons'] as List).cast<Map<String, dynamic>>();
    final numeros = {for (final s in ss) s['n']};
    // Un ancien lien relatif doit encore pointer vers son site original.
    final siteAncien = Uri.parse(ancien._json['site'] as String);
    Map<String, dynamic> garder(Map<String, dynamic> e) {
      final copie = {...e, 'cataloguePrecedent': true};
      for (final k in ['film', 'teaser']) {
        if (e[k] case final Map<String, dynamic> v when v['chemin'] is String) copie[k] = {...v, 'chemin': siteAncien.resolve(v['chemin'] as String).toString()};
      }
      if (e['images'] case final Map<String, dynamic> images) {
        copie['images'] = {for (final MapEntry(:key, :value) in images.entries) if (value is String) key: siteAncien.resolve(value).toString()};
      }
      return copie;
    }
    return jsonEncode({
      ..._json,
      'speciaux': _json['speciaux'] ?? ancien._json['speciaux'] ?? const [],
      'saisons': [...ss, for (final s in (ancien._json['saisons'] as List).cast<Map<String, dynamic>>()) if (!numeros.contains(s['n'])) s],
      'episodes': [...courants, for (final e in (ancien._json['episodes'] as List).cast<Map<String, dynamic>>()) if (!ids.contains(e['id'])) garder(e)],
    });
  }

  /// Le livre montré : celui de l'application, puis celui du site dès qu'il est plus récent.
  static final ValueNotifier<Histoires?> livre = ValueNotifier(null);

  /// Remplaçable dans les tests.
  static HttpClient Function() client = HttpClient.new;
  static Future<Directory> Function() dossier = getApplicationSupportDirectory;

  /// Ouvre le livre rangé sur l'appareil, puis demande au site s'il y a du nouveau : un épisode ajouté sur le site arrive
  /// ainsi dans l'application sans la mettre à jour. Rien n'est envoyé ; sans Internet, le dernier livre reçu reste là.
  static Future<Histoires> charger({bool actualiser = true}) async {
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
    if (!Version.horsLigne && actualiser) unawaited(Histoires.actualiser());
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
      var texte = utf8.decode(o), h = Histoires(texte);
      final ancien = livre.value;
      if (h.version <= (ancien?.version ?? 0)) return;
      if (ancien != null) {
        texte = h.fusionnerAvec(ancien);
        h = Histoires(texte);
      }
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

  /// Les films hors saison (« ia01 : C'est quoi, une IA ? »), toujours ouverts. Leur `n` vaut 0. À part dans le catalogue : les
  /// anciennes versions de l'application ne connaissent que « episodes » et passent sans les voir.
  late final List<Episode> speciaux;

  /// Tous les films qu'on peut regarder, dans l'ordre.
  Iterable<Episode> get films => episodes.followedBy(speciaux).where((e) => e.film != null);

  /// Le dimanche où l'épisode s'ouvre tout seul ; l'épisode 1 est ouvert tout de suite.
  DateTime dimanche(Episode e) => DateTime(premierDimanche.year, premierDimanche.month, premierDimanche.day + 7 * (e.n - 2));

  // Un épisode réellement vu reste acquis, même si sa date historique était calculée
  // selon un ancien catalogue incomplet.
  bool _peut(Episode e, Progres p) => e.n == 1 || p.missions.contains(e.id) || p.histoiresVues.contains(e.id) || !Progres.maintenant().isBefore(dimanche(e));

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
