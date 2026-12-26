import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/aventure.dart';
import 'package:renardeau/data/cantine.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/ateliers_pratiques.dart';
import 'package:renardeau/ecrans/atelier_pratique.dart';
import 'package:renardeau/data/devoirs.dart';
import 'package:renardeau/data/kits.dart';
import 'package:renardeau/data/monde.dart';
import 'package:renardeau/data/passeport.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/activite.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/passeport.dart';
import 'package:renardeau/ecrans/recettes.dart';
import 'package:renardeau/jeux/catalogue.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/scene_web.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  late Cantine cantine;
  final dossier = Platform.environment['CAPTURES_PASSEPORT'];
  setUpAll(() async {
    String lire(String f) => File('assets/data/$f').readAsStringSync();
    contenu = Contenu.depuisJson(lire('ia-enfants.json'));
    Album.catalogue = jsonDecode(lire('cartes.json')) as Map<String, dynamic>;
    lireKits(lire('kits.json'));
    CarteDevoir.lire(lire('cartes-devoirs.json'));
    Monde.lire(lire('monde.json'), lire('contours.json'));
    cantine = Cantine.lire(lire('recettes.json'), lire('aliments.json'));
    Cantine.prete = cantine;
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    SceneWeb.actif = false;
    if (dossier != null) {
      for (final (f, l) in [
        ('Baloo2', [600, 700, 800]),
        ('Nunito', [400, 600, 700, 800]),
      ]) {
        final police = FontLoader(f);
        for (final p in l) {
          police.addFont(
            Future.value(
              ByteData.sublistView(
                File('assets/fonts/$f-$p.ttf').readAsBytesSync(),
              ),
            ),
          );
        }
        await police.load();
      }
      final racine = Platform.environment['FLUTTER_ROOT'];
      if (racine != null) {
        final icones = FontLoader('MaterialIcons');
        icones.addFont(
          Future.value(
            ByteData.sublistView(
              File(
                '$racine/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf',
              ).readAsBytesSync(),
            ),
          ),
        );
        await icones.load();
      }
    }
  });

  Future<Progres> exemple({bool capture = false}) async {
    SharedPreferences.setMockInitialValues({
      'surnom_v1': 'Lina',
      'niveau_scolaire_v1': 'ce2',
      'lecture_auto_v1': false,
    });
    final p = await Progres.charger();
    final terre = leconsDuMonde(mondesElements.first, contenu);
    for (final l in terre.take(capture ? 3 : 1)) {
      await p.noter(l.num, 3);
      await p.terminerDevoir(l.num);
      if (jeuxDesCours(contenu)[l.num] case final j?) {
        await p.noterJeu(j.id, etoiles: 3, score: 15);
      }
    }
    final r = cantine.recettes.firstWhere(
      (r) => r.code != null && Monde.pays.any((p) => p.code == r.code),
    );
    await p.conquerir(r.code!);
    await CartesRecettes.gagner(p, r, enVrai: false);
    await CartesRecettes.gagner(p, r, enVrai: true);
    await CartesRecettes.gagner(p, r, enVrai: true);
    await CartesRecettes.gagner(
      p,
      cantine.recettes.firstWhere((x) => x.id != r.id),
      enVrai: false,
    );
    await p.avancerAventure((e) {
      e.cristaux.add('terre');
      e.synchroniserSac({
        'missions': ['s01e01', 's01e02', 's01e02'],
      });
    });
    return p;
  }

  test(
    'les récompenses existantes restent séparées et l’or remplace l’argent',
    () async {
      final p = await exemple();
      final avant = {for (final k in p.prefs.getKeys()) k: p.prefs.get(k)};
      final d = PasseportProgression(contenu, p, cantine: cantine);
      expect(d.elements, hasLength(6));
      expect(d.familles, 1);
      expect(d.cartes, 5);
      expect(d.cartesDevoirs, 1);
      expect(d.cristaux, 1);
      expect(d.missions, 2);
      expect(d.recettesOr, 1);
      expect(d.recettesArgent, 1);
      expect(d.totalRecettes, 2);
      expect(d.paysEtCuisines, 1);
      expect(d.jeuxReussis, 1);
      expect(d.jeuxOuverts, greaterThanOrEqualTo(d.jeuxReussis));
      expect(d.elements.first.rang, 1);
      expect({
        for (final k in p.prefs.getKeys()) k: p.prefs.get(k),
      }, equals(avant));
      final b = await exemple();
      await b.prefs.setString('profil_actif_v1', 'p2');
      final autre = PasseportProgression(contenu, b, cantine: cantine);
      expect(autre.cartes, 0);
      expect(autre.totalRecettes, 0);
      expect(autre.cristaux, 0);
    },
  );

  Future<void> mobile(WidgetTester t, Widget page) async {
    t.view.physicalSize = const Size(824, 1740);
    t.view.devicePixelRatio = 2;
    addTearDown(t.view.reset);
    await t.pumpWidget(
      RepaintBoundary(
        key: const Key('capture-passeport'),
        child: MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: themeRenardeau(),
          home: page,
        ),
      ),
    );
    await t.pumpAndSettle();
  }

  Future<void> photo(WidgetTester t, String nom) async {
    if (dossier == null) return;
    await t.runAsync(() async {
      for (final e in find.byType(Image).evaluate().toList()) {
        await precacheImage((e.widget as Image).image, e, onError: (_, _) {});
      }
    });
    await t.pumpAndSettle();
    final cadre = t.renderObject<RenderRepaintBoundary>(
      find.byKey(const Key('capture-passeport')),
    );
    await t.runAsync(() async {
      final image = await cadre.toImage(pixelRatio: 2);
      final data = (await image.toByteData(format: ui.ImageByteFormat.png))!;
      Directory(dossier).createSync(recursive: true);
      File('$dossier/$nom.png').writeAsBytesSync(data.buffer.asUint8List());
      image.dispose();
    });
  }

  testWidgets(
    'le passeport montre le vrai progrès du laboratoire et ouvre son catalogue',
    (t) async {
      final p = await exemple(capture: true);
      await p.noterAtelier(atelierParLecon[750]!, profil: p.profilActif);
      await mobile(t, EcranPasseport(contenu: contenu, progres: p));
      final lien = find.byKey(const Key('passeport-laboratoire'));
      await t.scrollUntilVisible(lien, 250);
      await t.ensureVisible(lien);
      await t.pumpAndSettle();
      expect(find.text('1/765 réussis'), findsOneWidget);
      await t.tap(lien);
      await t.pumpAndSettle();
      expect(find.byType(EcranLaboratoire), findsOneWidget);
    },
  );

  testWidgets(
    'ouvre le passeport depuis l’album et guide jusqu’à la vraie leçon',
    (t) async {
      final p = await exemple(capture: true);
      await mobile(t, EcranAlbum(contenu: contenu, progres: p));
      await t.scrollUntilVisible(find.byKey(const Key('album-passeport')), 250);
      await t.tap(find.byKey(const Key('album-passeport')));
      await t.pumpAndSettle();
      expect(find.byType(EcranPasseport), findsOneWidget);
      expect(find.text('Mes six éléments'), findsOneWidget);
      await t.tap(find.byKey(const Key('passeport-element-feu')));
      await t.pumpAndSettle();
      expect(find.text('Mon prochain pas'), findsOneWidget);
      expect(find.text('Découvre une leçon'), findsOneWidget);
      await t.tap(find.byKey(const Key('passeport-objectifs-action')));
      await t.pumpAndSettle();
      expect(find.byType(EcranActivite), findsOneWidget);
      expect(t.takeException(), isNull);
    },
  );

  testWidgets('les cartes-recettes s’ouvrent depuis le passeport', (t) async {
    final p = await exemple(capture: true);
    await mobile(t, EcranPasseport(contenu: contenu, progres: p));
    await t.scrollUntilVisible(
      find.byKey(const Key('passeport-recettes')),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    await t.tap(find.byKey(const Key('passeport-recettes')));
    await t.pumpAndSettle();
    expect(find.byType(EcranRecettes), findsOneWidget);
    expect(
      t.widget<EcranRecettes>(find.byType(EcranRecettes)).mesCartes,
      isTrue,
    );
    expect(t.takeException(), isNull);
  });

  testWidgets('captures du vrai passeport à 412 x 870', (t) async {
    final p = await exemple(capture: true);
    await mobile(t, EcranPasseport(contenu: contenu, progres: p));
    await photo(t, 'passeport-elements');
    await t.ensureVisible(find.byKey(const Key('passeport-element-terre')));
    await t.tap(find.byKey(const Key('passeport-element-terre')));
    await t.pumpAndSettle();
    await photo(t, 'passeport-detail-terre');
    await t.pageBack();
    await t.pumpAndSettle();
    await t.scrollUntilVisible(
      find.text('Toutes mes découvertes'),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    await Scrollable.ensureVisible(
      t.element(find.text('Toutes mes découvertes')),
      alignment: 0,
    );
    await t.pumpAndSettle();
    await photo(t, 'passeport-services');
    await t.scrollUntilVisible(
      find.text('Le monde à découvrir'),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    await Scrollable.ensureVisible(
      t.element(find.text('Le monde à découvrir')),
      alignment: 0,
    );
    await t.pumpAndSettle();
    await photo(t, 'passeport-collections');
    expect(t.takeException(), isNull);
    // À grand texte, la grille se replie sur une colonne : aucun débordement.
    await t.pumpWidget(
      MaterialApp(
        theme: themeRenardeau(),
        home: MediaQuery(
          data: MediaQueryData.fromView(
            t.view,
          ).copyWith(textScaler: const TextScaler.linear(1.4)),
          child: EcranPasseport(contenu: contenu, progres: p),
        ),
      ),
    );
    await t.pumpAndSettle();
    final terre = t.getRect(find.byKey(const Key('passeport-element-terre')));
    final feu = t.getRect(find.byKey(const Key('passeport-element-feu')));
    expect(feu.top, greaterThan(terre.bottom));
    expect(t.takeException(), isNull);
  });
}
