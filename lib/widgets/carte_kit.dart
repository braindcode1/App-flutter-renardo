import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/kits.dart';
import '../jeux/catalogue.dart';
import 'carte_collection.dart';
import 'communs.dart';

/// Le cadre des cartes de jeux : du bois clair, bordé de la couleur du jeu.
class _Cadre extends StatelessWidget {
  const _Cadre({required this.couleur, required this.child, this.fond = const Color(0xFFFFFBF2), this.metal = Metal.or});
  final Color couleur, fond;
  final Metal metal;
  final Widget child;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(9),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), gradient: reflet(metal), border: Border.all(color: metal.sombre, width: 1.5)),
          child: Container(
            clipBehavior: Clip.antiAlias,
            foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: Color.lerp(couleur, Colors.black, .25)!, width: 3)),
            decoration: BoxDecoration(color: fond, borderRadius: BorderRadius.circular(14)),
            child: child,
          ),
        ),
      );
}

/// La carte d'un jeu en papier : l'objet fini, son nom, et ce qu'il faut pour le fabriquer.
class RectoKit extends StatelessWidget {
  const RectoKit(this.kit, {super.key});
  final Kit kit;
  @override
  Widget build(BuildContext context) {
    final c = kit.fabrique.couleur;
    return Semantics(
      label: 'Jeu à fabriquer : ${kit.titre}',
      child: _Cadre(
        couleur: c,
        child: Stack(children: [
          Positioned(left: 0, right: 0, top: 0, height: 276, child: Image.asset(kit.image, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: c, child: Icon(kit.fabrique.icone, size: 120, color: Colors.white)))),
          Positioned(left: 9, top: 9, child: PastilleCarte(couleur: c, bord: Colors.white, child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(kit.fabrique.icone, size: 15, color: Colors.white), Text(' ${kit.fabrique.nom}', style: titreCarte.copyWith(fontSize: 13, color: Colors.white))]))),
          const Positioned(left: 0, right: 0, top: 270, bottom: 0, child: ColoredBox(color: Color(0xFFFFFBF2))),
          Positioned(left: 8, right: 8, top: 250, height: 42, child: Ruban(kit.titre, couleur: c, bord: Metal.or, taille: 22)),
          Positioned(
            left: 12,
            right: 12,
            top: 296,
            bottom: 10,
            child: Column(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
              FittedBox(fit: BoxFit.scaleDown, child: Text(kit.accroche, style: titreCarte.copyWith(fontSize: 16))),
              Row(children: [
                for (final (i, (ic, t)) in [(Icons.cake_rounded, 'Dès ${kit.age} ans'), (Icons.timer_rounded, '${kit.minutes} min'), (Icons.family_restroom_rounded, 'Avec un adulte')].indexed) ...[
                  if (i > 0) const SizedBox(width: 5),
                  Expanded(
                    child: Container(
                      height: 46,
                      padding: const EdgeInsets.symmetric(horizontal: 3),
                      decoration: BoxDecoration(color: c.withValues(alpha: .12), borderRadius: BorderRadius.circular(11)),
                      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(ic, size: 20, color: c), FittedBox(fit: BoxFit.scaleDown, child: Text(t, style: texteCarte.copyWith(fontSize: 11.5, fontWeight: FontWeight.w800)))]),
                    ),
                  ),
                ],
              ]),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Le dos : le matériel et la règle du jeu.
class VersoKit extends StatelessWidget {
  const VersoKit(this.kit, {super.key});
  final Kit kit;
  @override
  Widget build(BuildContext context) {
    final c = kit.fabrique.couleur;
    return _Cadre(
      couleur: c,
      fond: c,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
        child: Column(children: [
          Row(children: [
            const ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau('tete', hauteur: 48))),
            const SizedBox(width: 8),
            Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(kit.titre, style: titreCarte.copyWith(fontSize: 21, color: Colors.white)))),
          ]),
          const SizedBox(height: 8),
          Expanded(
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Il te faut', style: titreCarte.copyWith(fontSize: 17, color: c)),
                for (final m in ['la feuille à imprimer', ...kit.materiel]) Text('• $m', style: texteCarte.copyWith(fontSize: 13, height: 1.25)),
                const SizedBox(height: 8),
                Text('Je joue', style: titreCarte.copyWith(fontSize: 17, color: c)),
                Expanded(child: Align(alignment: Alignment.topLeft, child: Text(kit.regle, maxLines: 9, overflow: TextOverflow.ellipsis, style: texteCarte.copyWith(fontSize: 13, height: 1.22)))),
              ]),
            ),
          ),
        ]),
      ),
    );
  }
}

/// La carte d'un jeu 3D : son affiche, dans le cadre du métal gagné.
class RectoJeu extends StatelessWidget {
  const RectoJeu(this.jeu, {super.key, this.metal = Metal.or});
  final Jeu jeu;
  final Metal metal;
  @override
  Widget build(BuildContext context) => _Cadre(
        couleur: jeu.couleur,
        metal: metal,
        child: Stack(children: [
          Positioned(left: 0, right: 0, top: 0, height: 290, child: Image.asset(jeu.affiche, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: jeu.couleur, child: Icon(jeu.icone, size: 130, color: Colors.white)))),
          const Positioned(left: 0, right: 0, top: 284, bottom: 0, child: ColoredBox(color: Color(0xFFFFFBF2))),
          Positioned(left: 8, right: 8, top: 264, height: 42, child: Ruban(jeu.titre, couleur: jeu.couleur, bord: metal, taille: 22)),
          Positioned(left: 14, right: 14, top: 312, bottom: 12, child: Center(child: Text(jeu.accroche, maxLines: 2, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 19, height: 1.15)))),
        ]),
      );
}

/// Le dos des cartes de jeux.
class VersoJeu extends StatelessWidget {
  const VersoJeu(this.jeu, {super.key});
  final Jeu jeu;
  @override
  Widget build(BuildContext context) => _Cadre(
        couleur: jeu.couleur,
        fond: jeu.couleur,
        child: Stack(alignment: Alignment.center, children: [
          Icon(jeu.icone, size: 230, color: Colors.white12),
          Container(width: 150, height: 150, padding: const EdgeInsets.all(6), decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(Metal.or)), child: const ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau('tete', hauteur: 138)))),
        ]),
      );
}
