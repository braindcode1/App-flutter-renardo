import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/jeux_mots.dart';
import 'package:renardeau/data/bibliotheque.dart';
import 'package:renardeau/data/lecture.dart';

void main() {
  final b = Bibliotheque(File('assets/data/bibliotheque.json').readAsStringSync());
  final voix = jsonDecode(File('assets/voix/index.json').readAsStringSync()) as Map<String, dynamic>;

  test('chaque mot a sa voix et son image, et se coupe comme il est dit', () {
    expect(b.mots.length, greaterThan(70));
    for (final m in b.mots) {
      expect(File(m.image).existsSync(), isTrue, reason: m.mot);
      expect(File('assets/voix/${m.clip}.mp3').existsSync(), isTrue, reason: m.mot);
      final dit = RegExp(r'[…]').allMatches('${voix[m.clip]}').length + 1;
      if (dit > 1) expect(Syllabes.wagons(m.mot), hasLength(dit), reason: '${m.mot} : ${voix[m.clip]}');
    }
    for (final m in motsOutils.values) {
      expect(voix, contains('outil-$m'));
    }
    for (final c in rouesConsonnes) {
      for (final v in rouesVoyelles) {
        expect(voix, contains(clipSyllabe(c, v)));
      }
    }
    for (final s in SonCherche.tous) {
      expect(voix, contains('son-${s.nom}'));
    }
    for (final j in JeuMots.values) {
      if (j.consigne case final c?) expect(voix, contains(c));
    }
    for (final g in rimes) {
      for (final m in g) {
        expect(b.mots.map((x) => x.mot), contains(m));
      }
    }
  });

  test('chaque jeu donne six questions justes, à tous les âges', () {
    for (final age in [null, ...agesLivres]) {
      for (var graine = 0; graine < 6; graine++) {
        for (final j in JeuMots.values) {
          final q = FabriqueMots(b, graine: graine, age: age).partie(j);
          expect(q, hasLength(FabriqueMots.parPartie), reason: '${j.name} $age');
          for (final x in q) {
            if (x.ordre.isNotEmpty) {
              expect([...x.pieces]..sort(), [...x.ordre]..sort());
              expect(x.pieces.join('|'), isNot(x.ordre.join('|')), reason: '${j.name} : ${x.ordre}');
            } else {
              expect(x.choix.length, greaterThan(2), reason: j.name);
              expect({...x.choix}, hasLength(x.choix.length), reason: '${j.name} : ${x.choix}');
              expect(x.justes, isNotEmpty);
              expect(x.justes.every((i) => i >= 0 && i < x.choix.length), isTrue);
              if (x.images.isNotEmpty) expect({...x.images}, hasLength(x.choix.length));
            }
            if (x.clip case final c?) expect(voix, contains(c));
          }
        }
      }
    }
  });

  test('un mot se dit en entier, ou syllabe par syllabe, jamais à moitié', () {
    List<String> d(String m) => voixDuMot(m, b.mots, voix.containsKey);
    expect(d('banane'), ['mot-banane']);
    expect(d('Dans'), ['outil-dans']);
    expect(d('moto'), ['syl-mo', 'syl-to']);
    expect(d('chat'), isEmpty);
    expect(d('girafe'), isEmpty);
  });

  test('les cinquante poèmes ont leurs vers et leurs voix', () {
    expect(b.poemes, hasLength(50));
    for (final p in b.poemes) {
      expect(b.parId(p.livre), isNotNull);
      expect(p.vers.length, greaterThan(1), reason: p.clip);
      for (final k in ['0', 'a', for (var i = 1; i <= p.strophes.length; i++) '$i']) {
        expect(File('assets/voix/${p.clip}-$k.mp3').existsSync(), isTrue, reason: '${p.clip}-$k');
      }
    }
  });
}
