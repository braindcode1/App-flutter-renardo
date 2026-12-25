import 'dart:math' as math;
import 'dart:typed_data';

double _g(double x) => math.exp(-x * x);
double _s(double x) {
  final t = x.clamp(0.0, 1.0);
  return t * t * (3 - 2 * t);
}

/// Relief continu de la peau : préserve la topologie, le rig et les identités.
List<double> _forme(List<double> p, double cx, double cy) {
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
      .020 * joue +
      .021 * bridge +
      .036 * bout +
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
  double cy,
) {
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
      final fa = _forme(a, cx, cy), fc = _forme(c, cx, cy);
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
    final p = get(i, j), q = _forme(p, cx, cy);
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
    final q = _forme(p, cx, cy);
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
    for (var j = 0; j < count(i); j++) {
      final a = get(i, j), aa = levres(a);
      normal(ni, j, a);
      for (final t in ts) {
        final d = get(t, j),
            dest = levres([for (var k = 0; k < 3; k++) a[k] + d[k]]);
        put(t, j, [for (var k = 0; k < 3; k++) dest[k] - aa[k]]);
      }
      put(i, j, aa);
      if (mat(p) == 'Levres') {
        final co = colour(ci, j);
        saveColour(ci, j, [
          for (var k = 0; k < 3; k++) .62 * co[k] + .38 * mean[k],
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
