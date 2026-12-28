import 'dart:convert';

import '../jeux/catalogue.dart';
import 'boutique.dart';
import 'contenu.dart';
import 'profils.dart';
import 'progres.dart';
import 'revisions.dart';

/// Une proposition courte pour aujourd'hui : cours, jeu associé et deux petits gestes facultatifs.
/// Aucun décompte de récompenses ici : les écrans existants restent les seuls à attribuer étoiles et cartes.
class ParcoursJour {
  const ParcoursJour({
    required this.jour,
    required this.profil,
    required this.niveau,
    required this.lecon,
    required this.jeu,
    required this.revisions,
  });
  static const cleSauvegarde = 'parcours_jour_v1';
  final String jour, profil;
  final NiveauScolaire? niveau;
  final Activite lecon;
  final Jeu jeu;
  final Set<String> revisions;

  static String _idQuestion(QuestionARevoir q) =>
      '${q.lecon.num}:${q.question}';
  static int _minutes(Activite a) =>
      int.tryParse(RegExp(r'\d+').firstMatch(a.duree)?.group(0) ?? '') ?? 15;

  /// Garde la même leçon tout au long de la journée, y compris après sa réussite et un redémarrage.
  /// Un changement de classe décidé par l'adulte recalcule la proposition, sans toucher aux progrès.
  static ParcoursJour proposer(Contenu c, Progres p) {
    final jour = Progres.cleJour(Progres.maintenant()),
        niveau = p.niveauScolaire;
    try {
      final brut = p.prefs.getString(p.cle(cleSauvegarde));
      final j = jsonDecode(brut ?? '{}');
      if (j is Map && j['jour'] == jour && j['niveau'] == niveau?.name) {
        final a = c.activites.where((a) => a.num == j['lecon']).firstOrNull;
        final jeu = a == null ? null : jeuxDesCours(c)[a.num];
        if (a != null && jeu != null && jeu.id == j['jeu']) {
          return ParcoursJour(
            jour: jour,
            profil: p.profilActif,
            niveau: niveau,
            lecon: a,
            jeu: jeu,
            revisions: {
              if (j['revisions'] case final List l)
                for (final q in l.whereType<String>().take(Revisions.parSeance))
                  q,
            },
          );
        }
      }
    } catch (_) {
      // Une ancienne version ou une donnée illisible ne bloque jamais l'école.
    }
    final associes = jeuxDesCours(c);
    final tousAvecJeu = c.parcours
        .where((a) => associes.containsKey(a.num))
        .toList();
    // seulement les classes ouvertes ; aucune encore choisie : la page de la leçon demande la classe
    final ouvertes = tousAvecJeu.where(p.leconOuverte).toList();
    final avecJeu = ouvertes.isEmpty ? tousAvecJeu : ouvertes;
    final nouvelles = avecJeu.where((a) => !p.faite(a.num)).toList();
    final choix = nouvelles.isNotEmpty ? nouvelles : avecJeu;
    final ordre = {for (final (i, a) in choix.indexed) a.num: i};
    choix.sort((a, b) {
      if (niveau != null) {
        final d = niveau
            .distance(a.ageMin)
            .compareTo(niveau.distance(b.ageMin));
        if (d != 0) return d;
      }
      final court = (_minutes(a) > 15 ? 1 : 0).compareTo(
        _minutes(b) > 15 ? 1 : 0,
      );
      if (court != 0) return court;
      return ordre[a.num]!.compareTo(ordre[b.num]!);
    });
    final lecon = choix.first;
    return ParcoursJour(
      jour: jour,
      profil: p.profilActif,
      niveau: niveau,
      lecon: lecon,
      jeu: associes[lecon.num]!,
      revisions: {
        for (final q in p.questionsDuJour(c).take(Revisions.parSeance))
          _idQuestion(q),
      },
    );
  }

  bool estActuel(Progres p) =>
      profil == p.profilActif && jour == Progres.cleJour(Progres.maintenant());

  Future<void> garder(Progres p) async {
    if (!estActuel(p)) return;
    await p.prefs.setString(
      p.cle(cleSauvegarde),
      jsonEncode({
        'jour': jour,
        'niveau': niveau?.name,
        'lecon': lecon.num,
        'jeu': jeu.id,
        'revisions': revisions.toList(),
      }),
    );
  }

  bool leconFaite(Progres p) =>
      estActuel(p) && p.faitAujourdhui('lecon:${lecon.num}');
  bool jeuFait(Progres p) => estActuel(p) && p.faitAujourdhui('jeu:${jeu.id}');
  bool jeuOuvert(Progres p, Contenu c) => p.ouvert(jeu, c);

  List<QuestionARevoir> questionsRestantes(Contenu c, Progres p) => estActuel(p)
      ? p
            .questionsDuJour(c)
            .where((q) => revisions.contains(_idQuestion(q)))
            .toList()
      : const [];
  int revisionsFaites(Contenu c, Progres p) =>
      revisions.length - questionsRestantes(c, p).length;

  String get _vueFamille => 'parcours-famille:${lecon.num}';
  String get _partage => 'parcours-partage:${lecon.num}';
  bool _consigne(Progres p, String action) =>
      estActuel(p) && p.journal.contains('$jour|$action');
  bool familleVue(Progres p) => _consigne(p, _vueFamille);
  bool partageFait(Progres p) => _consigne(p, _partage);

  Future<void> voirFamille(Progres p) => _noterGeste(p, _vueFamille);
  Future<void> partager(Progres p) => _noterGeste(p, _partage);
  Future<void> _noterGeste(Progres p, String action) async {
    if (!estActuel(p) || _consigne(p, action)) return;
    await p.consigner(action);
    p.rafraichir();
  }

  int get total => revisions.isEmpty ? 4 : 5;
  int faits(Contenu c, Progres p) => !estActuel(p)
      ? 0
      : [
          leconFaite(p),
          jeuFait(p),
          familleVue(p),
          partageFait(p),
          if (revisions.isNotEmpty) questionsRestantes(c, p).isEmpty,
        ].where((fait) => fait).length;
}
