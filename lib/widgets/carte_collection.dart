import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/progres.dart';
import 'communs.dart';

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

/// Le recto : le personnage en grand, son nom sur un ruban, son pouvoir et ses trois forces, dans un cadre de bronze,
/// d'argent ou d'or.
class RectoCarte extends StatelessWidget {
  const RectoCarte(this.carte, this.metal, {super.key});
  final CarteAlbum carte;
  final Metal metal;

  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(carte.matiere.couleur), clair = couleurHex(carte.matiere.clair);
    final sombre = Color.lerp(couleur, Colors.black, .35)!;
    final fond = carte.collection == Collection.vege ? const Color(0xFFFFF2F8) : Color.lerp(clair, Colors.white, .5)!;
    return Semantics(
      label: 'Carte ${carte.nom}, ${metal.nom}',
      child: ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), gradient: reflet(metal), border: Border.all(color: metal.sombre, width: 1.5)),
          child: Container(
            clipBehavior: Clip.antiAlias,
            foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: metal.sombre, width: 2)),
            decoration: BoxDecoration(color: fond, borderRadius: BorderRadius.circular(14)),
            child: Stack(children: [
              // l'image, bord à bord
              Positioned(
                left: 0,
                right: 0,
                top: 0,
                height: 262,
                child: Stack(fit: StackFit.expand, children: [
                  if (carte.maitresse) ...[
                    CustomPaint(painter: _Rayons(metal.eclat, couleur)),
                    Padding(padding: const EdgeInsets.fromLTRB(20, 26, 20, 20), child: Image.asset(carte.image, fit: BoxFit.contain)),
                  ] else
                    Image.asset(carte.image, fit: BoxFit.cover, alignment: const Alignment(0, -.4), errorBuilder: (_, _, _) => ColoredBox(color: couleur, child: const Padding(padding: EdgeInsets.all(30), child: Renardeau('applaudit')))),
                  if (metal != Metal.bronze) CustomPaint(painter: Paillettes(metal)),
                ]),
              ),
              Positioned.fill(child: CustomPaint(painter: _Volet(fond, metal, carte.collection))),
              // le numéro de la leçon et les étoiles
              Positioned(left: 9, top: 9, child: PastilleCarte(couleur: sombre, bord: metal.eclat, child: Text(carte.maitresse ? 'C' : carte.numero, style: titreCarte.copyWith(fontSize: 16, color: Colors.white)))),
              Positioned(
                right: 9,
                top: 9,
                child: PastilleCarte(
                  couleur: metal.sombre,
                  bord: metal.eclat,
                  child: Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i <= metal.index; i++) Icon(Icons.star_rounded, size: 20, color: metal.eclat)]),
                ),
              ),
              Positioned(left: 10, right: 10, top: 218, height: 42, child: Ruban(carte.nom, couleur: couleur, bord: metal, taille: 25)),
              Positioned(
                left: 14,
                right: 14,
                top: 262,
                bottom: 6,
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  FittedBox(fit: BoxFit.scaleDown, child: Text('${carte.espece} · ${carte.matiere.titre}', style: texteCarte.copyWith(fontSize: 12.5, fontWeight: FontWeight.w800, color: sombre))),
                  Expanded(
                    child: Row(children: [
                      Container(width: 34, height: 34, decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(metal), border: Border.all(color: metal.sombre)), child: Icon(Icons.flash_on_rounded, size: 24, color: metal.sombre)),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                          FittedBox(fit: BoxFit.scaleDown, child: Text(carte.pouvoir, style: titreCarte.copyWith(fontSize: 18))),
                          Text(carte.effet, maxLines: 2, overflow: TextOverflow.ellipsis, style: texteCarte.copyWith(fontSize: 12.5, height: 1.1)),
                        ]),
                      ),
                    ]),
                  ),
                  Row(children: [
                    for (final (i, (nom, valeur, c)) in carte.forcesEn(metal).indexed) ...[
                      if (i > 0) const SizedBox(width: 6),
                      Expanded(
                        child: Container(
                          padding: const EdgeInsets.only(top: 2, bottom: 1),
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: Color.lerp(c, Colors.black, .25)!, width: 1.5),
                            gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(c, Colors.white, .12)!, Color.lerp(c, Colors.black, .12)!]),
                          ),
                          child: Column(children: [
                            Text('$valeur', style: titreCarte.copyWith(fontSize: 23, height: 1, color: Colors.white)),
                            Text(nom, style: texteCarte.copyWith(fontWeight: FontWeight.w800, fontSize: 10.5, height: 1.15, color: Colors.white)),
                          ]),
                        ),
                      ),
                    ],
                  ]),
                  const SizedBox(height: 4),
                  Text(
                    carte.maitresse ? carte.lecon : 'Leçon ${carte.numero} · ${carte.lecon}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                    style: texteCarte.copyWith(fontSize: 10.5),
                  ),
                ]),
              ),
            ]),
          ),
        ),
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

