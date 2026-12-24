import 'dart:convert';
import 'dart:isolate';
import 'dart:typed_data';

import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;

import '../data/accessoires.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';

/// Le fichier 3D que l'enfant emporte : son élève habillé comme dans l'application, avec les gestes de l'école et ceux de l'avatar.
/// Un seul fichier .glb, que lisent Blender et les sites de 3D.
Future<Uint8List> fichierAvatar(Eleve e, Tenue tenue, {AssetBundle? bundle}) async {
  Future<Uint8List> lire(String f) async => Uint8List.sublistView(await (bundle ?? rootBundle).load('assets/3d/eleves/$f.bin'));
  final morceaux = [await lire(e.id), await lire('pull-${tenue.pull}'), await lire('commun'), await lire('accessoires'), await lire('gestes-avatar')];
  return Isolate.run(() => assembler(e, tenue, morceaux));
}

/// [morceaux] : l'élève, son pull, ce qui est commun à tous, les accessoires, les gestes (tool/avatar/gestes.mjs).
Uint8List assembler(Eleve e, Tenue tenue, List<Uint8List> morceaux) {
  final h = habiller(morceaux[0], e, tenue, accessoires: morceaux[3]), n = ByteData.sublistView(h.debut).getUint32(12, Endian.little);
  final g = jsonDecode(utf8.decode(Uint8List.sublistView(h.debut, 20, 20 + n))) as Map<String, dynamic>;
  final tampon = BytesBuilder(copy: false)..add(Uint8List.sublistView(h.debut, 28 + n))..add(morceaux[1])..add(morceaux[2])..add(h.fin);
  final vues = (g['bufferViews'] as List).cast<Map<String, dynamic>>(), acces = (g['accessors'] as List).cast<Map<String, dynamic>>();
  int vue(Uint8List octets) {
    while (tampon.length % 4 != 0) {
      tampon.addByte(0);
    }
    vues.add({'buffer': 0, 'byteOffset': tampon.length, 'byteLength': octets.length});
    tampon.add(octets);
    return vues.length - 1;
  }

  _images(g, vues, tampon, vue);

  // les gestes de l'avatar, à la suite de ceux du modèle
  final gestes = morceaux[4], t = ByteData.sublistView(gestes).getUint32(0, Endian.little);
  final liste = jsonDecode(utf8.decode(Uint8List.sublistView(gestes, 4, 4 + t))) as Map<String, dynamic>, ips = liste['ips'] as int;
  final os = {for (final (i, o) in (g['nodes'] as List).indexed) '${(o as Map)['name']}'.replaceAll(':', ''): i}, temps = <int, int>{};
  int acceder(Uint8List octets, Map<String, Object?> d) {
    acces.add({'bufferView': vue(octets), ...d});
    return acces.length - 1;
  }

  for (final a in (liste['gestes'] as List).cast<Map<String, dynamic>>()) {
    final images = a['images'] as int, canaux = <Object>[], pistes = <Object>[];
    final heure = temps[images] ??= acceder(Uint8List.sublistView(Float32List.fromList([for (var i = 0; i < images; i++) i / ips])), {'componentType': 5126, 'count': images, 'type': 'SCALAR', 'min': [0], 'max': [Float32List.fromList([(images - 1) / ips])[0]]});
    for (final [nom as String, debut as int] in (a['pistes'] as List).cast<List<dynamic>>()) {
      final place = nom.endsWith('.p'), noeud = os[place ? nom.substring(0, nom.length - 2) : nom], long = images * (place ? 12 : 8);
      if (noeud == null) continue;
      final octets = Uint8List.sublistView(gestes, 4 + t + debut, 4 + t + debut + long);
      final sortie = acceder(octets, place ? {'componentType': 5126, 'count': images, 'type': 'VEC3'} : {'componentType': 5122, 'normalized': true, 'count': images, 'type': 'VEC4'});
      canaux.add({'sampler': pistes.length, 'target': {'node': noeud, 'path': place ? 'translation' : 'rotation'}});
      pistes.add({'input': heure, 'output': sortie, 'interpolation': 'LINEAR'});
    }
    (g['animations'] as List).add({'name': '${a['nom']} (${a['mot']})', 'channels': canaux, 'samplers': pistes});
  }
  while (tampon.length % 4 != 0) {
    tampon.addByte(0);
  }
  final corps = tampon.takeBytes();
  ((g['buffers'] as List).first as Map)['byteLength'] = corps.length;
  g['asset'] = {'version': '2.0', 'generator': "L'école de Riko"};
  var json = utf8.encode(jsonEncode(g));
  json = Uint8List.fromList([...json, for (var i = json.length; i % 4 != 0; i++) 32]);
  final r = Uint8List(28 + json.length + corps.length), b = ByteData.sublistView(r);
  for (final (i, v) in [0x46546C67, 2, r.length, json.length, 0x4E4F534A].indexed) {
    b.setUint32(4 * i, v, Endian.little);
  }
  r.setAll(20, json);
  b
    ..setUint32(20 + json.length, corps.length, Endian.little)
    ..setUint32(24 + json.length, 0x004E4942, Endian.little);
  return r..setAll(28 + json.length, corps);
}

