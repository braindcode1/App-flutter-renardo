import 'contenu.dart';
import 'controle_parental.dart';
import 'progres.dart';
import 'revisions.dart';

/// Ce que l'enfant a retenu dans une matière : questions acquises, et questions encore à revoir.
class Memoire {
  Memoire(this.matiere);
  final MatiereEcole matiere;
  int acquises = 0, enCours = 0;
}

/// Le bilan des sept derniers jours, calculé sur le téléphone à partir du journal de l'enfant.
class Bilan {
  Bilan(this.contenu, this.progres);
  final Contenu contenu;
  final Progres progres;

  late final List<String> jours = () {
    final m = Progres.maintenant();
    return [for (var i = 6; i >= 0; i--) Progres.cleJour(DateTime(m.year, m.month, m.day - i))];
  }();

  late final List<(String, String)> _faits = [
    for (final e in progres.journal)
      if (jours.contains(e.substring(0, 10))) (e.substring(0, 10), e.substring(11)),
  ];
  Set<String> _de(String genre) => {for (final (_, f) in _faits) if (f.startsWith('$genre:')) f.substring(genre.length + 1)};

  late final List<Activite> lecons = () {
    final nums = _de('lecon');
    return [for (final a in contenu.activites) if (nums.contains('${a.num}')) a];
  }();
  int get jeux => _de('jeu').length;
  int get questionsRevues => _de('revue').length;
  int get questionsAcquises => _de('acquise').length;
  int get joursActifs => {for (final (j, _) in _faits) j}.length;
  int leconsDu(String jour) => {for (final (j, f) in _faits) if (j == jour && f.startsWith('lecon:')) f}.length;
  int get minutes => ControleParental(progres).secondes(jours) ~/ 60;
  bool get vide => _faits.isEmpty;

  MatiereEcole _matiere(Activite a) => contenu.salleDuChapitre(a.chap).matiere;

  /// Les matières où une leçon de la semaine a ses trois étoiles (deux au plus, la plus travaillée d'abord).
  late final List<MatiereEcole> pointsForts = () {
    final n = <String, int>{};
    final m = <String, MatiereEcole>{};
    for (final a in lecons.where((a) => progres.etoiles(a.num) == 3)) {
      final x = _matiere(a);
      m[x.id] = x;
      n[x.id] = (n[x.id] ?? 0) + 1;
    }
    final ids = n.keys.toList()..sort((a, b) => n[b]!.compareTo(n[a]!));
    return [for (final id in ids.take(2)) m[id]!];
  }();

  /// Ce qui est retenu, par matière : d'abord celles qui ont le plus de questions à revoir.
  late final List<Memoire> memoire = () {
    final lecons = {for (final a in contenu.activites) a.num: a};
    final r = <String, Memoire>{};
    for (final x in progres.revisions) {
      final a = lecons[x.lecon];
      if (a == null) continue;
      final m = _matiere(a);
      final e = r[m.id] ??= Memoire(m);
      x.acquise ? e.acquises++ : e.enCours++;
    }
    return r.values.toList()..sort((a, b) => b.enCours.compareTo(a.enCours));
  }();

  /// La leçon dont le conseil aux parents sert d'idée à faire ensemble : la dernière de la semaine.
  Activite? get idee {
    for (final (_, f) in _faits.reversed) {
      if (!f.startsWith('lecon:')) continue;
      final a = contenu.activites.where((a) => '${a.num}' == f.substring(6)).firstOrNull;
      if (a != null && a.conseil.isNotEmpty) return a;
    }
    return null;
  }
}
