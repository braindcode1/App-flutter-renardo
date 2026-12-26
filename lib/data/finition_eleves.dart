import 'dart:convert';
import 'dart:typed_data';

/// Finition des GLB des élèves (même maillage, même squelette, mêmes gestes).
/// La version pour l'export des films se trouve dans tool/serie/finition_eleves.py.
const _matieres = <String, (double, double?)>{
  'Material_0': (.90, .62),
  'MainCinqDoigts': (.71, .18),
  'Peau': (.69, .16),
  'Cheveux': (.49, null),
  'Oeil': (.20, null),
  'Reflet': (.30, null),
  'Paupiere': (.69, null),
  'Bouche': (.65, null),
  'Levres': (.55, null),
  'Tissu': (.92, null),
  'Accessoires': (.43, null),
  'Lunettes': (.33, null),
};

/// Le tampon individuel commence au premier octet du morceau BIN, sans son en-tête.
/// Aucun décalage d'accessor n'est changé et aucune géométrie n'est ajoutée.
void finitionEleve(Map<String, dynamic> g, Uint8List payload) {
  final materials = (g['materials'] as List).cast<Map<String, dynamic>>();
  for (final m in materials) {
    final nom = m['name'];
    final valeurs = _matieres[nom];
    if (valeurs == null) continue;
    final (rugosite, relief) = valeurs;
    final pbr = m['pbrMetallicRoughness'] as Map;
    pbr['metallicFactor'] = 0;
    pbr['roughnessFactor'] = rugosite;
    if (relief != null && m['normalTexture'] is Map) {
      (m['normalTexture'] as Map)['scale'] = relief;
    }
    if (nom == 'Reflet') m['emissiveFactor'] = [.68, .68, .68];
  }
  final accessors = g['accessors'] as List;
  final vues = g['bufferViews'] as List;
  final vus = <int>{};
  for (final mesh in g['meshes'] as List) {
    for (final p in mesh['primitives'] as List) {
      final nom = materials[p['material'] as int]['name'];
      final idx = p['attributes']['COLOR_0'];
      if ((nom != 'Cheveux' && nom != 'Lunettes') ||
          idx is! int ||
          !vus.add(idx)) {
        continue;
      }
      final a = accessors[idx] as Map;
      if (a['componentType'] != 5121 ||
          a['type'] != 'VEC4' ||
          a['normalized'] != true) {
        continue;
      }
      final v = vues[a['bufferView'] as int] as Map;
      final debut =
          (v['byteOffset'] as int? ?? 0) + (a['byteOffset'] as int? ?? 0);
      final pas = v['byteStride'] as int? ?? 4;
      final count = a['count'] as int;
      if (debut < 0 ||
          pas < 4 ||
          count < 0 ||
          debut + (count - 1) * pas + 4 > payload.length) {
        throw const FormatException(
          'Couleur de la tête hors du paquet individuel',
        );
      }
      for (var i = 0; i < count; i++) {
        final pixel = debut + i * pas;
        for (var k = 0; k < 3; k++) {
          final c = payload[pixel + k];
          final valeur = nom == 'Cheveux' ? (86 * c + 2850) ~/ 100 : c + 4;
          payload[pixel + k] = valeur > 255 ? 255 : valeur;
        }
      }
    }
  }
  _poids(g, payload, 0);
}

/// Les anciens poids des poignets avaient parfois une somme 65534 ou 65536
/// au lieu de 65535. Les corriger au plus gros poids garantit un GLB strict.
Uint8List poidsCommuns(Uint8List entete, Uint8List pull, Uint8List commun) {
  // L'entête vient du GLB habillé. Commence exactement après le morceau local
  // et la texture du pull, sans modifier les buffers des accessoires.
  final n = ByteData.sublistView(entete).getUint32(12, Endian.little);
  final g =
      jsonDecode(utf8.decode(Uint8List.sublistView(entete, 20, 20 + n)))
          as Map<String, dynamic>;
  final base = entete.length - 28 - n + pull.length;
  final copie = Uint8List.fromList(commun);
  _poids(g, copie, base);
  return copie;
}

/// Les joints de poids nul n'influencent rien ; les ranger à zéro clarifie
/// la liaison du squelette et supprime des avertissements d'export.
void _poids(Map<String, dynamic> g, Uint8List payload, int base) {
  final data = ByteData.sublistView(payload);
  final accessoires = g['accessors'] as List, vues = g['bufferViews'] as List;
  final vus = <int>{};
  for (final mesh in g['meshes'] as List) {
    for (final p in mesh['primitives'] as List) {
      final i = p['attributes']['WEIGHTS_0'] as int?,
          joints = p['attributes']['JOINTS_0'] as int?;
      if (i == null || joints == null || !vus.add(i)) continue;
      final a = accessoires[i] as Map, j = accessoires[joints] as Map;
      final wtype = a['componentType'], jtype = j['componentType'];
      if (![5121, 5123].contains(wtype) ||
          ![5121, 5123].contains(jtype) ||
          a['normalized'] != true ||
          a['type'] != 'VEC4' ||
          j['type'] != 'VEC4')
        continue;
      final int ws = wtype == 5121 ? 1 : 2,
          js = jtype == 5121 ? 1 : 2,
          max = ws == 1 ? 255 : 65535,
          count = a['count'] as int;
      final v = vues[a['bufferView'] as int] as Map,
          q = vues[j['bufferView'] as int] as Map;
      final ow =
              (v['byteOffset'] as int? ?? 0) +
              (a['byteOffset'] as int? ?? 0) -
              base,
          oj =
              (q['byteOffset'] as int? ?? 0) +
              (j['byteOffset'] as int? ?? 0) -
              base;
      final pw = v['byteStride'] as int? ?? 4 * ws,
          pj = q['byteStride'] as int? ?? 4 * js;
      if (ow < 0 ||
          oj < 0 ||
          count < 1 ||
          ow + (count - 1) * pw + 4 * ws > payload.length ||
          oj + (count - 1) * pj + 4 * js > payload.length)
        continue;
      for (var i = 0; i < count; i++) {
        final pos = ow + i * pw, posj = oj + i * pj;
        final w = [
          for (var k = 0; k < 4; k++)
            ws == 1
                ? data.getUint8(pos + k)
                : data.getUint16(pos + 2 * k, Endian.little),
        ];
        final manque = max - w.reduce((a, b) => a + b);
        if (manque != 0) {
          final meilleur = w.indexOf(w.reduce((a, b) => a > b ? a : b));
          w[meilleur] = (w[meilleur] + manque).clamp(0, max);
          if (ws == 1) {
            data.setUint8(pos + meilleur, w[meilleur]);
          } else {
            data.setUint16(pos + 2 * meilleur, w[meilleur], Endian.little);
          }
        }
        for (var k = 0; k < 4; k++) {
          if (w[k] != 0) continue;
          if (js == 1) {
            data.setUint8(posj + k, 0);
          } else {
            data.setUint16(posj + 2 * k, 0, Endian.little);
          }
        }
      }
    }
  }
}
