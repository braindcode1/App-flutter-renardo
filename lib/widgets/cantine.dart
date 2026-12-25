import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cantine.dart';

const titreCantine = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.12, color: Couleurs.encre);

/// La photo d'une recette ; sans photo, le végéfruité qui la présente.
class PhotoRecette extends StatelessWidget {
  const PhotoRecette(this.r, {super.key, this.largeur = 560});
  final Recette r;
  final int largeur;
  @override
  Widget build(BuildContext context) => Image.asset(
        r.image,
        fit: BoxFit.cover,
        cacheWidth: largeur,
        excludeFromSemantics: true,
        errorBuilder: (_, _, _) => ColoredBox(
          color: r.repas.couleur.withValues(alpha: .18),
          child: r.imageHote == null ? Icon(r.repas.icone, color: r.repas.couleur, size: 56) : Padding(padding: const EdgeInsets.all(10), child: Image.asset(r.imageHote!, excludeFromSemantics: true)),
        ),
      );
}

class PersoAliment extends StatelessWidget {
  const PersoAliment(this.id, {super.key, this.taille = 90});
  final String id;
  final double taille;
  @override
  Widget build(BuildContext context) => Image.asset('assets/cantine/a/$id.webp', width: taille, height: taille, fit: BoxFit.contain, cacheHeight: 360, excludeFromSemantics: true, errorBuilder: (_, _, _) => Icon(Icons.eco_rounded, size: taille * .6, color: Couleurs.vert));
}

class PetitDrapeau extends StatelessWidget {
  const PetitDrapeau(this.r, {super.key, this.hauteur = 18});
  final Recette r;
  final double hauteur;
  @override
  Widget build(BuildContext context) => r.drapeau == null ? const SizedBox.shrink() : ClipRRect(borderRadius: BorderRadius.circular(3), child: Image.asset(r.drapeau!, height: hauteur, excludeFromSemantics: true));
}

/// Une petite étiquette pleine.
class Etiquette extends StatelessWidget {
  const Etiquette(this.texte, {super.key, this.icone, this.couleur = Couleurs.encre, this.fond = Colors.white});
  final String texte;
  final IconData? icone;
  final Color couleur, fond;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
        decoration: BoxDecoration(color: fond, borderRadius: BorderRadius.circular(14)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          if (icone != null) ...[Icon(icone, size: 16, color: couleur), const SizedBox(width: 4)],
          Flexible(child: Text(texte, maxLines: 1, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 13.5, fontWeight: FontWeight.w700, color: couleur))),
        ]),
      );
}

/// Une recette dans une liste ou une grille.
class TuileRecette extends StatelessWidget {
  const TuileRecette(this.r, {super.key, required this.onTap, this.sorte = 0, this.quand});
  final Recette r;
  final VoidCallback onTap;

  /// La carte gagnée : 0 aucune, 1 argent, 2 or.
  final int sorte;

  /// Ce qui s'écrit au-dessus du nom ; sinon, le repas.
  final String? quand;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: '${r.nom}, ${r.repas.nom}, ${r.minutes} minutes',
        child: ExcludeSemantics(
          child: Material(
            color: Colors.white,
            borderRadius: BorderRadius.circular(22),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: onTap,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Expanded(
                  child: Stack(fit: StackFit.expand, children: [
                    PhotoRecette(r, largeur: 420),
                    Positioned(left: 8, top: 8, child: Etiquette('${r.minutes} min', icone: Icons.schedule_rounded)),
                    if (r.drapeau != null) Positioned(right: 8, top: 10, child: PetitDrapeau(r)),
                    if (sorte > 0) Positioned(right: 8, bottom: 8, child: Icon(Icons.workspace_premium_rounded, size: 32, color: sorte == 2 ? Couleurs.or : const Color(0xFFD5DEE8), shadows: const [Shadow(blurRadius: 6)])),
                  ]),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(11, 8, 11, 10),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(quand ?? r.repas.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 13, color: r.repas.couleur)),
                    SizedBox(height: 38, child: Text(r.nom, maxLines: 2, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 16.5))),
                  ]),
                ),
              ]),
            ),
          ),
        ),
      );
}

