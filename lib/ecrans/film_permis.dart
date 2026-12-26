import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../widgets/anim.dart';
import '../data/cartes.dart' show Metal;
import '../widgets/permis_riko.dart';
import '../widgets/choeur.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'fete_classe.dart' show FeuDArtifice, FeuxDeFete;

/// Le film du permis : la route de nuit, les panneaux qui filent, les trois feux, puis les feux d'artifice, le permis
/// tamponné et la carte magique qui jaillit, sur « Le permis de Riko ». Seize secondes ; toucher l'écran passe au permis.
class FilmPermis extends StatefulWidget {
  const FilmPermis(this.qui, {super.key, this.chanson});
  /// La chanson continue sur la page du permis : c'est elle qui garde le lecteur.
  final LecteurChanson? chanson;
  final Titulaire qui;
  static const duree = 16.0, vert = 5.8, tampon = 8.6, magie = 10.2;

  static Future<void> montrer(BuildContext context, Titulaire qui, {LecteurChanson? chanson}) => Navigator.of(context).push(PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 450),
        pageBuilder: (_, _, _) => FilmPermis(qui, chanson: chanson),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));
  @override
  State<FilmPermis> createState() => _FilmPermisState();
}

class _FilmPermisState extends State<FilmPermis> with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: (FilmPermis.duree * 1000).round()));
  double get t => _temps.value * FilmPermis.duree;
  double k(double debut, double duree, [Curve c = Curves.easeOutCubic]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));
  double _avant = -1;
  bool _parti = false, _sorti = false;

  static const _sons = [(.1, 'son-rideau'), (2.6, 'son-etoile-1'), (3.7, 'son-etoile-2'), (4.8, 'son-etoile-3'), (FilmPermis.tampon, 'son-tampon'), (FilmPermis.magie, 'son-monde'), (FilmPermis.magie + 1.1, 'son-carte')];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _temps
      ..addListener(_bande)
      ..addStatusListener((s) => s == AnimationStatus.completed ? _sortir() : null);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    if (!Anim.permises(context)) {
      unawaited(Voix.instance.direClip('route-permis'));
      WidgetsBinding.instance.addPostFrameCallback((_) => _sortir());
      return;
    }
    for (final i in [for (final (id, _) in _RouteDeNuit.bord) 'assets/jeux/images/panneau-$id.webp', widget.qui.photo, 'assets/renardeau/renardeau-eleve-trophee.webp']) {
      unawaited(precacheImage(AssetImage(i), context, onError: (_, _) {}));
    }
    unawaited(_partir());
  }

  /// Le feu vert tombe sur le premier mot du refrain.
  Future<void> _partir() async {
    if (widget.chanson case final l? when Voix.disponible) {
      final c = await Chanson.permis();
      await l.jouer(c, depuis: c.ouverture - FilmPermis.vert);
    }
    if (mounted && !_sorti) unawaited(_temps.forward());
  }

  void _bande() {
    bool passe(double x) => x > _avant && x <= t;
    for (final (x, s) in _sons) {
      if (passe(x)) unawaited(Sons.jouer(s));
    }
    if (passe(FilmPermis.vert) || passe(FilmPermis.tampon) || passe(FilmPermis.magie + 1.1)) unawaited(HapticFeedback.heavyImpact());
    _avant = t;
  }

  void _sortir() {
    if (_sorti || !mounted) return;
    _sorti = true;
    Navigator.of(context).pop();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (_parti && !_sorti && _temps.value < 1 && Anim.permises(context)) {
        unawaited(widget.chanson?.reprendre());
        unawaited(_temps.forward());
      }
    } else {
      _temps.stop();
      unawaited(widget.chanson?.pause());
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _temps.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF0C0A24),
        body: AnnotatedRegion<SystemUiOverlayStyle>(
          value: SystemUiOverlayStyle.light,
          child: Semantics(
            button: true,
            label: 'Bravo, tu as ton permis de Riko. Touche pour le voir.',
            child: GestureDetector(
              key: const Key('film-permis'),
              behavior: HitTestBehavior.opaque,
              onTap: () => t > 1 ? _sortir() : null,
              child: ExcludeSemantics(child: AnimatedBuilder(animation: _temps, builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(c.biggest)))),
            ),
          ),
        ),
      );

  static const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.05, shadows: [Shadow(color: Color(0xAA000000), blurRadius: 18, offset: Offset(0, 4))]);

  Widget _scene(Size s) {
    const vert = FilmPermis.vert, tampon = FilmPermis.tampon, magie = FilmPermis.magie;
    final fete = t >= vert, u = s.shortestSide, eclat = fete ? 1 - k(vert, .9) : 0.0;
    // au coup de tampon, l'image tremble un instant
    final choc = t >= tampon && t < tampon + .4 ? sin((t - tampon) * 70) * 7 * (1 - (t - tampon) / .4) : 0.0;
    final large = s.width > s.height, permisL = min(s.width * (large ? .52 : .9), s.height * .78), magieH = min(s.height * (large ? .74 : .52), 470.0);
    final arrive = k(vert + .15, 1.3, Curves.elasticOut), monte = k(magie, 1.1, Curves.easeInOutCubic), sort = k(magie + .5, 1.5, Curves.elasticOut), tour = (1 - k(magie + .5, 2.2)) * pi * 6;
    return Transform.translate(
      offset: Offset(choc, choc * .6),
      child: Stack(fit: StackFit.expand, clipBehavior: Clip.hardEdge, children: [
        CustomPaint(painter: _RouteDeNuit(t)),
        if (!fete)
          for (final (i, (id, gauche)) in _RouteDeNuit.bord.indexed) _panneau(s, i, id, gauche),
        if (fete) ...[
          CustomPaint(painter: FeuxDeFete(Metal.or, const Color(0xFF5B3E96), t)),
          CustomPaint(painter: FeuDArtifice(t, const [Color(0xFFFFD23D), Color(0xFFFF6B8B), Color(0xFF6FD3FF), Color(0xFF9CF2A8), Color(0xFFD59BFF)])),
        ],
        // les trois feux : rouge, orange, vert
        if (t > 1.9 && t < vert + .5)
          Align(
            alignment: Alignment(0, -1.6 + 1.35 * k(1.9, .6, Curves.easeOutBack) - 1.9 * k(vert, .5, Curves.easeInCubic)),
            child: _Feux(u * .3, [t > 2.6 && t < 3.7, t > 3.7 && t < 4.8, t > 4.8]),
          ),
        if (t < 2.2)
          Align(alignment: const Alignment(0, -.5), child: Opacity(opacity: (k(.2, .4) - k(1.8, .4)).clamp(0, 1), child: Transform.scale(scale: .7 + .3 * k(.2, .5, Curves.easeOutBack), child: Text('En route !', style: _titre.copyWith(fontSize: u * .15, color: const Color(0xFFFFD23D)))))),
        if (fete)
          Align(alignment: Alignment(0, large ? -.96 : -.86), child: Transform.scale(scale: k(vert + .3, .8, Curves.elasticOut), child: Text('BRAVO${widget.qui.nom.isEmpty ? '' : ' ${widget.qui.nom}'} !', maxLines: 1, style: _titre.copyWith(fontSize: min(u * .13, 74), color: const Color(0xFFFFD23D))))),
        // le permis tombe du ciel, reçoit son tampon, puis laisse la place à la carte magique
        if (fete)
          Align(
            alignment: Alignment(large ? -.0 - .86 * monte : 0, (large ? .25 : -.05) + (large ? 0 : .72 * monte)),
            child: Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, .001)
                ..scaleByDouble((.2 + .8 * arrive) * (1 - .18 * monte), (.2 + .8 * arrive) * (1 - .18 * monte), 1, 1)
                ..rotateX((1 - k(vert + .15, 1.2)) * 2.6)
                ..rotateZ((1 - arrive) * .5 - .03),
              child: SizedBox(
                width: permisL,
                child: Stack(clipBehavior: Clip.none, alignment: Alignment.center, children: [
                  DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(permisL * .045), boxShadow: const [BoxShadow(color: Color(0xAAFFD23D), blurRadius: 42)]), child: LicenceRiko(widget.qui)),
                  if (t >= tampon - .25)
                    Positioned(
                      right: permisL * .02,
                      top: permisL * .33,
                      child: Opacity(opacity: k(tampon - .25, .15), child: Transform.rotate(angle: -.24, child: Transform.scale(scale: 1 + 2.4 * (1 - k(tampon - .25, .25, Curves.easeInCubic)), child: _Tampon(permisL * .32)))),
                    ),
                ]),
              ),
            ),
          ),
        if (t >= magie + .5)
          Align(
            alignment: Alignment(large ? .72 : 0, large ? .3 : -.42),
            child: Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, .0012)
                ..scaleByDouble(sort.clamp(.01, 2), sort.clamp(.01, 2), 1, 1)
                ..rotateY(cos(tour) < 0 ? tour - pi : tour),
              child: SizedBox(
                height: magieH,
                child: DecoratedBox(
                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(magieH * .065), boxShadow: const [BoxShadow(color: Color(0xCCB98CFF), blurRadius: 60, spreadRadius: 6)]),
                  child: CarteMagique(widget.qui, dos: cos(tour) < 0, eclat: (t * .45) % 1),
                ),
              ),
            ),
          ),
        if (eclat > 0) ColoredBox(color: Colors.white.withValues(alpha: eclat)),
        // les bandes du cinéma, qui s'ouvrent quand la fête commence
        for (final haut in [true, false]) Align(alignment: haut ? Alignment.topCenter : Alignment.bottomCenter, child: Container(height: s.height * .075 * (1 - k(vert, .6)), color: Colors.black)),
      ]),
    );
  }

  /// Un panneau au bord de la route, qui vient vers nous.
  Widget _panneau(Size s, int i, String id, bool gauche) {
    final p = (t * .42 + i / _RouteDeNuit.bord.length) % 1.0, z = pow(p, 3).toDouble(), h = _RouteDeNuit.horizon * s.height, x = s.width / 2 + (gauche ? -1 : 1) * (s.width * .05 + z * s.width * .72), y = h + z * s.height * .5, c = s.shortestSide * (.03 + z * .42);
    return Positioned(
      left: x - c / 2,
      top: y - c * 1.9,
      width: c,
      height: c * 2,
      child: Opacity(
        opacity: (p * 6).clamp(0, 1),
        child: Stack(alignment: Alignment.topCenter, children: [
          Positioned(top: c * .8, bottom: 0, child: Container(width: c * .07, color: const Color(0xFFB9C2CF))),
          SizedBox(width: c, height: c, child: Image.asset('assets/jeux/images/panneau-$id.webp', fit: BoxFit.contain, errorBuilder: (_, _, _) => const SizedBox())),
        ]),
      ),
    );
  }
}

