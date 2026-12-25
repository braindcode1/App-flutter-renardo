import 'dart:convert';
import 'dart:isolate';
import 'dart:typed_data';

import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;

import '../data/accessoires.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/finition_eleves.dart';

/// Le fichier 3D que l'enfant emporte : son élève habillé comme dans l'application, avec les gestes de l'école et ceux de l'avatar.
/// Un seul fichier .glb, que lisent Blender et les sites de 3D.
Future<Uint8List> fichierAvatar(Eleve e, Tenue tenue, {AssetBundle? bundle, int croissance = 0}) async {
  Future<Uint8List> lire(String f) async => Uint8List.sublistView(await (bundle ?? rootBundle).load('assets/3d/eleves/$f.bin'));
  final morceaux = [await lire(e.id), await lire('pull-${tenue.pull}'), await lire('commun'), await lire('accessoires'), await lire('gestes-avatar'), await lire('accessoires-plus'), await lire('gestes-studio'), await lire('visages-avatar'), await lire('regards')];
  return Isolate.run(() => assembler(e, tenue, morceaux, croissance: croissance));
}

/// [morceaux] : l'élève, son pull, ce qui est commun à tous, les accessoires, les gestes (tool/avatar/gestes.mjs).
Uint8List assembler(Eleve e, Tenue tenue, List<Uint8List> morceaux, {int croissance = 0, bool portraitV12 = const bool.fromEnvironment('RIKO_PORTRAIT_V12')}) {
  final h = habiller(morceaux[0], e, tenue, accessoires: morceaux[3], accessoiresPlus: morceaux.length > 5 ? morceaux[5] : null, regards: morceaux.length > 8 ? morceaux[8] : null, croissance: croissance, portraitV12: portraitV12), n = ByteData.sublistView(h.debut).getUint32(12, Endian.little);
  final g = jsonDecode(utf8.decode(Uint8List.sublistView(h.debut, 20, 20 + n))) as Map<String, dynamic>;
  final tampon = BytesBuilder(copy: false)..add(Uint8List.sublistView(h.debut, 28 + n))..add(morceaux[1])..add(poidsCommuns(h.debut,morceaux[1],morceaux[2]))..add(h.fin);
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

  // 84 gestes historiques, 16 gestes du studio et les expressions faciales exportées.
  ({int taille, Map<String, dynamic> liste}) lirePaquet(Uint8List octets) {
    final t = ByteData.sublistView(octets).getUint32(0, Endian.little);
    return (taille: t, liste: jsonDecode(utf8.decode(Uint8List.sublistView(octets, 4, 4+t))) as Map<String,dynamic>);
  }
  final expressions = morceaux.length > 7 ? lirePaquet(morceaux[7]) : null;
  final visages = <String, Map<String,dynamic>>{
    if (expressions != null)
      for (final a in (expressions.liste['gestes'] as List).cast<Map<String,dynamic>>()) a['nom'] as String: a,
  };
  final os = {for (final (i, o) in (g['nodes'] as List).indexed) '${(o as Map)['name']}'.replaceAll(':', ''): i};
  final temps = <(int,int),int>{};
  int acceder(Uint8List octets, Map<String, Object?> d) {
    acces.add({'bufferView': vue(octets), ...d});
    return acces.length - 1;
  }
  if (expressions != null && morceaux.length > 7) {
    final source=morceaux[7];
    // Les 18 animations d'origine gardent leur durée et leur mouvement ;
    // on y ajoute les piste faciales et les clignements coordonnés.
    for(final clip in (g['animations'] as List).cast<Map<String,dynamic>>()){
      final exp=visages[clip['name']];
      if(exp==null||exp['base']!=true)continue;
      final images=exp['images'] as int,duree=(exp['duree'] as num).toDouble();
      final t=Float32List.fromList([for(var i=0;i<images;i++) images>1 ? i*duree/(images-1) : 0.0]);
      final heure=acceder(Uint8List.sublistView(t),{'componentType':5126,'count':images,'type':'SCALAR','min':[0],'max':[t.last]});
      final canaux=clip['channels'] as List,pistes=clip['samplers'] as List;
      for(final e in const {'Bouche':6,'Paupieres':3,'Tete':6}.entries){
        final noeud=os[e.key],off=exp['visage'][e.key] as int?,n=images*e.value;
        if(noeud==null||off==null)continue;
        final sortie=acceder(Uint8List.sublistView(source,4+expressions.taille+off,4+expressions.taille+off+4*n),{'componentType':5126,'count':n,'type':'SCALAR'});
        canaux.add({'sampler':pistes.length,'target':{'node':noeud,'path':'weights'}});
        pistes.add({'input':heure,'output':sortie,'interpolation':e.key=='Paupieres'?'STEP':'LINEAR'});
      }
    }
  }
  for(final index in [4, if(morceaux.length > 6) 6]) {
    final paquet = morceaux[index], entete = lirePaquet(paquet), t=entete.taille, ips=entete.liste['ips'] as int;
    for (final a in (entete.liste['gestes'] as List).cast<Map<String, dynamic>>()) {
      final images = a['images'] as int, canaux = <Object>[], pistes = <Object>[];
      final heure = temps[(images,ips)] ??= acceder(Uint8List.sublistView(Float32List.fromList([for (var i = 0; i < images; i++) i / ips])), {'componentType': 5126, 'count': images, 'type': 'SCALAR', 'min': [0], 'max': [Float32List.fromList([(images - 1) / ips])[0]]});
      for (final [nom as String, debut as int] in (a['pistes'] as List).cast<List<dynamic>>()) {
        final place = nom.endsWith('.p'), noeud = os[place ? nom.substring(0, nom.length - 2) : nom], long = images * (place ? 12 : 8);
        if (noeud == null) continue;
        final octets = Uint8List.sublistView(paquet, 4 + t + debut, 4 + t + debut + long);
        final sortie = acceder(octets, place ? {'componentType': 5126, 'count': images, 'type': 'VEC3'} : {'componentType': 5122, 'normalized': true, 'count': images, 'type': 'VEC4'});
        canaux.add({'sampler': pistes.length, 'target': {'node': noeud, 'path': place ? 'translation' : 'rotation'}});
        pistes.add({'input': heure, 'output': sortie, 'interpolation': 'LINEAR'});
      }
      final expression = index == 6 ? a : visages[a['nom']];
      final source = index == 6 ? paquet : morceaux.length > 7 ? morceaux[7] : null;
      final debutVisage = index == 6 ? t : expressions?.taille;
      if (expression != null && source != null && debutVisage != null && expression['images'] == images) {
        final parVisage = expression['visage'] as Map<String,dynamic>;
        for (final e in const {'Bouche':6,'Paupieres':3,'Tete':6}.entries) {
          final noeud = os[e.key], debut=parVisage[e.key] as int?;
          if(noeud==null || debut==null) continue;
          final n=images*e.value;
          final sortie=acceder(Uint8List.sublistView(source,4+debutVisage+debut,4+debutVisage+debut+4*n),{'componentType':5126,'count':n,'type':'SCALAR'});
          canaux.add({'sampler':pistes.length,'target':{'node':noeud,'path':'weights'}});
          pistes.add({'input':heure,'output':sortie,'interpolation':e.key=='Paupieres'?'STEP':'LINEAR'});
        }
      }
      (g['animations'] as List).add({'name': '${a['nom']} (${a['mot']})', 'channels': canaux, 'samplers': pistes});
    }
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
    var octets=Uint8List.sublistView(corps,d,d+(v['byteLength'] as int));
    // Les huit textures interchangeables ont une taille de bloc fixe ; le WebP
    // lui-même est plus court que ce bloc. Le décodeur Dart attend le RIFF exact.
    if(octets.length>=12&&ascii.decode(octets.sublist(0,4),allowInvalid:true)=='RIFF'){
      final longueur=ByteData.sublistView(octets).getUint32(4,Endian.little)+8;
      if(longueur>=12&&longueur<=octets.length)octets=Uint8List.sublistView(octets,0,longueur);
    }
    final image = img.decodeWebP(octets);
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
Si ton outil dispose du MCP L’école de Riko, commence par « guide » puis « medias_chercher » pour retrouver les décors officiels, « voix_chercher » pour des répliques déjà enregistrées, et « methode_video » pour le montage. Utilise seulement les contenus autorisés par le parent.
Si tu sais lire le fichier GLB, utilise ses animations : « Saluer », « OnJoue », « TirAuBut », « JaiGagne ». Pour tes vidéos éducatives, les gestes « Fouetter », « ObserverLoupe », « Peindre », « ClapCinema » et « PresenterProjet » animent aussi le visage. Ne crée pas une nouvelle apparence pour remplacer celle du modèle. Ne demande jamais le nom, l’image ou la voix d’un vrai enfant. La diffusion reste une décision du parent.''';
}
