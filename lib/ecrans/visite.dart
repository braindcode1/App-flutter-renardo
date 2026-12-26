import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/geste.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';

/// Une étape de la visite : ce que dit Renardeau, et le vrai bouton qu'il montre.
class EtapeVisite {
  const EtapeVisite({required this.titre, required this.texte, required this.animation, required this.pose, required this.couleur, required this.icone, this.cible, this.geste = Geste.toucher, this.sansVoix = false, this.clip});
  final String titre, texte, animation, pose;
  final Color couleur;
  final IconData icone;

  /// La clé du bouton montré ; null : l'étape explique un geste qui se fait sur un autre écran.
  final String? cible;

  /// Le geste que la main refait : sur le bouton montré, ou au milieu de l'écran s'il se fait ailleurs.
  final Geste geste;

  /// Pas encore enregistrée : la phrase s'affiche, Riko la montre sans la dire.
  final bool sansVoix;

  /// L'enregistrement à jouer, quand la même phrase existe avec deux voix.
  final String? clip;
}

/// Le tutoriel de la première utilisation, dans l'ordre du chemin de l'accueil. Chaque texte a son enregistrement dans `assets/voix/`.
const etapesVisite = [
  EtapeVisite(cible: 'ecouter-accueil', titre: 'Je te lis tout', texte: 'Tu vois le haut-parleur ? Appuie dessus et je lis le texte à voix haute. Appuie encore pour m\'arrêter.', animation: Animations3D.ecoute, pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.volume_up_rounded),
  EtapeVisite(cible: 'jouer', titre: 'Appuie sur le gros bouton', texte: 'Sur l\'accueil, le gros bouton orange lance ta prochaine activité. Un seul appui, et c\'est parti !', animation: Animations3D.parleDroite, pose: 'tableau', couleur: Couleurs.orange, icone: Icons.play_circle_fill_rounded),
  EtapeVisite(titre: 'Glisse ton doigt', texte: 'Glisse ton doigt vers le haut pour voir la suite.', geste: Geste.glisserHaut, animation: Animations3D.montrerEnHaut, pose: 'eleve-tablette', couleur: Couleurs.bleu, icone: Icons.swipe_up_rounded),
  EtapeVisite(cible: 'riko-chaque-jour', clip: 'reseau-01', titre: 'Riko chaque jour', texte: 'Bienvenue dans « Riko chaque jour » ! Ici, un nouveau sujet s\'ouvre tous les matins, à sept heures.', animation: Animations3D.saute, pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.alarm_rounded),
  EtapeVisite(cible: 'matieres-haut', titre: 'Les matières', texte: 'Les bulles autour de moi, ce sont les matières. Touche une bulle, et tu vois toutes ses leçons.', animation: Animations3D.parle, pose: 'cartable', couleur: Couleurs.vert, icone: Icons.bubble_chart_rounded),
  EtapeVisite(cible: 'choisir-perso', titre: 'Choisis ton copain', texte: 'Touche ici pour changer de copain, ou pour habiller ton élève.', animation: Animations3D.danse, pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.checkroom_rounded),
  EtapeVisite(cible: 'presentation', titre: 'La visite en 3D', texte: 'Avec ce bouton jaune, je te fais la visite en 3D. Je te présente les matières et les jeux, un par un.', animation: Animations3D.coucou, pose: 'eleve-marche', couleur: Couleurs.or, icone: Icons.view_in_ar_rounded),
  EtapeVisite(cible: 'aventure', titre: 'L\'aventure', texte: 'Avec moi, pars explorer six mondes !', animation: Animations3D.montrerEnHaut, pose: 'eleve-marche', couleur: Couleurs.sapin, icone: Icons.explore_rounded),
  EtapeVisite(cible: 'bibliotheque', titre: 'La bibliothèque', texte: 'Ici, c\'est ma bibliothèque. Touche-la, et choisis un livre !', animation: Animations3D.presenterADroite, pose: 'lecture', couleur: Couleurs.sapin, icone: Icons.auto_stories_rounded),
  EtapeVisite(cible: 'ouvrir-recre', titre: 'La récré', texte: 'C\'est la récré ! Foot, basket, ping-pong, tennis ou billes : joue seul, ou avec un ami.', animation: Animations3D.saute, pose: 'eleve-trophee', couleur: Couleurs.bleu, icone: Icons.sports_soccer_rounded),
  EtapeVisite(cible: 'ouvrir-avatar', titre: 'Ton avatar', texte: 'Ici, c\'est ton avatar. Habille-le, parle avec lui, et fais-toi des copains d\'école !', animation: Animations3D.coucou, pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.face_rounded),
  EtapeVisite(cible: 'musique', titre: 'La musique', texte: 'En musique, on chante, on écoute, on découvre les instruments du monde entier, et on invente ses propres mélodies.', animation: Animations3D.saute, pose: 'eleve-trophee', couleur: Couleurs.rouge, icone: Icons.music_note_rounded),
  EtapeVisite(cible: 'ouvrir-cantine', titre: 'La cantine', texte: 'Ici, c\'est la cantine ! Regarde le menu du jour, cuisine avec tes parents, et prépare la liste de courses.', animation: Animations3D.presenterADroite, pose: 'famille', couleur: Couleurs.vert, icone: Icons.restaurant_rounded),
  EtapeVisite(cible: 'album', titre: 'Ton album', texte: 'Voici ton album. Tu y retrouves tes cartes, tes équipes, tes diplômes et la carte du monde.', animation: Animations3D.bravo, pose: 'eleve-trophee', couleur: Couleurs.sapin, icone: Icons.style_rounded),
  EtapeVisite(titre: 'Les petites révisions', texte: 'Chaque jour, je te repose quelques questions déjà vues. C\'est comme ça qu\'on n\'oublie pas !', animation: Animations3D.reflechir, pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.replay_rounded),
  EtapeVisite(cible: 'onglet-0', titre: 'La petite maison', texte: 'La petite maison te ramène toujours ici, à l\'accueil. Si tu es perdu, appuie dessus !', animation: Animations3D.montrerEnBas, pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.home_rounded),
  EtapeVisite(cible: 'onglet-1', titre: 'Mon école', texte: 'Ici, c\'est la carte de mon école. Choisis une classe, entre, et fais ses leçons.', animation: Animations3D.parle, pose: 'cartable', couleur: Couleurs.bleu, icone: Icons.map_rounded),
  EtapeVisite(titre: 'Bouge la carte', texte: 'Sur la carte, glisse un doigt pour avancer. Écarte deux doigts pour t\'approcher.', geste: Geste.pincer, animation: Animations3D.presenterEcran, pose: 'eleve-tablette', couleur: Couleurs.bleu, icone: Icons.pinch_rounded),
  EtapeVisite(cible: 'onglet-2', titre: 'Ouvre mes jeux 3D', texte: 'Chaque activité terminée te rapproche d\'un jeu. Dans l\'onglet Jeux, cours, trie et choisis la bonne porte avec moi !', animation: Animations3D.saute, pose: 'eleve-trophee', couleur: Couleurs.rouge, icone: Icons.sports_esports_rounded),
  EtapeVisite(cible: 'onglet-3', titre: 'Ma classe', texte: 'Dans Ma classe, tu choisis ton niveau, du CP à la terminale. Demande à un adulte de regarder avec toi.', animation: Animations3D.leverLaMain, pose: 'tableau', couleur: Couleurs.sapin, icone: Icons.school_rounded),
  EtapeVisite(cible: 'onglet-3', titre: 'Le défi du jour', texte: 'Un cours et un jeu, chaque jour : c\'est ton défi du jour !', animation: Animations3D.compter, pose: 'eleve-trophee', couleur: Couleurs.orange, icone: Icons.today_rounded),
  EtapeVisite(cible: 'onglet-4', titre: 'À toi de jouer !', texte: 'Tu peux revoir ce tutoriel quand tu veux, dans l\'espace Parents. Allez, on y va !', animation: Animations3D.danse, pose: 'applaudit', couleur: Couleurs.violet, icone: Icons.family_restroom_rounded),
];

