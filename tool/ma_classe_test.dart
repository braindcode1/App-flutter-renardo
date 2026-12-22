import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/app/rappels.dart';
import 'package:renardeau/data/defi.dart';
import 'package:renardeau/ecrans/classes.dart';
import 'package:renardeau/ecrans/ecole.dart';
import 'package:renardeau/ecrans/jeux.dart';
import 'package:renardeau/ecrans/parents.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Captures de la page « Ma classe » avec des étoiles d'exemple.
///   flutter test tool/ma_classe_test.dart --dart-define=SORTIE=/chemin
void main() {
  const sortie = String.fromEnvironment('SORTIE', defaultValue: 'build/ma-classe');
  late Contenu contenu;
  final cadre = GlobalKey();

  setUpAll(() async {
    Voix.disponible = false;
    Renardeau3D.actif = false;
    Anim.actives = false;
    SceneWeb.actif = false;
    EcranJeu.actif = false;
    Rappels.actif = false;
    Progres.maintenant = () => DateTime(2026, 12, 22, 16, 30);
    final ia = File('assets/data/reponses-ia.json');
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync(), reponsesIa: ia.readAsStringSync());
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
    final emoji = File('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf');
    if (emoji.existsSync()) {
      final l = FontLoader('Emoji')..addFont(Future.value(ByteData.sublistView(emoji.readAsBytesSync())));
      await l.load();
    }
    final icones = File('${Platform.environment['FLUTTER_ROOT'] ?? '/opt/flutter'}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
    if (icones.existsSync()) {
      final l = FontLoader('MaterialIcons')..addFont(Future.value(ByteData.sublistView(icones.readAsBytesSync())));
      await l.load();
    }
  });

  Future<void> images(WidgetTester t) => t.runAsync(() async {
    for (final e in find.byType(Image).evaluate()) {
      await precacheImage((e.widget as Image).image, e);
    }
  });

  Future<void> photo(WidgetTester t, String nom) async {
    await images(t);
    await t.pumpAndSettle();
    await t.runAsync(() async {
      final rendu = cadre.currentContext!.findRenderObject()! as RenderRepaintBoundary;
      final image = await rendu.toImage(pixelRatio: 2.625);
      final png = await image.toByteData(format: ui.ImageByteFormat.png);
      final f = File('$sortie/$nom.png');
      await f.parent.create(recursive: true);
      await f.writeAsBytes(png!.buffer.asUint8List());
    });
  }

  testWidgets('captures Ma classe', (t) async {
    t.view.physicalSize = const Size(1080, 2340);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    // Étoiles d'exemple : une bonne partie du CP, un début de CE1 et de CE2.
    final notes = <String>[];
    for (final (c, part) in [(classes[0], 0.7), (classes[1], 0.35), (classes[2], 0.12)]) {
      final l = c.lecons(contenu);
      for (var i = 0; i < (l.length * part).round(); i++) {
        notes.add('${l[i * 3 % l.length].num}:${1 + i % 3}');
      }
    }
    // ignore: invalid_use_of_visible_for_testing_member
    SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'lecture_auto_v1': false, 'etoiles_v1': notes});
    final progres = await Progres.charger();
    await t.runAsync(() async {
      final d = Defi.duJour(contenu, progres);
      await progres.noter(d.lecon.num, 3); // la leçon du défi est faite, le jeu reste à jouer
    });
    Widget onglet(int i, Widget page) => RepaintBoundary(
      key: cadre,
      child: MaterialApp(
        key: ValueKey('onglet-$i-${page.runtimeType}'),
        debugShowCheckedModeBanner: false,
        theme: themeRenardeau(),
        home: Scaffold(
          body: SafeArea(bottom: false, child: page),
          bottomNavigationBar: NavigationBar(
            selectedIndex: i,
            destinations: [
              for (final (n, (ic, l)) in const [
                (Icons.home_rounded, 'Accueil'),
                (Icons.map_rounded, 'Mon école'),
                (Icons.sports_esports_rounded, 'Jeux'),
                (Icons.school_rounded, 'Ma classe'),
                (Icons.family_restroom_rounded, 'Parents'),
              ].indexed)
                NavigationDestination(
                  icon: Icon(ic, color: n == i ? Couleurs.orange : null),
                  label: l,
                ),
            ],
          ),
        ),
      ),
    );
    await t.pumpWidget(
      RepaintBoundary(
        key: cadre,
        child: MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: themeRenardeau(),
          home: Scaffold(
            body: SafeArea(
              child: Classes(contenu: contenu, progres: progres),
            ),
            bottomNavigationBar: NavigationBar(
              selectedIndex: 3,
              destinations: const [
                NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Accueil'),
                NavigationDestination(icon: Icon(Icons.map_outlined), label: 'Mon école'),
                NavigationDestination(icon: Icon(Icons.sports_esports_outlined), label: 'Jeux'),
                NavigationDestination(
                  icon: Icon(Icons.school_rounded, color: Couleurs.orange),
                  label: 'Ma classe',
                ),
                NavigationDestination(icon: Icon(Icons.family_restroom_outlined), label: 'Parents'),
              ],
            ),
          ),
        ),
      ),
    );
    await photo(t, '1-ma-classe');
    await t.drag(find.byType(ListView), const Offset(0, -900));
    await photo(t, '2-ma-classe-suite');
    await t.tap(find.byKey(const Key('classe-CP')).hitTestable());
    await photo(t, '3-classe-cp');
    await t.drag(find.byType(ListView).last, const Offset(0, -1400));
    await photo(t, '4-classe-cp-suite');
    await t.dragUntilVisible(find.byKey(const Key('filtre-1')), find.byType(ListView).last, const Offset(0, 600));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('filtre-1')));
    await photo(t, '5-classe-cp-a-faire');

    await t.pumpWidget(onglet(1, MonEcole(contenu: contenu, progres: progres)));
    await photo(t, '6-mon-ecole');
    await t.tap(find.byKey(const Key('bouton-defi')));
    await photo(t, '7-mon-ecole-defi');
    await t.pumpWidget(onglet(2, SalleDeJeux(contenu: contenu, progres: progres, versActivites: () {})));
    await photo(t, '8-jeux');
    final r = Rappels.programme(contenu, progres, DateTime(2026, 12, 22, 9));
    await t.runAsync(() => progres.changerSurnom('Lou'));
    await t.pumpWidget(onglet(4, Parents(contenu: contenu, progres: progres)));
    await photo(t, '9-parents');
    await t.drag(find.byType(Scrollable).first, const Offset(0, -1150));
    await photo(t, '9b-parents-reglages');
    await t.scrollUntilVisible(find.byKey(const Key('politique')), 400, scrollable: find.byType(Scrollable).first);
    await t.tap(find.byKey(const Key('politique')));
    await t.pumpAndSettle();
    await t.drag(find.byType(Scrollable).first, const Offset(0, -700));
    await photo(t, '9c-parents-confidentialite');
    final d = Defi.duJour(contenu, progres);
    await t.runAsync(() async {
      await progres.noterJeu(d.jeu.id, etoiles: 3, score: 40);
      await progres.changerRappelDefi(true);
    });
    await t.pumpWidget(onglet(3, Classes(contenu: contenu, progres: progres)));
    await photo(t, '10-defi-reussi');

    // Maquette de la notification de 17 h, avec ses vrais textes et ses vraies images.
    await t.pumpWidget(
      RepaintBoundary(
        key: cadre,
        child: MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: themeRenardeau(),
          key: const ValueKey('notif'),
          home: ApercuNotification(r.first.$3, TextesRappel.suivants[2]),
        ),
      ),
    );
    await photo(t, '11-notification');
  });
}

