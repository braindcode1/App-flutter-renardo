// Une application d'essai : elle lit tous les fichiers embarqués, comme la vraie, et écrit combien elle en a trouvé.
// Lancée sur un téléphone virtuel par .github/workflows/essai-paquet.yml, pour prouver que le paquet de médias est bien lu.
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const SizedBox.expand(child: ColoredBox(color: Color(0xFF2E8B57))));
  // Les fichiers cachés (.gitkeep, vides) ne sont jamais mis dans l'application par Android.
  final tous = [
    for (final f in (await AssetManifest.loadFromAssetBundle(rootBundle)).listAssets())
      if (!f.contains('/.')) f,
  ];
  final absents = <String>[];
  final lus = <String, int>{};
  for (final f in tous) {
    try {
      if ((await rootBundle.load(f)).lengthInBytes == 0) throw StateError('vide');
      rootBundle.evict(f);
      final dossier = f.split('/').take(2).join('/');
      lus[dossier] = (lus[dossier] ?? 0) + 1;
    } catch (_) {
      absents.add(f);
    }
  }
  debugPrint('PAQUET voix ${lus['assets/voix'] ?? 0} 3d ${lus['assets/3d'] ?? 0}');
  debugPrint('PAQUET absents ${absents.length} sur ${tous.length} ${absents.take(5).join(' ')}');
}
