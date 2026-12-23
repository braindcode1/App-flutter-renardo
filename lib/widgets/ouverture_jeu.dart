import 'dart:math';

import 'package:flutter/material.dart';

import '../jeux/catalogue.dart';
import 'anim.dart';
import 'carte_kit.dart';
import 'communs.dart';
import 'sons.dart';

/// L'ouverture d'un jeu : sa carte arrive en tournoyant, son titre tombe mot par mot, trois, deux, un… et un rond
/// s'ouvre sur la partie. Elle attend que le jeu soit chargé ; un toucher la raccourcit.
class OuvertureJeu extends StatefulWidget {
  const OuvertureJeu({super.key, required this.jeu, required this.pret});
  final Jeu jeu;

  /// Vrai quand le jeu est chargé derrière.
  final bool pret;
  @override
  State<OuvertureJeu> createState() => _OuvertureJeuState();
}

class _OuvertureJeuState extends State<OuvertureJeu> with TickerProviderStateMixin {
  static const _duree = 3.0;
  late final _temps = AnimationController(vsync: this, duration: const Duration(milliseconds: 3000));
  late final _iris = AnimationController(vsync: this, duration: const Duration(milliseconds: 650));
  late final _boucle = AnimationController(vsync: this, duration: const Duration(seconds: 10));
  bool _lance = false;

  double get t => _temps.value * _duree;
  double k(double debut, double duree, [Curve c = Curves.linear]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));

  @override
  void initState() {
    super.initState();
    _temps.addStatusListener((_) => _ouvrir());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_lance) return;
    _lance = true;
    if (!Anim.permises(context)) {
      _iris.value = 1;
      return;
    }
    _temps.forward();
    _boucle.repeat();
    Sons.jouer('son-jeu-ouvre');
  }

  @override
  void didUpdateWidget(OuvertureJeu ancien) {
    super.didUpdateWidget(ancien);
    _ouvrir();
  }

  Future<void> _ouvrir() async {
    if (!_temps.isCompleted || !widget.pret || _iris.isAnimating || _iris.isCompleted) return;
    await _iris.forward();
    if (mounted) {
      _boucle.stop();
      setState(() {});
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    _iris.dispose();
    _boucle.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_iris.isCompleted) return const SizedBox.shrink();
    return GestureDetector(
      key: const Key('ouverture-jeu'),
      behavior: HitTestBehavior.opaque,
      onTap: () => _temps.animateTo(1, duration: const Duration(milliseconds: 250)),
      child: Material(
        type: MaterialType.transparency,
        child: LayoutBuilder(
          builder: (context, place) => AnimatedBuilder(
            animation: Listenable.merge([_temps, _iris, _boucle]),
            builder: (_, _) => ClipPath(clipper: _Iris(Curves.easeInOutCubic.transform(_iris.value)), child: _scene(place.biggest)),
          ),
        ),
      ),
    );
  }

  Widget _scene(Size s) {
    final jeu = widget.jeu, w = s.width, h = s.height;
    final large = min(w * .58, h * .4 / 1.4), centre = Offset(w / 2, h * .46);
    final arrive = k(.05, 1.1, Curves.easeOutCubic), zoom = k(.05, 1.0, Curves.easeOutBack), angle = 5 * pi * (1 - arrive), dos = cos(angle) < 0;
    final mots = jeu.titre.split(' ');
    return Stack(children: [
      Positioned.fill(child: CustomPaint(painter: _Fond(jeu.couleur, _boucle.value, t, centre))),
      Positioned(
        top: MediaQuery.paddingOf(context).top + h * .05,
        left: 18,
        right: 18,
        height: h * .15,
        child: FittedBox(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 420),
            child: Wrap(alignment: WrapAlignment.center, spacing: 12, children: [
              for (final (i, m) in mots.indexed)
                Opacity(
                  opacity: k(.45 + i * .11, .1),
                  child: Transform(
                    alignment: Alignment.bottomCenter,
                    transform: Matrix4.identity()
                      ..translateByDouble(0, -120 * (1 - k(.45 + i * .11, .8, Curves.elasticOut)), 0, 1)
                      ..rotateZ((i.isEven ? -.25 : .25) * (1 - k(.45 + i * .11, .8, Curves.elasticOut))),
                    child: Text(m, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 50, height: 1.05, color: i.isOdd ? const Color(0xFFFFE28A) : Colors.white, shadows: const [Shadow(color: Colors.black38, offset: Offset(0, 4))])),
                  ),
                ),
            ]),
          ),
        ),
      ),
      Positioned(
        left: centre.dx - large / 2,
        top: centre.dy - large * .7 + h * .5 * (1 - arrive),
        width: large,
        child: Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, .0014)
            ..scaleByDouble(max(.05, zoom), max(.05, zoom), 1, 1)
            ..rotateY(dos ? angle + pi : angle + sin(_boucle.value * 6 * pi) * .12 * arrive)
            ..rotateZ((1 - arrive) * .6),
          child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), boxShadow: const [BoxShadow(color: Colors.black45, blurRadius: 26, offset: Offset(0, 14))]), child: dos ? VersoJeu(jeu) : RectoJeu(jeu)),
        ),
      ),
      // Renardeau, l'image officielle, bondit dans un coin
      Positioned(
        right: 4,
        bottom: 12 + sin(_boucle.value * 14 * pi).abs() * 10,
        child: Transform.translate(offset: Offset(260 * (1 - k(1.0, .8, Curves.elasticOut)), 0), child: Renardeau(jeu.pose, hauteur: min(210, h * .24))),
      ),
      for (final (i, mot) in const ['3', '2', '1', 'Partez !'].indexed)
        if (t >= 1.35 + i * .4 && (i == 3 || t < 1.75 + i * .4))
          Positioned(
            left: 14,
            right: w * .44,
            bottom: h * .05,
            height: h * .17,
            child: Opacity(
              opacity: i == 3 ? 1 : 1 - k(1.62 + i * .4, .13),
              child: Transform.scale(scale: 2.2 - 1.2 * k(1.35 + i * .4, .26, Curves.easeOutBack), child: FittedBox(alignment: Alignment.center, child: Text(mot, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 90, height: 1.1, color: Colors.white, shadows: [Shadow(color: Colors.black38, offset: Offset(0, 6))])))),
            ),
          ),
    ]);
  }
}

