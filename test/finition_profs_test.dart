import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/finition_profs.dart';

Map<String, dynamic> entete(Uint8List b) =>
    jsonDecode(
          utf8.decode(
            b.sublist(
              20,
              20 + ByteData.sublistView(b).getUint32(12, Endian.little),
            ),
          ),
        )
        as Map<String, dynamic>;

void main() {
  test('la marque historique préserve chaque avatar et les clips communs', () {
    final dossier = Directory('assets/3d/profs');
    final gestes = File('${dossier.path}/gestes.bin').lengthSync();
    var nombre = 0;
    for (final p in dossier.listSync().whereType<File>()) {
      if (!p.path.endsWith('.bin') ||
          p.path.endsWith('/gestes.bin') ||
          p.path.endsWith('/riko.bin')) {
        continue;
      }
      nombre++;
      final id = p.uri.pathSegments.last.replaceAll('.bin', '');
      final avant = p.readAsBytesSync(),
          apres = marquerProfesseur(avant, id: id);
      final j = entete(apres), base = entete(avant);
      final scene = (j['scenes'] as List)[(j['scene'] as int?) ?? 0] as Map;
      expect(
        (scene['extras'] as Map)['rikoProfHistorique'],
        true,
        reason: p.path,
      );
      expect((scene['extras'] as Map)['rikoProfId'], id);
      expect(j['meshes'], base['meshes']);
      expect(j['animations'], base['animations']);
      expect(j['skins'], base['skins']);
      final h = ByteData.sublistView(apres), a = ByteData.sublistView(avant);
      expect(h.getUint32(8, Endian.little), apres.length + gestes);
      expect(
        apres.sublist(20 + h.getUint32(12, Endian.little)),
        avant.sublist(20 + a.getUint32(12, Endian.little)),
      );
      expect(marquerProfesseur(apres), apres);
    }
    expect(nombre, 25);
  });
}
