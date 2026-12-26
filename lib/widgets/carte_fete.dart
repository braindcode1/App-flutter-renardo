import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/fetes.dart';
import '../data/personnages.dart';
import '../data/saisons.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'sons.dart';

const _creme = Color(0xFFFFFDFB), _or = Color(0xFFFFD76A);
const _metaux = {Metal.bronze: [Color(0xFFF0B27A), Color(0xFFB5651D)], Metal.argent: [Color(0xFFF4F7FA), Color(0xFF93A3B3)], Metal.or: [Color(0xFFFFE9A0), Color(0xFFD99A1C)]};

/// Une carte de fête, de saison ou d'anniversaire. Le bord d'une carte de saison montre son métal.
class CarteFeteVue extends StatelessWidget {
  const CarteFeteVue(this.carte, {super.key});
  final CarteFete carte;

  static String pastille(CarteFete c) => c.pouvoir != null ? '${c.fete == Fete.rentree ? 'Rentrée' : 'Anniversaire'} · ${c.pouvoir!.niveau.libelle}' : '${switch (c.fete) { Fete.nouvelAn => 'Bonne année', Fete.annee => 'Fin d\'année', Fete.grandsMeres => 'Mamie', Fete.grandsPeres => 'Papi', Fete.meres => 'Maman', Fete.peres => 'Papa', Fete.rentree => 'Rentrée', Fete.hiver => 'Hiver', Fete.printemps => 'Printemps', Fete.ete => 'Été', Fete.automne => 'Automne', _ => c.fete.nom }} ${c.fete == Fete.nouvelAn ? c.annee + 1 : c.annee}';

  @override
  Widget build(BuildContext context) {
    final f = carte.fete, sombre = Color.lerp(f.couleur, Colors.black, .35)!, anniv = carte.pouvoir, qui = Equipe.de(carte.eleve ?? 'riko');
    return Semantics(
      label: 'Carte ${carte.nom}. ${carte.texte}${carte.metal == null ? '' : ' Carte ${carte.metal!.nom}.'}',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: _Bord(
            couleurs: carte.metal == null ? [Color.lerp(f.couleur, Colors.white, .45)!, f.couleur] : _metaux[carte.metal]!,
            child: Stack(fit: StackFit.expand, children: [
              Image.asset(anniv?.image ?? f.fond, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: f.clair)),
              // la lumière derrière le personnage
              Align(alignment: const Alignment(0, -.1), child: Container(width: 250, height: 250, decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [Colors.white.withValues(alpha: anniv == null ? .9 : .5), Colors.white.withValues(alpha: 0)])))),
              Positioned(left: 14, right: 14, top: anniv == null ? 46 : 64, bottom: anniv == null ? 112 : 104, child: Image.asset(anniv == null ? f.riko : qui.image, fit: BoxFit.contain, alignment: Alignment.bottomCenter, errorBuilder: (_, _, _) => const SizedBox())),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: Container(
                  padding: const EdgeInsets.fromLTRB(14, 34, 14, 12),
                  decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [sombre.withValues(alpha: 0), sombre.withValues(alpha: .95), sombre], stops: const [0, .3, 1])),
                  child: Column(children: [
                    FittedBox(child: Text(carte.nom, style: titreCarte.copyWith(fontSize: 34, color: _or))),
                    const SizedBox(height: 3),
                    Text(carte.texte, textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 15.5, height: 1.2, color: Colors.white)),
                    if (anniv != null || f.saison) ...[const SizedBox(height: 6), Text('1 fois par duel', style: titreCarte.copyWith(fontSize: 13.5, color: _or))],
                  ]),
                ),
              ),
              Positioned(
                left: 8,
                top: 8,
                child: Container(
                  padding: const EdgeInsets.fromLTRB(9, 4, 11, 4),
                  decoration: BoxDecoration(color: f.couleur, borderRadius: BorderRadius.circular(16), border: Border.all(color: _creme, width: 2)),
                  child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(f.icone, size: 16, color: Colors.white), const SizedBox(width: 4), Text(pastille(carte), style: titreCarte.copyWith(fontSize: 14, color: Colors.white))]),
                ),
              ),
              if (carte.metal case final m?)
                Positioned(
                  right: 8,
                  top: 8,
                  child: Row(children: [for (var i = 0; i <= m.index; i++) const Icon(Icons.star_rounded, size: 25, color: _or, shadows: [Shadow(color: Colors.black54, blurRadius: 5)])]),
                ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// La carte encore fermée : du papier aux couleurs de la fête et son dessin. [cadenas] : pas encore gagnée.
class DosFete extends StatelessWidget {
  const DosFete(this.fete, {super.key, this.texte, this.cadenas = false});
  final Fete fete;
  final String? texte;
  final bool cadenas;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: _Bord(
          couleurs: cadenas ? const [Color(0xFFE3E0DA), Color(0xFFB9B4AA)] : [Color.lerp(fete.couleur, Colors.white, .45)!, fete.couleur],
          child: Stack(fit: StackFit.expand, children: [
            CustomPaint(painter: _Papier(cadenas ? Color.lerp(fete.couleur, const Color(0xFF8C8A86), .55)! : fete.couleur)),
            Align(
              alignment: const Alignment(0, -.2),
              child: Container(
                width: 150,
                height: 150,
                decoration: BoxDecoration(shape: BoxShape.circle, color: fete.clair, border: Border.all(color: _creme, width: 8)),
                child: Icon(cadenas ? Icons.lock_rounded : fete.icone, size: 82, color: fete.couleur),
              ),
            ),
            if (texte != null)
              Align(
                alignment: const Alignment(0, .62),
                child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 12),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  decoration: BoxDecoration(color: _creme, borderRadius: BorderRadius.circular(20)),
                  child: Text(texte!, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 22, height: 1.1, color: Color.lerp(fete.couleur, Colors.black, .2))),
                ),
              ),
          ]),
        ),
      );
}