/// Un trou rond qui grandit : le jeu apparaît au milieu.
class _Iris extends CustomClipper<Path> {
  const _Iris(this.v);
  final double v;
  @override
  Path getClip(Size s) => Path()
    ..fillType = PathFillType.evenOdd
    ..addRect(Offset.zero & s)
    ..addOval(Rect.fromCircle(center: s.center(Offset.zero), radius: s.longestSide * .62 * v));
  @override
  bool shouldReclip(_Iris old) => old.v != v;
}

class _Fond extends CustomPainter {
  const _Fond(this.couleur, this.tour, this.t, this.centre);
  final Color couleur;
  final double tour, t;
  final Offset centre;
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Offset.zero & s, Paint()..shader = RadialGradient(radius: 1, colors: [Color.lerp(couleur, Colors.white, .28)!, couleur, Color.lerp(couleur, Colors.black, .35)!], stops: const [0, .5, 1]).createShader(Offset.zero & s));
    final p = Path();
    for (var i = 0; i < 14; i++) {
      final a = (i / 14 + tour) * 2 * pi;
      p.addPolygon([centre, centre + Offset(cos(a), sin(a)) * s.longestSide, centre + Offset(cos(a + .22), sin(a + .22)) * s.longestSide], true);
    }
    canvas.drawPath(p, Paint()..color = const Color(0x24FFFFFF));
    for (var i = 0; i < 26; i++) {
      final x = (i * .618) % 1, v = (i * .37 + t * (.12 + i % 4 * .05)) % 1.0;
      canvas.drawCircle(Offset(x * s.width, (1 - v) * s.height), 3.0 + i % 4 * 2, Paint()..color = [const Color(0xFFFFE28A), Colors.white, const Color(0xFFFFB27A)][i % 3].withValues(alpha: .5 * sin(v * pi)));
    }
    // l'éclat, quand la carte s'arrête
    final e = ((t - .95) / .6).clamp(0.0, 1.0);
    if (e > 0 && e < 1) {
      canvas.drawCircle(centre, s.width * .9 * e, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 22 * (1 - e)
        ..color = Colors.white.withValues(alpha: .7 * (1 - e)));
    }
  }

  @override
  bool shouldRepaint(_Fond old) => old.t != t || old.tour != tour;
}
