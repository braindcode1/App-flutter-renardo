import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/eleves.dart';

import 'portrait_mobile_v12_test.dart' show G, glb;

List<int> _indices(G g, int i) {
  final b = ByteData.sublistView(g.b);
  final a = g.accessor(i), ct = a['componentType'];
  final taille = ct == 5123 ? 2 : 4;
  return [
    for (int k = 0; k < (a['count'] as int); k++)
      taille == 2
          ? b.getUint16(g.off(i) + g.stride(i, taille) * k, Endian.little)
          : b.getUint32(g.off(i) + g.stride(i, taille) * k, Endian.little),
  ];
}

double _orientation(G g, Map p, int a, int b, int c) {
  final pi = p['attributes']['POSITION'] as int,
      ni = p['attributes']['NORMAL'] as int;
  final v = g.v(pi, a, 3), w = g.v(pi, b, 3), x = g.v(pi, c, 3);
  final u = [for (var k = 0; k < 3; k++) w[k] - v[k]];
  final t = [for (var k = 0; k < 3; k++) x[k] - v[k]];
  final n = [
    u[1] * t[2] - u[2] * t[1],
    u[2] * t[0] - u[0] * t[2],
    u[0] * t[1] - u[1] * t[0],
  ];
  final bytes = ByteData.sublistView(g.b);
  var dot = 0.0;
  for (var k = 0; k < 3; k++) {
    for (final i in [a, b, c]) {
      dot += n[k] * bytes.getInt8(g.off(ni) + g.stride(ni, 4) * i + k);
    }
  }
  return dot;
}

void main() {
  test(
    '28 élèves : orientation des lèvres corrigée sans changer les triangles',
    () {
      for (final e in eleves) {
        final raw = G(File('assets/3d/eleves/${e.id}.bin').readAsBytesSync());
        final habille = G(glb(e, e.tenue, v12: false));
        final p0 = raw.prim('Bouche', 'Levres');
        final p1 = habille.prim('Bouche', 'Levres');
        final t0 = _indices(raw, p0['indices']);
        final t1 = _indices(habille, p1['indices']);
        expect(t0.length, t1.length, reason: e.id);
        var retournes = 0;
        for (var j = 0; j < t0.length; j += 3) {
          final a = t0[j], b = t0[j + 1], c = t0[j + 2];
          final dot = _orientation(raw, p0, a, b, c);
          expect(t1[j], a, reason: e.id);
          if (dot < -1e-12) {
            expect(t1[j + 1], c, reason: e.id);
            expect(t1[j + 2], b, reason: e.id);
            retournes++;
          } else {
            expect(t1[j + 1], b, reason: e.id);
            expect(t1[j + 2], c, reason: e.id);
          }
        }
        expect(retournes, 216, reason: e.id);
        expect(habille.j['animations'], raw.j['animations']);
        expect(habille.j['skins'], raw.j['skins']);
      }
    },
  );
}