/// La visite de la page d'un cours, à la première leçon ouverte puis avec le bouton « Comment ça marche ? ».
/// Que des phrases déjà enregistrées : aucune nouvelle voix. L'ordre suit la page, de haut en bas.
/// [quiz] : la leçon a un quiz ; sinon on coche des étapes, puis « J'ai terminé ».
List<EtapeVisite> etapesVisiteCours({required bool quiz}) => [
  const EtapeVisite(cible: 'cartes-a-gagner', clip: 'cartes-bienvenue', titre: 'Les cartes à gagner', texte: 'Bienvenue dans le jeu des cartes de Riko ! Chaque leçon cache une famille de cinq cartes.', animation: Animations3D.coucou, pose: 'eleve-trophee', couleur: Couleurs.or, icone: Icons.style_rounded),
  const EtapeVisite(cible: 'bulle-cours', clip: 'page-06', titre: 'Écoute la leçon', texte: 'Tu vois le haut-parleur ? Appuie dessus et je lis le texte à voix haute. Appuie encore pour m\'arrêter.', animation: Animations3D.ecoute, pose: 'lecture', couleur: Couleurs.bleu, icone: Icons.volume_up_rounded),
  if (!quiz) const EtapeVisite(cible: 'etape-0', clip: 'page-07', titre: 'Coche ce que tu as fait', texte: 'Dans chaque activité, il y a trois étapes. Coche-les une par une, puis appuie sur « J\'ai terminé ».', animation: Animations3D.compter, pose: 'eleve-tablette', couleur: Couleurs.vert, icone: Icons.check_circle_rounded),
  EtapeVisite(cible: quiz ? 'quiz' : 'terminer', clip: 'cartes-etoiles', titre: 'Gagne des étoiles', texte: 'Une étoile, tu gagnes l\'animal. Deux étoiles, le Végéfruité. Trois étoiles, le pays !', animation: Animations3D.compter, pose: 'eleve-trophee', couleur: Couleurs.orange, icone: Icons.star_rounded),
  const EtapeVisite(cible: 'devoir', clip: 'cartes-devoir', titre: 'Le devoir et le jeu', texte: 'Fais ton devoir pour gagner la carte nature. Joue au jeu du cours pour gagner l\'élément.', animation: Animations3D.parle, pose: 'cartable', couleur: Couleurs.sapin, icone: Icons.edit_note_rounded),
  const EtapeVisite(clip: 'aide-bouton', titre: 'Pendant ton devoir', texte: 'Besoin d\'aide ? Appuie sur le bouton !', animation: Animations3D.leverLaMain, pose: 'tableau', couleur: Couleurs.vert, icone: Icons.support_agent_rounded),
  const EtapeVisite(clip: 'cartes-evolution', titre: 'Tes cartes évoluent', texte: 'Avec tes étoiles, tes cartes se métamorphosent : Éveil, Énergie, puis Super !', animation: Animations3D.saute, pose: 'eleve-trophee', couleur: Couleurs.violet, icone: Icons.auto_awesome_rounded),
  const EtapeVisite(clip: 'cartes-perfect', titre: 'La famille réunie', texte: 'Toute la famille est réunie ? Perfect ! Les cinq cartes fusionnent.', animation: Animations3D.bravo, pose: 'applaudit', couleur: Couleurs.rouge, icone: Icons.diversity_1_rounded),
  const EtapeVisite(clip: 'aide-toi', titre: 'On commence !', texte: 'À toi maintenant ! Tu peux le faire !', animation: Animations3D.danse, pose: 'applaudit', couleur: Couleurs.orange, icone: Icons.play_circle_fill_rounded),
];

