import 'dart:math';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/revisions.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/fete.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/voix.dart';
import 'album.dart';

/// Étoiles d'un « vrai ou faux » : 3 sans erreur, 2 avec une erreur, 1 sinon.
int etoilesQuiz(int justes, int total) => justes == total ? 3 : (justes == total - 1 ? 2 : 1);

/// Le quiz d'une leçon, sur sa propre page : une question à la fois, deux gros boutons « Vrai » et « Faux »,
/// et une animation à chaque réponse (Renardeau fête la bonne réponse avec des confettis ; après une erreur, il
/// encourage et montre la bonne réponse, sans jamais se moquer). À la fin : les étoiles, notées dans les progrès.
class EcranQuiz extends StatefulWidget {
  const EcranQuiz({super.key, required Activite this.activite, required this.progres, required this.couleur, required this.clair, this.contenu}) : revisions = const [];

  /// Une séance de révision : des questions ratées, venues de plusieurs leçons. Elle ne change pas les étoiles.
  const EcranQuiz.revision({super.key, required this.revisions, required this.progres})
      : activite = null,
        couleur = Couleurs.violet,
        clair = const Color(0xFFECE4FC),
        contenu = null;

  /// Pour montrer la carte gagnée à la fin.
  final Contenu? contenu;
  final Activite? activite;
  final List<QuestionARevoir> revisions;
  final Progres progres;
  final Color couleur, clair;

  /// Ouvre le quiz ; renvoie le nombre d'étoiles gagnées (null si l'enfant l'a quitté avant la fin).
  static Future<int?> ouvrir(BuildContext context, {required Activite activite, required Progres progres, required Color couleur, required Color clair, Contenu? contenu}) =>
      Navigator.of(context).push<int>(PageRouteBuilder(
        transitionDuration: const Duration(milliseconds: 450),
        pageBuilder: (_, _, _) => EcranQuiz(activite: activite, progres: progres, couleur: couleur, clair: clair, contenu: contenu),
        transitionsBuilder: (_, anim, _, child) => SlideTransition(position: Tween(begin: const Offset(0, 1), end: Offset.zero).chain(CurveTween(curve: Curves.easeOutCubic)).animate(anim), child: child),
      ));

  @override
  State<EcranQuiz> createState() => _EcranQuizState();
}

class _EcranQuizState extends State<EcranQuiz> with TickerProviderStateMixin {
  late final revision = widget.activite == null;
  late final items = revision ? [for (final q in widget.revisions) q.phrase] : widget.activite!.items;
  late final reponses = revision ? [for (final q in widget.revisions) q.reponse] : widget.activite!.reponses;
  late final total = items.length;
  late List<bool?> choix = List<bool?>.filled(total, null);
  int i = 0;
  bool fini = false;
  int etoiles = 0, avant = 0;

