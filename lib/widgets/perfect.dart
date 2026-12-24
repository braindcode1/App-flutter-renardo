import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/progres.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'carte_ultra.dart';
import 'fin_du_jeu.dart';
import 'sons.dart';
import 'voix.dart';

/// « Perfect » : la famille est réunie. Une seule ligne de temps (comme une « timeline » GSAP) : les cinq cartes
/// arrivent, tournent en ronde, s'envolent en spirale vers le centre et fusionnent ; un éclair, le mot « PERFECT ! »,
/// puis la carte la plus forte apparaît en tournoyant dans son aura. Toucher l'écran va droit à la fin.
class Perfect extends StatefulWidget {
  const Perfect(this.famille, {super.key, this.magique});
  final FamilleCartes famille;

  /// La fête d'une matière entière : ses cartes les plus fortes fusionnent en une carte magique.
  final CarteMagique? magique;

  /// Fête chaque famille réunie que l'enfant n'a pas encore vue. À appeler après une leçon, un devoir ou un jeu.
  static Future<void> feter(BuildContext context, Contenu contenu, Progres progres, {int? lecon}) async {
    final album = Album(contenu, progres), vues = progres.ultrasVues;
    for (final a in contenu.activites) {
      if (vues.contains(a.num) || (lecon != null && a.num != lecon) || !progres.devoirFait(a.num) || !Album.catalogue.containsKey('${a.num}')) continue;
      final f = FamilleCartes(a, album);
      if (!f.complete) continue;
      await progres.voirUltra(a.num);
      if (!context.mounted) return;
      await montrer(context, f);
      if (!context.mounted) return;
      final m = f.matiere;
      if (progres.magiesVues.contains(m.id) || !objetsMagiques.containsKey(m.id)) continue;
      final magie = CarteMagique.toutes(album, [for (final x in FamilleCartes.toutes(album)) if (x.matiere.id == m.id) x]).single;
      if (!magie.gagnee) continue;
      await progres.voirMagie(m.id);
      if (!context.mounted) return;
      await montrerMagie(context, magie);
      if (!context.mounted) return;
      await FeteFinale.feter(context, FinDuJeu.de(album), progres);
      if (!context.mounted) return;
    }
  }

  static Future<void> montrer(BuildContext context, FamilleCartes f) => _ouvrir(context, Perfect(f));
  static Future<void> montrerMagie(BuildContext context, CarteMagique m) => _ouvrir(context, Perfect(m.familles.first, magique: m));
  static Future<void> _ouvrir(BuildContext context, Perfect fete) => Navigator.of(context).push(PageRouteBuilder<void>(opaque: false, transitionDuration: const Duration(milliseconds: 250), pageBuilder: (_, _, _) => fete, transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w)));

  @override
  State<Perfect> createState() => _PerfectState();
}

