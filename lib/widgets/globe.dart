import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/monde.dart';
import 'anim.dart';

/// Un contour prêt à tourner : ses points sur la sphère, et sa boîte pour le toucher.
class _Forme {
  _Forme(this.code, List<int> p) : points = Float64List(p.length ~/ 2 * 3) {
    for (var i = 0; i < p.length ~/ 2; i++) {
      final x = p[2 * i] * pi / 1800, y = p[2 * i + 1] * pi / 1800;
      points[3 * i] = cos(y) * sin(x);
      points[3 * i + 1] = sin(y);
      points[3 * i + 2] = cos(y) * cos(x);
    }
  }
  final String code;
  final Float64List points;
}

List<_Forme>? _formes;
Map<String, List<List<int>>>? _source;
List<_Forme> _lesFormes() {
  if (_formes == null || !identical(_source, Monde.contours)) {
    _source = Monde.contours;
    _formes = [for (final e in Monde.contours.entries) for (final p in e.value) _Forme(e.key, p)];
  }
  return _formes!;
}

/// Le pays à cet endroit : dans son contour, sinon le plus proche à quelques degrés (petites îles).
Pays? paysA(double lat, double lng, {double marge = 4}) {
  final x = lng * 10, y = lat * 10;
  bool sur(List<int> q, double x) {
    var r = false;
    for (var i = 0, j = q.length - 2; i < q.length; j = i, i += 2) {
      if ((q[i + 1] > y) != (q[j + 1] > y) && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) r = !r;
    }
    return r;
  }

  bool dedans(List<int> q) => sur(q, x) || sur(q, x - 3600) || sur(q, x + 3600);

  Pays? proche;
  var d = marge;
  for (final p in Monde.pays) {
    final dl = ((p.lng - lng + 540) % 360 - 180) * cos(lat * pi / 180);
    final e = sqrt(dl * dl + (p.lat - lat) * (p.lat - lat));
    // une petite île au bord du doigt passe avant le grand pays voisin
    if (p.aire < 3000 && e < min(1.2, d)) (proche, d) = (p, e);
  }
  if (proche != null) return proche;
  for (final e in Monde.contours.entries) {
    if (e.key.isNotEmpty && e.value.any(dedans)) return Monde.de(e.key);
  }
  for (final p in Monde.pays) {
    final dl = ((p.lng - lng + 540) % 360 - 180) * cos(lat * pi / 180);
    final e = sqrt(dl * dl + (p.lat - lat) * (p.lat - lat));
    if (p.aire < 40000 && e < d) (proche, d) = (p, e);
  }
  return proche;
}

/// La Terre en relief : on la fait tourner du doigt, on zoome à deux doigts, on touche un pays.
class Globe extends StatefulWidget {
  const Globe({super.key, required this.conquis, required this.onPays, this.choisi, this.lat = 25, this.lng = 10});
  final Set<String> conquis;
  final String? choisi;
  final void Function(Pays) onPays;
  final double lat, lng;
  @override
  State<Globe> createState() => _GlobeState();
}

class _GlobeState extends State<Globe> with SingleTickerProviderStateMixin {
  late double lat = widget.lat, lng = widget.lng, zoom = 1;
  double _zoom0 = 1;
  bool _touche = false;
  late final _tourne = AnimationController(vsync: this, duration: const Duration(seconds: 90));
  double _avant = 0;

