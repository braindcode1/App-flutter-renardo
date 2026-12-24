import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/app/theme.dart';
import 'package:renardeau/data/controle_parental.dart';
import 'package:renardeau/data/profils.dart';
import 'package:renardeau/data/progres.dart';
import 'package:renardeau/ecrans/controle_parental.dart';
import 'package:renardeau/ecrans/enfants.dart';
import 'package:renardeau/widgets/controle_overlay.dart';
import 'package:renardeau/widgets/voix.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<Progres> progresAvec(Map<String, Object> valeurs) async {
  SharedPreferences.setMockInitialValues(valeurs);
  return Progres(await SharedPreferences.getInstance());
}

Future<void> saisir(WidgetTester t, String code) async {
  for (final c in code.split('')) {
    await t.tap(find.text(c));
    await t.pump();
  }
  await t.pumpAndSettle();
}

/// Répond à la multiplication de la porte parentale.
Future<void> porte(WidgetTester t) async {
  final question = t.widgetList<Text>(find.byType(Text)).map((x) => x.data ?? '').firstWhere((x) => x.startsWith('Combien font'));
  final n = RegExp(r'\d+').allMatches(question).map((m) => int.parse(m[0]!)).toList();
  await t.enterText(find.byKey(const Key('porte-reponse')), '${n[0] * n[1]}');
  await t.tap(find.text('Valider'));
  await t.pumpAndSettle();
}

void main() {
  setUpAll(() => Voix.disponible = false);
  final fini = 'C\'est fini pour aujourd\'hui !';
  Map<String, Object> limite(int secondes) => {'parental_limite_min_v1': 15, 'parental_temps_v1': '${ControleParental.jourDuJour()}|$secondes'};

  Future<void> application(WidgetTester t, Progres p) async {
    final clef = GlobalKey<NavigatorState>();
    await t.pumpWidget(MaterialApp(
      theme: themeRenardeau(),
      navigatorKey: clef,
      builder: (context, child) => ControleOverlay(progres: p, navigatorKey: clef, child: child!),
      home: Scaffold(body: Builder(builder: (context) => TextButton(onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const Scaffold(body: Text('Une leçon')))), child: const Text('Accueil')))),
    ));
    await t.pumpAndSettle();
  }

  testWidgets('la limite ferme la leçon et bloque le retour ; un mauvais code ne l\'ouvre pas', (t) async {
    final p = await progresAvec(limite(600));
    await ControleParental(p).definirCode('2468');
    await application(t, p);
    await t.tap(find.text('Accueil'));
    await t.pumpAndSettle();
    expect(find.text('Une leçon'), findsOneWidget);
    await ControleParental(p).ajouterTemps(300);
    p.rafraichir();
    await t.pumpAndSettle();
    expect(find.text(fini), findsOneWidget);
    expect(find.text('Une leçon', skipOffstage: false), findsNothing);
    await t.binding.handlePopRoute();
    await t.pumpAndSettle();
    expect(find.text(fini), findsOneWidget);

    await t.tap(find.byKey(const Key('limite-adulte')));
    await t.pumpAndSettle();
    await saisir(t, '1357');
    expect(find.text('Ce n\'est pas le bon code.'), findsOneWidget);
    await saisir(t, '2468');
    await t.tap(find.byKey(const Key('donner-15')));
    await t.pumpAndSettle();
    expect(find.text(fini), findsNothing);
    expect(find.text('Accueil'), findsOneWidget);
    expect(ControleParental(p).resteSec, 900);
  });

  testWidgets('l\'enfant est prévenu deux minutes avant la fin', (t) async {
    final p = await progresAvec(limite(800));
    await application(t, p);
    await t.pump(const Duration(seconds: 15));
    await t.pump();
    expect(find.textContaining('Encore deux minutes'), findsOneWidget);
    await t.pumpWidget(const SizedBox());
  });

  testWidgets('le code se crée après la porte parentale, puis la limite se règle', (t) async {
    final p = await progresAvec({});
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: ControleParentalEcran(progres: p)));
    await t.pumpAndSettle();
    expect(find.text('Choisissez un code parent'), findsNothing);
    await porte(t);
    await saisir(t, '1122');
    await saisir(t, '1123');
    expect(find.text('Les deux codes sont différents.'), findsOneWidget);
    await saisir(t, '1122');
    await saisir(t, '1122');
    await t.tap(find.byKey(const Key('limite-30')));
    await t.pumpAndSettle();
    expect(ControleParental(p).limiteMinutes, 30);
    expect(ControleParental(p).codeDefini, isTrue);
  });

  testWidgets('avec une limite, changer d\'enfant demande le code', (t) async {
    final p = await progresAvec({'surnom_v1': 'Léo', 'parental_limite_min_v1': 30});
    await p.ajouterProfil('Zoé');
    await ControleParental(p).definirCode('2468');
    await t.pumpWidget(MaterialApp(theme: themeRenardeau(), home: Scaffold(body: Builder(builder: (c) => TextButton(onPressed: () => changerEnfant(c, p), child: const Text('changer'))))));
    await t.tap(find.text('changer'));
    await t.pumpAndSettle();
    await t.tap(find.byKey(const Key('joueur-1')));
    await t.pumpAndSettle();
    expect(p.surnom, 'Léo');
    await saisir(t, '2468');
    expect(p.surnom, 'Zoé');
  });
}
