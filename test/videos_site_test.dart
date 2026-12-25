import 'dart:convert';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/videos_site.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/jeux/recre.dart';

void main() {
  late Directory dossier;
  late HttpServer serveur;
  late int demandes;
  late List<int> envoi;
  final octets = List.generate(300000, (i) => i % 251);

  setUp(() async {
    dossier = await Directory.systemTemp.createTemp('videos');
    demandes = 0;
    envoi = octets;
    serveur = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    serveur.listen((r) async {
      demandes++;
      r.response.add(envoi);
      await r.response.close();
    });
  });
  tearDown(() async {
    await serveur.close(force: true);
    await dossier.delete(recursive: true);
  });

  VideoSite video() => VideoSite(nom: 'lecon-7', adresse: Uri.parse('http://127.0.0.1:${serveur.port}/lecon-7.mp4'), taille: octets.length, sha256: '${sha256.convert(octets)}');
  VideothequeSite videotheque() => VideothequeSite(dossier: () async => dossier);
  List<String> fichiers() => [for (final f in dossier.listSync(recursive: true).whereType<File>()) f.path];

  test('téléchargée une seule fois, puis relue sans connexion', () async {
    final avances = <double>[];
    final f = await videotheque().obtenir(video(), avance: avances.add);
    expect(await f.readAsBytes(), octets);
    expect(avances.last, 1);
    final v = video();
    await serveur.close(force: true);
    expect((await videotheque().obtenir(v)).path, f.path);
    expect(demandes, 1);
    expect(fichiers(), [f.path]);
  });

  test('un fichier abîmé, trop long ou coupé est refusé et ne laisse rien', () async {
    for (final mauvais in [List.filled(octets.length, 1), [...octets, 1], octets.sublist(0, 1000)]) {
      envoi = mauvais;
      await expectLater(videotheque().obtenir(video()), throwsA(isA<HttpException>()));
      expect(fichiers(), isEmpty);
    }
  });

  test('page quittée ou connexion absente : une erreur, rien sur le disque', () async {
    await expectLater(videotheque().obtenir(video(), annule: () => true), throwsA(isA<HttpException>()));
    final v = video();
    await serveur.close(force: true);
    await expectLater(videotheque().obtenir(v), throwsA(isA<SocketException>()));
    expect(fichiers(), isEmpty);
  });

  test('les tutoriels de jeux : chacun a son jeu au catalogue, une adresse du site et une durée', () {
    final tutos = VideoSite.tutos(File('assets/data/tutos-jeux.json').readAsStringSync());
    final ids = {for (final j in jeux) j.id, for (final j in jeuxRecre) 'recre-${j.id}'};
    expect(tutos.keys, containsAll([for (final j in jeuxRecre) 'recre-${j.id}']));
    expect(tutos, isNotEmpty);
    for (final MapEntry(key: id, value: v) in tutos.entries) {
      expect(ids, contains(id));
      expect(v.nom, 'tuto-$id');
      expect(v.adresse.toString(), anyOf(startsWith('https://renardeau-learn-and-play.lovable.app/'), matches(r'^https://github\.com/braindcode1/App-flutter-renardo/releases/download/videos-riko(-2)?/')));
      expect(v.adresse.path, endsWith('/tuto-$id.mp4'));
      expect(v.sha256, matches(RegExp(r'^[0-9a-f]{64}$')), reason: id);
      expect(v.taille, greaterThan(100000), reason: id);
      expect(v.duree, inInclusiveRange(10, 90), reason: id);
    }
  });

  test('les vidéos « Mon devoir » : une leçon existante, une adresse sûre, et leur place dans le devoir', () {
    final devoirs = VideoSite.devoirs(File('assets/data/videos-devoirs.json').readAsStringSync());
    final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), devoirs: devoirs);
    expect(devoirs, isNotEmpty);
    expect({for (final a in contenu.activites) a.num}, containsAll(devoirs.keys));
    for (final MapEntry(key: n, value: v) in devoirs.entries) {
      expect(v.nom, 'mon-devoir-$n');
      expect('${v.adresse}', 'https://github.com/braindcode1/App-flutter-renardo/releases/download/videos-devoirs/mon-devoir-$n.mp4');
      expect(v.sha256, matches(RegExp(r'^[0-9a-f]{64}$')), reason: '$n');
      expect(v.taille, inInclusiveRange(1000000, 25000000), reason: '$n');
    }
  });

  test('les vidéos sont compressées avant d\'être mises en ligne (tool/COMPRESSION.md)', () {
    for (final (nom, limite) in [('videos-cours', 5000000), ('tutos-jeux', 2000000)]) {
      final videos = (jsonDecode(File('assets/data/$nom.json').readAsStringSync()) as Map<String, dynamic>)['videos'] as Map<String, dynamic>;
      final lourdes = [for (final MapEntry(:key, :value) in videos.entries) if (((value as Map)['taille'] as int) > limite) key];
      expect(lourdes, isEmpty, reason: '$nom : trop lourdes, lancer python3 tool/compresser-video.py avant la mise en ligne');
    }
  });
}
