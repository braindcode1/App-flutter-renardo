import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/familles.dart';
import '../data/livre_cartes.dart';
import '../ecrans/jeu_cartes.dart' show reglesCartes;
import 'carte_collection.dart';
import 'carte_devoir.dart';
import 'carte_pays.dart';
import 'carte_ultra.dart';

const nuitLivre = Color(0xFF101A3C);
const dosUltra = 'assets/cartes/ultra/dos-ultra.webp';
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.05, color: nuitLivre);
const _texte = TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, height: 1.25, color: nuitLivre);

/// Du gris (0) à la couleur (1).
ColorFilter teinte(double s) {
  const r = .2126, v = .7152, b = .0722;
  final g = 1 - s;
  return ColorFilter.matrix([r * g + s, v * g, b * g, 0, 0, r * g, v * g + s, b * g, 0, 0, r * g, v * g, b * g + s, 0, 0, 0, 0, 0, 1, 0]);
}

/// Un texte qui rapetisse plutôt que de déborder.
Widget _ajuste(Widget w) => FittedBox(fit: BoxFit.scaleDown, child: w);

/// Les images d'une famille (faces et dos), à charger avant d'imprimer.
List<String> imagesFamille(FamilleCartes f) => {
      f.animal!.image,
      f.vege!.image,
      f.animal!.prof.image,
      f.eleve.image,
      dosUltra,
      if (f.nature case final n?) ...[
        n.image,
        'assets/drapeaux/${n.pays}.webp',
        if (n.animal != null)
          for (final l in Album.catalogue.entries)
            if (int.tryParse(l.key) case final num? when (l.value as Map)['fiche'] == n.animal) Collection.foret.image(num),
      ],
      if (f.pays case final p?) ...[p.drapeau, p.paysage, p.ville],
    }.toList();

/// Le dessin d'une page du livre.
class DessinPage extends StatelessWidget {
  const DessinPage(this.page, this.livre, {super.key, this.onFamille, this.onAller, this.fin});
  final PageLivre page;
  final LivreCartes livre;
  final void Function(FamilleCartes)? onFamille;

  /// Ouvre une page depuis le sommaire.
  final void Function(ElementCarte, CarteMagique?)? onAller;

  /// Le bas de la dernière page : les boutons pour imprimer.
  final Widget? fin;

  @override
  Widget build(BuildContext context) => switch (page.sorte) {
        SortePage.couverture => CouvertureLivre(livre),
        SortePage.regles => _Regles(page.debut),
        SortePage.sommaire => _Sommaire(livre, onAller),
        SortePage.element => _CouvertureElement(page.element!, livre),
        SortePage.matiere => _CouvertureMatiere(page.magie!, livre),
        SortePage.familles => PageFamilles(page, livre, onFamille: onFamille),
        SortePage.fin => _Fin(livre, fin),
      };
}

/// Une grande image du livre, entière, et sa progression dessous. [couleurs] : de 0 (gris) à 1.
class _Affiche extends StatelessWidget {
  const _Affiche(this.image, {required this.nom, required this.fond, required this.gagnees, required this.total, required this.couleurs, this.mot});
  final String image, nom;
  final Color fond;
  final int gagnees, total;
  final double couleurs;
  final String? mot;
  @override
  Widget build(BuildContext context) => Semantics(
        label: '$nom, $gagnees cartes sur $total',
        child: ExcludeSemantics(
          child: DecoratedBox(
            decoration: BoxDecoration(gradient: RadialGradient(center: const Alignment(0, -.3), radius: 1.1, colors: [fond, Color.lerp(fond, nuitLivre, .75)!])),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(10, 10, 10, 12),
              child: Column(children: [
                Expanded(
                  child: Center(
                    child: AspectRatio(
                      aspectRatio: 1240 / 1754,
                      child: ClipRRect(borderRadius: BorderRadius.circular(14), child: ColorFiltered(colorFilter: teinte(couleurs), child: Image.asset(image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.shrink()))),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                _Jauge(gagnees, total),
                const SizedBox(height: 5),
                SizedBox(height: 22, child: _ajuste(Text(mot ?? '$gagnees cartes sur $total', style: _titre.copyWith(fontSize: 18, color: Colors.white)))),
              ]),
            ),
          ),
        ),
      );
}

/// La couverture : Riko d'abord en gris. Il reprend ses couleurs avec chaque carte gagnée.
class CouvertureLivre extends StatelessWidget {
  const CouvertureLivre(this.livre, {super.key});
  final LivreCartes livre;
  @override
  Widget build(BuildContext context) => _Affiche(ImagesLivre.cartes, nom: 'Le grand livre des cartes', fond: const Color(0xFF3E4F96), gagnees: livre.total.$1, total: livre.total.$2, couleurs: livre.couleurs, mot: livre.complet ? 'Livre complet et offert, bravo !' : null);
}

class _Jauge extends StatelessWidget {
  const _Jauge(this.n, this.total);
  final int n, total;
  @override
  Widget build(BuildContext context) => ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: total == 0 ? 0 : n / total, minHeight: 11, color: Couleurs.or, backgroundColor: Colors.black26));
}

