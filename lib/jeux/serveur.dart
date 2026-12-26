import 'dart:convert';
import 'dart:io';

import 'package:flutter/services.dart';

import '../data/eleves.dart';
import '../data/finition_eleves.dart';
import '../data/finition_profs.dart';
import '../data/profs_mobile.dart';
import '../data/personnages.dart';

/// Petit serveur local (127.0.0.1 uniquement) qui sert les jeux 3D et leurs
/// modèles depuis les fichiers embarqués dans l'application. Rien ne sort du
/// téléphone : les jeux n'ont besoin d'aucune connexion.
class ServeurJeux {
  ServeurJeux._(this._serveur, this.config);
  final HttpServer _serveur;

  /// Données passées au jeu (questions du livre pour les portes vrai/faux).
  final Map<String, Object?> config;

  static const _types = {'html': 'text/html; charset=utf-8', 'js': 'text/javascript; charset=utf-8', 'glb': 'model/gltf-binary', 'ttf': 'font/ttf', 'json': 'application/json; charset=utf-8', 'webp': 'image/webp', 'ogg': 'audio/ogg', 'mp3': 'audio/mpeg', 'css': 'text/css; charset=utf-8', 'woff2': 'font/woff2'};

  /// Chemin demandé par la page → fichier embarqué. `null` : refusé.
  static String? fichier(String chemin) {
    if (chemin.contains('..')) return null;
    if (chemin == '/' || chemin == '/index.html') return 'assets/jeux/index.html';
    if (chemin == '/scene') return 'assets/jeux/scene.html';
    if (RegExp(r'^/fetes/[a-z0-9-]+\.webp$').hasMatch(chemin)) return 'assets$chemin'; // les images des fêtes
    if (chemin == '/choeur') return 'assets/jeux/choeur.html'; // la chanson du passage de classe
    if (chemin == '/recre') return 'assets/jeux/recre.html'; // la cour de récré : l'avatar et les jeux
    // les jeux de cuisine de la cantine
    if (RegExp(r'^/cantine/jeux/(play\.html|sdk\.(js|css)|fonts/[A-Za-z0-9-]+\.woff2|games/[a-z-]+/(img/)?[a-z0-9-]+\.(js|webp|mp3))$').hasMatch(chemin)) return 'assets$chemin';
    if (chemin == '/carte') return 'assets/jeux/carte.html';
    // le grand monde : page, image de la carte et de l'attente
    if (chemin == '/aventure') return 'assets/jeux/aventure.html';
    if (RegExp(r'^/aventure/(mat/)?[a-z-]+\.webp$').hasMatch(chemin)) return 'assets/jeux$chemin';
    // ses musiques (tool/musique-aventure/composer.py)
    if (chemin == '/missions.json') return 'assets/data/missions.json';
    if (RegExp(r'^/musique/[a-z]+\.ogg$').hasMatch(chemin)) return 'assets/musique/aventure${chemin.substring(8)}';
    // la voix de Renardeau qui raconte les contes
    if (chemin == '/voix/bouches.json') return 'assets/voix/bouches.json'; // les lèvres des joueurs de la récré
    if (RegExp(r'^/voix/(contes/)?[a-z0-9-]+\.mp3$').hasMatch(chemin)) return 'assets$chemin';
    if (const ['/jeu.bundle.js', '/scene-renardeau.bundle.js', '/scene-carte.bundle.js', '/scene-circuit.bundle.js', '/scene-aventure.bundle.js', '/scene-recre.bundle.js', '/scene-choeur.bundle.js'].contains(chemin)) return 'assets/jeux$chemin';
    // circuit des jeux : page, modèles assets/3d/circuit/, affiches des jeux, Renardeau 2D officiel des affiches de repli
    // la présentation de la première ouverture (jeux-src/demo.js)
    if (chemin == '/gsap.min.js') return 'assets/jeux/gsap.min.js';
    if (RegExp(r'^/(profs|carnets|bibliotheque|cantine/[ar])/[a-z0-9-]+\.webp$').hasMatch(chemin)) return 'assets$chemin';
    if (chemin == '/circuit') return 'assets/jeux/circuit.html';
    if (RegExp(r'^/affiches/affiche-[a-z0-9-]+\.webp$').hasMatch(chemin)) return 'assets/jeux$chemin';
    if (RegExp(r'^/renardeau/renardeau-[a-z-]+\.webp$').hasMatch(chemin)) return 'assets$chemin';
    if (chemin == '/polices/Baloo2-ExtraBold.ttf') return 'assets/fonts/Baloo2-800.ttf';
    if (RegExp(r'^/3d/tenue/pull-[0-9]\.webp$').hasMatch(chemin)) return 'assets/3d/eleves/${chemin.substring(10, 16)}.bin'; // le pull d'un élève
    if (chemin == '/3d/bouche.json') return 'assets/3d/bouche.json'; // la bouche mobile de Renardeau
    if (RegExp(r'^/3d/(objets/|animaux/|objets-anim/|carte/|circuit/|aventure/)?[a-z0-9-]+\.glb$').hasMatch(chemin)) return 'assets$chemin';
    if (RegExp(r'^/images/[a-z0-9-]+\.webp$').hasMatch(chemin)) return 'assets/jeux$chemin';
    // jeux de musique : notes, boucles et chansons, avec les paroles minutées
    if (RegExp(r'^/musique/(sons\.json|histoires/textes\.json|(instruments|qui-joue|boucles|karaoke|effets|histoires)/[a-z0-9-]+\.(mp3|ogg))$').hasMatch(chemin)) return 'assets$chemin';
    // les cartes à collectionner, personnages des chansons, des comptines et des histoires
    if (chemin == '/cartes/cartes.json') return 'assets/data/cartes.json';
    if (RegExp(r'^/cartes/(carte|vege)-[0-9]+\.webp$').hasMatch(chemin)) return 'assets$chemin';
    if (RegExp(r'^/cartes/(ultra/(eleve|magie)-[a-z0-9-]+|devoirs/[a-z0-9-]+)\.webp$').hasMatch(chemin)) return 'assets$chemin';
    // fond de la scène de Renardeau : l'illustration de la leçon
    final fond = RegExp(r'^/fond/((histoire|anglais|francais|maths|ia|espagnol|biologie|chimie|emc|art|musique|techno|geographie|terre|sport|logique|apprendre|securite|argent|cuisine|contes|cultures|langues|evar)/[a-z0-9-]+\.webp)$').firstMatch(chemin);
    if (fond != null) return 'assets/images/${fond.group(1)}';
    return null;
  }

