import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import 'communs.dart';

/// Taille de dessin d'une carte : 63 × 88 mm, le format des cartes à jouer. À l'écran, elle est réduite d'un bloc.
const tailleCarte = Size(315, 440);

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.05, color: Couleurs.encre);

/// Une carte dessinée à sa taille, réduite ou agrandie pour remplir la place donnée.
class _ALEchelle extends StatelessWidget {
  const _ALEchelle({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: tailleCarte.aspectRatio,
        child: FittedBox(
          child: SizedBox.fromSize(
            size: tailleCarte,
            child: MediaQuery(data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling), child: child),
          ),
        ),
      );
}

/// Le recto : l'animal, son pouvoir et ses trois forces, dans un cadre de bronze, d'argent ou d'or.
class RectoCarte extends StatelessWidget {
  const RectoCarte(this.carte, this.metal, {super.key});
  final CarteAlbum carte;
  final Metal metal;

  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(carte.matiere.couleur), clair = couleurHex(carte.matiere.clair);
    return Semantics(
      label: 'Carte ${carte.nom}, ${metal.nom}',
      child: _ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(11),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [metal.couleur, metal.eclat, metal.couleur, metal.sombre, metal.couleur, metal.eclat, metal.couleur], stops: const [0, .16, .34, .5, .66, .84, 1]),
          ),
          child: Container(
            padding: const EdgeInsets.fromLTRB(10, 7, 10, 7),
            decoration: BoxDecoration(color: Color.lerp(clair, Colors.white, .35), borderRadius: BorderRadius.circular(12), border: Border.all(color: metal.sombre, width: 1.5)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [
                Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(carte.nom, style: _titre.copyWith(fontSize: 25)))),
                const SizedBox(width: 6),
                for (var i = 0; i <= metal.index; i++) Icon(Icons.star_rounded, size: 20, color: metal.couleur),
              ]),
              const SizedBox(height: 4),
              Container(
                height: 196,
                clipBehavior: Clip.antiAlias,
                decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(8), border: Border.all(color: metal.couleur, width: 3)),
                child: Stack(fit: StackFit.expand, children: [
                  if (carte.maitresse) ...[
                    DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(radius: .8, colors: [metal.eclat, couleur]))),
                    Padding(padding: const EdgeInsets.all(8), child: Image.asset(carte.image, fit: BoxFit.contain)),
                  ] else
                    Image.asset(carte.image, fit: BoxFit.cover, alignment: const Alignment(0, -.1), errorBuilder: (_, _, _) => const Padding(padding: EdgeInsets.all(12), child: Renardeau('applaudit'))),
                ]),
              ),
              Container(
                margin: const EdgeInsets.only(top: 5),
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(6)),
                child: FittedBox(fit: BoxFit.scaleDown, child: Text('${carte.espece} · ${carte.matiere.titre}', style: _titre.copyWith(fontSize: 13.5, color: Colors.white))),
              ),
              const SizedBox(height: 5),
              Expanded(
                child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Icon(Icons.bolt_rounded, size: 19, color: metal.sombre),
                    Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(carte.pouvoir, style: _titre.copyWith(fontSize: 18)))),
                  ]),
                  Text(carte.effet, maxLines: 2, style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 13, height: 1.15, color: Couleurs.encre)),
                ]),
              ),
              Row(children: [
                for (final (i, (nom, valeur, c)) in carte.forcesEn(metal).indexed) ...[
                  if (i > 0) const SizedBox(width: 5),
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(8), border: Border.all(color: c, width: 2)),
                      child: Column(children: [
                        Text(nom, style: TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 11, height: 1.1, color: c)),
                        Text('$valeur', style: _titre.copyWith(fontSize: 20, color: c)),
                      ]),
                    ),
                  ),
                ],
              ]),
              const SizedBox(height: 5),
              Text(
                carte.maitresse ? carte.lecon : 'Leçon ${carte.numero} · ${carte.lecon}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 10.5, color: Couleurs.encre),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Le verso, le même pour toutes : la règle du jeu tient dessus.
class VersoCarte extends StatelessWidget {
  const VersoCarte({super.key});
  @override
  Widget build(BuildContext context) => _ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: Couleurs.or, borderRadius: BorderRadius.circular(20)),
          child: Container(
            padding: const EdgeInsets.fromLTRB(14, 14, 14, 10),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(12),
              gradient: const RadialGradient(radius: .9, colors: [Color(0xFF3E9A72), Couleurs.sapin]),
            ),
            child: Column(children: [
              Text('Les cartes de', style: _titre.copyWith(fontSize: 19, color: Couleurs.or)),
              Text('Renardeau', style: _titre.copyWith(fontSize: 40, color: Colors.white)),
              const Spacer(),
              Container(
                width: 160,
                height: 160,
                decoration: BoxDecoration(shape: BoxShape.circle, color: Couleurs.papier, border: Border.all(color: Couleurs.or, width: 6)),
                child: const ClipOval(child: Renardeau('tete', hauteur: 148)),
              ),
              const Spacer(),
              const Text(
                'Chacun retourne une carte. Choisis une force : la plus haute gagne la manche. Un pouvoir par manche !',
                textAlign: TextAlign.center,
                style: TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 13.5, height: 1.25, color: Colors.white),
              ),
            ]),
          ),
        ),
      );
}

