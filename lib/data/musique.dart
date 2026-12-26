import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../app/version.dart';
import 'histoires.dart';
import 'progres.dart';
import 'videos_site.dart';

/// Un clip musical de Riko : son film, son affiche et ses paroles.
class ClipRiko {
  const ClipRiko({required this.id, required this.titre, required this.rayon, required this.artiste, required this.resume, required this.duree, required this.paroles, this.film, this.affiche});
  final String id, titre, artiste, resume;

  /// « ecole » (la série), « cantine » (Miamonde) ou « fetes » (les fêtes et les saisons).
  final String rayon;
  final int duree;
  final List<String> paroles;

  /// Sans film, le clip est encore en répétition.
  final VideoSite? film;

  /// L'affiche déposée sur le site ; sinon celle de l'application, `clip-<id>.webp`.
  final Uri? affiche;
  String get minutes => '${duree ~/ 60}:${'${duree % 60}'.padLeft(2, '0')}';
  String get image => 'assets/images/musique/clip-$id.webp';
}

/// Les clips de Riko (assets/data/musique.json ; le site en garde une liste plus récente). Un clip ajouté sur le site arrive
/// dans l'application sans la mettre à jour, comme les histoires de Riko.
class Juke {
  Juke(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>, site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des clips doit être en https');
    version = j['version'] as int;
    clips = [
      for (final c in (j['clips'] as List).cast<Map<String, dynamic>>())
        ClipRiko(
          id: RegExp(r'^[a-z0-9-]{1,60}$').hasMatch(c['id'] as String) ? c['id'] as String : throw FormatException('Identifiant de clip invalide', c['id']),
          titre: c['titre'] as String,
          rayon: c['rayon'] as String,
          artiste: c['artiste'] as String,
          resume: c['resume'] as String,
          duree: c['duree'] as int,
          paroles: (c['paroles'] as List? ?? const []).cast<String>(),
          film: switch (c['film']) {
            final Map<String, dynamic> f => switch (lienDuSite(site, f['chemin'])) {
                final u? => VideoSite(nom: 'clip-${c['id']}', adresse: u, taille: f['taille'] as int? ?? 0, sha256: f['sha256'] as String? ?? '', duree: c['duree'] as int?),
                _ => null,
              },
            _ => null,
          },
          affiche: lienDuSite(site, c['affiche']),
        ),
    ];
    if (clips.isEmpty || clips.map((c) => c.id).toSet().length != clips.length) throw const FormatException('Aucun clip, ou clip en double');
  }
  late final int version;
  late final List<ClipRiko> clips;

  /// Les clips qu'on peut regarder, et ceux qui arrivent.
  Iterable<ClipRiko> get prets => clips.where((c) => c.film != null);
  Iterable<ClipRiko> get enRepetition => clips.where((c) => c.film == null);

  static String _cle(Progres p) => p.cle('clips_aimes_v1');
  static Set<String> aimes(Progres p) => {...?p.prefs.getStringList(_cle(p))};

  /// Le cœur d'un clip : gardé dans l'appareil, pour cet enfant.
  static Future<void> aimer(Progres p, ClipRiko c) {
    final a = aimes(p);
    if (!a.remove(c.id)) a.add(c.id);
    return p.prefs.setStringList(_cle(p), a.toList());
  }

  static const catalogue = 'https://renardeau-aventure-apprend.lovable.app/musique/catalogue.json';
  static final ValueNotifier<Juke?> liste = ValueNotifier(null);
  static DateTime? _demande;
  static Future<File> get _garde async => File('${(await Histoires.dossier()).path}/musique-v1.json');

  static Future<Juke> charger({bool actualiser = true}) async {
    if (liste.value == null) {
      var c = Juke(await rootBundle.loadString('assets/data/musique.json'));
      if (!Version.horsLigne) {
        try {
          final g = Juke(await (await _garde).readAsString());
          if (g.version >= c.version) c = g;
        } catch (_) {
          // rien de gardé, ou un fichier abîmé : la liste de l'application
        }
      }
      liste.value ??= c;
    }
    if (!Version.horsLigne && actualiser) unawaited(Juke.actualiser());
    return liste.value!;
  }

  /// Lit la liste du site, au plus une fois tous les quarts d'heure. Rien n'est envoyé.
  static Future<void> actualiser() async {
    if (_demande != null && DateTime.now().difference(_demande!) < const Duration(minutes: 15)) return;
    _demande = DateTime.now();
    const attente = Duration(seconds: 10);
    final c = Histoires.client()
      ..connectionTimeout = attente
      ..userAgent = 'Renardeau';
    try {
      final r = await (await c.getUrl(Uri.parse(catalogue))).close().timeout(attente);
      if (r.statusCode != HttpStatus.ok) return;
      final o = <int>[];
      await for (final m in r.timeout(attente)) {
        o.addAll(m);
        if (o.length > 1 << 20) return;
      }
      final texte = utf8.decode(o), neuf = Juke(texte);
      if (neuf.version <= (liste.value?.version ?? 0)) return;
      final f = await _garde, tmp = File('${f.path}.neuf');
      await tmp.writeAsString(texte, flush: true);
      await tmp.rename(f.path);
      liste.value = neuf;
    } catch (_) {
      _demande = null; // pas de connexion : on garde la liste qu'on a
    } finally {
      c.close(force: true);
    }
  }
}
