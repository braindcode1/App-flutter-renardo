import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/profs_mobile.dart';

(int, Map<String, dynamic>) entete(Uint8List b) {
  final n = ByteData.sublistView(b).getUint32(12, Endian.little);
  return (
    n,
    jsonDecode(utf8.decode(b.sublist(20, 20 + n))) as Map<String, dynamic>,
  );
}

Uint8List juge(Uint8List source, Uint8List gestes, int n, Map v) {
  final off = (v['byteOffset'] as int? ?? 0) + 28 + n;
  final length = v['byteLength'] as int;
  if (off >= source.length) {
    return Uint8List.sublistView(
      gestes,
      off - source.length,
      off - source.length + length,
    );
  }
  return Uint8List.sublistView(source, off, off + length);
}

void main() {
  test('26 professeurs compressés : rig, maillage et gestes inchangés', () {
    final dir = Directory('assets/3d/profs');
    final gestes = File('${dir.path}/gestes.bin').readAsBytesSync();
    final commun = ouvrirProfsMobile(
      File('assets/3d/profs-mobile/commun.bin').readAsBytesSync(),
    );
    var nombre = 0;
    for (final p in dir.listSync().whereType<File>()) {
      if (!p.path.endsWith('.bin') || p.path.endsWith('/gestes.bin')) continue;
      final nom = p.uri.pathSegments.last;
      final original = p.readAsBytesSync();
      final packed = File('assets/3d/profs-mobile/$nom').readAsBytesSync();
      final mobile = reconstituerProfesseur(packed, commun);
      final (n, a) = entete(original);
      final (m, b) = entete(mobile);
      expect(
        ByteData.sublistView(mobile).getUint32(8, Endian.little),
        mobile.length + gestes.length,
        reason: nom,
      );
      for (final k in ['meshes', 'skins', 'animations', 'nodes']) {
        expect(b[k], a[k], reason: '$nom $k');
      }
      expect((b['animations'] as List).length, 18);
      final oldViews = (a['bufferViews'] as List).cast<Map>();
      final newViews = (b['bufferViews'] as List).cast<Map>();
      final images = {
        for (final i in (a['images'] as List).cast<Map>())
          if (['Image_0', 'Image_1'].contains(i['name'])) i['bufferView'],
      };
      for (var i = 0; i < oldViews.length; i++) {
        final data = juge(original, gestes, n, oldViews[i]),
            nouveau = juge(mobile, gestes, m, newViews[i]);
        if (nom != 'riko.bin' && images.contains(i)) {
          expect(ascii.decode(nouveau.sublist(0, 4)), 'RIFF');
          expect(ascii.decode(nouveau.sublist(8, 12)), 'WEBP');
          expect(
            listEquals(data, nouveau),
            isFalse,
            reason: '$nom atlas studio',
          );
        } else {
          expect(listEquals(data, nouveau), isTrue, reason: '$nom vue $i');
        }
      }
      if (nom == 'riko.bin') expect(listEquals(original, mobile), isTrue);
      nombre++;
    }
    expect(nombre, 26);
  });

  test('pack invalide refusé proprement', () {
    expect(() => ouvrirProfsMobile(Uint8List(7)), throwsFormatException);
    expect(() => ouvrirProfsMobile(Uint8List(12)), throwsFormatException);
    final commun = ouvrirProfsMobile(
      File('assets/3d/profs-mobile/commun.bin').readAsBytesSync(),
    );
    final p = File('assets/3d/profs-mobile/riko.bin').readAsBytesSync();
    p[0] = 0;
    expect(() => reconstituerProfesseur(p, commun), throwsFormatException);
  });
}
