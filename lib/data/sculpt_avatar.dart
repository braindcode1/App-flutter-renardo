import 'dart:math' as math;
import 'dart:typed_data';

double _g(double x) => math.exp(-x * x);
double _s(double x) {
  final t = x.clamp(0.0, 1.0);
  return t * t * (3 - 2 * t);
}

/// Relief continu de la peau : préserve la topologie, le rig et les identités.
List<double> _forme(
  List<double> p,
  double cx,
  double cy, {
  double joueAmp = .020,
  double nezAmp = .036,
}) {
  final x = p[0], y = p[1], z = p[2], dx = x - cx, tip = cy + .068;
  final front = _s((z - .16) / .14);
  final bas = _g((y - (cy - .065)) / .077) * front;
  var xx = x - dx * .085 * bas, yy = y - .022 * bas;
  final joue =
      _g((dx.abs() - .145) / .058) * _g((y - (tip - .014)) / .053) * front;
  final av = _s((z - .265) / .065);
  final bridge = _g(dx / .031) * _g((y - (tip + .052)) / .067) * av;
  final bout = _g(dx / .041) * _g((y - tip) / .035) * av;
  final aile =
      _g((dx.abs() - .040) / .020) * _g((y - (tip - .023)) / .023) * av;
  final narine =
      _g((dx.abs() - .020) / .0105) * _g((y - (tip - .031)) / .010) * av;
  final side = dx < 0 ? -1 : 1;
  xx += side * .009 * aile;
  final bouche = _g((y - cy) / .045) * _g(dx / .11) * front;
  final coin = math.min(1.0, dx.abs() / .08);
  yy -= .009 * coin * coin * bouche;
  final oreille =
      _g((dx.abs() - .302) / .029) *
      _g((y - (cy + .106)) / .055) *
      _g((z - .045) / .060);
  final conque =
      _g((dx.abs() - .304) / .020) *
      _g((y - (cy + .112)) / .027) *
      _g((z - .044) / .043);
  final zz =
      z +
      joueAmp * joue +
      .021 * bridge +
      nezAmp * bout +
      .013 * aile -
      .008 * narine +
      .007 * oreille -
      .013 * conque;
  xx += side * .008 * oreille;
  return [xx, yy, zz];
}

