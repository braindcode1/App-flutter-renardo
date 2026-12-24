import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/personnages.dart';
import '../data/progres.dart';

/// Taille de dessin d'une carte : 63 × 88 mm, le format des cartes à jouer. À l'écran, elle est réduite d'un bloc.
const tailleCarte = Size(315, 440);

const titreCarte = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.05, color: Couleurs.encre);

/// Une carte dessinée à sa taille, réduite ou agrandie pour remplir la place donnée.
class ALEchelle extends StatelessWidget {
  const ALEchelle({super.key, required this.child});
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

/// Le métal poli d'un cadre : plusieurs bandes claires et sombres.
LinearGradient reflet(Metal m) => LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [m.couleur, m.eclat, m.couleur, m.sombre, m.couleur, m.eclat, m.couleur], stops: const [0, .16, .34, .5, .66, .84, 1]);

const texteCarte = TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, color: Couleurs.encre);

/// Un personnage de l'école en buste : la tête et le sweat, sans les jambes ni l'ombre du sol.
class Buste extends StatelessWidget {
  const Buste(this.perso, {super.key, required this.hauteur, this.part = .63});
  final Personnage perso;
  final double hauteur;

  /// La part du dessin gardée, depuis le haut.
  final double part;
  @override
  Widget build(BuildContext context) => ClipRect(
        child: Align(
          alignment: Alignment.topCenter,
          heightFactor: part,
          widthFactor: 1,
          child: Image.asset(perso.image, height: hauteur / part, fit: BoxFit.contain, excludeFromSemantics: true, errorBuilder: (_, _, _) => SizedBox(height: hauteur / part)),
        ),
      );
}

/// La tête d'un personnage dans un rond.
class TeteRonde extends StatelessWidget {
  const TeteRonde(this.perso, {super.key, required this.taille, this.fond = Couleurs.creme, this.bord = Colors.white, this.reflets});
  final Personnage perso;
  final double taille;
  final Color fond, bord;
  final Gradient? reflets;
  @override
  Widget build(BuildContext context) => Container(
        width: taille,
        height: taille,
        padding: EdgeInsets.all(taille * .055),
        decoration: BoxDecoration(shape: BoxShape.circle, color: bord, gradient: reflets),
        child: ClipOval(
          child: ColoredBox(
            color: fond,
            child: perso.id == 'riko'
                ? Image.asset('assets/renardeau/renardeau-tete.webp', fit: BoxFit.contain)
                : OverflowBox(maxHeight: double.infinity, maxWidth: double.infinity, alignment: Alignment.topCenter, child: Buste(perso, hauteur: taille * 1.02, part: .44)),
          ),
        ),
      );
}

/// Une force au bas d'une carte : son nom, sa valeur et sa couleur.
typedef ForceCarte = (String nom, Object valeur, Color couleur);

/// Le cadre commun de toutes les cartes à collectionner : le bandeau de couleur avec le numéro, le nom et une pastille,
/// la scène dans une fenêtre arrondie, le ruban avec le professeur devant, le pouvoir et trois forces, dans un métal
/// poli. [grande] : une fenêtre plus haute (les cartes les plus fortes).
class CadreCarte extends StatelessWidget {
  const CadreCarte({super.key, required this.metal, required this.couleur, required this.clair, required this.numero, required this.nom, required this.pastille, required this.scene, required this.ruban, required this.genre, required this.pouvoir, required this.effet, required this.forces, required this.pied, this.reflets, this.prof, this.surScene, this.icone = Icons.flash_on_rounded, this.grande = false});
  final Metal metal;

  /// Le métal du cadre, s'il n'est pas de bronze, d'argent ou d'or.
  final Gradient? reflets;
  final Color couleur, clair;
  final String numero, nom, genre, pouvoir, effet, pied;
  final Widget pastille, scene, ruban;

  /// Le professeur dont le buste sort de la scène, à gauche du ruban.
  final Personnage? prof;

  /// Ce qui dépasse de la scène, sous le ruban.
  final Widget? surScene;
  final List<ForceCarte> forces;
  final IconData icone;
  final bool grande;

  /// La fenêtre de la scène : son haut et sa hauteur.
  static const haut = 50.0;
  static double hauteur(bool grande) => grande ? 190 : 180;

