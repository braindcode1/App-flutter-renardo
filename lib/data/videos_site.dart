import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:path_provider/path_provider.dart';

/// Une vidéo rangée sur le site de Renardeau : un cours (assets/data/videos-cours.json), un devoir
/// (assets/data/videos-devoirs.json) ou le tutoriel d'un jeu
/// (assets/data/tutos-jeux.json).
class VideoSite {
  const VideoSite({required this.nom, required this.adresse, required this.taille, required this.sha256, this.duree});

  /// Zéro et vide pour un film ajouté au catalogue du site avec seulement son lien (`lib/data/histoires.dart`) : la
  /// longueur annoncée par le site sert alors de contrôle.
  /// Nom du fichier, sans extension : « lecon-12 », « tuto-tri ».
  final String nom;
  final int taille;

  /// En secondes, si elle est connue.
  final int? duree;
  final Uri adresse;
  final String sha256;

  /// Son emplacement dans la version sans Internet (`tool/videos-hors-ligne.py`).
  String get embarquee => 'assets/videos-cours/$nom.mp4';

  /// Le site de L'école de Riko : il range aussi des vidéos de leçons (751 à 765).
  static const siteActuel = 'renardeau-aventure-apprend.lovable.app';

  static Map<int, VideoSite> depuisJson(String texte) => _lire(texte, 'lecon', int.parse);

  /// Les vidéos « Mon devoir », par numéro de leçon.
  static Map<int, VideoSite> devoirs(String texte) => _lire(texte, 'mon-devoir', int.parse);

  /// Les tutoriels, par identifiant de jeu.
  static Map<String, VideoSite> tutos(String texte) => _lire(texte, 'tuto', (id) => id);

  static Map<K, VideoSite> _lire<K>(String texte, String genre, K Function(String) cle) {
    final j = jsonDecode(texte) as Map<String, dynamic>;
    final site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des vidéos doit être en https');
    Uri adresse(String chemin) {
      final u = site.resolve(chemin);
      if (u.scheme != 'https' || (u.host != site.host && u.host != siteActuel && !(u.host == 'github.com' && u.path.startsWith('/braindcode1/App-flutter-renardo/releases/download/')))) {
        throw FormatException('Adresse de vidéo non autorisée', chemin);
      }
      return u;
    }
    return {
      for (final MapEntry(:key, :value) in (j['videos'] as Map<String, dynamic>).entries)
        cle(key): VideoSite(nom: '$genre-$key', adresse: adresse(value['chemin'] as String), taille: value['taille'] as int, sha256: value['sha256'] as String, duree: value['duree'] as int?),
    };
  }
}

/// État du cache local, à partir des fichiers réellement présents (un contrôle de l'empreinte
/// est également effectué avant lecture). Le reste du stockage de l'application n'est jamais touché.
class InventaireVideos {
  const InventaireVideos(this.fichiers, this.partiels);
  final Map<String, int> fichiers;
  final int partiels;
  int get total => fichiers.values.fold(partiels, (a, b) => a + b);
  int octets(VideoSite v) => fichiers[VideothequeSite.nomFichier(v)] ?? 0;
  bool presente(VideoSite v) => octets(v) > 0 && (v.taille == 0 || octets(v) == v.taille);
}

class BudgetVideosDepasse implements Exception {
  const BudgetVideosDepasse();
  @override
  String toString() => 'Budget de stockage atteint. Libérez de la place ou augmentez le budget.';
}

/// Va chercher une vidéo de cours sur le site au premier visionnage, puis la garde sur l'appareil : elle se revoit sans
/// connexion. C'est la seule connexion à Internet de la version avec Internet, et la version sans Internet ne s'en sert jamais ; rien n'est envoyé, aucun compte, aucun cookie gardé.
class VideothequeSite {
  VideothequeSite({Future<Directory> Function()? dossier, HttpClient Function()? client})
      : _dossier = dossier ?? getApplicationCacheDirectory,
        _client = client ?? HttpClient.new;
  static VideothequeSite instance = VideothequeSite();

  final Future<Directory> Function() _dossier;
  final HttpClient Function() _client;

  /// Une pause plus longue que cela sans rien recevoir : la connexion est jugée perdue.
  static const attente = Duration(seconds: 15);

  /// Un film sans taille connue ne dépasse jamais cela.
  static const plafond = 200 * 1024 * 1024;

  /// Une seule opération d'écriture ou de suppression à la fois, même si une autre page
  /// essaie de lire une vidéo pendant le téléchargement d'un pack.
  Future<void> _file = Future.value();
  Future<T> _enSerie<T>(Future<T> Function() action) {
    final t = _file.then((_) => action());
    _file = t.then<void>((_) {}, onError: (Object _, StackTrace _) {});
    return t;
  }

  static final _nomCache = RegExp(r'^[a-zA-Z0-9_-]+-[a-f0-9]{12}\.mp4$');
  static final _nomPartiel = RegExp(r'^[a-zA-Z0-9_-]+-[a-f0-9]{12}\.mp4\.[0-9]+\.partiel$');

  static String nomFichier(VideoSite v) {
    if (!RegExp(r'^[a-zA-Z0-9_-]+$').hasMatch(v.nom) || (v.sha256.isNotEmpty && !RegExp(r'^[a-f0-9]{64}$').hasMatch(v.sha256))) {
      throw const FormatException('Nom ou empreinte de vidéo invalide');
    }
    final cle = v.sha256.isEmpty ? sha256.convert(utf8.encode('${v.adresse}')).toString() : v.sha256;
    return '${v.nom}-${cle.substring(0, 12)}.mp4';
  }

