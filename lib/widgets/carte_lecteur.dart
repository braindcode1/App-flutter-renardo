import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../data/bibliotheque.dart';
import '../data/cartes_lecteur.dart';
import '../data/eleves.dart';
import '../data/perfection.dart';
import '../data/progres.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'carte_perfect.dart';
import 'carte_ultra.dart';
import 'livre_riko.dart';
import 'sons.dart';
import 'voix.dart';

const _arcEnCiel = [Color(0xFFFFC21A), Color(0xFFFF7A1A), Color(0xFFE8202E), Color(0xFFB04BE8), Color(0xFF2B55FF), Color(0xFF3FB4FF), Color(0xFF3ED598), Color(0xFFFFC21A)];

/// Une carte « Grand lecteur » : un compagnon et son super-pouvoir, ou l'enfant transformé.
class CarteLecteurVue extends StatelessWidget {
  const CarteLecteurVue(this.carte, {super.key, required this.eleve, this.t = 0});
  final CarteLecteur carte;
  final Eleve eleve;
  final double t;

  @override
  Widget build(BuildContext context) {
    final n = carte.niveau, f = n.flamme, moi = carte.transformation;
    final bord = n.dernier ? _arcEnCiel : [f.couleur, f.claire, Colors.white, f.claire, f.couleur, f.sombre, f.couleur];
    return Semantics(
      label: 'Carte du grand lecteur numéro ${carte.numero} : ${carte.nom}. ${carte.texte} Niveau ${n.nom(eleve)}.',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: DecoratedBox(
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(22), gradient: SweepGradient(transform: GradientRotation(t * 2 * pi), colors: bord)),
            child: Padding(
              padding: const EdgeInsets.all(9),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(15),
                child: Stack(fit: StackFit.expand, children: [
                  ColoredBox(color: f.sombre),
                  if (moi) DessinPerfect((flamme: f, eleve: eleve)) else Positioned(left: 0, right: 0, top: 0, height: 300, child: Image.asset(carte.image!, fit: BoxFit.cover)),
                  Positioned(
                    left: 0,
                    right: 0,
                    bottom: 0,
                    child: Container(
                      padding: const EdgeInsets.fromLTRB(12, 44, 12, 10),
                      decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [f.sombre.withValues(alpha: 0), f.sombre], stops: const [0, .36])),
                      child: Column(children: [
                        FittedBox(child: Text(carte.nom, style: titreCarte.copyWith(fontSize: 28, color: f.claire))),
                        const SizedBox(height: 2),
                        Text(carte.texte, textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 15, height: 1.16, color: Colors.white)),
                        const SizedBox(height: 6),
                        Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                          for (var i = 0; i < NiveauLecteur.values.length; i++) Icon(i <= n.index ? Icons.star_rounded : Icons.star_border_rounded, size: 19, color: i <= n.index ? const Color(0xFFFFD23F) : Colors.white54),
                        ]),
                        FittedBox(child: Text(n.nom(eleve), style: titreCarte.copyWith(fontSize: 14.5, color: const Color(0xFFFFE9A0)))),
                      ]),
                    ),
                  ),
                  Positioned(left: 8, top: 8, child: _Pastille('${carte.livres} livres', f, Icons.auto_stories_rounded)),
                  if (moi) Positioned(right: 8, top: 8, child: _Pastille(eleve.nom, f, eleve.fille ? Icons.castle_rounded : Icons.local_fire_department_rounded)),
                  // l'enfant est aussi sur les cartes des compagnons : c'est lui qui a le pouvoir
                  if (!moi)
                    Positioned(
                      right: 8,
                      top: 8,
                      child: Container(
                        width: 78,
                        height: 78,
                        decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: f.claire, width: 4), boxShadow: [BoxShadow(color: f.couleur, blurRadius: 12)], image: DecorationImage(image: AssetImage(f.image(eleve.id)), fit: BoxFit.cover, alignment: const Alignment(0, -.35))),
                      ),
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

class _Pastille extends StatelessWidget {
  const _Pastille(this.texte, this.f, this.icone);
  final String texte;
  final FlammePerfect f;
  final IconData icone;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(9, 3, 11, 3),
        decoration: BoxDecoration(color: f.sombre, borderRadius: BorderRadius.circular(16), border: Border.all(color: f.claire, width: 2)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(icone, size: 17, color: f.claire), const SizedBox(width: 5), Text(texte, style: titreCarte.copyWith(fontSize: 16, color: f.claire))]),
      );
}

/// Le dos d'une carte du lecteur : pas encore gagnée, ou prête à s'ouvrir.
class DosLecteur extends StatelessWidget {
  const DosLecteur(this.carte, {super.key, this.prete = false});
  final CarteLecteur carte;
  final bool prete;
  @override
  Widget build(BuildContext context) {
    final f = carte.niveau.flamme;
    return Semantics(
      label: prete ? 'Une carte t\'attend. Touche-la !' : 'Carte ${carte.numero}, à ${carte.livres} livres lus',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: Container(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: prete ? [f.couleur, f.sombre] : [const Color(0xFF3B4560), const Color(0xFF232B42)]),
              border: Border.all(color: prete ? const Color(0xFFFFD23F) : Colors.white24, width: 8),
            ),
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              Icon(prete ? Icons.auto_stories_rounded : Icons.lock_rounded, size: 120, color: prete ? const Color(0xFFFFE9A0) : Colors.white38),
              const SizedBox(height: 14),
              Text(prete ? 'Touche-moi !' : '${carte.livres} livres', style: titreCarte.copyWith(fontSize: 34, color: Colors.white)),
            ]),
          ),
        ),
      ),
    );
  }
}

