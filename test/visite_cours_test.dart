import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:riko/data/cartes.dart';
import 'package:riko/data/contenu.dart';
import 'package:riko/data/devoirs.dart';
import 'package:riko/data/kits.dart';
import 'package:riko/data/monde.dart';
import 'package:riko/data/progres.dart';
import 'package:riko/ecrans/activite.dart';
import 'package:riko/ecrans/visite.dart';
import 'package:riko/widgets/anim.dart';
import 'package:riko/widgets/riko3d.dart';
import 'package:riko/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('la visite de la page de cours montre chaque partie, une seule fois, sans la cacher', (t) async {
    Anim.actives = false;
    Voix.disponible = false;
    Riko3D.actif = false;
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
    lireKits(File('assets/data/kits.json').readAsStringSync());
    Monde.lire(File('assets/data/monde.json').readAsStringSync(), File('assets/data/contours.json').readAsStringSync());
    CarteDevoir.lire(File('assets/data/cartes-devoirs.json').readAsStringSync());
    final contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    for (final taille in const [Size(1080, 2400), Size(2100, 2800)]) {
      t.view.physicalSize = taille;
      t.view.devicePixelRatio = 2.625;
      addTearDown(t.view.reset);
      for (final num in const [221, 1]) {
        // ignore: invalid_use_of_visible_for_testing_member
        SharedPreferences.setMockInitialValues({'accueil_vu_v1': true, 'visite_cours_v1': true});
        final p = await Progres.charger();
        final a = contenu.activites.firstWhere((a) => a.num == num);
        await t.pumpWidget(
          MaterialApp(
            home: EcranActivite(key: UniqueKey(), contenu: contenu, progres: p, activite: a),
          ),
        );
        await t.pumpAndSettle();
        final bulle = find.byKey(const Key('visite'));
        for (final e in etapesVisiteCours(quiz: a.quiz)) {
          expect(
            find.descendant(of: bulle, matching: find.text(e.titre)),
            findsOneWidget,
            reason: e.titre,
          );
          if (e.cible != null) {
            final vu = t.getRect(find.byKey(Key(e.cible!)));
            expect((Offset.zero & (taille / 2.625)).contains(vu.center), isTrue, reason: '$num ${e.titre} : à l\'écran $vu');
            expect(vu.height, greaterThan(40), reason: e.titre);
            expect(t.getRect(bulle).overlaps(vu), isFalse, reason: '$num ${e.titre} : la bulle ne cache pas $vu ${t.getRect(bulle)}');
          }
          await t.tap(find.byKey(const Key('visite-suivant')));
          await t.pumpAndSettle();
        }
        expect(bulle, findsNothing);
        expect(p.visiteCours, isFalse);
        final revoir = find.byKey(const Key('comment-ca-marche'));
        await t.ensureVisible(revoir);
        await t.pumpAndSettle();
        await t.tap(revoir);
        await t.pumpAndSettle();
        expect(bulle, findsOneWidget);
        await t.tap(find.byKey(const Key('visite-passer')));
        await t.pumpAndSettle();
        expect(bulle, findsNothing);
      }
    }
  });
}
