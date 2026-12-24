import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'anim.dart';

/// Les gestes que Riko apprend à la première ouverture.
enum Geste { toucher, glisserHaut, glisserCote, pincer }

/// Une main qui refait le [geste] en boucle, façon GSAP. Le bout du doigt part du centre ; immobile si les animations
/// sont coupées. [renversee] : la main vient d'en haut (bouton tout en bas de l'écran).
class MainQuiMontre extends StatefulWidget {
  const MainQuiMontre(this.geste, {super.key, this.couleur = Couleurs.orange, this.renversee = false});
  final Geste geste;
  final Color couleur;
  final bool renversee;

  static const taille = 180.0;

  @override
  State<MainQuiMontre> createState() => _MainQuiMontreState();
}

class _MainQuiMontreState extends State<MainQuiMontre> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1700), value: .4);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Anim.permises(context) ? c.repeat() : c.stop();
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(
        child: SizedBox.square(
          dimension: MainQuiMontre.taille,
          child: AnimatedBuilder(
            animation: c,
            builder: (context, _) {
              final t = c.value;
              // il arrive (0 à .2), fait son geste (.2 à .75), puis s'en va
              final va = Curves.easeInOutCubic.transform(((t - .2) / .55).clamp(0, 1));
              final vu = (min(t / .15, (1 - t) / .15)).clamp(0.0, 1.0);
              final appui = widget.geste == Geste.toucher ? sin(pi * ((t - .2) / .35).clamp(0, 1)) : 1.0;
              final doigts = switch (widget.geste) {
                Geste.toucher => [Offset.zero],
                Geste.glisserHaut => [Offset(0, 44 - 88 * va)],
                Geste.glisserCote => [Offset(52 - 104 * va, 0)],
                Geste.pincer => [Offset(-14 - 42 * va, 10 + 30 * va), Offset(14 + 42 * va, -10 - 30 * va)],
              };
              return Opacity(
                opacity: vu,
                child: Stack(alignment: Alignment.center, children: [
                  Positioned.fill(child: CustomPaint(painter: _Traces(widget.geste, doigts, appui, t, widget.couleur))),
                  if (doigts.length == 1)
                    Transform.translate(
                      offset: doigts.first + Offset(5, widget.renversee ? -26 : 26) * (1.15 - .15 * appui),
                      child: Transform.flip(flipY: widget.renversee, child: const _Main()),
                    ),
                ]),
              );
            },
          ),
        ),
      );
}

class _Main extends StatelessWidget {
  const _Main();
  @override
  Widget build(BuildContext context) => const Icon(
        Icons.touch_app_rounded,
        size: 76,
        color: Colors.white,
        shadows: [Shadow(color: Couleurs.encre, blurRadius: 3), Shadow(color: Couleurs.encre, blurRadius: 3), Shadow(color: Colors.black54, blurRadius: 10, offset: Offset(0, 5))],
      );
}

/// L'onde sous le doigt, et le chemin du geste.
class _Traces extends CustomPainter {
  _Traces(this.geste, this.doigts, this.appui, this.t, this.couleur);
  final Geste geste;
  final List<Offset> doigts;
  final double appui, t;
  final Color couleur;

  @override
  void paint(Canvas canvas, Size size) {
    final centre = size.center(Offset.zero);
    if (geste == Geste.toucher) {
      final onde = ((t - .35) / .5).clamp(0.0, 1.0);
      if (onde > 0) canvas.drawCircle(centre, 14 + 44 * onde, Paint()..color = Colors.white.withValues(alpha: 1 - onde)..style = PaintingStyle.stroke..strokeWidth = 6);
      return;
    }
    final depart = switch (geste) { Geste.glisserHaut => const [Offset(0, 44)], Geste.glisserCote => const [Offset(52, 0)], _ => const [Offset(-14, 10), Offset(14, -10)] };
    for (final (i, d) in doigts.indexed) {
      canvas.drawLine(centre + depart[i], centre + d, Paint()..color = couleur.withValues(alpha: .85)..strokeWidth = 14..strokeCap = StrokeCap.round);
      if (geste != Geste.pincer) continue;
      canvas.drawCircle(centre + d, 21, Paint()..color = Colors.white);
      canvas.drawCircle(centre + d, 15, Paint()..color = couleur);
    }
  }

  @override
  bool shouldRepaint(_Traces a) => a.t != t || a.couleur != couleur || a.geste != geste;
}
