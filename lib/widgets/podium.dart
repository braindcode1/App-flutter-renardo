import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/personnages.dart';
import 'renardeau3d.dart';

/// Le personnage en 3D sur son podium, sous un projecteur de sa couleur. [bas] : ce qui se pose devant le podium.
class Podium extends StatelessWidget {
  const Podium({super.key, required this.perso, required this.couleur, this.animation = Animations3D.coucou, this.bas, this.gauche, this.droite});
  final Personnage perso;
  final Color couleur;
  final String animation;
  final Widget? bas, gauche, droite;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, c) {
          // les pieds sont posés au milieu du podium ; il monte quand une étiquette passe devant
          final sol = c.maxHeight - (bas == null ? 44 : 100), pieds = min(c.maxWidth * .56, c.maxHeight * .72) * .04;
          return Stack(alignment: Alignment.center, children: [
          Positioned.fill(child: RepaintBoundary(child: CustomPaint(painter: _Projecteur(couleur, sol)))),
          Positioned(
            left: 56,
            right: 56,
            top: 0,
            bottom: c.maxHeight - sol - pieds,
            child: Renardeau3D(key: ValueKey('podium-${perso.id}'), animation: animation, hauteur: sol + pieds, perso: perso.id),
          ),
          if (gauche != null) Positioned(left: 8, child: gauche!),
          if (droite != null) Positioned(right: 8, child: droite!),
          if (bas != null) Positioned(left: 16, right: 16, bottom: 8, child: bas!),
          ]);
        },
      );
}

/// Le fond de scène : un halo, des rayons doux et le podium rond.
class _Projecteur extends CustomPainter {
  const _Projecteur(this.couleur, this.sol);
  final Color couleur;
  final double sol;

  @override
  void paint(Canvas canvas, Size s) {
    final centre = Offset(s.width / 2, s.height * .48), r = s.longestSide;
    canvas.save();
    canvas.clipRect(Offset.zero & s);
    final rayon = Paint()..shader = RadialGradient(colors: [Colors.white.withValues(alpha: .34), Colors.white.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: centre, radius: r * .62));
    for (var i = 0; i < 14; i++) {
      canvas.drawPath(Path()..moveTo(centre.dx, centre.dy)..arcTo(Rect.fromCircle(center: centre, radius: r), i * pi / 7, pi / 14, false)..close(), rayon);
    }
    canvas.drawCircle(centre, s.height * .46, Paint()..shader = RadialGradient(colors: [Colors.white.withValues(alpha: .75), Colors.white.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: centre, radius: s.height * .46)));
    canvas.restore();
    // le podium : le côté, le dessus, puis un anneau clair
    final l = min(s.width * .56, s.height * .72), h = l * .2;
    final dessus = Rect.fromCenter(center: Offset(centre.dx, sol), width: l, height: h);
    canvas.drawPath(
      Path()
        ..addArc(dessus.shift(const Offset(0, 14)), 0, pi)
        ..lineTo(dessus.left, dessus.center.dy)
        ..arcTo(dessus, pi, -pi, false)
        ..close(),
      Paint()..color = Color.lerp(couleur, Couleurs.encre, .28)!,
    );
    canvas.drawOval(dessus, Paint()..color = Color.lerp(couleur, Colors.white, .35)!);
    canvas.drawOval(dessus.deflate(7), Paint()..style = PaintingStyle.stroke..strokeWidth = 3..color = Colors.white.withValues(alpha: .7));
  }

  @override
  bool shouldRepaint(_Projecteur ancien) => ancien.couleur != couleur || ancien.sol != sol;
}

/// Un bouton rond blanc de 52 points, avec son nom pour les lecteurs d'écran.
class BoutonRond extends StatelessWidget {
  const BoutonRond({super.key, required this.icone, required this.nom, required this.onTap});
  final IconData icone;
  final String nom;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => IconButton.filled(
        tooltip: nom,
        onPressed: onTap,
        icon: Icon(icone, size: 28),
        style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, fixedSize: const Size(52, 52), elevation: 2, shadowColor: Colors.black38),
      );
}