  /// Secousse douce du bouton choisi quand la réponse n'est pas la bonne.
  late final AnimationController secousse = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));

  bool? get reponse => choix[i];
  bool get juste => reponse == reponses[i];
  int get justes => [for (var k = 0; k < total; k++) choix[k] == reponses[k]].where((x) => x).length;

  @override
  void initState() {
    super.initState();
    _lireQuestion();
  }

  void _lireQuestion() {
    if (!widget.progres.lectureAuto) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) Voix.instance.dire(items[i]);
    });
  }

  void _repondre(bool v) {
    if (reponse != null) return;
    setState(() => choix[i] = v);
    final bien = v == reponses[i];
    if (revision) {
      final q = widget.revisions[i];
      widget.progres.noterRevision(q.lecon.num, q.question, juste: bien);
    } else if (!bien) {
      widget.progres.aRevoirDemain(widget.activite!.num, i);
    }
    if (!bien && Anim.permises(context)) secousse.forward(from: 0);
    if (!widget.progres.lectureAuto) return;
    if (bien) {
      Voix.instance.dire('Bravo, c\'est ça !');
    } else {
      Voix.instance.dire('Presque ! La bonne réponse est : ${reponses[i] ? 'vrai' : 'faux'}.');
    }
  }

  Future<void> _suivant() async {
    await Voix.instance.arreter();
    if (i < total - 1) {
      setState(() => i++);
      _lireQuestion();
      return;
    }
    etoiles = etoilesQuiz(justes, total);
    if (!revision) avant = widget.progres.etoiles(widget.activite!.num);
    if (!revision) await widget.progres.noter(widget.activite!.num, etoiles);
    if (!mounted) return;
    setState(() => fini = true);
    if (widget.progres.lectureAuto) Voix.instance.direClip(etoiles == 3 ? 'bravo-3' : 'activite-finie');
    final c = widget.contenu, score = (justes, total);
    if (revision || c == null) {
      await Fete.montrer(context, Fete(titre: justes == total ? 'Bravo !' : 'Bien joué !', couleur: widget.couleur, etoiles: revision ? null : etoiles, score: score));
    } else {
      await CarteGagnee.feter(context, contenu: c, progres: widget.progres, fete: CarteGagnee.fete(contenu: c, progres: widget.progres, activite: widget.activite!, avant: avant, etoiles: etoiles, couleur: widget.couleur, score: score));
    }
  }

  void _recommencer() {
    Voix.instance.arreter();
    setState(() {
      choix = List<bool?>.filled(total, null);
      i = 0;
      fini = false;
    });
    _lireQuestion();
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    secousse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        body: Colonne(child: SafeArea(
          child: Stack(children: [
            Column(children: [
              _barreHaut(),
              Expanded(child: AnimatedSwitcher(duration: const Duration(milliseconds: 380), child: fini ? _resultat() : _question())),
            ]),
            if (!fini && reponse == true && juste || fini && etoiles == 3) Positioned.fill(key: ValueKey('confettis-$i-$fini'), child: const Confettis(nombre: 60)),
          ]),
        )),
      );

  Widget _barreHaut() => Padding(
        padding: const EdgeInsets.fromLTRB(6, 6, 14, 4),
        child: Row(children: [
          IconButton(key: const Key('quiz-fermer'), tooltip: 'Fermer le quiz', iconSize: 32, onPressed: () => Navigator.of(context).pop(fini ? etoiles : null), icon: Icon(Icons.close_rounded, color: widget.couleur)),
          Expanded(
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              // une pastille par question : verte (juste), orange (à revoir), pleine (en cours), vide (à venir)
              for (var k = 0; k < total; k++)
                AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  width: k == i && !fini ? 30 : 18,
                  height: 18,
                  decoration: BoxDecoration(
                    color: choix[k] == null ? (k == i && !fini ? widget.couleur : Colors.white) : (choix[k] == reponses[k] ? Couleurs.vert : Couleurs.or),
                    borderRadius: BorderRadius.circular(9),
                    border: Border.all(color: widget.couleur, width: 2),
                  ),
                  child: choix[k] == null ? null : Icon(choix[k] == reponses[k] ? Icons.check_rounded : Icons.refresh_rounded, size: 13, color: Colors.white),
                ),
            ]),
          ),
          const SizedBox(width: 48),
        ]),
      );

  Widget _question() {
    final r = reponse;
    final anim = r == null ? Animations3D.reflechir : (juste ? (i.isEven ? Animations3D.bravo : Animations3D.hourra) : Animations3D.courage);
    return ListView(
      key: ValueKey('question-$i'),
      padding: const EdgeInsets.fromLTRB(18, 0, 18, 24),
      children: [
        Renardeau3D(key: const Key('quiz-renardeau'), perso: prof, animation: anim, pose2d: r == null ? 'reflechit' : (juste ? 'applaudit' : 'tableau'), hauteur: 190),
        Entree(
          key: ValueKey('carte-$i'),
          dx: 60,
          dy: 0,
          child: Carte(
            bord: widget.clair,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(child: Text('Question ${i + 1} sur $total', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: widget.couleur))),
                BoutonEcouter(items[i], couleur: widget.couleur, taille: 48),
              ]),
              if (revision) Text('Leçon ${widget.revisions[i].lecon.num} · ${widget.revisions[i].lecon.titre}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
              const SizedBox(height: 6),
              Text(items[i], key: const Key('quiz-phrase'), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 24, height: 1.2, color: Couleurs.encre)),
            ]),
          ),
        ),
        const SizedBox(height: 18),
        Row(children: [
          Expanded(child: _bouton(true)),
          const SizedBox(width: 14),
          Expanded(child: _bouton(false)),
        ]),
        const SizedBox(height: 14),
        if (r != null) Entree(key: ValueKey('retour-$i'), echelle: .6, child: _retour()),
      ],
    );
  }

  Widget _bouton(bool valeur) {
    final r = reponse;
    final c = valeur ? Couleurs.vert : Couleurs.rouge;
    final choisi = r == valeur;
    final bonne = r != null && reponses[i] == valeur;
    final eteint = r != null && !choisi && !bonne;
    Widget b = Opacity(
      opacity: eteint ? .35 : (choisi && !bonne ? .75 : 1),
      child: AnimatedScale(
        scale: choisi && juste ? 1.08 : 1,
        duration: const Duration(milliseconds: 500),
        curve: Curves.elasticOut,
        child: Semantics(
          button: true,
          label: valeur ? 'Vrai' : 'Faux',
          child: Material(
            color: c,
            borderRadius: BorderRadius.circular(26),
            child: InkWell(
              key: Key(valeur ? 'quiz-vrai' : 'quiz-faux'),
              borderRadius: BorderRadius.circular(26),
              onTap: r == null ? () => _repondre(valeur) : null,
              child: Container(
                height: 104,
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(26), border: Border.all(color: bonne ? Couleurs.or : Colors.transparent, width: 5)),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Icon(bonne ? Icons.check_circle_rounded : (choisi ? Icons.cancel_rounded : (valeur ? Icons.thumb_up_alt_rounded : Icons.thumb_down_alt_rounded)), color: Colors.white, size: 40),
                  Text(valeur ? 'Vrai' : 'Faux', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, color: Colors.white, height: 1.1)),
                  if (choisi && !bonne) const Text('ton choix', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: Colors.white)),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
    if (choisi && !juste) {
      b = AnimatedBuilder(animation: secousse, child: b, builder: (_, child) => Transform.translate(offset: Offset(sin(secousse.value * pi * 6) * 12 * (1 - secousse.value), 0), child: child));
    }
    return b;
  }

  Widget _retour() {
    final bien = juste;
    final dernier = i == total - 1;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Container(
        key: Key(bien ? 'quiz-bravo' : 'quiz-presque'),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(color: bien ? const Color(0xFFE3F4E8) : Couleurs.papier, borderRadius: BorderRadius.circular(22), border: Border.all(color: bien ? Couleurs.vert : Couleurs.or, width: 3)),
        child: Row(children: [
          Icon(bien ? Icons.celebration_rounded : Icons.lightbulb_rounded, size: 40, color: bien ? Couleurs.vert : const Color(0xFFB27800)),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(bien ? (i.isEven ? 'Bravo, c\'est ça !' : 'Super, bien vu !') : 'Presque ! Ce n\'est pas grave.', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, color: Couleurs.encre)),
              Text('La bonne réponse : ${reponses[i] ? 'VRAI' : 'FAUX'}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5, color: Couleurs.encre)),
            ]),
          ),
        ]),
      ),
      const SizedBox(height: 14),
      GrosBouton(key: const Key('quiz-suivant'), texte: dernier ? (revision ? 'Voir mes réponses' : 'Voir mes étoiles') : 'Question suivante', icone: dernier ? (revision ? Icons.checklist_rounded : Icons.star_rounded) : Icons.arrow_forward_rounded, couleur: widget.couleur, hauteur: 72, onTap: _suivant),
    ]);
  }

  /// Le professeur de la matière ; en révision, plusieurs matières se mélangent : c'est le guide de l'enfant.
  late final prof = Equipe.presentateur(widget.contenu?.chapitres.where((c) => c.n == widget.activite?.chap).firstOrNull?.matiere);

  Widget _resultat() => ListView(
        key: const ValueKey('resultat'),
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 24),
        children: [
          Renardeau3D(perso: prof, animation: etoiles == 3 ? Animations3D.leverLesBras : Animations3D.applaudir, pose2d: etoiles == 3 ? 'eleve-trophee' : 'applaudit', hauteur: 210),
          Text(etoiles == 3 ? 'Bravo, champion !' : 'Bien joué !', key: const Key('quiz-fin'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium),
          Text('$justes bonne${justes > 1 ? 's' : ''} réponse${justes > 1 ? 's' : ''} sur $total', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
          const SizedBox(height: 6),
          if (revision)
            Text(
              justes == total ? 'Je te les reposerai plus tard, pour bien les retenir.' : 'Les questions ratées reviennent demain.',
              textAlign: TextAlign.center,
              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
            )
          else
            Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            for (var k = 0; k < 3; k++) Entree(ordre: 2 + k * 3, echelle: 0, dy: 0, child: Icon(k < etoiles ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: 64)),
          ]),
          if (widget.contenu case final c?) Padding(padding: const EdgeInsets.only(top: 12), child: Center(child: CarteGagnee(contenu: c, progres: widget.progres, activite: widget.activite!, avant: avant))),
          const SizedBox(height: 10),
          // ce qu'il faut retenir : chaque phrase avec sa bonne réponse
          for (var k = 0; k < total; k++)
            Entree(
              ordre: 4 + k,
              child: Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(children: [
                  Icon(choix[k] == reponses[k] ? Icons.check_circle_rounded : Icons.lightbulb_rounded, color: choix[k] == reponses[k] ? Couleurs.vert : const Color(0xFFB27800), size: 26),
                  const SizedBox(width: 8),
                  Expanded(child: Text(items[k], style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5))),
                  const SizedBox(width: 6),
                  Pastille(reponses[k] ? 'vrai' : 'faux', couleur: reponses[k] ? Couleurs.vert : Couleurs.rouge, plein: true),
                ]),
              ),
            ),
          const SizedBox(height: 12),
          if (!revision && etoiles < 3) ...[
            GrosBouton(key: const Key('quiz-rejouer'), texte: 'Refaire le quiz', sousTexte: 'pour gagner plus d\'étoiles', icone: Icons.replay_rounded, couleur: Couleurs.encre, onTap: _recommencer),
            const SizedBox(height: 10),
          ],
          GrosBouton(key: const Key('quiz-terminer'), texte: 'Continuer', icone: Icons.arrow_forward_rounded, couleur: widget.couleur, hauteur: 72, onTap: () => Navigator.of(context).pop(etoiles)),
        ],
      );
}
