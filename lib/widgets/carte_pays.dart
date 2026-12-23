import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/monde.dart';
import 'carte_collection.dart';
import 'communs.dart';
import 'globe.dart';

const _ocean = Color(0xFF155A96);
const _nuit = Color(0xFF0B2F57);
const _continents = {'Europe': Color(0xFF2864B7), 'Afrique': Color(0xFFC25A12), 'Asie': Color(0xFFB83246), 'Océanie': Color(0xFF138A8A), 'Amérique du Nord': Color(0xFF6A4BB5), 'Amérique centrale': Color(0xFF3B7F35), 'Caraïbes': Color(0xFF0E7FA8), 'Amérique du Sud': Color(0xFF2E7D4F)};
Color couleurContinent(String c) => _continents[c] ?? _ocean;

/// Le cadre des cartes du monde : or poli, bordé de bleu nuit.
class _Cadre extends StatelessWidget {
  const _Cadre({required this.child, this.fond = Colors.white});
  final Widget child;
  final Color fond;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(3.5),
          decoration: BoxDecoration(color: _nuit, borderRadius: BorderRadius.circular(22)),
          child: Container(
            padding: const EdgeInsets.all(7),
            decoration: BoxDecoration(gradient: reflet(Metal.or), borderRadius: BorderRadius.circular(19)),
            child: Container(
              clipBehavior: Clip.antiAlias,
              foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(13), border: Border.all(color: _nuit, width: 2)),
              decoration: BoxDecoration(color: fond, borderRadius: BorderRadius.circular(13)),
              child: child,
            ),
          ),
        ),
      );
}

/// Une image du monde ; si elle manque, un simple ciel.
Widget _vue(String image, [double haut = 0]) => Image.asset(image, fit: BoxFit.cover, alignment: Alignment(0, haut), errorBuilder: (_, _, _) => const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF9ED8F7), _ocean])), child: Icon(Icons.public_rounded, size: 90, color: Colors.white70)));

class Drapeau extends StatelessWidget {
  const Drapeau(this.pays, {super.key, this.largeur = 68});
  final Pays pays;
  final double largeur;
  @override
  Widget build(BuildContext context) => Container(
        width: largeur,
        height: largeur * .75,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(largeur * .09), boxShadow: const [BoxShadow(color: Colors.black45, blurRadius: 5, offset: Offset(0, 2))]),
        foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(largeur * .09), border: Border.all(color: Colors.white, width: largeur * .035)),
        child: Image.asset(pays.drapeau, fit: BoxFit.fill, semanticLabel: 'Drapeau : ${pays.nom}'),
      );
}

/// Le recto : le pays, son drapeau, et trois nombres pour jouer à la bataille.
class RectoPays extends StatelessWidget {
  const RectoPays(this.pays, {super.key});
  final Pays pays;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurContinent(pays.continent);
    return Semantics(
      label: 'Carte ${pays.nom}',
      child: _Cadre(
        fond: const Color(0xFFF1F8FD),
        child: Stack(children: [
          Positioned(left: 0, right: 0, top: 0, height: 286, child: Stack(fit: StackFit.expand, children: [_vue(pays.paysage), const CustomPaint(painter: Paillettes(Metal.or))])),
          Positioned(left: 10, top: 10, child: Drapeau(pays, largeur: 74)),
          Positioned(right: 10, top: 10, child: PastilleCarte(couleur: couleur, bord: Colors.white, child: Text(pays.continent, style: titreCarte.copyWith(fontSize: 13, color: Colors.white)))),
          Positioned(left: 0, right: 0, top: 278, bottom: 0, child: DecoratedBox(decoration: BoxDecoration(gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.white, Color(0xFFE3F1FB)]), border: Border(top: BorderSide(color: Metal.or.couleur, width: 3))))),
          Positioned(left: 6, right: 6, top: 258, height: 44, child: Ruban(pays.nom, couleur: couleur, bord: Metal.or, taille: 25)),
          Positioned(
            left: 12,
            right: 12,
            top: 306,
            bottom: 7,
            child: Column(children: [
              Expanded(
                child: Center(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Row(children: [
                      Icon(Icons.star_rounded, color: Metal.or.couleur, size: 22),
                      Text(' Capitale : ', style: texteCarte.copyWith(fontSize: 15)),
                      Text(pays.capitaleCourte, style: titreCarte.copyWith(fontSize: 18)),
                    ]),
                  ),
                ),
              ),
              Row(children: [
                for (final (i, (nom, valeur, icone, c)) in [('Habitants', pays.population, Icons.groups_rounded, const Color(0xFFB83246)), ('Superficie', pays.superficie, Icons.crop_free_rounded, const Color(0xFF2864B7)), ('Sommet', pays.altitude, Icons.terrain_rounded, const Color(0xFF2E7D4F))].indexed) ...[
                  if (i > 0) const SizedBox(width: 5),
                  Expanded(
                    child: Container(
                      height: 50,
                      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(11), gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(c, Colors.white, .12)!, Color.lerp(c, Colors.black, .12)!])),
                      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                        FittedBox(fit: BoxFit.scaleDown, child: Row(children: [Icon(icone, size: 13, color: Colors.white), Text(' $nom', style: texteCarte.copyWith(fontSize: 11.5, color: Colors.white))])),
                        Expanded(child: FittedBox(fit: BoxFit.scaleDown, child: Text(valeur, style: titreCarte.copyWith(fontSize: 18, color: Colors.white)))),
                      ]),
                    ),
                  ),
                ],
              ]),
              const SizedBox(height: 4),
              Text('Bataille : choisis un nombre, le plus grand gagne !', style: texteCarte.copyWith(fontSize: 10.5)),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// Le verso : la capitale, et tout ce qu'il faut savoir sur le pays.