/// L'écran d'habillage : la scène en haut et le panneau blanc en dessous ; côte à côte sur un écran large.
class PageScene extends StatelessWidget {
  const PageScene({super.key, required this.titre, required this.couleur, required this.scene, required this.panneau, this.action, this.partScene = 47});
  final String titre;
  final Color couleur;
  final Widget scene, panneau;
  final Widget? action;

  /// La part de la hauteur donnée à la scène, sur 100.
  final int partScene;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Color.lerp(couleur, Colors.white, .5),
        body: AnimatedContainer(
          duration: const Duration(milliseconds: 350),
          decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(couleur, Colors.white, .28)!, Color.lerp(couleur, Colors.white, .66)!])),
          child: SafeArea(
            bottom: false,
            child: Column(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(10, 8, 10, 0),
                child: Row(children: [
                  BoutonRond(icone: Icons.arrow_back_rounded, nom: 'Retour', onTap: () => Navigator.of(context).maybePop()),
                  Expanded(child: FittedBox(fit: BoxFit.scaleDown, child: Padding(padding: const EdgeInsets.symmetric(horizontal: 8), child: Text(titre, style: Theme.of(context).textTheme.headlineSmall)))),
                  action ?? const SizedBox(width: 52),
                ]),
              ),
              Expanded(
                child: LayoutBuilder(builder: (context, c) {
                  final large = c.maxWidth > c.maxHeight;
                  return Flex(direction: large ? Axis.horizontal : Axis.vertical, children: [
                    Expanded(flex: large ? 50 : partScene, child: scene),
                    Expanded(
                      flex: large ? 50 : 100 - partScene,
                      child: Container(
                        clipBehavior: Clip.antiAlias,
                        decoration: BoxDecoration(
                          color: Couleurs.creme,
                          borderRadius: large ? const BorderRadius.only(topLeft: Radius.circular(32)) : const BorderRadius.vertical(top: Radius.circular(32)),
                          boxShadow: const [BoxShadow(color: Color(0x33000000), blurRadius: 18, offset: Offset(0, -2))],
                        ),
                        child: SafeArea(top: false, child: Material(color: Colors.transparent, child: panneau)),
                      ),
                    ),
                  ]);
                }),
              ),
            ]),
          ),
        ),
      );
}

/// Le gros bouton du bas.
class BoutonFinal extends StatelessWidget {
  const BoutonFinal({super.key, required this.texte, required this.onTap});
  final String texte;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
        child: SizedBox(
          width: double.infinity,
          height: 58,
          child: FilledButton(
            onPressed: onTap,
            style: FilledButton.styleFrom(backgroundColor: Couleurs.orange, foregroundColor: Colors.white, shape: const StadiumBorder(), textStyle: const TextStyle(fontFamily: 'Baloo2', fontSize: 22, fontWeight: FontWeight.w800)),
            child: FittedBox(child: Text(texte)),
          ),
        ),
      );
}

/// Des onglets en gros boutons (`cle`, texte), à placer sous un DefaultTabController.
class Onglets extends StatelessWidget {
  const Onglets(this.noms, {super.key, this.defile = false});
  final List<(String, String)> noms;

  /// Beaucoup d'onglets : chacun garde sa largeur et la barre défile.
  final bool defile;

  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.fromLTRB(16, 14, 16, 8),
        padding: const EdgeInsets.all(4),
        decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(28)),
        clipBehavior: Clip.antiAlias,
        child: TabBar(
          isScrollable: defile,
          tabAlignment: defile ? TabAlignment.start : null,
          dividerHeight: 0,
          indicatorSize: TabBarIndicatorSize.tab,
          indicator: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), boxShadow: const [BoxShadow(color: Color(0x1F000000), blurRadius: 6, offset: Offset(0, 2))]),
          splashBorderRadius: BorderRadius.circular(24),
          labelPadding: EdgeInsets.symmetric(horizontal: defile ? 15 : 6),
          labelColor: Couleurs.encre,
          unselectedLabelColor: Couleurs.encre,
          labelStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17),
          unselectedLabelStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w600, fontSize: 17),
          tabs: [for (final (cle, nom) in noms) Tab(key: Key('onglet-$cle'), child: FittedBox(child: Text(nom)))],
        ),
      );
}
