import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/services.dart' show rootBundle;

import '../app/version.dart';
import 'videos_site.dart';

/// Des images trop lourdes pour l'application : les pages des cahiers de vacances et du livre du code, les cartes secrètes en grand. Elles
/// arrivent d'Internet à la première ouverture, avec leur empreinte (assets/data/paquets.json, tool/paquets.py), puis
/// restent dans le téléphone avec les vidéos. Rien n'est envoyé.
abstract final class Paquets {
  static Map<String, dynamic>? _catalogue;
  static final _ouverts = <String, List<Uint8List>>{};

  /// Les images déjà en mémoire, pour dessiner tout de suite.
  static List<Uint8List>? prets(String nom) => _ouverts[nom];

  static Future<VideoSite?> _fiche(String nom) async {
    final j = _catalogue ??= jsonDecode(await rootBundle.loadString('assets/data/paquets.json')) as Map<String, dynamic>;
    final p = (j['paquets'] as Map<String, dynamic>)[nom] as Map<String, dynamic>?, site = Uri.parse(j['site'] as String);
    if (p == null || site.scheme != 'https') return null;
    return VideoSite(nom: nom, adresse: site.resolve('$nom.livre'), taille: p['taille'] as int, sha256: p['sha256'] as String);
  }

  /// Les images d'un paquet, dans l'ordre. Lance une erreur sans connexion la première fois.
  static Future<List<Uint8List>> ouvrir(String nom, {void Function(double)? avance, bool Function()? annule}) async {
    if (_ouverts[nom] case final deja?) return deja;
    final f = await _fiche(nom);
    if (f == null || Version.horsLigne) throw const FormatException('Paquet absent');
    final octets = await (await VideothequeSite.instance.obtenir(f, avance: avance, annule: annule)).readAsBytes();
    var i = 0;
    final images = [for (final n in ((_catalogue!['paquets'] as Map<String, dynamic>)[nom]['images'] as List).cast<int>()) Uint8List.sublistView(octets, i, i += n)];
    // Un seul livre à la fois en mémoire ; les cartes secrètes sont légères.
    bool livre(String x) => x.startsWith('cahier-') || x.startsWith('livre-');
    if (livre(nom)) _ouverts.removeWhere((k, _) => livre(k));
    return _ouverts[nom] = images;
  }

  /// Pour les essais.
  static void oublier() => _ouverts.clear();
}
