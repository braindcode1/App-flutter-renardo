import 'dart:io';
import 'dart:typed_data';

/// Les professeurs originaux restent dans le dépôt d'auteur. Sur Android,
/// leurs vues binaires identiques sont chargées une seule fois.
Uint8List ouvrirProfsMobile(Uint8List paquet) {
  if (paquet.length < 8) throw const FormatException('Paquet prof incomplet');
  final h = ByteData.sublistView(paquet);
  if (h.getUint32(0, Endian.little) != 0x5a465052) {
    throw const FormatException('Paquet prof inconnu');
  }
  final n = h.getUint32(4, Endian.little);
  if (n > 16 * 1024 * 1024) {
    throw const FormatException('Paquet prof trop grand');
  }
  final octets = zlib.decode(Uint8List.sublistView(paquet, 8));
  if (octets.length != n) {
    throw const FormatException('Taille de paquet prof incorrecte');
  }
  return Uint8List.fromList(octets);
}

/// Reconstruit octet pour octet le GLB individuel (sans gestes.bin).
/// [commun] provient de [ouvrirProfsMobile] ; il est conservé en cache.
Uint8List reconstituerProfesseur(Uint8List paquet, Uint8List commun) {
  final p = ouvrirProfsMobile(paquet);
  if (p.length < 12) throw const FormatException('Prof incomplet');
  final h = ByteData.sublistView(p);
  if (h.getUint32(0, Endian.little) != 0x31465052) {
    throw const FormatException('Prof inconnu');
  }
  final taille = h.getUint32(4, Endian.little);
  final nb = h.getUint32(8, Endian.little);
  final debutLocal = 12 + 12 * nb;
  if (taille > 16 * 1024 * 1024 || nb > 4096 || debutLocal > p.length) {
    throw const FormatException('Prof corrompu');
  }
  final local = Uint8List.sublistView(p, debutLocal);
  final sortie = Uint8List(taille);
  var courant = 0;
  for (var i = 0; i < nb; i++) {
    final t = 12 + i * 12;
    final dest = h.getUint32(t, Endian.little);
    final longueur = h.getUint32(t + 4, Endian.little);
    final ref = h.getUint32(t + 8, Endian.little);
    final bloc = (ref & 0x80000000) != 0 ? commun : local;
    final offset = ref & 0x7fffffff;
    if (dest != courant ||
        dest + longueur > taille ||
        offset + longueur > bloc.length) {
      throw const FormatException('Segment prof corrompu');
    }
    sortie.setRange(dest, dest + longueur, bloc, offset);
    courant += longueur;
  }
  if (courant != taille) throw const FormatException('Prof tronqué');
  return sortie;
}