/// La visite de « Riko chaque jour ». [ouvert] : un premier sujet est déjà ouvert ; [fermes] : il reste des jours à ouvrir.
List<EtapeVisite> etapesVisiteReseaux({required bool ouvert, required bool fermes}) => [
  const EtapeVisite(cible: 'prochain-sujet', clip: 'reseau-01', titre: 'Riko chaque jour', texte: 'Bienvenue dans « Riko chaque jour » ! Ici, un nouveau sujet s\'ouvre tous les matins, à sept heures.', animation: Animations3D.coucou, pose: 'applaudit', couleur: Couleurs.or, icone: Icons.alarm_rounded),
  if (ouvert) const EtapeVisite(cible: 'sujet-du-jour', clip: 'reseau-02', titre: 'Le sujet du jour', texte: 'Voici le sujet du jour. Touche-le pour lire et regarder la vidéo.', animation: Animations3D.presenterEcran, pose: 'eleve-tablette', couleur: Couleurs.orange, icone: Icons.play_circle_rounded),
  const EtapeVisite(cible: 'pages-reseaux', clip: 'reseau-03', titre: 'Les quatre pages', texte: 'Choisis une page : TikTok, YouTube, Instagram ou Facebook. Touche un logo pour changer.', animation: Animations3D.montrerEnHaut, pose: 'eleve-marche', couleur: Couleurs.bleu, icone: Icons.touch_app_rounded),
  if (fermes) const EtapeVisite(cible: 'cartes-fermees', clip: 'reseau-04', titre: 'Les cartes à cadenas', texte: 'Les cartes avec un cadenas ne sont pas encore ouvertes. Glisse ton doigt pour voir les prochains jours.', geste: Geste.glisserCote, animation: Animations3D.reflechir, pose: 'reflechit', couleur: Couleurs.violet, icone: Icons.lock_rounded),
  if (ouvert) const EtapeVisite(clip: 'reseau-05', titre: 'Tout revoir', texte: 'Glisse vers le haut pour revoir toutes les publications. Touche une image pour l\'ouvrir.', geste: Geste.glisserHaut, animation: Animations3D.montrerEnHaut, pose: 'eleve-tablette', couleur: Couleurs.vert, icone: Icons.swipe_up_rounded),
  const EtapeVisite(cible: 'voir-sur', clip: 'reseau-06', titre: 'Avec un adulte', texte: 'Pour aller sur le vrai réseau, demande à un adulte. C\'est lui qui ouvre la porte. À demain matin !', animation: Animations3D.leverLaMain, pose: 'famille', couleur: Couleurs.rouge, icone: Icons.family_restroom_rounded),
];

