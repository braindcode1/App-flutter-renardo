import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/monde.dart';
import 'carte_collection.dart';
import 'carte_pays.dart';

/// Les couleurs du cadre d'une famille.
(Color, Color, Color) _cadre(FamilleDevoir f) => switch (f) {
      FamilleDevoir.arbre => (const Color(0xFF2E8B57), const Color(0xFFBFE8CF), const Color(0xFF155235)),
      FamilleDevoir.fleur => (const Color(0xFFD6568C), const Color(0xFFFFD6E6), const Color(0xFF8E2656)),
      FamilleDevoir.objet => (const Color(0xFF2864B7), const Color(0xFFCBE0FF), const Color(0xFF143C78)),
      FamilleDevoir.jeu => (const Color(0xFFE0A21B), const Color(0xFFFFF0B8), const Color(0xFF8A5E00)),
    };

IconData iconeDevoir(FamilleDevoir f) => switch (f) {
      FamilleDevoir.arbre => Icons.park_rounded,
      FamilleDevoir.fleur => Icons.local_florist_rounded,
      FamilleDevoir.objet => Icons.backpack_rounded,
      FamilleDevoir.jeu => Icons.sports_esports_rounded,
    };
Color couleurDevoir(FamilleDevoir f) => _cadre(f).$1;

/// La carte gagnée avec un devoir : une plante, un objet, ou un trésor du jeu des cinq éléments. [gagnee] : sinon,
/// l'ombre de la carte, avec un cadenas.
class RectoDevoir extends StatelessWidget {
  const RectoDevoir(this.carte, {super.key, this.gagnee = true});
  final CarteDevoir carte;
  final bool gagnee;

  @override
  Widget build(BuildContext context) {
    final (c, clair, sombre) = _cadre(carte.famille);
    Widget image = Image.asset(carte.image, fit: BoxFit.cover, width: double.infinity, height: double.infinity, excludeFromSemantics: true, errorBuilder: (_, _, _) => Center(child: Icon(iconeDevoir(carte.famille), size: 130, color: c)));
    if (!gagnee) image = ColorFiltered(colorFilter: ColorFilter.mode(sombre.withValues(alpha: .82), BlendMode.srcATop), child: image);
    return Semantics(
      label: gagnee ? 'Carte ${carte.nom}. ${carte.savais}' : 'Carte à gagner avec un devoir',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: Container(
            padding: const EdgeInsets.all(11),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(26), gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [c, clair, c, sombre, c, clair, c], stops: const [0, .16, .34, .5, .66, .84, 1])),
            child: Container(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 8),
              decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(17)),
              child: Column(children: [
                SizedBox(height: 48, child: Center(child: FittedBox(child: Text(gagnee ? carte.nom : 'Mystère…', style: titreCarte.copyWith(fontSize: 29, color: sombre))))),
                const SizedBox(height: 4),
                Expanded(
                  child: Container(
                    clipBehavior: Clip.antiAlias,
                    decoration: BoxDecoration(color: clair, borderRadius: BorderRadius.circular(16), border: Border.all(color: c, width: 3)),
                    child: Stack(fit: StackFit.expand, children: [
                      image,
                      if (!gagnee) const Center(child: Icon(Icons.lock_rounded, size: 84, color: Colors.white)),
                      Positioned(
                        left: 7,
                        bottom: 7,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                          decoration: BoxDecoration(color: Colors.white.withValues(alpha: .92), borderRadius: BorderRadius.circular(14)),
                          child: Row(mainAxisSize: MainAxisSize.min, children: [
                            Icon(iconeDevoir(carte.famille), size: 18, color: c),
                            const SizedBox(width: 4),
                            ConstrainedBox(constraints: const BoxConstraints(maxWidth: 215), child: Text(gagnee ? carte.rayon : carte.famille.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: texteCarte.copyWith(fontSize: 14))),
                          ]),
                        ),
                      ),
                    ]),
                  ),
                ),
                if (carte.latin.isNotEmpty && gagnee) SizedBox(height: 22, child: FittedBox(child: Text(carte.latin, style: texteCarte.copyWith(fontSize: 14, fontStyle: FontStyle.italic, color: sombre)))),
                const SizedBox(height: 4),
                SizedBox(
                  height: 74,
                  child: Container(
                    width: double.infinity,
                    alignment: Alignment.center,
                    padding: const EdgeInsets.symmetric(horizontal: 9),
                    decoration: BoxDecoration(color: clair, borderRadius: BorderRadius.circular(14)),
                    child: Text(gagnee ? carte.savais : 'Fais le devoir n° ${carte.num} pour la gagner.', textAlign: TextAlign.center, maxLines: 4, overflow: TextOverflow.ellipsis, style: texteCarte.copyWith(fontSize: 15.5, height: 1.15)),
                  ),
                ),
                const SizedBox(height: 4),
                Text('L\'école de Riko · Devoir ${carte.num}', style: texteCarte.copyWith(fontSize: 12.5, color: sombre)),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

/// Les crédits du jeu des cinq éléments : une pièce d'or et le nombre.
class Credits extends StatelessWidget {
  const Credits(this.texte, {super.key, this.taille = 20});
  final String texte;
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        padding: EdgeInsets.symmetric(horizontal: taille * .7, vertical: taille * .25),
        decoration: BoxDecoration(color: Couleurs.papier, borderRadius: BorderRadius.circular(taille * 1.4), border: Border.all(color: Couleurs.or, width: 2)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.monetization_on_rounded, color: Couleurs.or, size: taille * 1.35),
          SizedBox(width: taille * .3),
          Flexible(child: Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille, height: 1.1, color: Couleurs.encre))),
        ]),
      );
}

