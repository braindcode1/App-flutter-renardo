import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/eleves.dart';
import '../data/kits.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import 'carte_collection.dart';
import 'communs.dart';
import 'feuilles_kits.dart' show tailleFeuille;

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
    final c = kit.couleur;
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
    final c = kit.couleur;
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
              // tout tient sur la carte : un texte long est un peu réduit, jamais coupé
              child: LayoutBuilder(
                builder: (_, place) => FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.topLeft,
                  child: SizedBox(
                    width: place.maxWidth,
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Il te faut', style: titreCarte.copyWith(fontSize: 17, color: c)),
                      for (final m in ['la feuille à imprimer', ...kit.materiel]) Text('• $m', style: texteCarte.copyWith(fontSize: 13, height: 1.25)),
                      const SizedBox(height: 8),
                      Text('Je fabrique', style: titreCarte.copyWith(fontSize: 17, color: c)),
                      for (final (i, e) in kit.etapes.indexed) Text('${i + 1}. $e', style: texteCarte.copyWith(fontSize: 13, height: 1.25)),
                      const SizedBox(height: 8),
                      Text('Je joue', style: titreCarte.copyWith(fontSize: 17, color: c)),
                      Text(kit.regle, style: texteCarte.copyWith(fontSize: 13, height: 1.22)),
                    ]),
                  ),
                ),
              ),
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

/// Le tampon d'un jeu en papier : à gagner, gagné, puis fabriqué.
class TamponKit extends StatelessWidget {
  const TamponKit(this.kit, this.progres, {super.key, this.taille = 66});
  final Kit kit;
  final Progres progres;
  final double taille;
  @override
  Widget build(BuildContext context) {
    final fait = progres.kitFabrique(kit);
    return Tampon(fait ? Metal.or : (progres.kitGagne(kit) ? Metal.argent : null), taille: taille, mot: fait ? 'FABRIQUÉ' : 'GAGNÉ');
  }
}

/// Le fond joyeux des pages de jeux en papier : un arc-en-ciel très doux, des étoiles, des avions et des fleurs mêlés.
class FondAtelier extends StatelessWidget {
  const FondAtelier({super.key, required this.child});
  final Widget child;
  static const _icones = [Icons.star_rounded, Icons.local_florist_rounded, Icons.rocket_launch_rounded, Icons.favorite_rounded, Icons.send_rounded, Icons.auto_awesome_rounded, Icons.castle_rounded, Icons.brush_rounded];
  static const _teintes = [Color(0xFFFFC93C), Color(0xFFFF8FC7), Color(0xFF63B8FF), Color(0xFFFF7E79), Color(0xFF7ED9A0), Color(0xFFB79CFF)];
  @override
  Widget build(BuildContext context) => DecoratedBox(
        decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFFFF1DC), Color(0xFFFFE6F1), Color(0xFFE9EDFF), Color(0xFFE2F7F1)])),
        child: Stack(children: [
          Positioned.fill(
            child: LayoutBuilder(
              builder: (context, c) => Stack(children: [
                for (var i = 0; i < 26; i++)
                  Positioned(
                    left: ((i * .618 + .07) % 1) * c.maxWidth - 14,
                    top: ((i * .3819 + .03) % 1) * c.maxHeight,
                    child: Transform.rotate(angle: (i % 5 - 2) * .28, child: Icon(_icones[i % _icones.length], size: 24.0 + i % 3 * 9, color: _teintes[i % _teintes.length].withValues(alpha: .3))),
                  ),
              ]),
            ),
          ),
          Positioned.fill(child: child),
        ]),
      );
}

/// Une page de l'album imprimé des jeux en papier.
class PageAlbumKits extends StatelessWidget {
  const PageAlbumKits({super.key, required this.progres, required this.page});
  final Progres progres;
  final int page;
  static const parPage = 6;

  /// Les jeux gagnés d'abord, puis assez de jeux à gagner pour finir la page (deux pages au moins).
  static List<Kit> tous(Progres p) {
    final gagnes = p.kitsGagnes;
    return [...gagnes, for (final k in kits) if (!p.kitGagne(k)) k].take(max(2, (gagnes.length / parPage).ceil()) * parPage).toList();
  }

  static int pages(Progres p) => (tous(p).length / parPage).ceil();
  List<Kit> get liste => tous(progres).skip(page * parPage).take(parPage).toList();