  @override
  Widget build(BuildContext context) {
    // un peu plus foncée que la matière : le texte blanc reste lisible, même sur l'orange
    final bandeau = Color.lerp(couleur, Colors.black, .14)!, sombre = Color.lerp(couleur, Colors.black, .3)!;
    final bas = haut + hauteur(grande) - 12;
    return ALEchelle(
      child: Container(
        padding: const EdgeInsets.all(9),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), gradient: reflets ?? reflet(metal), border: Border.all(color: metal.sombre, width: 1.5)),
        child: Container(
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(20)),
          child: Stack(children: [
            // la couleur de la matière, en vague derrière la scène
            Positioned.fill(child: CustomPaint(painter: _Vague(bandeau, clair))),
            Positioned(
              left: 10,
              right: 10,
              top: 9,
              height: 34,
              child: Row(children: [
                PastilleCarte(couleur: Colors.white, bord: Colors.white, child: Text(numero, style: titreCarte.copyWith(fontSize: 17, color: sombre))),
                const SizedBox(width: 7),
                Expanded(child: Center(child: FittedBox(fit: BoxFit.scaleDown, child: Text(nom, style: titreCarte.copyWith(fontSize: 27, color: Colors.white))))),
                const SizedBox(width: 7),
                pastille,
              ]),
            ),
            Positioned(
              left: 11,
              right: 11,
              top: haut,
              height: hauteur(grande),
              child: Container(
                clipBehavior: Clip.antiAlias,
                foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(20), border: Border.all(color: Colors.white, width: 4)),
                decoration: BoxDecoration(color: clair, borderRadius: BorderRadius.circular(20)),
                child: Stack(fit: StackFit.expand, children: [scene, if (metal != Metal.bronze) CustomPaint(painter: Paillettes(metal))]),
              ),
            ),
            ?surScene,
            // le prof : son buste sort de la scène, son nom et son rôle à côté
            Positioned(
              left: 11,
              right: 11,
              top: bas,
              height: 40,
              child: Container(
                padding: EdgeInsets.only(left: prof == null ? 12 : 96, right: 12),
                decoration: BoxDecoration(color: bandeau, borderRadius: BorderRadius.circular(20), border: Border.all(color: Colors.white, width: 3)),
                child: Center(child: FittedBox(fit: BoxFit.scaleDown, child: ruban)),
              ),
            ),
            if (prof case final p?) Positioned(left: 8, width: 96, top: bas + 37 - 116, height: 116, child: FittedBox(alignment: Alignment.bottomCenter, child: Buste(p, hauteur: 116))),
            Positioned(
              left: 13,
              right: 13,
              top: bas + 43,
              bottom: 6,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                FittedBox(fit: BoxFit.scaleDown, child: Text(genre, style: texteCarte.copyWith(fontSize: 15.5, fontWeight: FontWeight.w800, color: sombre))),
                Expanded(
                  child: Row(children: [
                    Container(width: 34, height: 34, decoration: const BoxDecoration(shape: BoxShape.circle, color: Couleurs.or), child: Icon(icone, size: 24, color: Couleurs.encre)),
                    const SizedBox(width: 8),
                    // jamais coupé : un texte plus long s'écrit un peu plus petit
                    Expanded(
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: Alignment.centerLeft,
                        child: SizedBox(
                          width: 229,
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            FittedBox(fit: BoxFit.scaleDown, child: Text(pouvoir, style: titreCarte.copyWith(fontSize: 20))),
                            Text(effet, style: texteCarte.copyWith(fontSize: 15.5, height: 1.08)),
                          ]),
                        ),
                      ),
                    ),
                  ]),
                ),
                Row(children: [
                  for (final (i, (nom, valeur, c)) in forces.indexed) ...[
                    if (i > 0) const SizedBox(width: 6),
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.only(top: 3, bottom: 2),
                        decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), color: c),
                        child: Column(children: [
                          Text('$valeur', style: titreCarte.copyWith(fontSize: 23, height: 1, color: Colors.white)),
                          Text(nom, style: texteCarte.copyWith(fontWeight: FontWeight.w800, fontSize: 12.5, height: 1.15, color: Colors.white)),
                        ]),
                      ),
                    ),
                  ],
                ]),
                const SizedBox(height: 4),
                FittedBox(fit: BoxFit.scaleDown, child: Text(pied, style: texteCarte.copyWith(fontSize: 13, height: 1.15))),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Le nom et le rôle d'un professeur, sur le ruban d'une carte.
Widget nomDuProf(Personnage prof) => Text.rich(
      TextSpan(children: [TextSpan(text: prof.nom, style: titreCarte.copyWith(fontSize: 19, color: Colors.white)), TextSpan(text: '  ${prof.role}', style: texteCarte.copyWith(fontSize: 13.5, fontWeight: FontWeight.w800, color: Colors.white))]),
      maxLines: 1,
    );

/// Les étoiles d'une carte : une en bronze, deux en argent, trois en or.
class EtoilesCarte extends StatelessWidget {
  const EtoilesCarte(this.metal, {super.key});
  final Metal metal;
  @override
  Widget build(BuildContext context) => PastilleCarte(
        couleur: metal.sombre,
        bord: metal.eclat,
        child: Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i <= metal.index; i++) Icon(Icons.star_rounded, size: 18, color: metal.eclat)]),
      );
}

/// Le recto d'une carte de l'album : l'animal ou le Végéfruité d'une leçon, ou le professeur d'une matière.
class RectoCarte extends StatelessWidget {
  const RectoCarte(this.carte, this.metal, {super.key});
  final CarteAlbum carte;
  final Metal metal;

  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(carte.matiere.couleur), m = carte.maitresse, prof = carte.prof;
    return Semantics(
      label: 'Carte ${carte.nom}, ${metal.nom}',
      child: CadreCarte(
        metal: metal,
        couleur: couleur,
        clair: couleurHex(carte.matiere.clair),
        numero: m ? 'C' : carte.numero,
        nom: carte.nom,
        pastille: EtoilesCarte(metal),
        scene: m ? CustomPaint(painter: _Rayons(Couleurs.creme, Color.lerp(couleur, Colors.white, .35)!)) : Image.asset(carte.image, fit: BoxFit.cover, alignment: const Alignment(0, -.85), errorBuilder: (_, _, _) => const SizedBox.shrink()),
        surScene: m ? Positioned(left: 0, right: 0, bottom: 426 - CadreCarte.haut - CadreCarte.hauteur(false), child: Center(child: Buste(prof, hauteur: 184, part: .52))) : null,
        prof: m ? null : prof,
        ruban: m ? Text(prof.role, style: titreCarte.copyWith(fontSize: 21, color: Colors.white)) : nomDuProf(prof),
        genre: '${carte.espece} · ${carte.matiere.titre}',
        pouvoir: m ? carte.espece : carte.pouvoir,
        effet: carte.effet,
        forces: carte.forcesEn(metal),
        pied: m ? carte.lecon : 'Leçon ${carte.numero} · ${carte.lecon}',
      ),
    );
  }
}