  static Future<ServeurJeux> demarrer(Map<String, Object?> config) async {
    final s = ServeurJeux._(await HttpServer.bind(InternetAddress.loopbackIPv4, 0), config);
    s._serveur.listen(s._repondre);
    return s;
  }

  Uri adresse(String jeu) => Uri.parse('http://127.0.0.1:${_serveur.port}/?jeu=$jeu');

  static Future<ServeurJeux>? _partage;
  static Future<Uint8List>? _profsCommun;

  /// Serveur commun à toutes les scènes de Renardeau, démarré une fois et gardé ouvert.
  static Future<ServeurJeux> partage() => _partage ??= demarrer(const {}).catchError((Object e) {
        _partage = null;
        throw e;
      });

  /// Adresse de la scène de Renardeau (`cadre` : plein | boite ; `entree` : il arrive en marchant).
  /// Pour un élève, dit à la scène ce qu'il porte : elle reçoit tous les accessoires, et montre les bons.
  static String lunettes(String? perso) => switch (Equipe.de(perso ?? Equipe.guide.value)) {
        final Eleve e => '&lunettes=${Equipe.tenue(e).lunettes ? 1 : 0}&porte=${[for (final a in Equipe.tenue(e).accessoires.entries) '${a.key}_${a.value.id}'].join(',')}',
        _ => '',
      };

  /// [perso] : le personnage à montrer ; par défaut le guide choisi par l'enfant.
  Uri adresseScene({String cadre = 'boite', bool entree = false, String? perso}) => Uri.parse('http://127.0.0.1:${_serveur.port}/scene?cadre=$cadre${entree ? '&entree' : ''}${lunettes(perso)}${perso == null ? '' : '&perso=$perso'}');

  /// Adresse de la carte « Mon école » (jeux-src/scene-carte.js).
  Uri adresseCarte() => Uri.parse('http://127.0.0.1:${_serveur.port}/carte');

  /// Noms des modèles de la carte présents dans l'application (`assets/3d/carte/<nom>.glb`) : la carte ne demande
  /// que ceux-là et dessine les autres en code.
  static Future<List<String>> modelesCarte([AssetBundle? bundle]) async {
    final manifeste = await AssetManifest.loadFromAssetBundle(bundle ?? rootBundle);
    final re = RegExp(r'^assets/3d/carte/([a-z0-9-]+)\.glb$');
    return [for (final a in manifeste.listAssets()) ?re.firstMatch(a)?.group(1)]..sort();
  }

  /// Adresse de l'aventure (jeux-src/scene-aventure.js).
  Uri adresseAventure() => Uri.parse('http://127.0.0.1:${_serveur.port}/aventure');