class _CouvertureElement extends StatelessWidget {
  const _CouvertureElement(this.e, this.livre);
  final ElementCarte e;
  final LivreCartes livre;
  @override
  Widget build(BuildContext context) {
    final (n, t) = livre.compte([for (final m in livre.matieres(e)) ...m.familles]);
    return _Affiche(ImagesLivre.element(e), nom: e.avecArticle, fond: e.couleur, gagnees: n + (livre.elementGagne(e) ? 1 : 0), total: t + 1, couleurs: max(.25, n / max(1, t)));
  }
}

/// La couverture d'une matière : elle prend ses couleurs quand sa carte magique est gagnée.
class _CouvertureMatiere extends StatelessWidget {
  const _CouvertureMatiere(this.m, this.livre);
  final CarteMagique m;
  final LivreCartes livre;
  @override
  Widget build(BuildContext context) {
    final (n, t) = livre.compte(m.familles);
    return _Affiche(ImagesLivre.matiere(m.id), nom: m.matiere.titre, fond: m.element.couleur, gagnees: n, total: t, couleurs: livre.magieGagnee(m) ? 1 : .6 * n / t);
  }
}

/// Une carte pas encore gagnée : son image en gris, son nom et un cadenas.
class _Grise extends StatelessWidget {
  const _Grise(this.image, this.nom);
  final String image, nom;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          clipBehavior: Clip.antiAlias,
          foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(28), border: Border.all(color: const Color(0xFF9AA3B5), width: 9)),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), color: const Color(0xFFDDE1E9)),
          child: Stack(fit: StackFit.expand, children: [
            ColorFiltered(
              colorFilter: teinte(0),
              // à l'écran, une petite image suffit : le livre reste léger et fluide
              child: Image.asset(image, cacheWidth: 240, fit: BoxFit.cover, alignment: const Alignment(0, -.5), excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox.shrink()),
            ),
            const ColoredBox(color: Color(0x59FFFFFF)),
            const Align(alignment: Alignment(0, -.1), child: Icon(Icons.lock_rounded, size: 104, color: Color(0xCC4A5468))),
            Align(alignment: Alignment.bottomCenter, child: Container(height: 84, width: double.infinity, color: const Color(0xE64A5468), padding: const EdgeInsets.fromLTRB(16, 6, 16, 14), child: _ajuste(Text(nom, style: titreCarte.copyWith(fontSize: 36, color: Colors.white))))),
          ]),
        ),
      );
}

