import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/accessoires.dart';
import 'package:renardeau/data/eleves.dart';

final _accessoires = File('assets/3d/eleves/accessoires.bin').readAsBytesSync();
final _plus = File('assets/3d/eleves/accessoires-plus.bin').readAsBytesSync();
final _regards=File('assets/3d/eleves/regards.bin').readAsBytesSync();

Uint8List glb(Eleve e, Tenue t, {bool tout = false, int croissance = 0}) {
  final h = habiller(File('assets/3d/eleves/${e.id}.bin').readAsBytesSync(), e, t, accessoires: _accessoires, accessoiresPlus: _plus, regards: _regards, tout: tout, croissance: croissance);
  return Uint8List.fromList([...h.debut, ...File('assets/3d/eleves/pull-${t.pull}.bin').readAsBytesSync(), ...File('assets/3d/eleves/commun.bin').readAsBytesSync(), ...h.fin]);
}

Map<String, dynamic> entete(Uint8List b) => jsonDecode(utf8.decode(b.sublist(20, 20 + ByteData.sublistView(b).getUint32(12, Endian.little)))) as Map<String, dynamic>;

void main() {
  final dossier = Platform.environment['ELEVES']; // pour les portraits (tool/enfants/portraits.cjs), dans la tenue TENUE si elle est donnée

  test('les 28 élèves donnent un fichier 3D complet, avec les 18 gestes', () {
    expect(eleves.length, 28);
    for (final e in eleves) {
      final b = glb(e, e.tenue), d = ByteData.sublistView(b), g = entete(b);
      expect(d.getUint32(8, Endian.little), b.length, reason: e.id);
      expect(d.getUint32(20 + d.getUint32(12, Endian.little), Endian.little), ((g['buffers'] as List).first as Map)['byteLength'], reason: e.id);
      expect((g['animations'] as List).length, 18, reason: e.id);
      if (dossier != null) File('$dossier/${e.id}.glb').writeAsBytesSync(glb(e, Tenue.lire(Platform.environment['TENUE'], e)));
    }
  });

  test('les lunettes et la couleur des cheveux suivent la tenue', () {
    final e = eleves.firstWhere((e) => e.id == 'awa');
    int verres(Tenue t) {
      final g = entete(glb(e, t)), m = (g['materials'] as List).indexWhere((m) => (m as Map)['name'] == 'Lunettes');
      return [for (final x in g['meshes'] as List) ...(x as Map)['primitives'] as List].where((p) => (p as Map)['material'] == m).length;
    }

    expect(verres(const Tenue(0, null, false)), 0);
    expect(verres(const Tenue(0, null, true)), 1);
    List couleur(Tenue t) => ((entete(glb(e, t))['materials'] as List).firstWhere((m) => (m as Map)['name'] == 'Cheveux') as Map)['pbrMetallicRoughness']['baseColorFactor'] as List;
    expect(couleur(const Tenue(0, 4, false)).first, greaterThan(couleur(e.tenue).first as num));
  });

  test('les accessoires portés sont dans le fichier, et rien que ceux-là', () {
    final e = eleves.firstWhere((e) => e.id == 'mei'), t = Tenue.lire('2||1|tete:casquette:0,mains:gants:5,pieds:baskets:3', e);
    List<String> portes(Map<String, dynamic> g) => [for (final m in g['meshes'] as List) if (((m as Map)['name'] as String).startsWith('acc_')) (m['name'] as String).substring(4)];
    final b = glb(e, t), g = entete(b);
    expect(portes(g).toSet(), {'tete_casquette', 'mains_gants', 'pieds_baskets'});
    expect(ByteData.sublistView(b).getUint32(8, Endian.little), b.length);
    final fin = ((g['buffers'] as List).first as Map)['byteLength'] as int;
    for (final v in (g['bufferViews'] as List).cast<Map<String, dynamic>>()) {
      expect((v['byteOffset'] as int? ?? 0) + (v['byteLength'] as int), lessThanOrEqualTo(fin));
    }
    expect(portes(entete(glb(e, e.tenue))), isEmpty);
    expect(portes(entete(glb(e, e.tenue, tout: true))).length, [for (final p in placards.values) ...p.choix].length);
  });

  test('un chapeau couvre les cheveux du dessus, des lunettes de fête remplacent les autres', () {
    final e = eleves.first;
    expect(e.tenue.avec('tete', (id: 'bonnet', encre: 1)).chapeau, isTrue);
    expect(e.tenue.avec('tete', (id: 'couronne', encre: 1)).chapeau, isFalse);
    expect(const Tenue(0, null, true).avec('yeux', (id: 'coeurs', encre: 7)).lunettes, isFalse);
    expect(const Tenue(0, null, true).avec('mains', (id: 'gants', encre: 7)).avec('mains', null).code, '0||1');
    for (final p in placards.entries) {
      for (final a in p.value.choix) {
        expect(File(vignette(p.key, a.id)).existsSync(), isTrue, reason: '${p.key} ${a.id}');
      }
    }
  });

  test('les huit nouveaux accessoires sont exportés, peignables et rattachés au squelette', () {
    final e = eleves.first;
    for (final (zone, nom) in [
      ('tete', 'toque'), ('tete', 'beret'), ('tete', 'explorateur'),
      ('yeux', 'science'), ('yeux', 'hexagonales'),
      ('dos', 'noeud'), ('dos', 'medaille'), ('dos', 'randonnee'),
    ]) {
      final t = e.tenue.avec(zone, (id: nom, encre: 5));
      final b = glb(e, t), g = entete(b);
      final n = (g['nodes'] as List).cast<Map<String,dynamic>>().singleWhere((n) => n['name'] == 'acc_${zone}_$nom');
      expect(n['skin'], 0);
      expect(ByteData.sublistView(b).getUint32(8, Endian.little), b.length);
      expect((g['animations'] as List).length, 18);
      final matieres = (g['materials'] as List).cast<Map<String,dynamic>>();
      final mesh = (g['meshes'] as List)[n['mesh'] as int] as Map;
      expect((mesh['primitives'] as List).any((p) => matieres[p['material'] as int]['name'] == 'Acc_$zone'), isTrue);
      expect(Tenue.lire(t.code, e).accessoires[zone]!.id, nom);
    }
    expect(e.tenue.avec('tete', (id: 'toque', encre: 5)).chapeau, isTrue);
  });

  test('les matières peau, cheveux, textile et yeux restent distinctes', () {
    for (final e in eleves) {
      final g = entete(glb(e, e.tenue));
      final mats = {for (final m in (g['materials'] as List).cast<Map<String,dynamic>>()) m['name']: m};
      expect(mats['Material_0']!['pbrMetallicRoughness']['metallicFactor'], 0);
      expect(mats['Peau']!['normalTexture']['scale'], .16);
      expect(mats['Oeil']!['pbrMetallicRoughness']['roughnessFactor'], .37);
      expect(mats['Cheveux']!['pbrMetallicRoughness']['roughnessFactor'], .60);
    }
  });

  test('six classes : les proportions grandissent sans renommer ni perdre les gestes', () {
    final e = eleves.first;
    final avant = entete(glb(e, e.tenue));
    var precedente = 1.0;
    for (var i = 1; i < 6; i++) {
      final g = entete(glb(e, e.tenue, croissance: i));
      final n = (g['nodes'] as List).cast<Map<String,dynamic>>().singleWhere((n)=>n['name']=='CroissanceRiko');
      final taille = (n['scale'] as List).first as double;
      expect(taille, greaterThan(precedente)); precedente=taille;
      expect(g['animations'], avant['animations']);
      expect(g['skins'], avant['skins']);
      final head = (g['nodes'] as List).cast<Map<String,dynamic>>().firstWhere((n)=>n['name']=='mixamorig:Head');
      expect((head['scale'] as List).first, lessThan(1.0));
    }
  });

  test('les 28 élèves possèdent sourcils, clins indépendants et six formes de bouche', () {
    for (final e in eleves) {
      final b=glb(e,e.tenue), g=entete(b);
      final meshes={for(final m in (g['meshes'] as List).cast<Map<String,dynamic>>()) m['name']:m};
      expect(meshes['Tete']!['extras']['targetNames'], ['sourcils_haut','sourcils_fronses','regard_g','regard_d','regard_haut','regard_bas']);
      expect(meshes['Paupieres']!['extras']['targetNames'], ['clignement','clin_g','clin_d']);
      expect(meshes['Bouche']!['extras']['targetNames'], ['ouverte','ronde','large','rire','sourire','triste']);
      for(final name in ['Tete','Paupieres','Bouche']){
        final m=meshes[name]!;
        for(final p in m['primitives'] as List) {
          expect((p['targets'] as List).length,(m['weights'] as List).length,reason:e.id);
        }
      }
      final n=ByteData.sublistView(b).getUint32(12,Endian.little);
      expect(ByteData.sublistView(b).getUint32(20+n,Endian.little),b.length-28-n);
    }
  });

  test('la sculpture du nez et du contour garde le maillage des 28 visages', () {
    (int, double) peau(Uint8List b) {
      final g = entete(b);
      final m = (g['meshes'] as List).cast<Map>().firstWhere((m)=>m['name']=='Tete');
      final p = (m['primitives'] as List).cast<Map>().firstWhere((p)=>
        (g['materials'] as List)[p['material']]['name']=='Peau');
      final a = (g['accessors'] as List)[p['attributes']['POSITION']] as Map;
      return (a['count'] as int, (a['max'][2] as num).toDouble());
    }
    for(final e in eleves) {
      final original=peau(File('assets/3d/eleves/${e.id}.bin').readAsBytesSync());
      final nouveau=peau(glb(e,e.tenue));
      expect(nouveau.$1,original.$1,reason:e.id);
      expect(nouveau.$2-original.$2,greaterThan(.022),reason:e.id);
      expect(nouveau.$2-original.$2,lessThan(.076),reason:e.id);
    }
  });

  test('une tenue inconnue ne casse rien', () {
    final e = eleves.first;
    expect(Tenue.lire('3|2|1', e).code, '3|2|1');
    expect(Tenue.lire(null, e).code, e.tenue.code);
    expect(Tenue.lire('99|99|0', e).code, '${e.pull}||0');
    expect(Tenue.lire('3|2|0|tete:casquette:4,yeux:laser:0,mains:gants:99', e).code, '3|2|0|tete:casquette:4');
  });
}
