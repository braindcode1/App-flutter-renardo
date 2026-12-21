import 'dart:async';
import 'dart:ui';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';

/// « Renardeau t'explique » : Renardeau en 3D occupe tout l'écran, l'illustration de la leçon en fond, et il parle
/// pendant que la voix du cours est lue. Pas de gros texte : un sous-titre court, à activer (accessibilité, adultes).
/// Aucun micro : l'enfant écoute seulement.
class EcranExplication extends StatefulWidget {
  const EcranExplication({super.key, required this.parole, this.clip, this.image, this.couleur = Couleurs.orange, this.pose2d = 'tableau', this.controleur});

  /// Le texte lu (et affiché en sous-titres).
  final String parole;

  /// L'enregistrement du cours (`assets/voix/<clip>.mp3`), s'il existe.
  final String? clip;

  /// L'illustration de la leçon (assets/images/…), floutée en fond.
  final String? image;
  final Color couleur;

  /// Image 2D officielle montrée pendant le chargement de la 3D, ou si elle n'est pas disponible.
  final String pose2d;
  final ControleurRenardeau? controleur;

  /// Ouverture en fondu, avec un léger zoom.
  static Route<void> route(EcranExplication ecran) => PageRouteBuilder<void>(
        opaque: true,
        transitionDuration: const Duration(milliseconds: 450),
        reverseTransitionDuration: const Duration(milliseconds: 300),
        pageBuilder: (_, _, _) => ecran,
        transitionsBuilder: (_, animation, _, child) {
          final a = CurvedAnimation(parent: animation, curve: Curves.easeOutCubic);
          return FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: .96, end: 1.0).animate(a), child: child));
        },
      );

  /// Le texte découpé en phrases courtes, pour les sous-titres (« I.A. » ne coupe pas la phrase).
  static List<String> phrases(String texte) =>
      texte.replaceAll(RegExp(r'<[^>]+>'), '').split(RegExp(r'(?<=[.!?…])(?<!\b[A-Z]\.)\s+(?=[A-ZÀ-ÖØ-Þ«"])')).map((p) => p.trim()).where((p) => p.isNotEmpty).toList();

  @override
  State<EcranExplication> createState() => _EcranExplicationState();
}

class _EcranExplicationState extends State<EcranExplication> {
  late final controleur = widget.controleur ?? ControleurRenardeau();
  late final phrases = EcranExplication.phrases(widget.parole);
  static const _pas = Duration(milliseconds: 200);

  bool sousTitres = false, enPause = false, fini = false;
  double ecoule = 0;
  late double duree = Voix.estimation(widget.parole);
  bool _aParle = false;
  int _tour = 0;
  Timer? _tic;