/// Le tutoriel, posé par-dessus la vraie application : l'écran s'assombrit, le bouton expliqué reste éclairé, et
/// Renardeau en dit une phrase. Toucher le bouton éclairé, ou « Suivant », passe à la suite (rien ne s'ouvre).
class VisiteGuidee extends StatefulWidget {
  const VisiteGuidee({super.key, required this.progres, required this.racine, required this.onFini, this.etapes = etapesVisite, this.page = false});
  final Progres progres;

  /// Le contexte de l'application, où chercher les boutons.
  final BuildContext racine;
  final VoidCallback onFini;
  final List<EtapeVisite> etapes;

  /// Une longue page : on la fait défiler pour poser ce qu'on montre en bas de l'écran, et la bulle passe en haut.
  final bool page;
  @override
  State<VisiteGuidee> createState() => _VisiteGuideeState();
}

class _VisiteGuideeState extends State<VisiteGuidee> with SingleTickerProviderStateMixin {
  int i = 0;
  Rect? trou;
  final renard = ControleurRenardeau();
  final _minuteurs = <Timer>[];

  /// Le bouton pour lequel l'accueil a défilé : à la fin, la page revient en haut.
  Element? _descendu;
  late final _pouls = AnimationController(vsync: this, duration: const Duration(milliseconds: 900));

