import 'package:flutter/services.dart' show appFlavor;

/// Les deux versions de l'application, construites depuis le même code (`--flavor`, voir README) :
/// - `internet` : les vidéos de cours viennent du site au premier appui ;
/// - `horsligne` : les vidéos de cours sont dans l'application, qui ne se connecte jamais.
class Version {
  Version._();
  static const nom = String.fromEnvironment('APP_VERSION', defaultValue: '1.20.1');
  static bool horsLigne = appFlavor == 'horsligne';
}
