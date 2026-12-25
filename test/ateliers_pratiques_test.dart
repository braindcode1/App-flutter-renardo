import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/ateliers_pratiques.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/atelier_pratique.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  final sortie = Platform.environment['RIKO_ATELIER_CAPTURE'];
  setUpAll(() async {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    for (final (famille, fichiers) in const [('Baloo2', [600, 700, 800]), ('Nunito', [400, 600, 700, 800])]) {
      final font = FontLoader(famille);
      for (final n in fichiers) { font.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$famille-$n.ttf').readAsBytesSync()))); }
      await font.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) await (FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())))).load();
  });

  Future<Progres> progress() async {
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'etoiles_v1': ['127:2']});
    return Progres.charger();
  }
  Activite lecon(int n) => contenu.activites.singleWhere((a) => a.num == n);
  EcranExercicePratique ecran(int n, Progres p) => EcranExercicePratique(defi: atelierParLecon[n]!, progres: p, lecon: lecon(n).titre, imageLecon: lecon(n).image, couleurMatiere: couleurHex(contenu.chapitre(lecon(n).chap).couleur));

  void telephone(WidgetTester t, {double ratio = 1}) {
    t.view.physicalSize = const Size(390, 844) * ratio;
    t.view.devicePixelRatio = ratio;
    addTearDown(t.view.reset);
  }

  Future<void> tap(WidgetTester t, String cle) async {
    final w = find.byKey(Key(cle));
    if (w.evaluate().isEmpty) await t.scrollUntilVisible(w, 250);
    await t.ensureVisible(w);
    await t.pumpAndSettle();
    await t.tap(w);
    await t.pumpAndSettle();
  }

  test('60 ateliers reliés aux leçons existantes et six gestes distincts : solutions valides', () {
    expect(ateliersPratiques, hasLength(60));
    expect(atelierParLecon, hasLength(ateliersPratiques.length));
    expect(ateliersPratiques.map((d) => d.id).toSet(), hasLength(ateliersPratiques.length));
    expect(ateliersPratiques.map((d) => d.geste).toSet(), GestePratique.values.toSet());
    expect(ateliersPratiques.map((d) => lecon(d.lecon).ageMin).toSet(), {6, 7, 8, 9, 10, 11});
    expect(ateliersPratiques.map((d) => contenu.chapitre(lecon(d.lecon).chap).matiere).toSet(), hasLength(14));
    for (final d in ateliersPratiques) {
      expect(d.solution.every((i) => i >= 0 && i < d.choix.length), isTrue, reason: d.id);
      if (!d.libre) expect(d.solution.toSet(), hasLength(d.solution.length), reason: d.id);
      if (d.ciblesNommees) expect(d.cibles, hasLength(d.solution.length), reason: d.id);
      if (d.geste == GestePratique.observer) {
        expect(d.colonnes, greaterThan(1));
        expect(d.choix.length % d.colonnes, 0);
      }
      if (d.choixUnique) expect(d.solution, hasLength(1));
      final p = PartiePratique(d);
      expect(p.verifier(), isFalse);
      p.placer(-1); p.placer(d.choix.length);
      expect(p.reponses.every((i) => i == null), isTrue);
      for (final (i, rep) in d.solution.indexed) { p.choisirEmplacement(i); p.placer(rep); }
      expect(p.verifier(), isTrue, reason: d.id);
      expect(p.correctes, d.solution.length);
    }
  });

  test('les erreurs n’ont pas de sanction, les familles se réutilisent et une pièce peut être déplacée', () {
    final tri = PartiePratique(atelierParLecon[198]!);
    for (var i = 0; i < tri.reponses.length; i++) { tri.choisirEmplacement(i); tri.placer(0); }
    expect(tri.reponses.every((i) => i == 0), isTrue);
    expect(tri.verifier(), isFalse);
    expect(tri.erreur, isTrue);
    tri.recommencer();
    for (final i in tri.defi.solution) { tri.placer(i); }
    expect(tri.verifier(), isTrue);
    final ordre = PartiePratique(atelierParLecon[127]!);
    ordre.placer(0); ordre.placer(1); ordre.choisirEmplacement(1); ordre.placer(0);
    expect(ordre.reponses, [null, 0, null, null]);
    ordre.retirer(1); expect(ordre.reponses.every((i) => i == null), isTrue);
  });

  test('la réussite est locale, propre au profil et ne modifie pas les étoiles ni le journal', () async {
    final p = await progress();
    final d = atelierParLecon[127]!;
    await p.prefs.setStringList('atelier_pratique_v1', ['atelier-inconnu']);
    expect(p.ateliersReussis(), isEmpty);
    expect(await p.noterAtelier(d, profil: ''), isTrue);
    expect(await p.noterAtelier(d, profil: ''), isTrue);
    expect(p.prefs.getStringList('atelier_pratique_v1'), [d.id]);
    await p.prefs.setString('profil_actif_v1', 'p2');
    expect(p.ateliersReussis(), isEmpty);
    expect(p.ateliersReussis(profil: ''), {d.id});
    await p.prefs.setString('profil_actif_v1', '');
    expect(p.etoiles(127), 2);
    expect(p.etoilesJeux, 0);
    expect(p.journal, isEmpty);
  });

  testWidgets('depuis la vraie leçon, on peut ouvrir un atelier puis retrouver le quiz intact', (t) async {
    telephone(t);
    final p = await progress();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranActivite(contenu: contenu, progres: p, activite: lecon(127))));
    await t.pumpAndSettle();
    await tap(t, 'atelier-pratique');
    expect(find.byType(EcranExercicePratique), findsOneWidget);
    for (final i in atelierParLecon[127]!.solution) { await tap(t, 'atelier-choix-$i'); }
    await tap(t, 'atelier-verifier');
    expect(find.text('Bravo, atelier réussi !'), findsOneWidget);
    expect(p.ateliersReussis(), contains(atelierParLecon[127]!.id));
    await tap(t, 'atelier-retour');
    expect(find.byType(EcranActivite), findsOneWidget);
    expect(p.etoiles(127), 2);
    await t.scrollUntilVisible(find.byKey(const Key('quiz')), 350);
    await t.pumpAndSettle();
    expect(find.byKey(const Key('quiz')), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('les six mécaniques répondent aux gestes tactiles, avec indice et correction', (t) async {
    telephone(t);
    final p = await progress();
    for (final n in [127, 132, 198, 102, 301, 129]) {
      final d = atelierParLecon[n]!;
      await t.pumpWidget(MaterialApp(key: ValueKey(n), theme: themeRenardeau(), home: ecran(n, p)));
      await t.pumpAndSettle();
      if (d.choixUnique) {
        await tap(t, 'atelier-choix-${(d.solution.first + 1) % d.choix.length}');
        await tap(t, 'atelier-verifier');
        expect(find.text('On peut réessayer !'), findsOneWidget);
        await tap(t, 'atelier-aide');
        expect(find.text('Coup de pouce'), findsOneWidget);
        await tap(t, 'atelier-effacer');
      }
      for (final rep in d.solution) { await tap(t, 'atelier-choix-$rep'); }
      await tap(t, 'atelier-verifier');
      expect(find.text('Bravo, atelier réussi !'), findsOneWidget, reason: d.id);
      expect(p.ateliersReussis(), contains(d.id));
      expect(t.takeException(), isNull);
    }
  });

  testWidgets('le catalogue filtre le niveau et les gestes sans verrouiller les leçons', (t) async {
    telephone(t);
    final p = await progress();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranLaboratoire(contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    await tap(t, 'laboratoire-age-11');
    final n = ateliersPratiques.where((a) => lecon(a.lecon).ageMin == 11).length;
    await t.scrollUntilVisible(find.text('$n ateliers'), 180);
    await t.pumpAndSettle();
    expect(find.text('$n ateliers'), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('laboratoire-geste-enqueter')), -170);
    await tap(t, 'laboratoire-geste-enqueter');
    final nv = ateliersPratiques.where((a) => lecon(a.lecon).ageMin == 11 && a.geste == GestePratique.enqueter).length;
    await t.scrollUntilVisible(find.text('$nv ateliers'), 150);
    await t.pumpAndSettle();
    expect(find.text('$nv ateliers'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('captures des écrans Flutter réels', (t) async {
    if (sortie == null) return;
    telephone(t, ratio: 2);
    final p = await progress();
    final cadre = GlobalKey();
    Future<void> afficher(Widget w) async {
      await t.pumpWidget(RepaintBoundary(key: cadre, child: MaterialApp(key: UniqueKey(), theme: themeRenardeau(), debugShowCheckedModeBanner: false, home: w)));
      await t.pumpAndSettle();
      await t.runAsync(() async {
        for (final el in find.byType(Image).evaluate().toList()) { await precacheImage((el.widget as Image).image, el); }
      });
      await t.pump();
    }
    Future<void> photo(String nom) async {
      expect(t.takeException(), isNull);
      await t.runAsync(() async {
        final im = await (cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
        final f = File('$sortie/$nom.png')..parent.createSync(recursive: true);
        f.writeAsBytesSync((await im.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List());
        im.dispose();
      });
    }
    // La carte d'accès dans la leçon et le catalogue sont de vraies pages.
    await afficher(EcranActivite(contenu: contenu, progres: p, activite: lecon(127)));
    final carte = find.byType(BandeauAtelierPratique);
    if (carte.evaluate().isEmpty) await t.scrollUntilVisible(carte, 180);
    await Scrollable.ensureVisible(t.element(carte), alignment: .20);
    await t.pumpAndSettle();
    await photo('01-activite-entree');
    await afficher(EcranLaboratoire(contenu: contenu, progres: p));
    await photo('02-laboratoire');
    for (final (nom, n) in const [('03-ordre', 127), ('04-association', 132), ('05-classement', 198), ('06-assemblage', 102), ('07-observation', 301), ('08-enquete', 129)]) {
      await afficher(ecran(n, p));
      if (n == 127 || n == 132 || n == 198 || n == 102) {
        // Montrer une manipulation en cours et les pièces encore disponibles.
        await tap(t, 'atelier-choix-${atelierParLecon[n]!.solution.first}');
        final w = find.text(atelierParLecon[n]!.titre);
        if (w.evaluate().isEmpty) await t.scrollUntilVisible(w, -150);
        await t.ensureVisible(w); await t.pumpAndSettle();
      }
      await photo(nom);
    }
    await afficher(ecran(129, p));
    await tap(t, 'atelier-choix-0');
    await tap(t, 'atelier-verifier');
    await photo('09-reussite');
  });
}
