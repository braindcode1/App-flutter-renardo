import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/familles.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'carte_ultra.dart';
import 'perfect.dart' show DosUltra;
import 'sons.dart';
import 'voix.dart';

/// La fin du jeu : toutes les cartes magiques tournent et fusionnent, la carte suprême de Riko apparaît, puis tous les
/// professeurs viennent autour de lui dire merci, et tout s'ouvre. Une seule ligne de temps, calée sur la voix ;
/// toucher l'écran avance d'une scène.
class FeteFinale extends StatefulWidget {
  const FeteFinale(this.fin, {super.key});
  final FinDuJeu fin;

  /// À appeler après la fête d'une matière : ne se montre qu'une fois, quand toutes les cartes magiques sont là.
  static Future<void> feter(BuildContext context, FinDuJeu fin, Progres progres) async {
    if (progres.finVue || !fin.finie) return;
    await progres.voirFin();
    if (context.mounted) await montrer(context, fin);
  }

  static Future<void> montrer(BuildContext context, FinDuJeu fin) => Navigator.of(context).push(PageRouteBuilder<void>(transitionDuration: const Duration(milliseconds: 400), pageBuilder: (_, _, _) => FeteFinale(fin), transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w)));

  @override
  State<FeteFinale> createState() => _FeteFinaleState();
}

