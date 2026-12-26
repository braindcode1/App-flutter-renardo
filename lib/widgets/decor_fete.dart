import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/fetes.dart';
import '../data/progres.dart';
import 'anim.dart';
import 'voix.dart';

/// L'application en habit de fête : le fond et ce qui tombe du ciel, derrière les pages, et les couleurs du menu.
/// Sans fête, la page est rendue telle quelle.
class HabillageFete extends StatelessWidget {
  const HabillageFete({super.key, required this.progres, required this.enfant});
  final Progres progres;
  final Widget enfant;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([progres, Fetes.apercu]),
        builder: (context, _) {
          final f = progres.feteDuJour, theme = Theme.of(context);
          // toujours la même structure : passer d'un jour ordinaire à une fête ne recharge pas les pages
          return Theme(
            data: f == null
                ? theme
                : theme.copyWith(
                    scaffoldBackgroundColor: f.clair,
                    navigationBarTheme: theme.navigationBarTheme.copyWith(
                      backgroundColor: f == Fete.noel ? f.couleur : Colors.white,
                      indicatorColor: f == Fete.noel ? Colors.white : f.clair,
                      iconTheme: WidgetStateProperty.resolveWith((s) => IconThemeData(color: f == Fete.noel && !s.contains(WidgetState.selected) ? Colors.white : Couleurs.encre)),
                      labelTextStyle: WidgetStateProperty.all(TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 13, color: f == Fete.noel ? Colors.white : Couleurs.encre)),
                    ),
                  ),
            child: enfant,
          );
        },
      );
}

/// Le décor derrière une page : l'image de la fête, éclaircie au milieu pour bien lire, et la chute devant elle.
class FondFete extends StatelessWidget {
  const FondFete({super.key, required this.progres, required this.child});
  final Progres progres;
  final Widget child;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([progres, Fetes.apercu]),
        builder: (context, _) {
          final f = progres.feteDuJour;
          return Stack(fit: StackFit.expand, children: [
            if (f == null)
              const SizedBox()
            else
              ExcludeSemantics(
                key: ValueKey('fond-${f.name}'),
                child: Stack(fit: StackFit.expand, children: [
                  ColoredBox(color: f.clair),
                  Image.asset(f.fond, fit: BoxFit.fill, errorBuilder: (_, _, _) => const SizedBox()),
                  _Chute(f),
                ]),
              ),
            KeyedSubtree(key: const ValueKey('page'), child: child),
          ]);
        },
      );
}

/// Ce qui tombe (ou s'envole) doucement. Immobile quand les animations sont coupées.
class _Chute extends StatefulWidget {
  const _Chute(this.fete);
  final Fete fete;
  @override
  State<_Chute> createState() => _ChuteState();
}

class _ChuteState extends State<_Chute> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 60));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Anim.permises(context) ? _c.repeat() : _c.stop();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RepaintBoundary(child: CustomPaint(painter: ChutePainter(widget.fete, _c), size: Size.infinite));
}

class ChutePainter extends CustomPainter {
  ChutePainter(this.fete, this.temps) : super(repaint: temps);
  final Fete fete;
  final Animation<double> temps;

  static const _vives = [Color(0xFFE8481C), Color(0xFF2F78C4), Color(0xFFF2B33D), Color(0xFF2E8B57), Color(0xFF8E4FB0)];
  static const _douces = [Color(0xFFFFB3C7), Color(0xFFFFE08A), Color(0xFFA9DDF5), Color(0xFFBFE8A8), Color(0xFFD9C2F2)];
  static const _automne = [Color(0xFFE8731A), Color(0xFFD9A441), Color(0xFFC0392B), Color(0xFFB4510B)];

  /// Des fusées qui montent puis s'ouvrent, chacune à son rythme, jamais deux fois au même endroit.
  void _feux(Canvas canvas, Size s, double t) {
    for (var i = 0; i < 6; i++) {
      final tours = 13 + i * 2, v = t * tours + i / 6, u = v - v.floor(), r = Random(i * 97 + v.floor() % tours);
      final x = s.width * (.1 + r.nextDouble() * .8), y = s.height * (.08 + r.nextDouble() * .42), c = _vives[r.nextInt(5)], grand = 46 + r.nextDouble() * 46;
      if (u < .22) {
        final m = Curves.easeOut.transform(u / .22), haut = s.height + (y - s.height) * m;
        canvas.drawLine(Offset(x, haut), Offset(x, haut + 26 * (1 - m) + 6), Paint()..color = c.withValues(alpha: .8)..strokeWidth = 3..strokeCap = StrokeCap.round);
        continue;
      }
      final e = (u - .22) / .78, d = Curves.easeOutCubic.transform(e), chute = 26 * e * e, p = Paint()..strokeCap = StrokeCap.round;
      for (var k = 0; k < 28; k++) {
        final dehors = k.isEven, a = k * pi / 14, loin = grand * d * (dehors ? 1 : .6), v = Offset(cos(a), sin(a)), o = Offset(x, y + chute) + v * loin;
        p
          ..color = (dehors ? c : Color.lerp(c, const Color(0xFFFFD76A), .7)!).withValues(alpha: (1 - e) * .95)
          ..strokeWidth = 3.4 * (1 - e * .5);
        canvas.drawLine(o - v * (13 * (1 - e)), o, p);
      }
    }
  }

