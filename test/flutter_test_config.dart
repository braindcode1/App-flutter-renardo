import 'dart:async';

import 'package:renardeau/data/fetes.dart';

/// Les écrans ne changent pas avec la date du jour : en décembre, les tests passent comme en mars. test/fetes_test.dart
/// rallume les fêtes.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  Fetes.actives = false;
  await testMain();
}