class PastilleCarte extends StatelessWidget {
  const PastilleCarte({super.key, required this.child, required this.bord, required this.couleur});
  final Widget child;
  final Color bord, couleur;
  @override
  Widget build(BuildContext context) => Container(
        height: 28,
        constraints: const BoxConstraints(minWidth: 28),
        padding: const EdgeInsets.symmetric(horizontal: 7),
        decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(14), border: Border.all(color: bord, width: 2), boxShadow: const [BoxShadow(color: Colors.black38, blurRadius: 4, offset: Offset(0, 1))]),
        child: Center(widthFactor: 1, child: child),
      );
}

/// Un ruban aux bouts repliés, avec un texte au milieu.
class Ruban extends StatelessWidget {
  const Ruban(this.texte, {super.key, required this.couleur, required this.bord, required this.taille});
  final String texte;
  final Color couleur;
  final Metal bord;
  final double taille;
  @override
  Widget build(BuildContext context) => CustomPaint(
        painter: _Ruban(couleur, bord),
        child: Padding(
          padding: EdgeInsets.fromLTRB(taille * 1.35, 0, taille * 1.35, taille * .24),
          child: Center(child: FittedBox(fit: BoxFit.scaleDown, child: Text(texte, style: titreCarte.copyWith(fontSize: taille, color: Colors.white, shadows: const [Shadow(color: Colors.black45, blurRadius: 3, offset: Offset(0, 1))])))),
        ),
      );
}

class _Ruban extends CustomPainter {
  const _Ruban(this.couleur, this.metal);
  final Color couleur;
  final Metal metal;
  @override
  void paint(Canvas canvas, Size s) {
    final pli = s.height * .16, h = s.height - pli, bout = h * .72;
    final fonce = Color.lerp(couleur, Colors.black, .3)!;
    for (final g in [true, false]) {
      double x(double v) => g ? v : s.width - v;
      canvas
        ..drawPath(Path()..addPolygon([Offset(x(0), pli), Offset(x(bout + 6), pli), Offset(x(bout + 6), s.height), Offset(x(0), s.height), Offset(x(bout * .42), pli + h / 2)], true), Paint()..color = fonce)
        ..drawPath(Path()..addPolygon([Offset(x(bout - 6), h), Offset(x(bout + 6), h), Offset(x(bout + 6), s.height)], true), Paint()..color = Color.lerp(couleur, Colors.black, .55)!);
    }
    final corps = RRect.fromRectAndRadius(Rect.fromLTWH(bout - 6, 0, s.width - 2 * (bout - 6), h), const Radius.circular(5));
    canvas
      ..drawRRect(corps.shift(const Offset(0, 3)), Paint()
        ..color = const Color(0x59000000)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3))
      ..drawRRect(corps, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(couleur, Colors.white, .16)!, couleur, Color.lerp(couleur, Colors.black, .14)!]).createShader(corps.outerRect))
      ..drawRRect(corps.deflate(1.2), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2
        ..shader = reflet(metal).createShader(corps.outerRect));
  }

  @override
  bool shouldRepaint(_Ruban a) => a.couleur != couleur || a.metal != metal;
}

/// La couleur de la matière en haut de la carte, qui finit en vague sur le papier crème.
class _Vague extends CustomPainter {
  const _Vague(this.couleur, this.clair);
  final Color couleur, clair;
  @override
  void paint(Canvas canvas, Size s) {
    Path vague(double y) => Path()
      ..lineTo(0, y)
      ..quadraticBezierTo(s.width * .25, y + 26, s.width * .5, y)
      ..quadraticBezierTo(s.width * .75, y - 26, s.width, y)
      ..lineTo(s.width, 0)
      ..close();
    canvas
      ..drawPath(vague(168), Paint()..color = clair)
      ..drawPath(vague(146), Paint()..color = couleur);
  }

  @override
  bool shouldRepaint(_Vague a) => a.couleur != couleur || a.clair != clair;
}

/// Un semis régulier de petites feuilles ou de petites fleurs.
void semis(Canvas canvas, Rect r, Collection c, Color couleur, double pas) {
  final encre = Paint()..color = couleur;
  var rang = 0;
  for (var y = r.top + pas * .3; y < r.bottom + pas; y += pas * .72, rang++) {
    for (var x = r.left + (rang.isEven ? pas * .25 : pas * .75); x < r.right + pas; x += pas) {
      canvas
        ..save()
        ..translate(x, y)
        ..rotate(rang * .9 + x * .05);
      final t = pas * .17;
      if (c == Collection.vege) {
        for (var k = 0; k < 5; k++) {
          canvas.drawCircle(Offset(t * .75 * cos(k * 2 * pi / 5), t * .75 * sin(k * 2 * pi / 5)), t * .5, encre);
        }
      } else {
        canvas.drawPath(Path()
          ..moveTo(0, -t * 1.3)
          ..quadraticBezierTo(t * 1.2, 0, 0, t * 1.3)
          ..quadraticBezierTo(-t * 1.2, 0, 0, -t * 1.3), encre);
      }
      canvas.restore();
    }
  }
}