class VersoPays extends StatelessWidget {
  const VersoPays(this.pays, {super.key});
  final Pays pays;

  String get _geo {
    final v = pays.voisins;
    final bord = v.isEmpty ? 'Une île ou un archipel, sans voisin.' : (v.length <= 3 ? 'Voisin${v.length > 1 ? 's' : ''} : ${v.join(', ')}.' : '${v.length} pays voisins, dont ${v.take(2).join(' et ')}.');
    return '$bord ${pays.mer ? '' : 'Pas de mer. '}Point le plus haut : ${pays.sommet}.';
  }

  @override
  Widget build(BuildContext context) {
    final couleur = couleurContinent(pays.continent);
    return _Cadre(
      fond: const Color(0xFFF1F8FD),
      child: Column(children: [
        SizedBox(
          height: 182,
          child: Stack(children: [
            Positioned(left: 0, right: 0, top: 0, height: 164, child: _vue(pays.ville, -.55)),
            Positioned(right: 8, top: 8, child: Drapeau(pays, largeur: 40)),
            Positioned(left: 6, right: 6, bottom: 0, height: 38, child: Ruban(pays.capitaleCourte, couleur: _ocean, bord: Metal.or, taille: 21)),
          ]),
        ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(9, 3, 9, 5),
            child: FittedBox(
              child: SizedBox(
                width: 300,
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  LigneFiche('Histoire', pays.histoire, Icons.history_edu_rounded, const Color(0xFF8A4B12)),
                  LigneFiche('Culture', pays.culture, Icons.theater_comedy_rounded, const Color(0xFFB83246)),
                  LigneFiche('Langues', pays.langues, Icons.chat_bubble_rounded, const Color(0xFF6A4BB5)),
                  LigneFiche('Géographie', _geo, Icons.terrain_rounded, const Color(0xFF2E7D4F)),
                  LigneFiche('Maths', '${pays.code == 'fr' ? 'C\'est notre mesure : ${pays.superficie}' : (pays.fois.startsWith('presque') ? 'Aussi grand que la France, ou presque' : '${pays.fois[0].toUpperCase()}${pays.fois.substring(1)}')}. ${pays.densite} habitant${pays.densite > 1 ? 's' : ''} par km².', Icons.calculate_rounded, const Color(0xFF2864B7)),
                  LigneFiche('À table', pays.plat, Icons.restaurant_rounded, const Color(0xFFC77700)),
                  LigneFiche('Monnaie', pays.monnaie, Icons.payments_rounded, couleur),
                ]),
              ),
            ),
          ),
        ),
      ]),
    );
  }
}

/// Le dos montré avant de découvrir un pays.
class VersoMonde extends StatelessWidget {
  const VersoMonde({super.key});
  @override
  Widget build(BuildContext context) => _Cadre(
        fond: _nuit,
        child: DecoratedBox(
          decoration: const BoxDecoration(gradient: RadialGradient(radius: .9, colors: [Color(0xFF2A86CC), _nuit])),
          child: Column(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
            Text('Le monde est à toi', style: titreCarte.copyWith(fontSize: 27, color: const Color(0xFFFFE28A))),
            const SizedBox(width: 230, height: 230, child: IgnorePointer(child: Globe(conquis: {}, onPays: _rien))),
            Container(
              width: 88,
              height: 88,
              padding: const EdgeInsets.all(5),
              decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(Metal.or)),
              child: const ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau('tete', hauteur: 78))),
            ),
          ]),
        ),
      );
  static void _rien(Pays _) {}
}

/// L'affiche du monde, une feuille A4 couchée : les pays conquis en or.
class AfficheMonde extends StatelessWidget {
  const AfficheMonde({super.key, required this.conquis, required this.surnom});
  final Set<String> conquis;
  final String surnom;
  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: tailleDiplome.aspectRatio,
        child: FittedBox(
          child: SizedBox.fromSize(
            size: tailleDiplome,
            child: MediaQuery(
              data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(gradient: reflet(Metal.or)),
                child: Container(
                  padding: const EdgeInsets.fromLTRB(22, 14, 22, 18),
                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF1C6CB0), _nuit])),
                  child: Column(children: [
                    SizedBox(
                      height: 128,
                      child: Row(children: [
                        const Renardeau('eleve-trophee', hauteur: 126),
                        const SizedBox(width: 18),
                        Expanded(
                          child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                            FittedBox(fit: BoxFit.scaleDown, child: Text(surnom.isEmpty ? 'Le monde est à toi !' : '$surnom, le monde est à toi !', style: titreCarte.copyWith(fontSize: 50, color: const Color(0xFFFFE28A)))),
                            Text('Chaque pays en or a été conquis grâce à tes connaissances.', style: texteCarte.copyWith(fontSize: 19, color: Colors.white)),
                          ]),
                        ),
                        const SizedBox(width: 18),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 8),
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
                          child: Column(mainAxisSize: MainAxisSize.min, children: [
                            Text('${conquis.length} / ${Monde.pays.length}', style: titreCarte.copyWith(fontSize: 40, color: _ocean)),
                            Text('pays conquis', style: texteCarte.copyWith(fontSize: 17)),
                          ]),
                        ),
                      ]),
                    ),
                    const SizedBox(height: 10),
                    Expanded(child: SizedBox.expand(child: CustomPaint(painter: PlanispherePeintre(conquis)))),
                    const SizedBox(height: 10),
                    Text('Colorie les pays blancs à mesure que tu les gagnes.', style: texteCarte.copyWith(fontSize: 17, color: Colors.white)),
                  ]),
                ),
              ),
            ),
          ),
        ),
      );
}
