import 'dart:math' as math;
import 'dart:typed_data';

import 'sourcils_indices.dart';
import 'regard_avatar.dart';
import 'sculpt_avatar.dart';

/// Les nouveaux morphs ne dupliquent pas les maillages. Les données creuses
/// contiennent uniquement les sommets qui bougent, à la suite du GLB habillé.
Uint8List visageAvatar(
  Map<String, dynamic> g,
  Uint8List local,
  String id, {
  Uint8List? regards,
  bool portraitV12 = const bool.fromEnvironment('RIKO_PORTRAIT_V12'),
}) {
  final regard = adoucirRegard(g, local, id, portraitV12: portraitV12);
  final b = ByteData.sublistView(local);
  final accessoires = (g['accessors'] as List).cast<Map<String, dynamic>>();
  final vues = (g['bufferViews'] as List).cast<Map<String, dynamic>>();
  final meshes = (g['meshes'] as List).cast<Map<String, dynamic>>();
  final mats = (g['materials'] as List).cast<Map<String, dynamic>>();
  final buffer = (g['buffers'] as List).first as Map<String, dynamic>;
  final base = buffer['byteLength'] as int;
  final fin = BytesBuilder(copy: false);
  Map<String, dynamic> maille(String nom) =>
      meshes.firstWhere((m) => m['name'] == nom);
  List<Map<String, dynamic>> prim(Map<String, dynamic> m) =>
      (m['primitives'] as List).cast<Map<String, dynamic>>();
  int position(Map<String, dynamic> p) =>
      (p['attributes'] as Map)['POSITION'] as int;
  int off(int idx) {
    final a = accessoires[idx], v = vues[a['bufferView'] as int];
    return (v['byteOffset'] as int? ?? 0) + (a['byteOffset'] as int? ?? 0);
  }

  int count(int idx) => accessoires[idx]['count'] as int;
  int pas(int idx) =>
      vues[accessoires[idx]['bufferView'] as int]['byteStride'] as int? ?? 12;
  double val(int idx, int i, int k) =>
      b.getFloat32(off(idx) + pas(idx) * i + 4 * k, Endian.little);
  int vue(Uint8List octets) {
    fin.add(Uint8List(-fin.length % 4));
    vues.add({
      'buffer': 0,
      'byteOffset': base + fin.length,
      'byteLength': octets.length,
    });
    fin.add(octets);
    return vues.length - 1;
  }

  /// delta est évalué sur l'index du sommet, ou null s'il ne bouge pas.
  int morph(int n, List<double>? Function(int) delta) {
    final indices = <int>[], valeurs = <double>[];
    final lo = [0.0, 0.0, 0.0], hi = [0.0, 0.0, 0.0];
    for (var i = 0; i < n; i++) {
      final brut = delta(i);
      final d = brut == null ? null : Float32List.fromList(brut);
      if (d == null || d.every((v) => v == 0)) continue;
      indices.add(i);
      valeurs.addAll(d);
      for (var k = 0; k < 3; k++) {
        lo[k] = math.min(lo[k], d[k]);
        hi[k] = math.max(hi[k], d[k]);
      }
    }
    if (indices.length == n && n > 0) {
      for (var k = 0; k < 3; k++) {
        lo[k] = hi[k] = valeurs[k];
        for (var i = 1; i < n; i++) {
          lo[k] = math.min(lo[k], valeurs[3 * i + k]);
          hi[k] = math.max(hi[k], valeurs[3 * i + k]);
        }
      }
    }
    final a = <String, dynamic>{
      'componentType': 5126,
      'count': n,
      'type': 'VEC3',
      'min': lo,
      'max': hi,
    };
    if (indices.isNotEmpty) {
      final ix = n > 65535
          ? Uint8List.sublistView(Uint32List.fromList(indices))
          : Uint8List.sublistView(Uint16List.fromList(indices));
      a['sparse'] = {
        'count': indices.length,
        'indices': {
          'bufferView': vue(ix),
          'componentType': n > 65535 ? 5125 : 5123,
        },
        'values': {
          'bufferView': vue(
            Uint8List.sublistView(Float32List.fromList(valeurs)),
          ),
        },
      };
    }
    accessoires.add(a);
    return accessoires.length - 1;
  }

  void ajouter(Map<String, dynamic> m, List<String> noms) {
    final extras =
        (m['extras'] as Map?)?.cast<String, dynamic>() ?? <String, dynamic>{};
    extras['targetNames'] = [...?extras['targetNames'] as List?, ...noms];
    m['extras'] = extras;
    m['weights'] = [...?m['weights'] as List?, for (final _ in noms) 0];
  }

  final tete = maille('Tete'),
      bouche = maille('Bouche'),
      yeux = maille('Paupieres');
  final bouchePositions = [for (final p in prim(bouche)) position(p)];
  var xmin = double.infinity,
      xmax = -double.infinity,
      ymin = double.infinity,
      ymax = -double.infinity;
  for (final i in bouchePositions) {
    final a = accessoires[i];
    final min_ = a['min'] as List, max_ = a['max'] as List;
    xmin = math.min(xmin, (min_[0] as num).toDouble());
    xmax = math.max(xmax, (max_[0] as num).toDouble());
    ymin = math.min(ymin, (min_[1] as num).toDouble());
    ymax = math.max(ymax, (max_[1] as num).toDouble());
  }
  final cx = (xmin + xmax) / 2,
      cy = (ymin + ymax) / 2,
      largeur = math.max(.001, (xmax - xmin) / 2);
  sculptureAvatar(g, local, cx, cy, portraitV12: portraitV12);
  // Deux mouvements de sourcils (lever et froncer), sélectionnés par composants.
  final sourcils = sourcilsIndices[id] ?? const <List<int>>[];
  final tous = {for (final groupe in sourcils) ...groupe};
  for (final p in prim(tete)) {
    final pi = position(p),
        n = count(pi),
        cheveux = mats[p['material'] as int]['name'] == 'Cheveux',
        globe = mats[p['material'] as int]['name'] == 'Oeil';
    p['targets'] = [
      {
        'POSITION': morph(
          n,
          (i) => cheveux && tous.contains(i) ? [0, .025, .002] : null,
        ),
      },
      {
        'POSITION': morph(
          n,
          (i) => cheveux && tous.contains(i)
              ? [val(pi, i, 0) < cx ? .008 : -.008, -.020, .003]
              : null,
        ),
      },
      for (var d = 0; d < 4; d++)
        {
          'POSITION': morph(
            n,
            (i) => globe
                ? tournerRegard(
                    [for (var k = 0; k < 3; k++) val(pi, i, k)],
                    regard,
                    d,
                  )
                : null,
          ),
        },
    ];
  }
  ajouter(tete, [
    'sourcils_haut',
    'sourcils_fronses',
    'regard_g',
    'regard_d',
    'regard_haut',
    'regard_bas',
  ]);
  // Deux clignements indépendants : le morph intégral d'origine reste disponible.
  for (final p in prim(yeux)) {
    final pi = position(p),
        n = count(pi),
        targets = (p['targets'] as List).cast<Map<String, dynamic>>();
    final origine = targets.first['POSITION'] as int;
    for (final gauche in [true, false]) {
      targets.add({
        'POSITION': morph(n, (i) {
          if ((val(pi, i, 0) > cx) != gauche) return null;
          return [for (var k = 0; k < 3; k++) val(origine, i, k)];
        }),
      });
    }
  }
  ajouter(yeux, ['clin_g', 'clin_d']);
  // Sourire et tristesse doux : le centre reste stable, les coins s'articulent.
  for (final p in prim(bouche)) {
    final pi = position(p),
        n = count(pi),
        targets = (p['targets'] as List).cast<Map<String, dynamic>>();
    for (final sourire in [true, false]) {
      targets.add({
        'POSITION': morph(n, (i) {
          final k = ((val(pi, i, 0) - cx).abs() / largeur).clamp(0.0, 1.0);
          return [0, (sourire ? .010 : -.014) * k * k, .0015 * k];
        }),
      });
    }
  }
  ajouter(bouche, ['sourire', 'triste']);
  if (regards != null) {
    final iris = (g['images'] as List).cast<Map<String, dynamic>>().firstWhere(
      (i) => i['name'] == 'iris',
    );
    iris['bufferView'] = vue(irisAvatar(regards, id));
  }
  fin.add(Uint8List(-fin.length % 4));
  buffer['byteLength'] = base + fin.length;
  return fin.takeBytes();
}