/// Des rayons de lumière autour du centre.
class _Rayons extends CustomPainter {
  const _Rayons(this.clair, this.fonce);
  final Color clair, fonce;
  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero), r = s.longestSide;
    canvas
      ..clipRect(Offset.zero & s)
      ..drawRect(Offset.zero & s, Paint()..shader = RadialGradient(colors: [clair, fonce]).createShader(Rect.fromCircle(center: c, radius: r * .62)));
    for (var i = 0; i < 16; i++) {
      final a = i * pi / 8;
      canvas.drawPath(Path()..addPolygon([c, c + Offset(cos(a), sin(a)) * r, c + Offset(cos(a + .2), sin(a + .2)) * r], true), Paint()..color = const Color(0x2EFFFFFF));
    }
  }

  @override
  bool shouldRepaint(_Rayons a) => a.clair != clair || a.fonce != fonce;
}

void etoile(Canvas canvas, Offset c, double r, Paint p) => canvas.drawPath(
    Path()
      ..moveTo(c.dx, c.dy - r)
      ..quadraticBezierTo(c.dx, c.dy, c.dx + r, c.dy)
      ..quadraticBezierTo(c.dx, c.dy, c.dx, c.dy + r)
      ..quadraticBezierTo(c.dx, c.dy, c.dx - r, c.dy)
      ..quadraticBezierTo(c.dx, c.dy, c.dx, c.dy - r),
    p);

/// Les cartes d'argent et d'or brillent : un voile de lumière et des éclats sur l'image.
class Paillettes extends CustomPainter {
  const Paillettes(this.metal);
  final Metal metal;
  @override
  void paint(Canvas canvas, Size s) {
    final or = metal == Metal.or;
    canvas.clipRect(Offset.zero & s);
    for (final (x, l) in [(-.05, .13), (.13, .04), if (or) (.62, .1), if (or) (.77, .03)]) {
      canvas.drawPath(
          Path()..addPolygon([Offset((x + .3) * s.width, 0), Offset((x + .3 + l) * s.width, 0), Offset((x + l) * s.width, s.height), Offset(x * s.width, s.height)], true),
          Paint()..color = Colors.white.withValues(alpha: or ? .13 : .1));
    }
    final p = Paint()..color = (or ? const Color(0xFFFFF3B8) : Colors.white).withValues(alpha: .9);
    for (final (x, y, r) in [(.08, .3, 7.0), (.93, .27, 9.0), (.9, .62, 6.0), if (or) ...[(.06, .62, 9.0), (.2, .14, 5.0), (.72, .1, 6.0), (.95, .45, 5.0)]]) {
      etoile(canvas, Offset(x * s.width, y * s.height), r, p);
    }
  }

  @override
  bool shouldRepaint(Paillettes a) => a.metal != metal;
}

class _FondVerso extends CustomPainter {
  const _FondVerso(this.collection);
  final Collection collection;
  @override
  void paint(Canvas canvas, Size s) {
    canvas.clipRect(Offset.zero & s);
    semis(canvas, Offset.zero & s, collection, const Color(0x24FFFFFF), 42);
    final c = Offset(s.width / 2, 214);
    for (var i = 0; i < 20; i++) {
      final a = i * pi / 10;
      canvas.drawPath(Path()..addPolygon([c, c + Offset(cos(a), sin(a)) * 170, c + Offset(cos(a + .16), sin(a + .16)) * 170], true), Paint()..color = const Color(0x1FFFFFFF));
    }
  }

  @override
  bool shouldRepaint(_FondVerso a) => a.collection != collection;
}

/// Le cadre commun des dos : or poli, couleur de la collection, semis de feuilles ou de fleurs.
class _CadreDos extends StatelessWidget {
  const _CadreDos(this.collection, {required this.child});
  final Collection collection;
  final Widget child;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(9),
          decoration: BoxDecoration(gradient: reflet(Metal.or), borderRadius: BorderRadius.circular(28), border: Border.all(color: Metal.or.sombre, width: 1.5)),
          child: Container(
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), gradient: RadialGradient(radius: .95, colors: [collection.vif, collection.couleur])),
            child: CustomPaint(painter: _FondVerso(collection), child: child),
          ),
        ),
      );
}

/// Le verso, le même pour toute une collection : Riko au milieu de ses profs, et la règle du jeu.
class VersoCarte extends StatelessWidget {
  const VersoCarte([this.collection = Collection.foret, Key? key]) : super(key: key);
  final Collection collection;
  @override
  Widget build(BuildContext context) {
    final vege = collection == Collection.vege;
    const rond = 244.0, tete = 50.0;
    return _CadreDos(
      collection,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 12, 12, 12),
        child: Column(children: [
          Text(vege ? 'Les Végéfruités de' : 'Les cartes de', style: titreCarte.copyWith(fontSize: 18, color: const Color(0xFFFFE28A))),
          Text('Riko', style: titreCarte.copyWith(fontSize: 40, height: .95, color: Colors.white)),
          const Spacer(),
          SizedBox.square(
            dimension: rond,
            child: Stack(alignment: Alignment.center, children: [
              for (final (i, id) in collection.equipe.indexed)
                Transform.translate(
                  offset: Offset.fromDirection(i * 2 * pi / collection.equipe.length - pi / 2, (rond - tete) / 2),
                  child: TeteRonde(Equipe.de(id), taille: tete),
                ),
              TeteRonde(Equipe.de('riko'), taille: 134, reflets: reflet(Metal.or)),
            ]),
          ),
          const Spacer(),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
            decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(16)),
            child: Text(
              maxLines: 4,
              'Chacun retourne une carte. Choisis une force : la plus haute gagne la manche. Un pouvoir par manche !',
              textAlign: TextAlign.center,
              style: texteCarte.copyWith(fontSize: 13.5, height: 1.2),
            ),
          ),
        ]),
      ),
    );
  }
}

