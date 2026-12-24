import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/eleves.dart';

Uint8List glb(Eleve e, Tenue t) => Uint8List.fromList([
      ...habiller(File('assets/3d/eleves/${e.id}.bin').readAsBytesSync(), e, t),
      ...File('assets/3d/eleves/pull-${t.pull}.bin').readAsBytesSync(),
      ...File('assets/3d/eleves/commun.bin').readAsBytesSync(),
    ]);

Map<String, dynamic> entete(Uint8List b) => jsonDecode(utf8.decode(b.sublist(20, 20 + ByteData.sublistView(b).getUint32(12, Endian.little)))) as Map<String, dynamic>;

void main() {
  final dossier = Platform.environment['ELEVES']; // pour les portraits (tool/enfants/portraits.cjs), dans la tenue TENUE si elle est donnée

  test('les 25 élèves donnent un fichier 3D complet, avec les 18 gestes', () {
    expect(eleves.length, 25);
    for (final e in eleves) {
      final b = glb(e, e.tenue), d = ByteData.sublistView(b), g = entete(b);
      expect(d.getUint32(8, Endian.little), b.length, reason: e.id);
      expect(d.getUint32(20 + d.getUint32(12, Endian.little), Endian.little), ((g['buffers'] as List).first as Map)['byteLength'], reason: e.id);
      expect((g['animations'] as List).length, 18, reason: e.id);
      if (dossier != null) File('$dossier/${e.id}.glb').writeAsBytesSync(glb(e, Tenue.lire(Platform.environment['TENUE'], e)));
    }
  });

  test('les lunettes et la couleur des cheveux suivent la tenue', () {
    final e = eleves.firstWhere((e) => e.id == 'awa');
    int verres(Tenue t) {
      final g = entete(glb(e, t)), m = (g['materials'] as List).indexWhere((m) => (m as Map)['name'] == 'Lunettes');
      return [for (final x in g['meshes'] as List) ...(x as Map)['primitives'] as List].where((p) => (p as Map)['material'] == m).length;
    }

    expect(verres(const Tenue(0, null, false)), 0);
    expect(verres(const Tenue(0, null, true)), 1);
    List couleur(Tenue t) => ((entete(glb(e, t))['materials'] as List).firstWhere((m) => (m as Map)['name'] == 'Cheveux') as Map)['pbrMetallicRoughness']['baseColorFactor'] as List;
    expect(couleur(const Tenue(0, 4, false)).first, greaterThan(couleur(e.tenue).first as num));
  });

  test('une tenue inconnue ne casse rien', () {
    final e = eleves.first;
    expect(Tenue.lire('3|2|1', e).code, '3|2|1');
    expect(Tenue.lire(null, e).code, e.tenue.code);
    expect(Tenue.lire('99|99|0', e).code, '${e.pull}||0');
  });
}
