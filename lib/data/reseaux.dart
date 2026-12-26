import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/painting.dart' show Color;
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show rootBundle;

import '../app/version.dart';
import 'histoires.dart';
import 'progres.dart';
import 'videos_site.dart';

/// Un des quatre réseaux, dans l'ordre de la communication. Les logos (assets/reseaux/) viennent de simple-icons.
enum Reseau {
  tiktok('TikTok', 'tiktok.com', [Color(0xFF111111)]),
  youtube('YouTube', 'youtube.com', [Color(0xFFE6002E)]),
  instagram('Instagram', 'instagram.com', [Color(0xFFF58529), Color(0xFFDD2A7B), Color(0xFF7A36C9)]),
  facebook('Facebook', 'facebook.com', [Color(0xFF1469DB)]);

  const Reseau(this.nom, this.domaine, this.couleurs);
  final String nom, domaine;
  final List<Color> couleurs;
  String get logo => 'assets/reseaux/$name.webp';
}

/// Une publication de L'école de Riko : une vidéo, un post et une story, les mêmes sur les quatre réseaux.
class Publication {
  const Publication({required this.id, required this.date, required this.liste, required this.titre, required this.accroche, required this.texte, this.video, this.post, this.story, this.couverture, this.large, this.liens = const {}});
  final String id, liste, titre, accroche, texte;
  final DateTime date;
  final VideoSite? video;
  final Uri? post, story, couverture, large;

  /// L'adresse exacte de la publication sur chaque réseau, quand le site la connaît ; sinon, on ouvre la page.
  final Map<Reseau, Uri> liens;

  static const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  static const jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  static String enToutesLettres(DateTime d) => '${jours[d.weekday - 1]} ${d.day == 1 ? '1er' : d.day} ${mois[d.month - 1]}';
}

/// « Riko chaque jour » : tout ce que L'école de Riko publie (assets/data/reseaux.json ; le site en garde un plus récent).
/// Le site n'envoie un jour qu'à partir de 7 h, heure de Paris : le sujet du jour s'ouvre donc sans mettre l'application à jour.
class Reseaux {
  Reseaux(String catalogue) {
    final j = jsonDecode(catalogue) as Map<String, dynamic>, site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site doit être en https');
    VideoSite? film(Object? x, String nom) => switch (lienDuSite(site, x)) { final u? => VideoSite(nom: nom, adresse: u, taille: 0, sha256: ''), _ => null };
    version = j['version'] as int;
    liens = {
      for (final r in (j['reseaux'] as List).cast<Map<String, dynamic>>())
        for (final reseau in Reseau.values)
          if (reseau.name == r['id'] && _duReseau(reseau, r['lien'])) reseau: (lien: Uri.parse(r['lien'] as String), bio: r['bio'] as String),
    };
    listes = [for (final l in (j['listes'] as List).cast<Map<String, dynamic>>()) (id: l['id'] as String, nom: l['nom'] as String, serie: l['serie'] as String)];
    presentation = {
      for (final MapEntry(:key, :value) in (j['presentation'] as Map<String, dynamic>).entries)
        if (film((value as Map)['chemin'], 'presentation-$key') case final v?) key: (video: v, affiche: lienDuSite(site, value['affiche'])),
    };
    prochain = switch (j['prochain']) {
      final Map<String, dynamic> p => (date: DateTime.parse(p['date'] as String), ouvre: DateTime.parse(p['ouvre'] as String), theme: p['theme'] as String),
      _ => null,
    };
    publications = [
      for (final p in (j['publications'] as List).cast<Map<String, dynamic>>())
        Publication(
          id: p['id'] as String,
          date: DateTime.parse(p['date'] as String),
          liste: p['liste'] as String,
          titre: p['titre'] as String,
          accroche: p['accroche'] as String,
          texte: p['texte'] as String,
          video: film(p['video'], 'riko-${p['id']}'),
          post: lienDuSite(site, p['post']),
          story: lienDuSite(site, p['story']),
          couverture: lienDuSite(site, p['couverture']),
          large: lienDuSite(site, p['large']),
          liens: {
            if (p['liens'] case final Map<String, dynamic> l)
              for (final x in Reseau.values)
                if (_duReseau(x, l[x.name])) x: Uri.parse(l[x.name] as String),
          },
        ),
    ];
  }

