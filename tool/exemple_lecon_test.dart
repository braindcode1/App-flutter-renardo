import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// La leçon d'exemple, à valider avant de généraliser (voir agent.md) : captures des vrais écrans et images de la
/// leçon animée et du quiz, avec les vraies polices. Renardeau y apparaît en image officielle 2D (la 3D tourne dans
/// une WebView, absente des tests).
///   flutter test tool/exemple_lecon_test.dart --dart-define=SORTIE=/chemin --dart-define=LECON=34 --dart-define=VOIX_MS=11311
///   puis tool/videos/exemple_video.sh /chemin 34 → lecon-34.mp4 et quiz-34.mp4
void main() {
  const sortie = String.fromEnvironment('SORTIE', defaultValue: 'build/exemple');
  const lecon = int.fromEnvironment('LECON', defaultValue: 34);
  const voixMs = int.fromEnvironment('VOIX_MS', defaultValue: 11000);
  const ips = 15; // images par seconde de la vidéo
  late Contenu contenu;
  final cadre = GlobalKey();

  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    EcranJeu.actif = false;
    final ia = File('assets/data/reponses-ia.json');
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), reponsesIa: ia.existsSync() ? ia.readAsStringSync() : null);
    for (final (famille, fichiers) in const [
      ('Baloo2', ['Baloo2-600', 'Baloo2-700', 'Baloo2-800']),
      ('Nunito', ['Nunito-400', 'Nunito-600', 'Nunito-700', 'Nunito-800']),
    ]) {
      final l = FontLoader(famille);
      for (final f in fichiers) {
        l.addFont(Future.value(ByteData.sublistView(File('assets/fonts/$f.ttf').readAsBytesSync())));
      }
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) {
      final l = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())));
      await l.load();
    }
  });

  Future<Progres> progres() async {
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'lecture_auto_v1': false});
    return Progres.charger();
  }

  Future<void> images(WidgetTester t) => t.runAsync(() async {
        for (final e in find.byType(Image).evaluate()) {
          await precacheImage((e.widget as Image).image, e);
        }
      });

  Future<void> photo(WidgetTester t, String nom) async {
    await t.runAsync(() async {
      final rendu = cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary;
      final image = await rendu.toImage(pixelRatio: 2.625);
      final png = await image.toByteData(format: ui.ImageByteFormat.png);
      final f = File('$sortie/$nom.png');
      await f.parent.create(recursive: true);
      await f.writeAsBytes(png!.buffer.asUint8List());
    });
  }

  /// [secondes] de film, une image tous les 1/[ips] s.
  Future<int> filmer(WidgetTester t, String dossier, double secondes, int depart) async {
    var n = depart;
    for (var i = 0; i < (secondes * ips).round(); i++) {
      await t.pump(const Duration(milliseconds: 1000 ~/ ips));
      await photo(t, '$dossier/${(n++).toString().padLeft(4, '0')}');
    }
    return n;
  }

  Widget app(Widget home) => RepaintBoundary(key: cadre, child: MaterialApp(debugShowCheckedModeBanner: false, theme: themeRenardeau(), home: home));

  void telephone(WidgetTester t) {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
  }

  late Activite a;
  setUp(() => a = contenu.activites.firstWhere((x) => x.num == lecon));

  testWidgets('captures fixes', (t) async {
    Anim.actives = false;
    telephone(t);
    final p = await progres();
    await t.pumpWidget(app(EcranActivite(contenu: contenu, progres: p, activite: a)));
    await images(t);
    await t.pumpAndSettle();
    await photo(t, '1-activite-haut');
    await t.drag(find.byType(ListView).first, const Offset(0, -470));
    await t.pumpAndSettle();
    await photo(t, '2-lecon-animee');
    await t.ensureVisible(find.byKey(const Key('savais')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('savais')));
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(const Key('voir-reponse-ia')));
    await t.drag(find.byType(ListView).first, const Offset(0, 300));
    await t.pumpAndSettle();
    await photo(t, '3-savais-et-phrase-magique');
    await t.ensureVisible(find.byKey(const Key('voir-reponse-ia')));
    await t.tap(find.byKey(const Key('voir-reponse-ia')));
    await t.pumpAndSettle();
    await t.drag(find.byType(ListView).first, const Offset(0, -380));
    await t.pumpAndSettle();
    await photo(t, '4-reponse-ia');
    await t.ensureVisible(find.byKey(const Key('quiz')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('quiz')));
    await t.pumpAndSettle();
    await images(t);
    await t.pumpAndSettle();
    await photo(t, '5-quiz-question');
    await t.tap(find.byKey(Key(a.reponses[0] ? 'quiz-vrai' : 'quiz-faux')));
    await t.pumpAndSettle();
    await images(t);
    await t.pumpAndSettle();
    await photo(t, '6-quiz-bonne-reponse');
    await t.tap(find.byKey(const Key('quiz-suivant')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(Key(a.reponses[1] ? 'quiz-faux' : 'quiz-vrai')));
    await t.pumpAndSettle();
    await images(t);
    await t.pumpAndSettle();
    await photo(t, '7-quiz-erreur');
    for (var i = 1; i < a.items.length; i++) {
      await t.tap(find.byKey(const Key('quiz-suivant')));
      await t.pumpAndSettle();
      if (i < a.items.length - 1) {
        await t.tap(find.byKey(Key(a.reponses[i + 1] ? 'quiz-vrai' : 'quiz-faux')));
        await t.pumpAndSettle();
      }
    }
    await images(t);
    await t.pumpAndSettle();
    await photo(t, '8-quiz-resultat');
  });

  testWidgets('film de la leçon animée', (t) async {
    Anim.actives = true;
    telephone(t);
    final p = await progres();
    await t.pumpWidget(app(EcranActivite(contenu: contenu, progres: p, activite: a, dureeVoix: const Duration(milliseconds: voixMs + 400))));
    await images(t);
    await t.pump(const Duration(seconds: 1));
    await t.drag(find.byType(ListView).first, const Offset(0, -470));
    await t.pump(const Duration(milliseconds: 300));
    var n = await filmer(t, 'film-lecon', 1.4, 0); // le bouton « Regarder la leçon » respire
    await t.tap(find.byKey(const Key('lecon-animee')));
    n = await filmer(t, 'film-lecon', voixMs / 1000 + .4, n);
    await filmer(t, 'film-lecon', 1.6, n); // la fin : « Revoir la leçon »
    Anim.actives = false;
  });

  testWidgets('film du quiz', (t) async {
    Anim.actives = true;
    telephone(t);
    final p = await progres();
    await t.pumpWidget(app(EcranQuiz(activite: a, progres: p, couleur: couleurHex(contenu.chapitre(a.chap).couleur), clair: couleurHex(contenu.chapitre(a.chap).clair))));
    await images(t);
    var n = await filmer(t, 'film-quiz', 1.2, 0);
    await t.tap(find.byKey(Key(a.reponses[0] ? 'quiz-vrai' : 'quiz-faux'))); // bonne réponse : fête
    await images(t);
    n = await filmer(t, 'film-quiz', 2.6, n);
    await t.tap(find.byKey(const Key('quiz-suivant')));
    n = await filmer(t, 'film-quiz', 1.2, n);
    await t.tap(find.byKey(Key(a.reponses[1] ? 'quiz-faux' : 'quiz-vrai'))); // erreur : encouragement
    n = await filmer(t, 'film-quiz', 2.4, n);
    for (var i = 1; i < a.items.length; i++) {
      await t.tap(find.byKey(const Key('quiz-suivant')));
      for (var k = 0; k < 4; k++) {
        await t.pump(const Duration(milliseconds: 300));
      }
      if (i < a.items.length - 1) {
        await t.tap(find.byKey(Key(a.reponses[i + 1] ? 'quiz-vrai' : 'quiz-faux')));
        for (var k = 0; k < 4; k++) {
          await t.pump(const Duration(milliseconds: 300));
        }
      }
    }
    await images(t);
    await filmer(t, 'film-quiz', 3, n); // le résultat : étoiles et confettis
    Anim.actives = false;
  });
}
