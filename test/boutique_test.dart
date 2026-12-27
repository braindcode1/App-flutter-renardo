// Une classe comprise, puis chaque classe ou chaque enfant de plus se débloque. Captures : CAPTURES=<dossier> flutter test test/boutique_test.dart
import 'dart:async';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/boutique.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/scolarite.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/boutique.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

class FauxMagasin implements Magasin {
  FauxMagasin({this.deja = const {}, this.reponse = Etat.achete});
  Set<String>? deja;
  Etat reponse;
  final flux = StreamController<(String, Etat)>.broadcast();
  final demandes = <String>[];
  @override
  Stream<(String, Etat)> get nouvelles => flux.stream;
  @override
  Future<List<Article>> articles(Set<String> ids) async => [for (final id in ids) (id: id, prix: '14,90 €', source: null)];
  @override
  Future<Set<String>?> possedes() async => deja;
  @override
  Future<bool> acheter(Article a) async {
    demandes.add(a.id);
    scheduleMicrotask(() => flux.add((a.id, reponse)));
    return true;
  }
}

void main() {
  late Contenu contenu;
  final horloge = Progres.maintenant, cadre = GlobalKey();

  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    Anim.actives = Voix.disponible = SceneWeb.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
  });
  tearDown(() {
    Progres.maintenant = horloge;
    Boutique.instance = null;
  });

  Future<Progres> neuve([Map<String, Object> avant = const {}]) async {
    SharedPreferences.setMockInitialValues(avant);
    final p = await Progres.charger();
    await p.preparerAcces();
    return p;
  }

  Set<int> ages(Progres p) => {for (final a in contenu.activites) if (p.leconOuverte(a)) a.ageMin};

  Future<void> montrer(WidgetTester t, Widget w) async {
    t.view.physicalSize = const Size(1080, 2280);
    t.view.devicePixelRatio = 2.6;
    addTearDown(t.view.reset);
    await t.pumpWidget(RepaintBoundary(key: cadre, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w)));
    await t.pumpAndSettle();
  }

  Future<void> capture(WidgetTester t, String nom) async {
    final dossier = Platform.environment['CAPTURES'];
    if (dossier == null) return;
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e);
      }
    });
    await t.pumpAndSettle();
    await t.runAsync(() async {
      final i = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
      final o = await i.toByteData(format: ui.ImageByteFormat.png);
      await File('$dossier/$nom.png').writeAsBytes(o!.buffer.asUint8List());
    });
  }

  test('une application déjà utilisée garde toutes ses classes et ses quatre places', () async {
    final p = await neuve({'etoiles_v1': ['1:3'], 'accueil_vu_v1': true});
    expect(p.accesComplet, isTrue);
    expect(ages(p), {6, 7, 8, 9, 10, 11});
    expect(p.placesEnfants, 4);
    // le choix est gardé, même si la progression est effacée ensuite
    await p.toutEffacer();
    await p.preparerAcces();
    expect(p.accesComplet, isTrue);
  });

  test('une installation neuve : la première classe est comprise, corrigeable sept jours', () async {
    Progres.maintenant = () => DateTime(2027, 1, 10);
    final p = await neuve();
    expect(ages(p), isEmpty);
    await p.changerNiveauScolaire('', NiveauScolaire.ce1);
    expect(ages(p), {7});
    await p.changerNiveauScolaire('', NiveauScolaire.ce2);
    expect(ages(p), {8}, reason: 'une erreur se corrige');
    Progres.maintenant = () => DateTime(2027, 1, 18);
    await p.changerNiveauScolaire('', NiveauScolaire.cm1);
    expect(ages(p), {8}, reason: 'après sept jours, la classe comprise ne change plus');
    // la leçon conseillée reste dans une classe ouverte
    expect(p.prochaineLecon(contenu).ageMin, 8);
  });

  test('le CM2 et la sixième s\'ouvrent ensemble, achetés ou compris au départ ; la sixième seule n\'est pas en vente', () async {
    final p = await neuve();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    await p.garderAchats({'classe_cm2'});
    expect(ages(p), {6, 10, 11});
    await p.garderAchats({'classe_sixieme'});
    expect(ages(p), {6}, reason: 'la sixième n\'a pas de prix');
    final q = await neuve();
    await q.changerNiveauScolaire('', NiveauScolaire.cm2);
    expect(ages(q), {10, 11});
    final r = await neuve();
    await r.changerNiveauScolaire('', NiveauScolaire.sixieme);
    expect(ages(r), {10, 11});
  });

  test('les identifiants de Google Play sont fixés', () {
    expect(Produits.tous, {'classe_cp', 'classe_ce1', 'classe_ce2', 'classe_cm1', 'classe_cm2', 'enfant_2', 'enfant_3', 'enfant_4'});
  });

  test('un enfant de plus : une place achetée, et sa première classe comprise', () async {
    final p = await neuve();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    expect(await p.ajouterProfil('Lila'), isNull);
    expect(p.placeAAcheter, 'enfant_2');
    await p.garderAchats({'enfant_2'});
    final id = await p.ajouterProfil('Lila');
    expect(id, 'p2');
    await p.changerNiveauScolaire(id!, NiveauScolaire.cm1);
    expect(p.classesOuvertesPour(''), {NiveauScolaire.cp});
    expect(p.classesOuvertesPour(id), {NiveauScolaire.cm1});
    expect(p.placeAAcheter, 'enfant_3');
    // une classe achetée sert à toute la famille
    await p.garderAchats({'enfant_2', 'classe_ce2'});
    expect(p.classesOuvertesPour(id), {NiveauScolaire.cm1, NiveauScolaire.ce2});
  });

  test('les jeux suivent leur classe : fermés avec elle, ouverts par le paiement', () async {
    final p = await neuve();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    final jeu = jeux.firstWhere((j) => j.activite != null && leconsDuJeu(j, contenu).every((a) => a.ageMin == 10));
    await p.noter(jeu.activite!, 3);
    expect(p.ouvert(jeu, contenu), isFalse);
    expect(p.jeuDeSesClasses(jeu, contenu), isFalse);
    await p.garderAchats({'classe_cm2'});
    expect(p.ouvert(jeu, contenu), isTrue);
    await p.garderAchats({}); // remboursé : la classe et ses jeux se referment
    expect(p.ouvert(jeu, contenu), isFalse);
    for (final n in NiveauScolaire.values) {
      expect(jeuxDeLaClasse(n.age, contenu).length, greaterThan(15), reason: n.libelle);
    }
    // chaque jeu lié à une leçon a au moins une classe
    expect({for (final n in NiveauScolaire.values) ...jeuxDeLaClasse(n.age, contenu)}.length, jeux.where((j) => j.activite != null).length);
  });

  test('Google Play : restauration, hors ligne, remboursement', () async {
    final p = await neuve();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    final m = FauxMagasin(deja: {'classe_ce1', 'inconnu'});
    await Boutique.demarrer(p, magasin: m);
    expect(p.achats, {'classe_ce1'});
    m.deja = null; // pas de réponse : on garde ce qui est payé
    expect(await Boutique.instance!.restaurer(), isFalse);
    expect(p.achats, {'classe_ce1'});
    m.deja = {};
    expect(await Boutique.instance!.restaurer(), isTrue);
    expect(p.achats, isEmpty);
  });

  testWidgets('l\'enfant ne voit jamais de prix ; la leçon s\'ouvre après le déblocage', (t) async {
    final p = await neuve();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    final a = contenu.activites.firstWhere((a) => a.ageMin == 10);
    await montrer(t, EcranActivite(contenu: contenu, progres: p, activite: a));
    expect(find.byKey(const Key('classe-fermee')), findsOneWidget);
    expect(find.textContaining('€'), findsNothing);
    expect(find.textContaining('chet'), findsNothing);
    await capture(t, 'classe-fermee');
    await p.garderAchats({'classe_cm2'});
    await t.pump(const Duration(seconds: 1));
    expect(find.byKey(const Key('classe-fermee')), findsNothing);
  });

  testWidgets('acheter le CM2 : le paiement, la fête, la sixième offerte', (t) async {
    final p = await neuve(), m = FauxMagasin();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    await Boutique.demarrer(p, magasin: m);
    await montrer(t, EcranBoutique(contenu: contenu, progres: p));
    expect(find.text('14,90 €'), findsWidgets);
    expect(find.byKey(const Key('acheter-classe_sixieme')), findsNothing);
    expect(find.byKey(const Key('sixieme-avec-cm2')), findsOneWidget);
    await capture(t, 'boutique');
    // annulé : rien ne s'ouvre
    m.reponse = Etat.annule;
    await t.tap(find.byKey(const Key('acheter-classe_ce1')));
    await t.pumpAndSettle();
    expect(p.achats, isEmpty);
    expect(find.byKey(const Key('titre-deblocage')), findsNothing);
    m.reponse = Etat.achete;
    await t.ensureVisible(find.byKey(const Key('acheter-classe_cm2')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('acheter-classe_cm2')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('titre-deblocage')), findsOneWidget);
    expect(find.byKey(const Key('sixieme-offerte')), findsOneWidget);
    await capture(t, 'fete-cm2');
    await t.tap(find.byKey(const Key('fin-deblocage')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('acheter-classe_sixieme')), findsNothing);
    expect(m.demandes, ['classe_ce1', 'classe_cm2']);
  });

  testWidgets('ajouter un enfant depuis « Mes enfants » : la place, son surnom, sa classe, la fête', (t) async {
    final p = await neuve(), m = FauxMagasin();
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    await Boutique.demarrer(p, magasin: m);
    await montrer(t, EcranEnfants(contenu: contenu, progres: p));
    await t.ensureVisible(find.byKey(const Key('ajouter-enfant')));
    await t.tap(find.byKey(const Key('ajouter-enfant')));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.byKey(const Key('acheter-enfant_2')), 200, scrollable: find.byType(Scrollable).last);
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('acheter-enfant_2')));
    await t.pumpAndSettle();
    await t.enterText(find.byKey(const Key('surnom-enfant')), 'Lila');
    await t.tap(find.byKey(const Key('valider-surnom')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('choix-ce2')));
    await t.pumpAndSettle();
    expect(find.text('Bienvenue Lila !'), findsOneWidget);
    await capture(t, 'fete-enfant');
    expect(p.classesOuvertesPour('p2'), {NiveauScolaire.ce2});
  });
}
