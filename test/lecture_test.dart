import 'package:flutter_test/flutter_test.dart';
import 'package:renardeau/data/lecture.dart';

void main() {
  String c(String m) => Syllabes.couper(m).join('-');
  test('les syllabes, comme à l\'école', () {
    for (final (m, s) in const [
      ('banane', 'ba-na-ne'), ('ananas', 'a-na-na-(s)'), ('tomate', 'to-ma-te'), ('chocolat', 'cho-co-la-(t)'), ('citrouille', 'ci-trouille'), ('champignon', 'cham-pi-gnon'), ('concombre', 'con-com-bre'),
      ('orange', 'o-ran-ge'), ('théâtre', 'thé-â-tre'), ('chat', 'cha-(t)'), ('chats', 'cha-(ts)'), ('bus', 'bus'), ('le', 'le'), ('petit', 'pe-ti-(t)'), ('livre', 'li-vre'), ('maison', 'mai-son'), ('école', 'é-co-le'),
      ('quatre', 'qua-tre'), ('guitare', 'gui-ta-re'), ('papillon', 'pa-pil-lon'), ('hibou', '(h)-i-bou'), ('noël', 'no-ël'), ('fromage', 'fro-ma-ge'), ('brocoli', 'bro-co-li'), ('soleil', 'so-leil'), ('Riko', 'Ri-ko'), ('oiseau', 'oi-seau'),
      ('étoile', 'é-toi-le'), ('lapin', 'la-pin'), ('montagne', 'mon-ta-gne'), ('musique', 'mu-si-que'), ('crayon', 'cra-yon'),
    ]) {
      expect(c(m), s, reason: m);
    }
  });
  test('rien ne se perd', () {
    for (final m in ['l\'écureuil', 'Aujourd’hui', 'peut-être', 'œuf', 'XVI', 'Tchéquie', 'extraordinaire', 'strict', 'yaourt', 'aïe', 'hue', 'rhume']) {
      expect(Syllabes.couper(m).map((b) => b.texte).join(), m);
      expect(Syllabes.wagons(m).join(), m);
    }
  });
  test('phrases et mots', () {
    expect(Syllabes.mots('« Où vas-tu, l’ami ? »'), ['Où', 'vas-tu', 'l’ami']);
    expect(Syllabes.phrases('Un petit rat sort de son trou. Oh ! Il dort.').first, 'Un petit rat sort de son trou.');
    final ou = SonCherche.tous.first;
    expect([for (final m in ['loup', 'lune', 'oui']) ou.dans(m)], [true, false, false]);
  });
}
