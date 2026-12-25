import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/ateliers_pratiques.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/data/revisions.dart';
import 'package:renardeau/ecrans/suivi.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu c;
  setUpAll(() async {
    c = Contenu.depuisJson(
      File('assets/data/ia-enfants.json').readAsStringSync(),
    );
    for (final (f, ns) in const [
      ('Baloo2', [600, 700, 800]),
      ('Nunito', [400, 600, 700, 800]),
    ]) {
      final l = FontLoader(f);
      for (final n in ns) {
        l.addFont(
          Future.value(
            ByteData.sublistView(
              File('assets/fonts/$f-$n.ttf').readAsBytesSync(),
            ),
          ),
        );
      }
      await l.load();
    }
    final icon = File(
      '${Platform.environment['FLUTTER_ROOT']}/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf',
    );
    if (icon.existsSync())
      await (FontLoader('MaterialIcons')..addFont(
            Future.value(ByteData.sublistView(icon.readAsBytesSync())),
          ))
          .load();
  });
  Future<Progres> exemple() async {
    final lecons = c.activites.where((a) => a.ageMin == 6).take(16).toList();
    SharedPreferences.setMockInitialValues({
      'surnom_v1': 'Super Lapin',
      'etoiles_v1': [for (final a in lecons) '${a.num}:3'],
    });
    final p = await Progres.charger();
    await p.changerNiveauScolaire(p.profilActif, NiveauScolaire.cp);
    await p.aRevoirDemain(lecons.first.num, 0);
    return p;
  }

  test(
    'le suivi distingue le nombre de leçons et les révisions consolidées',
    () async {
      final p = await exemple();
      final data = suivreMatieres(c, p, classe: true);
      expect(
        data.fold<int>(0, (n, m) => n + m.total),
        c.activites.where((a) => a.ageMin == 6).length,
      );
      expect(data.fold<int>(0, (n, m) => n + m.faites), 16);
      expect(data.fold<int>(0, (n, m) => n + m.revisionsConsolidees), 0);
      expect(
        suivreMatieres(c, p).fold<int>(0, (n, m) => n + m.total),
        c.activites.length,
      );
    },
  );
  test(
    'le laboratoire compte localement les ateliers, séparément des étoiles et selon la classe',
    () async {
      final p = await exemple();
      final cp = c.activites.firstWhere((a) => a.ageMin == 6);
      final sixieme = c.activites.firstWhere((a) => a.ageMin == 11);
      final avant = p.etoiles(cp.num);
      expect(
        await p.noterAtelier(atelierParLecon[cp.num]!, profil: p.profilActif),
        isTrue,
      );
      expect(
        await p.noterAtelier(
          atelierParLecon[sixieme.num]!,
          profil: p.profilActif,
        ),
        isTrue,
      );
      expect(
        suivreMatieres(
          c,
          p,
          classe: true,
        ).fold<int>(0, (n, m) => n + m.ateliers),
        1,
      );
      expect(suivreMatieres(c, p).fold<int>(0, (n, m) => n + m.ateliers), 2);
      expect(p.etoiles(cp.num), avant);
    },
  );

  testWidgets('afficher le suivi par classe, puis toutes les classes', (
    t,
  ) async {
    t.view.physicalSize = const Size(320, 680);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await exemple();
    await t.pumpWidget(
      MaterialApp(
        theme: themeRenardeau(),
        home: EcranSuivi(contenu: c, progres: p),
      ),
    );
    await t.pumpAndSettle();
    expect(find.text('16/125'), findsOneWidget);
    await t.tap(find.byKey(const Key('suivi-toutes')));
    await t.pumpAndSettle();
    expect(find.text('16/750'), findsOneWidget);
    expect(t.takeException(), isNull);
  });
  testWidgets('capture réelle du suivi sur téléphone', (t) async {
    t.view.physicalSize = const Size(824, 1740);
    t.view.devicePixelRatio = 2;
    addTearDown(t.view.reset);
    final p = await exemple();
    final a = c.activites
        .where((a) => a.ageMin == 6 && a.quiz && a.items.length > 1)
        .first;
    final date = Progres.cleJour(Progres.maintenant());
    await p.prefs.setStringList(p.cle('revisions_v1'), [
      '${a.num}|0|0|$date',
      '${a.num}|1|3|',
    ]);
    await t.pumpWidget(
      MaterialApp(
        theme: themeRenardeau(),
        debugShowCheckedModeBanner: false,
        home: EcranSuivi(contenu: c, progres: p),
      ),
    );
    await t.pumpAndSettle();
    expect(t.takeException(), isNull);
    if (Platform.environment['RIKO_CAPTURE'] case final path?) {
      Directory(path).createSync(recursive: true);
      await expectLater(
        find.byType(MaterialApp),
        matchesGoldenFile('$path/02-suivi-parent.png'),
      );
    }
  });
}
