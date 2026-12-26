import 'dart:convert';
import 'dart:math' as math;
import 'dart:typed_data';

import 'sourcils_indices.dart';

/// Les centres et rayons de l'ellipsoïde oculaire, propres au modèle.
typedef OrbiteAvatar = ({List<double> centre, List<double> rayon});
typedef RegardAvatar = ({List<OrbiteAvatar> orbites, double milieu});

/// Même opération dans tool/serie/regard_avatar.py. Les yeux, paupières et
/// orbites sont traités ensemble : pas d'agrandissement d'un globe isolé.
RegardAvatar adoucirRegard(
  Map<String, dynamic> g,
  Uint8List local,
  String id, {
  bool portraitV12 = false,
}) {
  final b = ByteData.sublistView(local),
      ac = (g['accessors'] as List).cast<Map<String, dynamic>>(),
      bv = (g['bufferViews'] as List).cast<Map<String, dynamic>>();
  final mats = (g['materials'] as List).cast<Map<String, dynamic>>(),
      meshes = (g['meshes'] as List).cast<Map<String, dynamic>>();
  Map<String, dynamic> mesh(String n) =>
      meshes.firstWhere((m) => m['name'] == n);
  List<Map<String, dynamic>> prim(Map<String, dynamic> m) =>
      (m['primitives'] as List).cast<Map<String, dynamic>>();
  int pi(Map<String, dynamic> p) => p['attributes']['POSITION'] as int;
  int off(int i) =>
      (bv[ac[i]['bufferView'] as int]['byteOffset'] as int? ?? 0) +
      (ac[i]['byteOffset'] as int? ?? 0);
  int pas(int i) => bv[ac[i]['bufferView'] as int]['byteStride'] as int? ?? 12;
  int count(int i) => ac[i]['count'] as int;
  List<double> get(int i, int j) => [
    for (var k = 0; k < 3; k++)
      b.getFloat32(off(i) + pas(i) * j + 4 * k, Endian.little),
  ];
  void put(int i, int j, List<double> p) {
    for (var k = 0; k < 3; k++) {
      b.setFloat32(off(i) + pas(i) * j + 4 * k, p[k], Endian.little);
    }
  }

  (List<double>, List<double>) bornes(Iterable<List<double>> ps) {
    final lo = [double.infinity, double.infinity, double.infinity],
        hi = [-double.infinity, -double.infinity, -double.infinity];
    for (final p in ps) {
      for (var k = 0; k < 3; k++) {
        lo[k] = math.min(lo[k], p[k]);
        hi[k] = math.max(hi[k], p[k]);
      }
    }
    return (lo, hi);
  }

  void maj(int i) {
    final (lo, hi) = bornes([for (var j = 0; j < count(i); j++) get(i, j)]);
    ac[i]['min'] = lo;
    ac[i]['max'] = hi;
  }

  double doux(double t) {
    final x = t.clamp(0.0, 1.0);
    return x * x * (3 - 2 * x);
  }

  final tete = mesh('Tete'), yeux = mesh('Paupieres'), bouche = mesh('Bouche');
  final oeil = prim(
        tete,
      ).firstWhere((p) => mats[p['material'] as int]['name'] == 'Oeil'),
      ix = pi(oeil);
  final pp = [for (var j = 0; j < count(ix); j++) get(ix, j)];
  final (lo, hi) = bornes(pp);
  final mid = (lo[0] + hi[0]) / 2;
  final centres = <OrbiteAvatar>[];
  for (final s in [false, true]) {
    final (a, z) = bornes(pp.where((p) => (p[0] > mid) == s));
    centres.add((
      centre: [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2, a[2] + .006],
      rayon: [(z[0] - a[0]) / 2, (z[1] - a[1]) / 2, z[2] - a[2] - .006],
    ));
  }
  final facteurs = portraitV12 ? const [.94, .76, .96] : const [.91, .80, .96];
  void normalAffine(Map<String, dynamic> p, int j, double w) {
    if (!portraitV12) return;
    final i = p['attributes']['NORMAL'] as int;
    if (ac[i]['componentType'] != 5120) return;
    final o =
        off(i) +
        (bv[ac[i]['bufferView'] as int]['byteStride'] as int? ?? 4) * j;
    final n = [
      for (var k = 0; k < 3; k++)
        b.getInt8(o + k) / 127 / (1 + w * (facteurs[k] - 1)),
    ];
    final l = math.sqrt(n.fold<double>(0, (a, v) => a + v * v));
    if (l > 1e-8)
      for (var k = 0; k < 3; k++) {
        b.setInt8(o + k, (n[k] / l * 127).clamp(-127, 127).round());
      }
  }

  int colourOffset(Map<String, dynamic> p, int j) {
    final i = p['attributes']['COLOR_0'] as int;
    return off(i) +
        (bv[ac[i]['bufferView'] as int]['byteStride'] as int? ?? 4) * j;
  }

  List<int> colour(Map<String, dynamic> p, int j) {
    final o = colourOffset(p, j);
    return [for (var k = 0; k < 3; k++) b.getUint8(o + k)];
  }

  final teintOrbites = [List<double>.filled(3, 0), List<double>.filled(3, 0)];
  final echantillons = [0, 0];
  List<double> affine(List<double> p, List<double> c, [double w = 1]) => [
    for (var k = 0; k < 3; k++)
      c[k] + (p[k] - c[k]) * (1 + w * (facteurs[k] - 1)),
  ];
  OrbiteAvatar orbite(List<double> p) => centres[p[0] > mid ? 1 : 0];
  final peau = prim(
        tete,
      ).firstWhere((p) => mats[p['material'] as int]['name'] == 'Peau'),
      ip = pi(peau);
  for (var j = 0; j < count(ip); j++) {
    final p = get(ip, j), o = orbite(p), c = o.centre, r = o.rayon;
    final dx = (p[0] - c[0]) / r[0],
        dy = (p[1] - c[1]) / r[1],
        rad = math.sqrt(dx * dx + dy * dy);
    final w =
        doux((2.1 - rad) / .9) *
        doux((p[2] - (c[2] - .045)) / .045) *
        doux(((p[0] - mid).abs() - .013) / .028);
    if (portraitV12 && rad > 1.12 && rad < 1.65 && p[2] > c[2] - .015) {
      final s = p[0] > mid ? 1 : 0, co = colour(peau, j);
      for (var k = 0; k < 3; k++) {
        teintOrbites[s][k] += co[k];
      }
      echantillons[s]++;
    }
    if (w > 0) {
      normalAffine(peau, j, w);
      put(ip, j, affine(p, c, w));
    }
  }
  maj(ip);
  if (portraitV12)
    for (var s = 0; s < 2; s++) {
      if (echantillons[s] > 0)
        for (var k = 0; k < 3; k++) {
          teintOrbites[s][k] /= echantillons[s];
        }
    }
  for (final p in [oeil, ...prim(yeux)]) {
    final i = pi(p),
        type = mats[p['material'] as int]['name'],
        orig =
            ((p['targets'] as List?)?.firstOrNull as Map?)?['POSITION'] as int?;
    final ref = <(bool, bool), List<double>>{};
    final peauPaupiere = <int>{};
    if (portraitV12 && type == 'Paupiere') {
      // Runs of the original 22x9 upper-lid grid or 22x8 lower rim. Keep
      // eyelash and tear-duct colors untouched, without altering indices.
      var start = 0;
      while (start < count(i)) {
        final co = colour(p, start);
        var end = start + 1;
        while (end < count(i) &&
            List.generate(
              3,
              (k) => colour(p, end)[k] == co[k],
            ).every((x) => x)) {
          end++;
        }
        if (end - start == 198 || end - start == 176)
          for (var j = start; j < end; j++) {
            peauPaupiere.add(j);
          }
        start = end;
      }
    }
    if (type == 'Reflet') {
      for (final s in [false, true]) {
        for (final haut in [false, true]) {
          final q = [for (var j = 0; j < count(i); j++) get(i, j)]
              .where(
                (p) =>
                    (p[0] > mid) == s &&
                    (p[1] > centres[s ? 1 : 0].centre[1]) == haut,
              )
              .toList();
          if (q.isNotEmpty)
            ref[(s, haut)] = [
              for (var k = 0; k < 3; k++)
                q.fold<double>(0, (v, p) => v + p[k]) / q.length,
            ];
        }
      }
    }
    for (var j = 0; j < count(i); j++) {
      final a = get(i, j), o = orbite(a), c = o.centre, r = o.rayon;
      var aa = a.toList();
      if (type == 'Reflet') {
        final cr = ref[(a[0] > mid, a[1] > c[1])]!;
        aa = [for (var k = 0; k < 3; k++) cr[k] + .55 * (a[k] - cr[k])];
      }
      var p0 = affine(aa, c);
      if (orig != null) {
        final d = get(orig, j);
        var p1 = affine([for (var k = 0; k < 3; k++) a[k] + d[k]], c);
        if (type == 'Paupiere' && d[1].abs() > .014 && a[1] > c[1] - .015) {
          final uy = (a[1] - c[1]) / r[1],
              uz = (a[2] - c[2]) / r[2],
              vy = (a[1] + d[1] - c[1]) / r[1],
              vz = (a[2] + d[2] - c[2]) / r[2];
          final theta = math.atan2(uy, uz),
              end = math.atan2(vy, vz),
              diff = math.atan2(math.sin(end - theta), math.cos(end - theta)),
              rr = math.sqrt(uy * uy + uz * uz),
              angle = theta + .025 * diff;
          p0 = affine([
            a[0] + .025 * d[0],
            c[1] + r[1] * rr * math.sin(angle),
            c[2] + r[2] * rr * math.cos(angle),
          ], c);
        }
        if (type == 'Paupiere' && d[1].abs() > .014) {
          final u = (p1[0] - c[0]) / (r[0] * facteurs[0]),
              v = (p1[1] - c[1]) / (r[1] * facteurs[1]);
          if (u * u + v * v < 1) {
            p1[2] = math.max(
              p1[2],
              c[2] + r[2] * facteurs[2] * math.sqrt(1 - u * u - v * v) + .004,
            );
          }
        }
        if (type == 'Reflet') {
          p1 = affine([for (var k = 0; k < 3; k++) aa[k] + d[k]], c);
          p1[2] = math.min(p1[2], c[2] - .015);
        }
        put(orig, j, [for (var k = 0; k < 3; k++) p1[k] - p0[k]]);
      }
      normalAffine(p, j, 1);
      if (peauPaupiere.contains(j)) {
        final s = a[0] > mid ? 1 : 0;
        if (echantillons[s] > 0) {
          final co = colour(p, j), o = colourOffset(p, j);
          for (var k = 0; k < 3; k++) {
            b.setUint8(
              o + k,
              (.78 * co[k] + .22 * teintOrbites[s][k]).clamp(0, 255).round(),
            );
          }
        }
      }
      put(i, j, p0);
    }
    if (portraitV12 && type == 'Oeil') {
      // Compensate vertical globe compression in UV space so the iris
      // retains a near-circular silhouette; no texture or vertex rebuilt.
      final u = p['attributes']['TEXCOORD_0'] as int;
      if (ac[u]['componentType'] == 5126) {
        final st = bv[ac[u]['bufferView'] as int]['byteStride'] as int? ?? 8;
        for (var j = 0; j < count(u); j++) {
          final o = off(u) + st * j + 4, v = b.getFloat32(o, Endian.little);
          b.setFloat32(o, .5 + .90 * (v - .5), Endian.little);
        }
      }
    }
    maj(i);
    if (orig != null) maj(orig);
  }
  final cheveux = prim(
        tete,
      ).firstWhere((p) => mats[p['material'] as int]['name'] == 'Cheveux'),
      ih = pi(cheveux);
  for (final groupe in sourcilsIndices[id] ?? const <List<int>>[]) {
    for (final j in groupe) {
      final a = get(ih, j);
      a[1] -= portraitV12 ? .017 : .013;
      put(ih, j, a);
    }
  }
  maj(ih);
  final all = [
    for (final p in prim(bouche))
      for (var j = 0; j < count(pi(p)); j++) get(pi(p), j),
  ];
  final (bl, bh) = bornes(all);
  final cx = (bl[0] + bh[0]) / 2, rx = math.max(.001, (bh[0] - bl[0]) / 2);
  List<double> sourire(List<double> p) {
    final k = ((p[0] - cx).abs() / rx).clamp(0.0, 1.0);
    return [cx + .90 * (p[0] - cx), p[1] - .008 * k * k, p[2]];
  }

  for (final p in prim(bouche)) {
    final i = pi(p),
        ts = [for (final t in p['targets'] as List) t['POSITION'] as int];
    for (var j = 0; j < count(i); j++) {
      final a = get(i, j), aa = sourire(a);
      for (final x in ts) {
        final d = get(x, j),
            dest = sourire([for (var k = 0; k < 3; k++) a[k] + d[k]]);
        put(x, j, [for (var k = 0; k < 3; k++) dest[k] - aa[k]]);
      }
      put(i, j, aa);
    }
    maj(i);
    for (final x in ts) {
      maj(x);
    }
  }
  for (final m in mats) {
    if (m['name'] == 'Oeil') {
      (m['pbrMetallicRoughness'] as Map<String, dynamic>).addAll(
        <String, dynamic>{
          'roughnessFactor': .37,
          'baseColorFactor': [.83, .82, .79, 1.0],
        },
      );
    }
    if (m['name'] == 'Reflet') {
      (m['pbrMetallicRoughness'] as Map<String, dynamic>).addAll(
        <String, dynamic>{
          'roughnessFactor': .62,
          'baseColorFactor': [.75, .73, .68, 1.0],
        },
      );
      m['emissiveFactor'] = [.18, .18, .18];
    }
  }
  return (
    orbites: [
      for (final o in centres)
        (
          centre: o.centre,
          rayon: [for (var k = 0; k < 3; k++) o.rayon[k] * facteurs[k]],
        ),
    ],
    milieu: mid,
  );
}

