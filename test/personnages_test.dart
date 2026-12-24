import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/data/personnages.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/personnages.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() {
    Renardeau3D.actif = false;
    Anim.actives = false;
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets("on choisit un élève, on l'habille, et tout est gardé", (t) async {
    t.view.physicalSize = const Size(390, 844);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await Progres.charger();
    Equipe.lire(p);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranPersonnages(progres: p)));
    expect(find.byKey(const Key('vetements')), findsNothing); // Riko est un prof

    await t.tap(find.byKey(const Key('onglet-eleves')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('perso-awa')));
    await t.pumpAndSettle();
    expect(Equipe.guide.value, 'awa');
    await t.tap(find.byKey(const Key('suivant')));
    await t.pumpAndSettle();
    expect(Equipe.guide.value, 'kenji');
    await t.tap(find.byKey(const Key('precedent')));
    await t.pumpAndSettle();

    await t.tap(find.byKey(const Key('vetements')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('pull-2')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('pull-5'))); // à gagner : 5 leçons
    await t.pump(const Duration(milliseconds: 500));
    expect(find.textContaining('Réussis 5 leçons'), findsOneWidget);
    await t.ensureVisible(find.byKey(const Key('onglet-yeux')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('onglet-yeux')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('avec-lunettes')));
    await t.pumpAndSettle();
    expect(Equipe.tenue(Equipe.de('awa') as Eleve).code, '2||1');

    // à la prochaine ouverture : le même élève, la même tenue
    Equipe.tenues.value = const {};
    Equipe.lire(await Progres.charger());
    expect(Equipe.guide.value, 'awa');
    expect(Equipe.apparence('awa'), 'awa 2||1');
  });
}
