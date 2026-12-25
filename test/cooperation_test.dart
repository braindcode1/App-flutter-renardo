import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/cooperation.dart';
import 'package:renardeau/jeux/cooperation.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('les six éléments, deux parcours et 24 énigmes aux solutions valides', () {
    expect(missionsDuo.map((m) => m.id).toSet(), {'terre', 'feu', 'eau', 'vent', 'air', 'harmonie'});
    var nombre = 0;
    for (final m in missionsDuo) {
      for (final niveau in NiveauDuo.values) {
        final p = PartieDuo(m, niveau);
        expect(p.epreuves, hasLength(2));
        for (final e in p.epreuves) {
          nombre++;
          expect(e.choix.toSet(), hasLength(e.choix.length));
          expect(e.solution.length, inInclusiveRange(2, 3));
          expect(e.solution.toSet(), hasLength(e.solution.length));
          expect(e.solution.every((i) => i >= 0 && i < e.choix.length), isTrue);
          expect(e.accepte(e.solution), isTrue);
          expect(e.accepte([]), isFalse);
          expect(e.accepte([for (final _ in e.solution) e.solution.first]), isFalse);
          if (e.ordre) {
            expect(e.accepte(e.solution.reversed.toList()), isFalse);
          } else {
            expect(e.accepte(e.solution.reversed.toList()), isTrue);
          }
        }
      }
    }
    expect(nombre, 24);
  });

  test('les rôles alternent ; on peut recommencer, demander un indice et réussir sans sanction', () {
    final p = PartieDuo(missionsDuo.first, NiveauDuo.decouverte);
    expect(p.guideAdulte, isTrue);
    p.ajouter(1); // aucune action de construction tant que le guide lit
    expect(p.places, isEmpty);
    p.passerAuConstructeur();
    p.ajouter(-1);
    p.ajouter(999);
    p.ajouter(0);
    p.ajouter(0); // pas de doublon
    expect(p.places, [0]);
    expect(p.valider(), isFalse); // pas de validation d'une solution incomplète
    p.ajouter(1);
    p.ajouter(2);
    expect(p.valider(), isFalse);
    expect(p.essai, isTrue);
    p.demanderAide();
    expect(p.aide, isTrue);
    p.revoirIndice();
    expect(p.phase, PhaseDuo.guide);
    expect(p.places, [0, 1, 2]);
    p.passerAuConstructeur();
    p.effacer();
    for (final i in p.epreuve.solution) {
      p.ajouter(i);
    }
    expect(p.valider(), isTrue);
    p.suivante();
    expect(p.guideAdulte, isFalse);
    expect(p.aide, isFalse);
    expect(p.places, isEmpty);
    p.passerAuConstructeur();
    for (final i in p.epreuve.solution.reversed) {
      p.ajouter(i);
    }
    expect(p.valider(), isTrue);
    p.suivante();
    expect(p.complete, isTrue);
  });

  test('les badges sont locaux et propres au profil, sans étoiles ni doublon', () async {
    final p = await Progres.charger();
    await p.prefs.setStringList('coop_v1', ['inconnu']);
    expect(p.badgesDuo(), isEmpty);
    final m = missionsDuo.first, n = NiveauDuo.decouverte;
    expect(await p.garderBadgeDuo(m, n, profil: ''), isTrue);
    expect(await p.garderBadgeDuo(m, n, profil: ''), isTrue);
    expect(p.badgesDuo(), {m.badge(n)});
    expect(p.prefs.getStringList('coop_v1'), [m.badge(n)]);
    await p.prefs.setString('profil_actif_v1', 'p2');
    expect(p.badgesDuo(), isEmpty);
    expect(await p.garderBadgeDuo(m, NiveauDuo.explorateur, profil: 'p2'), isTrue);
    expect(p.badgesDuo(), {m.badge(NiveauDuo.explorateur)});
    expect(p.badgesDuo(profil: ''), {m.badge(n)});
    expect(p.total, 0);
    expect(p.etoilesJeux, 0);
    expect(p.journal, isEmpty);
  });

  testWidgets('lancer depuis la carte, résoudre ensemble et retrouver le badge', (t) async {
    t.view.physicalSize = const Size(390, 844);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await Progres.charger();
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: CarteCooperation(progres: p))));
    Future<void> tap(String cle) async {
      final w = find.byKey(Key(cle));
      await t.ensureVisible(w);
      await t.pumpAndSettle();
      await t.tap(w);
      await t.pumpAndSettle();
    }

    await tap('jouer-en-famille');
    await tap('duo-terre');
    expect(find.text('Adulte : tu es le guide.'), findsOneWidget);
    expect(find.text('Indice secret'), findsNothing);
    await tap('duo-reveler');
    expect(find.text('Indice secret'), findsOneWidget);
    await tap('duo-passer');
    expect(find.text('Enfant : tu construis !'), findsOneWidget);
    expect(find.text('Indice secret'), findsNothing);
    await tap('duo-choix-0');
    await tap('duo-choix-1');
    await tap('duo-choix-2');
    await tap('duo-valider');
    expect(find.textContaining('Pas encore'), findsOneWidget);
    await tap('duo-aide');
    expect(find.textContaining('Coup de pouce'), findsOneWidget);
    await tap('duo-effacer');
    for (final i in [1, 2, 0]) {
      await tap('duo-choix-$i');
    }
    await tap('duo-valider');
    await tap('duo-suivante');
    expect(find.text('Enfant : tu es le guide.'), findsOneWidget);
    await tap('duo-reveler');
    await tap('duo-passer');
    expect(find.text('Adulte : tu construis !'), findsOneWidget);
    await tap('duo-choix-2');
    await tap('duo-choix-0');
    await tap('duo-valider');
    await tap('duo-suivante');
    expect(find.text('Badge enregistré !'), findsOneWidget);
    expect(p.badgesDuo(), {'terre-decouverte'});
    await tap('duo-retour');
    expect(find.text('Badge gagné · rejouer'), findsOneWidget);
    await t.scrollUntilVisible(find.text('1 sur 6 badges d’entraide dans ce parcours'), -250);
    await t.pumpAndSettle();
    expect(find.text('1 sur 6 badges d’entraide dans ce parcours'), findsOneWidget);
    await t.scrollUntilVisible(find.byKey(const Key('duo-niveau-explorateur')), -250);
    await t.pumpAndSettle();
    await tap('duo-niveau-explorateur');
    await t.scrollUntilVisible(find.text('0 sur 6 badges d’entraide dans ce parcours'), 150);
    await t.pumpAndSettle();
    expect(find.text('0 sur 6 badges d’entraide dans ce parcours'), findsOneWidget);
    expect(t.takeException(), isNull);
  });
}
