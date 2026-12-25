import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../app/version.dart';
import 'cantine.dart';
import 'histoires.dart';
import 'progres.dart';
import 'videos_site.dart';

/// Une émission de « Miamonde », la chaîne de la cantine : un végéfruité, une recette, sa liste de courses et une leçon.
class Emission {
  const Emission({required this.id, required this.n, required this.titre, required this.hote, required this.aliment, required this.recette, required this.plat, required this.liste, required this.cours, required this.probleme, required this.decouverte, this.film, this.affiche, this.scene});
  final String id, titre, hote, aliment, recette, plat, probleme, decouverte;

  /// Son numéro dans toute la série, à partir de 1.
  final int n;
  final List<String> liste;
  final int cours;

  /// Sans film, l'émission est encore en fabrication ; sa recette, elle, est déjà là.
  final VideoSite? film;
  final Uri? affiche, scene;
}

/// Le programme de la chaîne (assets/data/miamonde.json ; le site en garde un plus récent). Comme pour les histoires de Riko,
/// une émission ajoutée sur le site arrive dans l'application sans la mettre à jour.
class Chaine {
  Chaine(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>, site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des films doit être en https');
    version = j['version'] as int;
    premierDimanche = DateTime.parse(j['premierDimanche'] as String);
    saisons = [for (final s in (j['saisons'] as List).cast<Map<String, dynamic>>()) (n: s['n'] as int, titre: s['titre'] as String, sujet: s['sujet'] as String)];
    emissions = [
      for (final e in (j['episodes'] as List).cast<Map<String, dynamic>>())
        Emission(
          id: e['id'] as String,
          n: _numero(e['id'] as String),
          titre: e['titre'] as String,
          hote: e['hote'] as String,
          aliment: e['aliment'] as String,
          recette: e['recette'] as String,
          plat: e['plat'] as String,
          liste: (e['liste'] as List).cast<String>(),
          cours: e['cours'] as int,
          probleme: e['probleme'] as String,
          decouverte: e['decouverte'] as String,
          film: switch (e['film']) {
            final Map<String, dynamic> f => switch (lienDuSite(site, f['chemin'])) {
                final u? => VideoSite(nom: 'serie-${e['id']}', adresse: u, taille: f['taille'] as int? ?? 0, sha256: f['sha256'] as String? ?? '', duree: f['duree'] as int?),
                _ => null,
              },
            _ => null,
          },
          affiche: lienDuSite(site, (e['images'] as Map?)?['affiche']),
          scene: lienDuSite(site, (e['images'] as Map?)?['scene']),
        ),
    ]..sort((a, b) => a.n.compareTo(b.n));
    if (emissions.isEmpty || emissions.map((e) => e.id).toSet().length != emissions.length) throw const FormatException('Programme vide, ou émission en double');
  }

  static final _id = RegExp(r'^m([0-9]{2})e([0-9]{2})$');
  static int _numero(String id) {
    final m = _id.firstMatch(id);
    if (m == null) throw FormatException('Identifiant d émission invalide', id);
    return (int.parse(m[1]!) - 1) * Histoires.episodesParSaison + int.parse(m[2]!);
  }

  late final int version;
  late final DateTime premierDimanche;
  late final List<({int n, String titre, String sujet})> saisons;
  late final List<Emission> emissions;

  /// Le dimanche où l'émission passe ; la première est là tout de suite.
  DateTime dimanche(Emission e) => DateTime(premierDimanche.year, premierDimanche.month, premierDimanche.day + 7 * (e.n - 2));

  /// Cuisiner la recette d'une émission ouvre la suivante, sans attendre dimanche.
  bool _cuisinee(int n, Progres p) => switch (emissions.where((e) => e.n == n).firstOrNull) { final e? => CartesRecettes.de(p).containsKey(e.recette), _ => false };

  bool ouverte(Emission e, Progres p) => e.film != null && (e.n == 1 || p.histoiresVues.contains(e.id) || !Progres.maintenant().isBefore(dimanche(e)) || _cuisinee(e.n - 1, p));

  /// L'émission à l'antenne : la dernière qui est ouverte.
  Emission antenne(Progres p) => emissions.lastWhere((e) => ouverte(e, p), orElse: () => emissions.first);
  Emission? suivante(Progres p) => emissions.where((e) => !ouverte(e, p)).firstOrNull;

  int dodos(Emission e) {
    final t = Progres.maintenant(), d = dimanche(e);
    return DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(t.year, t.month, t.day)).inDays.clamp(0, 9999);
  }

  static const catalogue = 'https://renardeau-aventure-apprend.lovable.app/miamonde/catalogue.json';
  static final ValueNotifier<Chaine?> programme = ValueNotifier(null);
  static DateTime? _demande;
  static Future<File> get _garde async => File('${(await Histoires.dossier()).path}/miamonde-v1.json');

  static Future<Chaine> charger({bool actualiser = true}) async {
    if (programme.value == null) {
      var c = Chaine(await rootBundle.loadString('assets/data/miamonde.json'));
      if (!Version.horsLigne) {
        try {
          final g = Chaine(await (await _garde).readAsString());
          if (g.version >= c.version) c = g;
        } catch (_) {
          // rien de gardé, ou un fichier abîmé : le programme de l'application
        }
      }
      programme.value ??= c;
    }
    if (!Version.horsLigne && actualiser) unawaited(Chaine.actualiser());
    return programme.value!;
  }

  /// Lit le programme du site, au plus une fois tous les quarts d'heure. Rien n'est envoyé.
  static Future<void> actualiser({bool force = false}) async {
    if (!force && _demande != null && DateTime.now().difference(_demande!) < const Duration(minutes: 15)) return;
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
        if (o.length > 2 << 20) return;
      }
      final texte = utf8.decode(o), neuf = Chaine(texte);
      if (neuf.version <= (programme.value?.version ?? 0)) return;
      final f = await _garde, tmp = File('${f.path}.neuf');
      await tmp.writeAsString(texte, flush: true);
      await tmp.rename(f.path);
      programme.value = neuf;
    } catch (_) {
      _demande = null; // pas de connexion : on garde le programme qu'on a
    } finally {
      c.close(force: true);
    }
  }
}