class _PerfectState extends State<Perfect> with SingleTickerProviderStateMixin {
  // les repères, en secondes
  static const _pas = .28, _ronde = 2.0, _fusion = 3.9, _eclair = 5.2, _mot = 5.3, _carte = 6.6, _total = 9.0;
  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: (_total * 1000).round()));
  FamilleCartes get f => widget.famille;
  CarteMagique? get magie => widget.magique;

  /// Les cartes qui tournent : la famille, ou les cartes les plus fortes de la matière.
  late final _cartes = magie == null ? [for (final m in Membre.values) CarteDeFamille(f, m, toujours: true)] : [for (final x in magie!.familles.take(5)) CarteUltra(x)];
  bool _parti = false;
  int _joue = 0;
  static const _sons = [(.05, 'son-rideau'), (.1, 'son-etoile-1'), (.4, 'son-etoile-2'), (.7, 'son-etoile-3'), (1.0, 'son-etoile-1'), (1.25, 'son-etoile-2'), (_fusion, 'son-monde'), (_eclair - .05, 'son-or'), (_carte, 'son-carte'), (_carte + .8, 'son-or')];

  double get t => _temps.value * _total;
  double k(double debut, double duree, [Curve c = Curves.linear]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    unawaited(Voix.instance.direSuite(magie == null ? const ['cartes-reunie', 'cartes-cri', 'cartes-voici-ultra'] : const ['cartes-cri', 'cartes-voici-magique']));
    if (!Anim.permises(context)) {
      _temps.value = 1;
      return;
    }
    _temps.addListener(_bande);
    _temps.forward();
  }

  void _bande() {
    while (_joue < _sons.length && t >= _sons[_joue].$1) {
      if (t - _sons[_joue].$1 < .5) unawaited(Sons.jouer(_sons[_joue].$2));
      if (_sons[_joue].$1 == _eclair - .05) unawaited(HapticFeedback.heavyImpact());
      _joue++;
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Colors.transparent,
        body: GestureDetector(
          key: const Key('perfect'),
          behavior: HitTestBehavior.opaque,
          onTap: () => _temps.value < .97 ? _temps.value = 1 : null,
          child: AnimatedBuilder(
            animation: _temps,
            builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(context, c.biggest)),
          ),
        ),
      );

  Widget _scene(BuildContext context, Size s) {
    final e = f.element, centre = Offset(s.width / 2, s.height * .44), large = min(s.width * .3, s.height * .2);
    final eclair = k(_eclair, .12) * (1 - k(_eclair + .12, .9, Curves.easeOut));
    final sort = k(_carte, 1.3, Curves.easeOutBack);
    final grande = min(s.width * .74, (s.height - 210) * tailleCarte.aspectRatio);
    // la terre tremble pendant la fusion
    final secousse = t > _fusion && t < _eclair + .4 ? Offset(sin(t * 71), cos(t * 57)) * 5 * k(_fusion, 1.2) : Offset.zero;
    return Transform.translate(
      offset: secousse,
      child: Stack(clipBehavior: Clip.none, children: [
        Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(center: const Alignment(0, -.12), radius: 1.1, colors: [Color.lerp(e.sombre, e.couleur, k(_fusion, 1.3))!, e.sombre, const Color(0xFF070B1D)])))),
        Positioned.fill(child: CustomPaint(painter: _Energie(e, t, k(_ronde, 3), centre))),
        if (t < _eclair + .1)
          for (var i = 0; i < _cartes.length; i++) _volante(i, centre, large, s),
        if (t > _fusion && t < _eclair + .3)
          Positioned(left: centre.dx - 150, top: centre.dy - 150, width: 300, height: 300, child: Transform.scale(scale: .1 + 1.5 * k(_fusion, 1.3, Curves.easeInCubic), child: DecoratedBox(decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [Colors.white, e.clair, e.clair.withValues(alpha: 0)], stops: const [.15, .45, 1]))))),
        if (t > _carte)
          Positioned(
            left: (s.width - grande) / 2,
            top: centre.dy + 10 - grande / tailleCarte.aspectRatio / 2,
            width: grande,
            child: Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, .0013)
                ..scaleByDouble(sort, sort, 1, 1)
                ..rotateY((1 - k(_carte, 1.3, Curves.easeOutCubic)) * 4 * pi),
              child: cos((1 - k(_carte, 1.3, Curves.easeOutCubic)) * 4 * pi) < 0 ? DosUltra(e) : CarteRelief(aura: e, brillance: .55, enfant: (p, b) => magie == null ? CarteUltra(f, penche: p, t: b) : CarteMagie(magie!, penche: p, t: b)),
            ),
          ),
        if (t > _mot) _perfect(s, centre),
        if (eclair > 0) Positioned.fill(child: IgnorePointer(child: ColoredBox(color: Colors.white.withValues(alpha: eclair)))),
        if (t > _carte + .7 && Anim.permises(context)) const Positioned.fill(child: IgnorePointer(child: Confettis())),
        if (t > _total - .8)
          Positioned(
            left: 24,
            right: 24,
            bottom: 24 + MediaQuery.paddingOf(context).bottom,
            child: Opacity(
              opacity: k(_total - .8, .6),
              child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 420), child: GrosBouton(key: const Key('perfect-fini'), texte: 'Je la garde !', icone: Icons.auto_awesome_rounded, couleur: e.couleur, onTap: () => Navigator.of(context).pop()))),
            ),
          ),
      ]),
    );
  }

  Widget _volante(int i, Offset centre, double large, Size s) {
    final arrive = k(.1 + i * _pas, .8, Curves.easeOutBack);
    final tour = k(_ronde - .4, _eclair - _ronde + .4, Curves.easeInCubic) * 3.2 * pi;
    final angle = -pi / 2 + i * 2 * pi / _cartes.length + tour;
    final fusion = k(_fusion, _eclair - _fusion, Curves.easeInCubic);
    final rayon = Offset(min(s.width * .34, 230), min(s.height * .27, 260)) * (1 + 2.2 * (1 - arrive)) * (1 - fusion);
    final p = centre + Offset(cos(angle) * rayon.dx, sin(angle) * rayon.dy), taille = large * (1 - .72 * fusion);
    final h = taille / tailleCarte.aspectRatio, tourne = (1 - arrive) * 2 * pi + fusion * 4 * pi;
    return Positioned(
      left: p.dx - taille / 2,
      top: p.dy - h / 2,
      width: taille,
      child: Opacity(
        opacity: arrive.clamp(0.0, 1.0),
        child: Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, .002)
            ..rotateY(tourne)
            ..rotateZ(sin(t * 2 + i) * .06),
          child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(12), boxShadow: [BoxShadow(color: f.element.clair, blurRadius: 8 + 30 * k(_ronde, 2))]), child: cos(tourne) < 0 ? DosUltra(f.element) : _cartes[i]),
        ),
      ),
    );
  }

  Widget _perfect(Size s, Offset centre) {
    const mot = 'PERFECT !';
    final monte = k(_carte - .35, .7, Curves.easeInOutCubic);
    final taille = min(s.width * .17, 96.0) * (1 - .42 * monte);
    return Positioned(
      left: 0,
      right: 0,
      top: (centre.dy - 60) * (1 - monte) + (MediaQuery.paddingOf(context).top + 14) * monte,
      child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        for (var i = 0; i < mot.length; i++)
          Transform.scale(
            scale: k(_mot + i * .06, .55, Curves.elasticOut),
            child: Transform.rotate(
              angle: sin(t * 3 + i) * .05,
              child: Stack(children: [
                Text(mot[i], style: titreCarte.copyWith(fontSize: taille, foreground: Paint()
                  ..style = PaintingStyle.stroke
                  ..strokeWidth = taille * .16
                  ..strokeJoin = StrokeJoin.round
                  ..color = f.element.sombre)),
                ShaderMask(shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.white, Color(0xFFFFE25A), Color(0xFFFF9A2E)]).createShader(r), child: Text(mot[i], style: titreCarte.copyWith(fontSize: taille, color: Colors.white))),
              ]),
            ),
          ),
      ]),
    );
  }
}

