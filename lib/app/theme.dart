import 'package:flutter/material.dart';

/// Couleurs de la charte Renardeau (site des Ateliers de Renardeau).
abstract final class Couleurs {
  static const creme = Color(0xFFFFF8EC);
  static const orange = Color(0xFFE8731A);
  static const orangeClair = Color(0xFFFFE7D1);
  static const encre = Color(0xFF23324A);
  static const sapin = Color(0xFF1F5B45);
  static const noel = Color(0xFFB3262E);
  static const or = Color(0xFFF2B33D);
  static const bleu = Color(0xFF2864B7);
  static const vert = Color(0xFF2E8B57);
  static const violet = Color(0xFF7754BC);
  static const rouge = Color(0xFFC0392B);
  static const papier = Color(0xFFFFF0C2);
}

Color couleurHex(String hex) => Color(int.parse('FF${hex.replaceFirst('#', '')}', radix: 16));

ThemeData themeRenardeau() {
  final base = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(seedColor: Couleurs.orange, primary: Couleurs.orange, secondary: Couleurs.sapin, surface: Couleurs.creme),
    scaffoldBackgroundColor: Couleurs.creme,
    fontFamily: 'Nunito',
  );
  const titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Couleurs.encre, height: 1.1);
  return base.copyWith(
    textTheme: base.textTheme
        .apply(bodyColor: Couleurs.encre, displayColor: Couleurs.encre)
        .copyWith(
          headlineLarge: titre.copyWith(fontSize: 34),
          headlineMedium: titre.copyWith(fontSize: 28),
          headlineSmall: titre.copyWith(fontSize: 23),
          titleLarge: titre.copyWith(fontSize: 20),
          titleMedium: titre.copyWith(fontSize: 17, fontWeight: FontWeight.w700),
          bodyLarge: const TextStyle(fontFamily: 'Nunito', fontSize: 17, height: 1.5, fontWeight: FontWeight.w600, color: Couleurs.encre),
          bodyMedium: const TextStyle(fontFamily: 'Nunito', fontSize: 15.5, height: 1.45, fontWeight: FontWeight.w600, color: Couleurs.encre),
        ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Couleurs.creme,
      foregroundColor: Couleurs.encre,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Couleurs.encre),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: Couleurs.orange,
        foregroundColor: Colors.white,
        minimumSize: const Size(48, 54),
        textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: Colors.white,
      indicatorColor: Couleurs.orangeClair,
      labelTextStyle: WidgetStateProperty.resolveWith(
        (s) => TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 13, color: s.contains(WidgetState.selected) ? Couleurs.orange : Couleurs.encre),
      ),
    ),
  );
}