/// Le bas de la carte, arrondi sous l'image, avec un semis de feuilles (forêt) ou de fleurs (Végéfruités).
class _Volet extends CustomPainter {
  const _Volet(this.fond, this.metal, this.collection);
  final Color fond;
  final Metal metal;
  final Collection collection;
  @override
  void paint(Canvas canvas, Size s) {
    final p = Path()
      ..moveTo(0, 232)
      ..quadraticBezierTo(s.width / 2, 254, s.width, 232)
      ..lineTo(s.width, s.height)
      ..lineTo(0, s.height)
      ..close();
    canvas
      ..drawPath(p, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.white, fond]).createShader(Rect.fromLTWH(0, 232, s.width, s.height - 232)))
      ..drawPath(
          Path()
            ..moveTo(0, 232)
            ..quadraticBezierTo(s.width / 2, 254, s.width, 232),
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 4
            ..shader = reflet(metal).createShader(Rect.fromLTWH(0, 220, s.width, 40)))
      ..save()
      ..clipPath(p);
    semis(canvas, Rect.fromLTWH(0, 262, s.width, s.height - 262), collection, collection == Collection.vege ? const Color(0x24D6588F) : const Color(0x1A2E7D5B), 46);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Volet a) => a.metal != metal || a.fond != fond || a.collection != collection;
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

/// Le verso, le même pour toute une collection : la règle du jeu tient dessus.
class VersoCarte extends StatelessWidget {
  const VersoCarte([this.collection = Collection.foret, Key? key]) : super(key: key);
  final Collection collection;
  @override
  Widget build(BuildContext context) {
    final vege = collection == Collection.vege;
    return ALEchelle(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(gradient: reflet(Metal.or), borderRadius: BorderRadius.circular(22), border: Border.all(color: Metal.or.sombre, width: 1.5)),
        child: Container(
          clipBehavior: Clip.antiAlias,
          foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: Metal.or.sombre, width: 2)),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            gradient: RadialGradient(radius: .95, colors: vege ? const [Color(0xFFD9669B), Color(0xFF7B2F6B)] : const [Color(0xFF3E9A72), Color(0xFF123F2E)]),
          ),
          child: CustomPaint(
            painter: _FondVerso(collection),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 16, 14, 12),
              child: Column(children: [
                Text(vege ? 'Les Végéfruités de' : 'Les cartes de', style: titreCarte.copyWith(fontSize: 19, color: const Color(0xFFFFE28A))),
                Text('Renardeau', style: titreCarte.copyWith(fontSize: 42, color: Colors.white, shadows: const [Shadow(color: Colors.black45, blurRadius: 5, offset: Offset(0, 2))])),
                const Spacer(),
                Container(
                  width: 184,
                  height: 184,
                  padding: const EdgeInsets.all(9),
                  decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(Metal.or), boxShadow: const [BoxShadow(color: Colors.black38, blurRadius: 12, offset: Offset(0, 4))]),
                  child: ClipOval(child: ColoredBox(color: vege ? const Color(0xFFFFF2F8) : Couleurs.papier, child: const Renardeau('tete', hauteur: 166))),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                  decoration: BoxDecoration(color: const Color(0x40000000), borderRadius: BorderRadius.circular(12)),
                  child: Text(
                    maxLines: 4,
                    'Chacun retourne une carte. Choisis une force : la plus haute gagne la manche. Un pouvoir par manche !',
                    textAlign: TextAlign.center,
                    style: texteCarte.copyWith(fontSize: 13.5, height: 1.22, color: Colors.white),
                  ),
                ),
              ]),
            ),
          ),
        ),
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

