import '../jeux/catalogue.dart';
import 'boutique.dart';
import 'contenu.dart';
import 'parcours_jour.dart';
import 'progres.dart';

/// « 1 jour, 1 leçon, 1 jeu » : chaque jour, une leçon à faire puis un jeu à jouer. Le tirage est gardé toute la
/// journée (il ne change pas quand la leçon est faite) et suit le programme : la leçon vient des prochaines leçons
/// pas encore faites, le jeu des jeux déjà ouverts, en priorité ceux qui n'ont pas leurs trois étoiles.
class Defi {
  const Defi(this.lecon, this.jeu);
  final Activite lecon;
  final Jeu jeu;

  bool leconFaite(Progres p) => p.faitAujourdhui('lecon:${lecon.num}');
  bool jeuFait(Progres p) => p.faitAujourdhui('jeu:${jeu.id}');
  int etapes(Progres p) => (leconFaite(p) ? 1 : 0) + (jeuFait(p) ? 1 : 0);

  /// Le jeu se joue après la leçon, comme partout dans l'application (on apprend d'abord).
  bool jeuOuvert(Progres p, Contenu c) => leconFaite(p) || p.ouvert(jeu, c);

  static Defi duJour(Contenu c, Progres p) {
    final garde = p.defiEnregistre;
    final parcours = ParcoursJour.proposer(c, p);
    if (garde != null) {
      final a = c.activites.where((x) => x.num == garde.$1).firstOrNull;
      final j = jeux.where((x) => x.id == garde.$2).firstOrNull;
      // Respecte un défi déjà commencé avant une mise à jour ou un changement de classe.
      if (a != null && j != null && (p.defiReussi || p.faitAujourdhui('lecon:${a.num}') || p.faitAujourdhui('jeu:${j.id}') || (a.num == parcours.lecon.num && j.id == parcours.jeu.id))) return Defi(a, j);
    }
    // Le défi historique et le nouveau parcours partagent les mêmes deux premières étapes.
    // Les rappels et la série déjà enregistrée restent compatibles, sans deuxième récompense.
    final d = Defi(parcours.lecon, parcours.jeu);
    parcours.garder(p);
    p.enregistrerDefi(d.lecon.num, d.jeu.id);
    return d;
  }

  /// Tirage stable pour une date donnée.
  static Defi tirer(Contenu c, Progres p, DateTime jour) {
    final graine = jour.year * 372 + jour.month * 31 + jour.day;
    final aFaire = [
      for (final a in c.parcours)
        if (!p.faite(a.num) && p.leconOuverte(a)) a,
    ];
    final lecons = aFaire.isEmpty ? c.activites : aFaire.take(6).toList();
    final lecon = lecons[graine % lecons.length];
    final ouverts = [
      for (final j in jeux)
        if (p.ouvert(j, c)) j,
    ];
    final aGagner = [
      for (final j in ouverts)
        if (p.etoilesJeu(j.id) < 3) j,
    ];
    final choix = aGagner.isNotEmpty ? aGagner : (ouverts.isNotEmpty ? ouverts : [jeux.first]);
    return Defi(lecon, choix[(graine * 7 + 3) % choix.length]);
  }
}