/// La route de nuit : les étoiles, la lune, les collines et les bandes blanches qui défilent.
class _RouteDeNuit extends CustomPainter {
  const _RouteDeNuit(this.t);
  final double t;
  static const horizon = .46;
  static const bord = [('a13a', true), ('ab4', false), ('c20a', true), ('b14', false), ('ab25', true), ('b22a', false), ('ab3a', true), ('c1a', false)];

  @override
  void paint(Canvas c, Size s) {
    final p = Paint(), h = s.height * horizon, r = Random(5);
    c.drawRect(Offset.zero & s, p..shader = const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF0C0A24), Color(0xFF3B2A7A), Color(0xFFB0567F)], stops: [0, .32, .5]).createShader(Offset.zero & s));
    p.shader = null;
    for (var i = 0; i < 90; i++) {
      c.drawCircle(Offset(r.nextDouble() * s.width, r.nextDouble() * h * .85), .6 + r.nextDouble() * 1.6, p..color = Colors.white.withValues(alpha: .35 + .5 * sin(t * 2 + i).abs()));
    }
    for (final (k, col, a) in const [(1.0, Color(0xFF2A2458), 34.0), (1.7, Color(0xFF1B2C4A), 22.0)]) {
      final f = Path()..moveTo(0, h + 4);
      for (var x = 0.0; x <= s.width + 12; x += 12) {
        f.lineTo(x, h - a - sin(x / s.width * 7 * k + k * 2) * a * .7);
      }
      c.drawPath(f..lineTo(s.width, h + 4)..close(), p..color = col);
    }
    c.drawRect(Rect.fromLTRB(0, h, s.width, s.height), p..color = const Color(0xFF1D4A35));
    final m = s.width / 2;
    c.drawPath(Path()..moveTo(m - s.width * .02, h)..lineTo(m + s.width * .02, h)..lineTo(m + s.width * .95, s.height)..lineTo(m - s.width * .95, s.height)..close(), p..color = const Color(0xFF353B4C));
    double yz(double z) => h + z * z * z * (s.height - h);
    for (var i = 0; i < 9; i++) {
      final a = (t * .42 + i / 9) % 1.0, b = min(1.0, a + .055), ya = yz(a), yb = yz(b), la = 1 + 13 * a * a * a, lb = 1 + 13 * b * b * b;
      c.drawPath(Path()..moveTo(m - la, ya)..lineTo(m + la, ya)..lineTo(m + lb, yb)..lineTo(m - lb, yb)..close(), p..color = Colors.white);
    }
    // la lumière des phares
    c.drawRect(Rect.fromLTRB(0, h, s.width, s.height), p..shader = RadialGradient(center: const Alignment(0, .9), radius: .9, colors: [const Color(0xFFFFE9A8).withValues(alpha: .34), const Color(0x00FFE9A8)]).createShader(Rect.fromLTRB(0, h, s.width, s.height)));
  }

  @override
  bool shouldRepaint(_RouteDeNuit o) => o.t != t;
}