/// Les images WebP deviennent des PNG ou des JPEG : tous les logiciels de 3D les lisent.
void _images(Map<String, dynamic> g, List<Map<String, dynamic>> vues, BytesBuilder tampon, int Function(Uint8List) vue) {
  final corps = tampon.toBytes();
  for (final i in (g['images'] as List).cast<Map<String, dynamic>>()) {
    final v = vues[i['bufferView'] as int], d = v['byteOffset'] as int? ?? 0;
    final image = img.decodeWebP(Uint8List.sublistView(corps, d, d + (v['byteLength'] as int)));
    if (image == null) throw const FormatException('image');
    final opaque = !image.hasAlpha || image.every((p) => p.a == image.maxChannelValue);
    i['bufferView'] = vue(opaque ? img.encodeJpg(image, quality: 90) : img.encodePng(image));
    i['mimeType'] = opaque ? 'image/jpeg' : 'image/png';
  }
  for (final t in (g['textures'] as List).cast<Map<String, dynamic>>()) {
    if ((t['extensions'] as Map?)?.remove('EXT_texture_webp') case final Map<String, dynamic> x) t['source'] = x['source'];
    if ((t['extensions'] as Map?)?.isEmpty ?? false) t.remove('extensions');
  }
  for (final c in const ['extensionsUsed', 'extensionsRequired']) {
    (g[c] as List?)?.remove('EXT_texture_webp');
  }
}

/// Le prompt à donner à l'IA, avec un parent. Il ne contient rien sur l'enfant : seulement l'élève de l'application.
String promptAvatar(Eleve e, Tenue t) {
  final porte = [
    for (final a in t.accessoires.entries)
      if (placards[a.key] case final p?) '${p.nom.toLowerCase()} (${p.choix.firstWhere((c) => c.id == a.value.id).nom.toLowerCase()})',
  ];
  return '''Voici mon avatar : ${e.nom}, un personnage 3D de dessin animé (fichier GLB et carte « Mon avatar »). C'est un personnage inventé, pas une vraie personne.
Il porte un pull ${pulls[t.pull].nom}${porte.isEmpty ? '' : ', avec : ${porte.join(', ')}'}.

Fais une petite vidéo de 8 secondes, en français, pour des enfants :
1. ${e.nom} arrive dans une cour d'école ensoleillée et salue de la main.
2. L'avatar dit : « ${motDe['salut']!.texte} ${motDe['on-joue']!.texte} »
3. ${e.nom} tape dans un ballon de foot et saute de joie.

Garde exactement le même visage, la même coiffure et les mêmes vêtements que sur la carte, du début à la fin.
Style : dessin animé 3D doux et coloré, comme la carte. Pas de texte à l'image, pas de marque, pas de vraie personne, rien qui fasse peur.
Si tu sais lire le fichier GLB, utilise ses animations : « Saluer », « OnJoue », « TirAuBut », « JaiGagne ».''';
}
