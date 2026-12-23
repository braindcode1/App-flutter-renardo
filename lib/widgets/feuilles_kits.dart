import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import 'carte_collection.dart';
import 'carte_pays.dart';
import 'communs.dart';
import 'globe.dart';

part 'modeles_kits.dart';

/// Une feuille A4 à l'échelle : quatre points par millimètre. Tout est dessiné en millimètres, à la taille du papier.
const _u = 4.0;
const tailleFeuille = Size(210 * _u, 297 * _u);

const _trait = Color(0xFF23324A), _pli = Color(0xFF2864B7);

/// Le crayon des patrons : trait plein = on coupe, pointillés = on plie, gris = on colle.
class Patron {
  Patron(this.c);
  final Canvas c;
  void coupe(Path p) => c.drawPath(p, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = .45
    ..strokeJoin = StrokeJoin.round
    ..color = _trait);
  void pli(Offset a, Offset b) {
    final d = b - a, n = d.distance, v = d / n;
    final p = Paint()
      ..strokeWidth = .4
      ..color = _pli;
    for (var x = 0.0; x < n; x += 3.4) {
      c.drawLine(a + v * x, a + v * min(n, x + 2), p);
    }
  }

  void fond(Path p, Color couleur) => c.drawPath(p, Paint()..color = couleur);
  void colle(List<Offset> pts) {
    final p = Path()..addPolygon(pts, true);
    fond(p, const Color(0xFFD9DEE6));
    coupe(p);
    final m = pts.reduce((a, b) => a + b) / pts.length.toDouble();
    texte('colle', m, 2.6, angle: (pts[1] - pts[0]).direction, couleur: const Color(0xFF5B6275));
  }

  void texte(String t, Offset centre, double taille, {double largeur = 60, double angle = 0, Color couleur = Couleurs.encre, bool titre = false}) {
    final p = TextPainter(
      text: TextSpan(text: t, style: TextStyle(fontFamily: titre ? 'Baloo2' : 'Nunito', fontWeight: FontWeight.w800, fontSize: taille, height: 1.12, color: couleur)),
      textAlign: TextAlign.center,
      textDirection: TextDirection.ltr,
    )..layout(maxWidth: largeur);
    c
      ..save()
      ..translate(centre.dx, centre.dy)
      ..rotate(angle);
    p.paint(c, Offset(-p.width / 2, -p.height / 2));
    c.restore();
    p.dispose();
  }

  void icone(IconData i, Offset centre, double taille, Color couleur) {
    final p = TextPainter(text: TextSpan(text: String.fromCharCode(i.codePoint), style: TextStyle(fontFamily: i.fontFamily, package: i.fontPackage, fontSize: taille, color: couleur)), textDirection: TextDirection.ltr)..layout();
    p.paint(c, centre - Offset(p.width / 2, p.height / 2));
    p.dispose();
  }
}

class _Dessin extends CustomPainter {
  const _Dessin(this.dessiner);
  final void Function(Patron) dessiner;
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(_u);
    dessiner(Patron(canvas));
  }

  @override
  bool shouldRepaint(_Dessin old) => false;
}

/// La découpe d'une image selon une forme en millimètres.
class _Forme extends CustomClipper<Path> {
  const _Forme(this.forme, this.origine);
  final Path forme;
  final Offset origine;
  @override
  Path getClip(Size size) => forme.shift(-origine).transform(Matrix4.diagonal3Values(_u, _u, 1).storage);
  @override
  bool shouldReclip(_Forme old) => false;
}

Widget _image(String asset, Rect r, {Path? forme, BoxFit fit = BoxFit.cover, double voile = 0}) {
  final image = Image.asset(asset, fit: fit, width: r.width * _u, height: r.height * _u, color: voile == 0 ? null : Colors.white.withValues(alpha: voile), colorBlendMode: BlendMode.srcATop, errorBuilder: (_, _, _) => const ColoredBox(color: Color(0xFFE7EDF3)));
  return Positioned(left: r.left * _u, top: r.top * _u, width: r.width * _u, height: r.height * _u, child: forme == null ? image : ClipPath(clipper: _Forme(forme, r.topLeft), child: image));
}

/// Une page du patron : un bandeau fin (titre, légende), puis le dessin à taille réelle.
class FeuilleKit extends StatelessWidget {
  const FeuilleKit({super.key, required this.titre, required this.page, required this.dessin, this.dessous = const [], this.images = const [], this.legende = true, this.entete = true});
  final String titre, page;
  final void Function(Patron) dessin;
  final List<Widget> dessous;

  /// Les images à charger avant l'impression.
  final List<String> images;
  final bool legende, entete;
  @override
  Widget build(BuildContext context) => SizedBox.fromSize(
        size: tailleFeuille,
        child: ColoredBox(
          color: Colors.white,
          child: Stack(clipBehavior: Clip.hardEdge, children: [
            ...dessous,
            Positioned.fill(child: CustomPaint(painter: _Dessin(dessin))),
            if (entete)
              Positioned(
                left: 10 * _u,
                right: 10 * _u,
                top: 7 * _u,
                height: 13 * _u,
                child: Row(children: [
                  const Renardeau('tete', hauteur: 50),
                  const SizedBox(width: 10),
                  Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(titre, style: titreCarte.copyWith(fontSize: 27)))),
                  const SizedBox(width: 14),
                  if (legende)
                    SizedBox(
                      width: 62 * _u,
                      child: CustomPaint(
                        size: const Size(62 * _u, 13 * _u),
                        painter: _Dessin((p) {
                          p.c.drawLine(const Offset(0, 6.5), const Offset(8, 6.5), Paint()..strokeWidth = .45..color = _trait);
                          p.texte('je coupe', const Offset(4, 10), 2.7);
                          p.pli(const Offset(20, 6.5), const Offset(30, 6.5));
                          p.texte('je plie', const Offset(25, 10), 2.7);
                          p.fond(Path()..addRect(const Rect.fromLTWH(41, 4.5, 9, 3.5)), const Color(0xFFD9DEE6));
                          p.texte('je colle', const Offset(45.5, 10), 2.7);
                        }),
                      ),
                    ),
                  Text(page, style: texteCarte.copyWith(fontSize: 14)),
                ]),
              ),
          ]),
        ),
      );
}

