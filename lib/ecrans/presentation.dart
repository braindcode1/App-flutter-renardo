import 'dart:async';
import 'dart:ui';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/matieres.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../widgets/anim.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';
import 'explication.dart';
import 'livre.dart';
import '../data/personnages.dart';

/// Une étape de la visite guidée.
class EtapePresentation {
  const EtapePresentation({required this.titre, required this.texte, required this.clip, required this.couleur, this.image, this.icone = Icons.waving_hand_rounded, this.geste = Animations3D.parle, this.matiere, this.jeux = false});
  final String titre, texte, geste;

  /// L'enregistrement de [texte] (assets/voix/).
  final String clip;
  final Color couleur;
  final String? image;
  final IconData icone;

  /// L'étape présente cette matière (bouton « Ouvrir » vers ses leçons).
  final Matiere? matiere;

  /// L'étape présente les jeux 3D (bouton « Ouvrir » vers la salle de jeux).
  final bool jeux;
}

/// « Renardeau te présente l'appli » : Renardeau en 3D, en plein écran, fait la visite de toutes les matières
/// puis des jeux. Chaque phrase est enregistrée (`presente-…` dans assets/voix/). L'enfant peut avancer, reculer,
/// mettre en pause, ou ouvrir directement ce qui lui plaît.
class EcranPresentation extends StatefulWidget {
  const EcranPresentation({super.key, required this.contenu, required this.progres, this.versJeux, this.controleur});
  final Contenu contenu;
  final Progres progres;

  /// Ouvre l'onglet des jeux (la page se ferme d'abord).
  final VoidCallback? versJeux;
  final ControleurRenardeau? controleur;

  /// Les étapes de la visite, construites à partir du contenu réel.
  static List<EtapePresentation> etapes(Contenu contenu, String surnom) {
    const gestes = [Animations3D.presenterEcran, Animations3D.idee, Animations3D.montrerEnHaut, Animations3D.leverLaMain, Animations3D.daccord, Animations3D.compter];
    return [
      EtapePresentation(
        titre: surnom.isEmpty ? 'Bienvenue dans ma forêt !' : 'Bienvenue, $surnom !',
        clip: 'presente-bonjour',
        texte: "Coucou ! Bienvenue à l'école de Riko. Ici, il y a plein de leçons, et des jeux en 3D. Je te fais la visite ?",
        couleur: Couleurs.orange,
        geste: Animations3D.coucou,
      ),
      for (final (i, m) in matieres.indexed)
        if (m.activites(contenu).isNotEmpty)
          EtapePresentation(
            titre: m.titre,
            texte: m.presentation,
            clip: 'presente-${m.id}',
            couleur: m.couleur,
            image: m.vitrine(contenu),
            icone: m.icone,
            geste: gestes[i % gestes.length],
            matiere: m,
          ),
      EtapePresentation(
        titre: 'Mes jeux en 3D',
        clip: 'presente-jeux',
        texte: "Et quand tu as appris, on joue ! La course aux étoiles, les solides, les lampions magiques… Chaque leçon terminée ouvre de nouveaux jeux.",
        couleur: Couleurs.violet,
        icone: Icons.sports_esports_rounded,
        geste: Animations3D.danse,
        jeux: true,
      ),
      const EtapePresentation(
        titre: "C'est parti !",
        clip: 'presente-fin',
        texte: "Voilà, tu connais tout ! Choisis une matière sur l'accueil, et apprends en t'amusant avec moi. À tout de suite !",
        couleur: Couleurs.sapin,
        icone: Icons.celebration_rounded,
        geste: Animations3D.bravo,
      ),
    ];
  }

  @override
  State<EcranPresentation> createState() => _EcranPresentationState();
}

class _EcranPresentationState extends State<EcranPresentation> {
  late final controleur = widget.controleur ?? ControleurRenardeau();
  late final etapes = EcranPresentation.etapes(widget.contenu, widget.progres.surnom);
  int index = 0;
  bool enPause = false;
  int _tour = 0;
  Timer? _suite;

