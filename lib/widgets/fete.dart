import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'communs.dart';

/// La grande fête du résultat : une seule ligne de temps (comme une « timeline » GSAP) enchaîne le rideau de couleur,
/// les lettres qui rebondissent, les étoiles qui se posent, la carte qui tournoie et le coup de tampon.
/// Toucher l'écran va droit à la fin. Rien ne s'affiche si l'enfant a coupé les animations sur son appareil.
class Fete extends StatefulWidget {
  const Fete({super.key, required this.titre, required this.couleur, this.etoiles, this.score, this.carte, this.metal});
  final String titre;
  final Color couleur;

  /// Les étoiles gagnées (null : pas d'étoiles, comme pour les révisions).
  final int? etoiles;

  /// Bonnes réponses et nombre de questions.
  final (int, int)? score;

  /// La carte gagnée ou améliorée, avec son métal.
  final CarteAlbum? carte;
  final Metal? metal;

  static Future<void> montrer(BuildContext context, Fete fete) async {
    if (!Anim.permises(context)) return;
    await Navigator.of(context).push(PageRouteBuilder<void>(opaque: false, transitionDuration: Duration.zero, reverseTransitionDuration: Duration.zero, pageBuilder: (_, _, _) => fete));
  }

  @override
  State<Fete> createState() => _FeteState();
}