/// Le mode d'emploi, première page de chaque kit.
class ModeEmploi extends StatelessWidget {
  const ModeEmploi(this.kit, {super.key});
  final Kit kit;
  @override
  Widget build(BuildContext context) => SizedBox.fromSize(
        size: tailleFeuille,
        child: Container(
          color: Colors.white,
          padding: const EdgeInsets.fromLTRB(44, 34, 44, 30),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Row(children: [
              ClipRRect(borderRadius: BorderRadius.circular(26), child: Image.asset(kit.image, width: 270, height: 270, fit: BoxFit.cover, errorBuilder: (_, _, _) => Container(width: 270, height: 270, color: kit.couleur, child: Icon(kit.fabrique.icone, size: 120, color: Colors.white)))),
              const SizedBox(width: 26),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('LES JEUX EN PAPIER DE RENARDEAU', style: texteCarte.copyWith(fontSize: 15, fontWeight: FontWeight.w800, color: kit.couleur)),
                  Text(kit.titre, style: titreCarte.copyWith(fontSize: 44, height: 1.05)),
                  const SizedBox(height: 4),
                  Text(kit.accroche, style: texteCarte.copyWith(fontSize: 20)),
                  const SizedBox(height: 14),
                  Text('Dès ${kit.age} ans · ${kit.minutes} minutes · avec un adulte', style: texteCarte.copyWith(fontSize: 17, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 8),
                  Text('Il te faut : ${kit.materiel.join(', ')}.', style: texteCarte.copyWith(fontSize: 17)),
                ]),
              ),
            ]),
            const SizedBox(height: 22),
            Text('Je fabrique', style: titreCarte.copyWith(fontSize: 32, color: kit.couleur)),
            const SizedBox(height: 6),
            for (final (i, e) in kit.etapes.indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Row(children: [
                  Container(width: 50, height: 50, alignment: Alignment.center, decoration: BoxDecoration(color: kit.couleur, shape: BoxShape.circle), child: Text('${i + 1}', style: titreCarte.copyWith(fontSize: 28, height: 1.1, color: Colors.white))),
                  const SizedBox(width: 16),
                  Expanded(child: Text(e, style: texteCarte.copyWith(fontSize: 21, height: 1.25))),
                ]),
              ),
            const SizedBox(height: 10),
            Expanded(
              child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(22),
                    decoration: BoxDecoration(color: Couleurs.papier, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.or, width: 4)),
                    child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Je joue', style: titreCarte.copyWith(fontSize: 30, color: const Color(0xFF8A5E00))),
                      Text(kit.regle, style: texteCarte.copyWith(fontSize: 20, height: 1.3)),
                    ]),
                  ),
                ),
                const SizedBox(width: 12),
                const Renardeau('eleve-marche', hauteur: 230),
              ]),
            ),
            const SizedBox(height: 12),
            Text('Imprime à 100 % (« taille réelle »), sur du papier un peu épais si tu en as. Le bleu se plie, le trait plein se coupe, le gris se colle.', textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 14)),
          ]),
        ),
      );
}

Path _rect(double x, double y, double l, double h) => Path()..addRect(Rect.fromLTWH(x, y, l, h));
Path _poly(List<Offset> p) => Path()..addPolygon(p, true);
const _rouge = Color(0xFFE0473E), _bleu = Color(0xFF2F7FD6), _vert = Color(0xFF3BA35B), _jaune = Color(0xFFF7C332), _violet = Color(0xFF8059C8), _orange = Color(0xFFF08A2C);
String _carte(int n) => Collection.foret.image(n);

/// Les pages à imprimer d'un kit, après le mode d'emploi.
List<FeuilleKit> feuillesDuKit(Kit k) => switch (k.id) {
      'cocotte' => [_cocotte(k)],
      'avion' => [_avion(k)],
      'bateau' => [_bateau(k)],
      'de' => [_de(k)],
      'chateau' => _chateau(k),
      'volcan' => [_volcan(k)],
      'saisons' => _saisons(k),
      'memory' => _memory(k),
      'dominos' => [_dominos(k)],
      'oie' => _oie(k),
      'puzzle' => [_puzzle(k)],
      'horloge' => _horloge(k),
      _ => _duModele(k),
    };

String _majuscule(String t) => t[0].toUpperCase() + t.substring(1);

/// Quatre coins de couleur, huit questions, et les réponses au centre, chacune sous son rabat.
FeuilleKit _cocotte(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        const o = Offset(105, 158), q = 45.0;
        // une question et sa réponse, dans le sens des aiguilles d'une montre à partir du haut à gauche
        final questions = k.contenu.isNotEmpty
            ? [for (final (q, r) in k.paires) (q, r.split(' : ').first, _majuscule(r.split(' : ').last))]
            : const [
          ('La Lune est une étoile.', 'FAUX', 'Elle tourne autour de la Terre.'),
          ('Les araignées ont huit pattes.', 'VRAI', 'Les insectes en ont six.'),
          ('Paris est la capitale de la France.', 'VRAI', 'Bravo !'),
          ('Une I.A. ne se trompe jamais.', 'FAUX', 'On vérifie toujours.'),
          ('Un triangle a trois côtés.', 'VRAI', 'Et trois sommets.'),
          ('La baleine est un poisson.', 'FAUX', 'C\'est un mammifère.'),
          ('L\'eau gèle à 0 degré.', 'VRAI', 'Elle devient de la glace.'),
          ('Une année a dix mois.', 'FAUX', 'Elle en a douze.'),
        ];
        const couleurs = [('BLEU', _bleu), ('ROUGE', _rouge), ('VERT', _vert), ('JAUNE', _jaune)];
        Offset tour(Offset a, int n) {
          for (var i = 0; i < n; i++) {
            a = Offset(-a.dy, a.dx);
          }
          return o + a;
        }

        for (var n = 0; n < 4; n++) {
          final (nom, c) = couleurs[n];
          p.fond(_poly([for (final a in const [Offset(-90, -90), Offset(-45, -90), Offset(-45, -45), Offset(-90, -45)]) tour(a, n)]), c);
          p.texte(nom, tour(const Offset(-67.5, -67.5), n), 8, titre: true, angle: n * pi / 2 - pi / 4, couleur: n == 3 ? Couleurs.encre : Colors.white);
          // en haut : deux questions, et leurs réponses dessous
          for (final (g, s) in const [(0, -1.0), (1, 1.0)]) {
            final i = n * 2 + g;
            final clair = Color.lerp(g == 0 ? couleurs[n].$2 : couleurs[(n + 1) % 4].$2, Colors.white, .72)!;
            p.fond(_poly([for (final a in [const Offset(0, -90), Offset(s * q, -90), Offset(s * q, -q)]) tour(a, n)]), clair);
            p.texte('${i + 1}', tour(Offset(s * 14, -85.6), n), 7, titre: true, angle: n * pi / 2);
            p.texte(questions[i].$1, tour(Offset(s * 34, -74), n), questions[i].$1.length > 34 ? 2.7 : 3.1, largeur: 19, angle: n * pi / 2);
            p.fond(_poly([for (final a in [Offset.zero, const Offset(0, -q), Offset(s * q, -q)]) tour(a, n)]), Color.lerp(clair, Colors.white, .45)!);
            p.texte('${i + 1} : ${questions[i].$2}', tour(Offset(s * 13.5, -38.5), n), 4.6, titre: true, angle: n * pi / 2, couleur: questions[i].$2 == 'VRAI' ? const Color(0xFF1E7A3C) : const Color(0xFFB3261E));
            p.texte(questions[i].$3, tour(Offset(s * 13, -30.5), n), 2.9, largeur: 21, angle: n * pi / 2);
          }
          p.pli(tour(const Offset(-90, 0), n), tour(const Offset(0, -90), n));
          p.pli(tour(const Offset(-90, -45), n), tour(const Offset(90, -45), n));
        }
        p.coupe(_rect(15, 68, 180, 180));
        p.texte('Vrai ou faux ? Soulève le rabat pour vérifier.', const Offset(105, 262), 5, largeur: 180, titre: true);
      },
    );