/// Une ligne du dos d'une carte : une pastille, un titre et l'information.
class LigneFiche extends StatelessWidget {
  const LigneFiche(this.titre, this.texte, this.icone, this.couleur, {super.key, this.taille = 13});
  final String titre, texte;
  final IconData icone;
  final Color couleur;
  final double taille;
  @override
  Widget build(BuildContext context) => Padding(
        padding: EdgeInsets.symmetric(vertical: taille * .2),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Container(width: taille * 1.7, height: taille * 1.7, decoration: BoxDecoration(color: couleur, shape: BoxShape.circle), child: Icon(icone, size: taille * 1.15, color: Colors.white)),
          SizedBox(width: taille * .55),
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(top: taille * .12),
              child: Text.rich(TextSpan(children: [TextSpan(text: '$titre  ', style: titreCarte.copyWith(fontSize: taille, color: couleur)), TextSpan(text: texte)]), style: texteCarte.copyWith(fontSize: taille, height: 1.18)),
            ),
          ),
        ]),
      );
}

/// Le dos d'une carte gagnée : le prof de la matière raconte l'animal, le fruit ou le légume.
class VersoFiche extends StatelessWidget {
  const VersoFiche(this.carte, {super.key});
  final CarteAlbum carte;
  @override
  Widget build(BuildContext context) {
    if (carte.fiche.isEmpty) return VersoCarte(carte.collection);
    final prof = carte.prof;
    return _CadreDos(
      carte.collection,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(10, 8, 10, 8),
        child: Column(children: [
          SizedBox(
            height: 88,
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              SizedBox(width: 92, height: 88, child: FittedBox(alignment: Alignment.bottomCenter, child: Buste(prof, hauteur: 88, part: .5))),
              const SizedBox(width: 8),
              Expanded(
                child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                  FittedBox(fit: BoxFit.scaleDown, child: Text('${prof.nom} raconte', style: titreCarte.copyWith(fontSize: 16, color: const Color(0xFFFFE28A)))),
                  FittedBox(fit: BoxFit.scaleDown, child: Text(carte.espece, style: titreCarte.copyWith(fontSize: 30, color: Colors.white))),
                ]),
              ),
            ]),
          ),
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
                    for (final (i, (t, icone)) in carte.collection.rubriques.indexed) LigneFiche(t, carte.fiche[i], icone, i == 4 ? const Color(0xFFB45F06) : carte.collection.couleur, taille: 17.5),
                  ]),
                ),
              ),
            ),
          ),
          const SizedBox(height: 6),
          Text('Chacun retourne une carte et choisit une force : la plus haute gagne !', textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 12, height: 1.15, color: Colors.white)),
        ]),
      ),
    );
  }
}

/// Un diplôme montré dans l'application, avec une ombre de papier.
class FeuilleAffichee extends StatelessWidget {
  const FeuilleAffichee(this.feuille, {super.key});
  final FeuilleDiplome feuille;
  @override
  Widget build(BuildContext context) => DecoratedBox(decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))]), child: feuille);
}

/// Le tampon d'une leçon : un rond en pointillés tant qu'il est à gagner, puis un vrai coup de tampon à l'encre du métal.
class Tampon extends StatelessWidget {
  const Tampon(this.metal, {super.key, this.taille = 70, this.mot = 'GAGNÉE'});
  final Metal? metal;
  final double taille;
  final String mot;