  EtapeVisite get etape => widget.etapes[i];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _montrer());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (Anim.permises(context)) {
      if (!_pouls.isAnimating) _pouls.repeat(reverse: true);
    } else {
      _pouls.stop();
    }
  }

  @override
  void dispose() {
    for (final m in _minuteurs) {
      m.cancel();
    }
    _pouls.dispose();
    super.dispose();
  }

  Element? _trouver(String cle) {
    final cherchee = Key(cle);
    Element? trouve;
    void visiter(Element e) {
      if (trouve != null) return;
      if (e.widget.key == cherchee) {
        trouve = e;
      } else {
        e.visitChildElements(visiter);
      }
    }

    widget.racine.visitChildElements(visiter);
    return trouve;
  }

  Rect? _place(Element? e) {
    final boite = e?.findRenderObject(), moi = context.findRenderObject();
    if (boite is! RenderBox || !boite.hasSize || moi is! RenderBox) return null;
    return MatrixUtils.transformRect(boite.getTransformTo(moi), Offset.zero & boite.size);
  }

  void _mesurer() {
    if (!mounted) return;
    final r = etape.cible == null ? null : _place(_trouver(etape.cible!));
    if (r != trou) setState(() => trou = r);
  }

  /// Éclaire le bouton de l'étape (en faisant défiler l'accueil s'il est caché), puis Renardeau en parle.
  Future<void> _montrer() async {
    if (!mounted) return;
    final e = etape.cible == null ? null : _trouver(etape.cible!);
    final r = _place(e), h = context.size!.height;
    // dans une page : en bas de l'écran, ou en haut si c'est trop près du début pour descendre
    final defile = e == null ? null : Scrollable.maybeOf(e)?.position;
    final debut = widget.page && r != null && defile != null && defile.pixels + r.bottom < h;
    if (e != null && r != null && Scrollable.maybeOf(e) != null && (widget.page || r.top < 0 || r.bottom > h - 110)) {
      await Scrollable.ensureVisible(e, alignment: !widget.page ? (r.height > 150 ? .92 : .5) : debut ? 0 : 1, duration: Anim.permises(context) ? const Duration(milliseconds: 300) : Duration.zero);
      await WidgetsBinding.instance.endOfFrame;
      if (!mounted) return;
      _descendu = e;
    }
    _mesurer();
    // les boutons arrivent en glissant à l'ouverture : on vise de nouveau quand ils sont posés
    if (Anim.actives) {
      for (final ms in const [400, 1100]) {
        _minuteurs.add(Timer(Duration(milliseconds: ms), _mesurer));
      }
    }
    if (widget.progres.lectureAuto) unawaited(etape.sansVoix ? Voix.instance.arreter() : renard.lire(etape.texte, clip: etape.clip));
    final t = trou;
    if (t != null) renard.regarder(((t.center.dx / context.size!.width) * 2 - .6).clamp(-1, 1), _enHaut ? -1 : 1);
  }

  /// La bulle se place à l'opposé du bouton montré.
  bool get _enHaut => trou != null && trou!.center.dy > (context.size?.height ?? 0) / 2;

  Future<void> _suivant() async {
    if (i == widget.etapes.length - 1) return _finir();
    _aller(i + 1);
  }

  void _aller(int etape) {
    setState(() => i = etape);
    WidgetsBinding.instance.addPostFrameCallback((_) => _montrer());
  }

  double _ecart = 1;
  Offset _chemin = Offset.zero;

  /// L'enfant refait le geste montré : c'est réussi, on passe à la suite. Sinon, glisser de côté tourne la page.
  void _finDuGeste(ScaleEndDetails _) {
    final d = _chemin;
    final reussi = switch (etape.geste) {
      Geste.glisserHaut => d.dy < -50,
      Geste.pincer => _ecart > 1.15 || d.distance > 50,
      _ => d.dx < -60 && d.dx.abs() > d.dy.abs(),
    };
    if (reussi) {
      _suivant();
    } else if (d.dx > 60 && d.dx.abs() > d.dy.abs() && i > 0) {
      _aller(i - 1);
    }
  }

  Future<void> _finir() async {
    await Voix.instance.arreter();
    final e = _descendu;
    if (!widget.page && e != null && e.mounted) Scrollable.maybeOf(e)?.position.jumpTo(0);
    widget.onFini();
  }

  @override
  Widget build(BuildContext context) {
    final e = etape, anime = Anim.permises(context);
    final duree = anime ? const Duration(milliseconds: 380) : Duration.zero;
    return LayoutBuilder(builder: (context, c) {
      final ecran = Offset.zero & c.biggest;
      final vise = trou?.inflate(6).intersect(ecran.deflate(3));
      final auMilieu = e.geste != Geste.toucher && e.cible == null; // un geste qui se fait n'importe où : la bulle lui laisse le haut de l'écran
      final main = auMilieu ? Offset(c.maxWidth / 2, c.maxHeight * .24) : vise == null
              ? null
              : vise.center.dy > c.maxHeight - 100
                  ? vise.topCenter.translate(0, 8) // l'icône de l'onglet reste visible
                  : vise.width > 200
                      ? vise.centerLeft.translate(vise.width * .7, 0)
                      : vise.center;
      final enHaut = vise != null && vise.center.dy > c.maxHeight / 2;
      return Material(
        type: MaterialType.transparency,
        child: Stack(children: [
          Positioned.fill(
            child: GestureDetector(
              key: const Key('visite-voile'),
              behavior: HitTestBehavior.opaque,
              onTapUp: (d) {
                if (vise != null && vise.contains(d.localPosition)) _suivant();
              },
              onScaleStart: (_) {
                _ecart = 1;
                _chemin = Offset.zero;
              },
              onScaleUpdate: (d) {
                _ecart = d.scale;
                _chemin += d.focalPointDelta;
              },
              onScaleEnd: _finDuGeste,
              child: TweenAnimationBuilder<Rect?>(
                duration: duree,
                curve: Curves.easeInOutCubic,
                tween: RectTween(end: vise ?? Rect.fromCenter(center: ecran.center, width: 0, height: 0)),
                builder: (context, r, _) => CustomPaint(painter: _Voile(trou: r ?? Rect.zero, couleur: e.couleur, pouls: _pouls)),
              ),
            ),
          ),
          if (main != null)
            Positioned(
              left: main.dx - MainQuiMontre.taille / 2,
              top: main.dy - MainQuiMontre.taille / 2,
              child: MainQuiMontre(e.geste, key: ValueKey('main-$i'), couleur: e.couleur, renversee: main.dy > c.maxHeight - 100),
            ),
          // une seule bulle pour toute la visite : la scène 3D de Renardeau n'est jamais rechargée
          AnimatedAlign(
            duration: duree,
            curve: Curves.easeInOutCubic,
            alignment: vise == null ? (auMilieu ? Alignment.bottomCenter : Alignment.center) : (enHaut ? Alignment.topCenter : Alignment.bottomCenter),
            child: SafeArea(
              minimum: const EdgeInsets.all(12),
              child: ConstrainedBox(constraints: BoxConstraints(maxWidth: 520, maxHeight: c.maxHeight * .58), child: _bulle(e)),
            ),
          ),
        ]),
      );
    });
  }

  Widget _bulle(EtapeVisite e) {
    final dernier = i == widget.etapes.length - 1;
    return Semantics(
      container: true,
      liveRegion: true,
      child: Container(
        key: const Key('visite'),
        padding: const EdgeInsets.fromLTRB(10, 12, 14, 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(26),
          border: Border.all(color: e.couleur, width: 3),
          boxShadow: const [BoxShadow(color: Colors.black38, blurRadius: 18, offset: Offset(0, 6))],
        ),
        child: SingleChildScrollView(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Row(children: [
              SizedBox(width: 118, child: Renardeau3D(controleur: renard, animation: e.animation, pose2d: e.pose, hauteur: 160)),
              const SizedBox(width: 8),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                  Row(children: [
                    Expanded(child: Text(e.titre, style: Theme.of(context).textTheme.titleLarge)),
                    BoutonEcouter(e.texte, clip: e.clip, couleur: e.couleur, taille: 40),
                  ]),
                  const SizedBox(height: 4),
                  Text(e.texte, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.3, color: Couleurs.encre)),
                ]),
              ),
            ]),
            const SizedBox(height: 8),
            Semantics(
              label: 'Étape ${i + 1} sur ${widget.etapes.length}',
              child: ClipRRect(
                borderRadius: BorderRadius.circular(6),
                child: LinearProgressIndicator(value: (i + 1) / widget.etapes.length, minHeight: 8, color: e.couleur, backgroundColor: Colors.black12),
              ),
            ),
            const SizedBox(height: 8),
            Row(children: [
              if (i > 0)
                IconButton(key: const Key('visite-avant'), tooltip: 'Revenir', onPressed: () => _aller(i - 1), icon: Icon(Icons.arrow_back_rounded, color: e.couleur, size: 30))
              else
                Icon(e.icone, color: e.couleur, size: 34),
              const Spacer(),
              if (!dernier) TextButton(key: const Key('visite-passer'), onPressed: _finir, child: const Text('Passer', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
              const SizedBox(width: 4),
              FilledButton(
                key: const Key('visite-suivant'),
                style: FilledButton.styleFrom(backgroundColor: Couleurs.orange, padding: const EdgeInsets.symmetric(horizontal: 18), minimumSize: const Size(0, 50)),
                onPressed: _suivant,
                child: Text(dernier ? 'On y va !' : 'Suivant', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Colors.white)),
              ),
            ]),
          ]),
        ),
      ),
    );
  }
}

/// Le voile sombre, percé autour du bouton montré, avec un contour qui bat doucement.
class _Voile extends CustomPainter {
  _Voile({required this.trou, required this.couleur, required this.pouls}) : super(repaint: pouls);
  final Rect trou;
  final Color couleur;
  final Animation<double> pouls;

  @override
  void paint(Canvas canvas, Size size) {
    const rayon = Radius.circular(22);
    final forme = RRect.fromRectAndRadius(trou, rayon);
    canvas.drawPath(
      Path.combine(PathOperation.difference, Path()..addRect(Offset.zero & size), Path()..addRRect(forme)),
      Paint()..color = const Color(0xB3142033),
    );
    if (trou.width < 4) return;
    canvas.drawRRect(forme.inflate(2 + 3 * pouls.value), Paint()..color = Colors.white..style = PaintingStyle.stroke..strokeWidth = 7);
    canvas.drawRRect(forme.inflate(2 + 3 * pouls.value), Paint()..color = couleur..style = PaintingStyle.stroke..strokeWidth = 4);
  }

  @override
  bool shouldRepaint(_Voile a) => a.trou != trou || a.couleur != couleur;
}
