import 'dart:async';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import 'anim.dart';
import 'sons.dart';

/// « Attrape les 7 éléments » : le petit jeu montré pendant qu'une vidéo se télécharge ou qu'un livre se prépare. On touche les bulles, Riko
/// saute, l'élément se range en haut. Une manche dure dix secondes, on ne peut pas perdre, et la barre du bas montre le
/// vrai téléchargement. Il ne retarde jamais une vidéo : dès qu'elle est prête, il s'efface.
class MiniJeuAttente extends StatefulWidget {
  const MiniJeuAttente({super.key, required this.avance, this.pret = false, this.nom = 'Le film', this.suite = 'Installe-toi bien…', this.hasard});

  /// La part déjà téléchargée, de 0 à 1.
  final double avance;

  /// La vidéo est prête : Riko fait la fête, puis elle commence.
  final bool pret;
  final String nom;

  /// Écrit sous « Le film est prêt ! ».
  final String suite;
  final Random? hasard;
  String get estPret => '$nom est ${nom.startsWith('La ') ? 'prête' : 'prêt'}';

  /// Une vidéo déjà sur l'appareil s'ouvre plus vite que ça : le jeu ne fait alors pas d'éclair à l'écran.
  static const patience = Duration(milliseconds: 1200);

  /// Le temps de lire « Le film est prêt ! ».
  static const annonce = Duration(milliseconds: 1700);

  @override
  State<MiniJeuAttente> createState() => MiniJeuAttenteState();
}

/// Un écran qui prépare un livre ou un PDF : le petit jeu s'ouvre si l'attente dure, dit « prêt », puis s'efface.
mixin AttenteJouee<T extends StatefulWidget> on State<T> {
  bool jeu = false, _pret = false;
  Timer? _patience;

  void commencerAttente() {
    _patience?.cancel();
    jeu = _pret = false;
    _patience = Timer(MiniJeuAttente.patience, () {
      if (mounted) setState(() => jeu = true);
    });
  }

  /// À attendre quand tout est prêt. Si le jeu n'est pas ouvert, on n'attend pas. [rate] : le jeu s'efface tout de suite.
  Future<void> finirAttente({bool rate = false}) async {
    _patience?.cancel();
    if (!mounted || !jeu) return;
    if (!rate) {
      setState(() => _pret = true);
      await Future<void>.delayed(MiniJeuAttente.annonce);
      if (!mounted) return;
    }
    setState(() => jeu = false);
  }

  @override
  void dispose() {
    _patience?.cancel();
    super.dispose();
  }

  /// Le jeu, qui garde la forme d'un téléphone sur une tablette.
  Widget vueDuJeu(double avance, {required String nom, String suite = 'Bonne lecture !'}) => ColoredBox(
        color: const Color(0xFF16243F),
        child: Center(
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).height * .75),
            child: MiniJeuAttente(avance: avance, pret: _pret, nom: nom, suite: suite),
          ),
        ),
      );
}

/// Les éléments, dans l'ordre de la chanson du générique.
enum Element7 {
  terre('La Terre', Color(0xFF2E8B57), 'assets/cartes/ultra/element-terre.webp'),
  feu('Le Feu', Color(0xFFE8501A), 'assets/cartes/ultra/element-feu.webp'),
  eau('L\'Eau', Color(0xFF2D9FE0), 'assets/cartes/ultra/element-eau.webp'),
  air('L\'Air', Color(0xFF6A9A55), 'assets/cartes/ultra/element-air.webp'),
  ether('L\'Éther', Color(0xFF7754BC), 'assets/cartes/ultra/element-ether.webp'),
  amour('L\'Amour', Color(0xFFE0457B), 'assets/jeux/attente/element-amour.webp'),
  lumiere('La Lumière', Color(0xFFF2A51D), null);

  const Element7(this.nom, this.couleur, this.image);
  final String nom;
  final Color couleur;

