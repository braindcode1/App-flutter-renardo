import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../data/cartes.dart';
import '../data/familles.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'carte_devoir.dart';
import 'carte_pays.dart';

const _arc = [Color(0xFFFF5A7A), Color(0xFFFFC04D), Color(0xFFFFF59A), Color(0xFF63E6A5), Color(0xFF5CC8FF), Color(0xFFB08BFF), Color(0xFFFF5A7A)];

/// La carte en relief : elle se penche sous le doigt (ou toute seule, doucement), et ses reflets arc-en-ciel glissent,
/// comme les cartes brillantes à collectionner. [enfant] reçoit l'inclinaison (de -1 à 1) et l'heure de la boucle.
class CarteRelief extends StatefulWidget {
  const CarteRelief({super.key, required this.enfant, this.aura, this.brillance = .5, this.vivante = true});
  final Widget Function(Offset penche, double t) enfant;

  /// La lumière qui bat autour de la carte.
  final ElementCarte? aura;
  final double brillance;

  /// Bouge toute seule (une grande carte) ; sinon, immobile (dans une grille).
  final bool vivante;
  @override
  State<CarteRelief> createState() => _CarteReliefState();
}

class _CarteReliefState extends State<CarteRelief> with TickerProviderStateMixin {
  late final _boucle = AnimationController(vsync: this, duration: const Duration(seconds: 6));
  late final _retour = AnimationController(vsync: this, duration: const Duration(milliseconds: 700), value: 1);
  Offset _doigt = Offset.zero;
  bool _tenue = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    widget.vivante && Anim.permises(context) ? _boucle.repeat() : _boucle.stop();
  }

  @override
  void dispose() {
    _boucle.dispose();
    _retour.dispose();
    super.dispose();
  }

  void _pencher(Offset p, Size s) => setState(() {
        _tenue = true;
        _doigt = Offset((p.dx / s.width * 2 - 1).clamp(-1.0, 1.0), (p.dy / s.height * 2 - 1).clamp(-1.0, 1.0));
      });
  void _lacher() {
    _tenue = false;
    Anim.permises(context) ? _retour.forward(from: 0) : setState(() => _doigt = Offset.zero);
  }

  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: tailleCarte.aspectRatio,
        child: LayoutBuilder(
          builder: (context, c) => MouseRegion(
            onHover: (e) => _pencher(e.localPosition, c.biggest),
            onExit: (_) => _lacher(),
            child: Listener(
              onPointerDown: (e) => _pencher(e.localPosition, c.biggest),
              onPointerMove: (e) => _pencher(e.localPosition, c.biggest),
              onPointerUp: (_) => _lacher(),
              onPointerCancel: (_) => _lacher(),
              child: AnimatedBuilder(
                animation: Listenable.merge([_boucle, _retour]),
                builder: (context, _) {
                  final t = _boucle.value, k = _tenue ? 1.0 : 1 - Curves.elasticOut.transform(_retour.value);
                  final seule = widget.vivante ? Offset(sin(t * 2 * pi) * .32, cos(t * 2 * pi) * .16) : Offset.zero;
                  final p = _doigt * k + seule * (1 - k.clamp(0.0, 1.0));
                  return Stack(clipBehavior: Clip.none, children: [
                    if (widget.aura case final e?) Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: PeintreAura(e, t)))),
                    Transform(
                      alignment: Alignment.center,
                      transform: Matrix4.identity()
                        ..setEntry(3, 2, .0016)
                        ..rotateX(-p.dy * .24)
                        ..rotateY(p.dx * .3),
                      child: Stack(children: [
                        widget.enfant(p, t),
                        Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: _Prisme(p, widget.brillance)))),
                      ]),
                    ),
                  ]);
                },
              ),
            ),
          ),
        ),
      );
}

/// Les reflets d'une carte brillante : un arc-en-ciel qui glisse avec l'inclinaison, et un trait de lumière.
class _Prisme extends CustomPainter {
  const _Prisme(this.p, this.force);
  final Offset p;
  final double force;
  @override
  void paint(Canvas canvas, Size s) {
    if (force <= 0) return;
    final r = Offset.zero & s, d = p.dx * .9 + p.dy * .5;
    canvas
      ..save()
      ..clipRRect(RRect.fromRectAndRadius(r, Radius.circular(s.width * .085)))
      ..drawRect(
          r,
          Paint()
            ..blendMode = BlendMode.softLight
            ..shader = LinearGradient(begin: Alignment(-1.6 + d, -1), end: Alignment(1.0 + d, 1), colors: [for (final c in _arc) c.withValues(alpha: force)], tileMode: TileMode.mirror).createShader(r))
      ..drawRect(
          r,
          Paint()
            ..blendMode = BlendMode.plus
            ..shader = LinearGradient(begin: const Alignment(-1, -1), end: const Alignment(1, 1), colors: [Colors.transparent, Colors.white.withValues(alpha: .34 * force), Colors.transparent], stops: [(.38 + d * .4).clamp(0.0, .9), (.5 + d * .4).clamp(.02, .95), (.62 + d * .4).clamp(.05, 1.0)]).createShader(r))
      ..restore();
  }