FeuilleKit _avion(Kit k) {
  const drapeaux = ['fr', 'jp', 'br', 'ma', 'ca', 'in', 'au', 'sn'];
  const t = 0.41421356; // tangente de 22,5 degrés : le deuxième pli
  return FeuilleKit(
    titre: k.titre,
    page: '',
    entete: false,
    images: ['assets/kits/decor-ciel.webp', for (final d in drapeaux) 'assets/drapeaux/$d.webp'],
    dessous: [
      _image('assets/kits/decor-ciel.webp', const Rect.fromLTWH(0, 0, 210, 297)),
      for (final (i, d) in drapeaux.indexed) _image('assets/drapeaux/$d.webp', Rect.fromLTWH(105 + (i.isEven ? -1 : 1) * (28 + (i ~/ 2) * 5.6) - 6, 158.0 + (i ~/ 2) * 28, 12, 9)),
    ],
    dessin: (p) {
      for (final s in const [-1.0, 1.0]) {
        Offset o(double x, double y) => Offset(105 + s * x, y);
        // les bandes de vitesse : dessous l'aile, et sur le rabat qui devient le dessus de l'aile
        for (final (bande, c) in const [([Offset(30, 110), Offset(38, 110), Offset(96, 250), Offset(96, 262)], _bleu), ([Offset(24, 112), Offset(28, 112), Offset(84, 262), Offset(84, 272)], _orange)]) {
          p.fond(_poly([for (final q in bande) o(q.dx, q.dy)]), c);
          p.fond(_poly([
            for (final q in bande)
              () {
                // le reflet de l'autre côté du pli 3
                final d = Offset(sin(pi / 8), cos(pi / 8)), k = q.dx * d.dx + q.dy * d.dy, r = d * (2 * k) - q;
                return o(r.dx, r.dy);
              }(),
          ]), c);
        }
        p.pli(o(0, 0), o(105, 105));
        p.pli(o(0, 0), o(297 * t > 105 ? 105 : 297 * t, 105 / t));
        p.pli(o(14, 35), o(14, 297));
        p.icone(Icons.public_rounded, o(50, 262), 26, Colors.white);
      }
      p.pli(const Offset(105, 0), const Offset(105, 297));
      p.texte('1', const Offset(108, 60), 6, titre: true, couleur: _pli);
      p.texte('2', const Offset(168, 58), 6, titre: true, couleur: _pli);
      p.texte('3', const Offset(158, 118), 6, titre: true, couleur: _pli);
      p.texte('4', const Offset(123, 100), 6, titre: true, couleur: _pli);
      p.texte('AIR RENARDEAU', const Offset(150, 288), 7, titre: true, largeur: 70);
      p.texte('AIR RENARDEAU', const Offset(60, 288), 7, titre: true, largeur: 70);
      p.texte('Plis 1, 2, 3 et 4, dans l\'ordre. Pose la feuille à l\'envers pour commencer.', const Offset(26, 40), 3.4, largeur: 38);
    },
  );
}

/// Les vagues sont sur les deux bandes qui deviennent la coque ; la voile reste blanche. La bande du bas est à l'envers :
/// une fois pliée derrière, elle se lit à l'endroit.
FeuilleKit _bateau(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '',
      entete: false,
      images: const ['assets/kits/decor-mer.webp'],
      dessous: [
        _image('assets/kits/decor-mer.webp', const Rect.fromLTWH(0, 0, 210, 43.5)),
        Positioned(left: 0, top: 253.5 * _u, width: 210 * _u, height: 43.5 * _u, child: RotatedBox(quarterTurns: 2, child: Image.asset('assets/kits/decor-mer.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Color(0xFFBFE1F7))))),
      ],
      dessin: (p) {
        p.pli(const Offset(0, 148.5), const Offset(210, 148.5));
        for (final s in const [1.0, -1.0]) {
          p.pli(const Offset(105, 148.5), Offset(0, 148.5 + s * 105));
          p.pli(const Offset(105, 148.5), Offset(210, 148.5 + s * 105));
          p.pli(Offset(0, 148.5 + s * 105), Offset(210, 148.5 + s * 105));
          final y = s < 0 ? 21.0 : 276.0, r = s < 0 ? 0.0 : pi;
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(105, y), width: 112, height: 15), const Radius.circular(7.5))), const Color(0xE6FFFFFF));
          p.texte('La caravelle de ______________', Offset(105, y), 7, titre: true, largeur: 110, angle: r);
          for (final x in const [24.0, 186.0]) {
            p.c.drawCircle(Offset(x, y), 8, Paint()..color = Colors.white);
            p.c.drawCircle(Offset(x, y), 5.6, Paint()..color = const Color(0xFFFFD978));
          }
        }
        p.texte('1', const Offset(8, 143), 7, titre: true, couleur: _pli);
        p.texte('2', const Offset(42, 200), 7, titre: true, couleur: _pli);
        p.texte('3', const Offset(8, 248), 7, titre: true, couleur: _pli);
        p.texte('Plis 1, 2, puis 3. Les vagues sont vers toi quand tu commences.', const Offset(105, 226), 4, largeur: 90);
      },
    );

/// Le patron d'un cube : [bas] est le coin haut gauche de la colonne centrale.
void _cube(Patron p, Offset haut, double c, void Function(int face, Offset centre) face, {double l = 8}) {
  final x = haut.dx, y = haut.dy;
  final cases = [Offset(x, y), Offset(x, y + c), Offset(x - c, y + c), Offset(x + c, y + c), Offset(x, y + 2 * c), Offset(x, y + 3 * c)];
  void onglet(Offset a, Offset b, Offset dehors) {
    final v = (b - a) / (b - a).distance * (l * .8);
    p.colle([a, b, b + dehors * l - v, a + dehors * l + v]);
  }

  // les languettes : autour du dessus, sous les ailes, le long du bas
  onglet(Offset(x, y), Offset(x + c, y), const Offset(0, -1));
  for (final (a, d) in [(x, -1.0), (x + c, 1.0)]) {
    onglet(Offset(a, y), Offset(a, y + c), Offset(d, 0));
    onglet(Offset(a, y + 2 * c), Offset(a, y + 3 * c), Offset(d, 0));
    onglet(Offset(a, y + 3 * c), Offset(a, y + 4 * c), Offset(d, 0));
  }
  for (final (i, o) in cases.indexed) {
    face(i, o + Offset(c / 2, c / 2));
  }
  // le tour : on coupe ; entre les faces et les languettes : on plie
  final coupes = [(Offset(x + c, y + c), Offset(x + 2 * c, y + c)), (Offset(x + 2 * c, y + c), Offset(x + 2 * c, y + 2 * c)), (Offset(x + 2 * c, y + 2 * c), Offset(x + c, y + 2 * c)), (Offset(x, y + c), Offset(x - c, y + c)), (Offset(x - c, y + c), Offset(x - c, y + 2 * c)), (Offset(x - c, y + 2 * c), Offset(x, y + 2 * c)), (Offset(x, y + 4 * c), Offset(x + c, y + 4 * c))];
  for (final (a, b) in coupes) {
    p.coupe(Path()
      ..moveTo(a.dx, a.dy)
      ..lineTo(b.dx, b.dy));
  }
  final blanc = Paint()
    ..strokeWidth = .7
    ..color = Colors.white;
  for (final (a, b) in [
    (Offset(x, y), Offset(x + c, y)),
    for (var i = 1; i < 4; i++) (Offset(x, y + i * c), Offset(x + c, y + i * c)),
    for (final xx in [x, x + c]) (Offset(xx, y), Offset(xx, y + 4 * c)),
  ]) {
    p.c.drawLine(a, b, blanc);
    p.pli(a, b);
  }
}