  @override
  Widget build(BuildContext context) {
    // cartes à la taille du papier : 63 × 88 mm, quatre points par millimètre
    const l = 236.0;
    return SizedBox.fromSize(
      size: tailleFeuille,
      child: FondAtelier(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(36, 34, 36, 26),
          child: Column(children: [
            Row(children: [
              const Renardeau('eleve-trophee', hauteur: 150),
              const SizedBox(width: 20),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  FittedBox(fit: BoxFit.scaleDown, child: Text(progres.surnom.isEmpty ? 'L\'album de mes jeux' : 'Les jeux de ${progres.surnom}', style: titreCarte.copyWith(fontSize: 50))),
                  Text('Gagne-les, fabrique-les, joue avec tes amis !', style: texteCarte.copyWith(fontSize: 22)),
                ]),
              ),
              Text('${page + 1} / ${pages(progres)}', style: texteCarte.copyWith(fontSize: 18)),
            ]),
            const SizedBox(height: 14),
            Expanded(
              child: Column(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
                for (var r = 0; r < 2; r++)
                  Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
                    for (final k in liste.skip(r * 3).take(3))
                      Column(children: [
                        SizedBox(
                          width: l,
                          child: Stack(clipBehavior: Clip.none, children: [
                            if (progres.kitGagne(k))
                              RectoKit(k)
                            else
                              ALEchelle(
                                child: Container(
                                  padding: const EdgeInsets.all(24),
                                  decoration: BoxDecoration(color: Colors.white70, borderRadius: BorderRadius.circular(22), border: Border.all(color: k.couleur, width: 4)),
                                  child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                                    Icon(k.fabrique.icone, size: 90, color: k.couleur.withValues(alpha: .55)),
                                    const SizedBox(height: 12),
                                    Text(k.titre, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 25, color: k.couleur)),
                                    const SizedBox(height: 8),
                                    Text('Colle ta carte ici', style: texteCarte.copyWith(fontSize: 17)),
                                  ]),
                                ),
                              ),
                            if (progres.kitGagne(k)) Positioned(right: -10, bottom: -8, child: TamponKit(k, progres, taille: 84)),
                          ]),
                        ),
                        const SizedBox(height: 12),
                        Row(children: [
                          Icon(progres.kitFabrique(k) ? Icons.check_box_rounded : Icons.check_box_outline_blank_rounded, size: 26, color: k.couleur),
                          Text(' Fabriqué le ___ / ___', style: texteCarte.copyWith(fontSize: 15.5)),
                        ]),
                      ]),
                  ]),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// La carte de l'avatar en 3D, dans l'atelier : l'enfant l'habille, puis l'emporte avec un adulte.
class RectoAvatar extends StatelessWidget {
  const RectoAvatar(this.eleve, {super.key});
  final Eleve eleve;
  @override
  Widget build(BuildContext context) {
    const c = Couleurs.violet;
    return Semantics(
      label: 'Jeu à fabriquer : mon avatar en 3D',
      child: _Cadre(
        couleur: c,
        child: Stack(children: [
          Positioned(
            left: 0,
            right: 0,
            top: 0,
            height: 276,
            child: DecoratedBox(
              decoration: const BoxDecoration(gradient: RadialGradient(center: Alignment(0, -.2), radius: .8, colors: [Colors.white, c])),
              child: Padding(padding: const EdgeInsets.only(top: 26), child: Image.asset(eleve.image, fit: BoxFit.contain, alignment: Alignment.topCenter, errorBuilder: (_, _, _) => const Icon(Icons.face_rounded, size: 120, color: Colors.white))),
            ),
          ),
          Positioned(left: 9, top: 9, child: PastilleCarte(couleur: c, bord: Colors.white, child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.view_in_ar_rounded, size: 15, color: Colors.white), Text(' En 3D', style: titreCarte.copyWith(fontSize: 13, color: Colors.white))]))),
          const Positioned(left: 0, right: 0, top: 270, bottom: 0, child: ColoredBox(color: Color(0xFFFFFBF2))),
          const Positioned(left: 8, right: 8, top: 250, height: 42, child: Ruban('Mon avatar en 3D', couleur: c, bord: Metal.or, taille: 22)),
          Positioned(
            left: 12,
            right: 12,
            top: 300,
            bottom: 12,
            child: Column(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
              FittedBox(fit: BoxFit.scaleDown, child: Text('Habille-le, puis emporte-le !', style: titreCarte.copyWith(fontSize: 16))),
              FittedBox(fit: BoxFit.scaleDown, child: Row(children: [const Icon(Icons.family_restroom_rounded, size: 20, color: c), Text(' Avec un adulte', style: texteCarte.copyWith(fontSize: 13, fontWeight: FontWeight.w800))])),
            ]),
          ),
        ]),
      ),
    );
  }
}