class _FeteState extends State<Fete> with TickerProviderStateMixin {
  // les repères de la ligne de temps, en secondes
  static const _lettres = .35, _pasLettre = .05, _etoiles = .7, _pasEtoile = .34, _vol = .6;
  late final double _score = widget.etoiles == null ? 1.1 : _etoiles + _pasEtoile * 2 + _vol;
  late final double _carte = _score + .25, _tampon = _carte + 1.45;
  late final double _bouton = widget.carte == null ? _score + .7 : _tampon + .55;
  late final double _total = _bouton + .7;

  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: (_total * 1000).round()));
  late final _sortie = AnimationController(vsync: this, duration: const Duration(milliseconds: 480));
  late final _boucle = AnimationController(vsync: this, duration: const Duration(seconds: 12));
  late final List<double> _chocs = [
    for (var i = 0; i < (widget.etoiles ?? 0); i++) _etoiles + _pasEtoile * i + _vol,
    if (widget.carte != null) _tampon,
  ];
  int _vibre = 0;

  /// La couleur de la matière, plus lumineuse : un brun d'histoire devient un ambre de fête.
  late final Color _vif = () {
    final c = HSLColor.fromColor(widget.couleur);
    return c.withSaturation(max(c.saturation, .72)).withLightness(c.lightness.clamp(.4, .5)).toColor();
  }();

  double get t => _temps.value * _total;

  /// Avancement de 0 à 1 d'un moment de la ligne de temps.
  double k(double debut, double duree, [Curve courbe = Curves.linear]) => courbe.transform(((t - debut) / duree).clamp(0.0, 1.0));

  @override
  void initState() {
    super.initState();
    _temps.addListener(_vibrer);
    _temps.forward();
    _boucle.repeat();
  }

  /// Une petite vibration à chaque étoile posée, une plus forte au coup de tampon.
  void _vibrer() {
    while (_vibre < _chocs.length && t >= _chocs[_vibre]) {
      _vibre++;
      _vibre == _chocs.length && widget.carte != null ? HapticFeedback.heavyImpact() : HapticFeedback.lightImpact();
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    _sortie.dispose();
    _boucle.dispose();
    super.dispose();
  }

  Future<void> _toucher() async {
    if (_sortie.isAnimating || _sortie.isCompleted) return;
    if (t < _bouton) {
      _vibre = _chocs.length;
      await _temps.animateTo(1, duration: const Duration(milliseconds: 350));
      return;
    }
    await _sortie.forward();
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: false,
        onPopInvokedWithResult: (parti, _) {
          if (!parti) _toucher();
        },
        child: Semantics(
          label: widget.titre,
          child: GestureDetector(
            key: const Key('fete'),
            behavior: HitTestBehavior.opaque,
            onTap: _toucher,
            child: Material(
              type: MaterialType.transparency,
              child: LayoutBuilder(
                builder: (context, place) => AnimatedBuilder(
                  animation: Listenable.merge([_temps, _sortie, _boucle]),
                  builder: (_, _) => _scene(context, place.biggest),
                ),
              ),
            ),
          ),
        ),
      );

  Widget _scene(BuildContext context, Size s) {
    final marge = MediaQuery.paddingOf(context).top;
    final h = s.height, w = s.width;
    final milieu = w / 2;
    final sansCarte = widget.carte == null;
    final yTitre = marge + h * (sansCarte ? .12 : .045), yEtoiles = yTitre + 112.0;
    final ecart = min(104.0, w * .26);
    Offset place(int i) => Offset(milieu + (i - 1) * ecart, yEtoiles + (i == 1 ? -8 : 10));
    final yScore = widget.etoiles == null ? yEtoiles - 30 : yEtoiles + 54;
    final hautCarte = min(w * .68 * 1.4, h - yScore - 48 - 118), largeCarte = hautCarte / 1.4;
    final centreCarte = Offset(milieu + w * .05, yScore + 44 + hautCarte / 2);
    final coin = centreCarte + Offset(largeCarte * .42, hautCarte * .36);

    // la secousse après le coup de tampon
    final choc = sansCarte ? 1.0 : k(_tampon, .45);
    final secousse = choc > 0 && choc < 1 ? Offset(sin(choc * 40) * 9 * (1 - choc), cos(choc * 34) * 7 * (1 - choc)) : Offset.zero;

    final ouvert = k(0, .6, Curves.easeInOutCubic) * (1 - Curves.easeInCubic.transform(_sortie.value));
    return ClipPath(
      clipper: _Rideau(ouvert),
      child: Transform.translate(
        offset: secousse,
        child: Stack(clipBehavior: Clip.none, children: [
          Positioned.fill(
            child: CustomPaint(
              painter: _Decor(
                couleur: _vif,
                eclat: widget.metal?.eclat ?? const Color(0xFFFFE9A8),
                tour: _boucle.value,
                t: t,
                centre: sansCarte ? Offset(milieu, yEtoiles) : centreCarte,
                etoiles: [for (var i = 0; i < (widget.etoiles ?? 0); i++) (place(i), _etoiles + _pasEtoile * i + _vol)],
                revele: sansCarte ? null : _carte + 1.05,
                tampon: sansCarte ? null : (coin, _tampon),
              ),
            ),
          ),
          Positioned(top: yTitre, left: 12, right: 12, height: 66, child: FittedBox(child: _titre())),
          if (widget.etoiles != null)
            for (var i = 0; i < 3; i++) _etoile(i, place(i), Offset(milieu, h + 60)),
          if (widget.score case (final bons, final total))
            Positioned(
              top: yScore,
              left: 0,
              right: 0,
              child: Center(
                child: Transform.scale(
                  scale: k(_score, .5, Curves.easeOutBack),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 3),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
                    child: Text('${(bons * k(_score, .6, Curves.easeOut)).round()} / $total bonnes réponses', style: titreCarte.copyWith(fontSize: 18)),
                  ),
                ),
              ),
            ),
          if (widget.carte case final c?) ...[
            _carteQuiTourne(c, centreCarte, largeCarte, h),
            if (t >= _tampon - .26)
              Positioned(
                left: coin.dx - 52,
                top: coin.dy - 52,
                child: Opacity(
                  opacity: k(_tampon - .26, .1),
                  child: Transform.scale(scale: 3.4 - 2.4 * k(_tampon - .26, .26, Curves.easeInQuart) - .12 * sin(choc * pi), child: Tampon(widget.metal, taille: 104)),
                ),
              ),
          ],
          _renardeau(s, sansCarte),
          Positioned(
            left: 24,
            right: 24,
            bottom: 22 + MediaQuery.paddingOf(context).bottom,
            child: IgnorePointer(
              ignoring: t < _bouton,
              child: Transform.translate(
                offset: Offset(0, 130 * (1 - k(_bouton, .6, Curves.easeOutBack))),
                child: GrosBouton(key: const Key('fete-suite'), texte: widget.carte == null ? 'Voir mon résultat' : '${widget.carte!.nom} est à toi !', icone: Icons.arrow_forward_rounded, couleur: Couleurs.orange, onTap: _toucher),
              ),
            ),
          ),
        ]),
      ),
    );
  }

  /// Les lettres tombent une par une, puis ondulent.
  Widget _titre() => Row(mainAxisSize: MainAxisSize.min, children: [
        for (final (i, l) in widget.titre.characters.indexed)
          Builder(builder: (_) {
            final p = k(_lettres + i * _pasLettre, .8, Curves.elasticOut), vu = k(_lettres + i * _pasLettre, .12);
            final onde = sin(_boucle.value * 2 * pi * 5 - i * .55) * 3 * k(_etoiles, .6);
            return Opacity(
              opacity: vu,
              child: Transform(
                alignment: Alignment.bottomCenter,
                transform: Matrix4.identity()
                  ..translateByDouble(0, -90 * (1 - p) + onde, 0, 1)
                  ..rotateZ((i.isEven ? -.5 : .5) * (1 - p)),
                child: Text(l, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 52, height: 1.1, color: i % 3 == 1 ? const Color(0xFFFFE28A) : Colors.white, shadows: const [Shadow(color: Colors.black38, offset: Offset(0, 4))])),
              ),
            );
          }),
      ]);

  /// Une étoile monte du bas en tournant sur elle-même et se pose dans son creux.
  Widget _etoile(int i, Offset but, Offset depart) {
    final taille = i == 1 ? 96.0 : 80.0;
    final debut = _etoiles + _pasEtoile * i;
    final gagnee = i < widget.etoiles!;
    final vol = k(debut, _vol, Curves.easeOutCubic), pose = k(debut + _vol - .08, .7, Curves.elasticOut);
    final p = Offset.lerp(depart, but, vol)! + Offset(sin(vol * pi) * (i - 1.2) * 90, 0);
    final creux = k(_lettres + .3 + i * .08, .4, Curves.easeOutBack);
    return Stack(clipBehavior: Clip.none, children: [
      Positioned(left: but.dx - taille / 2, top: but.dy - taille / 2, child: Transform.scale(scale: creux, child: Icon(Icons.star_rounded, size: taille, color: Colors.black26))),
      if (gagnee && vol > 0)
        Positioned(
          left: p.dx - taille / 2,
          top: p.dy - taille / 2,
          child: Transform.rotate(
            angle: (1 - vol) * pi * 4,
            child: Transform.scale(scale: .5 + .75 * vol - .25 * pose, child: Icon(Icons.star_rounded, size: taille, color: const Color(0xFFFFC93C), shadows: const [Shadow(color: Color(0xFF9A5B00), offset: Offset(0, 4)), Shadow(color: Color(0x99FFF3C4), blurRadius: 18)])),
          ),
        ),
    ]);
  }

  /// La carte arrive du fond, face cachée, tourne deux fois et demie et se dévoile.
  Widget _carteQuiTourne(CarteAlbum c, Offset centre, double large, double h) {
    final a = k(_carte, 1.35, Curves.easeOutCubic), zoom = k(_carte, 1.2, Curves.easeOutBack);
    if (a == 0) return const SizedBox.shrink();
    final repos = k(_carte + 1.35, .5);
    final angle = 5 * pi * (1 - a) + sin(_boucle.value * 2 * pi * 3) * .1 * repos;
    final dos = cos(angle) < 0;
    return Positioned(
      left: centre.dx - large / 2,
      top: centre.dy - large * .7 + h * .4 * (1 - a),
      width: large,
      child: Transform(
        alignment: Alignment.center,
        transform: Matrix4.identity()
          ..setEntry(3, 2, .0014)
          ..scaleByDouble(max(.05, zoom), max(.05, zoom), 1, 1)
          ..rotateY(dos ? angle + pi : angle)
          ..rotateZ((1 - a) * -.5),
        child: DecoratedBox(
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), boxShadow: const [BoxShadow(color: Colors.black45, blurRadius: 24, offset: Offset(0, 12))]),
          child: dos ? VersoCarte(c.collection) : RectoCarte(c, widget.metal!),
        ),
      ),
    );
  }

  /// Renardeau (l'image officielle) bondit dans la scène et saute de joie.
  Widget _renardeau(Size s, bool seul) {
    final p = k(seul ? _score + .1 : _carte + .7, .8, Curves.elasticOut);
    final haut = seul ? s.height * .34 : min(210.0, s.height * .24);
    final saut = sin(_boucle.value * 2 * pi * 8).abs() * 9 * k(_bouton, .4);
    return Positioned(
      left: seul ? 0 : -8,
      right: seul ? 0 : null,
      bottom: 96 + MediaQuery.paddingOf(context).bottom,
      child: IgnorePointer(
        child: Transform.translate(
          offset: Offset(seul ? 0 : -220 * (1 - p), (seul ? 420 * (1 - p) : 0) - saut),
          child: Transform.rotate(angle: seul ? 0 : .5 * (1 - p), child: Renardeau((widget.etoiles ?? 3) == 3 ? 'eleve-trophee' : 'applaudit', hauteur: haut)),
        ),
      ),
    );
  }
}