FeuilleKit _de(Kit k) {
  const defis = [('Raconte une petite histoire', 1), ('Imite un animal', 50), ('Compte de 10 à 0', 155), ('Saute cinq fois', 24), ('Dis un mot gentil', 65), ('Nomme trois pays', 90)];
  const couleurs = [_bleu, _orange, _vert, _rouge, _violet, _jaune];
  const c = 58.0, haut = Offset(76, 38);
  final cases = [haut, haut + const Offset(0, c), haut + const Offset(-c, c), haut + const Offset(c, c), haut + const Offset(0, 2 * c), haut + const Offset(0, 3 * c)];
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    images: [for (final d in defis) _carte(d.$2)],
    dessous: [
      for (final (i, o) in cases.indexed) Positioned(left: o.dx * _u, top: o.dy * _u, width: c * _u, height: c * _u, child: ColoredBox(color: couleurs[i])),
      for (final (i, o) in cases.indexed) _image(_carte(defis[i].$2), Rect.fromLTWH(o.dx + 11, o.dy + 5, 36, 36), forme: Path()..addOval(Rect.fromLTWH(o.dx + 11, o.dy + 5, 36, 36))),
    ],
    dessin: (p) => _cube(p, haut, c, (i, o) => p.texte(defis[i].$1, o + const Offset(0, 20.5), 5.4, largeur: 52, titre: true, couleur: i == 5 ? Couleurs.encre : Colors.white)),
  );
}

/// Une rangée de créneaux au-dessus d'un mur de largeur [l], de la gauche vers la droite.
List<Offset> _creneaux(double x, double y, double l, int n, [double h = 6]) {
  final pas = l / (2 * n);
  return [for (var i = 0; i < n; i++) ...[Offset(x + (2 * i + .5) * pas, y), Offset(x + (2 * i + .5) * pas, y - h), Offset(x + (2 * i + 1.5) * pas, y - h), Offset(x + (2 * i + 1.5) * pas, y)]];
}

List<FeuilleKit> _chateau(Kit k) {
  const cote = 22.0, haut = 88.0;
  final coins = [for (final y in const [38.0, 160.0]) for (final x in const [7.0, 107.0]) Offset(x, y)];
  Path tour(Offset o) => _poly([Offset(o.dx, o.dy), for (var f = 0; f < 4; f++) ..._creneaux(o.dx + f * cote, o.dy, cote, 2), Offset(o.dx + 4 * cote, o.dy), Offset(o.dx + 4 * cote, o.dy + haut), Offset(o.dx, o.dy + haut)]);
  const lm = 74.0, hm = 48.0;
  final murs = [for (final y in const [38.0, 106.0]) for (final x in const [18.0, 118.0]) Offset(x, y)];
  Path mur(Offset o) => _poly([Offset(o.dx, o.dy), ..._creneaux(o.dx, o.dy, lm, 5), Offset(o.dx + lm, o.dy), Offset(o.dx + lm, o.dy + hm), Offset(o.dx, o.dy + hm)]);
  const pierre = 'assets/kits/decor-pierre.webp';
  void meurtriere(Patron p, Offset o) => p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: o, width: 2.6, height: 12), const Radius.circular(1.3))), const Color(0xFF3A3F4C));
  return [
    FeuilleKit(
      titre: '${k.titre} : les tours',
      page: '1 / 2',
      images: const [pierre],
      dessous: [for (final o in coins) _image(pierre, Rect.fromLTWH(o.dx, o.dy - 7, 4 * cote, haut + 7), forme: tour(o))],
      dessin: (p) {
        for (final (i, o) in coins.indexed) {
          for (var f = 0; f < 4; f++) {
            meurtriere(p, o + Offset((f + .5) * cote, 30));
            if (f == i) p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: o + Offset((f + .5) * cote, 60), width: 9, height: 13), const Radius.circular(4.5))), const Color(0xFFFFD978));
            if (f > 0) p.pli(o + Offset(f * cote, 0), o + Offset(f * cote, haut));
          }
          p.colle([o + const Offset(4 * cote, 3), o + const Offset(4 * cote, haut - 3), o + const Offset(4 * cote + 8, haut - 8), o + const Offset(4 * cote + 8, 8)]);
          p.coupe(tour(o));
          p.pli(o + const Offset(4 * cote, 3), o + const Offset(4 * cote, haut - 3));
        }
        p.texte('Colle la languette grise sous le premier côté : la tour tient debout.', const Offset(105, 264), 4.6, largeur: 180);
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : les murs',
      page: '2 / 2',
      images: const [pierre],
      dessous: [for (final o in murs) _image(pierre, Rect.fromLTWH(o.dx, o.dy - 7, lm, hm + 7), forme: mur(o))],
      dessin: (p) {
        for (final (i, o) in murs.indexed) {
          for (final (x, d) in const [(0.0, -1.0), (lm, 1.0)]) {
            p.colle([o + Offset(x, 2), o + Offset(x, hm - 2), o + Offset(x + d * 9, hm - 6), o + Offset(x + d * 9, 6)]);
            p.pli(o + Offset(x, 2), o + Offset(x, hm - 2));
          }
          if (i == 0) {
            final porte = Path()
              ..moveTo(o.dx + lm / 2 - 12, o.dy + hm)
              ..lineTo(o.dx + lm / 2 - 12, o.dy + 24)
              ..arcToPoint(Offset(o.dx + lm / 2 + 12, o.dy + 24), radius: const Radius.circular(12))
              ..lineTo(o.dx + lm / 2 + 12, o.dy + hm);
            p.fond(porte, const Color(0xFF4A2E19));
          } else {
            for (final x in const [.25, .5, .75]) {
              meurtriere(p, o + Offset(lm * x, 24));
            }
          }
          p.coupe(mur(o));
        }
        // le pont-levis, et deux drapeaux
        const pont = Rect.fromLTWH(30, 178, 26, 52);
        p.fond(Path()..addRect(pont), const Color(0xFFA06A3A));
        for (var y = pont.top + 6.5; y < pont.bottom; y += 6.5) {
          p.c.drawLine(Offset(pont.left, y), Offset(pont.right, y), Paint()..strokeWidth = .5..color = const Color(0xFF6B4220));
        }
        p.colle([pont.bottomLeft, pont.bottomRight, pont.bottomRight + const Offset(-3, 9), pont.bottomLeft + const Offset(3, 9)]);
        p.pli(pont.bottomLeft, pont.bottomRight);
        p.coupe(Path()..addRect(pont));
        p.texte('Le pont-levis', const Offset(43, 246), 4.4);
        for (final (i, c) in const [_rouge, _bleu, _vert, _jaune].indexed) {
          final o = Offset(82.0 + i % 2 * 60, 182.0 + i ~/ 2 * 32);
          p.colle([o, o + const Offset(0, 14), o + const Offset(-7, 14), o + const Offset(-7, 0)]);
          final d = _poly([o, o + const Offset(38, 0), o + const Offset(30, 7), o + const Offset(38, 14), o + const Offset(0, 14)]);
          p.fond(d, c);
          p.icone(Icons.star_rounded, o + const Offset(14, 7), 9, Colors.white);
          p.coupe(d);
        }
        p.texte('Quatre drapeaux, à coller en haut des tours', const Offset(134, 246), 4.4, largeur: 100);
      },
    ),
  ];
}

