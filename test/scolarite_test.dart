// La classe de chaque enfant, et le passage de juin. Captures : CAPTURES=<dossier> flutter test test/scolarite_test.dart
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/rappels.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/scolarite.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/ecrans/fete_classe.dart';
import 'package:renardeau/ecrans/onboarding.dart';
import 'package:renardeau/ecrans/scolarite.dart';
import 'package:renardeau/ecrans/store.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/main.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  final horloge = Progres.maintenant, cadre = GlobalKey();

  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    Anim.actives = Voix.disponible = SceneWeb.actif = Rappels.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    for (final (f, l) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final police = FontLoader(f);
      for (final p in l) {
        police.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f-$p.ttf').readAsBytesSync())));
      }
      await police.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });
  setUp(() => Progres.maintenant = () => DateTime(2026, 12, 21, 10));
  tearDown(() => Progres.maintenant = horloge);

  Future<Progres> avec([Map<String, Object> donnees = const {}]) async {
    SharedPreferences.setMockInitialValues(donnees);
    return Progres.charger();
  }

  void telephone(WidgetTester t, [Size taille = const Size(412, 915)]) {
    t.view
      ..physicalSize = taille
      ..devicePixelRatio = 1;
    addTearDown(t.view.reset);
  }

  Future<void> photo(WidgetTester t, String nom) async {
    final sortie = Platform.environment['CAPTURES'];
    if (sortie == null) return;
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {}).timeout(const Duration(seconds: 3), onTimeout: () {});
      }
    });
    await t.pumpAndSettle();
    await t.runAsync(() async {
      final i = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
      File('$sortie/$nom.png').writeAsBytesSync((await i.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
    });
  }

  Widget application(Progres p, {int onglet = 0}) => RepaintBoundary(key: cadre, child: RenardeauApp(contenu: contenu, progres: p, ongletInitial: onglet));
  Widget page(Widget w) => RepaintBoundary(key: cadre, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: w));

  Future<void> repondreAuCalcul(WidgetTester t) async {
    final question = t.widgetList<Text>(find.textContaining('Combien font')).first.data!;
    final n = [for (final m in RegExp(r'\d+').allMatches(question)) int.parse(m[0]!)];
    await t.enterText(find.byType(TextField).last, '${n[0] * n[1]}');
    await t.tap(find.byType(FilledButton).last);
    await t.pumpAndSettle();
  }

  group('l\'année d\'école', () {
    test('la classe suit l\'année ; le passage est proposé le 15 juin, une seule fois', () async {
      final p = await avec();
      await p.changerNiveauScolaire('', NiveauScolaire.cp);
      expect(p.scolaritePour(''), [(annee: 2026, niveau: NiveauScolaire.cp)]);
      Progres.maintenant = () => DateTime(2027, 6, 14, 23);
      expect(p.passagePour(''), isNull);
      Progres.maintenant = () => DateTime(2027, 6, 15);
      expect(p.passagePour(''), NiveauScolaire.ce1);
      await p.passerEn('', NiveauScolaire.ce1);
      expect(p.niveauScolaire, NiveauScolaire.ce1);
      expect(p.passagePour(''), isNull);
      Progres.maintenant = () => DateTime(2028, 5, 30);
      expect(p.passagePour(''), isNull);
      Progres.maintenant = () => DateTime(2028, 9, 3);
      expect(p.passagePour(''), NiveauScolaire.ce2, reason: 'encore proposé à la rentrée si l\'adulte n\'a rien décidé');
    });

    test('monter dès le mois de mai ne fait pas monter deux fois', () async {
      final p = await avec();
      await p.changerNiveauScolaire('', NiveauScolaire.ce1);
      Progres.maintenant = () => DateTime(2027, 5, 20);
      await p.passerEn('', NiveauScolaire.ce2);
      Progres.maintenant = () => DateTime(2027, 6, 20);
      expect(p.passagePour(''), isNull);
      expect([for (final a in p.scolaritePour('')) a.annee], [2026, 2027]);
    });

    test('sauter ou refaire une classe garde tout le chemin et toutes les étoiles', () async {
      final p = await avec({'etoiles_v1': ['1:3']});
      await p.changerNiveauScolaire('', NiveauScolaire.cp);
      Progres.maintenant = () => DateTime(2027, 6, 20);
      await p.passerEn('', NiveauScolaire.cp);
      expect(p.passagePour(''), isNull);
      Progres.maintenant = () => DateTime(2028, 6, 20);
      await p.passerEn('', NiveauScolaire.ce2);
      expect(p.scolaritePour(''), [(annee: 2026, niveau: NiveauScolaire.cp), (annee: 2027, niveau: NiveauScolaire.cp), (annee: 2028, niveau: NiveauScolaire.ce2)]);
      expect(p.etoiles(1), 3);
      expect(p.classesAvant, [NiveauScolaire.cp, NiveauScolaire.ce1]);
    });

    test('la classe choisie en juillet est celle de la rentrée ; après la sixième, rien à proposer', () async {
      final p = await avec();
      Progres.maintenant = () => DateTime(2027, 7, 10);
      await p.changerNiveauScolaire('', NiveauScolaire.ce1);
      expect(p.passagePour(''), isNull);
      await p.changerNiveauScolaire('', NiveauScolaire.sixieme);
      Progres.maintenant = () => DateTime(2029, 7, 10);
      expect(p.passagePour(''), isNull);
    });

    test('une classe choisie avant la mise à jour commence son année maintenant', () async {
      final p = await avec({'niveau_scolaire_v1': 'cm1'});
      expect(p.passagePour(''), isNull);
      await p.preparerScolarite();
      expect(p.scolaritePour(''), [(annee: 2026, niveau: NiveauScolaire.cm1)]);
      Progres.maintenant = () => DateTime(2027, 6, 16);
      await p.preparerScolarite();
      expect(p.passagePour(''), NiveauScolaire.cm2);
    });

    test('la prochaine leçon vient de sa classe, puis des leçons à consolider, puis des autres', () async {
      final p = await avec(), cp = NiveauScolaire.cp.lecons(contenu);
      await p.changerNiveauScolaire('', NiveauScolaire.cp);
      expect(p.prochaineLecon(contenu).ageMin, 6);
      for (final a in cp) {
        await p.noter(a.num, a == cp[3] ? 1 : 3);
      }
      expect(p.prochaineLecon(contenu).num, cp[3].num);
      await p.noter(cp[3].num, 3);
      expect(p.prochaineLecon(contenu).ageMin, isNot(6));
    });
  });

  test('les notifications : juin puis la rentrée, pour chaque enfant, et plus rien une fois la suite choisie', () async {
    final p = await avec({'surnom_v1': 'Léo'}), maintenant = DateTime(2026, 12, 21);
    await p.changerNiveauScolaire('', NiveauScolaire.cp);
    expect(Rappels.programmePassages(p, maintenant), isEmpty, reason: 'jamais sans l\'accord d\'un adulte');
    await p.changerRappelPassage(true);
    final zoe = (await p.ajouterProfil('Zoé'))!;
    await p.changerNiveauScolaire(zoe, NiveauScolaire.cm2);
    final tous = Rappels.programmePassages(p, maintenant);
    expect([for (final (_, quand, _) in tous) quand], [DateTime(2027, 6, 15, 18), DateTime(2027, 9, 1, 18), DateTime(2027, 6, 15, 18), DateTime(2027, 9, 1, 18)]);
    expect({for (final (id, _, _) in tous) id}, hasLength(4));
    expect(tous[0].$3.titre, contains('Léo a fini le CP'));
    expect(tous[2].$3.texte, contains('la sixième'));
    Progres.maintenant = () => DateTime(2027, 6, 20);
    await p.passerEn('', NiveauScolaire.ce1);
    final apres = Rappels.programmePassages(p, DateTime(2027, 6, 20));
    expect([for (final (id, quand, _) in apres) (id, quand.year)], [(1720, 2028), (1730, 2028), (1731, 2027)]);
  });

  for (final (nom, taille) in const [('', Size(412, 915)), ('-petit', Size(340, 640))]) testWidgets('première ouverture : la classe se choisit après le surnom $taille', (t) async {
    telephone(t, taille);
    final p = await avec();
    var fini = false;
    await t.pumpWidget(page(Parcours(pages: pagesAccueil.take(1).toList(), progres: p, demanderSurnom: true, demanderClasse: true, onFini: () => fini = true)));
    await t.tap(find.byKey(const Key('suivant')));
    await t.pumpAndSettle();
    await t.enterText(find.byKey(const Key('surnom')), 'Zoé');
    await t.tap(find.byKey(const Key('suivant')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('choix-cp')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('rappel-passage')));
    await t.pumpAndSettle();
    expect(p.rappelPassage, isFalse, reason: 'un adulte d\'abord');
    await repondreAuCalcul(t);
    expect(p.rappelPassage, isTrue);
    await photo(t, '1-bienvenue$nom');
    await t.tap(find.byKey(const Key('suivant')));
    await t.pumpAndSettle();
    expect(fini, isTrue);
    expect((p.surnom, p.niveauScolaire), ('Zoé', NiveauScolaire.cp));
  });

  /// Une famille : Léo est en CE2 et a déjà travaillé, Zoé est en CP.
  Future<Progres> famille() async {
    final cp = NiveauScolaire.cp.lecons(contenu);
    final p = await avec({'accueil_vu_v1': true, 'surnom_v1': 'Léo', 'etoiles_v1': [for (final (i, a) in NiveauScolaire.ce2.lecons(contenu).take(31).indexed) '${a.num}:${i % 3 + 1}']});
    await p.changerNiveauScolaire('', NiveauScolaire.ce2);
    final zoe = (await p.ajouterProfil('Zoé'))!;
    await p.changerNiveauScolaire(zoe, NiveauScolaire.cp);
    await p.choisirProfil(zoe);
    for (final (i, a) in cp.take(48).indexed) {
      await p.noter(a.num, 3 - i % 2);
    }
    await p.choisirProfil('');
    return p;
  }

  testWidgets('plusieurs enfants : « Qui joue ? », puis l\'accueil, la classe et les jeux de l\'enfant', (t) async {
    telephone(t);
    final p = await famille();
    await t.pumpWidget(application(p));
    await t.pumpAndSettle();
    expect(find.byType(EcranQuiJoue), findsOneWidget);
    await photo(t, '2-qui-joue');
    await t.tap(find.byKey(const Key('joueur-1')));
    await t.pumpAndSettle();
    expect(find.byType(EcranQuiJoue), findsNothing);
    expect(p.surnom, 'Zoé');
    expect(find.descendant(of: find.byKey(const Key('ma-classe')), matching: find.text('CP')), findsOneWidget);
    expect(find.textContaining('48 / 125'), findsOneWidget, reason: 'ses cours de CP, pas les 750 de l\'école');
    await photo(t, '3-accueil');
    await t.tap(find.byKey(const Key('ma-classe')));
    await t.pumpAndSettle();
    expect(find.text('Ma classe : CP'), findsOneWidget);
    await photo(t, '4-ma-classe');
    await t.tap(find.byKey(const Key('onglet-2')));
    await t.pumpAndSettle();
    await photo(t, '5-jeux');
    await t.tap(find.byKey(const Key('store-tous')));
    await t.pumpAndSettle();
    final deCp = const FiltresStore().avec(classe: () => NiveauScolaire.cp.classe).appliquer(contenu, p).length;
    expect(find.text('$deCp jeux'), findsOneWidget);
    await photo(t, '5b-tous-les-jeux');
    expect(t.takeException(), isNull);
  });

  for (final (nom, taille) in const [('petit', Size(340, 640)), ('tablette', Size(1100, 820))]) {
    testWidgets('« Ma classe » en entier, sur $nom : ses matières, les classes d\'avant et d\'après restent ouvertes', (t) async {
      telephone(t, taille);
      final p = await famille();
      await t.pumpWidget(application(p, onglet: 3));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('joueur-0')));
      await t.pumpAndSettle();
      final liste = find.byType(Scrollable).hitTestable().first;
      await t.scrollUntilVisible(find.byKey(const Key('ma-matiere-maths')), 200, scrollable: liste);
      await t.ensureVisible(find.byKey(const Key('ma-matiere-maths')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('ma-matiere-maths')));
      await t.pumpAndSettle();
      expect(find.textContaining(' · CE2'), findsWidgets);
      if (nom == 'petit') await photo(t, '4b-matiere');
      await t.pageBack();
      await t.pumpAndSettle();
      await t.scrollUntilVisible(find.text('Mes classes d\'avant'), 300, scrollable: liste);
      await t.scrollUntilVisible(find.byKey(const Key('classe-6e')), 300, scrollable: liste);
      expect(t.takeException(), isNull);
    });
  }

  testWidgets('en juin : la fête, l\'adulte choisit, et la nouvelle classe s\'ouvre', (t) async {
    telephone(t);
    final p = await famille();
    Progres.maintenant = () => DateTime(2027, 6, 18, 17);
    await t.pumpWidget(application(p));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('joueur-1')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('passage')), findsOneWidget);
    await photo(t, '6-juin-accueil');
    await t.tap(find.byKey(const Key('passage')));
    await t.pumpAndSettle();
    await photo(t, '7-fin-annee');
    await t.tap(find.byKey(const Key('choisir-suite')));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('suite-monter')), findsNothing, reason: 'un adulte d\'abord');
    await repondreAuCalcul(t);
    await photo(t, '8-choix-adulte');
    await t.tap(find.byKey(const Key('suite-monter')));
    await t.pumpAndSettle();
    // la grande fête s'ouvre toute seule ; ici sans animation, un bouton passe chaque acte (test/fete_classe_test.dart)
    expect(find.byType(FeteDeClasse), findsOneWidget);
    for (var i = 0; i < 14 && find.byKey(const Key('fete-finie')).evaluate().isEmpty; i++) {
      final suite = find.byKey(const Key('fete-suite'));
      suite.evaluate().isEmpty ? await t.tapAt(const Offset(200, 500)) : await t.tap(suite);
      await t.pump(const Duration(milliseconds: 300));
    }
    await t.tap(find.byKey(const Key('fete-finie')));
    await t.pumpAndSettle();
    expect(find.text('Ma classe : CE1'), findsOneWidget);
    expect(find.byKey(const Key('passage')), findsNothing);
    await photo(t, '10-classe-ce1');
    expect(p.etoiles(NiveauScolaire.cp.lecons(contenu).first.num), 3);
  });

  testWidgets('espace Parents : la classe de chaque enfant, sauter ou refaire', (t) async {
    telephone(t);
    final p = await famille();
    await t.pumpWidget(page(EcranEnfants(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    await photo(t, '11-mes-enfants');
    await t.tap(find.byKey(const Key('niveau-1')));
    await t.pumpAndSettle();
    await photo(t, '12-parents-classe');
    await t.tap(find.byKey(const Key('suite-sauter')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('confirmer-suite')));
    await t.pumpAndSettle();
    expect(p.profils[1].niveau, NiveauScolaire.ce2);
    expect(p.niveauScolaire, NiveauScolaire.ce2, reason: 'Léo ne bouge pas');
    await t.pageBack();
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('ajouter-enfant')));
    await t.tap(find.byKey(const Key('ajouter-enfant')));
    await t.pumpAndSettle();
    await t.enterText(find.byKey(const Key('surnom-enfant')), 'Tom');
    await t.tap(find.text('Enregistrer'));
    await t.pumpAndSettle();
    await photo(t, '13-nouvel-enfant');
    await t.tap(find.byKey(const Key('choix-cm1')));
    await t.pumpAndSettle();
    expect(p.profils.last.niveau, NiveauScolaire.cm1);
    expect(t.takeException(), isNull);
  });

  testWidgets('sans classe choisie, l\'école est comme avant ; la carte du bas la demande à un adulte', (t) async {
    telephone(t);
    final p = await avec({'accueil_vu_v1': true});
    await t.pumpWidget(application(p));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('ma-classe')), findsNothing);
    final carte = find.byKey(const Key('choisir-classe'));
    await t.scrollUntilVisible(carte, 400, scrollable: find.byType(Scrollable).first);
    await t.ensureVisible(carte);
    await t.pumpAndSettle();
    await t.tap(carte);
    await t.pumpAndSettle();
    await repondreAuCalcul(t);
    await t.tap(find.byKey(const Key('choix-cm2')));
    await t.pumpAndSettle();
    expect(p.niveauScolaire, NiveauScolaire.cm2);
  });
}
