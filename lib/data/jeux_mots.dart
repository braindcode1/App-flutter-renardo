import 'dart:math';

import 'bibliotheque.dart';
import 'lecture.dart';

/// Les jeux de l'atelier des mots, du plus simple au plus fort. [consigne] : la voix de Riko (assets/voix/).
enum JeuMots {
  machine('La machine à syllabes', 'Écoute, et trouve la syllabe.', 'lire-syllabe', 0),
  tape('Tape les syllabes', 'Combien de syllabes dans ce mot ?', 'lire-tape', 0),
  oreille('Ouvre les oreilles', 'Quel mot as-tu entendu ?', 'lire-oreille', 0),
  image('Le mot et l\'image', 'Lis le mot, puis touche son image.', 'lire-image', 1),
  train('Le train des syllabes', 'Accroche les wagons dans l\'ordre.', 'lire-train', 1),
  outils('Les petits mots malins', 'Quel petit mot as-tu entendu ?', 'lire-outils', 1),
  chasse('La chasse au son', 'Touche tous les mots où tu entends ce son.', 'lire-chasse', 1),
  eclair('Le mot éclair', 'Regarde vite ! Quel mot as-tu vu ?', 'lire-eclair', 1),
  rime('Les mots qui riment', 'Touche les deux mots qui riment.', 'lire-rime', 1),
  manque('Le mot envolé', 'Quel mot s\'est envolé ?', 'lire-manque', 2),
  melange('La phrase mélangée', 'Remets la phrase dans l\'ordre.', 'lire-ordre', 2),
  livre('Quel livre est-ce ?', 'Lis la phrase, puis touche le bon livre.', null, 2);

  const JeuMots(this.nom, this.regle, this.consigne, this.marche);
  final String nom, regle;
  final String? consigne;

  /// 0 : j'entends les sons ; 1 : je lis des mots ; 2 : je lis des phrases.
  final int marche;
  static const marches = ['J\'entends les sons', 'Je lis des mots', 'Je lis des phrases'];
}

/// Une question d'un jeu.
class QuestionMots {
  const QuestionMots({this.montre, this.image, this.clip, this.choix = const [], this.images = const [], this.justes = const {}, this.ordre = const [], this.pieces = const [], this.colle = ' ', this.mot, this.reponse});

  /// Ce qu'on lit en grand, et l'image à regarder.
  final String? montre, image;

  /// Ce qu'on entend.
  final String? clip;

  /// Les réponses proposées, en mots ou en images, et le rang des bonnes.
  final List<String> choix, images;
  final Set<int> justes;

  /// Les morceaux dans le bon ordre, et les mêmes mélangés. [colle] : ce qui les relie.
  final List<String> ordre, pieces;
  final String colle;

  /// Le mot qui pousse dans le jardin quand c'est réussi.
  final String? mot;

  /// La phrase entière, montrée à la fin.
  final String? reponse;
}

/// Les petits mots qu'on voit partout, et leur voix.
const motsOutils = {
  'alors': 'alors', 'aujourd’hui': 'aujourdhui', 'aussi': 'aussi', 'avec': 'avec', 'beaucoup': 'beaucoup', 'bien': 'bien', 'ce': 'ce', 'cette': 'cette', 'chez': 'chez', 'comme': 'comme', 'dans': 'dans', 'des': 'des', 'elle': 'elle',
  'est': 'est', 'et': 'et', 'grand': 'grand', 'il': 'il', 'ils': 'ils', 'jamais': 'jamais', 'je': 'je', 'la': 'la', 'le': 'le', 'les': 'les', 'ma': 'ma', 'mais': 'mais', 'mes': 'mes', 'mon': 'mon', 'nous': 'nous', 'ou': 'ou', 'où': 'ouu',
  'parce que': 'parceque', 'pas': 'pas', 'petit': 'petit', 'plus': 'plus', 'pour': 'pour', 'puis': 'puis', 'quand': 'quand', 'que': 'que', 'qui': 'qui', 'son': 'son', 'sous': 'sous', 'sur': 'sur', 'ton': 'ton', 'toujours': 'toujours',
  'tout': 'tout', 'très': 'tres', 'tu': 'tu', 'un': 'un', 'une': 'une', 'vous': 'vous', //
};