FeuilleKit _volcan(Kit k) {
  const o = Offset(105, 42), grand = 88.0, petit = 17.0, a0 = pi / 2 - 1.47, da = 2.94;
  Offset au(double r, double a) => o + Offset(cos(a), sin(a)) * r;
  final cone = Path()
    ..addArc(Rect.fromCircle(center: o, radius: grand), a0, da)
    ..lineTo(au(petit, a0 + da).dx, au(petit, a0 + da).dy)
    ..arcTo(Rect.fromCircle(center: o, radius: petit), a0 + da, -da, false)
    ..close();
  // le rayon du pied du cône : la longueur de l'arc fait le tour complet
  const pied = grand * da / (2 * pi);
  const ile = Offset(105, 218);
  final contour = Path();
  for (var i = 0; i <= 72; i++) {
    final a = i * pi / 36, r = 62 + 3.4 * sin(a * 5) + 2.2 * cos(a * 3);
    final q = ile + Offset(cos(a) * r, sin(a) * r);
    i == 0 ? contour.moveTo(q.dx, q.dy) : contour.lineTo(q.dx, q.dy);
  }
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    images: const ['assets/kits/decor-lave.webp'],
    dessous: [_image('assets/kits/decor-lave.webp', Rect.fromCircle(center: o, radius: grand), forme: cone)],
    dessin: (p) {
      // les dents du bas
      const n = 14;
      for (var i = 0; i < n; i++) {
        final a = a0 + da * i / n, b = a0 + da * (i + 1) / n;
        final dent = _poly([au(grand, a), au(grand + 8, a + .03), au(grand + 8, b - .03), au(grand, b)]);
        p.fond(dent, const Color(0xFFD9DEE6));
        p.coupe(dent);
        // au ras du cône, on plie
        final m = au(grand, (a + b) / 2);
        p.c.drawLine(au(grand, a), m, Paint()..strokeWidth = .7..color = Colors.white);
        p.pli(au(grand, a), au(grand, b));
      }
      p.colle([au(petit + 2, a0), au(grand - 3, a0), au(grand - 7, a0 - .1), au(petit + 5, a0 - .36)]);
      p.coupe(Path()
        ..moveTo(au(grand, a0).dx, au(grand, a0).dy)
        ..lineTo(au(petit, a0).dx, au(petit, a0).dy)
        ..arcTo(Rect.fromCircle(center: o, radius: petit), a0, da, false)
        ..lineTo(au(grand, a0 + da).dx, au(grand, a0 + da).dy));
      p.texte('cratère', au(petit + 5, pi / 2), 4, couleur: Colors.white, titre: true);
      p.texte('coulée de lave', au(56, pi / 2), 4.6, couleur: Colors.white, titre: true);
      // l'île
      p.fond(contour, const Color(0xFFF4DDA2));
      p.c.drawCircle(ile, 55, Paint()..color = const Color(0xFF8CCB6B));
      p.c.drawCircle(ile, pied + 9, Paint()..color = const Color(0xFF6FB052));
      final cercle = Path()..addOval(Rect.fromCircle(center: ile, radius: pied));
      p.fond(cercle, const Color(0xFFE4E8EE));
      p.texte('Colle le volcan ici', ile, 5.4, titre: true, largeur: 50);
      for (final (x, y) in const [(-50.0, 8.0), (46.0, -22.0), (38.0, 34.0), (-30.0, -42.0)]) {
        p.icone(Icons.park_rounded, ile + Offset(x, y), 9, const Color(0xFF2F7A3A));
      }
      p.coupe(contour);
    },
  );
}

List<FeuilleKit> _saisons(Kit k) {
  const o = Offset(105, 152), r = 88.0;
  const saisons = [('printemps', 'Le printemps', 'mars · avril · mai', _vert), ('ete', 'L\'été', 'juin · juillet · août', _orange), ('automne', 'L\'automne', 'septembre · octobre · novembre', _rouge), ('hiver', 'L\'hiver', 'décembre · janvier · février', _bleu)];
  Path quart(int i, double r) => Path()
    ..moveTo(o.dx, o.dy)
    ..arcTo(Rect.fromCircle(center: o, radius: r), i * pi / 2 - pi, pi / 2, false)
    ..close();
  void trou(Patron p) {
    p.c.drawCircle(o, 5.5, Paint()..color = Colors.white);
    p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: 1.6)));
  }

  return [
    FeuilleKit(
      titre: '${k.titre} : le disque du dessous',
      page: '1 / 2',
      images: [for (final s in saisons) 'assets/kits/saison-${s.$1}.webp'],
      dessous: [
        for (final (i, s) in saisons.indexed)
          Positioned.fill(
            child: ClipPath(
              clipper: _Forme(quart(i, r), Offset.zero),
              child: Transform.rotate(
                // chaque quart est droit quand il passe dans la fenêtre du haut
                angle: i * pi / 2 - pi / 4,
                origin: Offset((o.dx - 105) * _u, (o.dy - 148.5) * _u),
                child: Stack(children: [
                  Positioned.fill(child: ColoredBox(color: Color.lerp(s.$4, Colors.white, .7)!)),
                  Positioned(left: (o.dx - 32) * _u, top: (o.dy - 78) * _u, width: 64 * _u, height: 64 * _u, child: ClipOval(child: Image.asset('assets/kits/saison-${s.$1}.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: s.$4)))),
                ]),
              ),
            ),
          ),
      ],
      dessin: (p) {
        for (final (i, s) in saisons.indexed) {
          final a = i * pi / 2 - pi / 4;
          p.c
            ..save()
            ..translate(o.dx, o.dy)
            ..rotate(a);
          p.texte(s.$2, const Offset(0, -18), 4.6, titre: true, couleur: Color.lerp(s.$4, Colors.black, .35)!, largeur: 30);
          p.c.restore();
          p.c.drawLine(o, o + Offset(cos(i * pi / 2), sin(i * pi / 2)) * r, Paint()..strokeWidth = .6..color = Colors.white);
        }
        trou(p);
        p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: r)));
        for (final (i, s) in saisons.indexed) {
          p.texte('${s.$2} : ${s.$3}', Offset(i.isEven ? 58 : 152, 256.0 + i ~/ 2 * 9), 4.2, largeur: 92, couleur: Color.lerp(s.$4, Colors.black, .35)!);
        }
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : le disque du dessus',
      page: '2 / 2',
      dessin: (p) {
        final disque = Path()..addOval(Rect.fromCircle(center: o, radius: r));
        p.fond(disque, const Color(0xFFFFF3D6));
        for (var i = 0; i < 24; i++) {
          final a = i * pi / 12;
          if (sin(a) < -.6) continue;
          p.icone(i.isEven ? Icons.star_rounded : Icons.circle, o + Offset(cos(a), sin(a)) * 80, i.isEven ? 9 : 4, [_orange, _bleu, _vert, _rouge][i % 4]);
        }
        final fenetre = Path()
          ..addArc(Rect.fromCircle(center: o, radius: 80), -pi / 2 - .74, 1.48)
          ..arcTo(Rect.fromCircle(center: o, radius: 11), -pi / 2 + .74, -1.48, false)
          ..close();
        p.fond(fenetre, Colors.white);
        p.coupe(fenetre);
        p.icone(Icons.content_cut_rounded, o + const Offset(0, -52), 16, const Color(0xFF9AA5B1));
        p.texte('Découpe cette fenêtre', o + const Offset(0, -38), 4.2, largeur: 40);
        p.texte('La roue des saisons', o + const Offset(0, 30), 12, titre: true, largeur: 130);
        p.texte('Quelle saison est-ce ? Que voit-on ? Que mange-t-on ?', o + const Offset(0, 48), 5, largeur: 100);
        trou(p);
        p.coupe(disque);
      },
    ),
  ];
}