  @override
  Widget build(BuildContext context) {
    final m = metal;
    final encre = m == null ? const Color(0xFF7A7062) : Color.lerp(m.sombre, m.couleur, .25)!;
    return Semantics(
      label: m == null ? 'Tampon à gagner' : 'Tampon gagné, ${m.nom.toLowerCase()}',
      excludeSemantics: true,
      child: SizedBox.square(
        dimension: taille,
        child: Transform.rotate(
          angle: m == null ? 0 : -.22,
          child: CustomPaint(
            painter: _Encre(encre, m),
            child: FittedBox(
              child: SizedBox(
                width: 100,
                height: 100,
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                  if (m == null) ...[
                    Icon(Icons.approval_rounded, size: 34, color: encre),
                    Text('À GAGNER', style: titreCarte.copyWith(fontSize: 15, height: 1.1, color: encre)),
                  ] else ...[
                    Text(m.nom.toUpperCase(), style: titreCarte.copyWith(fontSize: 13, height: 1.1, letterSpacing: 1, color: encre)),
                    Container(
                      width: 88,
                      margin: const EdgeInsets.symmetric(vertical: 2),
                      alignment: Alignment.center,
                      decoration: BoxDecoration(color: encre, borderRadius: BorderRadius.circular(4)),
                      child: FittedBox(fit: BoxFit.scaleDown, child: Text(mot, style: titreCarte.copyWith(fontSize: 19, height: 1.3, letterSpacing: .5, color: Colors.white))),
                    ),
                    Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i < 3; i++) Icon(i <= m.index ? Icons.star_rounded : Icons.star_outline_rounded, size: 18, color: encre)]),
                  ],
                ]),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Encre extends CustomPainter {
  const _Encre(this.encre, this.metal);
  final Color encre;
  final Metal? metal;
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero), r = size.shortestSide / 2;
    final trait = Paint()
      ..style = PaintingStyle.stroke
      ..color = encre;
    if (metal == null) {
      canvas.drawCircle(c, r, Paint()..color = const Color(0xF2FFFFFF));
      trait.strokeWidth = r * .07;
      for (var i = 0; i < 18; i++) {
        canvas.drawArc(Rect.fromCircle(center: c, radius: r * .93), i * pi / 9, pi / 15, false, trait);
      }
      return;
    }
    // le bord dentelé, puis deux cercles d'encre
    final bord = Path();
    for (var i = 0; i <= 48; i++) {
      final a = i * pi / 24, d = r * (i.isEven ? 1 : .93);
      final p = c + Offset(cos(a) * d, sin(a) * d);
      i == 0 ? bord.moveTo(p.dx, p.dy) : bord.lineTo(p.dx, p.dy);
    }
    canvas.drawPath(bord, Paint()..color = encre);
    canvas.drawCircle(c, r * .87, Paint()..color = Color.lerp(metal!.eclat, Colors.white, .45)!);
    trait.strokeWidth = r * .03;
    canvas.drawCircle(c, r * .79, trait);
  }

  @override
  bool shouldRepaint(_Encre old) => old.encre != encre || old.metal != metal;
}

/// Une carte pas encore gagnée : son ombre, et la leçon qui la donne.
class CarteAGagner extends StatelessWidget {
  const CarteAGagner(this.carte, {super.key});
  final CarteAlbum carte;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(carte.matiere.couleur), clair = couleurHex(carte.matiere.clair);
    return ALEchelle(
      child: Container(
        clipBehavior: Clip.antiAlias,
        foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(28), border: Border.all(color: Color.lerp(couleur, Colors.white, .45)!, width: 8)),
        decoration: BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.circular(28)),
        child: Column(children: [
          // le prof de la matière attend, avec le cadenas
          Container(
            height: 226,
            width: double.infinity,
            color: clair,
            child: Stack(alignment: Alignment.bottomCenter, children: [
              Positioned(left: 0, right: 0, bottom: 0, child: Center(child: Buste(carte.prof, hauteur: 206))),
              Positioned(right: 26, bottom: 14, child: Container(width: 74, height: 74, decoration: BoxDecoration(color: Color.lerp(couleur, Colors.black, .14), shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 5)), child: const Icon(Icons.lock_rounded, size: 40, color: Colors.white))),
            ]),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 14),
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                FittedBox(fit: BoxFit.scaleDown, child: Text(carte.maitresse ? 'Toute la matière' : 'Leçon ${carte.numero}', style: titreCarte.copyWith(fontSize: 36, color: Color.lerp(couleur, Colors.black, .2)))),
                const SizedBox(height: 6),
                Text(carte.maitresse ? carte.matiere.titre : carte.lecon, textAlign: TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis, style: titreCarte.copyWith(fontSize: 26, height: 1.1)),
              ]),
            ),
          ),
        ]),
      ),
    );
  }
}

/// Taille de dessin d'un diplôme : une feuille A4 couchée.
const tailleDiplome = Size(1123, 794);

/// Un diplôme à imprimer : celui d'une matière, ou le grand diplôme avec le score total.
class FeuilleDiplome extends StatelessWidget {
  const FeuilleDiplome({super.key, required this.titre, required this.surnom, required this.texte, required this.metal, required this.date, this.couleur = Couleurs.sapin, this.pose = 'eleve-trophee', this.mentions = const [], this.joueurs = const []});
  FeuilleDiplome.matiere(DiplomeMatiere d, {super.key, required this.surnom, required this.date, this.joueurs = const []})
      : titre = d.matiere.titre,
        texte = 'a complété son équipe : ${d.lecons} leçon${d.lecons > 1 ? 's' : ''} terminée${d.lecons > 1 ? 's' : ''}.',
        metal = d.metal,
        couleur = couleurHex(d.matiere.couleur),
        pose = 'eleve-trophee',
        mentions = [('Note', d.note), ('Étoiles', '${d.etoiles} / ${d.lecons * 3}')];

  /// [titre] : ce qui est écrit sur le ruban.
  final String titre, surnom, texte, pose;
  final List<(String, String)> mentions;

  /// Les images de quelques joueurs de l'équipe.
  final List<String> joueurs;
  final Metal metal;
  final Color couleur;

  /// Sans date : une ligne pour l'écrire au stylo.
  final DateTime? date;

