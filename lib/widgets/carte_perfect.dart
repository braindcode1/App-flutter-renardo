import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../data/paquets.dart';
import '../data/perfection.dart';
import 'carte_collection.dart';

/// Une carte cachée « Perfect » : le dessin en entier, un bord de flamme, le nom de la flamme.
class CartePerfect extends StatelessWidget {
  const CartePerfect(this.carte, {super.key, this.t = 0, this.pouvoir});
  final CarteSecrete carte;

  /// Le super-pouvoir gagné en lisant (lib/data/cartes_lecteur.dart).
  final String? pouvoir;

  /// L'heure des reflets, de 0 à 1.
  final double t;

  @override
  Widget build(BuildContext context) {
    final f = carte.flamme;
    return Semantics(
      label: 'Carte cachée Perfect : ${f.titre(carte.eleve)}, ${carte.eleve.nom}, ${f.niveau.libelle}',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: DecoratedBox(
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), gradient: SweepGradient(transform: GradientRotation(t * 2 * pi), colors: [f.couleur, f.claire, Colors.white, f.claire, f.couleur, f.sombre, f.couleur])),
            child: Padding(
              padding: const EdgeInsets.all(9),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(15),
                child: Stack(fit: StackFit.expand, children: [
                  ColoredBox(color: f.sombre),
                  DessinPerfect(carte),
                  Positioned(
                    left: 0,
                    right: 0,
                    bottom: 0,
                    child: Container(
                      padding: const EdgeInsets.fromLTRB(12, 40, 12, 10),
                      decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [f.sombre.withValues(alpha: 0), f.sombre.withValues(alpha: .95)], stops: const [0, .55])),
                      child: Column(children: [
                        FittedBox(child: Text(f.titre(carte.eleve), style: titreCarte.copyWith(fontSize: 35, color: f.claire))),
                        Text('${carte.eleve.nom} · De l\'or partout en ${f.niveau.libelle}', style: titreCarte.copyWith(fontSize: 16, color: Colors.white)),
                        if (pouvoir case final x?) FittedBox(child: Row(children: [const Icon(Icons.auto_stories_rounded, size: 18, color: Color(0xFFFFD23F)), const SizedBox(width: 5), Text(x, style: titreCarte.copyWith(fontSize: 16, color: const Color(0xFFFFD23F)))])),
                      ]),
                    ),
                  ),
                  Positioned(
                    left: 0,
                    right: 0,
                    top: 9,
                    child: Center(
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 3),
                        decoration: BoxDecoration(color: f.sombre, borderRadius: BorderRadius.circular(18), border: Border.all(color: f.claire, width: 2)),
                        child: Text('PERFECT', style: titreCarte.copyWith(fontSize: 20, letterSpacing: 3, color: f.claire)),
                      ),
                    ),
                  ),
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Le dessin de la carte : en petit tout de suite, puis en grand dès qu'il est arrivé (il reste ensuite dans le téléphone).
class DessinPerfect extends StatefulWidget {
  const DessinPerfect(this.carte, {super.key});
  final CarteSecrete carte;

  /// Les six dessins d'un élève, en grand. Sans connexion, on garde les petits.
  static Future<void> preparer(String eleve) async {
    try {
      await Paquets.ouvrir(FlammePerfect.paquet(eleve));
    } on Object {
      return;
    }
  }

  @override
  State<DessinPerfect> createState() => _DessinPerfectState();
}

class _DessinPerfectState extends State<DessinPerfect> {
  @override
  void initState() {
    super.initState();
    if (Paquets.prets(FlammePerfect.paquet(widget.carte.eleve.id)) == null) {
      unawaited(DessinPerfect.preparer(widget.carte.eleve.id).then((_) => mounted ? setState(() {}) : null));
    }
  }

  @override
  Widget build(BuildContext context) {
    final (flamme: f, eleve: e) = widget.carte;
    final petit = Image.asset(f.image(e.id), fit: BoxFit.cover, filterQuality: FilterQuality.medium, errorBuilder: (_, _, _) => Image.asset(e.image, fit: BoxFit.contain));
    final grand = Paquets.prets(FlammePerfect.paquet(e.id));
    if (grand == null) return petit;
    return Stack(fit: StackFit.expand, children: [petit, Image.memory(grand[f.index], fit: BoxFit.cover, gaplessPlayback: true, errorBuilder: (_, _, _) => const SizedBox())]);
  }
}

/// Une carte cachée pas encore trouvée : juste une flamme et un point d'interrogation.
class CartePerfectCachee extends StatelessWidget {
  const CartePerfectCachee({super.key});
  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Carte secrète, pas encore trouvée',
        child: ExcludeSemantics(
          child: ALEchelle(
            child: Container(
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), color: const Color(0xFF141A3A), border: Border.all(color: Colors.white38, width: 6)),
              child: Stack(alignment: Alignment.center, children: [const Icon(Icons.local_fire_department_rounded, size: 210, color: Colors.white12), Text('?', style: titreCarte.copyWith(fontSize: 130, color: Colors.white70))]),
            ),
          ),
        ),
      );
}

/// L'énergie qui monte autour de l'élève : des flammes qui s'élèvent en spirale, puis une onde quand la carte se réveille.
/// [force] de 0 à 1.
class FlammesPainter extends CustomPainter {
  FlammesPainter(this.f, this.t, this.force, this.centre);
  final FlammePerfect f;
  final double t, force;
  final Offset centre;

  @override
  void paint(Canvas canvas, Size s) {
    if (force <= 0) return;
    final r = Random(9), rayon = s.shortestSide * .42;
    canvas.drawCircle(centre, rayon * 1.5 * force, Paint()..shader = RadialGradient(colors: [f.claire.withValues(alpha: .75 * force), f.couleur.withValues(alpha: .4 * force), f.couleur.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: centre, radius: rayon * 1.5 * force)));
    for (var i = 0; i < 64; i++) {
      final u = (r.nextDouble() + t * (.5 + r.nextDouble() * .7)) % 1.0, a = r.nextDouble() * 2 * pi + u * 2.4, l = rayon * (.35 + .75 * (1 - u)) * (.7 + .3 * force);
      final p = centre + Offset(cos(a) * l, rayon * .95 - u * rayon * 2.5 + sin(a) * l * .22), h = (12 + r.nextDouble() * 34) * force * sin(u * pi);
      final flamme = Path()
        ..moveTo(p.dx, p.dy - h)
        ..quadraticBezierTo(p.dx + h * .42, p.dy, p.dx, p.dy + h * .45)
        ..quadraticBezierTo(p.dx - h * .42, p.dy, p.dx, p.dy - h);
      canvas.drawPath(flamme, Paint()..color = (i % 3 == 0 ? f.claire : f.couleur).withValues(alpha: .8 * sin(u * pi)));
    }
    for (var i = 0; i < 3; i++) {
      final u = (t * .9 + i / 3) % 1.0;
      canvas.drawOval(Rect.fromCenter(center: centre + Offset(0, rayon * .9), width: rayon * 2.6 * u, height: rayon * .7 * u), Paint()..style = PaintingStyle.stroke..strokeWidth = 5 * (1 - u)..color = f.claire.withValues(alpha: (1 - u) * force));
    }
  }

  @override
  bool shouldRepaint(FlammesPainter old) => old.t != t || old.force != force;
}