  /// Un lien ne sort de l'application que vers la vraie adresse du réseau.
  static bool _duReseau(Reseau r, Object? x) {
    final u = x is String ? Uri.tryParse(x) : null;
    return u != null && u.scheme == 'https' && (u.host == r.domaine || u.host == 'www.${r.domaine}');
  }

  late final int version;
  late final Map<Reseau, ({Uri lien, String bio})> liens;
  late final List<({String id, String nom, String serie})> listes;

  /// « telephone » et « brochure » : la même visite, debout ou couchée.
  late final Map<String, ({VideoSite video, Uri? affiche})> presentation;
  late final ({DateTime date, DateTime ouvre, String theme})? prochain;

  /// De la plus récente à la plus ancienne.
  late final List<Publication> publications;

  /// Le sujet du jour, puis le livre, le devoir et le bonus du même jour.
  List<Publication> get duJour => publications.where((p) => p.date == publications.first.date).toList()
    ..sort((a, b) => _rang(a).compareTo(_rang(b)));
  static int _rang(Publication p) => switch (p.liste) { 'livres' => 1, 'devoir' => 2, 'plus' => 3, _ => 0 };
  List<Publication> de(String? liste) => liste == null ? publications : publications.where((p) => p.liste == liste).toList();

  /// Le rendez-vous de chaque jour, du lundi au dimanche.
  static const semaine = ['astuce', 'cours', 'fait-main', 'conseil', 'quiz', 'jeu', 'parents'];

  /// Les prochains jours, encore fermés : les six qui suivent, jusqu'à la fin de l'année. Leur contenu n'est pas connu.
  List<({DateTime date, String liste})> get fermes => [
        if (prochain case final p?)
          for (var i = 0; i < 6; i++)
            if (DateTime(p.date.year, p.date.month, p.date.day + i) case final d when d.year == p.date.year) (date: d, liste: semaine[d.weekday - 1]),
      ];
  String nomDe(String liste) => listes.where((l) => l.id == liste).firstOrNull?.serie ?? '';

  /// L'heure du prochain sujet est passée : le site a du nouveau.
  bool get aDuNouveau => prochain != null && !Progres.maintenant().isBefore(prochain!.ouvre);

  /// Le jour qui devrait être ouvert : aujourd'hui dès l'heure d'ouverture, la veille avant. Sans connexion, la page peut avoir du retard.
  bool get aJour => publications.isNotEmpty && !aDuNouveau;

  static const catalogue = 'https://renardeau-aventure-apprend.lovable.app/reseaux/catalogue.json';
  static final ValueNotifier<Reseaux?> fil = ValueNotifier(null);
  static DateTime? _demande;
  static Future<File> get _garde async => File('${(await Histoires.dossier()).path}/reseaux-v1.json');

  static Future<Reseaux> charger({bool actualiser = true}) async {
    if (fil.value == null) {
      var r = Reseaux(await rootBundle.loadString('assets/data/reseaux.json'));
      if (!Version.horsLigne) {
        try {
          final g = Reseaux(await (await _garde).readAsString());
          if (g.version >= r.version) r = g;
        } catch (_) {
          // rien de gardé, ou un fichier abîmé : la page de l'application
        }
      }
      fil.value ??= r;
    }
    if (!Version.horsLigne && actualiser) unawaited(Reseaux.actualiser());
    return fil.value!;
  }

  /// Lit la page du site : au plus tous les quarts d'heure, ou chaque minute quand un sujet vient de s'ouvrir. Rien n'est envoyé.
  static Future<void> actualiser() async {
    final attendre = Duration(minutes: fil.value?.aDuNouveau ?? true ? 1 : 15);
    if (_demande != null && DateTime.now().difference(_demande!) < attendre) return;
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
        if (o.length > 4 << 20) return;
      }
      final texte = utf8.decode(o), neuf = Reseaux(texte);
      if (neuf.version < (fil.value?.version ?? 0)) return;
      final f = await _garde, tmp = File('${f.path}.neuf');
      await tmp.writeAsString(texte, flush: true);
      await tmp.rename(f.path);
      fil.value = neuf;
    } catch (_) {
      // pas de connexion : on garde la page qu'on a
    } finally {
      c.close(force: true);
    }
  }
}