/// Le rideau : un rond de couleur qui s'ouvre du milieu, et se referme à la fin.
class _Rideau extends CustomClipper<Path> {
  const _Rideau(this.v);
  final double v;
  @override
  Path getClip(Size s) => v >= 1 ? (Path()..addRect((Offset.zero & s).inflate(40))) : (Path()..addOval(Rect.fromCircle(center: s.center(Offset.zero), radius: s.longestSide * .62 * v)));
  @override
  bool shouldReclip(_Rideau old) => old.v != v;
}

/// Le fond : rayons qui tournent, poussière d'or, gerbes d'étincelles, onde de choc et confettis.
class _Decor extends CustomPainter {
  _Decor({required this.couleur, required this.eclat, required this.tour, required this.t, required this.centre, required this.etoiles, this.revele, this.tampon});
  final Color couleur, eclat;
  final double tour, t;
  final Offset centre;
  final List<(Offset, double)> etoiles;
  final double? revele;
  final (Offset, double)? tampon;

  static const _palette = [Color(0xFFFFC93C), Color(0xFFFFFFFF), Color(0xFFFF8A3D), Color(0xFF63D2FF), Color(0xFF8BE08B), Color(0xFFFF8FC7)];
  static final _r = Random(11);
  static final _grains = [for (var i = 0; i < 90; i++) (_r.nextDouble() * 2 * pi, .35 + _r.nextDouble() * .65, _r.nextDouble() * 6, i % 6)];
  static final _poussiere = [for (var i = 0; i < 26; i++) (_r.nextDouble(), _r.nextDouble(), 1.5 + _r.nextDouble() * 2.5)];