  @override
  bool shouldRepaint(_Prisme a) => a.p != p || a.force != force;
}

/// L'aura : des flammes d'énergie de la couleur de l'élément, qui montent tout autour de la carte.
class PeintreAura extends CustomPainter {
  const PeintreAura(this.element, this.t, {this.force = 1});
  final ElementCarte element;
  final double t, force;
  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero), rx = s.width * .5, ry = s.height * .5;
    for (final (taille, couleur, flou) in [(1.0, element.couleur, .055), (.66, element.clair, .03), (.36, Colors.white, .018)]) {
      final chemin = Path();
      const n = 72;
      for (var i = 0; i <= n; i++) {
        final a = i / n * 2 * pi, pointe = i.isEven;
        // le contour d'une carte arrondie, avec des flammes plus hautes vers le haut
        final q = pow(pow(cos(a).abs(), 8) + pow(sin(a).abs(), 8), -1 / 8).toDouble();
        final haut = .55 + .45 * -sin(a);
        final bat = .6 + .4 * sin(t * 2 * pi * (2 + i % 3) + i * 1.7);
        final e = pointe ? s.width * .17 * taille * force * (.35 + haut) * bat : s.width * .012;
        final x = c.dx + cos(a) * q * rx + cos(a) * e, y = c.dy + sin(a) * q * ry + sin(a) * e - (pointe ? e * .5 : 0);
        i == 0 ? chemin.moveTo(x, y) : chemin.lineTo(x, y);
      }
      canvas.drawPath(
          chemin..close(),
          Paint()
            ..color = couleur.withValues(alpha: .8 * force.clamp(0, 1))
            ..maskFilter = MaskFilter.blur(BlurStyle.normal, s.width * flou));
    }
  }

  @override
  bool shouldRepaint(PeintreAura a) => a.t != t || a.element != element || a.force != force;
}

/// Des rayons d'énergie qui tournent derrière le personnage.
class _Rayons extends CustomPainter {
  const _Rayons(this.e, this.t);
  final ElementCarte e;
  final double t;
  @override
  void paint(Canvas canvas, Size s) {
    final c = Offset(s.width / 2, s.height * .46);
    for (var i = 0; i < 28; i++) {
      final a = i / 28 * 2 * pi + t * pi / 7, l = .05 + .035 * (i % 3);
      canvas.drawPath(
          Path()
            ..moveTo(c.dx, c.dy)
            ..lineTo(c.dx + cos(a - l) * s.height, c.dy + sin(a - l) * s.height)
            ..lineTo(c.dx + cos(a + l) * s.height, c.dy + sin(a + l) * s.height)
            ..close(),
          Paint()
            ..blendMode = BlendMode.plus
            ..color = (i.isEven ? e.clair : Colors.white).withValues(alpha: .1 + .05 * sin(t * 2 * pi + i)));
    }
    for (var i = 0; i < 26; i++) {
      final v = (t + i * .137) % 1, x = s.width * ((i * .618) % 1);
      canvas.drawCircle(Offset(x + sin(v * 6 + i) * 6, s.height * (1.02 - v)), 1.2 + i % 3, Paint()..color = Colors.white.withValues(alpha: .8 * sin(v * pi)));
    }
  }

  @override
  bool shouldRepaint(_Rayons a) => a.t != t || a.e != e;
}

/// L'or et l'arc-en-ciel des cartes les plus fortes : ils tournent doucement autour de la carte.
SweepGradient _precieux(double t, Offset p) => SweepGradient(transform: GradientRotation(t * 2 * pi + p.dx), colors: const [Color(0xFFE0A21B), Color(0xFFFFF0B8), Color(0xFFFF8FB0), Color(0xFFFFD84D), Color(0xFFFFF8DC), Color(0xFF7FD8FF), Color(0xFFE0A21B), Color(0xFFFFF0B8), Color(0xFFB79BFF), Color(0xFFE0A21B)]);