/// Un diplôme montré dans l'application, avec une ombre de papier.
class FeuilleAffichee extends StatelessWidget {
  const FeuilleAffichee(this.feuille, {super.key});
  final FeuilleDiplome feuille;
  @override
  Widget build(BuildContext context) => DecoratedBox(decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))]), child: feuille);
}

/// Une carte pas encore gagnée : son ombre, et la leçon qui la donne.
class CarteAGagner extends StatelessWidget {
  const CarteAGagner(this.carte, {super.key});
  final CarteAlbum carte;
  @override
  Widget build(BuildContext context) => _ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(color: const Color(0xFFEDE6DA), borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFD3C9B8), width: 5)),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            const Icon(Icons.lock_rounded, size: 84, color: Color(0xFFB9AD99)),
            const SizedBox(height: 14),
            Text(carte.maitresse ? 'Toute la matière' : 'Leçon ${carte.numero}', style: _titre.copyWith(fontSize: 32, color: const Color(0xFF6F6455))),
            const SizedBox(height: 6),
            Text(carte.maitresse ? carte.matiere.titre : carte.lecon, textAlign: TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 25, height: 1.1, color: const Color(0xFF6F6455))),
          ]),
        ),
      );
}

/// Taille de dessin d'un diplôme : une feuille A4 couchée.
const tailleDiplome = Size(1123, 794);

/// Un diplôme à imprimer : celui d'une matière, ou le grand diplôme avec le score total.
class FeuilleDiplome extends StatelessWidget {
  const FeuilleDiplome({super.key, required this.titre, required this.surnom, required this.texte, required this.metal, required this.date, this.couleur = Couleurs.sapin, this.pose = 'eleve-trophee', this.etoiles});
  FeuilleDiplome.matiere(DiplomeMatiere d, {super.key, required this.surnom, required this.date})
      : titre = 'Diplôme · ${d.matiere.titre}',
        texte = 'a complété son équipe : ${d.lecons} leçon${d.lecons > 1 ? 's' : ''} terminée${d.lecons > 1 ? 's' : ''}.',
        metal = d.metal,
        couleur = couleurHex(d.matiere.couleur),
        pose = 'eleve-trophee',
        etoiles = 'Note : ${d.note} · ${d.etoiles} étoiles sur ${d.lecons * 3}';
  final String titre, surnom, texte, pose;
  final String? etoiles;
  final Metal metal;
  final Color couleur;
  final DateTime date;