/// La fête d'une tranche de cinquante livres. Les livres lus volent en spirale autour de l'enfant, ses flammes montent (ou son
/// château sort de terre), un éclair, puis la carte arrive en tournoyant. Toucher l'écran va droit à la fin.
class FetePalier extends StatefulWidget {
  const FetePalier({super.key, required this.carte, required this.eleve, required this.livres, required this.progres});
  final CarteLecteur carte;
  final Eleve eleve;

  /// Quelques livres de la tranche, pour la spirale.
  final List<LivreRiko> livres;
  final Progres progres;

  /// Ouvre les cartes qui attendent, l'une après l'autre.
  static Future<void> feter(BuildContext context, Progres progres) async {
    final b = await Bibliotheque.charger();
    while (context.mounted) {
      final c = progres.carteLecteurAOuvrir;
      if (c == null) return;
      final lus = progres.livresLus.skip(c.livres - CarteLecteur.pas).take(CarteLecteur.pas).toList();
      await Navigator.of(context).push(PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 300),
        pageBuilder: (_, _, _) => FetePalier(carte: c, eleve: Perfection.eleveChoisi, livres: [for (var i = 0; i < lus.length; i += 4) ?b.parId(lus[i])], progres: progres),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));
      await progres.voirCarteLecteur(c);
    }
  }

  @override
  State<FetePalier> createState() => _FetePalierState();
}

class _FetePalierState extends State<FetePalier> with SingleTickerProviderStateMixin {
  // les repères, en secondes
  static const _vol = 3.2, _eclair = 5.0, _tour = 5.2, _total = 8.4;
  late final _temps = AnimationController(vsync: this, duration: const Duration(milliseconds: 8400));
  static const _sons = [(.1, 'son-monde'), (.6, 'son-papier'), (1.3, 'son-papier'), (2.0, 'son-papier'), (3.3, 'son-construit'), (4.9, 'son-or'), (6.6, 'son-etoile-3')];
  int _joue = 0;
  bool _parti = false;
  CarteLecteur get c => widget.carte;
  NiveauLecteur get n => c.niveau;
  FlammePerfect get f => n.flamme;
  double get t => _temps.value * _total;
  double k(double debut, double duree, [Curve courbe = Curves.linear]) => courbe.transform(((t - debut) / duree).clamp(0.0, 1.0));