/// Une carte la plus forte : le même cadre que les autres, plus précieux, avec une scène qui bouge en relief.
class _CadreUltra extends StatelessWidget {
  const _CadreUltra({required this.element, required this.image, required this.numero, required this.nom, required this.pastille, required this.genre, required this.icone, required this.pouvoir, required this.effet, required this.forces, required this.pied, required this.penche, required this.t, this.cadrage = const Alignment(0, -.55), this.medaillons = const [], this.entiere = false});
  final ElementCarte element;
  final String image, numero, nom, genre, pouvoir, effet, pied;
  final Widget pastille;
  final IconData icone;
  final List<ForceCarte> forces;
  final Offset penche;
  final double t;
  final Alignment cadrage;

  /// Montre l'image presque entière, fondue dans son propre fond (les objets).
  final bool entiere;

  /// Deux ronds de chaque côté de la scène.
  final List<Widget> medaillons;

  @override
  Widget build(BuildContext context) {
    final e = element;
    Offset couche(double z) => Offset(penche.dx * z, penche.dy * z);
    return DecoratedBox(
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), boxShadow: [BoxShadow(color: e.clair, blurRadius: 14)]),
      child: CadreCarte(
        grande: true,
        metal: Metal.or,
        reflets: _precieux(t, penche),
        couleur: e.couleur,
        clair: e.clair,
        numero: numero,
        nom: nom,
        pastille: pastille,
        scene: Stack(fit: StackFit.expand, children: [
          Transform.scale(scale: 1.07, child: Transform.translate(offset: couche(-6), child: Image.asset(image, fit: BoxFit.cover, alignment: cadrage, excludeFromSemantics: true, errorBuilder: (_, _, _) => Image.asset(e.decor, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.shrink())))),
          if (entiere)
            Transform.translate(
              offset: couche(5),
              child: ShaderMask(
                blendMode: BlendMode.dstIn,
                shaderCallback: (r) => const LinearGradient(colors: [Colors.transparent, Colors.white, Colors.white, Colors.transparent], stops: [.12, .28, .72, .88]).createShader(r),
                child: Transform.scale(scale: 1.32, child: Image.asset(image, fit: BoxFit.contain, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox.shrink())),
              ),
            ),
          CustomPaint(painter: _Rayons(e, t)),
          for (final (i, m) in medaillons.indexed) Align(alignment: Alignment(i.isEven ? -.93 : .93, i < 2 ? -.72 : .16), child: Transform.translate(offset: couche(9), child: _Medaillon(e, m))),
        ]),
        ruban: _Titre(nomUltra.toUpperCase(), e),
        genre: genre,
        icone: icone,
        pouvoir: pouvoir,
        effet: effet,
        forces: forces,
        pied: pied,
      ),
    );
  }
}

/// L'élément d'une carte, dans la pastille du bandeau.
Widget _pastilleElement(ElementCarte e) => PastilleCarte(couleur: e.sombre, bord: Metal.or.eclat, child: Icon(e.icone, size: 19, color: e.clair));

/// La carte la plus forte d'une leçon : la famille réunie sur une seule carte, avec un élève transformé.
class CarteUltra extends StatelessWidget {
  const CarteUltra(this.famille, {super.key, this.penche = Offset.zero, this.t = 0});
  final FamilleCartes famille;
  final Offset penche;
  final double t;

  @override
  Widget build(BuildContext context) {
    final f = famille, e = f.element, eleve = f.eleve;
    return Semantics(
      label: 'Carte $nomUltra de ${eleve.nom}, ${f.lecon.titre}. ${f.animal!.nom}, ${f.vege!.nom}, ${f.nature?.nom ?? ''}, ${f.pays?.nom ?? ''}, élément ${e.nom}',
      child: ExcludeSemantics(
        child: _CadreUltra(
          element: e,
          image: eleve.image,
          penche: penche,
          t: t,
          numero: '${f.num}',
          nom: eleve.nom,
          pastille: _pastilleElement(e),
          medaillons: [
            _image(f.animal!.image),
            _image(f.vege!.image),
            f.nature == null ? const SizedBox.shrink() : _image(f.nature!.image, iconeDevoir(f.nature!.famille)),
            f.pays == null ? const SizedBox.shrink() : _image(f.pays!.drapeau),
          ],
          genre: 'Élément ${e.nom} · ${f.matiere.titre}',
          icone: Icons.auto_awesome_rounded,
          pouvoir: 'Famille réunie',
          effet: 'La manche gagnée vaut deux points.',
          forces: [for (final (i, n) in [f.forces.$1, f.forces.$2, f.forces.$3].indexed) (Force.values[i].nom, n, Force.values[i].couleur)],
          pied: 'Leçon ${f.num} · ${f.lecon.titre}',
        ),
      ),
    );
  }

