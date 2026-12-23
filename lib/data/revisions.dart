import 'contenu.dart';
import 'progres.dart';

/// Une question de quiz ratée un jour, à reposer plus tard.
class Revision {
  const Revision(this.lecon, this.question, this.etape, this.echeance);
  final int lecon, question;

  /// Bonnes réponses de suite en révision ; à [Revisions.etapes], la question est acquise.
  final int etape;

  /// Le jour où la reposer (« aaaa-mm-jj »).
  final String echeance;
  bool get acquise => etape >= Revisions.etapes;
}

/// Une révision avec sa leçon : ce que le quiz affiche.
class QuestionARevoir {
  const QuestionARevoir(this.lecon, this.question);
  final Activite lecon;
  final int question;
  String get phrase => lecon.items[question];
  bool get reponse => lecon.reponses[question];
}

/// Les révisions de Renardeau : une question ratée revient le lendemain, puis 3 jours et 7 jours après chaque bonne
/// réponse. Après trois bonnes réponses de suite, elle est acquise. Une erreur la ramène au début.
extension Revisions on Progres {
  static const delais = [1, 3, 7];
  static const etapes = 3;

  /// Une séance est courte : environ deux minutes.
  static const parSeance = 5;

  static String _dans(int jours) {
    final m = Progres.maintenant();
    return Progres.cleJour(DateTime(m.year, m.month, m.day + jours));
  }

  List<Revision> get revisions => [
        for (final e in prefs.getStringList(cle('revisions_v1')) ?? const <String>[])
          if (e.split('|') case [final l, final q, final n, final j]) Revision(int.parse(l), int.parse(q), int.parse(n), j),
      ];

  Future<void> _garder(Revision r) async {
    final autres = revisions.where((x) => x.lecon != r.lecon || x.question != r.question);
    await prefs.setStringList(cle('revisions_v1'), [
      for (final x in [...autres, r]) '${x.lecon}|${x.question}|${x.etape}|${x.echeance}',
    ]);
    rafraichir();
  }

  /// Une erreur dans le quiz d'une leçon : à revoir demain.
  Future<void> aRevoirDemain(int lecon, int question) => _garder(Revision(lecon, question, 0, _dans(delais.first)));

  /// La réponse donnée pendant une séance de révision.
  Future<void> noterRevision(int lecon, int question, {required bool juste}) async {
    final avant = revisions.where((r) => r.lecon == lecon && r.question == question).firstOrNull;
    final etape = juste ? (avant?.etape ?? 0) + 1 : 0;
    await consigner('revue:$lecon-$question');
    if (etape >= etapes) await consigner('acquise:$lecon-$question');
    await _garder(Revision(lecon, question, etape, etape >= etapes ? '' : _dans(delais[etape])));
  }

  /// Les questions à revoir aujourd'hui, les plus anciennes d'abord. Une leçon modifiée depuis est ignorée.
  List<QuestionARevoir> questionsDuJour(Contenu contenu) {
    final jour = _dans(0);
    final dues = revisions.where((r) => !r.acquise && r.echeance.compareTo(jour) <= 0).toList()..sort((a, b) => a.echeance.compareTo(b.echeance));
    final lecons = {for (final a in contenu.activites) if (a.quiz) a.num: a};
    return [
      for (final r in dues)
        if (lecons[r.lecon] case final a? when r.question < a.items.length) QuestionARevoir(a, r.question),
    ];
  }
}