  /// null : un soleil dessiné.
  final String? image;
}

class _Bulle {
  _Bulle(this.element, this.colonne, this.y, this.phase) : x = colonne;
  final Element7 element;
  final double colonne, phase;
  double x, y, age = 0;

  /// 0 : elle monte ; de 0 à 1 : elle vole vers sa place.
  double vol = 0;
  Offset depart = Offset.zero;
}

class _Eclat {
  _Eclat(this.p, this.v, this.couleur, {this.age = 0, this.confetti = false});
  Offset p, v;
  double age;
  final Color couleur;
  final bool confetti;
  double get vie => confetti ? 1.6 : .7;
}

/// Les images du jeu, lues une seule fois.
class _Images {
  final images = <String, ui.Image>{};
  static const saute = 'assets/jeux/attente/riko-saute.webp', attend = 'assets/jeux/attente/riko-attend.webp', tete = 'assets/jeux/attente/riko-tete.webp', fond = 'assets/jeux/attente/fond.webp';

  Future<void> charger() => Future.wait([
        for (final chemin in {saute, attend, tete, fond, for (final e in Element7.values) ?e.image})
          () async {
            try {
              final code = await ui.instantiateImageCodec((await rootBundle.load(chemin)).buffer.asUint8List());
              images[chemin] = (await code.getNextFrame()).image;
              code.dispose();
            } catch (_) {
              // une image absente : le jeu se dessine sans elle
            }
          }(),
      ]);

  void dispose() {
    for (final i in images.values) {
      i.dispose();
    }
  }
}

class MiniJeuAttenteState extends State<MiniJeuAttente> with SingleTickerProviderStateMixin {
  static const manche = 10.0, _felicite = 2.4;
  final _images = _Images();
  final _dessin = ValueNotifier(0);
  late final _hasard = widget.hasard ?? Random();
  late final Ticker _ticker;
  Duration _avant = Duration.zero;
  bool calme = false;

  double _temps = 0, _t = 0, _saut = 9, _prochaine = .25, _motAge = 9, _avance = 0;
  Element7? _mot;
  final _bulles = <_Bulle>[], _eclats = <_Eclat>[];
  final attrapes = <Element7>{};
  List<Element7> _file = [];
  int _derniereColonne = -1;
  Size _taille = const Size(540, 960);

  /// Un cadre couché (la vidéo d'une leçon) : pas de place pour les phrases, Riko est plus petit.
  bool get _couche => _taille.width > _taille.height;
  double get _rayon => _couche ? 66 : 50;
  double get _haut => _couche ? 90 : 226;