  static const _mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  @override
  Widget build(BuildContext context) {
    const petit = TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 21, color: Couleurs.encre);
    return AspectRatio(
      aspectRatio: tailleDiplome.aspectRatio,
      child: FittedBox(
        child: SizedBox.fromSize(
          size: tailleDiplome,
          child: MediaQuery(
            data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
            child: Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [metal.couleur, metal.eclat, metal.couleur, metal.sombre, metal.couleur, metal.eclat, metal.couleur])),
              child: Container(
                padding: const EdgeInsets.fromLTRB(44, 30, 44, 26),
                decoration: BoxDecoration(color: const Color(0xFFFFFBF2), border: Border.all(color: couleur, width: 5)),
                child: Row(children: [
                  SizedBox(
                    width: 300,
                    child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Image.asset('assets/renardeau/renardeau-$pose.webp', height: 440, fit: BoxFit.contain),
                      const SizedBox(height: 16),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 6),
                        decoration: BoxDecoration(color: metal.couleur, borderRadius: BorderRadius.circular(30), border: Border.all(color: metal.sombre, width: 2)),
                        child: Row(mainAxisSize: MainAxisSize.min, children: [
                          const Icon(Icons.workspace_premium_rounded, color: Colors.white, size: 34),
                          const SizedBox(width: 8),
                          Text(metal.nom, style: _titre.copyWith(fontSize: 30, color: Colors.white)),
                        ]),
                      ),
                    ]),
                  ),
                  const SizedBox(width: 34),
                  Expanded(
                    child: Column(children: [
                      const Spacer(),
                      Text(titre, textAlign: TextAlign.center, maxLines: 2, style: _titre.copyWith(fontSize: 50, color: couleur)),
                      const SizedBox(height: 26),
                      const Text('Renardeau félicite', style: petit),
                      const SizedBox(height: 6),
                      // sans surnom : une ligne pour l'écrire au stylo
                      if (surnom.isEmpty)
                        Container(height: 74, width: 440, decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Couleurs.encre, width: 2))))
                      else
                        FittedBox(child: Text(surnom, style: _titre.copyWith(fontSize: 76, color: Couleurs.orange))),
                      const SizedBox(height: 14),
                      Text('qui $texte', textAlign: TextAlign.center, style: petit.copyWith(fontSize: 25)),
                      if (etoiles != null) ...[
                        const SizedBox(height: 18),
                        Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                          const Icon(Icons.star_rounded, color: Couleurs.or, size: 44),
                          const SizedBox(width: 8),
                          Flexible(child: Text(etoiles!, style: _titre.copyWith(fontSize: 32))),
                        ]),
                      ],
                      const Spacer(),
                      Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                        Expanded(child: Text('Le ${date.day == 1 ? '1er' : date.day} ${_mois[date.month - 1]} ${date.year}', style: petit.copyWith(fontSize: 18))),
                        Column(children: [
                          Container(width: 230, height: 56, decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Couleurs.encre, width: 1.5)))),
                          Text('Signature de l\'adulte', style: petit.copyWith(fontSize: 15)),
                        ]),
                      ]),
                    ]),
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

/// Les feuilles de diplôme d'un album, à la date du jour.
extension FeuillesAlbum on Album {
  FeuilleDiplome feuille(DiplomeMatiere d) => FeuilleDiplome.matiere(d, surnom: progres.surnom, date: Progres.maintenant());

  /// Le grand diplôme, toujours disponible : le score total Renardeau.
  FeuilleDiplome get grandDiplome => FeuilleDiplome(
        titre: 'Diplôme Renardeau',
        surnom: progres.surnom,
        texte: 'a gagné ${gagnees.length} carte${gagnees.length > 1 ? 's' : ''} et terminé ${progres.terminees} leçon${progres.terminees > 1 ? 's' : ''}.',
        metal: score >= 6000 ? Metal.or : (score >= 1500 ? Metal.argent : Metal.bronze),
        etoiles: 'Score total : $score points',
        date: Progres.maintenant(),
      );
}