  static const _petales = [Color(0xFFFFB9CE), Color(0xFFFFD6E2), Color(0xFFFF9DBB)];

  void _papillon(Canvas canvas, double l, double bat, Color c) {
    final aile = Path()
      ..moveTo(0, 0)
      ..cubicTo(l * .4, -l * 1.4, l * 1.6, -l * 1.1, l * 1.1, -l * .1)
      ..cubicTo(l * 1.3, l * .8, l * .4, l * .9, 0, l * .2);
    for (final cote in const [1.0, -1.0]) {
      canvas
        ..save()
        ..scale(cote * (.35 + .65 * bat.abs()), 1)
        ..drawPath(aile, Paint()..color = c)
        ..restore();
    }
    canvas.drawLine(Offset(0, -l * .5), Offset(0, l * .6), Paint()..color = const Color(0xFF5A3A22)..strokeWidth = l * .22..strokeCap = StrokeCap.round);
  }

  @override
  void paint(Canvas canvas, Size s) {
    if (fete.chute == Chute.feux) return _feux(canvas, s, temps.value);
    // chaque objet fait un nombre entier de tours en une minute : la boucle ne se voit pas
    final t = temps.value, r = Random(3), monte = fete.chute == Chute.ballons || fete.chute == Chute.coeurs || fete.chute == Chute.bulles, n = fete.chute == Chute.neige ? 54 : 16;
    for (var i = 0; i < n; i++) {
      final tours = 2 + r.nextInt(3), l = fete.chute == Chute.neige ? 2.0 + r.nextDouble() * 3.4 : 13.0 + r.nextDouble() * 12, x0 = r.nextDouble() * s.width, u = (r.nextDouble() + t * tours) % 1.0;
      final y = (monte ? 1 - u : u) * (s.height + 120) - 60, a = sin(t * 2 * pi * (tours + 3) + i), x = x0 + a * 16, p = Paint();
      canvas
        ..save()
        ..translate(x, y)
        ..rotate(a * .35);
      switch (fete.chute) {
        case Chute.neige:
          canvas.drawCircle(Offset.zero, l, p..color = i.isEven ? Colors.white : const Color(0xFFD3E4F5));
        case Chute.ballons:
          p.color = _vives[i % 5].withValues(alpha: .85);
          canvas
            ..drawLine(Offset(0, l), Offset(a * 5, l * 2.5), Paint()..color = const Color(0x8823324A)..strokeWidth = 1.4)
            ..drawOval(Rect.fromCenter(center: Offset.zero, width: l * 1.7, height: l * 2.1), p)
            ..drawOval(Rect.fromCenter(center: Offset(-l * .3, -l * .4), width: l * .4, height: l * .6), Paint()..color = Colors.white54);
        case Chute.oeufs:
          final c = _douces[i % 5], rect = Rect.fromCenter(center: Offset.zero, width: l * 1.5, height: l * 2);
          canvas
            ..drawOval(rect, p..color = c)
            ..save()
            ..clipPath(Path()..addOval(rect))
            ..drawRect(Rect.fromCenter(center: Offset.zero, width: l * 2, height: l * .34), Paint()..color = _douces[(i + 2) % 5])
            ..restore();
        case Chute.feuilles:
          final c = Path()
            ..moveTo(0, -l)
            ..quadraticBezierTo(l * .9, -l * .2, 0, l)
            ..quadraticBezierTo(-l * .9, -l * .2, 0, -l);
          canvas
            ..rotate(t * 2 * pi * tours)
            ..drawPath(c, p..color = _automne[i % 4].withValues(alpha: .85))
            ..drawLine(Offset(0, -l), Offset(0, l * 1.25), Paint()..color = const Color(0x667A3A0A)..strokeWidth = 1.4);
        case Chute.coeurs:
          final c = Path()
            ..moveTo(0, l * .75)
            ..cubicTo(-l * 1.5, -l * .25, -l * .65, -l * 1.15, 0, -l * .4)
            ..cubicTo(l * .65, -l * 1.15, l * 1.5, -l * .25, 0, l * .75);
          canvas.drawPath(c, p..color = Color.lerp(fete.couleur, Colors.white, .35 + (i % 3) * .15)!);
        case Chute.petales:
          if (i % 5 == 0) {
            _papillon(canvas, l * .8, sin(t * 2 * pi * 120 + i), _vives[(i ~/ 5) % 5].withValues(alpha: .9));
          } else {
            canvas
              ..rotate(t * 2 * pi * tours)
              ..drawOval(Rect.fromCenter(center: Offset.zero, width: l * .85, height: l * 1.35), p..color = _petales[i % 3]);
          }
        case Chute.bulles:
          canvas
            ..drawCircle(Offset.zero, l * .8, p..color = const Color(0x55A9DDF5))
            ..drawCircle(Offset.zero, l * .8, Paint()..color = const Color(0xCC5DB6D9)..style = PaintingStyle.stroke..strokeWidth = 1.6)
            ..drawCircle(Offset(-l * .28, -l * .28), l * .17, Paint()..color = Colors.white);
        case Chute.feux:
          break; // dessinés plus haut
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(ChutePainter old) => old.fete != fete;
}

/// La guirlande de fanions, en haut d'une carte.
class GuirlandePainter extends CustomPainter {
  GuirlandePainter(this.fete);
  final Fete fete;
  @override
  void paint(Canvas canvas, Size s) {
    final couleurs = switch (fete) { Fete.noel => const [Color(0xFFC81E2B), Colors.white], Fete.paques => ChutePainter._douces, Fete.rentree => ChutePainter._automne, Fete.annee || Fete.anniversaire || Fete.nouvelAn => ChutePainter._vives, _ => [fete.couleur, Color.lerp(fete.couleur, Colors.white, .55)!, Colors.white] };
    final n = max(8, (s.width / 34).round()), l = s.width / n;
    double y(double x) => 3 + 12 * sin((x / s.width * 3 % 1) * pi);
    final fil = Path()..moveTo(0, y(0));
    for (var x = 0.0; x <= s.width; x += 6) {
      fil.lineTo(x, y(x));
    }
    for (var i = 0; i < n; i++) {
      final a = i * l + 2, b = (i + 1) * l - 2;
      final f = Path()..moveTo(a, y(a))..lineTo(b, y(b))..lineTo((a + b) / 2, y((a + b) / 2) + 23)..close();
      canvas
        ..drawPath(f.shift(const Offset(0, 2)), Paint()..color = Colors.black26)
        ..drawPath(f, Paint()..color = couleurs[i % couleurs.length]);
    }
    canvas.drawPath(fil, Paint()..color = const Color(0xFF7A4A1E)..style = PaintingStyle.stroke..strokeWidth = 2);
  }

  @override
  bool shouldRepaint(GuirlandePainter old) => old.fete != fete;
}

/// La carte de la fête, tout en haut de l'accueil : son image, son bonjour (dit une fois par jour), et ses boutons.
class BanniereFete extends StatefulWidget {
  const BanniereFete({super.key, required this.progres, required this.fete, this.actions = const []});
  final Progres progres;
  final Fete fete;
  final List<Widget> actions;
  @override
  State<BanniereFete> createState() => _BanniereFeteState();
}

class _BanniereFeteState extends State<BanniereFete> {
  Fete get f => widget.fete;

  @override
  void initState() {
    super.initState();
    if (widget.progres.lectureAuto) unawaited(widget.progres.saluerFete(f).then((oui) => oui && mounted ? Voix.instance.direClip(f.voix) : null));
  }

  @override
  Widget build(BuildContext context) => Entree(
        child: Container(
          key: Key('banniere-${f.name}'),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(30), border: Border.all(color: f.couleur, width: 4)),
          child: Column(children: [
            AspectRatio(
              aspectRatio: 1.75,
              child: Stack(fit: StackFit.expand, children: [
                Image.asset(f.image, fit: BoxFit.cover, alignment: const Alignment(0, .3), excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: f.clair)),
                Align(alignment: Alignment.topCenter, child: SizedBox(height: 44, width: double.infinity, child: CustomPaint(painter: GuirlandePainter(f)))),
              ]),
            ),
            Container(
              color: f.couleur,
              padding: const EdgeInsets.fromLTRB(16, 10, 10, 12),
              child: Row(children: [
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(f.titre, style: Theme.of(context).textTheme.headlineSmall!.copyWith(color: Colors.white, fontSize: 25)),
                    const SizedBox(height: 2),
                    Text(f.texte, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15.5, height: 1.25)),
                  ]),
                ),
                const SizedBox(width: 6),
                IconButton.filled(
                  key: const Key('ecouter-fete'),
                  tooltip: 'Écouter Riko',
                  style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: f.couleur, minimumSize: const Size(52, 52)),
                  icon: const Icon(Icons.volume_up_rounded, size: 28),
                  onPressed: () => unawaited(Voix.instance.direSuite([if (f == Fete.noel) 'fete-pere-noel', f.voix])),
                ),
              ]),
            ),
            if (widget.actions.isNotEmpty)
              Padding(padding: const EdgeInsets.fromLTRB(12, 12, 12, 14), child: Column(children: [for (final (i, a) in widget.actions.indexed) ...[if (i > 0) const SizedBox(height: 10), a]])),
          ]),
        ),
      );
}