  EtapePresentation get etape => etapes[index];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _montrer(0);
    });
  }

  /// Montre l'étape [i] : fond, geste, puis Renardeau la raconte ; l'étape suivante vient toute seule.
  Future<void> _montrer(int i) async {
    final tour = ++_tour;
    _suite?.cancel();
    setState(() {
      index = i.clamp(0, etapes.length - 1);
      enPause = false;
    });
    final e = etape;
    await Voix.instance.arreter();
    controleur.fond(couleur: Color.lerp(e.couleur, Colors.white, .78), image: e.image);
    controleur.jouer(e.geste, boucle: false);
    final duree = await controleur.lire(e.texte, clip: e.clip);
    if (!mounted || tour != _tour) return;
    // le geste de l'étape, puis la parole ; on passe à la suite à la fin de la phrase
    _suite = Timer(Duration(milliseconds: (duree * 1000).round() + 1200), () {
      if (!mounted || tour != _tour || enPause) return;
      if (index < etapes.length - 1) {
        _montrer(index + 1);
      } else {
        controleur.jouer(Animations3D.coucou, boucle: false);
      }
    });
  }

  Future<void> _pauseReprendre() async {
    if (enPause) {
      _montrer(index);
    } else {
      _tour++;
      _suite?.cancel();
      setState(() => enPause = true);
      controleur.jouer(Animations3D.repos);
      await Voix.instance.arreter();
    }
  }

  void _ouvrir() {
    final e = etape;
    final nav = Navigator.of(context);
    if (e.matiere != null) {
      _tour++;
      _suite?.cancel();
      Voix.instance.arreter();
      setState(() => enPause = true);
      nav.push(MaterialPageRoute<void>(builder: (_) => EcranMatiere(contenu: widget.contenu, progres: widget.progres, matiere: e.matiere!)));
    } else if (e.jeux) {
      nav.maybePop();
      widget.versJeux?.call();
    } else {
      nav.maybePop();
    }
  }

  @override
  void dispose() {
    _tour++;
    _suite?.cancel();
    Voix.instance.arreter();
    super.dispose();
  }

  Widget _rond({required Key key, required IconData icone, required String aide, required VoidCallback? onTap}) => Semantics(
        button: true,
        label: aide,
        child: Material(
          color: Colors.white.withValues(alpha: onTap == null ? .5 : 1),
          shape: const CircleBorder(),
          elevation: onTap == null ? 0 : 4,
          child: InkWell(
            key: key,
            customBorder: const CircleBorder(),
            onTap: onTap,
            child: SizedBox(width: 60, height: 60, child: Icon(icone, size: 34, color: Couleurs.encre.withValues(alpha: onTap == null ? .35 : 1))),
          ),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final e = etape;
    final duree = Anim.permises(context) ? const Duration(milliseconds: 350) : Duration.zero;
    final derniere = index == etapes.length - 1;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      body: Stack(fit: StackFit.expand, children: [
        AnimatedContainer(duration: duree, color: Color.lerp(e.couleur, Colors.white, .78)),
        if (e.image != null)
          AnimatedSwitcher(
            duration: duree,
            child: ImageFiltered(
              key: ValueKey(e.image),
              imageFilter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
              child: Image.asset(e.image!, fit: BoxFit.cover, width: double.infinity, height: double.infinity, color: Colors.white24, colorBlendMode: BlendMode.lighten, errorBuilder: (_, _, _) => const SizedBox.shrink()),
            ),
          ),
        SceneRenardeau(controleur: controleur, perso: Equipe.guide.value, pose2d: e.matiere?.pose ?? 'eleve-marche', plein: true, entree: true),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(14, 10, 14, 14),
            child: Column(children: [
              Row(children: [
                // les étapes, en petits points
                Expanded(
                  child: Wrap(spacing: 6, runSpacing: 6, children: [
                    for (var i = 0; i < etapes.length; i++)
                      AnimatedContainer(
                        duration: duree,
                        width: i == index ? 26 : 12,
                        height: 12,
                        decoration: BoxDecoration(color: i <= index ? etapes[i].couleur : Colors.white, borderRadius: BorderRadius.circular(6), border: Border.all(color: Colors.white, width: 2)),
                      ),
                  ]),
                ),
                _rond(key: const Key('fermer-presentation'), icone: Icons.close_rounded, aide: 'Fermer', onTap: () => Navigator.of(context).maybePop()),
              ]),
              const Spacer(),
              AnimatedSwitcher(
                duration: duree,
                transitionBuilder: (child, a) => FadeTransition(opacity: a, child: SlideTransition(position: Tween(begin: const Offset(0, .15), end: Offset.zero).animate(a), child: child)),
                child: _Bulle(key: ValueKey('etape-$index'), etape: e, contenu: widget.contenu, progres: widget.progres, onOuvrir: _ouvrir),
              ),
              const SizedBox(height: 12),
              Row(children: [
                _rond(key: const Key('precedent'), icone: Icons.arrow_back_rounded, aide: 'Étape précédente', onTap: index == 0 ? null : () => _montrer(index - 1)),
                const SizedBox(width: 12),
                Expanded(
                  child: GrosBouton(
                    key: const Key('pause-presentation'),
                    texte: enPause ? 'Reprendre' : 'Pause',
                    icone: enPause ? Icons.play_arrow_rounded : Icons.pause_rounded,
                    couleur: e.couleur,
                    onTap: _pauseReprendre,
                  ),
                ),
                const SizedBox(width: 12),
                _rond(key: const Key('suivant-presentation'), icone: derniere ? Icons.check_rounded : Icons.arrow_forward_rounded, aide: derniere ? 'Terminer' : 'Étape suivante', onTap: derniere ? () => Navigator.of(context).maybePop() : () => _montrer(index + 1)),
              ]),
            ]),
          ),
        ),
      ]),
    );
  }
}

