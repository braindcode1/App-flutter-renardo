import 'dart:math';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../ecrans/video_lecon.dart';
import 'anim.dart';
import 'voix.dart';

/// La leçon en animation, directement dans la page de l'activité, à la place du long texte : l'illustration de la
/// leçon bouge comme sous une caméra (zoom et glissement qui changent à chaque phrase), les mots importants
/// rebondissent l'un après l'autre et un sous-titre court suit la voix enregistrée du cours.
/// Rien n'est téléchargé : c'est un dessin animé joué en direct, à partir de l'image et du texte de la leçon.
class LeconAnimee extends StatefulWidget {
  const LeconAnimee({super.key, required this.activite, required this.couleur, required this.clair, this.pleinEcran, this.dureeVoix});
  final Activite activite;

  /// Durée de la voix si on la connaît déjà (enregistrement de la vidéo d'exemple) ; sinon elle est mesurée.
  final Duration? dureeVoix;
  final Color couleur, clair;

  /// Ouvre la version plein écran (Renardeau en 3D, « Le savais-tu ? », « À toi de jouer ! »).
  final VoidCallback? pleinEcran;

  @override
  State<LeconAnimee> createState() => _LeconAnimeeState();
}

class _LeconAnimeeState extends State<LeconAnimee> with TickerProviderStateMixin {
  late final a = widget.activite;
  late final phrases = EcranVideoLecon.phrases(a.parole);
  late final mots = EcranVideoLecon.motsCles(a.explication);
  late final clip = 'cours-${a.num.toString().padLeft(2, '0')}';
  late final AnimationController temps = AnimationController(vsync: this, duration: widget.dureeVoix ?? EcranVideoLecon.dureeEstimee(a.parole))..addStatusListener(_statut);
  late final AnimationController boucle = AnimationController(vsync: this, duration: const Duration(seconds: 8));
  bool lancee = false, enPause = false;

  @override
  void initState() {
    super.initState();
    _mesurer();
    if (Anim.actives) {
      boucle.repeat();
    } else {
      temps.value = .5; // tests : l'animation est montrée à mi-parcours, sans boucle
    }
  }

  /// La durée réelle de la voix enregistrée, pour que les mots et les sous-titres la suivent.
  Future<void> _mesurer() async {
    if (!Voix.disponible || !Anim.actives || widget.dureeVoix != null) return;
    AudioPlayer? sonde;
    try {
      sonde = AudioPlayer(playerId: 'duree-anim-$clip');
      await sonde.setSource(AssetSource('voix/$clip.mp3'));
      final d = await sonde.getDuration();
      if (d != null && d.inMilliseconds > 1000 && mounted && !lancee) temps.duration = d + const Duration(milliseconds: 400);
    } catch (_) {
      // pas d'enregistrement : la voix du téléphone lira, durée estimée
    } finally {
      await sonde?.dispose();
    }
  }

  void _statut(AnimationStatus s) {
    if (s == AnimationStatus.completed && mounted) setState(() {});
  }

  void _jouer() {
    if (temps.isCompleted || !lancee) {
      temps.value = 0;
      lancee = true;
      enPause = false;
      Voix.instance.dire(a.parole, clip: clip);
      if (Anim.actives) temps.forward();
    } else if (enPause) {
      // la voix ne sait pas repartir au milieu : on reprend la leçon au début
      enPause = false;
      temps.value = 0;
      Voix.instance.dire(a.parole, clip: clip);
      if (Anim.actives) temps.forward();
    } else {
      enPause = true;
      temps.stop();
      Voix.instance.arreter();
    }
    setState(() {});
  }

  @override
  void dispose() {
    if (lancee) Voix.instance.arreter();
    temps.dispose();
    boucle.dispose();
    super.dispose();
  }