/// Dix animaux de la collection, chacun deux fois ; au verso, le même dos partout.
const _animaux = [48, 24, 50, 65, 78, 90, 155, 173, 332, 1];
List<FeuilleKit> _memory(Kit k) {
  const c = 47.0, x0 = (210 - 4 * c) / 2, y0 = 34.0;
  // un mélange fixe : jamais deux jumelles côte à côte
  const ordre = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 2, 0, 5, 7, 1, 3, 9, 8, 6, 4];
  Rect r(int i) => Rect.fromLTWH(x0 + (i % 4) * c, y0 + (i ~/ 4) * c, c, c);
  String nom(int n) => ((Album.catalogue['$n'] as Map<String, dynamic>?)?['animal'] as String?) ?? '';
  void grille(Patron p) {
    for (var i = 0; i < 20; i++) {
      p.coupe(Path()..addRect(r(i)));
    }
  }

  return [
    FeuilleKit(
      titre: k.titre,
      page: '1 / 2',
      images: [for (final a in _animaux) _carte(a)],
      dessous: [for (var i = 0; i < 20; i++) _image(_carte(_animaux[ordre[i]]), Rect.fromLTWH(r(i).left + 2.5, r(i).top + 2.5, c - 5, c - 11), forme: Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(r(i).left + 2.5, r(i).top + 2.5, c - 5, c - 11), const Radius.circular(4))))],
      dessin: (p) {
        for (var i = 0; i < 20; i++) {
          p.texte(nom(_animaux[ordre[i]]), Offset(r(i).center.dx, r(i).bottom - 5), 5, titre: true, largeur: c - 4);
        }
        grille(p);
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : le dos',
      page: '2 / 2',
      dessin: (p) {
        for (var i = 0; i < 20; i++) {
          final q = r(i);
          p.fond(Path()..addRect(q), i.isEven ? const Color(0xFF1F6B4A) : const Color(0xFF237A54));
          for (var a = 0; a < 12; a++) {
            final v = Offset(cos(a * pi / 6), sin(a * pi / 6));
            p.c.drawLine(q.center + v * 12, q.center + v * 20, Paint()..strokeWidth = 1.4..strokeCap = StrokeCap.round..color = const Color(0x40FFFFFF));
          }
          p.icone(Icons.star_rounded, q.center, 22, const Color(0xFFFFC93C));
        }
      },
    ),
  ];
}

void _pizza(Patron p, Offset o, double r, int parts, int total) {
  p.c.drawCircle(o, r, Paint()..color = const Color(0xFFEFE3CF));
  for (var i = 0; i < total; i++) {
    final a = -pi / 2 + i * 2 * pi / total;
    final part = Path()
      ..moveTo(o.dx, o.dy)
      ..arcTo(Rect.fromCircle(center: o, radius: r), a, 2 * pi / total, false)
      ..close();
    if (i < parts) {
      p.fond(part, const Color(0xFFD98A3D));
      p.fond(
          Path()
            ..moveTo(o.dx, o.dy)
            ..arcTo(Rect.fromCircle(center: o, radius: r * .84), a, 2 * pi / total, false)
            ..close(),
          const Color(0xFFFFD35C));
      final m = o + Offset(cos(a + pi / total), sin(a + pi / total)) * r * .56;
      p.c.drawCircle(m, r * (total > 6 ? .09 : .13), Paint()..color = const Color(0xFFD9412F));
    }
    p.c.drawPath(part, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = .5
      ..strokeJoin = StrokeJoin.round
      ..color = const Color(0xFF7A4A1E));
  }
}

FeuilleKit _dominos(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        const f = [(1, 2), (1, 3), (3, 4), (1, 6), (2, 5), (1, 4), (5, 6), (3, 8), (2, 3), (1, 5), (1, 8), (4, 5)];
        const l = 92.0, h = 40.0;
        for (var i = 0; i < 12; i++) {
          // une pizza à gauche, la fraction du domino suivant à droite : tout forme une boucle
          final o = Offset(12 + (i % 2) * (l + 2), 32 + (i ~/ 2) * (h + 2.5));
          final (a, b) = f[i];
          final (c, d) = f[(i + 1) % 12];
          final teinte = const [_bleu, _orange, _vert, _rouge, _violet, _jaune][i % 6];
          p.fond(Path()..addRect(Rect.fromLTWH(o.dx, o.dy, l, h)), Color.lerp(teinte, Colors.white, .82)!);
          p.fond(Path()..addRect(Rect.fromLTWH(o.dx + l / 2, o.dy, l / 2, h)), Color.lerp(teinte, Colors.white, .62)!);
          _pizza(p, o + const Offset(l / 4, h / 2), 16, a, b);
          final m = o + const Offset(l * .75, h / 2);
          p.texte('$c', m + const Offset(0, -9.5), 17, titre: true);
          p.c.drawLine(m + const Offset(-9, 0), m + const Offset(9, 0), Paint()..strokeWidth = 1.2..strokeCap = StrokeCap.round..color = Couleurs.encre);
          p.texte('$d', m + const Offset(0, 9.5), 17, titre: true);
          p.c.drawLine(o + const Offset(l / 2, 3), o + const Offset(l / 2, h - 3), Paint()..strokeWidth = .7..color = Colors.white);
          p.coupe(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(o.dx, o.dy, l, h), const Radius.circular(3))));
        }
      },
    );