/// Le dos d'une carte gagnée : la fiche de l'animal, du fruit ou du légume.
class VersoFiche extends StatelessWidget {
  const VersoFiche(this.carte, {super.key});
  final CarteAlbum carte;
  @override
  Widget build(BuildContext context) {
    if (carte.fiche.isEmpty) return VersoCarte(carte.collection);
    final vege = carte.collection == Collection.vege;
    final couleur = vege ? const Color(0xFFB23A78) : const Color(0xFF256B4C);
    return ALEchelle(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(gradient: reflet(Metal.or), borderRadius: BorderRadius.circular(22), border: Border.all(color: Metal.or.sombre, width: 1.5)),
        child: Container(
          clipBehavior: Clip.antiAlias,
          foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: Metal.or.sombre, width: 2)),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), gradient: RadialGradient(radius: .95, colors: vege ? const [Color(0xFFD9669B), Color(0xFF7B2F6B)] : const [Color(0xFF3E9A72), Color(0xFF123F2E)])),
          child: CustomPaint(
            painter: _FondVerso(carte.collection),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(11, 10, 11, 8),
              child: Column(children: [
                Row(children: [
                  Container(
                    width: 66,
                    height: 66,
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(shape: BoxShape.circle, gradient: reflet(Metal.or)),
                    child: const ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau('tete', hauteur: 58))),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Renardeau raconte', style: titreCarte.copyWith(fontSize: 14, color: const Color(0xFFFFE28A))),
                      FittedBox(fit: BoxFit.scaleDown, child: Text(carte.espece, style: titreCarte.copyWith(fontSize: 30, color: Colors.white))),
                    ]),
                  ),
                ]),
                const SizedBox(height: 8),
                Expanded(
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
                    decoration: BoxDecoration(color: vege ? const Color(0xFFFFF7FB) : const Color(0xFFFCFFF9), borderRadius: BorderRadius.circular(12)),
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: SizedBox(
                        width: 262,
                        child: Column(children: [
                          for (final (i, (t, icone)) in carte.collection.rubriques.indexed) LigneFiche(t, carte.fiche[i], icone, i == 4 ? const Color(0xFFC77700) : couleur, taille: 17.5),
                        ]),
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 7),
                Text('Le jeu : chacun retourne une carte et choisit une force, la plus haute gagne. Un pouvoir par manche !', textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 10.5, height: 1.15, color: Colors.white)),
              ]),
            ),
          ),
        ),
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
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(color: const Color(0xFFEDE6DA), borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFD3C9B8), width: 5)),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            const Icon(Icons.lock_rounded, size: 84, color: Color(0xFFB9AD99)),
            const SizedBox(height: 14),
            Text(carte.maitresse ? 'Toute la matière' : 'Leçon ${carte.numero}', style: titreCarte.copyWith(fontSize: 32, color: const Color(0xFF6F6455))),
            const SizedBox(height: 6),
            Text(carte.maitresse ? carte.matiere.titre : carte.lecon, textAlign: TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis, style: titreCarte.copyWith(fontSize: 25, height: 1.1, color: const Color(0xFF6F6455))),
          ]),
        ),
      );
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
  final DateTime date;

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
                      Text('Renardeau félicite', style: petit),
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
                        Expanded(child: Text('Le ${date.day == 1 ? '1er' : date.day} ${_mois[date.month - 1]} ${date.year}', style: petit.copyWith(fontSize: 18))),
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
        titre: 'École de Renardeau',
        joueurs: _joueurs(gagnees),
        surnom: progres.surnom,
        texte: 'a gagné ${gagnees.length} carte${gagnees.length > 1 ? 's' : ''} et terminé ${progres.terminees} leçon${progres.terminees > 1 ? 's' : ''}.',
        metal: score >= 6000 ? Metal.or : (score >= 1500 ? Metal.argent : Metal.bronze),
        mentions: [('Score total', '$score points')],
        date: Progres.maintenant(),
      );
}