  static const _mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  @override
  Widget build(BuildContext context) {
    final petit = texteCarte.copyWith(fontSize: 21);
    return AspectRatio(
      aspectRatio: tailleDiplome.aspectRatio,
      child: FittedBox(
        child: SizedBox.fromSize(
          size: tailleDiplome,
          child: MediaQuery(
            data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
            child: CustomPaint(
              painter: _Parchemin(couleur, metal),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(58, 54, 66, 50),
                child: Row(children: [
                  SizedBox(
                    width: 318,
                    child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Image.asset('assets/renardeau/renardeau-$pose.webp', height: 430, fit: BoxFit.contain),
                      const SizedBox(height: 4),
                      SizedBox(width: 168, height: 196, child: CustomPaint(painter: _Sceau(metal, couleur), child: Padding(padding: const EdgeInsets.only(bottom: 44), child: Center(child: Column(mainAxisSize: MainAxisSize.min, children: [
                        Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i <= metal.index; i++) Icon(Icons.star_rounded, size: 26, color: metal.sombre)]),
                        Text(metal.nom, style: titreCarte.copyWith(fontSize: 32, color: metal.sombre)),
                      ]))))),
                    ]),
                  ),
                  const SizedBox(width: 28),
                  Expanded(
                    child: Column(children: [
                      const Spacer(flex: 2),
                      Text('DIPLÔME', style: titreCarte.copyWith(fontSize: 82, height: .95, letterSpacing: 10, color: couleur)),
                      const SizedBox(height: 8),
                      SizedBox(height: 70, width: 620, child: Ruban(titre, couleur: couleur, bord: metal, taille: 38)),
                      const SizedBox(height: 14),
                      Text('Riko félicite', style: petit),
                      // sans surnom : une ligne pour l'écrire au stylo
                      if (surnom.isEmpty)
                        const SizedBox(height: 74)
                      else
                        SizedBox(height: 88, child: FittedBox(child: Text(surnom, style: titreCarte.copyWith(fontSize: 80, color: Couleurs.orange)))),
                      Container(height: 4, width: 440, decoration: BoxDecoration(borderRadius: BorderRadius.circular(2), gradient: reflet(metal))),
                      const SizedBox(height: 12),
                      FittedBox(fit: BoxFit.scaleDown, child: Text('qui $texte', style: petit.copyWith(fontSize: 24))),
                      if (joueurs.isNotEmpty) ...[
                        const SizedBox(height: 12),
                        Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                          for (final j in joueurs.take(6))
                            Container(
                              width: 74,
                              height: 74,
                              margin: const EdgeInsets.symmetric(horizontal: 5),
                              padding: const EdgeInsets.all(5),
                              decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(metal)),
                              child: ClipOval(child: Image.asset(j, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.papier))),
                            ),
                        ]),
                      ],
                      const SizedBox(height: 14),
                      FittedBox(fit: BoxFit.scaleDown, child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                        for (final (nom, valeur) in mentions)
                          Container(
                            margin: const EdgeInsets.symmetric(horizontal: 8),
                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 5),
                            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: metal.couleur, width: 3)),
                            child: Row(mainAxisSize: MainAxisSize.min, children: [
                              Text('$nom  ', style: petit.copyWith(fontSize: 19)),
                              Text(valeur, style: titreCarte.copyWith(fontSize: 32, color: couleur)),
                            ]),
                          ),
                      ])),
                      const Spacer(flex: 3),
                      Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                        Expanded(child: Text(switch (date) { final d? => 'Le ${d.day == 1 ? '1er' : d.day} ${_mois[d.month - 1]} ${d.year}', _ => 'Le ....................' }, style: petit.copyWith(fontSize: 18))),
                        Column(children: [
                          Container(width: 230, height: 44, decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Couleurs.encre, width: 1.5)))),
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

/// Le papier du diplôme : cadre de la matière, filet de métal, rayons derrière Renardeau, coins ornés.
class _Parchemin extends CustomPainter {
  const _Parchemin(this.couleur, this.metal);
  final Color couleur;
  final Metal metal;
  @override
  void paint(Canvas canvas, Size s) {
    final tout = Offset.zero & s;
    canvas
      ..clipRect(tout)
      ..drawRect(tout, Paint()..shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color.lerp(couleur, Colors.white, .1)!, couleur, Color.lerp(couleur, Colors.black, .3)!]).createShader(tout));
    semis(canvas, tout, Collection.foret, const Color(0x24FFFFFF), 34);
    final papier = RRect.fromRectAndRadius(tout.deflate(26), const Radius.circular(20));
    canvas
      ..drawRRect(papier.inflate(7), Paint()..shader = reflet(metal).createShader(tout))
      ..drawRRect(papier, Paint()..shader = const RadialGradient(radius: .8, colors: [Color(0xFFFFFEFA), Color(0xFFFFF4DC)]).createShader(tout))
      ..save()
      ..clipRRect(papier);
    // le soleil derrière Renardeau
    const c = Offset(219, 302);
    for (var i = 0; i < 24; i++) {
      final a = i * pi / 12;
      canvas.drawPath(
          Path()..addPolygon([c, c + Offset(cos(a), sin(a)) * 420, c + Offset(cos(a + .13), sin(a + .13)) * 420], true),
          Paint()..shader = RadialGradient(colors: [metal.eclat.withValues(alpha: .95), metal.eclat.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: c, radius: 400)));
    }
    canvas
      ..drawCircle(c, 162, Paint()..color = metal.eclat.withValues(alpha: .75))
      ..drawCircle(c, 162, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 4
        ..color = metal.couleur.withValues(alpha: .7))
      ..restore();
    final filet = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..color = metal.couleur;
    // un filet aux coins rentrants, et une fleur de métal dans chaque coin
    final r = tout.deflate(40);
    const e = 34.0;
    canvas.drawPath(
        Path()
          ..moveTo(r.left + e, r.top)
          ..lineTo(r.right - e, r.top)
          ..arcToPoint(Offset(r.right, r.top + e), radius: const Radius.circular(e), clockwise: false)
          ..lineTo(r.right, r.bottom - e)
          ..arcToPoint(Offset(r.right - e, r.bottom), radius: const Radius.circular(e), clockwise: false)
          ..lineTo(r.left + e, r.bottom)
          ..arcToPoint(Offset(r.left, r.bottom - e), radius: const Radius.circular(e), clockwise: false)
          ..lineTo(r.left, r.top + e)
          ..arcToPoint(Offset(r.left + e, r.top), radius: const Radius.circular(e), clockwise: false),
        filet);
    for (final o in [r.topLeft + const Offset(7, 7), r.topRight + const Offset(-7, 7), r.bottomLeft + const Offset(7, -7), r.bottomRight + const Offset(-7, -7)]) {
      etoile(canvas, o, 17, Paint()..color = metal.couleur);
      canvas.drawCircle(o, 4.5, Paint()..color = couleur);
    }
  }

  @override
  bool shouldRepaint(_Parchemin a) => a.couleur != couleur || a.metal != metal;
}

