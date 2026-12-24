import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/accessoires.dart';
import 'package:renardeau/data/eleves.dart';

final _accessoires = File('assets/3d/eleves/accessoires.bin').readAsBytesSync();

Uint8List glb(Eleve e, Tenue t, {bool tout = false}) {
  final h = habiller(File('assets/3d/eleves/${e.id}.bin').readAsBytesSync(), e, t, accessoires: _accessoires, tout: tout);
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

  test('une tenue inconnue ne casse rien', () {
    final e = eleves.first;
    expect(Tenue.lire('3|2|1', e).code, '3|2|1');
    expect(Tenue.lire(null, e).code, e.tenue.code);
    expect(Tenue.lire('99|99|0', e).code, '${e.pull}||0');
    expect(Tenue.lire('3|2|0|tete:casquette:4,yeux:laser:0,mains:gants:99', e).code, '3|2|0|tete:casquette:4');
  });
}