  @override
  void initState() {
    super.initState();
    _tourne.addListener(() {
      final d = (_tourne.value - _avant + 1) % 1;
      _avant = _tourne.value;
      if (!_touche) setState(() => lng = (lng + d * 360 + 180) % 360 - 180);
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (Anim.permises(context) && !_tourne.isAnimating && !_touche) _tourne.repeat();
  }

  @override
  void didUpdateWidget(Globe ancien) {
    super.didUpdateWidget(ancien);
    // un pays vient d'être choisi dans la liste : on tourne la Terre vers lui
    if (widget.choisi != null && widget.choisi != ancien.choisi) {
      final p = Monde.de(widget.choisi!);
      _touche = true;
      lat = p.lat;
      lng = p.lng;
    }
  }

  @override
  void dispose() {
    _tourne.dispose();
    super.dispose();
  }

  void _toucher(Offset o, Size s) {
    final r = s.shortestSide / 2 * .9 * zoom;
    final x = (o.dx - s.width / 2) / r, y = -(o.dy - s.height / 2) / r;
    if (x * x + y * y > 1) return;
    final z = sqrt(1 - x * x - y * y), a = lat * pi / 180;
    final yy = y * cos(a) + z * sin(a), zz = z * cos(a) - y * sin(a);
    final p = paysA(asin(yy.clamp(-1, 1)) * 180 / pi, (atan2(x, zz) * 180 / pi + lng + 540) % 360 - 180, marge: 4 / zoom);
    if (p != null) widget.onPays(p);
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, place) {
        final cote = min(place.maxWidth, place.maxHeight);
        return Semantics(
          label: 'La Terre, ${widget.conquis.length} pays conquis',
          child: GestureDetector(
            key: const Key('globe'),
            onTapUp: (d) => _toucher(d.localPosition, Size.square(cote)),
            onScaleStart: (_) {
              _touche = true;
              _zoom0 = zoom;
            },
            onScaleUpdate: (d) => setState(() {
              zoom = (_zoom0 * d.scale).clamp(1, 5);
              final k = 115 / (cote * zoom);
              lng = (lng - d.focalPointDelta.dx * k + 540) % 360 - 180;
              lat = (lat + d.focalPointDelta.dy * k).clamp(-80, 80);
            }),
            child: RepaintBoundary(child: ClipRect(child: CustomPaint(size: Size.square(cote), painter: _Terre(lat, lng, zoom, widget.conquis, widget.choisi)))),
          ),
        );
      });
}

/// La même Terre, sans toucher : celui qui l'affiche choisit la face à montrer (la fête du sans-faute).
class Terre extends StatelessWidget {
  const Terre({super.key, required this.lat, required this.lng, this.conquis = const {}});
  final double lat, lng;
  final Set<String> conquis;
  @override
  Widget build(BuildContext context) => RepaintBoundary(child: CustomPaint(size: Size.infinite, painter: _Terre(lat, lng, 1, conquis, null)));
}

class _Terre extends CustomPainter {
  const _Terre(this.lat, this.lng, this.zoom, this.conquis, this.choisi);
  final double lat, lng, zoom;
  final Set<String> conquis;
  final String? choisi;

  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero), r = s.shortestSide / 2 * .9 * zoom;
    final boule = Rect.fromCircle(center: c, radius: r);
    canvas
      ..drawCircle(c, r * 1.03, Paint()
        ..color = const Color(0xB38FD3FF)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, s.width * .02))
      ..drawCircle(c, r, Paint()..shader = const RadialGradient(center: Alignment(-.35, -.4), radius: 1.05, colors: [Color(0xFF6CC6F5), Color(0xFF2B8AD0), Color(0xFF124A86)], stops: [0, .5, 1]).createShader(boule));
    final a = lat * pi / 180, b = lng * pi / 180, ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    (double, double, double) tourner(double x, double y, double z) {
      final x1 = x * cb - z * sb, z1 = x * sb + z * cb;
      return (x1, y * ca - z1 * sa, y * sa + z1 * ca);
    }

    // méridiens et parallèles
    final grille = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = .8
      ..color = const Color(0x2EFFFFFF);
    void ligne(double Function(double) la, double Function(double) lo) {
      final p = Path();
      var dehors = true;
      for (var t = 0.0; t <= 1.0001; t += 1 / 60) {
        final y = la(t), x = lo(t);
        final (px, py, pz) = tourner(cos(y) * sin(x), sin(y), cos(y) * cos(x));
        if (pz < 0) {
          dehors = true;
          continue;
        }
        final o = c + Offset(px, -py) * r;
        dehors ? p.moveTo(o.dx, o.dy) : p.lineTo(o.dx, o.dy);
        dehors = false;
      }
      canvas.drawPath(p, grille);
    }

    for (var k = -2; k <= 2; k++) {
      ligne((_) => k * pi / 6, (t) => t * 2 * pi);
    }
    for (var k = 0; k < 12; k++) {
      ligne((t) => (t - .5) * pi, (_) => k * pi / 6);
    }
    final libre = Path(), pris = Path(), vu = Path(), autres = Path();
    for (final f in _lesFormes()) {
      final p = f.points;
      var devant = false;
      for (var i = 0; i < p.length && !devant; i += 3 * max(1, p.length ~/ 90)) {
        devant = tourner(p[i], p[i + 1], p[i + 2]).$3 > 0;
      }
      if (!devant) continue;
      final t = f.code == choisi ? vu : (f.code.isEmpty ? autres : (conquis.contains(f.code) ? pris : libre));
      for (var i = 0; i < p.length; i += 3) {
        var (x, y, z) = tourner(p[i], p[i + 1], p[i + 2]);
        if (z < 0) {
          // derrière l'horizon : ramené sur le bord
          final n = sqrt(x * x + y * y);
          if (n > 0) (x, y) = (x / n, y / n);
        }
        final dx = c.dx + x * r, dy = c.dy - y * r;
        i == 0 ? t.moveTo(dx, dy) : t.lineTo(dx, dy);
      }
      t.close();
    }
    final trait = Paint()
      ..style = PaintingStyle.stroke
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = .9
      ..color = const Color(0xB3FFFFFF);
    // une petite épaisseur sous les terres
    for (final t in [libre, autres, pris, vu]) {
      canvas.drawPath(t.shift(Offset(r * .006, r * .01)), Paint()..color = const Color(0x55082B4F));
    }
    canvas
      ..drawPath(autres, Paint()..color = const Color(0xFFDCE6E2))
      ..drawPath(libre, Paint()..color = const Color(0xFF9CC9A8))
      ..drawPath(pris, Paint()..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFFFE27A), Color(0xFFF2B33D), Color(0xFFDD8A12)]).createShader(boule))
      ..drawPath(vu, Paint()..color = Couleurs.orange);
    for (final t in [libre, autres, pris, vu]) {
      canvas.drawPath(t, trait);
    }
    // les pays conquis et les tout petits pays ont leur repère
    for (final p in Monde.pays) {
      final pris = conquis.contains(p.code);
      if (!pris && p.aire > 3000 && p.code != choisi) continue;
      final y = p.lat * pi / 180, x = p.lng * pi / 180;
      final (px, py, pz) = tourner(cos(y) * sin(x), sin(y), cos(y) * cos(x));
      if (pz < .05) continue;
      final o = c + Offset(px, -py) * r, t = s.width * (pris ? .012 : .006) * sqrt(zoom);
      canvas
        ..drawCircle(o, t, Paint()..color = Colors.white)
        ..drawCircle(o, t * .66, Paint()..color = p.code == choisi ? Couleurs.orange : (pris ? Couleurs.rouge : const Color(0xFF5B9A6D)));
    }
    // la lumière du soleil et l'ombre de la nuit
    canvas
      ..drawCircle(c, r, Paint()..shader = const RadialGradient(center: Alignment(-.4, -.45), radius: 1.25, colors: [Color(0x47FFFFFF), Color(0x00FFFFFF), Color(0x00001B3D), Color(0x8A001B3D)], stops: [0, .32, .55, 1]).createShader(boule))
      ..drawCircle(c, r, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = const Color(0x80CFEFFF));
  }

  @override
  bool shouldRepaint(_Terre a) => a.lat != lat || a.lng != lng || a.zoom != zoom || a.choisi != choisi || a.conquis.length != conquis.length;
}