/// Le sceau de métal dentelé, avec ses deux rubans.
class _Sceau extends CustomPainter {
  const _Sceau(this.metal, this.couleur);
  final Metal metal;
  final Color couleur;
  @override
  void paint(Canvas canvas, Size s) {
    final r = s.width / 2 - 6, c = Offset(s.width / 2, r + 6);
    for (final g in [-1.0, 1.0]) {
      canvas.drawPath(
          Path()..addPolygon([c + Offset(g * 6, r * .5), c + Offset(g * 52, r * .4), c + Offset(g * 60, s.height - c.dy), c + Offset(g * 38, s.height - c.dy - 16), c + Offset(g * 18, s.height - c.dy)], true),
          Paint()..color = g < 0 ? couleur : Color.lerp(couleur, Colors.black, .18)!);
    }
    final bord = Path();
    for (var i = 0; i < 48; i++) {
      final a = i * pi / 24, d = i.isEven ? r : r * .9;
      final p = c + Offset(cos(a), sin(a)) * d;
      i == 0 ? bord.moveTo(p.dx, p.dy) : bord.lineTo(p.dx, p.dy);
    }
    bord.close();
    final zone = Rect.fromCircle(center: c, radius: r);
    canvas
      ..drawCircle(c + const Offset(0, 5), r * .95, Paint()
        ..color = const Color(0x4D000000)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5))
      ..drawPath(bord, Paint()..shader = reflet(metal).createShader(zone))
      ..drawCircle(c, r * .78, Paint()..shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [metal.eclat, Color.lerp(metal.eclat, metal.couleur, .45)!]).createShader(zone))
      ..drawCircle(c, r * .78, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..color = metal.sombre);
  }

  @override
  bool shouldRepaint(_Sceau a) => a.metal != metal || a.couleur != couleur;
}

/// La lumière qui passe sur une carte, et les étincelles autour. [v] va de 0 à 1.
class EclatCarte extends CustomPainter {
  const EclatCarte(this.v, this.couleur);
  final double v;
  final Color couleur;
  @override
  void paint(Canvas canvas, Size s) {
    if (v <= 0 || v >= 1) return;
    final carte = RRect.fromRectAndRadius(Offset.zero & s, Radius.circular(s.width * .07));
    final x = (v * 2.2 - .6) * s.width, l = s.width * .22;
    canvas
      ..save()
      ..clipRRect(carte)
      ..drawPath(
          Path()..addPolygon([Offset(x, 0), Offset(x + l, 0), Offset(x + l - s.width * .4, s.height), Offset(x - s.width * .4, s.height)], true),
          Paint()
            ..color = Colors.white.withValues(alpha: .5)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 9))
      ..restore();
    final t = Curves.easeOut.transform(v);
    for (var i = 0; i < 14; i++) {
      final a = i * 2 * pi / 14 + .2, d = .42 + .2 * t + (i.isEven ? .05 : 0);
      etoile(canvas, s.center(Offset.zero) + Offset(cos(a) * s.width * d * 1.25, sin(a) * s.height * d), (i.isEven ? 15 : 9) * sin(v * pi) * s.width / 300, Paint()..color = couleur);
    }
  }

  @override
  bool shouldRepaint(EclatCarte a) => a.v != v;
}

/// Les feuilles de diplôme d'un album, à la date du jour.
extension FeuillesAlbum on Album {
  FeuilleDiplome feuille(DiplomeMatiere d) => FeuilleDiplome.matiere(d, surnom: progres.surnom, date: Progres.maintenant(), joueurs: _joueurs(cartes(contenu.salles.firstWhere((s) => s.id == d.matiere.id))));

  /// Six joueurs, les plus précieux d'abord.
  static List<String> _joueurs(List<(CarteAlbum, Metal?)> cartes) {
    final l = [for (final c in cartes) if (c.$2 != null && !c.$1.maitresse) c]..sort((x, y) => y.$2!.index.compareTo(x.$2!.index));
    return [for (final c in l.take(6)) c.$1.image];
  }

  /// Le grand diplôme, toujours disponible : le score total Renardeau.
  FeuilleDiplome get grandDiplome => FeuilleDiplome(
        titre: 'École de Riko',
        joueurs: _joueurs(gagnees),
        surnom: progres.surnom,
        texte: 'a gagné ${gagnees.length} carte${gagnees.length > 1 ? 's' : ''} et terminé ${progres.terminees} leçon${progres.terminees > 1 ? 's' : ''}.',
        metal: score >= 6000 ? Metal.or : (score >= 1500 ? Metal.argent : Metal.bronze),
        mentions: [('Score total', '$score points')],
        date: Progres.maintenant(),
      );
}