/// Une carte du livre : en couleur si elle est gagnée, en gris sinon.
class CarteDuLivre extends StatelessWidget {
  const CarteDuLivre(this.famille, this.place, {super.key, required this.gagnee});
  final FamilleCartes famille;
  final PlaceLivre place;
  final bool gagnee;
  @override
  Widget build(BuildContext context) {
    final f = famille, metal = Metal.desEtoiles(f.etoiles) ?? Metal.or;
    final Widget carte;
    if (gagnee) {
      carte = switch (place) {
        PlaceLivre.animal => RectoCarte(f.animal!, metal),
        PlaceLivre.vege => RectoCarte(f.vege!, metal),
        PlaceLivre.nature => RectoDevoir(f, toujours: true),
        PlaceLivre.pays => RectoPays(f.pays!),
        PlaceLivre.ultra => CarteUltra(f),
      };
    } else {
      final (image, nom) = switch (place) {
        PlaceLivre.animal => (f.animal!.image, f.animal!.nom),
        PlaceLivre.vege => (f.vege!.image, f.vege!.nom),
        PlaceLivre.nature => (f.nature!.image, f.nature!.nom),
        PlaceLivre.pays => (f.pays!.paysage, f.pays!.nom),
        PlaceLivre.ultra => (f.eleve.image, f.eleve.nom),
      };
      carte = Semantics(label: '${place.nom} : $nom, à gagner', child: ExcludeSemantics(child: _Grise(image, nom)));
    }
    return RepaintBoundary(child: carte);
  }
}

/// Les familles d'une matière, une par ligne.
class PageFamilles extends StatelessWidget {
  const PageFamilles(this.page, this.livre, {super.key, this.onFamille});
  final PageLivre page;
  final LivreCartes livre;
  final void Function(FamilleCartes)? onFamille;

  static const _marge = 12.0, _ecart = 6.0, _entete = 62.0, _nom = 28.0, _entre = 10.0;
  static double _largeur(Size s) => min(148, (s.width - 2 * _marge - 4 * _ecart) / 5);
  static double _hauteur(Size s) => _nom + _largeur(s) / tailleCarte.aspectRatio + _entre;

  /// Combien de familles tiennent sur une page de cette taille.
  static int parPage(Size s) => max(1, ((s.height - _entete - 8) / _hauteur(s)).floor());

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, c) {
          final e = page.element!, taille = c.biggest, l = _largeur(taille), n = page.familles.length;
          // l'air entre les lignes
          final air = ((taille.height - _entete - 8 - n * _hauteur(taille)) / (n + 1)).clamp(0.0, 14.0);
          return ColoredBox(
            color: Couleurs.creme,
            child: Column(children: [
              Container(
                height: _entete - 18,
                color: e.couleur,
                padding: const EdgeInsets.symmetric(horizontal: 14),
                child: Row(children: [Icon(e.icone, color: Colors.white, size: 25), const SizedBox(width: 8), Expanded(child: Align(alignment: Alignment.centerLeft, child: _ajuste(Text(page.magie!.matiere.titre, style: _titre.copyWith(fontSize: 22, color: Colors.white)))))]),
              ),
              SizedBox(
                height: 18,
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [for (final (i, p) in PlaceLivre.values.indexed) Padding(padding: EdgeInsets.only(left: i == 0 ? 0 : _ecart), child: SizedBox(width: l, child: _ajuste(Text(p.nom, style: _titre.copyWith(fontSize: 13, color: e.sombre)))))]),
              ),
              for (final f in page.familles) ...[
                SizedBox(height: air),
                GestureDetector(
                  key: Key('livre-${f.num}'),
                  behavior: HitTestBehavior.opaque,
                  onTap: onFamille == null ? null : () => onFamille!(f),
                  child: SizedBox(
                    height: _hauteur(taille),
                    child: Column(children: [
                      SizedBox(
                        height: _nom,
                        width: 5 * l + 4 * _ecart,
                        child: Row(children: [
                          Expanded(child: Text('${f.num}. ${f.lecon.titre}', maxLines: 1, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 14.5))),
                          Icon(f.complete || livre.complet ? Icons.auto_awesome_rounded : e.icone, size: 19, color: f.complete || livre.complet ? Couleurs.or : (f.gagnees.contains(Membre.element) ? e.couleur : const Color(0xFFB9C0CF))),
                        ]),
                      ),
                      Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                        for (final (i, p) in PlaceLivre.values.indexed)
                          Padding(
                            padding: EdgeInsets.only(left: i == 0 ? 0 : _ecart),
                            child: SizedBox(
                              width: l,
                              height: l / tailleCarte.aspectRatio,
                              child: livre.existe(f, p) ? CarteDuLivre(f, p, gagnee: livre.gagnee(f, p)) : null,
                            ),
                          ),
                      ]),
                    ]),
                  ),
                ),
              ],
            ]),
          );
        },
      );
}