  Future<Directory> get _cache async {
    final d = Directory('${(await _dossier()).path}/videos-cours');
    if (await FileSystemEntity.type(d.path, followLinks: false) == FileSystemEntityType.link) throw const FileSystemException('Cache invalide');
    return d;
  }

  Future<File> _fichier(VideoSite v) async => File('${(await _cache).path}/${nomFichier(v)}');
  static String _nom(FileSystemEntity f) => f.uri.pathSegments.last;

  Future<InventaireVideos> _inventaire() async {
    final d = await _cache, fichiers = <String, int>{};
    var partiels = 0;
    if (await d.exists()) {
      await for (final e in d.list(followLinks: false)) {
        if (e is! File) continue;
        final nom = _nom(e);
        if (_nomCache.hasMatch(nom)) fichiers[nom] = await e.length();
        if (_nomPartiel.hasMatch(nom)) partiels += await e.length();
      }
    }
    return InventaireVideos(Map.unmodifiable(fichiers), partiels);
  }

  /// Lecture locale seulement : utile pour afficher la place et l'état d'un pack.
  Future<InventaireVideos> inventaire() => _enSerie(_inventaire);

  /// Suppression explicitement choisie par l'adulte : uniquement des fichiers du cache vidéo
  /// connus et jamais les vidéos intégrées, les cours, les étoiles ou les autres données.
  Future<void> effacer(Iterable<VideoSite> videos) => _enSerie(() async {
    for (final v in videos) {
      final f = await _fichier(v);
      if (await FileSystemEntity.type(f.path, followLinks: false) == FileSystemEntityType.file) await f.delete();
    }
  });

  Future<void> effacerTout() => _enSerie(() async {
    final d = await _cache;
    if (!await d.exists()) return;
    await for (final e in d.list(followLinks: false)) {
      if (e is File && (_nomCache.hasMatch(_nom(e)) || _nomPartiel.hasMatch(_nom(e)))) await e.delete();
    }
  });

  Future<bool> _valide(File f, VideoSite v) async {
    if (await FileSystemEntity.type(f.path, followLinks: false) != FileSystemEntityType.file) return false;
    final n = await f.length();
    if (n == 0 || (v.taille > 0 && n != v.taille)) return false;
    if (v.sha256.isEmpty) return true;
    return '${await sha256.bind(f.openRead()).first}' == v.sha256;
  }

  /// Le fichier prêt à lire. [avance] reçoit la part reçue, [annule] arrête le téléchargement.
  /// [budget] est le plafond choisi pour un pack explicite ; aucun autre fichier n'est évincé.
  /// Une erreur, une annulation ou un budget atteint ne laisse pas de fichier partiel.
  Future<File> obtenir(VideoSite v, {void Function(double)? avance, bool Function()? annule, int? budget}) =>
      _enSerie(() => _obtenir(v, avance: avance, annule: annule, budget: budget));

  Future<File> _obtenir(VideoSite v, {void Function(double)? avance, bool Function()? annule, int? budget}) async {
    void verifierAnnulation() {
      if (annule?.call() ?? false) throw const HttpException('Téléchargement annulé');
    }
    verifierAnnulation();
    final f = await _fichier(v);
    if (await _valide(f, v)) {
      verifierAnnulation();
      avance?.call(1);
      return f;
    }
    if (await FileSystemEntity.type(f.path, followLinks: false) == FileSystemEntityType.file) await f.delete();
    final deja = budget == null ? 0 : (await _inventaire()).total;
    if (budget != null && (deja >= budget || (v.taille > 0 && deja + v.taille > budget))) throw const BudgetVideosDepasse();
    await f.parent.create(recursive: true);
    verifierAnnulation();
    final partiel = File('${f.path}.${DateTime.now().microsecondsSinceEpoch}.partiel');
    final client = _client()
      ..connectionTimeout = attente
      ..userAgent = 'Renardeau';
    final sortie = partiel.openWrite();
    // Une connexion bloquée doit pouvoir s'arrêter rapidement, même si aucun morceau
    // n'arrive. La fonction de vérification est aussi appelée avant la publication du fichier.
    final interruption = annule == null ? null : Timer.periodic(const Duration(milliseconds: 200), (t) {
      if (annule()) { t.cancel(); client.close(force: true); }
    });
    try {
      final reponse = await (await client.getUrl(v.adresse).timeout(attente)).close().timeout(attente);
      verifierAnnulation();
      if (reponse.statusCode != HttpStatus.ok) throw HttpException('Réponse ${reponse.statusCode}', uri: v.adresse);
      final total = v.taille > 0 ? v.taille : reponse.contentLength;
      if (budget != null && total > 0 && deja + total > budget) throw const BudgetVideosDepasse();
      Digest? empreinte;
      final calcul = sha256.startChunkedConversion(ChunkedConversionSink.withCallback((d) => empreinte = d.single));
      var recu = 0;
      await for (final morceau in reponse.timeout(attente)) {
        verifierAnnulation();
        recu += morceau.length;
        if (recu > (v.taille > 0 ? v.taille : plafond)) throw const HttpException('Fichier trop grand');
        if (budget != null && deja + recu > budget) throw const BudgetVideosDepasse();
        calcul.add(morceau);
        sortie.add(morceau);
        if (total > 0) avance?.call(min(1, recu / total));
      }
      calcul.close();
      verifierAnnulation();
      if ((total > 0 && recu != total) || recu == 0 || (v.sha256.isNotEmpty && '$empreinte' != v.sha256)) throw const HttpException('Fichier différent de celui attendu');
      await sortie.close();
      verifierAnnulation();
      return await partiel.rename(f.path);
    } catch (_) {
      await sortie.close().catchError((_) {});
      if (await partiel.exists()) await partiel.delete();
      rethrow;
    } finally {
      interruption?.cancel();
      client.close(force: true);
    }
  }
}