/// Les valeurs nutritionnelles en barres : chaque barre est comparée à la plus grande de l'application.
class BarreNutriment extends StatelessWidget {
  const BarreNutriment(this.nom, this.valeur, this.unite, this.part, this.couleur, {super.key, this.explique});
  final String nom, unite;
  final double? valeur;
  final double part;
  final Color couleur;
  final String? explique;

  static String nombre(double v) => v >= 10 || v == v.roundToDouble() ? '${v.round()}' : v < .1 ? '< 0,1' : v.toStringAsFixed(1).replaceAll('.', ',');

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 5),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [Expanded(child: Text(nom, style: titreCantine.copyWith(fontSize: 16.5))), Text(valeur == null ? 'non mesuré' : '${nombre(valeur!)} $unite', style: titreCantine.copyWith(fontSize: 16.5, color: couleur))]),
          const SizedBox(height: 4),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: TweenAnimationBuilder(
              tween: Tween(begin: 0.0, end: part.clamp(0.0, 1.0)),
              duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 700),
              curve: Curves.easeOutCubic,
              builder: (_, v, _) => LinearProgressIndicator(value: v, minHeight: 11, color: couleur, backgroundColor: couleur.withValues(alpha: .15)),
            ),
          ),
          if (explique != null) Padding(padding: const EdgeInsets.only(top: 3), child: Text(explique!, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600, height: 1.25))),
        ]),
      );
}

/// Taille commune des cartes-recettes (format d'une carte à jouer, 63 × 88 mm).
const tailleCarteRecette = Size(630, 880);

/// Une carte-recette à collectionner. Argent : cuisinée dans le jeu ; or : cuisinée en vrai avec un adulte.
class CarteRecette extends StatelessWidget {
  const CarteRecette(this.r, {super.key, this.verso = false, this.sorte = 2});
  final Recette r;
  final bool verso;
  final int sorte;

  @override
  Widget build(BuildContext context) => MediaQuery.withNoTextScaling(child: _carte());