/// La carte d'une étape : ce que Renardeau présente, avec un bouton pour y aller.
class _Bulle extends StatelessWidget {
  const _Bulle({super.key, required this.etape, required this.contenu, required this.progres, required this.onOuvrir});
  final EtapePresentation etape;
  final Contenu contenu;
  final Progres progres;
  final VoidCallback onOuvrir;

  @override
  Widget build(BuildContext context) {
    final m = etape.matiere;
    final activites = m?.activites(contenu) ?? const <Activite>[];
    final faites = activites.where((a) => progres.etoiles(a.num) > 0).length;
    final ouvert = etape.jeux ? jeux.where((j) => progres.ouvert(j, contenu)).length : 0;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: .94),
        borderRadius: BorderRadius.circular(26),
        border: Border.all(color: etape.couleur, width: 3),
        boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 14, offset: Offset(0, 6))],
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Row(children: [
          CircleAvatar(radius: 22, backgroundColor: etape.couleur, child: Icon(etape.icone, color: Colors.white, size: 26)),
          const SizedBox(width: 10),
          Expanded(child: Text(etape.titre, style: Theme.of(context).textTheme.titleLarge!.copyWith(color: etape.couleur))),
        ]),
        const SizedBox(height: 8),
        Text(EcranExplication.phrases(etape.texte).first, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, height: 1.3)),
        if (m != null || etape.jeux) ...[
          const SizedBox(height: 10),
          Row(children: [
            Expanded(
              child: Text(
                m != null ? '$faites / ${activites.length} leçons faites' : '$ouvert / ${jeux.length} jeux ouverts',
                style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: etape.couleur),
              ),
            ),
            FilledButton.icon(
              key: const Key('ouvrir-etape'),
              style: FilledButton.styleFrom(backgroundColor: etape.couleur, minimumSize: const Size(0, 48)),
              onPressed: onOuvrir,
              icon: const Icon(Icons.open_in_new_rounded),
              label: const Text('Ouvrir', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17)),
            ),
          ]),
        ],
      ]),
    );
  }
}