List<FeuilleKit> _oie(Kit k) {
  const n = 42, c = 26.0, x0 = 105 - 3.5 * c + c / 2, y0 = 60.0, pas = 33.0;
  Offset place(int i) {
    final l = i ~/ 7, q = i % 7;
    return Offset(x0 + (l.isEven ? q : 6 - q) * c, y0 + (5 - l) * pas + (l.isEven ? 1 : -1) * 3 * sin(q * 1.05));
  }

  const etoiles = {5, 13, 22, 31}, champignons = {9, 18, 27, 37}, ponts = {3, 16, 25};
  const pions = [48, 24, 90, 65];
  return [
    FeuilleKit(
      titre: '${k.titre} : le plateau',
      page: k.modele == 'parcours' ? '1 / 3' : '1 / 2',
      legende: false,
      images: const ['assets/kits/decor-parcours.webp', 'assets/renardeau/renardeau-eleve-trophee.webp'],
      dessous: [
        _image('assets/kits/decor-parcours.webp', const Rect.fromLTWH(8, 24, 194, 262), forme: Path()..addRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(8, 24, 194, 262), const Radius.circular(8))), voile: .25),
        Positioned(right: 14 * _u, top: 26 * _u, child: const Renardeau('eleve-trophee', hauteur: 21 * _u)),
      ],
      dessin: (p) {
        final route = Path()..moveTo(place(0).dx, place(0).dy);
        for (var i = 1; i < n; i++) {
          final a = place(i - 1), b = place(i);
          if (i % 7 == 0) {
            final d = b.dx > 105 ? 15.0 : -15.0;
            route.cubicTo(a.dx + d, a.dy, b.dx + d, b.dy, b.dx, b.dy);
          } else {
            route.lineTo(b.dx, b.dy);
          }
        }
        for (final (l, coul) in const [(17.0, Color(0xFFB98B55)), (14.0, Color(0xFFF6E2B8))]) {
          p.c.drawPath(route, Paint()
            ..style = PaintingStyle.stroke
            ..strokeJoin = StrokeJoin.round
            ..strokeCap = StrokeCap.round
            ..strokeWidth = l
            ..color = coul);
        }
        for (var i = 0; i < n; i++) {
          final o = place(i);
          final couleur = etoiles.contains(i) ? _jaune : (champignons.contains(i) ? _rouge : (ponts.contains(i) ? _bleu : [const Color(0xFFFFFFFF), const Color(0xFFDDF1DF)][i % 2]));
          p.c.drawCircle(o, 10.4, Paint()..color = Colors.white);
          p.c.drawCircle(o, 9.6, Paint()..color = i == 0 || i == n - 1 ? _vert : couleur);
          if (i == 0 || i == n - 1) {
            p.texte(i == 0 ? 'Départ' : 'Arrivée', o, 4.6, titre: true, couleur: Colors.white);
          } else if (etoiles.contains(i)) {
            p.icone(Icons.star_rounded, o, 15, Colors.white);
          } else if (champignons.contains(i)) {
            p.fond(
                Path()
                  ..addArc(Rect.fromCenter(center: o + const Offset(0, .5), width: 13, height: 12), pi, pi)
                  ..close(),
                Colors.white);
            p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(o.dx - 2.2, o.dy, 4.4, 6), const Radius.circular(1.6))), const Color(0xFFFFE9D2));
            for (final v in const [Offset(-3, -2), Offset(.5, -3.8), Offset(3.2, -1.6)]) {
              p.c.drawCircle(o + v, 1.1, Paint()..color = _rouge);
            }
          } else if (ponts.contains(i)) {
            p.icone(Icons.keyboard_double_arrow_right_rounded, o, 13, Colors.white);
          } else {
            p.texte('$i', o, 7.4, titre: true);
          }
        }
        for (final (i, (ic, c, t)) in const [(Icons.star_rounded, _jaune, 'Étoile : rejoue'), (Icons.south_west_rounded, _rouge, 'Champignon : recule de 2'), (Icons.keyboard_double_arrow_right_rounded, _bleu, 'Pont : avance de 3')].indexed) {
          final o = Offset(24 + i * 62, 274);
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(o.dx - 7, o.dy - 6, 59, 12), const Radius.circular(6))), Colors.white);
          p.c.drawCircle(o, 4.6, Paint()..color = c);
          p.icone(ic, o, 7, Colors.white);
          p.texte(t, o + const Offset(28, 0), 3.5, largeur: 46);
        }
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : les pions et le dé',
      page: k.modele == 'parcours' ? '2 / 3' : '2 / 2',
      images: [for (final n in pions) _carte(n)],
      dessous: [
        for (final (i, n) in pions.indexed) ...[
          Positioned(left: (15 + i * 46) * _u, top: 46 * _u, width: 34 * _u, height: 42 * _u, child: RotatedBox(quarterTurns: 2, child: Image.asset(_carte(n), fit: BoxFit.cover, alignment: Alignment.topCenter, errorBuilder: (_, _, _) => const ColoredBox(color: _bleu)))),
          _image(_carte(n), Rect.fromLTWH(15 + i * 46, 88, 34, 42)),
        ],
      ],
      dessin: (p) {
        for (var i = 0; i < 4; i++) {
          final x = 15.0 + i * 46, c = const [_bleu, _rouge, _vert, _violet][i];
          for (final y in const [34.0, 130.0]) {
            p.fond(_rect(x, y, 34, 12), c);
          }
          p.pli(Offset(x, 46), Offset(x + 34, 46));
          p.pli(Offset(x, 88), Offset(x + 34, 88));
          p.pli(Offset(x, 130), Offset(x + 34, 130));
          p.coupe(_rect(x, 34, 34, 108));
        }
        const c = 30.0;
        const haut = Offset(90, 158);
        const points = <List<Offset>>[
          [Offset.zero],
          [Offset(-1, -1), Offset(1, 1)],
          [Offset(-1, -1), Offset.zero, Offset(1, 1)],
          [Offset(-1, -1), Offset(1, 1), Offset(-1, 1), Offset(1, -1)],
          [Offset(-1, -1), Offset(1, 1), Offset(-1, 1), Offset(1, -1), Offset.zero],
          [Offset(-1, -1), Offset(1, 1), Offset(-1, 1), Offset(1, -1), Offset(-1, 0), Offset(1, 0)],
        ];
        // les faces opposées font sept : dessus 1 et dessous 6, gauche 3 et droite 4, devant 2 et derrière 5
        const faces = [0, 1, 2, 3, 5, 4];
        _cube(p, haut, c, (i, o) {
          for (final v in points[faces[i]]) {
            p.c.drawCircle(o + v * 8, 3, Paint()..color = Couleurs.encre);
          }
        }, l: 6);
      },
    ),
  ];
}