class _Feux extends StatelessWidget {
  const _Feux(this.l, this.allumes);
  final double l;
  final List<bool> allumes;
  @override
  Widget build(BuildContext context) => Container(
        width: l,
        padding: EdgeInsets.all(l * .13),
        decoration: BoxDecoration(color: const Color(0xFF14181F), borderRadius: BorderRadius.circular(l * .3), border: Border.all(color: Colors.white, width: l * .035)),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          for (final (i, c) in const [Color(0xFFFF3B30), Color(0xFFFF9F0A), Color(0xFF34D058)].indexed)
            Container(
              width: l * .66,
              height: l * .66,
              margin: EdgeInsets.symmetric(vertical: l * .04),
              decoration: BoxDecoration(shape: BoxShape.circle, color: allumes[i] ? c : Color.lerp(c, Colors.black, .8), boxShadow: [if (allumes[i]) BoxShadow(color: c, blurRadius: l * .5, spreadRadius: l * .06)]),
            ),
        ]),
      );
}

class _Tampon extends StatelessWidget {
  const _Tampon(this.l);
  final double l;
  @override
  Widget build(BuildContext context) => Container(
        width: l,
        padding: EdgeInsets.symmetric(vertical: l * .05),
        decoration: BoxDecoration(color: const Color(0xCCFFFFFF), borderRadius: BorderRadius.circular(l * .1), border: Border.all(color: const Color(0xFF2E8B57), width: l * .035)),
        child: FittedBox(child: Padding(padding: const EdgeInsets.symmetric(horizontal: 10), child: Text('RÉUSSI !', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 40, color: Color(0xFF2E8B57), height: 1.1)))),
      );
}