/// Le volet des notifications d'un téléphone Android, dessiné pour montrer le rappel (le vrai rendu dépend du téléphone).
class ApercuNotification extends StatelessWidget {
  const ApercuNotification(this.duJour, this.lendemain, {super.key});
  final TexteRappel duJour, lendemain;

  Widget _notif(TexteRappel t, {required bool ouverte, String quand = 'maintenant'}) => Container(
    margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
    padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
    decoration: BoxDecoration(color: const Color(0xFFF3EEF6), borderRadius: BorderRadius.circular(26)),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: const BoxDecoration(color: Couleurs.orange, shape: BoxShape.circle),
              child: const Icon(Icons.star_rounded, color: Colors.white, size: 22),
            ),
            const SizedBox(width: 10),
            Text(
              'Renardeau · $quand',
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF5B5563)),
            ),
            const Spacer(),
            Icon(ouverte ? Icons.expand_less_rounded : Icons.expand_more_rounded, color: const Color(0xFF5B5563)),
          ],
        ),
        const SizedBox(height: 8),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    t.titre,
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: Color(0xFF1D1B20), fontFamilyFallback: ['Emoji']),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    t.texte,
                    maxLines: ouverte ? 4 : 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 14.5, color: Color(0xFF49454F), height: 1.3),
                  ),
                ],
              ),
            ),
            if (!ouverte) ...[
              const SizedBox(width: 10),
              ClipOval(child: Image.memory(File('android/app/src/main/res/drawable-nodpi/renardeau_notif.png').readAsBytesSync(), width: 48, height: 48)),
            ],
          ],
        ),
        if (ouverte) ...[
          const SizedBox(height: 12),
          ClipRRect(
            borderRadius: BorderRadius.circular(16),
            child: Image.memory(File('android/app/src/main/res/drawable-nodpi/defi_banniere.png').readAsBytesSync()),
          ),
        ],
      ],
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xFF2B2930),
    body: SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.fromLTRB(28, 18, 28, 4),
            child: Text(
              '17:00',
              style: TextStyle(fontSize: 56, fontWeight: FontWeight.w300, color: Colors.white),
            ),
          ),
          const Padding(
            padding: EdgeInsets.fromLTRB(30, 0, 28, 18),
            child: Text('mardi 22 décembre', style: TextStyle(fontSize: 16, color: Colors.white70)),
          ),
          const Padding(
            padding: EdgeInsets.fromLTRB(28, 0, 28, 4),
            child: Text(
              'Ouverte (le défi du jour)',
              style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w700),
            ),
          ),
          _notif(duJour, ouverte: true),
          const Padding(
            padding: EdgeInsets.fromLTRB(28, 14, 28, 4),
            child: Text(
              'Repliée (le lendemain)',
              style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w700),
            ),
          ),
          _notif(lendemain, ouverte: false, quand: 'mer. 17:00'),
        ],
      ),
    ),
  );
}