  /// Adresse de la cour de récré (jeux-src/scene-recre.js). [tenues] : ce que portent les deux élèves, quand ce n'est pas la tenue gardée ici.
  Uri adresseRecre({required String jeu, String mode = 'solo', int cote = 0, required Eleve a, Eleve? b, String? tenueA, String? tenueB, String? voixA, String? voixB}) => Uri(
        scheme: 'http',
        host: '127.0.0.1',
        port: _serveur.port,
        path: '/recre',
        queryParameters: {'jeu': jeu, 'mode': mode, 'cote': '$cote', 'a': a.id, 'na': a.nom, if (b != null) ...{'b': b.id, 'nb': b.nom}, 'ta': ?tenueA, 'tb': ?tenueB, 'va': ?voixA, 'vb': ?voixB},
      );

  /// Adresse de la chanson du passage de classe (jeux-src/scene-choeur.js) : une danse par classe, une lumière par métal.
  Uri adresseChoeur({required List<String> copains, required int danse, required int metal, required String couleur, bool noel = false, String? fete}) => Uri.parse('http://127.0.0.1:${_serveur.port}/choeur?copains=${copains.join(',')}&danse=$danse&metal=$metal&couleur=$couleur${noel ? '&noel' : ''}${fete == null ? '' : '&fete=$fete'}');

  /// Adresse d'un jeu de cuisine de la cantine.
  Uri adresseMiniJeu(String id) => Uri.parse('http://127.0.0.1:${_serveur.port}/cantine/jeux/play.html?g=$id');

  /// Adresse du circuit des jeux.
  Uri adresseCircuit() => Uri.parse('http://127.0.0.1:${_serveur.port}/circuit');

  /// Noms (sans extension) des fichiers embarqués d'un dossier, ex. `assets/3d/circuit/` → {kart-renardeau, …}.
  static Future<Set<String>> fichiers(String dossier, String extension, [AssetBundle? bundle]) async {
    final manifeste = await AssetManifest.loadFromAssetBundle(bundle ?? rootBundle);
    return {
      for (final a in manifeste.listAssets())
        if (a.startsWith(dossier) && a.endsWith(extension) && !a.substring(dossier.length).contains('/')) a.substring(dossier.length, a.length - extension.length),
    };
  }

  /// Adresse locale d'une illustration de leçon (assets/images/…) pour le fond de la scène, ou null.
  static String? adresseFond(String? image) {
    final chemin = image == null ? null : '/fond/${image.replaceFirst('assets/images/', '')}';
    return chemin != null && fichier(chemin) == image ? chemin : null;
  }

  Future<void> _repondre(HttpRequest q) async {
    final r = q.response;
    try {
      if (q.uri.path == '/config.json' || q.uri.path == '/3d/carte/liste.json') {
        r.headers.set('content-type', _types['json']!);
        r.add(utf8.encode(jsonEncode(q.uri.path == '/config.json' ? config : await modelesCarte())));
      } else if (q.uri.path == '/3d/renardeau.glb') {
        // le personnage : celui demandé, sinon le guide choisi ; son fichier, puis les gestes communs à tous
        r.headers.set('content-type', _types['glb']!);
        r.headers.set('cache-control', 'no-store');
        Future<Uint8List> lire(String f) async => Uint8List.sublistView(await rootBundle.load('assets/3d/$f.bin'));
        final p = Equipe.de(q.uri.queryParameters['perso'] ?? Equipe.guide.value);
        if (p is Eleve) {
          final code = q.uri.queryParameters['tenue']; // un copain venu d'un autre téléphone garde ses vêtements
          final tenue = code == null ? Equipe.tenue(p) : Tenue.lire(code, p);
          final h = habiller(await lire('eleves/${p.id}'), p, tenue, accessoires: await lire('eleves/accessoires'), accessoiresPlus: await lire('eleves/accessoires-plus'), regards: await lire('eleves/regards'), tout: q.uri.queryParameters.containsKey('tout'), croissance: Equipe.classeAvatar.value);
          r.add(h.debut);
          final pull=await lire('eleves/pull-${tenue.pull}');
          r.add(pull);
          r.add(poidsCommuns(h.debut,pull,await lire('eleves/commun')));
          r.add(h.fin);
        } else {
          final commun = await (_profsCommun ??= lire('profs-mobile/commun')
              .then(ouvrirProfsMobile).catchError((Object e) {
                _profsCommun = null;
                throw e;
              }));
          final original = reconstituerProfesseur(
            await lire('profs-mobile/${p.id}'), commun);
          r.add(p.id == 'riko' ? original : marquerProfesseur(original, id: p.id));
          r.add(await lire('profs/gestes'));
        }
      } else {
        final f = fichier(q.uri.path);
        if (f == null) {
          r.statusCode = HttpStatus.notFound;
        } else {
          final octets = await rootBundle.load(f);
          r.headers.set('content-type', _types[(f.endsWith('.bin') ? q.uri.path : f).split('.').last] ?? 'application/octet-stream');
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
