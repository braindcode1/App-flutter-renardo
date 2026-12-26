import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/eleves.dart';
import 'package:renardeau/jeux/mon_avatar.dart';

final _acc = File('assets/3d/eleves/accessoires.bin').readAsBytesSync();
final _plus = File('assets/3d/eleves/accessoires-plus.bin').readAsBytesSync();
final _regards = File('assets/3d/eleves/regards.bin').readAsBytesSync();

Uint8List glb(Eleve e, Tenue t, {required bool v12, int age = 0}) {
  final h = habiller(
    File('assets/3d/eleves/${e.id}.bin').readAsBytesSync(),
    e,
    t,
    accessoires: _acc,
    accessoiresPlus: _plus,
    regards: _regards,
    croissance: age,
    portraitV12: v12,
  );
  return Uint8List.fromList([
    ...h.debut,
    ...File('assets/3d/eleves/pull-${t.pull}.bin').readAsBytesSync(),
    ...File('assets/3d/eleves/commun.bin').readAsBytesSync(),
    ...h.fin,
  ]);
}

class G {
  final Uint8List b;
  late final int n;
  late final Map<String, dynamic> j;
  G(this.b) {
    n = ByteData.sublistView(b).getUint32(12, Endian.little);
    j = jsonDecode(utf8.decode(b.sublist(20, 20 + n))) as Map<String, dynamic>;
  }
  List get meshes => j['meshes'] as List;
  Map shape(String name) =>
      meshes.cast<Map>().firstWhere((m) => m['name'] == name);
  Map prim(String name, String material) => (shape(name)['primitives'] as List)
      .cast<Map>()
      .firstWhere((p) => j['materials'][p['material']]['name'] == material);
  Map accessor(int i) => j['accessors'][i] as Map;
  int off(int i) {
    final a = accessor(i);
    final v = j['bufferViews'][a['bufferView']] as Map;
    return 28 +
        n +
        (v['byteOffset'] as int? ?? 0) +
        (a['byteOffset'] as int? ?? 0);
  }

  int stride(int i, int fallback) =>
      j['bufferViews'][accessor(i)['bufferView']]['byteStride'] as int? ??
      fallback;
  List<double> v(int i, int k, int size) => [
    for (var c = 0; c < size; c++)
      ByteData.sublistView(
        b,
      ).getFloat32(off(i) + stride(i, 4 * size) * k + 4 * c, Endian.little),
  ];
  List<int> raw(int i) {
    final a = accessor(i);
    final size = {
      5120: 1,
      5121: 1,
      5122: 2,
      5123: 2,
      5125: 4,
      5126: 4,
    }[a['componentType']]!;
    final width =
        {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]! *
        size;
    if (stride(i, width) == width)
      return Uint8List.sublistView(
        b,
        off(i),
        off(i) + width * (a['count'] as int),
      );
    return [
      for (var k = 0; k < a['count']; k++)
        ...b.sublist(
          off(i) + stride(i, width) * k,
          off(i) + stride(i, width) * k + width,
        ),
    ];
  }
}

void sameTopology(G a, G b, String id) {
  expect(b.j['animations'], a.j['animations'], reason: id);
  expect(b.j['skins'], a.j['skins'], reason: id);
  expect(b.j['nodes'], a.j['nodes'], reason: id);
  expect(b.meshes.length, a.meshes.length, reason: id);
  for (var mi = 0; mi < a.meshes.length; mi++) {
    final am = a.meshes[mi] as Map, bm = b.meshes[mi] as Map;
    expect(bm['extras'], am['extras'], reason: id);
    expect(bm['weights'], am['weights'], reason: id);
    final ap = am['primitives'] as List, bp = bm['primitives'] as List;
    expect(bp.length, ap.length, reason: id);
    for (var pi = 0; pi < ap.length; pi++) {
      final x = ap[pi] as Map, y = bp[pi] as Map;
      expect(
        b.accessor(y['indices'])['count'],
        a.accessor(x['indices'])['count'],
        reason: id,
      );
      expect(b.raw(y['indices']), a.raw(x['indices']), reason: id);
      final xa = x['attributes'] as Map, ya = y['attributes'] as Map;
      expect(ya.keys.toSet(), xa.keys.toSet(), reason: id);
      for (final key in xa.keys) {
        expect(
          b.accessor(ya[key])['count'],
          a.accessor(xa[key])['count'],
          reason: id,
        );
      }
      for (final key in ['JOINTS_0', 'WEIGHTS_0']) {
        if (xa.containsKey(key))
          expect(b.raw(ya[key]), a.raw(xa[key]), reason: id);
      }
      final xt = x['targets'] as List?, yt = y['targets'] as List?;
      expect(yt?.length, xt?.length, reason: id);
      if (xt != null)
        for (var k = 0; k < xt.length; k++) {
          expect(
            b.accessor(yt![k]['POSITION'])['count'],
            a.accessor(xt[k]['POSITION'])['count'],
            reason: id,
          );
        }
    }
  }
}