/// Douze pièces aux bords courbes, sur la carte du monde.
FeuilleKit _puzzle(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      images: [if (k.contenu.isNotEmpty) _affiche(k)],
      dessous: k.contenu.isNotEmpty ? [_image(_affiche(k), const Rect.fromLTWH(15, 28, 180, 256))] : [Positioned(left: 15 * _u, top: 28 * _u, width: 180 * _u, height: 256 * _u, child: RotatedBox(quarterTurns: 1, child: CustomPaint(painter: _MondeCouleurs(), foregroundPainter: _NomsOceans())))],
      dessin: (p) {
        const x0 = 15.0, y0 = 28.0, l = 60.0, h = 64.0;
        // le bouton d'une pièce, le long du bord de a vers b
        void bord(Offset a, Offset b, double sens) {
          final v = b - a, n = Offset(-v.dy, v.dx) / v.distance * sens;
          Offset q(double t, double d) => a + v * t + n * d;
          final c = Path()
            ..moveTo(a.dx, a.dy)
            ..cubicTo(q(.25, 0).dx, q(.25, 0).dy, q(.46, -3).dx, q(.46, -3).dy, q(.41, 5).dx, q(.41, 5).dy)
            ..cubicTo(q(.31, 13).dx, q(.31, 13).dy, q(.69, 13).dx, q(.69, 13).dy, q(.59, 5).dx, q(.59, 5).dy)
            ..cubicTo(q(.54, -3).dx, q(.54, -3).dy, q(.75, 0).dx, q(.75, 0).dy, b.dx, b.dy);
          p.c.drawPath(c, Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.2
            ..color = Colors.white);
          p.coupe(c);
        }

        for (var y = 0; y < 4; y++) {
          for (var x = 1; x < 3; x++) {
            bord(Offset(x0 + x * l, y0 + y * h), Offset(x0 + x * l, y0 + (y + 1) * h), (x + y).isEven ? 1 : -1);
          }
        }
        for (var y = 1; y < 4; y++) {
          for (var x = 0; x < 3; x++) {
            bord(Offset(x0 + x * l, y0 + y * h), Offset(x0 + (x + 1) * l, y0 + y * h), (x + y).isEven ? -1 : 1);
          }
        }
        p.coupe(_rect(x0, y0, 3 * l, 4 * h));
      },
    );

class _MondeCouleurs extends CustomPainter {
  @override
  void paint(Canvas c, Size s) => PlanispherePeintre(const {}, couleur: (code) => code.isEmpty ? null : Color.lerp(couleurContinent(Monde.de(code).continent), Colors.white, .28)).paint(c, s);
  @override
  bool shouldRepaint(_MondeCouleurs old) => false;
}

class _NomsOceans extends CustomPainter {
  @override
  void paint(Canvas c, Size s) {
    c.scale(_u);
    final p = Patron(c);
    final l = s.width / _u, h = s.height / _u;
    for (final (t, x, y) in const [('Océan Atlantique', -38.0, 30.0), ('Océan Pacifique', -140.0, 5.0), ('Océan Indien', 78.0, -25.0), ('Océan Pacifique', 163.0, 22.0)]) {
      p.texte(t, Offset((x + 180) / 360 * l, (84 - y) / 142 * h), 5.4, titre: true, largeur: 36, couleur: const Color(0xFF14568F));
    }
  }

  @override
  bool shouldRepaint(_NomsOceans old) => false;
}

List<FeuilleKit> _horloge(Kit k) {
  const o = Offset(105, 146), r = 90.0;
  void trou(Patron p, Offset o) {
    p.c.drawCircle(o, 4, Paint()..color = Colors.white);
    p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: 1.6)));
  }

  return [
    FeuilleKit(
      titre: '${k.titre} : le cadran',
      page: '1 / 2',
      dessin: (p) {
        p.c.drawCircle(o, r, Paint()..color = _bleu);
        p.c.drawCircle(o, r - 7, Paint()..color = const Color(0xFFFFFBF0));
        for (var i = 0; i < 60; i++) {
          final a = i * pi / 30 - pi / 2, v = Offset(cos(a), sin(a));
          p.c.drawLine(o + v * (r - 8), o + v * (r - (i % 5 == 0 ? 14 : 11)), Paint()..strokeWidth = i % 5 == 0 ? 1.4 : .5..color = Couleurs.encre);
        }
        for (var h = 1; h <= 12; h++) {
          final a = h * pi / 6 - pi / 2, v = Offset(cos(a), sin(a));
          p.texte('$h', o + v * 65, 16, titre: true, couleur: const [_rouge, _orange, _vert, _bleu, _violet][h % 5]);
          p.texte('${(h * 5) % 60}', o + v * 49, 5.6, couleur: const Color(0xFF5B6275));
        }
        p.texte('heures', o + const Offset(0, 22), 5, couleur: _rouge, titre: true);
        p.texte('minutes', o + const Offset(0, 29), 5, couleur: _bleu, titre: true);
        trou(p, o);
        p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: r)));
        p.texte('L\'horloge de ____________________', const Offset(105, 256), 8, titre: true, largeur: 180);
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : les aiguilles et les cartes',
      page: '2 / 2',
      dessin: (p) {
        void aiguille(Offset o, double l, double e, Color c, String t) {
          final a = Path()
            ..moveTo(o.dx, o.dy - e)
            ..lineTo(o.dx + l - 14, o.dy - e * .7)
            ..lineTo(o.dx + l - 14, o.dy - e * 1.5)
            ..lineTo(o.dx + l, o.dy)
            ..lineTo(o.dx + l - 14, o.dy + e * 1.5)
            ..lineTo(o.dx + l - 14, o.dy + e * .7)
            ..lineTo(o.dx, o.dy + e)
            ..arcToPoint(Offset(o.dx, o.dy - e), radius: Radius.circular(e))
            ..close();
          p.fond(a, c);
          p.texte(t, o + Offset(l * .48, 0), 5, titre: true, couleur: Colors.white);
          trou(p, o);
          p.coupe(a);
        }

        aiguille(const Offset(26, 46), 78, 7, _bleu, 'minutes');
        aiguille(const Offset(126, 46), 52, 8, _rouge, 'heures');
        const heures = ['7 h 00', '8 h 30', '10 h 15', '12 h 00', '2 h 45', '4 h 30', '5 h 10', '6 h 20', '9 h 05', '3 h 00', '11 h 50', '1 h 25'];
        const moments = [Icons.wb_twilight_rounded, Icons.backpack_rounded, Icons.sports_soccer_rounded, Icons.restaurant_rounded, Icons.menu_book_rounded, Icons.cookie_rounded, Icons.brush_rounded, Icons.bathtub_rounded, Icons.bedtime_rounded, Icons.park_rounded, Icons.wash_rounded, Icons.toys_rounded];
        for (final (i, h) in heures.indexed) {
          final q = Rect.fromLTWH(12 + (i % 3) * 62.0, 70 + (i ~/ 3) * 51.0, 62, 51);
          final c = const [_orange, _vert, _violet, _bleu, _rouge][i % 5];
          p.fond(Path()..addRect(q), Color.lerp(c, Colors.white, .8)!);
          p.icone(moments[i], q.center + const Offset(0, -9), 20, c);
          p.texte(h, q.center + const Offset(0, 13), 12, titre: true);
          p.coupe(Path()..addRect(q));
        }
      },
    ),
  ];
}
