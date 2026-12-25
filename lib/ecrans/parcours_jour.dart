import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/aventure.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/parcours_jour.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import 'activite.dart';
import 'jeu_cartes.dart';
import 'aventure.dart';
import 'devoir.dart';
import 'jeux.dart';
import 'quiz.dart';

/// La première porte de l'accueil : toujours accessible, sans série à entretenir ni récompense artificielle.
class BoutonParcoursJour extends StatelessWidget {
  const BoutonParcoursJour({
    super.key,
    required this.contenu,
    required this.progres,
    required this.allerA,
  });
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: progres,
    builder: (context, _) {
      final parcours = ParcoursJour.proposer(contenu, progres),
          faits = parcours.faits(contenu, progres);
      return Semantics(
        button: true,
        label: 'Mon parcours du jour, $faits sur ${parcours.total} étapes',
        child: Material(
          color: Couleurs.sapin,
          borderRadius: BorderRadius.circular(26),
          child: InkWell(
            key: const Key('parcours-jour'),
            borderRadius: BorderRadius.circular(26),
            onTap: () async {
              await parcours.garder(progres);
              if (!context.mounted || !parcours.estActuel(progres)) {
                return;
              }
              await Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => EcranParcoursJour(
                    contenu: contenu,
                    progres: progres,
                    parcours: parcours,
                    allerA: allerA,
                  ),
                ),
              );
            },
            child: _FondParcours(
              image: 'assets/jeux/aventure/decor-ecole-foret.webp',
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    const Renardeau('cartable', hauteur: 90),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            parcours.niveau == null
                                ? 'UNE LEÇON, UN JEU'
                                : 'CLASSE ${parcours.niveau!.libelle.toUpperCase()} · À TON RYTHME',
                            style: const TextStyle(
                              color: Color(0xFFF9E5B5),
                              fontSize: 11,
                              letterSpacing: .5,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Mon parcours du jour',
                            style: Theme.of(context).textTheme.headlineSmall!
                                .copyWith(color: Colors.white),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            faits == parcours.total
                                ? 'Bravo, tu as exploré à ton rythme !'
                                : faits == 0
                                ? 'Ta petite aventure pour aujourd’hui'
                                : 'Tu as déjà avancé : $faits/${parcours.total} étapes',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 13,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          const SizedBox(height: 8),
                          _Jalons(
                            faits: faits,
                            total: parcours.total,
                            sombre: true,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    const Icon(
                      Icons.arrow_circle_right_rounded,
                      color: Color(0xFFFFD98A),
                      size: 38,
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    },
  );
}

/// Une image officielle du monde sous le voile de couleur ; le texte reste lisible sur tout appareil.
class _FondParcours extends StatelessWidget {
  const _FondParcours({required this.image, required this.child});
  final String image;
  final Widget child;
  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(26),
    child: Stack(
      children: [
        Positioned.fill(
          child: Image.asset(
            image,
            fit: BoxFit.cover,
            alignment: const Alignment(.4, -.4),
            excludeFromSemantics: true,
            errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.sapin),
          ),
        ),
        const Positioned.fill(
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
                colors: [
                  Color(0xF5114131),
                  Color(0xED174D39),
                  Color(0x98275F45),
                ],
                stops: [0, .63, 1],
              ),
            ),
          ),
        ),
        child,
      ],
    ),
  );
}

class EcranParcoursJour extends StatelessWidget {
  const EcranParcoursJour({
    super.key,
    required this.contenu,
    required this.progres,
    required this.parcours,
    required this.allerA,
  });
  final Contenu contenu;
  final Progres progres;
  final ParcoursJour parcours;
  final ValueChanged<int> allerA;