class _Regles extends StatelessWidget {
  const _Regles(this.debut);
  final int debut;
  @override
  Widget build(BuildContext context) => ColoredBox(
        color: Couleurs.creme,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            SizedBox(height: 42, child: _ajuste(Text('Les règles du jeu', style: _titre.copyWith(fontSize: 34)))),
            const SizedBox(height: 10),
            Expanded(
              child: SizedBox.expand(
                child: FittedBox(
                  child: SizedBox(
                    width: 340,
                    child: Column(children: [
                      for (final (i, r) in reglesCartes.indexed.skip(debut).take(LivreCartes.reglesParPage))
                        Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.fromLTRB(10, 9, 12, 9),
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: ElementCarte.values[i % 5].couleur, width: 2)),
                          child: Row(children: [
                            CircleAvatar(radius: 19, backgroundColor: ElementCarte.values[i % 5].couleur, child: Text('${i + 1}', style: _titre.copyWith(fontSize: 19, color: Colors.white))),
                            const SizedBox(width: 11),
                            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(r.titre, style: _titre.copyWith(fontSize: 17.5, color: ElementCarte.values[i % 5].couleur)), Text(r.texte, style: _texte.copyWith(fontSize: 14))])),
                          ]),
                        ),
                    ]),
                  ),
                ),
              ),
            ),
          ]),
        ),
      );
}

class _Sommaire extends StatelessWidget {
  const _Sommaire(this.livre, this.onAller);
  final LivreCartes livre;
  final void Function(ElementCarte, CarteMagique?)? onAller;
  @override
  Widget build(BuildContext context) => ColoredBox(
        color: Couleurs.creme,
        child: ListView(padding: const EdgeInsets.fromLTRB(14, 14, 14, 20), children: [
          Center(child: Text('Le sommaire', style: _titre.copyWith(fontSize: 32))),
          for (final e in ElementCarte.values) ...[
            const SizedBox(height: 12),
            Material(
              color: e.couleur,
              borderRadius: BorderRadius.circular(18),
              child: InkWell(
                key: Key('sommaire-${e.name}'),
                borderRadius: BorderRadius.circular(18),
                onTap: () => onAller?.call(e, null),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  child: Row(children: [
                    Icon(e.icone, color: Colors.white, size: 28),
                    const SizedBox(width: 10),
                    Expanded(child: Text(e.avecArticle, style: _titre.copyWith(fontSize: 22, color: Colors.white))),
                    Text(() {
                      final (n, t) = livre.compte([for (final m in livre.matieres(e)) ...m.familles]);
                      return '$n / $t';
                    }(), style: _titre.copyWith(fontSize: 17, color: Colors.white)),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 6),
            Wrap(spacing: 7, children: [
              for (final m in livre.matieres(e))
                ActionChip(
                  key: Key('sommaire-${m.id}'),
                  avatar: Icon(livre.magieGagnee(m) ? Icons.auto_awesome_rounded : Icons.lock_rounded, size: 18, color: livre.magieGagnee(m) ? Couleurs.or : e.couleur),
                  label: Text(m.matiere.titre),
                  labelStyle: _titre.copyWith(fontSize: 14.5),
                  backgroundColor: Colors.white,
                  side: BorderSide(color: e.couleur),
                  onPressed: () => onAller?.call(e, m),
                ),
            ]),
          ],
        ]),
      );
}

/// La dernière page : le cadeau de la fin du jeu.
class _Fin extends StatelessWidget {
  const _Fin(this.livre, this.boutons);
  final LivreCartes livre;
  final Widget? boutons;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, c) => DecoratedBox(
          decoration: const BoxDecoration(gradient: RadialGradient(center: Alignment(0, -.4), radius: 1.1, colors: [Color(0xFF3E4F96), nuitLivre])),
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(18),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: max(0, c.maxHeight - 36)),
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                SizedBox(height: min(330, c.maxHeight * .42), child: AspectRatio(aspectRatio: tailleCarte.aspectRatio, child: livre.complet ? CarteSupreme(FinDuJeu(livre.magies)) : const _Grise(ImagesLivre.cartes, 'Riko'))),
                const SizedBox(height: 16),
                Text(livre.complet ? 'Ton livre est complet et offert !' : 'Le cadeau de la fin du jeu', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 27, color: Couleurs.or)),
                const SizedBox(height: 6),
                Text(livre.complet ? 'Imprime-le avec un adulte, matière par matière. Les cartes ont leur vraie taille et leur vrai dos : tu peux aussi les découper !' : 'Réunis les ${livre.magies.length} cartes magiques. Riko retrouvera ses couleurs, et tu pourras imprimer tout ton livre !', textAlign: TextAlign.center, style: _texte.copyWith(fontSize: 16.5, color: Colors.white)),
                if (livre.complet && boutons != null) ...[const SizedBox(height: 16), boutons!],
              ]),
            ),
          ),
        ),
      );
}