  static Widget _image(String chemin, [IconData? sinon]) => Image.asset(chemin, fit: BoxFit.cover, alignment: const Alignment(0, -.5), width: double.infinity, height: double.infinity, excludeFromSemantics: true, errorBuilder: (_, _, _) => Icon(sinon ?? Icons.star_rounded, size: 40));
}

/// La carte magique d'une matière : un objet du jeu des éléments, transformé.
class CarteMagie extends StatelessWidget {
  const CarteMagie(this.carte, {super.key, this.penche = Offset.zero, this.t = 0});
  final CarteMagique carte;
  final Offset penche;
  final double t;

  @override
  Widget build(BuildContext context) {
    final e = carte.element;
    return Semantics(
      label: 'Carte magique $nomUltra : ${carte.nom}, ${carte.matiere.titre}, élément ${e.nom}',
      child: ExcludeSemantics(
        child: _CadreUltra(
          element: e,
          image: carte.image,
          cadrage: Alignment.center,
          entiere: true,
          penche: penche,
          t: -t,
          numero: 'M',
          nom: carte.nom,
          pastille: _pastilleElement(e),
          genre: 'Carte magique · ${carte.matiere.titre}',
          icone: Icons.auto_fix_high_rounded,
          pouvoir: 'Matière réunie',
          effet: 'Pose-la avec une carte de ta main.',
          forces: [('Points', '+${Duel.magie}', Force.savoir.couleur), ('Par duel', '1 fois', Force.courage.couleur), ('Familles', carte.total, Force.vitesse.couleur)],
          pied: 'Toutes les leçons : ${carte.matiere.titre}',
        ),
      ),
    );
  }
}

/// La carte suprême : Riko transformé, gagné avec toutes les matières. C'est la fin du jeu.
class CarteSupreme extends StatelessWidget {
  const CarteSupreme(this.fin, {super.key, this.penche = Offset.zero, this.t = 0});
  final FinDuJeu fin;
  final Offset penche;
  final double t;

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Carte suprême : Riko $nomUltra, toutes les matières réunies',
        child: ExcludeSemantics(
          child: _CadreUltra(
            element: ElementCarte.terre,
            image: FinDuJeu.image,
            cadrage: const Alignment(0, -.7),
            penche: penche,
            t: t,
            numero: 'R',
            nom: 'Riko',
            pastille: PastilleCarte(couleur: ElementCarte.terre.sombre, bord: Metal.or.eclat, child: Row(mainAxisSize: MainAxisSize.min, children: [for (final e in ElementCarte.values) Icon(e.icone, size: 12, color: e.clair), Icon(amour.icone, size: 12, color: amour.clair)])),
            genre: 'Carte suprême · Les six éléments',
            icone: Icons.emoji_events_rounded,
            pouvoir: 'Toute l\'école réunie',
            effet: 'La carte magique, à chaque manche !',
            forces: [('Matières', fin.total, Force.savoir.couleur), ('Familles', fin.familles, Force.courage.couleur), ('Par manche', '+${Duel.magie}', Force.vitesse.couleur)],
            pied: 'L\'école de Riko · Le jeu est fini, bravo !',
          ),
        ),
      );
}

/// Une image floutée (l'aura d'un personnage).
class ImageFiltree extends StatelessWidget {
  const ImageFiltree({super.key, required this.child, required this.flou});
  final Widget child;
  final double flou;
  @override
  Widget build(BuildContext context) => ImageFiltered(imageFilter: ui.ImageFilter.blur(sigmaX: flou, sigmaY: flou, tileMode: TileMode.decal), child: child);
}

class _Medaillon extends StatelessWidget {
  const _Medaillon(this.e, this.child);
  final ElementCarte e;
  final Widget child;
  @override
  Widget build(BuildContext context) => Container(
        width: 62,
        height: 62,
        clipBehavior: Clip.antiAlias,
        foregroundDecoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 3)),
        decoration: BoxDecoration(shape: BoxShape.circle, color: e.clair, boxShadow: [BoxShadow(color: e.sombre.withValues(alpha: .7), blurRadius: 9, offset: const Offset(0, 4)), BoxShadow(color: e.clair, blurRadius: 12)]),
        child: child,
      );
}

