import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/widgets/controle_overlay.dart';
import 'package:shared_preferences/shared_preferences.dart';

final clef = GlobalKey<NavigatorState>();

Future<Progres> progresAvec(Map<String, Object> valeurs) async {
  SharedPreferences.setMockInitialValues(valeurs);
  return Progres(await SharedPreferences.getInstance());
}

Future<void> saisir(WidgetTester tester, String code) async {
  for (final c in code.split('')) {
    await tester.tap(find.text(c));
    await tester.pump();
  }
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('la limite atteinte pose l\'écran « temps terminé » par-dessus l\'application', (tester) async {
    final progres = await progresAvec({'parental_limite_min_v1': 15, 'parental_temps_v1': '${DateTime.now().toIso8601String().substring(0, 10)}|900'});
    await tester.pumpWidget(MaterialApp(
      navigatorKey: clef,
      theme: themeRenardeau(),
      builder: (context, child) => ControleOverlay(progres: progres, navigatorKey: clef, child: child!),
      home: const Scaffold(body: Text('Accueil de Renardeau')),
    ));
    await tester.pumpAndSettle();
    expect(find.text('C\'est assez pour aujourd\'hui !'), findsOneWidget);
    expect(find.text('Demander à un adulte'), findsOneWidget);
  });

  testWidgets('un adulte lève la limite avec le bon code, puis l\'application revient', (tester) async {
    final jour = DateTime.now().toIso8601String().substring(0, 10);
    final progres = await progresAvec({'parental_limite_min_v1': 15, 'parental_temps_v1': '$jour|900'});
    await ControleParental(progres).definirCode('2468');
    await tester.pumpWidget(MaterialApp(
      navigatorKey: clef,
      theme: themeRenardeau(),
      builder: (context, child) => ControleOverlay(progres: progres, navigatorKey: clef, child: child!),
      home: const Scaffold(body: Text('Accueil de Renardeau')),
    ));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('limite-adulte')));
    await tester.pumpAndSettle();
    await saisir(tester, '1357');
    expect(find.text('Code incorrect.'), findsOneWidget);
    await tester.tap(find.byKey(const Key('limite-adulte')));
    await tester.pumpAndSettle();
    await saisir(tester, '2468');
    await tester.pumpAndSettle();
    expect(find.text('C\'est assez pour aujourd\'hui !'), findsNothing);
    expect(find.text('Accueil de Renardeau'), findsOneWidget);
  });

  testWidgets('la première ouverture crée le code parent, puis enregistre la limite choisie', (tester) async {
    final progres = await progresAvec({});
    await tester.pumpWidget(MaterialApp(
      theme: themeRenardeau(),
      home: Scaffold(body: Builder(builder: (context) => ElevatedButton(
        onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ControleParentalEcran(progres: progres))),
        child: const Text('ouvrir'),
      ))),
    ));
    await tester.tap(find.text('ouvrir'));
    await tester.pumpAndSettle();
    expect(find.text('Choisis un code parent'), findsOneWidget);
    await saisir(tester, '1122');
    expect(find.text('Confirme le code'), findsOneWidget);
    await saisir(tester, '1122');
    expect(ControleParental(progres).codeDefini, isTrue);
    await tester.tap(find.byKey(const Key('limite-30')));
    await tester.pumpAndSettle();
    expect(ControleParental(progres).limiteMinutes, 30);
  });
}