  @override
  void initState() {
    super.initState();
    _avance = widget.avance;
    unawaited(_images.charger().then((_) {
      if (mounted) _dessin.value++;
    }));
    _ticker = createTicker((d) {
      final pas = min(.05, (d - _avant).inMicroseconds / 1e6);
      _avant = d;
      avancer(pas);
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    calme = MediaQuery.of(context).disableAnimations;
    if (Anim.actives && !_ticker.isActive) unawaited(_ticker.start());
  }

  @override
  void didUpdateWidget(MiniJeuAttente avant) {
    super.didUpdateWidget(avant);
    if (widget.pret && !avant.pret) {
      _t = _saut = 0;
      unawaited(Sons.jouer('son-etoile-3'));
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    _dessin.dispose();
    _images.dispose();
    super.dispose();
  }

  void _nouvelleManche() {
    _t = 0;
    _prochaine = .25;
    _mot = null;
    _bulles.clear();
    attrapes.clear();
    _file = [];
  }

  void _pousser() {
    // d'abord les éléments qui manquent, dans un ordre qui change
    if (_file.isEmpty) _file = [for (final e in Element7.values) if (!attrapes.contains(e) && !_bulles.any((b) => b.element == e)) e]..shuffle(_hasard);
    final e = _file.isEmpty ? Element7.values[_hasard.nextInt(7)] : _file.removeAt(0);
    final colonnes = _couche ? const [.1, .27, .73, .9] : const [.17, .5, .83];
    var k = _hasard.nextInt(colonnes.length);
    if (k == _derniereColonne) k = (k + 1) % colonnes.length;
    _derniereColonne = k;
    // au milieu, elle naît au-dessus de Riko : jamais cachée derrière lui
    final y = _taille.height * (!_couche && k == 1 ? .5 : .74);
    _bulles.add(_Bulle(e, _taille.width * colonnes[k], y, _hasard.nextDouble() * 6));
  }

  /// Fait avancer le jeu de [d] secondes.
  @visibleForTesting
  void avancer(double d) {
    _temps += d;
    _t += d;
    _saut += d;
    _motAge += d;
    _avance += (widget.avance - _avance) * min(1, d * 5);
    if (!widget.pret) {
      if (_t < manche && (_prochaine -= d) <= 0) {
        _pousser();
        _prochaine = .72;
      }
      if (_t > manche + _felicite) _nouvelleManche();
    }
    for (final b in _bulles) {
      b.age += d;
      if (b.vol > 0) {
        b.vol += d / .45;
      } else {
        b.y -= (calme ? 75 : 105) * (_couche ? .75 : 1) * d;
        b.x = b.colonne + (calme ? 0 : sin(b.age * 1.7 + b.phase) * 16);
      }
    }
    _bulles.removeWhere((b) => b.vol > 0 ? b.vol >= 1 : b.y < _haut);
    for (final e in _eclats) {
      e.age += d;
      e.p += e.v * d;
      e.v += Offset(0, (e.confetti ? 40 : 420) * d);
    }
    _eclats.removeWhere((e) => e.age >= e.vie);
    _dessin.value++;
  }

  /// Où sont les bulles à attraper, en part de la largeur et de la hauteur.
  @visibleForTesting
  List<Offset> get bulles => [for (final b in _bulles) if (b.vol == 0) Offset(b.x / _taille.width, b.y / _taille.height)];

  void _toucher(Offset p, Size s) {
    if (widget.pret || _t > manche) return;
    final q = Offset(p.dx / s.width * _taille.width, p.dy / s.height * _taille.height);
    final b = _bulles.reversed.where((b) => b.vol == 0 && (Offset(b.x, b.y) - q).distance < _rayon + 18).firstOrNull;
    if (b == null) return;
    b
      ..vol = .001
      ..depart = Offset(b.x, b.y);
    final nouveau = attrapes.add(b.element);
    _saut = _motAge = 0;
    _mot = b.element;
    if (!calme) {
      for (var k = 0; k < 16; k++) {
        final a = k / 16 * 2 * pi, v = 90 + _hasard.nextDouble() * 170;
        _eclats.add(_Eclat(b.depart, Offset(cos(a) * v, sin(a) * v - 60), k % 3 == 0 ? Colors.white : b.element.couleur));
      }
    }
    if (nouveau && attrapes.length == 7) {
      if (!calme) {
        for (var k = 0; k < 90; k++) {
          _eclats.add(_Eclat(Offset(_hasard.nextDouble() * _taille.width, _taille.height * .1 - _hasard.nextDouble() * 160), Offset((_hasard.nextDouble() - .5) * 80, 60 + _hasard.nextDouble() * 160), Element7.values[k % 7].couleur, age: -1.2, confetti: true));
        }
      }
      unawaited(Sons.jouer('son-etoile-3'));
    } else {
      unawaited(Sons.jouer(nouveau ? 'son-etoile-1' : 'son-etoile-2'));
    }
    unawaited(HapticFeedback.selectionClick());
  }

  @override
  Widget build(BuildContext context) => Semantics(
        label: widget.pret ? widget.estPret : '${widget.nom} arrive. En attendant, un petit jeu : touche les bulles pour attraper les sept éléments.',
        value: '${(widget.avance * 100).round()} %',
        child: LayoutBuilder(builder: (context, c) {
          final s = c.biggest;
          _taille = s.width > s.height ? Size(500 * s.width / s.height, 500) : Size(540, 540 * s.height / s.width);
          return GestureDetector(
            key: const Key('mini-jeu-attente'),
            behavior: HitTestBehavior.opaque,
            onTapDown: (d) => _toucher(d.localPosition, s),
            child: RepaintBoundary(child: CustomPaint(size: s, painter: _Peintre(this), isComplex: true, willChange: true)),
          );
        }),
      );
}

class _Peintre extends CustomPainter {
  _Peintre(this.j) : super(repaint: j._dessin);
  final MiniJeuAttenteState j;
  static const _nuit = Color(0xFF16243F), _jaune = Color(0xFFFFD95A);

  static final _lisse = Paint()..filterQuality = FilterQuality.medium;

  @override
  bool shouldRepaint(_Peintre a) => true;

  void _texte(Canvas c, String s, Offset p, double corps, {Color couleur = Colors.white, Color bord = const Color(0xFF1F2340), double? largeur}) {
    if (corps < 1) return;
    TextPainter peintre(Paint? trait) => TextPainter(
          text: TextSpan(text: s, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: corps, height: 1, color: trait == null ? couleur : null, foreground: trait)),
          textAlign: TextAlign.center,
          textDirection: TextDirection.ltr,
        )..layout(maxWidth: largeur ?? double.infinity);
    final contour = peintre(Paint()
      ..style = PaintingStyle.stroke
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = corps * .24
      ..color = bord), plein = peintre(null);
    final o = p - Offset(plein.width / 2, plein.height / 2);
    contour.paint(c, o);
    plein.paint(c, o);
    contour.dispose();
    plein.dispose();
  }

  void _jeton(Canvas c, Element7 e, Offset p, double r) {
    final zone = Rect.fromCircle(center: p, radius: r), image = j._images.images[e.image];
    c
      ..save()
      ..clipPath(Path()..addOval(zone));
    if (image != null) {
      c.drawImageRect(image, Offset.zero & Size(image.width + .0, image.height + .0), zone, _lisse);
    } else if (e.image != null) {
      c.drawRect(zone, Paint()..color = e.couleur);
    } else {
      c.drawRect(zone, Paint()..shader = const RadialGradient(colors: [Colors.white, Color(0xFFFFE680), Color(0xFFF2A51D)], stops: [0, .35, 1]).createShader(zone));
      final trait = Paint()
        ..color = Colors.white
        ..strokeCap = StrokeCap.round
        ..strokeWidth = r * .09;
      for (var i = 0; i < 10; i++) {
        final a = i * pi / 5 + (j.calme ? 0 : j._temps * .6), d = Offset(cos(a), sin(a));
        c.drawLine(p + d * r * .5, p + d * r * .78, trait);
      }
    }
    c.restore();
  }

  void _bulle(Canvas c, Element7 e, Offset p, double r) {
    c
      ..drawCircle(p, r + 5, Paint()
        ..color = e.couleur.withValues(alpha: .8)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 12))
      ..drawCircle(p, r + 4, Paint()..color = Colors.white);
    _jeton(c, e, p, r);
    c.drawArc(Rect.fromCircle(center: p, radius: r * .78), 3.5, .85, false, Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = r * .1
      ..color = Colors.white.withValues(alpha: .75));
  }

  @override
  void paint(Canvas c, Size s) {
    final l = j._taille.width, h = j._taille.height, couche = j._couche, pret = j.widget.pret, t = j._t;
    const manche = MiniJeuAttenteState.manche;
    c
      ..save()
      ..clipRect(Offset.zero & s)
      ..scale(s.width / l, s.height / h);
    final ecran = Rect.fromLTWH(0, 0, l, h);
    c.drawRect(ecran, Paint()..color = const Color(0xFF3E9A72));
    if (j._images.images[_Images.fond] case final f?) {
      final z = max(l / f.width, h / f.height) * (j.calme ? 1 : 1.03 + sin(j._temps * .4) * .02);
      c.drawImageRect(f, Offset.zero & Size(f.width + .0, f.height + .0), Rect.fromCenter(center: Offset(l / 2, h / 2), width: f.width * z, height: f.height * z), _lisse);
    }
    final hautOmbre = Rect.fromLTWH(0, 0, l, couche ? 130 : 330), basOmbre = Rect.fromLTWH(0, h - (couche ? 120 : 190), l, couche ? 120 : 190);
    c
      ..drawRect(hautOmbre, Paint()..shader = LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [_nuit.withValues(alpha: .85), _nuit.withValues(alpha: 0)]).createShader(hautOmbre))
      ..drawRect(basOmbre, Paint()..shader = LinearGradient(begin: Alignment.bottomCenter, end: Alignment.topCenter, colors: [_nuit.withValues(alpha: .9), _nuit.withValues(alpha: 0)]).createShader(basOmbre));

    // ——— le haut : le temps, la consigne, les sept places ———
    final yPlaces = couche ? 46.0 : 236.0, pas = couche ? 66.0 : 62.0;
    Offset place(Element7 e) => Offset(l / 2 + (e.index - 3) * pas, yPlaces);
    if (!pret) {
      final o = couche ? const Offset(54, 48) : const Offset(54, 156), reste = (1 - t / manche).clamp(0.0, 1.0);
      final cercle = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 8
        ..strokeCap = StrokeCap.round
        ..color = Colors.white24;
      c
        ..drawCircle(o, 31, Paint()..color = _nuit)
        ..drawCircle(o, 31, cercle)
        ..drawArc(Rect.fromCircle(center: o, radius: 31), -pi / 2, 2 * pi * reste, false, cercle..color = Couleurs.or);
      _texte(c, '${(manche * reste).ceil()}', o, 28);
    }
    if (!couche) {
      _texte(c, pret ? '${j.widget.estPret} !' : 'Attrape les 7 éléments !', Offset(pret ? l / 2 : l / 2 + 34, 142), pret ? 42 : 33, couleur: _jaune);
      _texte(c, pret ? j.widget.suite : 'Touche les bulles', Offset(pret ? l / 2 : l / 2 + 34, 180), 20);
    }
    if (couche && pret) _texte(c, '${j.widget.estPret} !', Offset(l / 2, 128), 46, couleur: _jaune);
    for (final e in Element7.values) {
      final a = j.attrapes.contains(e), vole = j._bulles.any((b) => b.element == e && b.vol > 0), p = place(e);
      c
        ..drawCircle(p, 26, Paint()..color = _nuit.withValues(alpha: .6))
        ..drawCircle(p, 26, Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3
          ..color = a ? Colors.white : Colors.white54);
      if (a && !vole) _jeton(c, e, p, 24);
    }

    // ——— les bulles qui montent, puis Riko devant elles ———
    final finie = pret || t > manche, sortie = finie ? (1 - (pret ? t : t - manche) * 3).clamp(0.0, 1.0) : 1.0;
    for (final b in j._bulles.where((b) => b.vol == 0)) {
      final voile = sortie * ((b.y - j._haut) / 60).clamp(0.0, 1.0), n = min(1.0, b.age * 4);
      if (voile <= 0) continue;
      final p = Offset(b.x, b.y), r = j._rayon * n * (1.15 - .15 * n);
      if (voile < 1) c.saveLayer(Rect.fromCircle(center: p, radius: r + 30), Paint()..color = Colors.white.withValues(alpha: voile));
      _bulle(c, b.element, p, r);
      if (voile < 1) c.restore();
    }
    final hr = couche ? 300.0 : 400.0, lr = hr * .75, sol = h - (couche ? 72 : 118);
    c.drawOval(Rect.fromCenter(center: Offset(l / 2, sol - 6), width: lr * .6, height: 32), Paint()
      ..color = Colors.black38
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 9));
    final fete = pret || (finie && j.attrapes.isNotEmpty), ts = fete && !j.calme ? j._saut % .95 : j._saut;
    var feuille = _Images.attend, k = j.calme ? 0 : (j._temps * 12).floor() % 20, saut = 0.0;
    if (ts < .95) {
      feuille = _Images.saute;
      k = min(19, (ts * 20).floor());
      final u = (ts - .22) / .5;
      if (u > 0 && u < 1) saut = sin(u * pi) * hr * .13;
    }
    if (j._images.images[feuille] case final f?) {
      final cl = f.width / 5, ch = f.height / 4;
      c.drawImageRect(f, Rect.fromLTWH(k % 5 * cl, (k ~/ 5) * ch, cl, ch), Rect.fromLTWH(l / 2 - lr / 2, sol - hr + 22 - saut, lr, hr), _lisse);
    }
    for (final b in j._bulles.where((b) => b.vol > 0)) {
      final u = b.vol * b.vol * (3 - 2 * b.vol), p = Offset.lerp(b.depart, place(b.element), u)! - Offset(0, sin(u * pi) * 40);
      _bulle(c, b.element, p, j._rayon + (24 - j._rayon) * u);
    }
    for (final e in j._eclats) {
      final peint = Paint()..color = e.couleur.withValues(alpha: (1 - max(0, e.age) / e.vie).clamp(0, 1));
      if (e.confetti) {
        c
          ..save()
          ..translate(e.p.dx, e.p.dy)
          ..rotate(e.age * 5 + e.p.dx)
          ..drawRect(const Rect.fromLTWH(-6, -4, 12, 8), peint)
          ..restore();
      } else {
        c.drawCircle(e.p, 6, peint);
      }
    }
    if (j._mot case final m? when j._motAge < .9 && !finie) _texte(c, '${m.nom} !', Offset(l / 2, couche ? 128 : 318), 54 * min(1, j._motAge * 7), bord: m.couleur);
    if (!pret && finie) {
      final n = j.attrapes.length, y = couche ? 128.0 : h * .37;
      _texte(c, n == 7 ? 'Les 7 ! Bravo !' : n > 0 ? 'Bravo !' : 'On recommence !', Offset(l / 2, y), (couche ? 50 : 60) * min(1, (t - manche) * 5), couleur: _jaune);
      if (n > 0 && n < 7 && !couche) _texte(c, n > 1 ? '$n éléments attrapés' : '1 élément attrapé', Offset(l / 2, y + 58), 30);
    }

    // ——— le vrai téléchargement ———
    final a = pret ? 1.0 : j._avance.clamp(0.0, 1.0), barre = Rect.fromLTWH(40, h - (couche ? 54 : 62), l - 80, 20);
    c
      ..drawRRect(RRect.fromRectAndRadius(barre, const Radius.circular(10)), Paint()..color = Colors.white30)
      ..drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(barre.left, barre.top, max(20, barre.width * a), 20), const Radius.circular(10)), Paint()..color = Couleurs.or);
    if (j._images.images[_Images.tete] case final f?) {
      final pasDeCourse = a < 1 && !j.calme ? sin(j._temps * 6).abs() * 5 : 0.0;
      c.drawImageRect(f, Offset.zero & Size(f.width + .0, f.height + .0), Rect.fromLTWH((barre.left + barre.width * a - 26).clamp(8, l - 62), barre.top - 44 - pasDeCourse, 52, 52 * f.height / f.width), _lisse);
    }
    _texte(c, pret ? 'C\'est parti !' : '${j.widget.nom} arrive… ${(a * 100).round()} %', Offset(l / 2, h - (couche ? 18 : 24)), 19);
    c.restore();
  }
}