/// Le titre en lettres de lumière, bordées de sombre.
class _Titre extends StatelessWidget {
  const _Titre(this.texte, this.e);
  final String texte;
  final ElementCarte e;
  @override
  Widget build(BuildContext context) {
    final s = titreCarte.copyWith(fontSize: 26, letterSpacing: .5);
    return Stack(children: [
      Text(texte, style: s.copyWith(foreground: Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 6
        ..strokeJoin = StrokeJoin.round
        ..color = e.sombre)),
      ShaderMask(shaderCallback: (r) => LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.white, e.clair, const Color(0xFFFFD84D)]).createShader(r), child: Text(texte, style: s.copyWith(color: Colors.white))),
    ]);
  }
}

/// La carte de l'élément d'une leçon.
class RectoElement extends StatelessWidget {
  const RectoElement(this.element, {super.key});
  final ElementCarte element;
  @override
  Widget build(BuildContext context) {
    final e = element;
    return Semantics(
      label: 'Carte élément ${e.nom}',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: Container(
            padding: const EdgeInsets.all(9),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [e.couleur, e.clair, e.couleur, e.sombre, e.couleur, e.clair, e.couleur])),
            child: Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(20), gradient: RadialGradient(radius: 1, colors: [e.couleur, e.sombre])),
              child: Column(children: [
                Text(e.avecArticle, style: titreCarte.copyWith(fontSize: 38, color: Colors.white)),
                const SizedBox(height: 8),
                Expanded(
                  child: Container(
                    clipBehavior: Clip.antiAlias,
                    foregroundDecoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 5)),
                    decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [Colors.white, e.clair, e.couleur])),
                    child: Image.asset(e.embleme, fit: BoxFit.cover, width: double.infinity, errorBuilder: (_, _, _) => Center(child: Icon(e.icone, size: 150, color: e.sombre))),
                  ),
                ),
                const SizedBox(height: 10),
                Text('Fort contre ${e.faible.avecArticle.replaceFirst('Le ', 'le ').replaceFirst('La ', 'la ').replaceFirst('L\'', 'l\'')}', style: titreCarte.copyWith(fontSize: 21, color: e.clair)),
                Text('+20 points en duel', style: texteCarte.copyWith(fontSize: 15, color: Colors.white)),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

/// Une des cinq cartes d'une famille ; en gris, avec ce qu'il faut faire, tant qu'elle n'est pas gagnée.
class CarteDeFamille extends StatelessWidget {
  const CarteDeFamille(this.famille, this.membre, {super.key, this.toujours = false});
  final FamilleCartes famille;
  final Membre membre;

  /// Montre la carte même si elle n'est pas gagnée (les règles du jeu).
  final bool toujours;
  @override
  Widget build(BuildContext context) {
    final f = famille, metal = Metal.desEtoiles(f.etoiles) ?? (toujours ? Metal.or : Metal.bronze);
    if (!toujours && !f.gagnees.contains(membre)) return CarteCachee(membre);
    return switch (membre) {
      Membre.animal => RectoCarte(f.animal!, metal),
      Membre.vege => RectoCarte(f.vege!, metal),
      Membre.nature => f.nature == null ? CarteCachee(membre) : RectoDevoir(f, toujours: toujours),
      Membre.pays => f.pays == null ? CarteCachee(membre) : RectoPays(f.pays!),
      Membre.element => RectoElement(f.element),
    };
  }
}

/// La place d'une carte à gagner.
class CarteCachee extends StatelessWidget {
  const CarteCachee(this.membre, {super.key});
  final Membre membre;
  @override
  Widget build(BuildContext context) => Semantics(
        label: '${membre.nom}, à gagner avec ${membre.gain}',
        child: ExcludeSemantics(
          child: ALEchelle(
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(color: const Color(0x33FFFFFF), borderRadius: BorderRadius.circular(28), border: Border.all(color: const Color(0x99FFFFFF), width: 5)),
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                Icon(membre.icone, size: 130, color: Colors.white),
                const SizedBox(height: 14),
                FittedBox(child: Text(membre.nom, style: titreCarte.copyWith(fontSize: 40, color: Colors.white))),
                FittedBox(child: Text(membre.gain, style: titreCarte.copyWith(fontSize: 34, color: const Color(0xFFFFE28A)))),
              ]),
            ),
          ),
        ),
      );
}

/// La carte d'un duel, face visible.
Widget rectoDuel(CarteDuel c) => c.ultra
    ? CarteUltra(c.famille)
    : switch (c.membre!) {
        Membre.vege => RectoCarte(c.famille.vege!, c.metal),
        Membre.nature => RectoDevoir(c.famille),
        _ => RectoCarte(c.famille.animal!, c.metal),
      };
