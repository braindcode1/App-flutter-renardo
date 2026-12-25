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

  static Map<int, VideoSite> depuisJson(String texte) => _lire(texte, 'lecon', int.parse);

  /// Les vidéos « Mon devoir », par numéro de leçon.
  static Map<int, VideoSite> devoirs(String texte) => _lire(texte, 'mon-devoir', int.parse);

  /// Les tutoriels, par identifiant de jeu.
  static Map<String, VideoSite> tutos(String texte) => _lire(texte, 'tuto', (id) => id);

  static Map<K, VideoSite> _lire<K>(String texte, String genre, K Function(String) cle) {
    final j = jsonDecode(texte) as Map<String, dynamic>;
    final site = Uri.parse(j['site'] as String);
    if (site.scheme != 'https') throw const FormatException('Le site des vidéos doit être en https');
    return {
      for (final MapEntry(:key, :value) in (j['videos'] as Map<String, dynamic>).entries)
        cle(key): VideoSite(nom: '$genre-$key', adresse: site.resolve(value['chemin'] as String), taille: value['taille'] as int, sha256: value['sha256'] as String, duree: value['duree'] as int?),
    };
  }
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

  Future<File> _fichier(VideoSite v) async =>
      File('${(await _dossier()).path}/videos-cours/${v.nom}-${v.sha256.isEmpty ? sha256.convert(utf8.encode('${v.adresse}')).toString().substring(0, 12) : v.sha256.substring(0, 12)}.mp4');

  /// Le fichier prêt à lire. [avance] reçoit la part déjà reçue, de 0 à 1 ; [annule] arrête le téléchargement.
  /// Lève une erreur sans connexion, ou si le fichier reçu n'est pas exactement celui attendu.
  Future<File> obtenir(VideoSite v, {void Function(double)? avance, bool Function()? annule}) async {
    final f = await _fichier(v);
    if (await f.exists() && (v.taille == 0 || await f.length() == v.taille)) return f;
    await f.parent.create(recursive: true);
    final partiel = File('${f.path}.${DateTime.now().microsecondsSinceEpoch}.partiel');
    final client = _client()
      ..connectionTimeout = attente
      ..userAgent = 'Renardeau';
    final sortie = partiel.openWrite();
    try {
      final reponse = await (await client.getUrl(v.adresse).timeout(attente)).close().timeout(attente);
      if (reponse.statusCode != HttpStatus.ok) throw HttpException('Réponse ${reponse.statusCode}', uri: v.adresse);
      final total = v.taille > 0 ? v.taille : reponse.contentLength;
      Digest? empreinte;
      final calcul = sha256.startChunkedConversion(ChunkedConversionSink.withCallback((d) => empreinte = d.single));
      var recu = 0;
      await for (final morceau in reponse.timeout(attente)) {
        if (annule?.call() ?? false) throw const HttpException('Téléchargement annulé');
        recu += morceau.length;
        if (recu > (v.taille > 0 ? v.taille : plafond)) throw const HttpException('Fichier trop grand');
        calcul.add(morceau);
        sortie.add(morceau);
        if (total > 0) avance?.call(min(1, recu / total));
      }
      calcul.close();
      if ((total > 0 && recu != total) || recu == 0 || (v.sha256.isNotEmpty && '$empreinte' != v.sha256)) throw const HttpException('Fichier différent de celui attendu');
      await sortie.close();
      return await partiel.rename(f.path);
    } catch (_) {
      await sortie.close().catchError((_) {});
      if (await partiel.exists()) await partiel.delete();
      rethrow;
    } finally {
      client.close(force: true);
    }
  }
}
