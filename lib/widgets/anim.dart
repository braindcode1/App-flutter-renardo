import 'dart:math';

import 'package:flutter/material.dart';

/// Petite boîte à animations « façon GSAP » : entrées décalées avec rebond,
/// flottement continu, boutons élastiques et confettis.
abstract final class Anim {
  /// Coupé dans les tests (les boucles infinies empêchent `pumpAndSettle`).
  static bool actives = true;
  static bool permises(BuildContext context) => actives && !MediaQuery.of(context).disableAnimations;
}

/// Apparition : fondu + glissement + zoom avec rebond (équivalent d'un
/// `gsap.from(el, {y, scale, opacity, ease: "back.out", delay})`).
class Entree extends StatefulWidget {
  const Entree({super.key, required this.child, this.ordre = 0, this.dy = 28, this.dx = 0, this.echelle = .86, this.duree = const Duration(milliseconds: 650), this.courbe = Curves.easeOutBack});
  final Widget child;

  /// Rang dans la séquence : chaque rang attend 80 ms de plus (stagger).
  final int ordre;
  final double dy, dx, echelle;
  final Duration duree;
  final Curve courbe;
  @override
  State<Entree> createState() => _EntreeState();
}

class _EntreeState extends State<Entree> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: widget.duree);
  bool lance = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (lance) return;
    lance = true;
    if (!Anim.permises(context)) {
      c.value = 1;
    } else {
      Future.delayed(Duration(milliseconds: 80 * widget.ordre), () {
        if (mounted) c.forward();
      });
    }
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: c,
        child: widget.child,
        builder: (context, child) {
          final t = widget.courbe.transform(c.value);
          return Opacity(
            opacity: Curves.easeOut.transform(c.value).clamp(0, 1),
            child: Transform.translate(
              offset: Offset(widget.dx * (1 - t), widget.dy * (1 - t)),
              child: Transform.scale(scale: widget.echelle + (1 - widget.echelle) * t, child: child),
            ),
          );
        },
      );
}

/// Flottement continu avec légère bascule en perspective (effet de relief).
class Flotte extends StatefulWidget {
  const Flotte({super.key, required this.child, this.amplitude = 7, this.bascule = .06, this.duree = const Duration(milliseconds: 2600)});
  final Widget child;
  final double amplitude, bascule;
  final Duration duree;
  @override
  State<Flotte> createState() => _FlotteState();
}

class _FlotteState extends State<Flotte> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: widget.duree);
  bool lance = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!lance && Anim.permises(context)) c.repeat();
    lance = true;
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
        animation: c,
        child: widget.child,
        builder: (context, child) {
          final a = c.value * 2 * pi;
          return Transform(
            alignment: Alignment.bottomCenter,
            transform: Matrix4.identity()
              ..setEntry(3, 2, .0012)
              ..translateByDouble(0, -widget.amplitude * (.5 + .5 * sin(a)), 0, 1)
              ..rotateY(widget.bascule * sin(a / 2 + .6) * 2)
              ..rotateZ(widget.bascule * .35 * sin(a)),
            child: child,
          );
        },
      );
}

/// Gros bouton pour petites mains : large, coloré, avec une « tranche » en
/// relief qui s'écrase quand on appuie, puis rebondit.
class GrosBouton extends StatefulWidget {
  const GrosBouton({super.key, required this.texte, required this.onTap, this.icone, this.couleur = const Color(0xFFE8731A), this.hauteur = 68, this.sousTexte});
  final String texte;
  final String? sousTexte;
  final IconData? icone;
  final Color couleur;
  final double hauteur;
  final VoidCallback? onTap;
  @override
  State<GrosBouton> createState() => _GrosBoutonState();
}

class _GrosBoutonState extends State<GrosBouton> {
  bool appuye = false;
  @override
  Widget build(BuildContext context) {
    final sombre = HSLColor.fromColor(widget.couleur).withLightness((HSLColor.fromColor(widget.couleur).lightness - .16).clamp(0, 1)).toColor();
    final duree = Anim.permises(context) ? const Duration(milliseconds: 140) : Duration.zero;
    return Semantics(
      button: true,
      label: widget.texte,
      child: GestureDetector(
        onTapDown: (_) => setState(() => appuye = true),
        onTapCancel: () => setState(() => appuye = false),
        onTapUp: (_) => setState(() => appuye = false),
        onTap: widget.onTap,
        child: AnimatedScale(
          scale: appuye ? .96 : 1,
          duration: duree,
          curve: Curves.easeOutBack,
          child: AnimatedContainer(
            duration: duree,
            constraints: BoxConstraints(minHeight: widget.hauteur),
            margin: EdgeInsets.only(top: appuye ? 5 : 0, bottom: appuye ? 1 : 6),
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
            decoration: BoxDecoration(
              color: widget.couleur,
              borderRadius: BorderRadius.circular(24),
              boxShadow: [BoxShadow(color: sombre, offset: Offset(0, appuye ? 1 : 6))],
            ),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              if (widget.icone != null) ...[Icon(widget.icone, color: Colors.white, size: 34), const SizedBox(width: 10)],
              Flexible(
                child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: widget.icone == null ? CrossAxisAlignment.center : CrossAxisAlignment.start, children: [
                  Text(widget.texte, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Colors.white, height: 1.05)),
                  if (widget.sousTexte != null) Text(widget.sousTexte!, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: Colors.white)),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Pluie de confettis jouée une fois (réussite d'une activité).
class Confettis extends StatefulWidget {
  const Confettis({super.key, this.nombre = 70});
  final int nombre;
  @override
  State<Confettis> createState() => _ConfettisState();
}

class _ConfettisState extends State<Confettis> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 2400));
  late final List<(double, double, double, double, Color)> grains;
  static const _palette = [Color(0xFFE8731A), Color(0xFFF2B33D), Color(0xFF2864B7), Color(0xFF2E8B57), Color(0xFF7754BC), Color(0xFFC0392B)];
  bool lance = false;

  @override
  void initState() {
    super.initState();
    final r = Random(7);
    grains = [for (var i = 0; i < widget.nombre; i++) (r.nextDouble(), r.nextDouble() * .5, .6 + r.nextDouble() * .8, r.nextDouble() * 6, _palette[i % _palette.length])];
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!lance && Anim.permises(context)) c.forward();
    lance = true;
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(child: CustomPaint(painter: _PeintreConfettis(c, grains), size: Size.infinite));
}

class _PeintreConfettis extends CustomPainter {
  _PeintreConfettis(this.c, this.grains) : super(repaint: c);
  final Animation<double> c;
  final List<(double, double, double, double, Color)> grains;
  @override
  void paint(Canvas canvas, Size size) {
    if (c.value == 0 || c.value == 1) return;
    for (final (x, retard, vitesse, phase, couleur) in grains) {
      final t = ((c.value - retard * .4) * vitesse).clamp(0.0, 1.0);
      if (t <= 0) continue;
      final p = Offset(x * size.width + 22 * sin(phase + t * 9), -20 + t * (size.height + 40));
      canvas
        ..save()
        ..translate(p.dx, p.dy)
        ..rotate(phase + t * 10);
      canvas.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(-5, -8, 10, 16), const Radius.circular(3)), Paint()..color = couleur.withValues(alpha: 1 - t * .5));
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(covariant _PeintreConfettis old) => false;
}