/// Charge la nouvelle texture de l'iris depuis le petit paquet partagé.
Uint8List irisAvatar(Uint8List paquet, String id) {
  final n = ByteData.sublistView(paquet).getUint32(0, Endian.little);
  final carte =
      jsonDecode(utf8.decode(Uint8List.sublistView(paquet, 4, 4 + n)))
          as Map<String, dynamic>;
  final place = carte[id] as List,
      off = 4 + n + (place[0] as int),
      long = place[1] as int;
  return Uint8List.sublistView(paquet, off, off + long);
}

/// Rotation de chaque globe sur son ellipsoïde : les iris suivent naturellement
/// le regard et le blanc ne glisse pas sur une texture plate.
List<double> tournerRegard(List<double> p, RegardAvatar regard, int direction) {
  final o = regard.orbites[p[0] > regard.milieu ? 1 : 0],
      c = o.centre,
      r = o.rayon;
  final x = (p[0] - c[0]) / r[0],
      y = (p[1] - c[1]) / r[1],
      z = (p[2] - c[2]) / r[2];
  final a = direction < 2
      ? (direction == 0 ? .10 : -.10)
      : (direction == 2 ? .075 : -.075);
  final cos = math.cos(a), sin = math.sin(a);
  final q = direction < 2
      ? [x * cos + z * sin, y, z * cos - x * sin]
      : [x, y * cos + z * sin, z * cos - y * sin];
  return [for (var k = 0; k < 3; k++) c[k] + r[k] * q[k] - p[k]];
}
