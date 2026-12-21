import 'dart:convert';
import 'dart:io';

import 'package:flutter/services.dart';

/// Petit serveur local (127.0.0.1 uniquement) qui sert les jeux 3D et leurs
/// modèles depuis les fichiers embarqués dans l'application. Rien ne sort du
/// téléphone : les jeux n'ont besoin d'aucune connexion.
class ServeurJeux {
  ServeurJeux._(this._serveur, this.config);
  final HttpServer _serveur;

  /// Données passées au jeu (questions du livre pour les portes vrai/faux).
  final Map<String, Object?> config;

  static const _types = {'html': 'text/html; charset=utf-8', 'js': 'text/javascript; charset=utf-8', 'glb': 'model/gltf-binary', 'ttf': 'font/ttf', 'json': 'application/json; charset=utf-8', 'webp': 'image/webp'};

  /// Chemin demandé par la page → fichier embarqué. `null` : refusé.
  static String? fichier(String chemin) {
    if (chemin.contains('..')) return null;
    if (chemin == '/' || chemin == '/index.html') return 'assets/jeux/index.html';
    if (chemin == '/jeu.bundle.js') return 'assets/jeux/jeu.bundle.js';
    if (chemin == '/polices/Baloo2-ExtraBold.ttf') return 'assets/fonts/Baloo2-800.ttf';
    if (RegExp(r'^/3d/(objets/|animaux/|objets-anim/)?[a-z0-9-]+\.glb$').hasMatch(chemin)) return 'assets$chemin';
    if (RegExp(r'^/images/[a-z0-9-]+\.webp$').hasMatch(chemin)) return 'assets/jeux$chemin';
    return null;
  }

  static Future<ServeurJeux> demarrer(Map<String, Object?> config) async {
    final s = ServeurJeux._(await HttpServer.bind(InternetAddress.loopbackIPv4, 0), config);
    s._serveur.listen(s._repondre);
    return s;
  }

  Uri adresse(String jeu) => Uri.parse('http://127.0.0.1:${_serveur.port}/?jeu=$jeu');

  Future<void> _repondre(HttpRequest q) async {
    final r = q.response;
    try {
      if (q.uri.path == '/config.json') {
        r.headers.set('content-type', _types['json']!);
        r.add(utf8.encode(jsonEncode(config)));
      } else {
        final f = fichier(q.uri.path);
        if (f == null) {
          r.statusCode = HttpStatus.notFound;
        } else {
          final octets = await rootBundle.load(f);
          r.headers.set('content-type', _types[f.split('.').last] ?? 'application/octet-stream');
          r.add(octets.buffer.asUint8List(octets.offsetInBytes, octets.lengthInBytes));
        }
      }
    } catch (_) {
      r.statusCode = HttpStatus.notFound;
    }
    await r.close();
  }

  Future<void> arreter() => _serveur.close(force: true);
}