/// Le dos d'une carte du devoir : son pays, sa saison, comment elle se nourrit, à quoi elle sert, l'animal qui l'aime
/// et son super pouvoir. Pour un objet : ce qui le fait marcher et sa matière.
class VersoDevoir extends StatelessWidget {
  const VersoDevoir(this.carte, {super.key, this.element});
  final CarteDevoir carte;

  /// L'élément de sa leçon.
  final ElementCarte? element;

  @override
  Widget build(BuildContext context) {
    final (c, clair, sombre) = _cadre(carte.famille);
    final pays = Monde.pays.where((p) => p.code == carte.pays).firstOrNull;
    final ami = carte.animal == null ? null : _lecon(carte.animal!);
    final e = element;
    String maj(String s) => s.isEmpty ? s : '${s[0].toUpperCase()}${s.substring(1)}.';
    return ALEchelle(
      child: Container(
        padding: const EdgeInsets.all(9),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [c, clair, c, sombre, c, clair, c], stops: const [0, .16, .34, .5, .66, .84, 1])),
        child: Container(
          padding: const EdgeInsets.fromLTRB(10, 8, 10, 8),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), gradient: RadialGradient(radius: 1, colors: [c, sombre])),
          child: Column(children: [
            SizedBox(
              height: 74,
              child: Row(children: [
                Container(
                  width: 70,
                  height: 70,
                  clipBehavior: Clip.antiAlias,
                  foregroundDecoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 3)),
                  decoration: BoxDecoration(shape: BoxShape.circle, color: clair),
                  child: Image.asset(carte.image, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => Icon(iconeDevoir(carte.famille), size: 40, color: c)),
                ),
                const SizedBox(width: 9),
                Expanded(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    FittedBox(fit: BoxFit.scaleDown, child: Text(carte.nom, style: titreCarte.copyWith(fontSize: 26, color: Colors.white))),
                    if (e != null)
                      FittedBox(fit: BoxFit.scaleDown, child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(e.icone, size: 19, color: e.clair), const SizedBox(width: 4), Text('Élément ${e.nom}', style: titreCarte.copyWith(fontSize: 16, color: const Color(0xFFFFE28A)))])),
                  ]),
                ),
                if (pays != null) Padding(padding: const EdgeInsets.only(left: 8), child: Drapeau(pays, largeur: 44)),
              ]),
            ),
            const SizedBox(height: 6),
            Expanded(
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
                decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(16)),
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: SizedBox(
                    width: 262,
                    child: Column(children: [
                      if (carte.famille.nature) ...[
                        LigneFiche('Où la trouver', '${pays?.nom ?? ''}. ${carte.rayon}.', Icons.public_rounded, c, taille: 15.5),
                        LigneFiche('Sa saison', '${carte.saison}.', Icons.calendar_month_rounded, c, taille: 15.5),
                        LigneFiche('Elle se nourrit', carte.mange, Icons.water_drop_rounded, c, taille: 15.5),
                        LigneFiche('Elle donne', '${carte.donne}.', Icons.eco_rounded, c, taille: 15.5),
                        LigneFiche('Elle sert', '${carte.sert}.', Icons.handyman_rounded, c, taille: 15.5),
                      ] else ...[
                        LigneFiche('Il sert à', maj(carte.sert), Icons.handyman_rounded, c, taille: 15.5),
                        LigneFiche('Il marche avec', maj(carte.energie), Icons.bolt_rounded, c, taille: 15.5),
                        LigneFiche('Il est fait de', maj(carte.matiere), Icons.category_rounded, c, taille: 15.5),
                        LigneFiche('Sa carte pays', '${pays?.nom ?? ''}.', Icons.public_rounded, c, taille: 15.5),
                        LigneFiche('Le savais-tu ?', carte.savais, Icons.lightbulb_rounded, c, taille: 15.5),
                      ],
                      if (carte.lien.isNotEmpty)
                        Row(children: [
                          if (ami != null)
                            Container(
                              width: 46,
                              height: 46,
                              margin: const EdgeInsets.only(right: 8, top: 2, bottom: 2),
                              clipBehavior: Clip.antiAlias,
                              decoration: BoxDecoration(shape: BoxShape.circle, color: clair),
                              child: Image.asset(Collection.foret.image(ami), fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => Icon(Icons.pets_rounded, color: c)),
                            ),
                          Expanded(child: Text.rich(TextSpan(children: [TextSpan(text: 'Son animal ami  ', style: titreCarte.copyWith(fontSize: 15.5, color: c)), TextSpan(text: carte.lien)]), style: texteCarte.copyWith(fontSize: 15.5, height: 1.15))),
                        ]),
                      LigneFiche(carte.pouvoir, effetsDuel[carte.effet]!.replaceFirst('Son pouvoir : ', '').replaceFirst('elle double', 'double'), Icons.flash_on_rounded, const Color(0xFFB45F06), taille: 15.5),
                    ]),
                  ),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
  }

  /// La leçon dont la carte montre cet animal.
  static int? _lecon(String fiche) {
    for (final e in Album.catalogue.entries) {
      if (e.key != 'fiches' && (e.value as Map)['fiche'] == fiche) return int.parse(e.key);
    }
    return null;
  }
}