  void _gerbe(Canvas c, Offset o, double age, int nombre, double portee, double duree) {
    if (age <= 0 || age >= duree) return;
    final p = age / duree, loin = Curves.easeOutCubic.transform(p);
    for (final (angle, force, phase, teinte) in _grains.take(nombre)) {
      final q = o + Offset(cos(angle), sin(angle)) * portee * force * loin + Offset(0, 90 * p * p);
      c
        ..save()
        ..translate(q.dx, q.dy)
        ..rotate(phase + p * 9);
      final peinture = Paint()..color = _palette[teinte].withValues(alpha: 1 - p * p);
      final g = 7.5 * (1 - p * .5);
      teinte.isEven ? c.drawRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset.zero, width: g * 1.4, height: g * 2.4), const Radius.circular(2)), peinture) : c.drawCircle(Offset.zero, g, peinture);
      c.restore();
    }
  }

  void _onde(Canvas c, Offset o, double age, double rayon) {
    if (age <= 0 || age >= .5) return;
    final p = age / .5;
    c.drawCircle(o, rayon * Curves.easeOutCubic.transform(p), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 14 * (1 - p)
      ..color = Colors.white.withValues(alpha: .8 * (1 - p)));
  }

  @override
  void paint(Canvas canvas, Size s) {
    final tout = (Offset.zero & s).inflate(40);
    canvas.drawRect(tout, Paint()..shader = RadialGradient(center: Alignment(centre.dx / s.width * 2 - 1, centre.dy / s.height * 2 - 1), radius: 1.1, colors: [Color.lerp(couleur, Colors.white, .18)!, couleur, Color.lerp(couleur, Colors.black, .38)!], stops: const [0, .45, 1]).createShader(tout));
    final rayon = s.longestSide;
    final fort = revele == null ? .16 : .1 + .22 * ((t - revele!) / .5).clamp(0.0, 1.0);
    final rayons = Path();
    for (var i = 0; i < 16; i++) {
      final a = (i / 16 + tour) * 2 * pi;
      rayons.addPolygon([centre, centre + Offset(cos(a), sin(a)) * rayon, centre + Offset(cos(a + .19), sin(a + .19)) * rayon], true);
    }
    canvas.drawPath(rayons, Paint()..shader = RadialGradient(colors: [eclat.withValues(alpha: fort), eclat.withValues(alpha: 0)]).createShader(Rect.fromCircle(center: centre, radius: rayon * .75)));
    for (final (x, y, g) in _poussiere) {
      final v = (y - t * .05 * g) % 1.0;
      canvas.drawCircle(Offset(x * s.width + sin(t * 1.4 + y * 9) * 12, v * s.height), g, Paint()..color = const Color(0xFFFFF3C4).withValues(alpha: .25 + .3 * sin(t * 3 + x * 20).abs()));
    }
    for (final (o, quand) in etoiles) {
      _gerbe(canvas, o, t - quand, 26, 95, .8);
      _onde(canvas, o, t - quand, 74);
    }
    if (revele case final r?) {
      final age = t - r;
      if (age > 0 && age < .6) canvas.drawCircle(centre, 260 * Curves.easeOut.transform(age / .6), Paint()..color = eclat.withValues(alpha: .55 * (1 - age / .6)));
      _gerbe(canvas, centre, age, 60, s.width * .75, 1.3);
    }
    if (tampon case (final o, final quand)) {
      _onde(canvas, o, t - quand, 190);
      _gerbe(canvas, o, t - quand, 90, s.width * .8, 1.2);
    } else if (etoiles.isNotEmpty) {
      _gerbe(canvas, centre, t - etoiles.last.$2 - .2, 90, s.width * .8, 1.4);
    }
  }

  @override
  bool shouldRepaint(_Decor old) => true;
}