/// Une carte à ouvrir : fermée, elle respire ; touchée, elle tourne trois fois et se découvre dans une pluie de confettis.
class CarteAOuvrir extends StatefulWidget {
  const CarteAOuvrir({super.key, required this.dos, required this.ouvrir, this.apres});
  final Widget dos;
  final Future<CarteFete> Function() ouvrir;

  /// Une fois la carte découverte.
  final ValueChanged<CarteFete>? apres;
  @override
  State<CarteAOuvrir> createState() => CarteAOuvrirState();
}

class CarteAOuvrirState extends State<CarteAOuvrir> with TickerProviderStateMixin {
  late final _tour = AnimationController(vsync: this, duration: const Duration(milliseconds: 1500));
  late final _souffle = AnimationController(vsync: this, duration: const Duration(milliseconds: 1600));
  CarteFete? carte;
  bool _encours = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Anim.permises(context) ? _souffle.repeat() : _souffle.stop();
  }

  @override
  void dispose() {
    _tour.dispose();
    _souffle.dispose();
    super.dispose();
  }

  Future<void> ouvrir() async {
    if (_encours) return;
    _encours = true;
    unawaited(HapticFeedback.heavyImpact());
    unawaited(Sons.jouer('son-or'));
    final c = await widget.ouvrir();
    if (!mounted) return;
    setState(() => carte = c);
    widget.apres?.call(c);
    Anim.permises(context) ? unawaited(_tour.forward()) : _tour.value = 1;
  }

  @override
  Widget build(BuildContext context) => Semantics(
        button: carte == null,
        label: carte == null ? 'Ouvrir la carte' : null,
        child: GestureDetector(
          key: const Key('carte-a-ouvrir'),
          onTap: ouvrir,
          child: AnimatedBuilder(
            animation: Listenable.merge([_tour, _souffle]),
            builder: (context, _) {
              final f = Curves.easeOutCubic.transform(_tour.value), angle = (1 - f) * 5 * pi, ferme = carte == null, z = ferme ? 1 + .02 * sin(_souffle.value * 2 * pi) : 1.0;
              return Stack(clipBehavior: Clip.none, fit: StackFit.passthrough, children: [
                Transform(
                  alignment: Alignment.center,
                  transform: Matrix4.identity()..setEntry(3, 2, .0012)..rotateY(ferme ? 0 : angle)..scaleByDouble(z, z, 1, 1),
                  child: DecoratedBox(
                    decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), boxShadow: [BoxShadow(color: const Color(0xFFFFE28A).withValues(alpha: ferme ? .5 : .9), blurRadius: 46, spreadRadius: 4)]),
                    child: !ferme && cos(angle) >= 0 ? CarteFeteVue(carte!) : widget.dos,
                  ),
                ),
                if (!ferme && Anim.permises(context)) const Positioned(left: -120, right: -120, top: -160, bottom: -160, child: IgnorePointer(child: Confettis(nombre: 90))),
              ]);
            },
          ),
        ),
      );
}

class _Bord extends StatelessWidget {
  const _Bord({required this.couleurs, required this.child});
  final List<Color> couleurs;
  final Widget child;
  @override
  Widget build(BuildContext context) => DecoratedBox(
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [couleurs[0], couleurs[1], couleurs[0], couleurs[1]])),
        child: Padding(padding: const EdgeInsets.all(12), child: ClipRRect(borderRadius: BorderRadius.circular(13), child: child)),
      );
}

class _Papier extends CustomPainter {
  _Papier(this.couleur);
  final Color couleur;
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Offset.zero & s, Paint()..color = couleur);
    final p = Paint()..color = Colors.white.withValues(alpha: .22);
    for (var i = 0; i < 48; i++) {
      canvas.drawCircle(Offset((i % 6 + ((i ~/ 6).isOdd ? .5 : 0)) * s.width / 5.5, (i ~/ 6) * s.height / 7), 9, p);
    }
  }

  @override
  bool shouldRepaint(_Papier old) => old.couleur != couleur;
}

/// Un texte blanc sur un bandeau, en bas des écrans de fête.
class BulleFete extends StatelessWidget {
  const BulleFete(this.texte, {super.key, required this.couleur});
  final String texte;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        constraints: const BoxConstraints(maxWidth: 560),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), border: Border.all(color: couleur, width: 3)),
        child: Text(texte, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 18, height: 1.25, color: Couleurs.encre)),
      );
}