  Widget _carte() => FittedBox(
        child: SizedBox.fromSize(
          size: tailleCarteRecette,
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(42),
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: switch (sorte) { 2 => const [Color(0xFFFFE9A8), Color(0xFFE0A21B), Color(0xFFFFF3C9), Color(0xFFC7860A)], 1 => const [Color(0xFFF7FAFD), Color(0xFFA9B8C8), Color(0xFFF1F5F9), Color(0xFF8798AA)], _ => const [Color(0xFFDDD6CB), Color(0xFFC9BFB0)] },
              ),
            ),
            child: ClipRRect(borderRadius: BorderRadius.circular(30), child: verso ? _dos() : _face()),
          ),
        ),
      );

  Widget _face() => ColoredBox(
        color: r.repas.couleur,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          SizedBox(
            height: 74,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 22),
              child: Row(children: [
                Icon(r.repas.icone, color: Colors.white, size: 38),
                const SizedBox(width: 10),
                Expanded(child: Text(r.repas.nom, style: titreCantine.copyWith(fontSize: 31, color: Colors.white))),
                if (r.fete != null) Text(fetesCantine[r.fete]!.$2, style: const TextStyle(fontSize: 34)),
                if (r.drapeau != null) Padding(padding: const EdgeInsets.only(left: 10), child: PetitDrapeau(r, hauteur: 36)),
              ]),
            ),
          ),
          Expanded(
            child: Stack(clipBehavior: Clip.none, fit: StackFit.expand, children: [
              PhotoRecette(r),
              if (r.imageHote != null) Positioned(right: 6, bottom: -26, child: Image.asset(r.imageHote!, height: 230, excludeFromSemantics: true)),
            ]),
          ),
          Container(
            color: Colors.white,
            height: 262,
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 14),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(child: Align(alignment: Alignment.centerLeft, child: Text(r.nom, maxLines: 3, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: r.nom.length > 60 ? 31 : 38)))),
              Row(children: [
                _pastille(Icons.schedule_rounded, '${r.minutes} min'),
                _pastille(Icons.people_alt_rounded, '${r.pour}'),
                _pastille(Icons.star_rounded, r.niveau == 1 ? 'Facile' : 'Moyen'),
              ]),
              const SizedBox(height: 10),
              Text('Les recettes FoodEatUp · n° ${r.n}', style: titreCantine.copyWith(fontSize: 19, fontWeight: FontWeight.w700, color: r.repas.couleur)),
            ]),
          ),
        ]),
      );

  Widget _pastille(IconData i, String t) => Padding(
        padding: const EdgeInsets.only(right: 12),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
          decoration: BoxDecoration(color: r.repas.couleur.withValues(alpha: .13), borderRadius: BorderRadius.circular(20)),
          child: Row(children: [Icon(i, size: 26, color: r.repas.couleur), const SizedBox(width: 7), Text(t, style: titreCantine.copyWith(fontSize: 25))]),
        ),
      );

  Widget _dos() {
    final long = r.ingredients.length > 10, t = titreCantine.copyWith(fontSize: long ? 22 : 25, fontWeight: FontWeight.w700, height: 1.2);
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(24, 20, 24, 14),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(r.nom, maxLines: 2, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 28, color: r.repas.couleur)),
        const SizedBox(height: 8),
        Text('Pour ${r.pour} personnes', style: titreCantine.copyWith(fontSize: 22)),
        const SizedBox(height: 4),
        Expanded(
          child: ClipRect(
            child: Wrap(clipBehavior: Clip.hardEdge, spacing: 12, runSpacing: 3, children: [
              for (final i in r.ingredients.take(16)) SizedBox(width: long ? 262 : 540, child: Text('• ${i.nom.split('(').first.trim()}${quantite(i, r.pour, r.pour).isEmpty ? '' : ' : ${quantite(i, r.pour, r.pour)}'}', maxLines: 2, overflow: TextOverflow.ellipsis, style: t)),
            ]),
          ),
        ),
        if (r.mot != null && r.imageHote != null && r.ingredients.length <= 12)
          SizedBox(height: 118, child: Row(children: [Image.asset(r.imageHote!, height: 118, excludeFromSemantics: true), const SizedBox(width: 10), Expanded(child: Text(r.mot!, maxLines: 4, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 21, fontWeight: FontWeight.w700, color: r.repas.couleur)))])),
        const Divider(thickness: 3),
        for (final (i, e) in r.etapes.take(7).indexed)
          Padding(padding: const EdgeInsets.only(bottom: 3), child: Row(children: [Icon(e.adulte ? Icons.supervisor_account_rounded : Icons.child_care_rounded, size: 26, color: e.adulte ? Couleurs.orange : Couleurs.vert), const SizedBox(width: 8), Expanded(child: Text('${i + 1}. ${e.titre}', maxLines: 1, overflow: TextOverflow.ellipsis, style: t))])),
        const SizedBox(height: 6),
        Text('Un adulte s\'occupe du feu, du four et des couteaux.', style: titreCantine.copyWith(fontSize: 19, color: Couleurs.orange)),
      ]),
    );
  }
}

/// Une carte qu'on retourne en la touchant.
class CarteRetournee extends StatefulWidget {
  const CarteRetournee(this.r, {super.key, this.sorte = 2, this.hauteur = 420});
  final Recette r;
  final int sorte;
  final double hauteur;
  @override
  State<CarteRetournee> createState() => _CarteRetourneeState();
}

class _CarteRetourneeState extends State<CarteRetournee> {
  bool dos = false;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: dos ? 'Voir la photo de ${widget.r.nom}' : 'Retourner la carte ${widget.r.nom}',
        child: GestureDetector(
          key: const Key('retourner-carte'),
          onTap: () => setState(() => dos = !dos),
          child: SizedBox(
            height: widget.hauteur,
            child: TweenAnimationBuilder(
              tween: Tween(begin: 0.0, end: dos ? 1.0 : 0.0),
              duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : const Duration(milliseconds: 450),
              builder: (_, v, _) => Transform(
                alignment: Alignment.center,
                transform: Matrix4.identity()
                  ..setEntry(3, 2, .001)
                  ..rotateY(v < .5 ? v * pi : (v - 1) * pi),
                child: CarteRecette(widget.r, verso: v >= .5, sorte: widget.sorte),
              ),
            ),
          ),
        ),
      );
}