  @override
  void initState() {
    super.initState();
    controleur.fond(couleur: Couleurs.creme, image: widget.image);
    Voix.instance.addListener(_surVoix);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _commencer();
    });
  }

  /// La phrase du sous-titre, selon l'avancement de la lecture.
  int get _phrase {
    if (phrases.isEmpty) return 0;
    final total = phrases.fold<int>(0, (s, p) => s + p.length);
    final position = total * (ecoule / duree).clamp(0, 1);
    var cumul = 0;
    for (var i = 0; i < phrases.length; i++) {
      cumul += phrases[i].length;
      if (position < cumul) return i;
    }
    return phrases.length - 1;
  }

  Future<void> _commencer() async {
    final tour = ++_tour;
    _aParle = false;
    _tic?.cancel();
    setState(() {
      fini = false;
      enPause = false;
      ecoule = 0;
    });
    await Voix.instance.arreter();
    _tic = Timer.periodic(_pas, (_) => _avancer());
    final d = await controleur.lire(widget.parole, clip: widget.clip);
    if (mounted && tour == _tour) duree = d;
  }

  void _avancer() {
    if (enPause || fini || !mounted) return;
    final avant = _phrase;
    ecoule += _pas.inMilliseconds / 1000;
    if (sousTitres && _phrase != avant) setState(() {});
    // sans voix (ou sans fin signalée), la durée estimée fait foi
    if (!_aParle && ecoule >= duree + .5) _finir();
  }

  void _surVoix() {
    final v = Voix.instance;
    if (v.enCours == widget.parole) {
      _aParle = true;
    } else if (_aParle && v.enCours == null && !enPause && !fini) {
      _finir();
    }
  }

  /// Fin de l'explication : Renardeau fait coucou, puis on revient à l'activité.
  void _finir() {
    if (!mounted) return;
    final tour = _tour;
    _tic?.cancel();
    setState(() => fini = true);
    controleur.jouer(Animations3D.coucou, boucle: false);
    Future.delayed(const Duration(milliseconds: 2400), () {
      if (mounted && fini && tour == _tour) Navigator.of(context).maybePop();
    });
  }

  Future<void> _pauseReprendre() async {
    if (fini) return;
    setState(() => enPause = !enPause);
    if (enPause) {
      controleur.jouer(Animations3D.repos);
      await Voix.instance.pause();
    } else {
      await Voix.instance.reprendre();
      // la voix du téléphone reprend la phrase depuis le début ; un enregistrement reprend où il était
      if (await Voix.instance.duree() == null && _aParle) ecoule = 0;
      await controleur.reprendre(duree - ecoule);
    }
  }

  @override
  void dispose() {
    _tour++;
    _tic?.cancel();
    Voix.instance.removeListener(_surVoix);
    Voix.instance.arreter();
    super.dispose();
  }

  Widget _rond({required Key key, required IconData icone, required String aide, required VoidCallback onTap, bool actif = false}) => Semantics(
        button: true,
        label: aide,
        child: Material(
          color: actif ? widget.couleur : Colors.white,
          shape: const CircleBorder(),
          elevation: 4,
          child: InkWell(
            key: key,
            customBorder: const CircleBorder(),
            onTap: onTap,
            child: SizedBox(width: 60, height: 60, child: Icon(icone, size: 34, color: actif ? Colors.white : Couleurs.encre)),
          ),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final image = widget.image;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      body: Stack(fit: StackFit.expand, children: [
        // fond visible pendant le chargement de la 3D (la scène affiche ensuite le même fond)
        if (image != null)
          ImageFiltered(
            imageFilter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
            child: Image.asset(image, key: const Key('fond-explication'), fit: BoxFit.cover, color: Colors.white24, colorBlendMode: BlendMode.lighten),
          ),
        SceneRenardeau(controleur: controleur, pose2d: widget.pose2d, plein: true, entree: true),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(14, 10, 14, 14),
            child: Column(children: [
              Row(children: [
                _rond(key: const Key('sous-titres'), icone: Icons.closed_caption_rounded, aide: sousTitres ? 'Cacher les sous-titres' : 'Afficher les sous-titres', actif: sousTitres, onTap: () => setState(() => sousTitres = !sousTitres)),
                const Spacer(),
                _rond(key: const Key('fermer-explication'), icone: Icons.close_rounded, aide: 'Fermer', onTap: () => Navigator.of(context).maybePop()),
              ]),
              const Spacer(),
              AnimatedSwitcher(
                duration: Anim.permises(context) ? const Duration(milliseconds: 250) : Duration.zero,
                child: sousTitres && phrases.isNotEmpty
                    ? SousTitre(phrases[_phrase], key: ValueKey('sous-titre-$_phrase'), couleur: widget.couleur, ecouter: false)
                    : const SizedBox.shrink(),
              ),
              const SizedBox(height: 12),
              Row(children: [
                Expanded(
                  child: GrosBouton(
                    key: const Key('pause-explication'),
                    texte: enPause ? 'Reprendre' : 'Pause',
                    icone: enPause ? Icons.play_arrow_rounded : Icons.pause_rounded,
                    couleur: widget.couleur,
                    onTap: _pauseReprendre,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(child: GrosBouton(key: const Key('rejouer-explication'), texte: 'Rejouer', icone: Icons.replay_rounded, couleur: Couleurs.encre, onTap: _commencer)),
              ]),
            ]),
          ),
        ),
      ]),
    );
  }
}
