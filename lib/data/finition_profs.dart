import 'dart:convert';
import 'dart:typed_data';

/// Indique à Three.js qu'il s'agit d'un professeur historique, dont la
/// sculpture doit s'appliquer *après* l'assemblage de sa bouche dynamique.
/// Ne change ni le maillage ni les octets de la banque de gestes commune.
Uint8List marquerProfesseur(Uint8List source, {String? id}) {
  try {
    if (source.length < 28) return source;
    final b = ByteData.sublistView(source);
    if (b.getUint32(0, Endian.little) != 0x46546c67 ||
        b.getUint32(4, Endian.little) != 2 ||
        b.getUint32(16, Endian.little) != 0x4e4f534a) {
      return source;
    }
    final taille = b.getUint32(12, Endian.little);
    if (20 + taille + 8 > source.length ||
        b.getUint32(24 + taille, Endian.little) != 0x004e4942) {
      return source;
    }
    final g =
        jsonDecode(utf8.decode(source.sublist(20, 20 + taille)))
            as Map<String, dynamic>;
    final scene =
        (g['scenes'] as List)[(g['scene'] as int?) ?? 0]
            as Map<String, dynamic>;
    final extras =
        (scene['extras'] as Map?)?.cast<String, dynamic>() ??
        <String, dynamic>{};
    if (extras['rikoProfHistorique'] == true &&
        (id == null || extras['rikoProfId'] == id)) {
      return source;
    }
    extras['rikoProfHistorique'] = true;
    if (id != null) extras['rikoProfId'] = id;
    scene['extras'] = extras;
    final j = utf8.encode(jsonEncode(g));
    final nouveau = (j.length + 3) & ~3;
    final entete = Uint8List(20 + nouveau);
    final d = ByteData.sublistView(entete);
    entete.setRange(0, 20, source);
    d.setUint32(
      8,
      b.getUint32(8, Endian.little) - taille + nouveau,
      Endian.little,
    );
    d.setUint32(12, nouveau, Endian.little);
    entete.setRange(20, 20 + j.length, j);
    entete.fillRange(20 + j.length, 20 + nouveau, 0x20);
    final resultat = Uint8List(source.length + nouveau - taille);
    resultat.setRange(0, entete.length, entete);
    resultat.setRange(entete.length, resultat.length, source, 20 + taille);
    return resultat;
  } catch (_) {
    // Une future version du format doit rester chargeable sans finition.
    return source;
  }
}