  @override
  void initState() {
    super.initState();
    _temps
      ..addListener(() {
        while (_joue < _sons.length && t >= _sons[_joue].$1) {
          if (_temps.isAnimating) unawaited(Sons.jouer(_sons[_joue].$2));
          _joue++;
        }
      })
      ..addStatusListener((s) => s == AnimationStatus.completed ? unawaited(Voix.instance.direClip(c.clip)) : null);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    Anim.permises(context) ? unawaited(_temps.forward()) : WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? _temps.value = 1 : null);
  }

  @override
  void dispose() {
    _temps.dispose();
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: f.sombre,
        body: GestureDetector(
          key: const Key('fete-palier'),
          behavior: HitTestBehavior.opaque,
          onTap: () => _temps.value = 1,
          child: LayoutBuilder(builder: (context, place) {
            final s = place.biggest, centre = Offset(s.width / 2, s.height * .43), cote = s.shortestSide;
            final couche = s.width > s.height * 1.1, hauteurCarte = min(s.height * (couche ? .74 : .58), s.width * .8 * 440 / 315);
            return AnimatedBuilder(
              animation: _temps,
              builder: (context, _) {
                final fusion = k(_vol, 1.7, Curves.easeInCubic), fini = _temps.value == 1, carte = k(_tour, 1.4, Curves.easeOutCubic), flash = k(_eclair - .15, .15) * (1 - k(_eclair, .9));
                return Stack(fit: StackFit.expand, children: [
                  DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(center: const Alignment(0, -.14), radius: 1.1, colors: [Color.lerp(f.sombre, f.couleur, .3 + .5 * fusion)!, f.sombre]))),
                  CustomPaint(painter: _Rayons(f, _temps.value, .25 + .5 * max(fusion, carte), centre)),
                  if (widget.eleve.fille && carte == 0)
                    Positioned(left: 0, right: 0, bottom: -s.height * .5 * (1 - k(1.2, 2.2, Curves.easeOutBack)), height: s.height * .6, child: ShaderMask(
                        blendMode: BlendMode.dstIn,
                        shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [0, .4], colors: [Colors.transparent, Colors.white]).createShader(r),
                        child: Image.asset(f.chateau, fit: BoxFit.cover, alignment: const Alignment(0, -.3), errorBuilder: (_, _, _) => const SizedBox()),
                      )),
                  if (carte == 0) ...[
                    CustomPaint(painter: FlammesPainter(f, _temps.value * 9 % 1, k(.4, 3) * .5 + fusion * .5, centre)),
                    Positioned(
                      left: centre.dx - cote * .28,
                      top: centre.dy - cote * .36 - 14 * fusion,
                      width: cote * .56,
                      height: cote * .72,
                      child: Transform.scale(scale: k(0, .7, Curves.easeOutBack) * (1 + .12 * fusion), child: ColorFiltered(colorFilter: ColorFilter.mode(Colors.white.withValues(alpha: k(_vol + .7, 1)), BlendMode.srcATop), child: Image.asset(widget.eleve.image, fit: BoxFit.contain))),
                    ),
                    for (final (i, l) in widget.livres.indexed) _livre(i, l, centre, cote, fusion),
                  ],
                  if (carte > 0)
                    Positioned(
                      left: couche ? s.width * .06 : 0,
                      right: couche ? s.width * .5 : 0,
                      top: couche ? s.height * .12 : s.height * .07,
                      height: hauteurCarte,
                      child: Center(
                        child: SizedBox(
                          height: hauteurCarte,
                          child: Transform(
                            alignment: Alignment.center,
                            transform: Matrix4.identity()
                              ..setEntry(3, 2, .0012)
                              ..rotateY((1 - carte) * 4 * pi),
                            child: Transform.scale(
                              scale: .3 + .7 * k(_tour, 1.4, Curves.easeOutBack),
                              child: cos((1 - carte) * 4 * pi) < 0 ? DosLecteur(c, prete: true) : CarteRelief(aura: n.element, brillance: .5, vivante: fini, enfant: (_, x) => CarteLecteurVue(c, eleve: widget.eleve, t: x)),
                            ),
                          ),
                        ),
                      ),
                    ),
                  if (k(6.4, .6) > 0)
                    Positioned(
                      left: couche ? s.width * .5 : 18,
                      right: 18,
                      top: couche ? s.height * .1 : hauteurCarte + s.height * .09,
                      bottom: 14 + MediaQuery.paddingOf(context).bottom,
                      child: Opacity(
                        opacity: k(6.4, .6),
                        child: Center(
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            child: SizedBox(
                              width: 400,
                              child: Column(mainAxisSize: MainAxisSize.min, children: [
                                Text('${c.livres} livres lus\u00a0!', key: const Key('palier'), textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 38, color: const Color(0xFFFFD23F), shadows: const [Shadow(color: Colors.black54, offset: Offset(0, 3))])),
                                Text(c.transformation ? 'Tu deviens ${n.nom(widget.eleve)}\u00a0!' : 'Un nouveau super-pouvoir', textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 23, color: Colors.white)),
                                const SizedBox(height: 14),
                                if (fini)
                                  GrosBouton(key: const Key('garder-carte'), texte: 'Je garde ma carte', icone: Icons.style_rounded, couleur: const Color(0xFFC9560C), onTap: () => Navigator.of(context).pop())
                                else
                                  const SizedBox(height: 70),
                              ]),
                            ),
                          ),
                        ),
                      ),
                    ),
                  if (carte > .4) const Positioned.fill(child: IgnorePointer(child: Confettis(nombre: 120))),
                  if (flash > 0) IgnorePointer(child: ColoredBox(color: Colors.white.withValues(alpha: flash))),
                ]);
              },
            );
          }),
        ),
      );

  /// Un livre : il arrive du bord, tourne en ronde, puis file en spirale vers le centre.
  Widget _livre(int i, LivreRiko l, Offset centre, double cote, double fusion) {
    final n = widget.livres.length, entree = k(.2 + i * .1, 1, Curves.easeOutCubic), large = cote * .13;
    final a = i / n * 2 * pi + t * .9 + fusion * 7, r = cote * (.46 + .75 * (1 - entree)) * (1 - fusion);
    final p = centre + Offset(cos(a) * r, sin(a) * r * .92);
    return Positioned(
      left: p.dx - large / 2,
      top: p.dy - large * .67,
      child: Opacity(opacity: (entree * (1 - k(_eclair - .3, .3))).clamp(0, 1), child: Transform.rotate(angle: sin(t * 2 + i) * .16 + fusion * 5, child: Transform.scale(scale: 1 - .6 * fusion, child: CouvertureLivre(l, largeur: large, lu: true, marques: false)))),
    );
  }
}

class _Rayons extends CustomPainter {
  const _Rayons(this.f, this.t, this.force, this.c);
  final FlammePerfect f;
  final double t, force;
  final Offset c;
  @override
  void paint(Canvas canvas, Size s) {
    final r = s.longestSide * 1.2, p = Paint()..color = f.claire.withValues(alpha: .16 * force);
    for (var i = 0; i < 14; i++) {
      canvas.drawPath(Path()..moveTo(c.dx, c.dy)..arcTo(Rect.fromCircle(center: c, radius: r), t * 3 + i * pi / 7, pi / 15, false)..close(), p);
    }
  }

  @override
  bool shouldRepaint(_Rayons o) => o.t != t || o.force != force;
}