/// Les traits d'énergie qui filent vers le centre pendant la fusion.
class _Energie extends CustomPainter {
  const _Energie(this.e, this.t, this.force, this.c);
  final ElementCarte e;
  final double t, force;
  final Offset c;
  @override
  void paint(Canvas canvas, Size s) {
    if (force <= 0) return;
    final r = s.longestSide * .75;
    for (var i = 0; i < 90; i++) {
      final a = i * 2.39996, v = (t * (.35 + (i % 5) * .09) + i * .173) % 1, d = r * (1 - v);
      final o = Offset(cos(a), sin(a));
      canvas.drawLine(
          c + o * d,
          c + o * (d + 26 + 60 * v),
          Paint()
            ..strokeWidth = 1.5 + i % 3
            ..strokeCap = StrokeCap.round
            ..color = (i % 3 == 0 ? Colors.white : e.clair).withValues(alpha: .6 * force * v));
    }
  }

  @override
  bool shouldRepaint(_Energie a) => a.t != t;
}

/// La métamorphose : la carte passe d'une forme à l'autre (Éveil, Énergie, Super) dans un éclair de lumière.
class Metamorphose extends StatefulWidget {
  const Metamorphose({super.key, required this.carte, required this.metal, required this.element});
  final CarteAlbum carte;
  final Metal metal;
  final ElementCarte element;

