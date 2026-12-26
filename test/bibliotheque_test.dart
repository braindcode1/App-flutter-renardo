import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/bibliotheque.dart';
import 'package:renardeau/data/cartes_lecteur.dart';
import 'package:renardeau/data/codes_secrets.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/familles.dart';
import 'package:renardeau/data/perfection.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/saisons.dart';
import 'package:renardeau/ecrans/bibliotheque.dart';
import 'package:renardeau/ecrans/fin_livre.dart';
import 'package:renardeau/ecrans/liseuse.dart';
import 'package:renardeau/ecrans/pouvoirs_lecteur.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_lecteur.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// La bibliothèque de Riko : le catalogue, la liseuse, « J'ai lu ce livre ! », les codes secrets et les cartes du grand lecteur.
void main() {
  late Contenu contenu;
  late Bibliotheque b;
  final index = (jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map).cast<String, String>();
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    SceneWeb.actif = false;
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    b = Bibliotheque(File('assets/data/bibliotheque.json').readAsStringSync());
  });
  setUp(() => Bibliotheque.prete = b);

  Future<Progres> enfant([Map<String, Object> v = const {}]) {
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'livres_geste_v1': true, ...v});
    return Progres.charger();
  }

  // un petit livre de trois pages, écrit comme tool/livres/fabrique.py
  Uint8List petitLivre() {
    final image = File(b.livres.first.couverture).readAsBytesSync();
    final j = utf8.encode(jsonEncode({
      'pages': [for (final t in ['Riko ouvre un livre.', 'Il lit une histoire.', 'Fin. Et toi ?']) {'i': image.length, 'a': 0, 't': t}]
    }));
    return Uint8List.fromList([...ascii.encode(LivreOuvert.signature), ...(ByteData(4)..setUint32(0, j.length, Endian.little)).buffer.asUint8List(), ...j, for (var k = 0; k < 3; k++) ...image]);
  }

  Future<void> montrer(WidgetTester t, Widget w) async {
    t.view.physicalSize = const Size(412, 915);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: w));
    await t.pump(const Duration(seconds: 1));
  }

  test('le catalogue : plus de 1 500 livres, une couverture chacun, et leur fichier vérifié', () {
    expect(b.livres.length, greaterThan(1500));
    expect({for (final l in b.livres) l.id}.length, b.livres.length);
    for (final l in b.livres) {
      expect(File(l.couverture).existsSync(), isTrue, reason: l.couverture);
      expect(l.sha256, matches(RegExp(r'^[0-9a-f]{64}$')), reason: l.id);
      expect(l.octets, greaterThan(1000), reason: l.id);
      expect(b.fichier(l).adresse.scheme, 'https');
      expect(b.rayon(l).id, l.rayon);
    }
    for (final r in b.rayons) {
      expect(b.duRayon(r.id), isNotEmpty, reason: r.id);
      expect(b.familles, contains(r.famille));
    }
    final couvertures = [for (final f in Directory('assets/bibliotheque').listSync().whereType<File>()) f.path];
    expect(couvertures.length, b.livres.length, reason: 'aucune couverture en trop');
  });

  test('la recherche oublie les accents et les majuscules', () {
    final v = b.chercher('ELEPHANT');
    expect(v, isNotEmpty);
    expect(v.map((l) => l.id), b.chercher('éléphant').map((l) => l.id));
    expect(b.chercher('qxqxqx'), isEmpty);
    expect(b.duJour(DateTime(2026, 12, 26)).map((l) => l.id), b.duJour(DateTime(2026, 12, 26, 22)).map((l) => l.id));
  });

  test('un livre abîmé ne s\'ouvre pas', () {
    final o = petitLivre();
    expect(LivreOuvert.lire(o).pages.map((p) => p.texte), ['Riko ouvre un livre.', 'Il lit une histoire.', 'Fin. Et toi ?']);
    expect(() => LivreOuvert.lire(Uint8List.sublistView(o, 0, o.length - 9)), throwsA(anything));
    expect(() => LivreOuvert.lire(Uint8List.fromList(List.filled(40, 7))), throwsFormatException);
  });

  testWidgets('lire jusqu\'à la fin, puis « J\'ai lu ce livre ! »', (t) async {
    final p = await enfant(), l = b.livres.first;
    await p.garderPourPlusTard(l.id);
    await montrer(t, EcranLiseuse(livre: l, biblio: b, contenu: contenu, progres: p, ouvert: LivreOuvert.lire(petitLivre())));
    expect(find.text('Page 1 sur 3'), findsOneWidget);
    for (var i = 0; i < 2; i++) {
      await t.tap(find.byKey(const Key('page-apres')));
      await t.pump(const Duration(seconds: 1));
    }
    expect(find.text('Page 3 sur 3'), findsOneWidget);
    expect(p.livresLus, isEmpty, reason: 'c\'est l\'enfant qui le dit');
    await t.tap(find.byKey(const Key('page-apres')));
    await t.pump(const Duration(seconds: 1));
    await t.pump(const Duration(seconds: 1));
    expect(find.byType(EcranFinLivre), findsOneWidget);
    await t.tap(find.byKey(const Key('livre-lu')));
    await t.pump(const Duration(seconds: 1));
    await t.pump(const Duration(seconds: 1));
    expect(find.byType(EcranBravoLivre), findsOneWidget);
    expect(p.livresLus, [l.id]);
    expect(p.livresPlusTard, isEmpty);
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 10));
  });

  test('favoris, à lire, et la page où l\'on s\'est arrêté', () async {
    final p = await enfant(), l = b.livres[3];
    await p.aimerLivre(l.id);
    await p.garderPourPlusTard(l.id);
    await p.garderPage(l.id, 4);
    expect([...p.livresAimes, ...p.livresPlusTard, p.livresEnCours[l.id]], [l.id, l.id, 4]);
    expect(await p.marquerLivreLu(l.id), isTrue);
    expect(await p.marquerLivreLu(l.id), isFalse, reason: 'relire ne compte pas deux fois');
    expect([p.livresLus.length, ...p.livresAimes, ...p.livresPlusTard], [1, l.id]);
    await p.aimerLivre(l.id);
    expect(p.livresAimes, isEmpty);
    await p.toutEffacer();
    expect(p.livresLus, isEmpty);
  });

  test('les codes secrets s\'ouvrent une fois, avec ou sans accent', () async {
    final p = await enfant(), c = CodesSecrets.lire(' Manège ')!;
    expect(c.mot, 'MANEGE');
    expect(await p.ouvrirCode(c), isTrue);
    expect(await p.ouvrirCode(c), isFalse);
    expect(CodesSecrets.lire('camion'), isNull);
  });

  test('trente-cinq cartes du grand lecteur, une tous les cinquante livres, sept niveaux', () {
    expect(CarteLecteur.values.length, 35);
    expect(CarteLecteur.values.last.livres, lessThanOrEqualTo(b.livres.length), reason: 'on peut toutes les gagner');
    for (final n in NiveauLecteur.values) {
      expect(n.cartes.map((c) => c.transformation), [false, false, false, false, true], reason: n.name);
    }
    expect({for (final c in CarteLecteur.values) c.nom}.length, 35);
    for (final c in CarteLecteur.values) {
      expect(c.points > 0 || c.protege || c.egalite || c.double || c.echange, isTrue, reason: c.nom);
      if (c.image case final i?) expect(File(i).existsSync(), isTrue, reason: i);
      // le pouvoir écrit est celui du duel, et la voix le dit
      expect(c.texte.contains('${c.points} points'), c.points > 0, reason: c.nom);
      expect((c.texte.contains('protège.') || c.texte.contains('protège,'), c.texte.contains('double'), c.texte.contains('égalités'), c.texte.contains('Tu échanges')), (c.protege, c.double, c.egalite, c.echange), reason: c.nom);
      expect(index[c.clip], '${c.nom}\u00a0! ${c.texte}', reason: c.nom);
      expect(File('assets/voix/${c.clip}.mp3').existsSync(), isTrue, reason: c.clip);
    }
    for (final e in ['lina', 'noe']) {
      for (final n in NiveauLecteur.values) {
        expect(File(n.flamme.image(e)).existsSync(), isTrue, reason: '$e ${n.name}');
      }
    }
  });

  testWidgets('au cinquantième livre, la carte s\'ouvre, puis elle part en duel', (t) async {
    final p = await enfant({'livres_lus_v1': [for (final l in b.livres.take(49)) l.id]});
    expect(p.carteLecteurAOuvrir, isNull);
    expect(p.cartesLecteur, isEmpty);
    await p.marquerLivreLu(b.livres[49].id);
    expect(p.carteLecteurAOuvrir, CarteLecteur.oeil);
    await montrer(t, EcranBravoLivre(livre: b.livres[49], neuf: true, contenu: contenu, progres: p));
    await t.tap(find.text('Ouvre ta carte\u00a0!'));
    for (var i = 0; i < 4; i++) {
      await t.pump(const Duration(seconds: 1));
    }
    expect(find.byType(FetePalier), findsOneWidget);
    expect(find.text('50 livres lus\u00a0!'), findsOneWidget);
    await t.tap(find.byKey(const Key('garder-carte')));
    for (var i = 0; i < 4; i++) {
      await t.pump(const Duration(seconds: 1));
    }
    expect(find.byType(EcranPouvoirsLecteur), findsOneWidget);
    expect(p.cartesLecteur, [CarteLecteur.oeil]);
    expect(p.carteLecteurAOuvrir, isNull);
    await t.ensureVisible(find.byKey(const Key('lecteur-1')));
    await t.tap(find.byKey(const Key('lecteur-1')));
    await t.pump(const Duration(seconds: 1));
    await t.tap(find.byKey(const Key('emporter-carte')));
    await t.pump(const Duration(seconds: 1));
    expect(p.carteDeDuel, CarteLecteur.oeil);
    expect(find.text('Elle vient en duel !'), findsOneWidget);
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 10));
  });

  test('le super-pouvoir de lecture joue dans le duel, une seule fois', () async {
    final p = await enfant({'livres_lus_v1': [for (final l in b.livres.take(620)) l.id], 'cartes_lecteur_v1': 12});
    expect((p.cartesLecteur.length, p.niveauLecteur, p.formeLecteur), (12, NiveauLecteur.gardien, NiveauLecteur.explorateur));
    expect(p.pouvoirDe(FlammePerfect.ce1), CarteLecteur.aventure);
    expect(p.pouvoirDe(FlammePerfect.cm2), isNull);
    await p.emporterCarteLecteur(CarteLecteur.aventure);
    final d = Duel(Album(contenu, p)), c = d.main.first;
    expect(d.noelPret, isTrue);
    d.jouer(c, Force.savoir, avecNoel: true);
    expect(d.points.$1, c.contre(d.riko.first, Force.savoir) + 25);
    expect(d.noelPret, isFalse);
  });

  testWidgets('« Mes livres » mène aux super-pouvoirs', (t) async {
    final p = await enfant({'livres_lus_v1': [b.livres.first.id]});
    await montrer(t, EcranMesLivres(contenu: contenu, progres: p));
    expect(find.text('Une carte tous les 50 livres'), findsOneWidget);
    await t.tap(find.byKey(const Key('super-pouvoirs')));
    await t.pump(const Duration(seconds: 1));
    await t.pump(const Duration(seconds: 1));
    expect(find.text('Encore 49 livres pour la prochaine carte'), findsOneWidget);
    await t.pumpWidget(const SizedBox.shrink());
    await t.pump(const Duration(seconds: 10));
  });
}