/// Ces petits mots se disent pareil : jamais proposés ensemble.
const _pareils = [{'ou', 'où'}, {'et', 'est'}, {'il', 'ils'}, {'ce', 'se'}, {'mes', 'mais', 'des', 'les', 'est'}];

const _consonnes = ['b', 'd', 'f', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v'];
const _voyelles = {'a': 'a', 'i': 'i', 'o': 'o', 'u': 'u', 'é': 'ee', 'ou': 'ou'};

/// Les roues de la machine : une consonne, une voyelle, et la voix de la syllabe.
const rouesConsonnes = _consonnes;
List<String> get rouesVoyelles => _voyelles.keys.toList();
String clipSyllabe(String c, String v) => 'syl-$c${_voyelles[v]}';

/// Des mots qui riment à l'oreille.
const rimes = [
  ['citron', 'melon', 'potiron', 'saumon', 'poivron', 'champignon'],
  ['courgette', 'noisette', 'crevette'],
  ['salade', 'grenade'],
  ['tomate', 'datte'],
  ['kiwi', 'brocoli', 'radis', 'riz'],
  ['raisin', 'pain', 'romarin'],
  ['chocolat', 'avocat'],
  ['abricot', 'poireau', 'cacao', 'haricot'],
  ['navet', 'lait', 'poulet'],
  ['pastèque'], ['banane'], ['carotte'], ['prune'], ['fraise'], ['poire'], ['miel'], ['orange'],
];

/// Les voix qui savent dire un mot : en entier, comme petit mot, ou syllabe par syllabe. Vide : personne ne sait.
List<String> voixDuMot(String mot, Iterable<MotImage> connus, bool Function(String clip) existe) {
  final m = mot.toLowerCase().replaceAll('\'', '’');
  for (final c in [?motsOutils[m] == null ? null : 'outil-${motsOutils[m]}', for (final x in connus) if (x.mot == m) x.clip]) {
    if (existe(c)) return [c];
  }
  final o = <String>[];
  for (final b in Syllabes.couper(m)) {
    if (b.muet) continue;
    final c = 'syl-${b.texte.replaceAll('é', 'ee')}';
    // une syllabe qu'on n'a pas : on ne dit pas un mot à moitié. « ge » et « gi » ne sont pas « gue » et « gui »
    if (!existe(c) || !RegExp(r'^(ch|[bcdfgjlmnprstv])(a|e|é|i|o|ou|u)$').hasMatch(b.texte)) return const [];
    o.add(c);
  }
  return o.length < 2 ? const [] : o;
}

/// Fabrique les questions d'une partie. Tout vient du catalogue : on joue sans Internet.
/// [pages] : le texte des pages du livre ouvert, pour jouer avec ses mots à lui.
class FabriqueMots {
  FabriqueMots(this.biblio, {int? graine, this.age, this.pages = const []}) : r = Random(graine);
  final Bibliotheque biblio;
  final Random r;

  /// L'âge de lecture (« 6 »), pour des mots et des phrases à sa taille.
  final String? age;
  final List<String> pages;
  static const parPartie = 6;

  late final _petit = const {'3-4', '5', '6'}.contains(age ?? '6');
  late final _livres = [for (final l in biblio.livres) if (age == null || l.age == age) l];

  List<T> _tirer<T>(Iterable<T> v, int n) => (v.toList()..shuffle(r)).take(n).toList();
  T _un<T>(List<T> v) => v[r.nextInt(v.length)];

  List<QuestionMots> partie(JeuMots jeu) {
    final o = <QuestionMots>[], vus = <String>{};
    for (var essai = 0; o.length < parPartie && essai < 400; essai++) {
      final q = _question(jeu);
      if (q == null || !vus.add('${q.mot}|${q.clip}|${q.montre}|${q.ordre.join(' ')}')) continue;
      o.add(q);
    }
    return o;
  }

  QuestionMots _choix(String bon, Iterable<String> autres, {String? montre, String? image, String? clip, String? mot, String? reponse, int n = 4}) {
    final c = [bon, ..._tirer({...autres}..remove(bon), n - 1)]..shuffle(r);
    return QuestionMots(montre: montre, image: image, clip: clip, choix: c, justes: {c.indexOf(bon)}, mot: mot, reponse: reponse);
  }

  /// Des mots à sa taille.
  late final List<MotImage> _mots = [
    for (final m in biblio.mots)
      if (Syllabes.wagons(m.mot).length case final n when _petit ? n <= 3 : n >= 2) m,
  ];

  QuestionMots? _question(JeuMots jeu) {
    switch (jeu) {
      case JeuMots.machine:
        final c = _un(_consonnes), v = _un(_voyelles.keys.toList()), ici = '$c$v';
        // la même consonne ou la même voyelle : il faut bien écouter
        return _choix(ici, [for (final x in _voyelles.keys) '$c$x', for (final x in _consonnes) '$x$v'], clip: clipSyllabe(c, v), mot: null);
      case JeuMots.tape:
        final m = _un(_mots), n = Syllabes.wagons(m.mot).length;
        return QuestionMots(montre: m.mot, image: m.image, clip: m.clip, choix: const ['1', '2', '3', '4'], justes: {n.clamp(1, 4) - 1}, mot: m.mot, reponse: Syllabes.wagons(m.mot).join(' · '));
      case JeuMots.oreille:
        final m = _un(_mots);
        return _choix(m.mot, _proches(m.mot), clip: m.clip, mot: m.mot);
      case JeuMots.image:
        final m = _un(_mots), v = [m, ..._tirer(biblio.mots.where((x) => x != m && x.image != m.image), 3)]..shuffle(r);
        return QuestionMots(montre: m.mot, images: [for (final x in v) x.image], choix: [for (final x in v) x.mot], justes: {v.indexOf(m)}, mot: m.mot);
      case JeuMots.train:
        final m = _un(biblio.mots), w = Syllabes.wagons(m.mot);
        if (w.length < 2) return null;
        return _ordre(w, '', image: m.image, clip: m.clip, mot: m.mot);
      case JeuMots.outils:
        final m = _un(motsOutils.keys.toList()), non = {for (final p in _pareils) if (p.contains(m)) ...p};
        return _choix(m, motsOutils.keys.where((x) => !non.contains(x)), clip: 'outil-${motsOutils[m]}', mot: m);
      case JeuMots.chasse:
        return _chasse();
      case JeuMots.eclair:
        final m = _un(_mots);
        return _choix(m.mot, _proches(m.mot), montre: m.mot, mot: m.mot);
      case JeuMots.rime:
        final g = _un([for (final x in rimes) if (x.length > 1) x]), deux = _tirer(g, 2);
        final c = [...deux, ..._tirer([for (final x in rimes) if (x != g) _un(x)], 2)]..shuffle(r);
        return QuestionMots(choix: c, images: [for (final x in c) biblio.mots.firstWhere((m) => m.mot == x).image], justes: {for (final x in deux) c.indexOf(x)}, mot: deux.first, reponse: deux.join(' et '));
      case JeuMots.manque:
        final p = _phrase();
        if (p == null) return null;
        final mots = [for (final x in {...Syllabes.mots(p)}) if (x.length > 3 && !motsOutils.containsKey(x.toLowerCase()) && x[0] == x[0].toLowerCase() && p.split(x).length == 2) x];
        if (mots.isEmpty) return null;
        final m = _un(mots), autres = [for (final l in _tirer(_livres, 30)) for (final x in Syllabes.mots(l.resume)) if (x.length > 3 && (x.length - m.length).abs() < 4 && x[0] == x[0].toLowerCase() && !_parents(x, m) && !p.contains(x) && _fin(x) != _fin(m)) x];
        if ({...autres}.length < 2) return null;
        return _choix(m, autres, montre: p.replaceFirst(m, '……'), mot: m, reponse: p, n: 3);
      case JeuMots.melange:
        final p = _phrase();
        if (p == null) return null;
        final w = p.replaceAll(RegExp(r'\s+(?=[!?:;…])'), '\u00a0').split(' ');
        return w.length < 3 || {...w}.length < w.length ? null : _ordre(w, ' ', reponse: p);
      case JeuMots.livre:
        final l = _un(_livres), p = Syllabes.phrases(l.resume, min: 4, max: 14);
        if (p.isEmpty) return null;
        final v = [l, ..._tirer(_livres.where((x) => x.rayon != l.rayon && !x.persos.any(l.persos.contains)), 3)]..shuffle(r);
        return QuestionMots(montre: _un(p), images: [for (final x in v) x.couverture], choix: [for (final x in v) x.titre], justes: {v.indexOf(l)}, reponse: l.titre);
    }
  }

  static bool _parents(String a, String b) => a.length > 3 && b.length > 3 && a.substring(0, 4) == b.substring(0, 4);
  static String _fin(String m) => m.length < 3 ? m : m.substring(m.length - 2);

  /// Des mots qui commencent ou finissent un peu pareil, puis les autres.
  Iterable<String> _proches(String m) {
    final t = [for (final x in biblio.mots) if (x.mot != m) x.mot]..shuffle(r);
    t.sort((a, b) => _ressemble(b, m).compareTo(_ressemble(a, m)));
    return t.take(6);
  }

  static int _ressemble(String a, String b) => (a[0] == b[0] ? 3 : 0) + (a.substring(a.length - 2) == b.substring(b.length - 2) ? 2 : 0) + ((a.length - b.length).abs() < 2 ? 1 : 0);

  /// Une phrase à sa taille : du livre ouvert, sinon d'un résumé.
  String? _phrase() {
    final max = _petit ? 6 : 9;
    final d = [for (final t in pages) ...Syllabes.phrases(t, max: max)];
    final v = d.length >= 8 ? d : Syllabes.phrases(_un(_livres).resume, max: max);
    final bons = [for (final p in v) if (RegExp(r'^[A-ZÉÈÀÇŒÊÎÔ].*[.!?…]$').hasMatch(p) && !p.contains(RegExp('[0-9:()]'))) p];
    return bons.isEmpty ? null : _un(bons);
  }

  QuestionMots _ordre(List<String> w, String colle, {String? image, String? clip, String? mot, String? reponse}) {
    var m = [...w]..shuffle(r);
    if (m.join('|') == w.join('|')) m = [...w.skip(1), w.first];
    return QuestionMots(image: image, clip: clip, ordre: w, pieces: m, colle: colle, mot: mot, reponse: reponse);
  }

  QuestionMots? _chasse() {
    final s = _un(SonCherche.tous), tous = {
      for (final m in biblio.mots) m.mot,
      for (final p in pages) for (final m in Syllabes.mots(p)) if (m.length > 2 && m.length < 11 && m == m.toLowerCase()) m,
    };
    final oui = [for (final m in tous) if (s.dans(m) && !s.hesite(m)) m], non = [for (final m in tous) if (!s.dans(m) && !s.hesite(m)) m];
    if (oui.length < 2) return null;
    final n = min(oui.length, 2 + r.nextInt(3)), bons = _tirer(oui, n), c = [...bons, ..._tirer(non, 8 - n)]..shuffle(r);
    return QuestionMots(montre: s.nom, clip: 'son-${s.nom}', choix: c, justes: {for (final b in bons) c.indexOf(b)}, mot: bons.first, reponse: bons.join(', '));
  }

  /// Le mot du jour : le même toute la journée.
  static MotImage motDuJour(Bibliotheque b, DateTime jour) => b.mots[(DateTime.utc(jour.year, jour.month, jour.day).millisecondsSinceEpoch ~/ Duration.millisecondsPerDay * 31) % b.mots.length];
}