  static Future<void> montrer(BuildContext context, CarteAlbum c, Metal m, ElementCarte e) => showDialog<void>(context: context, barrierColor: const Color(0xF20A1030), builder: (_) => Metamorphose(carte: c, metal: m, element: e));
  @override
  State<Metamorphose> createState() => _MetamorphoseState();
}

class _MetamorphoseState extends State<Metamorphose> with SingleTickerProviderStateMixin {
  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: 900 + 1900 * widget.metal.index));
  bool _parti = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    unawaited(Voix.instance.direSuite(['cartes-metamorphose']));
    if (Anim.permises(context)) {
      _temps.forward();
      for (var i = 1; i <= widget.metal.index; i++) {
        Future.delayed(Duration(milliseconds: 450 + 1900 * i - 950), () => mounted ? Sons.jouer(i == 2 ? 'son-or' : 'son-argent') : null);
      }
    } else {
      _temps.value = 1;
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        insetPadding: const EdgeInsets.symmetric(horizontal: 44, vertical: 24),
        child: AnimatedBuilder(
          animation: _temps,
          builder: (context, _) {
            final n = widget.metal.index, v = _temps.value * (900 + 1900 * n) / 1900 - .24;
            final forme = _temps.value == 1 ? n : (v + .5).floor().clamp(0, n);
            // près du passage d'une forme à l'autre, la carte n'est plus que lumière
            final ecart = n == 0 ? 1.0 : (v - (v - .5).round() - .5).abs();
            final lumiere = _temps.value == 1 || v < .1 || v > n - .1 ? 0.0 : (1 - ecart * 3.2).clamp(0.0, 1.0);
            return Column(mainAxisSize: MainAxisSize.min, children: [
              Flexible(
                child: Transform.scale(
                  scale: 1 + .1 * lumiere,
                  child: CarteRelief(
                    aura: forme == 0 && lumiere == 0 ? null : widget.element,
                    brillance: [.0, .3, .55][forme],
                    enfant: (_, _) => ColorFiltered(colorFilter: ColorFilter.mode(Colors.white.withValues(alpha: lumiere), BlendMode.srcATop), child: RectoCarte(widget.carte, Metal.values[forme])),
                  ),
                ),
              ),
              const SizedBox(height: 26),
              Formes(forme),
              const SizedBox(height: 16),
              GrosBouton(key: const Key('metamorphose-fini'), texte: 'Super !', icone: Icons.check_rounded, couleur: widget.element.couleur, hauteur: 58, onTap: () => Navigator.of(context).pop()),
            ]);
          },
        ),
      );
}

/// Les trois formes d'une carte, avec leurs étoiles ; [forme] : celle d'aujourd'hui.
class Formes extends StatelessWidget {
  const Formes(this.forme, {super.key});
  final int forme;
  @override
  Widget build(BuildContext context) => Row(children: [
        for (final (i, nom) in formes.indexed)
          Expanded(
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 250),
              margin: const EdgeInsets.symmetric(horizontal: 4),
              padding: const EdgeInsets.symmetric(vertical: 6),
              decoration: BoxDecoration(color: i <= forme ? Metal.values[i].couleur : Colors.white24, borderRadius: BorderRadius.circular(16), border: Border.all(color: i == forme ? Colors.white : Colors.transparent, width: 3)),
              child: Column(children: [
                Row(mainAxisAlignment: MainAxisAlignment.center, children: [for (var k = 0; k <= i; k++) const Icon(Icons.star_rounded, size: 18, color: Colors.white)]),
                FittedBox(child: Text(nom, style: titreCarte.copyWith(fontSize: 17, color: Colors.white))),
              ]),
            ),
          ),
      ]);
}

/// Le dos des cartes pendant la fusion : les cinq éléments autour d'une étoile.
class DosUltra extends StatelessWidget {
  const DosUltra(this.element, {super.key});
  final ElementCarte element;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          clipBehavior: Clip.antiAlias,
          foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(28), border: Border.all(color: element.clair, width: 9)),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), color: const Color(0xFF050F35)),
          child: Image.asset('assets/cartes/ultra/dos-ultra.webp', fit: BoxFit.cover, excludeFromSemantics: true),
        ),
      );
}