void main() {
  test(
    'V12 visage mobile opt-in : 28 élèves, aucun sommet/indice/poids/clip changé',
    () {
      for (final e in eleves) {
        final a = G(glb(e, e.tenue, v12: false)),
            b = G(glb(e, e.tenue, v12: true));
        sameTopology(a, b, e.id);
        expect(b.j['animations'] as List, hasLength(18));
        final x = a.prim('Tete', 'Oeil'), y = b.prim('Tete', 'Oeil');
        final xp = a.accessor(x['attributes']['POSITION']),
            yp = b.accessor(y['attributes']['POSITION']);
        double span(Map q, int k) =>
            (q['max'][k] as num).toDouble() - (q['min'][k] as num).toDouble();
        expect(span(yp, 1), lessThan(span(xp, 1)), reason: e.id);
        expect(span(yp, 1) / span(xp, 1), greaterThan(.90), reason: e.id);
        final uv = y['attributes']['TEXCOORD_0'] as int;
        expect(b.v(uv, 10, 2).every((v) => v.isFinite), isTrue, reason: e.id);
        expect(
          b.v(uv, 10, 2)[1],
          closeTo(
            .5 + .90 * (a.v(x['attributes']['TEXCOORD_0'], 10, 2)[1] - .5),
            1e-6,
          ),
          reason: e.id,
        );
        final m0 = a.prim('Bouche', 'Bouche')['attributes']['POSITION'] as int;
        final m1 = b.prim('Bouche', 'Bouche')['attributes']['POSITION'] as int;
        expect(
          (b.v(m1, 14, 3)[1] - b.v(m1, 126, 3)[1]).abs(),
          lessThan((a.v(m0, 14, 3)[1] - a.v(m0, 126, 3)[1]).abs()),
          reason: e.id,
        );
        // Contact au repos : le ruban intérieur se touche, mais chaque
        // phonème articulé peut encore ouvrir la bouche pleinement.
        final lp = b.prim('Bouche', 'Levres');
        final li = lp['attributes']['POSITION'] as int;
        final baseGap = b.v(li, 14, 3)[1] - b.v(li, 154, 3)[1];
        expect(baseGap, inInclusiveRange(-.007, -.002), reason: e.id);
        for (final t in (lp['targets'] as List).take(4)) {
          final ti = (t as Map)['POSITION'] as int;
          final openGap = baseGap + b.v(ti, 14, 3)[1] - b.v(ti, 154, 3)[1];
          expect(openGap, greaterThan(.025), reason: e.id);
        }
        final sk0 = a.prim('Tete', 'Peau')['attributes']['POSITION'] as int;
        final sk1 = b.prim('Tete', 'Peau')['attributes']['POSITION'] as int;
        expect(
          ((b.accessor(sk1)['max'][2] as num) -
                  (a.accessor(sk0)['max'][2] as num))
              .abs(),
          lessThan(.012),
          reason: e.id,
        );
      }
    },
  );
  test(
    'lunettes natives et accessoires: géométrie des montures inchangée, croissance intacte',
    () {
      final lina = eleves.firstWhere((e) => e.id == 'lina');
      for (final t in [
        const Tenue(3, null, true),
        lina.tenue.avec('yeux', (id: 'science', encre: 5)),
      ]) {
        final a = G(glb(lina, t, v12: false)), b = G(glb(lina, t, v12: true));
        sameTopology(a, b, 'lunettes');
        for (final m in a.meshes.cast<Map>()) {
          for (final p in (m['primitives'] as List).cast<Map>()) {
            final mat = a.j['materials'][p['material']]['name'] as String;
            if (mat == 'Lunettes' ||
                (m['name'] as String).startsWith('acc_yeux_')) {
              final q = b.prim(m['name'] as String, mat);
              expect(
                b.raw(q['attributes']['POSITION']),
                a.raw(p['attributes']['POSITION']),
              );
            }
          }
        }
        for (var age = 1; age <= 5; age++) {
          final x = G(glb(lina, t, v12: false, age: age)),
              y = G(glb(lina, t, v12: true, age: age));
          expect(y.j['nodes'], x.j['nodes']);
          expect(y.j['animations'], x.j['animations']);
        }
      }
    },
  );
  test('export Dart 150 clips : pistes binaires identiques en V12 opt-in', () {
    final e = eleves.firstWhere((e) => e.id == 'kenji');
    final tenue = e.tenue;
    Uint8List lire(String id) =>
        File('assets/3d/eleves/$id.bin').readAsBytesSync();
    final parts = [
      lire(e.id),
      lire('pull-${tenue.pull}'),
      lire('commun'),
      lire('accessoires'),
      lire('gestes-avatar'),
      lire('accessoires-plus'),
      lire('gestes-studio'),
      lire('visages-avatar'),
      lire('regards'),
    ];
    final a = G(assembler(e, tenue, parts, croissance: 3, portraitV12: false));
    final b = G(assembler(e, tenue, parts, croissance: 3, portraitV12: true));
    sameTopology(a, b, 'Kenji 150 clips');
    final aa = a.j['animations'] as List, bb = b.j['animations'] as List;
    expect(aa, hasLength(150));
    for (var i = 0; i < aa.length; i++) {
      final s = aa[i]['samplers'] as List, t = bb[i]['samplers'] as List;
      for (var j = 0; j < s.length; j++)
        for (final k in ['input', 'output']) {
          final x = a.raw(s[j][k]), y = b.raw(t[j][k]);
          expect(x.length, y.length, reason: 'clip $i sampler $j');
          for (var n = 0; n < x.length; n++) {
            if (x[n] != y[n]) fail('Clip $i sampler $j $k changed');
          }
        }
    }
    if (Platform.environment['RIKO_MOBILE_EXPORT'] case final f?)
      File(f).writeAsBytesSync(b.b);
  });
}