class _FeteFinaleState extends State<FeteFinale> with SingleTickerProviderStateMixin {
  // les repères, en secondes : la fusion, la carte, les professeurs, le collège, les cadeaux, la fin
  static const _fusion = 4.2, _carte = 6.2, _profs = 11.2, _college = 18.4, _cadeaux = 24.6, _total = 31.0;
  static const _scenes = [_carte, _profs, _college, _cadeaux, _total - .1];
  static const _clips = [(.3, 'fin-reunies'), (_carte + .3, 'fin-supreme'), (_profs + .9, 'fin-merci'), (_college + .3, 'fin-college'), (_cadeaux + .3, 'fin-debloque')];
  static const _sons = [(.1, 'son-rideau'), (1.0, 'son-etoile-1'), (2.0, 'son-etoile-2'), (3.0, 'son-etoile-3'), (_fusion, 'son-monde'), (_carte - .1, 'son-or'), (_carte + 1, 'son-carte'), (_profs, 'son-rideau'), (_cadeaux, 'son-or')];
  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: (_total * 1000).round()));
  bool _parti = false;
  double _avant = 0;

  double get t => _temps.value * _total;
  double k(double debut, double duree, [Curve c = Curves.linear]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    if (!Anim.permises(context)) {
      _temps.value = 1;
      unawaited(Voix.instance.direSuite([for (final (_, c) in _clips) c]));
      return;
    }
    _temps.addListener(_bande);
    _temps.forward();
  }

  void _bande() {
    for (final (a, c) in _clips) {
      if (a > _avant && a <= t) unawaited(Voix.instance.direClip(c));
    }
    for (final (a, s) in _sons) {
      if (a > _avant && a <= t) unawaited(Sons.jouer(s));
    }
    if (_avant < _carte && t >= _carte) unawaited(HapticFeedback.heavyImpact());
    _avant = t;
  }

  void _suite() {
    final s = _scenes.where((x) => x > t + .3).firstOrNull;
    if (s == null || !Anim.permises(context)) return;
    unawaited(Voix.instance.arreter());
    _avant = s;
    _temps.forward(from: s / _total);
  }

  @override
  void dispose() {
    _temps.dispose();
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF070B1D),
        body: GestureDetector(
          key: const Key('fin-du-jeu'),
          behavior: HitTestBehavior.opaque,
          onTap: _suite,
          child: AnimatedBuilder(animation: _temps, builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(context, c.biggest))),
        ),
      );

  Widget _scene(BuildContext context, Size s) {
    final haut = MediaQuery.paddingOf(context).top, bas = MediaQuery.paddingOf(context).bottom;
    final centre = Offset(s.width / 2, s.height * .46), eclair = k(_carte - .1, .15) * (1 - k(_carte + .05, .9, Curves.easeOut));
    final ciel = k(_profs - .4, .8), monte = k(_profs - .5, 1.1, Curves.easeInOutCubic);
    // la carte : grande au milieu, puis en haut, au-dessus des professeurs
    final grande = min(s.width * .74, (s.height - 170) * tailleCarte.aspectRatio), petite = min(s.width * .4, s.height * .3 * tailleCarte.aspectRatio);
    final w = grande + (petite - grande) * monte, h = w / tailleCarte.aspectRatio, tour = k(_carte, 1.4, Curves.easeOutCubic);
    final y = centre.dy - h / 2 + (haut + 74 - (centre.dy - h / 2)) * monte;
    final (titre, texte) = t < _carte ? ('', '') : t < _profs ? ('La carte suprême !', '') : t < _college ? ('Merci !', 'Tu as appris avec nous, du premier au dernier cours.') : t < _cadeaux ? ('Tu es prêt !', 'Le collège t\'attend, et le monde entier aussi.') : ('Tout est débloqué !', 'Les karts, les chaussures et tous les artefacts sont à toi.');
    return Stack(clipBehavior: Clip.hardEdge, fit: StackFit.expand, children: [
      const DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(radius: 1.1, colors: [Color(0xFF6B3FC0), Color(0xFF1B1A57), Color(0xFF070B1D)]))),
      if (ciel > 0) Opacity(opacity: ciel, child: Image.asset(FinDuJeu.ciel, fit: BoxFit.cover, alignment: Alignment.bottomCenter, excludeFromSemantics: true, errorBuilder: (_, _, _) => const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF3B62C9), Color(0xFFFFC46B), Color(0xFF5FAE4A)]))))),
      if (t < _carte) for (var i = 0; i < widget.fin.magies.length; i++) _volante(i, centre, s),
      if (t > _profs - .2) ..._equipe(s, bas),
      if (t > _carte)
        Positioned(
          left: (s.width - w) / 2,
          top: y,
          width: w,
          child: Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..setEntry(3, 2, .0013)
              ..scaleByDouble(k(_carte, 1.2, Curves.easeOutBack), k(_carte, 1.2, Curves.easeOutBack), 1, 1)
              ..rotateY((1 - tour) * 6 * pi),
            child: cos((1 - tour) * 6 * pi) < 0 ? DosUltra(ElementCarte.terre) : CarteRelief(aura: ElementCarte.values[(t * 1.2).floor() % 5], brillance: .55, enfant: (p, b) => CarteSupreme(widget.fin, penche: p, t: b)),
          ),
        ),
      if (titre.isNotEmpty && t > _carte + 1)
        Positioned(
          left: 16,
          right: 16,
          top: haut + 12,
          height: 54,
          child: FittedBox(child: Text(titre, style: titreCarte.copyWith(fontSize: 44, color: const Color(0xFFFFE28A), shadows: const [Shadow(color: Color(0xFF1B1A57), blurRadius: 8), Shadow(color: Color(0xFF1B1A57), offset: Offset(0, 3))]))),
        ),
      if (texte.isNotEmpty && t > _profs + .6)
        Positioned(
          left: 18,
          right: 18,
          bottom: bas + 92,
          child: Center(
            child: Container(
              constraints: const BoxConstraints(maxWidth: 560),
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), border: Border.all(color: const Color(0xFFE0A21B), width: 3)),
              child: Text(texte, textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 18, fontWeight: FontWeight.w800, height: 1.2)),
            ),
          ),
        ),
      if (eclair > 0) IgnorePointer(child: ColoredBox(color: Colors.white.withValues(alpha: eclair))),
      if (t > _carte + .6 && Anim.permises(context)) const IgnorePointer(child: Confettis()),
      if (t > _total - 3)
        Positioned(
          left: 24,
          right: 24,
          bottom: 16 + bas,
          child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 420), child: GrosBouton(key: const Key('fin-du-jeu-fini'), texte: 'Merci Riko !', icone: Icons.favorite_rounded, couleur: ElementCarte.terre.couleur, hauteur: 62, onTap: () => Navigator.of(context).pop()))),
        ),
    ]);
  }

  /// Les cartes magiques : deux rondes qui tournent en sens contraire, puis tombent au centre.
  Widget _volante(int i, Offset centre, Size s) {
    final n = widget.fin.magies.length, dedans = i.isOdd, arrive = k(.1 + i * .07, .9, Curves.easeOutBack), fusion = k(_fusion, _carte - _fusion, Curves.easeInCubic);
    final angle = i * 2 * pi / n + (dedans ? -1 : 1) * (t * .35 + fusion * 5), r = (dedans ? .5 : 1.0) * (1 + 1.6 * (1 - arrive)) * (1 - fusion);
    final p = centre + Offset(cos(angle) * s.width * .4 * r, sin(angle) * s.height * .36 * r), w = min(s.width * .19, s.height * .13) * (1 - .6 * fusion), h = w / tailleCarte.aspectRatio;
    return Positioned(left: p.dx - w / 2, top: p.dy - h / 2, width: w, child: Opacity(opacity: arrive.clamp(0.0, 1.0), child: Transform.rotate(angle: sin(t * 2 + i) * .1 + fusion * 6, child: CarteMagie(widget.fin.magies[i]))));
  }

  /// Toute l'école : Riko au milieu, les professeurs en rangs autour de lui. Chacun arrive en sautant.
  List<Widget> _equipe(Size s, double bas) {
    final autres = [for (final p in personnages) if (p.id != 'riko') p], riko = Equipe.de('riko');
    final colonnes = s.width > s.height ? 13 : 7, rangs = (autres.length / colonnes).ceil(), sol = s.height - bas - 160;
    final h = min(s.height * .17, s.width / colonnes * 2.1), out = <Widget>[];
    void poser(Personnage p, double x, double y, double h, int ordre) {
      final a = k(_profs + ordre * .06, .7, Curves.easeOutBack), saut = a < 1 ? 0.0 : sin(t * 5 + ordre * .8).abs() * h * .05;
      out.add(Positioned(left: x - h * .35, top: y - h * a - saut, width: h * .7, height: h, child: Image.asset(p.image, fit: BoxFit.contain, alignment: Alignment.bottomCenter, excludeFromSemantics: true)));
    }

    for (final (i, p) in autres.indexed) {
      final r = i ~/ colonnes, dans = min(colonnes, autres.length - r * colonnes), c = i % colonnes;
      poser(p, s.width * (c + .5 + (colonnes - dans) / 2) / colonnes, sol - (rangs - 1 - r) * h * .5, h, i + 4);
    }
    poser(riko, s.width / 2, sol + h * .34, h * 1.45, 0);
    return out;
  }
}