List<double> _cross(List<double> a, List<double> b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/// Même sculpture que tool/serie/sculpt_avatar.py (export bibliothèque).
/// Les cibles de morphing de la bouche suivent la déformation de base.
void sculptureAvatar(
  Map<String, dynamic> g,
  Uint8List local,
  double cx,
  double cy, {
  bool portraitV12 = false,
}) {
  final b = ByteData.sublistView(local);
  final ac = (g['accessors'] as List).cast<Map<String, dynamic>>();
  final bv = (g['bufferViews'] as List).cast<Map<String, dynamic>>();
  final meshes = (g['meshes'] as List).cast<Map<String, dynamic>>();
  final mats = (g['materials'] as List).cast<Map<String, dynamic>>();
  List<Map<String, dynamic>> prim(String nom) =>
      (meshes.firstWhere((m) => m['name'] == nom)['primitives'] as List)
          .cast<Map<String, dynamic>>();
  String mat(Map<String, dynamic> p) =>
      mats[p['material'] as int]['name'] as String;
  final lunettes =
      prim('Tete').any((p) => mat(p) == 'Lunettes') ||
      meshes.any((m) => (m['name'] as String? ?? '').startsWith('acc_yeux_'));
  List<double> forme(List<double> p) => _forme(
    p,
    cx,
    cy,
    joueAmp: portraitV12 ? (lunettes ? .012 : .024) : .020,
    nezAmp: portraitV12 ? (lunettes ? .029 : .039) : .036,
  );
  int attr(Map<String, dynamic> p, String key) =>
      (p['attributes'] as Map)[key] as int;
  Map<String, dynamic> view(int i) => bv[ac[i]['bufferView'] as int];
  int offset(int i) =>
      (view(i)['byteOffset'] as int? ?? 0) + (ac[i]['byteOffset'] as int? ?? 0);
  int stride(int i, int def) => view(i)['byteStride'] as int? ?? def;
  int count(int i) => ac[i]['count'] as int;
  int address(int i, int j, int def) => offset(i) + stride(i, def) * j;
  List<double> get(int i, int j) => [
    for (var k = 0; k < 3; k++)
      b.getFloat32(address(i, j, 12) + 4 * k, Endian.little),
  ];
  void put(int i, int j, List<double> p) {
    final o = address(i, j, 12);
    for (var k = 0; k < 3; k++) {
      b.setFloat32(o + 4 * k, p[k], Endian.little);
    }
  }

  void bounds(int i) {
    final lo = List<double>.filled(3, double.infinity),
        hi = List<double>.filled(3, -double.infinity);
    for (var j = 0; j < count(i); j++) {
      final p = get(i, j);
      for (var k = 0; k < 3; k++) {
        lo[k] = math.min(lo[k], p[k]);
        hi[k] = math.max(hi[k], p[k]);
      }
    }
    ac[i]['min'] = lo;
    ac[i]['max'] = hi;
  }

  void normal(int i, int j, List<double> p) {
    if (ac[i]['componentType'] != 5120) return;
    final o = address(i, j, 4);
    final n = [for (var k = 0; k < 3; k++) b.getInt8(o + k) / 127];
    const eps = .0007;
    final columns = <List<double>>[];
    for (var k = 0; k < 3; k++) {
      final a = p.toList(), c = p.toList();
      a[k] += eps;
      c[k] -= eps;
      final fa = forme(a), fc = forme(c);
      columns.add([for (var l = 0; l < 3; l++) (fa[l] - fc[l]) / (2 * eps)]);
    }
    final cof = [
      _cross(columns[1], columns[2]),
      _cross(columns[2], columns[0]),
      _cross(columns[0], columns[1]),
    ];
    final q = [
      for (var k = 0; k < 3; k++)
        n[0] * cof[0][k] + n[1] * cof[1][k] + n[2] * cof[2][k],
    ];
    final len = math.sqrt(q.fold<double>(0, (sum, x) => sum + x * x));
    if (len > 1e-8) {
      for (var k = 0; k < 3; k++) {
        b.setInt8(o + k, (q[k] / len * 127).clamp(-127, 127).round());
      }
    }
  }

  List<int> colour(int i, int j) {
    final o = address(i, j, 4);
    return [for (var k = 0; k < 3; k++) b.getUint8(o + k)];
  }

  void saveColour(int i, int j, List<double> q) {
    final o = address(i, j, 4);
    for (var k = 0; k < 3; k++) {
      b.setUint8(o + k, q[k].clamp(0, 255).round());
    }
  }

  // Les deux rubans de lèvres sont construits indépendamment. Le ruban
  // supérieur historique avait ses faces orientées à l'envers, ce qui créait
  // une ligne noire sous un éclairage physique (notamment en export Blender).
  // Réorienter chaque triangle à partir de sa normale de sommet; ne changer
  // ni les sommets, ni les poids, ni les cibles morphs. Idempotent.
  void orienterLevres(Map<String, dynamic> p, int pi, int ni) {
    final ii = p['indices'] as int;
    final type = ac[ii]['componentType'] as int;
    if (type != 5123 && type != 5125) return;
    if (ac[ni]['componentType'] != 5120) return;
    final taille = type == 5123 ? 2 : 4;
    int index(int j) {
      final o = address(ii, j, taille);
      return taille == 2
          ? b.getUint16(o, Endian.little)
          : b.getUint32(o, Endian.little);
    }

    void mettre(int j, int v) {
      final o = address(ii, j, taille);
      if (taille == 2) {
        b.setUint16(o, v, Endian.little);
      } else {
        b.setUint32(o, v, Endian.little);
      }
    }

    for (var j = 0; j + 2 < count(ii); j += 3) {
      final ia = index(j), ib = index(j + 1), ic = index(j + 2);
      final a = get(pi, ia), v = get(pi, ib), w = get(pi, ic);
      final n = _cross(
        [for (var k = 0; k < 3; k++) v[k] - a[k]],
        [for (var k = 0; k < 3; k++) w[k] - a[k]],
      );
      var dot = 0.0;
      for (var k = 0; k < 3; k++) {
        dot +=
            n[k] *
            (b.getInt8(address(ni, ia, 4) + k) +
                b.getInt8(address(ni, ib, 4) + k) +
                b.getInt8(address(ni, ic, 4) + k));
      }
      if (dot < -1e-12) {
        mettre(j + 1, ic);
        mettre(j + 2, ib);
      }
    }
  }

  final peau = prim('Tete').firstWhere((p) => mat(p) == 'Peau');
  final i = attr(peau, 'POSITION'),
      ni = attr(peau, 'NORMAL'),
      ci = attr(peau, 'COLOR_0');
  final sum = [0.0, 0.0, 0.0];
  var samples = 0;
  for (var j = 0; j < count(i); j++) {
    final p = get(i, j);
    if ((p[0] - cx).abs() > .085 &&
        (p[0] - cx).abs() < .13 &&
        (p[1] - cy).abs() < .045 &&
        p[2] > .26) {
      final c = colour(ci, j);
      for (var k = 0; k < 3; k++) {
        sum[k] += c[k];
      }
      samples++;
    }
  }
  final mean = samples > 0
      ? [for (final s in sum) s / samples]
      : [120.0, 70.0, 43.0];
  for (var j = 0; j < count(i); j++) {
    final p = get(i, j), q = forme(p);
    if ([
      for (var k = 0; k < 3; k++) (p[k] - q[k]).abs(),
    ].any((v) => v > 1e-5)) {
      normal(ni, j, p);
      put(i, j, q);
    }
    final x = p[0],
        y = p[1],
        z = p[2],
        dx = x - cx,
        tip = cy + .068,
        av = _s((z - .265) / .065);
    final narine =
        _g((dx.abs() - .020) / .0115) * _g((y - (tip - .031)) / .011) * av;
    final relief = _g(dx / .041) * _g((y - tip) / .032) * av;
    final joue =
        _g((dx.abs() - .145) / .058) *
        _g((y - (tip - .014)) / .053) *
        _s((z - .16) / .14);
    final conque =
        _g((dx.abs() - .304) / .020) *
        _g((y - (cy + .112)) / .027) *
        _g((z - .044) / .043);
    final co = colour(ci, j),
        grain =
            .006 *
            math.sin(161 * x + 83 * y + 77 * z) *
            math.sin(79 * x - 112 * y + 101 * z);
    final facteur = 1 - .14 * narine + .025 * relief - .09 * conque + grain;
    saveColour(ci, j, [
      for (var k = 0; k < 3; k++)
        co[k] * facteur * (1 + joue * [.018, -.012, -.018][k]),
    ]);
  }
  bounds(i);
  List<double> levres(List<double> p) {
    final q = forme(p);
    final k = math.min(1.0, (p[0] - cx).abs() / .075);
    q[1] -= .011 * k * k;
    return q;
  }

  for (final p in prim('Bouche')) {
    final i = attr(p, 'POSITION'),
        ni = attr(p, 'NORMAL'),
        ci = attr(p, 'COLOR_0');
    final ts = [
      for (final t in p['targets'] as List) (t as Map)['POSITION'] as int,
    ];
    final n = count(i), type = mat(p);
    if (type == 'Levres') orienterLevres(p, i, ni);
    final poses = [for (var j = 0; j < n; j++) levres(get(i, j))];
    final neutre = List<double>.filled(n, 0),
        volume = List<double>.filled(n, 0);
    if (portraitV12 && type == 'Bouche' && n == 420) {
      for (var j = 0; j < 140; j++) {
        final k = j % 28, mid = (poses[k][1] + poses[112 + k][1]) / 2;
        neutre[j] = .48 * (mid - poses[j][1]);
      }
    } else if (portraitV12 && type == 'Levres' && n == 280) {
      for (var j = 0; j < n; j++) {
        final k = j % 28,
            row = (j % 140) ~/ 28,
            half = j ~/ 140,
            mid = (poses[k][1] + poses[140 + k][1]) / 2;
        neutre[j] =
            .48 *
            (mid - poses[half * 140 + k][1]) *
            const [1.0, .82, .58, .32, .10][row];
        volume[j] =
            const [.0010, .0016, .0019, .0008, 0.0][row] *
            math.pow(math.sin(math.pi * k / 27), .6).toDouble();
      }
    }
    for (var j = 0; j < n; j++) {
      final a = get(i, j), aa = poses[j];
      aa[1] += neutre[j];
      aa[2] += volume[j];
      // Contact labial au repos, en repère GLB (0,87 / 0,6).
      // Les quatre endpoints de parole ci-dessous ne reçoivent PAS ce
      // correctif, leurs deltas sont recalculés depuis ce nouveau repos.
      if (portraitV12 && n == 280 && type == 'Levres') {
        final t = (j % 28) / 27.0, row = (j % 140) ~/ 28, half = j ~/ 140;
        final gate = math
            .pow(math.max(0, math.sin(math.pi * t)), .75)
            .toDouble();
        final centre = .0071 * gate * (.92 + .08 * math.cos(2 * math.pi * t));
        final wave =
            .0010 *
            gate *
            (.50 * math.cos(5 * math.pi * (t - .5)) +
                .17 * math.sin(3 * math.pi * t));
        const scale = .87 / .6;
        aa[1] +=
            scale *
            ((half == 0 ? -1 : 1) *
                    centre *
                    const [.50, .21, .03, 0.0, 0.0][row] +
                wave * const [1.0, .60, .25, .06, 0.0][row]);
        if (half == 1) {
          aa[2] += scale * .0019 * gate * const [.85, 1.0, .72, .24, 0.0][row];
          aa[1] -= scale * .0010 * gate * const [0.0, .26, .78, .45, 0.0][row];
        } else {
          aa[2] += scale * .00055 * gate * const [.50, 1.0, .60, .10, 0.0][row];
        }
      } else if (portraitV12 && n == 420 && type == 'Bouche' && j < 140) {
        final gate = math
            .pow(math.max(0, math.sin(math.pi * (j % 28) / 27)), .75)
            .toDouble();
        aa[2] -= (.87 / .6) * .004 * gate;
      }
      normal(ni, j, a);
      for (final t in ts) {
        final d = get(t, j),
            dest = levres([for (var k = 0; k < 3; k++) a[k] + d[k]]);
        dest[2] += volume[j];
        put(t, j, [for (var k = 0; k < 3; k++) dest[k] - aa[k]]);
      }
      put(i, j, aa);
      if (type == 'Levres') {
        final co = colour(ci, j);
        var bord = 0.0;
        if (portraitV12 && n == 280) {
          final row = (j % 140) ~/ 28, t = j % 28 / 27;
          bord = math.max(
            const [.02, .04, .12, .38, .82][row],
            math.pow((t - .5).abs() * 2, 5).toDouble() * .65,
          );
        }
        saveColour(ci, j, [
          for (var k = 0; k < 3; k++)
            (.62 * co[k] + .38 * mean[k]) * (1 - bord) + mean[k] * bord,
        ]);
      }
    }
    bounds(i);
    for (final t in ts) {
      bounds(t);
    }
  }
  final hair = prim('Tete').firstWhere((p) => mat(p) == 'Cheveux');
  final h = attr(hair, 'POSITION'), hc = attr(hair, 'COLOR_0');
  for (var j = 0; j < count(h); j++) {
    final p = get(h, j), co = colour(hc, j), x = p[0], y = p[1], z = p[2];
    final f =
        1 +
        .035 * math.sin(125 * x + 63 * y + 91 * z) * math.sin(51 * y - 47 * z);
    saveColour(hc, j, [for (final c in co) c * f]);
  }
  for (final m in mats) {
    if (m['name'] == 'Cheveux') {
      (m['pbrMetallicRoughness'] as Map)['roughnessFactor'] = .60;
    } else if (m['name'] == 'Levres') {
      (m['pbrMetallicRoughness'] as Map)['roughnessFactor'] = .53;
    }
  }
}
