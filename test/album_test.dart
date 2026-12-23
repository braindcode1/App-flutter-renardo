import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/impression.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/cartes.dart';
import 'package:renardeau/data/contenu.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/album.dart';
import 'package:renardeau/ecrans/equipe.dart';
import 'package:renardeau/ecrans/quiz.dart';
import 'package:renardeau/widgets/anim.dart';
import 'package:renardeau/widgets/carte_collection.dart';
import 'package:renardeau/widgets/renardeau3d.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  late Contenu contenu;
  setUpAll(() {
    Anim.actives = false;
    Voix.disponible = false;
    Renardeau3D.actif = false;
    contenu = Contenu.depuisJson(File('assets/data/ia-enfants.json').readAsStringSync());
    Album.catalogue = jsonDecode(File('assets/data/cartes.json').readAsStringSync()) as Map<String, dynamic>;
  });
  Future<Progres> avec(List<String> etoiles) async {
    SharedPreferences.setMockInitialValues({'surnom_v1': 'Léo', 'etoiles_v1': etoiles});
    return Progres.charger();
  }

  test('chaque leçon a sa carte : nom unique, effet connu, 150 points de force', () async {
    final a = Album(contenu, await avec([]));
    final cartes = [for (final x in contenu.activites) a.deLecon(x)];
    expect(cartes, everyElement(isNotNull));
    expect({for (final c in cartes) c!.nom}, hasLength(cartes.length));
    for (final c in cartes) {
      final (s, co, v) = c!.forces;
      expect(s + co + v, 150, reason: c.nom);
      expect([s, co, v], everyElement(inInclusiveRange(10, 90)), reason: c.nom);
    }
    expect({for (final c in cartes) c!.forces}.length, greaterThan(40));
  });

  test('étoiles : bronze, argent, or ; diplôme et carte de Renardeau par matière', () async {
    final salle = contenu.salles.firstWhere((s) => s.id == 'citoyennete');
    final [n1, n2, n3] = [for (final a in salle.activites) a.num];
    var a = Album(contenu, await avec(['$n1:1', '$n2:2']));
    expect([a.metalLecon(n1), a.metalLecon(n2), a.metalLecon(n3)], [Metal.bronze, Metal.argent, null]);
    expect(a.metalMatiere(salle), Metal.bronze);
    expect(a.diplome(salle).gagne, isFalse);
    a = Album(contenu, await avec(['$n1:3', '$n2:3', '$n3:2']));
    expect((a.diplome(salle).gagne, a.diplome(salle).metal, a.metalMatiere(salle)), (true, Metal.argent, Metal.argent));
    a = Album(contenu, await avec(['$n1:3', '$n2:3', '$n3:3']));
    expect((a.diplome(salle).metal, a.metalMatiere(salle), a.score), (Metal.or, Metal.or, 90));
  });

  testWidgets('le PDF a un recto et un verso par feuille de neuf cartes, et un diplôme par page', (t) async {
    final a = Album(contenu, await avec([for (var n = 1; n <= 10; n++) '$n:${n % 3 + 1}']));
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: const Scaffold()));
    final c = t.element(find.byType(Scaffold));
    Uint8List? cartes, diplome, album;
    await t.runAsync(() async {
      cartes = await pdfCartes(c, [for (final g in a.gagnees) if (!g.$1.maitresse) g]);
      if (!c.mounted) return;
      album = await pdfAlbum(c, a, [contenu.salles.first]);
      if (!c.mounted) return;
      diplome = await pdfDiplomes(c, [FeuilleDiplome(titre: 'Diplôme Renardeau', surnom: 'Léo', texte: 'a gagné 10 cartes.', metal: Metal.or, date: DateTime(2026, 12, 23))]);
    });
    int pages(Uint8List p) => RegExp(r'/Type\s*/Page[^s]').allMatches(latin1.decode(p)).length;
    expect(pages(cartes!), 4);
    expect(pages(diplome!), 1);
    // la couverture, puis 33 leçons et le capitaine à 16 par page
    expect(pages(album!), 4);
  });

  testWidgets('l\'album : score, filtre par matière, carte à retourner, et l\'accord d\'un adulte pour imprimer', (t) async {
    t.view.physicalSize = const Size(360, 740);
    t.view.devicePixelRatio = 1;
    addTearDown(t.view.reset);
    final p = await avec(['1:3', '34:2']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranAlbum(contenu: contenu, progres: p, vue: Vue.cartes)));
    await t.pumpAndSettle();
    expect(find.text('50'), findsOneWidget);
    final liste = find.byType(Scrollable).first;
    await t.scrollUntilVisible(find.byKey(const Key('carte-lecon-1')), 300, scrollable: liste);
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('carte-lecon-1')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('retourner')));
    await t.pumpAndSettle();
    expect(find.byType(VersoCarte), findsOneWidget);
    await t.tap(find.byKey(const Key('carte-imprimer')));
    await t.pumpAndSettle();
    expect(find.textContaining('Combien font'), findsOneWidget);
    await t.tap(find.text('Annuler'));
    await t.pumpAndSettle();
  });

  testWidgets('finir un quiz donne la carte de la leçon', (t) async {
    final p = await avec([]);
    final a = contenu.activites.firstWhere((a) => a.num == 34);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranQuiz(activite: a, progres: p, couleur: Colors.blue, clair: Colors.white, contenu: contenu)));
    for (var i = 0; i < a.items.length; i++) {
      await t.pumpAndSettle();
      final bon = find.byKey(Key(a.reponses[i] ? 'quiz-vrai' : 'quiz-faux'));
      await t.ensureVisible(bon);
      await t.pumpAndSettle();
      await t.tap(bon);
      await t.pumpAndSettle();
      await t.ensureVisible(find.byKey(const Key('quiz-suivant')));
      await t.pumpAndSettle();
      await t.tap(find.byKey(const Key('quiz-suivant')));
    }
    await t.pumpAndSettle();
    expect(find.text('Tu gagnes Marianelle !'), findsOneWidget);
    expect(t.widget<RectoCarte>(find.byType(RectoCarte)).metal, Metal.or);
  });

  testWidgets('une équipe complète montre son diplôme et sa note ; un joueur à gagner ouvre sa leçon', (t) async {
    final salle = contenu.salles.firstWhere((s) => s.id == 'citoyennete');
    final [n1, n2, n3] = [for (final a in salle.activites) a.num];
    final p = await avec(['$n1:3', '$n2:3']);
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: EcranEquipe(salle: salle, contenu: contenu, progres: p)));
    await t.pumpAndSettle();
    expect(find.byKey(const Key('equipe-complete')), findsNothing);
    expect(find.text('Capitaine en argent'), findsOneWidget);
    await p.noter(n3, 2);
    await t.pumpAndSettle();
    expect(find.byKey(const Key('equipe-complete')), findsOneWidget);
    expect(find.text('18/20'), findsOneWidget);
    await p.toutEffacer();
    await t.pumpAndSettle();
    await t.ensureVisible(find.byKey(Key('joueur-$n1')));
    await t.pumpAndSettle();
    await t.tap(find.byKey(Key('joueur-$n1')));
    await t.pumpAndSettle();
    expect(find.text('Activité $n1'), findsOneWidget);
  });
}
