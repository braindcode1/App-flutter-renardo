import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Une tablette : le petit côté de l'écran fait au moins 600 points.
bool estTablette(BuildContext context) => MediaQuery.sizeOf(context).shortestSide >= 600;

/// Une tablette couchée : le menu passe sur le côté.
bool tabletteCouchee(BuildContext context) {
  final s = MediaQuery.sizeOf(context);
  return s.shortestSide >= 600 && s.width > s.height;
}

/// Un téléphone reste debout ; une tablette tourne comme on veut.
Future<void> orientationNormale() {
  final v = WidgetsBinding.instance.platformDispatcher.implicitView;
  final tablette = v != null && v.display.size.shortestSide / v.display.devicePixelRatio >= 600;
  return SystemChrome.setPreferredOrientations(tablette ? const [] : const [DeviceOrientation.portraitUp]);
}

/// Les textes un peu plus grands sur tablette, en plus du réglage choisi dans le téléphone.
class TexteTablette extends StatelessWidget {
  const TexteTablette({super.key, required this.child});
  final Widget child;
  static const agrandi = 1.18;

  @override
  Widget build(BuildContext context) {
    final m = MediaQuery.of(context);
    return MediaQuery(
      data: estTablette(context) ? m.copyWith(textScaler: TextScaler.linear(m.textScaler.scale(16) / 16 * agrandi)) : m,
      child: child,
    );
  }
}

/// Une page de lecture : au centre, jamais plus large que [largeur]. Sans effet sur téléphone.
class Colonne extends StatelessWidget {
  const Colonne({super.key, required this.child, this.largeur = 860});
  final Widget child;
  final double largeur;

  @override
  Widget build(BuildContext context) => Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(constraints: BoxConstraints(maxWidth: largeur), child: child),
      );
}