/// Le fond des pages d'un carnet : le ciel du jeu, très clair, dans un double cadre d'or.
class FondCarnet extends StatelessWidget {
  const FondCarnet({super.key});
  static const images = [FinDuJeu.ciel];
  @override
  Widget build(BuildContext context) => Stack(fit: StackFit.expand, children: [
        Image.asset(FinDuJeu.ciel, fit: BoxFit.cover),
        const ColoredBox(color: Color(0x99FFFDF7)),
        Container(margin: const EdgeInsets.all(8), decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), border: Border.all(color: Couleurs.or, width: 3))),
        Container(margin: const EdgeInsets.all(14), decoration: BoxDecoration(borderRadius: BorderRadius.circular(17), border: Border.all(color: Colors.white, width: 1.5))),
      ]);
}

/// La couverture d'un carnet de classe, comme un cahier de vacances. Les mots se posent dans ses bandeaux.
class CouvertureCarnet extends StatelessWidget {
  const CouvertureCarnet({super.key, required this.classe, required this.parent, this.matiere, this.surnom = ''});
  final String classe, surnom;
  final String? matiere;
  final bool parent;
  String get image => ImagesLivre.couverture(parent ? 'parent' : 'eleve', classe);

  static Widget _mot(String s, double x, double y, double l, double h, TextStyle style, [Alignment a = Alignment.center]) => Positioned(left: x, top: y, width: l, height: h, child: FittedBox(fit: BoxFit.scaleDown, alignment: a, child: Text(s, style: style)));

  @override
  Widget build(BuildContext context) => Semantics(
        label: '${parent ? 'Carnet du parent' : 'Carnet de l\'élève'}, $classe${matiere == null ? '' : ', $matiere'}',
        child: ExcludeSemantics(
          child: FittedBox(
            fit: BoxFit.cover,
            child: SizedBox(
              width: 1240,
              height: 1754,
              child: Stack(fit: StackFit.expand, children: [
                Image.asset(image, fit: BoxFit.fill, errorBuilder: (_, _, _) => const ColoredBox(color: Color(0xFF2864B7))),
                _mot('L\'école de Riko', 460, 88, 320, 56, _titre.copyWith(fontSize: 40, color: Colors.white)),
                _mot(matiere ?? (parent ? 'Les réponses, les conseils et les notes' : 'Mes cours, mes quiz, mes devoirs et mes cartes'), parent ? 333 : 263, 1431, parent ? 575 : 715, 56, _titre.copyWith(fontSize: 36, color: Colors.white)),
                _mot(parent ? 'L\'élève' : 'Prénom', 180, 1552, 230, 66, _titre.copyWith(fontSize: 46), Alignment.centerLeft),
                if (surnom.isNotEmpty) _mot(surnom, 440, 1540, 590, 74, _titre.copyWith(fontSize: 56, color: const Color(0xFFEA5B1F))),
              ]),
            ),
          ),
        ),
      );
}