  Future<void> _lecon(BuildContext context) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => EcranActivite(
        activite: parcours.lecon,
        contenu: contenu,
        progres: progres,
      ),
    ),
  );

  Future<void> _jeu(BuildContext context) => FicheJeu.ouvrir(
    context,
    jeu: parcours.jeu,
    contenu: contenu,
    progres: progres,
    versActivites: () => _lecon(context),
  );

  Future<void> _famille(BuildContext context) async {
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => EcranFamille(
          lecon: parcours.lecon,
          contenu: contenu,
          progres: progres,
        ),
      ),
    );
    if (context.mounted) await parcours.voirFamille(progres);
  }

  Future<void> _aventure(BuildContext context) async {
    final avant = progres.aventure;
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) =>
            EcranAventure(contenu: contenu, progres: progres, allerA: allerA),
      ),
    );
    if (!context.mounted) return;
    final apres = progres.aventure;
    final missionsAvant = (avant.sac['missions'] as List?)?.length ?? 0;
    final missionsApres = (apres.sac['missions'] as List?)?.length ?? 0;
    if (apres.eclats.length > avant.eclats.length ||
        apres.cristaux.length > avant.cristaux.length ||
        missionsApres > missionsAvant) {
      await parcours.partager(progres);
    }
  }

  Future<void> _maison(BuildContext context) async {
    final fait = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('À toi de raconter !'),
        content: const Text(
          'Avec un adulte, explique une chose que tu as apprise aujourd’hui. Trouve un exemple près de toi ou imagine un petit dessin. Pas besoin d’écran ni de preuve.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Plus tard'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('J’ai partagé !'),
          ),
        ],
      ),
    );
    if (fait == true && context.mounted) await parcours.partager(progres);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Mon parcours du jour')),
    body: SafeArea(
      top: false,
      child: ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          if (!parcours.estActuel(progres)) {
            return const Center(
              child: Text('Ton prochain parcours t’attend sur l’accueil.'),
            );
          }
          final lecon = parcours.lecon, jeu = parcours.jeu;
          final famille = FamilleCartes(lecon, Album(contenu, progres));
          final questions = parcours.questionsRestantes(contenu, progres);
          final faits = parcours.faits(contenu, progres),
              ouvert = parcours.jeuOuvert(progres, contenu);
          final matiere = contenu.salleDuChapitre(lecon.chap).matiere;
          final t = Theme.of(context).textTheme;
          return Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 620),
              child: ListView(
                key: const Key('parcours-liste'),
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
                children: [
                  _FondParcours(
                    image: 'assets/jeux/aventure/decor-ecole-foret.webp',
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  parcours.niveau == null
                                      ? 'TON PETIT VOYAGE'
                                      : 'TON VOYAGE · ${parcours.niveau!.libelle}',
                                  style: const TextStyle(
                                    color: Color(0xFFFFD98A),
                                    fontSize: 12,
                                    fontWeight: FontWeight.w800,
                                    letterSpacing: .6,
                                  ),
                                ),
                                const SizedBox(height: 5),
                                Text(
                                  faits == parcours.total
                                      ? 'Bravo, explorateur !'
                                      : 'Une étape à la fois',
                                  style: t.headlineMedium!.copyWith(
                                    color: Colors.white,
                                  ),
                                ),
                                const SizedBox(height: 5),
                                Text(
                                  '$faits sur ${parcours.total} étapes · à ton rythme',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 10),
                                _Jalons(
                                  faits: faits,
                                  total: parcours.total,
                                  sombre: true,
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 10),
                          const Renardeau('eleve-marche', hauteur: 88),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  if (parcours.revisions.isNotEmpty) ...[
                    _Etape(
                      cle: 'parcours-revisions',
                      numero: 0,
                      couleur: Couleurs.violet,
                      icone: Icons.psychology_rounded,
                      image: 'assets/renardeau/renardeau-reflechit.webp',
                      titre: 'Je réveille ma mémoire',
                      detail: questions.isEmpty
                          ? 'Tes souvenirs d’aujourd’hui sont revus.'
                          : '${questions.length} ${questions.length == 1 ? 'question à revoir' : 'questions à revoir'} en priorité · 2 min environ',
                      fait: questions.isEmpty,
                      action: questions.isEmpty ? 'Bravo !' : 'Réviser',
                      onTap: questions.isEmpty
                          ? null
                          : () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) => EcranQuiz.revision(
                                  revisions: questions,
                                  progres: progres,
                                ),
                              ),
                            ),
                    ),
                    const SizedBox(height: 10),
                  ],
                  Text(
                    'Mes missions du jour',
                    style: t.titleMedium!.copyWith(color: Couleurs.sapin),
                  ),
                  const SizedBox(height: 8),
                  _Etape(
                    cle: 'parcours-lecon',
                    numero: 1,
                    couleur: couleurHex(matiere.couleur),
                    icone: Icons.menu_book_rounded,
                    image: lecon.image,
                    titre: lecon.titre,
                    detail: '${matiere.titre} · ${lecon.duree} · une leçon',
                    fait: parcours.leconFaite(progres),
                    action: parcours.leconFaite(progres)
                        ? 'Revoir'
                        : 'Apprendre',
                    onTap: () => _lecon(context),
                  ),
                  const SizedBox(height: 10),
                  _Etape(
                    cle: 'parcours-jeu',
                    numero: 2,
                    couleur: jeu.couleur,
                    icone: jeu.icone,
                    image: jeu.affiche,
                    titre: jeu.titre,
                    detail: ouvert
                        ? 'Le jeu de ta leçon · à ton rythme'
                        : 'Ton jeu s’ouvre quand tu as terminé la leçon.',
                    fait: parcours.jeuFait(progres),
                    action: ouvert ? 'Jouer' : 'Voir la leçon',
                    onTap: ouvert ? () => _jeu(context) : () => _lecon(context),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'À ton rythme, pour aller plus loin',
                    style: t.titleMedium!.copyWith(color: Couleurs.sapin),
                  ),
                  const SizedBox(height: 8),
                  _Etape(
                    cle: 'parcours-cartes',
                    numero: 3,
                    couleur: const Color(0xFF95621B),
                    icone: Icons.style_rounded,
                    titre: 'Ma famille de cartes',
                    detail:
                        '${famille.gagnees.length}/5 cartes de cette leçon · elles grandissent avec toi.',
                    fait: parcours.familleVue(progres),
                    action: 'Voir mes cartes',
                    onTap: () => _famille(context),
                    supplement:
                        CarteDevoir.toutes.containsKey(lecon.num) &&
                            !progres.devoirFait(lecon.num)
                        ? TextButton.icon(
                            key: const Key('parcours-devoir'),
                            style: TextButton.styleFrom(
                              foregroundColor: Couleurs.sapin,
                              textStyle: const TextStyle(
                                fontFamily: 'Nunito',
                                fontSize: 13,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            onPressed: () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) => EcranDevoir(
                                  activite: lecon,
                                  contenu: contenu,
                                  progres: progres,
                                ),
                              ),
                            ),
                            icon: const Icon(Icons.edit_note_rounded),
                            label: const Text('Faire le devoir pour avancer'),
                          )
                        : null,
                  ),
                  const SizedBox(height: 10),
                  _Etape(
                    cle: 'parcours-maison',
                    numero: 4,
                    couleur: Couleurs.sapin,
                    icone: Icons.favorite_rounded,
                    image: 'assets/jeux/aventure/carte.webp',
                    titre: 'Je partage ou j’explore',
                    detail:
                        'Raconte à un adulte ce que tu as appris, ou poursuis ton aventure.',
                    fait: parcours.partageFait(progres),
                    action: 'À la maison',
                    onTap: () => _maison(context),
                    supplement: TextButton.icon(
                      key: const Key('parcours-aventure'),
                      style: TextButton.styleFrom(
                        foregroundColor: Couleurs.sapin,
                        textStyle: const TextStyle(
                          fontFamily: 'Nunito',
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      onPressed: () => _aventure(context),
                      icon: const Icon(Icons.explore_rounded),
                      label: const Text('Explorer les six éléments'),
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'Tu peux faire une pause quand tu veux. Aucun point perdu si tu reviens demain.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 13,
                      color: Couleurs.encre,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    ),
  );
}

class _Jalons extends StatelessWidget {
  const _Jalons({
    required this.faits,
    required this.total,
    required this.sombre,
  });
  final int faits, total;
  final bool sombre;
  @override
  Widget build(BuildContext context) => Semantics(
    label: '$faits étapes terminées sur $total',
    child: Row(
      children: [
        for (var i = 0; i < total; i++) ...[
          if (i > 0) const SizedBox(width: 5),
          Expanded(
            child: Container(
              height: 8,
              decoration: BoxDecoration(
                color: i < faits
                    ? const Color(0xFFFFD98A)
                    : (sombre ? const Color(0xFF427A64) : Couleurs.orangeClair),
                borderRadius: BorderRadius.circular(8),
              ),
            ),
          ),
        ],
      ],
    ),
  );
}

class _Etape extends StatelessWidget {
  const _Etape({
    required this.cle,
    required this.numero,
    required this.couleur,
    required this.icone,
    required this.titre,
    required this.detail,
    required this.fait,
    required this.action,
    required this.onTap,
    this.supplement,
    this.image,
  });
  final String cle, titre, detail, action;
  final String? image;
  final int numero;
  final Color couleur;
  final IconData icone;
  final bool fait;
  final VoidCallback? onTap;
  final Widget? supplement;

  Widget _vignette() {
    final fond = couleur.withValues(alpha: .13);
    Widget iconeSeule() => ColoredBox(
      color: fond,
      child: Center(child: Icon(icone, color: couleur, size: 31)),
    );
    return SizedBox(
      width: 64,
      height: 68,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned.fill(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(15),
              child: image == null
                  ? iconeSeule()
                  : Image.asset(
                      image!,
                      fit: numero == 0 ? BoxFit.contain : BoxFit.cover,
                      excludeFromSemantics: true,
                      errorBuilder: (_, _, _) => iconeSeule(),
                    ),
            ),
          ),
          Positioned(
            right: -3,
            bottom: -3,
            child: Container(
              width: 25,
              height: 25,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: fait ? Couleurs.vert : Couleurs.encre,
                border: Border.all(color: Colors.white, width: 2),
              ),
              child: Center(
                child: fait
                    ? const Icon(
                        Icons.check_rounded,
                        color: Colors.white,
                        size: 15,
                      )
                    : numero == 0
                    ? const Icon(
                        Icons.bolt_rounded,
                        color: Color(0xFFFFD98A),
                        size: 15,
                      )
                    : Text(
                        '$numero',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w800,
                          fontSize: 12,
                        ),
                      ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final teinte = numero == 0
        ? const Color(0xFFF9F5FF)
        : fait
        ? const Color(0xFFF4FCF6)
        : Colors.white;
    final trait = fait
        ? const Color(0xFF81BB90)
        : numero == 0
        ? const Color(0xFFD8C9EC)
        : const Color(0xFFE9E2D6);
    return Container(
      decoration: BoxDecoration(
        color: teinte,
        border: Border.all(color: trait, width: 1.4),
        borderRadius: BorderRadius.circular(22),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0C23324A),
            blurRadius: 9,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(22),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Semantics(
              button: onTap != null,
              label:
                  '${numero == 0 ? 'Révision' : 'Étape $numero'} : $titre, ${fait ? 'terminée' : action}',
              child: InkWell(
                key: Key(cle),
                onTap: onTap,
                borderRadius: BorderRadius.circular(22),
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Row(
                    children: [
                      _vignette(),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              numero == 0
                                  ? 'À REVOIR AUJOURD’HUI'
                                  : fait
                                  ? 'ÉTAPE $numero · TERMINÉE'
                                  : 'ÉTAPE $numero',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                                color: fait
                                    ? Couleurs.sapin
                                    : const Color(0xFF53627A),
                                letterSpacing: .5,
                              ),
                            ),
                            const SizedBox(height: 1),
                            Text(
                              titre,
                              style: Theme.of(context).textTheme.titleMedium!
                                  .copyWith(fontWeight: FontWeight.w800),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              detail,
                              style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w600,
                                color: Couleurs.encre,
                                height: 1.3,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: fait
                                    ? const Color(0xFFDDEFE2)
                                    : const Color(0xFFE5EEF9),
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                action,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w800,
                                  color: fait
                                      ? Couleurs.sapin
                                      : const Color(0xFF20518E),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 5),
                      Icon(
                        fait
                            ? Icons.check_rounded
                            : Icons.chevron_right_rounded,
                        color: fait ? Couleurs.vert : Couleurs.bleu,
                        size: 23,
                      ),
                    ],
                  ),
                ),
              ),
            ),
            if (supplement != null) ...[
              Divider(height: 1, color: trait, indent: 12, endIndent: 12),
              supplement!,
            ],
          ],
        ),
      ),
    );
  }
}
