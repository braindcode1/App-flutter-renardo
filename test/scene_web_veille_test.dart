import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/widgets/scene_web.dart';

void main() {
  testWidgets('la scène ne dessine que si son écran et l’application sont actifs', (t) async {
    final avant = SceneWeb.actif;
    SceneWeb.actif = false;
    addTearDown(() => SceneWeb.actif = avant);
    t.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    addTearDown(() => t.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed));
    final scene = ControleurScene('aventure');
    Widget page(bool visible) => MaterialApp(
          home: TickerMode(
            enabled: visible,
            child: SceneWeb(controleur: scene, adresse: (s) => s.adresseAventure(), repli: const SizedBox()),
          ),
        );
    await t.pumpWidget(page(true));
    expect(scene.enVeille, isFalse);
    t.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
    await t.pump();
    expect(scene.enVeille, isTrue);
    await t.pumpWidget(page(false));
    t.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await t.pump();
    expect(scene.enVeille, isTrue, reason: 'une scène cachée reste endormie au retour de l’application');
    await t.pumpWidget(page(true));
    expect(scene.enVeille, isFalse);
    await t.pumpWidget(const SizedBox());
  });
}
