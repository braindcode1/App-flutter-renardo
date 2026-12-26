import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/bibliotheque.dart';
import '../data/progres.dart';

const dorure = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFFFE9A0), Color(0xFFE9A91B), Color(0xFFFFF0B8), Color(0xFFD48C0B)]);

/// La couverture d'un livre, en petit objet : sa reliure, son ombre. Un livre lu a un bord doré et son étiquette « Lu ! ».
class CouvertureLivre extends StatelessWidget {
  const CouvertureLivre(this.livre, {super.key, required this.largeur, this.progres, this.lu, this.marques = true});
  final LivreRiko livre;
  final double largeur;

  /// Pour montrer s'il est lu, aimé ou gardé. null : la couverture seule.
  final Progres? progres;
  final bool? lu;
  final bool marques;

  @override
  Widget build(BuildContext context) {
    final p = progres, dejaLu = lu ?? p?.livresLus.contains(livre.id) ?? false, aime = p?.livresAimes.contains(livre.id) ?? false, garde = p?.livresPlusTard.contains(livre.id) ?? false;
    final bord = dejaLu ? largeur * .055 : 0.0, arrondi = BorderRadius.horizontal(left: Radius.circular(largeur * .025), right: Radius.circular(largeur * .07));
    return SizedBox(
      width: largeur,
      height: largeur * 4 / 3,
      child: Stack(clipBehavior: Clip.none, children: [
        Positioned.fill(
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: dejaLu ? dorure : null,
              borderRadius: arrondi,
              boxShadow: [
                const BoxShadow(color: Color(0x55000000), blurRadius: 6, offset: Offset(2, 4)),
                if (dejaLu) const BoxShadow(color: Color(0x88F2B33D), blurRadius: 12),
              ],
            ),
            child: Padding(
              padding: EdgeInsets.all(bord),
              child: ClipRRect(
                borderRadius: arrondi,
                child: Stack(fit: StackFit.expand, children: [
                  Image.asset(livre.couverture, fit: BoxFit.cover, gaplessPlayback: true, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: Couleurs.orangeClair, child: Center(child: Padding(padding: const EdgeInsets.all(6), child: Text(livre.titre, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)))))),
                  // le pli de la reliure
                  const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(stops: [0, .035, .06, .09], colors: [Color(0x40000000), Color(0x30FFFFFF), Color(0x38000000), Color(0x00000000)]))),
                ]),
              ),
            ),
          ),
        ),
        if (marques && dejaLu) Positioned(left: -largeur * .06, bottom: -largeur * .03, child: EtiquetteLu(taille: (largeur * .46).clamp(40, 110))),
        if (marques && (aime || garde))
          Positioned(
            right: -largeur * .04,
            bottom: -largeur * .02,
            child: Container(
              width: (largeur * .32).clamp(28, 46),
              height: (largeur * .32).clamp(28, 46),
              decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle, boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 5, offset: Offset(0, 2))]),
              child: Icon(aime ? Icons.favorite_rounded : Icons.bookmark_rounded, size: (largeur * .2).clamp(18, 28), color: aime ? const Color(0xFFE0245E) : Couleurs.bleu),
            ),
          ),
      ]),
    );
  }
}

/// « Lu ! », comme un sceau.
class EtiquetteLu extends StatelessWidget {
  const EtiquetteLu({super.key, this.taille = 56});
  final double taille;
  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: taille,
        child: CustomPaint(
          painter: const _Sceau(),
          child: Center(child: Text('Lu\u00a0!', textScaler: TextScaler.noScaling, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille * .34, height: 1, color: Colors.white))),
        ),
      );
}

class _Sceau extends CustomPainter {
  const _Sceau();
  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero), r = s.width / 2, trace = Path();
    for (var i = 0; i < 28; i++) {
      final a = i * pi / 14, d = i.isEven ? r : r * .84, p = c + Offset(cos(a), sin(a)) * d;
      i == 0 ? trace.moveTo(p.dx, p.dy) : trace.lineTo(p.dx, p.dy);
    }
    trace.close();
    canvas
      ..drawPath(trace.shift(Offset(0, s.width * .04)), Paint()..color = const Color(0x55000000))
      ..drawPath(trace, Paint()..color = Couleurs.sapin);
  }

  @override
  bool shouldRepaint(_Sceau o) => false;
}

/// Une couverture qu'on touche, avec son nom pour les lecteurs d'écran, et son titre dessous si [titre].
class LivreATouche extends StatelessWidget {
  const LivreATouche(this.livre, {super.key, required this.largeur, required this.progres, required this.onTap, this.titre = false});
  final LivreRiko livre;
  final double largeur;
  final Progres progres;
  final VoidCallback onTap;
  final bool titre;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: '${livre.titre}, ${livre.ages}${progres.livresLus.contains(livre.id) ? ', déjà lu' : ''}',
        excludeSemantics: true,
        child: GestureDetector(
          key: Key('livre-${livre.id}'),
          behavior: HitTestBehavior.opaque,
          onTap: onTap,
          child: SizedBox(
            width: largeur,
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              CouvertureLivre(livre, largeur: largeur, progres: progres),
              if (titre) ...[
                const SizedBox(height: 8),
                Text(livre.titre, maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5, height: 1.2)),
              ],
            ]),
          ),
        ),
      );
}

/// Une étagère en bois : les livres posés dessus défilent sous le doigt.
class Etagere extends StatelessWidget {
  const Etagere({super.key, required this.titre, required this.livres, required this.progres, required this.ouvrir, this.combien, this.tout});
  final String titre;
  final List<LivreRiko> livres;
  final Progres progres;
  final void Function(LivreRiko) ouvrir;

  /// Le nombre écrit à droite, et ce qu'il ouvre.
  final int? combien;
  final VoidCallback? tout;
  static const largeur = 104.0;

  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 8, 6),
          child: Row(children: [
            Expanded(child: Text(titre, style: Theme.of(context).textTheme.titleLarge)),
            if (tout != null)
              TextButton(
                onPressed: tout,
                child: Text('${combien ?? livres.length} livre${(combien ?? livres.length) > 1 ? 's' : ''} ›', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, color: Color(0xFFC9560C))),
              ),
          ]),
        ),
        SizedBox(
          height: largeur * 4 / 3 + 20,
          child: Stack(children: [
            const Positioned(left: 0, right: 0, bottom: 0, height: 14, child: _Planche()),
            ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 14),
              itemCount: livres.length,
              separatorBuilder: (_, _) => const SizedBox(width: 15),
              itemBuilder: (_, i) => Align(alignment: Alignment.bottomCenter, child: LivreATouche(livres[i], largeur: largeur, progres: progres, onTap: () => ouvrir(livres[i]))),
            ),
          ]),
        ),
      ]);
}

class _Planche extends StatelessWidget {
  const _Planche();
  @override
  Widget build(BuildContext context) => const DecoratedBox(
        decoration: BoxDecoration(
          gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [0, .16, .75, 1], colors: [Color(0xFFD9A066), Color(0xFFB87A43), Color(0xFFA0642F), Color(0xFF7C4A20)]),
          boxShadow: [BoxShadow(color: Color(0x33000000), blurRadius: 8, offset: Offset(0, 5))],
        ),
      );
}
