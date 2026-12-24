import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/personnages.dart';

/// Riko en image (assets/renardeau/), dans une pose ; un autre personnage n'a qu'une image, celle de l'équipe.
class Renardeau extends StatelessWidget {
  const Renardeau(this.pose, {super.key, this.hauteur = 120, this.perso});
  final String pose;
  final double hauteur;

  /// null : le guide choisi par l'enfant.
  final String? perso;
  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
        valueListenable: Equipe.guide,
        builder: (context, guide, _) {
          final p = Equipe.de(perso ?? guide);
          return Image.asset(p.id == 'riko' || pose == 'famille' ? 'assets/renardeau/renardeau-$pose.webp' : p.image, height: hauteur, fit: BoxFit.contain, semanticLabel: p.nom);
        },
      );
}

class Carte extends StatelessWidget {
  const Carte({super.key, required this.child, this.couleur = Colors.white, this.bord, this.padding = const EdgeInsets.all(16), this.onTap});
  final Widget child;
  final Color couleur;
  final Color? bord;
  final EdgeInsets padding;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final forme = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(22),
      side: bord == null ? BorderSide.none : BorderSide(color: bord!, width: 2.5),
    );
    return Material(
      color: couleur,
      shape: forme,
      elevation: 0,
      child: InkWell(customBorder: forme, onTap: onTap, child: Padding(padding: padding, child: child)),
    );
  }
}

class Etoiles extends StatelessWidget {
  const Etoiles(this.nb, {super.key, this.taille = 22});
  final int nb;
  final double taille;
  @override
  Widget build(BuildContext context) => Semantics(
        label: '$nb étoiles sur 3',
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          for (var i = 0; i < 3; i++)
            Icon(i < nb ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: taille),
        ]),
      );
}

class Pastille extends StatelessWidget {
  const Pastille(this.texte, {super.key, required this.couleur, this.plein = false});
  final String texte;
  final Color couleur;
  final bool plein;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
        decoration: BoxDecoration(
          color: plein ? couleur : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: couleur, width: 2),
        ),
        child: Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 13.5, color: plein ? Colors.white : couleur)),
      );
}

/// Texte avec les passages <b>…</b> du livre mis en gras.
class TexteRiche extends StatelessWidget {
  const TexteRiche(this.source, {super.key, this.style});
  final String source;
  final TextStyle? style;
  @override
  Widget build(BuildContext context) {
    final base = style ?? Theme.of(context).textTheme.bodyLarge!;
    final spans = <TextSpan>[];
    final re = RegExp(r'<b>(.*?)</b>');
    var i = 0;
    for (final m in re.allMatches(source)) {
      if (m.start > i) spans.add(TextSpan(text: source.substring(i, m.start)));
      spans.add(TextSpan(text: m.group(1), style: const TextStyle(fontWeight: FontWeight.w800)));
      i = m.end;
    }
    if (i < source.length) spans.add(TextSpan(text: source.substring(i)));
    return Text.rich(TextSpan(style: base, children: spans));
  }
}