/// La carte du monde à plat, pour l'affiche à imprimer.
class PlanispherePeintre extends CustomPainter {
  const PlanispherePeintre(this.conquis, {this.couleur});
  final Set<String> conquis;

  /// La couleur de chaque pays (le puzzle du monde), au lieu de blanc ou or.
  final Color? Function(String code)? couleur;
  @override
  void paint(Canvas canvas, Size s) {
    // de 84° nord à 58° sud
    Offset o(double x, double y) => Offset((x + 180) / 360 * s.width, (84 - y) / 142 * s.height);
    canvas
      ..clipRRect(RRect.fromRectAndRadius(Offset.zero & s, const Radius.circular(14)))
      ..drawRect(Offset.zero & s, Paint()..shader = const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFFBFE6FA), Color(0xFF7CC4EE)]).createShader(Offset.zero & s));
    final grille = Paint()
      ..color = const Color(0x59FFFFFF)
      ..strokeWidth = 1;
    for (var x = -150.0; x < 180; x += 30) {
      canvas.drawLine(o(x, 84), o(x, -58), grille);
    }
    for (var y = -30.0; y < 84; y += 30) {
      canvas.drawLine(o(-180, y), o(180, y), grille..strokeWidth = y == 0 ? 2.2 : 1);
    }
    final bord = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = .8
      ..strokeJoin = StrokeJoin.round
      ..color = const Color(0xFF4B6B5B);
    for (final e in Monde.contours.entries) {
      final p = Path();
      for (final q in e.value) {
        // un pays à cheval sur les deux bords est dessiné des deux côtés
        final passe = q.indexed.any((v) => v.$1.isEven && v.$2.abs() > 1800);
        for (final tour in passe ? const [-360, 0, 360] : const [0]) {
          for (var i = 0; i < q.length; i += 2) {
            final c = o(q[i] / 10 + tour, q[i + 1] / 10);
            i == 0 ? p.moveTo(c.dx, c.dy) : p.lineTo(c.dx, c.dy);
          }
          p.close();
        }
      }
      canvas
        ..drawPath(p, Paint()..color = couleur?.call(e.key) ?? (e.key.isEmpty ? const Color(0xFFE6ECE9) : (conquis.contains(e.key) ? const Color(0xFFF5BE4A) : Colors.white)))
        ..drawPath(p, bord);
    }
    for (final p in Monde.pays) {
      final pris = conquis.contains(p.code);
      if (pris || p.aire < 3000) canvas.drawCircle(o(p.lng, p.lat), pris ? 3.4 : 2.4, Paint()..color = pris ? Couleurs.rouge : const Color(0xFF4B6B5B));
    }
  }

  @override
  bool shouldRepaint(PlanispherePeintre a) => a.conquis.length != conquis.length;
}