  double _avance(double debut, double duree) => ((temps.value - debut) / duree).clamp(0.0, 1.0);

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Leçon animée : ${a.titre}',
        child: ClipRRect(
          borderRadius: BorderRadius.circular(24),
          child: AspectRatio(
            aspectRatio: 1.08,
            child: GestureDetector(
              key: const Key('lecon-animee'),
              onTap: _jouer,
              child: AnimatedBuilder(
                animation: Listenable.merge([temps, boucle]),
                builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(c.maxWidth, c.maxHeight)),
              ),
            ),
          ),
        ),
      );

  Widget _scene(double w, double h) {
    final k = temps.value;
    // une « prise de vue » par phrase : le zoom repart et la caméra glisse dans un autre sens
    final n = phrases.length;
    final i = min(n - 1, (k * n).floor());
    final kPlan = (k * n - i).clamp(0.0, 1.0);
    final sens = i.isEven ? 1.0 : -1.0;
    final zoom = 1.06 + .16 * Curves.easeInOut.transform(kPlan) + (lancee ? .04 * i / max(1, n - 1) : 0);
    final fini = temps.isCompleted && lancee;
    return Stack(fit: StackFit.expand, children: [
      DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [widget.couleur, Color.lerp(widget.couleur, Colors.black, .45)!]))),
      if (a.image != null)
        Transform.scale(
          scale: zoom,
          alignment: Alignment(sens * (-.5 + kPlan), -.2 + .3 * kPlan * sens),
          child: Image.asset(a.image!, key: const Key('image-lecon'), fit: BoxFit.cover),
        ),
      const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [.5, 1], colors: [Colors.transparent, Color(0xD0000000)]))),
      IgnorePointer(child: CustomPaint(painter: ForetAnimee(boucle.value, couleur: widget.clair))),
      // les mots importants : un par un, pendant la lecture
      for (var m = 0; m < mots.length; m++) _motCle(m, w, h, lancee || !Anim.actives ? _avance(.08 + .8 * m / max(1, mots.length), .08) : 0),
      if (lancee || !Anim.actives) _sousTitre(phrases[i]) else _accroche(),
      if (!lancee || enPause || fini) _boutonLecture(fini),
      Positioned(left: 0, right: 0, top: 0, child: LinearProgressIndicator(value: lancee ? k : 0, minHeight: 6, color: Couleurs.or, backgroundColor: Colors.white24)),
      if (widget.pleinEcran != null)
        Positioned(
          right: 6,
          top: 10,
          child: IconButton.filled(
            key: const Key('voir-video'),
            tooltip: 'Voir en grand avec Renardeau',
            style: IconButton.styleFrom(backgroundColor: Colors.black38, minimumSize: const Size(48, 48)),
            onPressed: () {
              if (lancee && !temps.isCompleted) _jouer();
              widget.pleinEcran!();
            },
            icon: const Icon(Icons.fullscreen_rounded, color: Colors.white, size: 30),
          ),
        ),
    ]);
  }

  Widget _accroche() => Positioned(
        left: 14,
        right: 14,
        bottom: 14,
        child: Text(a.titre, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, height: 1.1, color: Colors.white, shadows: [Shadow(blurRadius: 8, color: Colors.black54)])),
      );

  Widget _sousTitre(String phrase) => Positioned(
        left: 10,
        right: 10,
        bottom: 10,
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          transitionBuilder: (child, anim) => FadeTransition(opacity: anim, child: SlideTransition(position: Tween(begin: const Offset(0, .3), end: Offset.zero).animate(anim), child: child)),
          child: Container(
            key: ValueKey(phrase),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: widget.couleur, width: 3)),
            child: Text(phrase, key: const Key('lecon-sous-titre'), textAlign: TextAlign.center, maxLines: 4, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.25, color: Couleurs.encre)),
          ),
        ),
      );

  Widget _boutonLecture(bool fini) {
    final pouls = Anim.actives ? 1 + .06 * sin(boucle.value * 2 * pi * 6) : 1.0;
    return Center(
      child: Transform.scale(
        scale: pouls,
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            key: const Key('lecon-jouer'),
            width: 92,
            height: 92,
            decoration: BoxDecoration(color: widget.couleur, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 5), boxShadow: const [BoxShadow(blurRadius: 14, color: Colors.black38)]),
            child: Icon(fini ? Icons.replay_rounded : Icons.play_arrow_rounded, color: Colors.white, size: 62),
          ),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
            child: Text(fini ? 'Revoir la leçon' : (enPause ? 'Reprendre' : 'Regarder la leçon'), style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: widget.couleur)),
          ),
        ]),
      ),
    );
  }

  Widget _motCle(int m, double w, double h, double k) {
    if (k <= 0) return const SizedBox.shrink();
    final droite = m.isEven;
    final flotte = Anim.actives ? sin((boucle.value * 2 * pi) + m) * 4 : 0.0;
    return Positioned(
      top: h * (.17 + .1 * m) + flotte,
      right: droite ? 12 : null,
      left: droite ? null : 12,
      child: Transform.scale(
        scale: Curves.elasticOut.transform(k),
        child: Container(
          constraints: BoxConstraints(maxWidth: w * .6),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
          decoration: BoxDecoration(color: m % 3 == 0 ? Couleurs.or : (m % 3 == 1 ? Colors.white : widget.clair), borderRadius: BorderRadius.circular(16), boxShadow: const [BoxShadow(blurRadius: 6, color: Colors.black26, offset: Offset(0, 3))]),
          child: Text(mots[m], maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: m % 3 == 0 ? Couleurs.encre : widget.couleur)),
        ),
      ),
    );
  }
}
