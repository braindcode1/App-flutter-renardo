import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/noel.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_noel.dart';
import '../widgets/choeur.dart';
import '../widgets/scene_web.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';

enum ActeNoel { bonjour, chanson, carte }

/// Noël à l'école de Riko : il a mis l'habit du Père Noël, les profs sont ses lutins, et toute la troupe chante sous la
/// neige. À « Ouvre-la ! », la carte apparaît. Le 25 décembre, l'enfant l'ouvre et découvre le pouvoir de sa classe ;
/// avant, elle reste emballée.
class EcranNoel extends StatefulWidget {
  const EcranNoel({super.key, required this.progres, required this.onFini, this.depart = ActeNoel.bonjour});
  final Progres progres;
  final VoidCallback onFini;
  final ActeNoel depart;

  static Future<void> ouvrir(BuildContext context, Progres progres, {ActeNoel depart = ActeNoel.bonjour}) => Navigator.of(context).push(PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 450),
        pageBuilder: (context, _, _) => EcranNoel(progres: progres, depart: depart, onFini: () => Navigator.of(context).pop()),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));

  @override
  State<EcranNoel> createState() => EcranNoelState();
}

@visibleForTesting
class EcranNoelState extends State<EcranNoel> with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  Progres get p => widget.progres;
  late ActeNoel acte = widget.depart;
  late final _temps = AnimationController(vsync: this, duration: const Duration(seconds: 8));
  double get t => _temps.value * _duree;
  double get _duree => switch (acte) { ActeNoel.bonjour => 8.2, ActeNoel.chanson => _chanson?.fin ?? 160, ActeNoel.carte => 600 };
  double k(double debut, double duree, [Curve c = Curves.easeOutCubic]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));

  final _choeur = ControleurChoeur(), _lecteur = LecteurChanson();
  Chanson? _chanson;
  String _coffre = 'cache';
  bool _parti = false, _tranquille = false;
  final _coeurs = <(double, double, double)>[];

  /// Le jour J : la carte s'ouvre. [_gagnee] : elle vient de s'ouvrir, ou elle est déjà à lui.
  late final bool _jourJ = p.carteNoelAOuvrir;
  late PouvoirNoel? _gagnee = _jourJ ? null : (p.anneeCarteNoel == NoelDeRiko.anneeDe(Progres.maintenant()) ? p.carteNoel : null);
  double _ouverteA = -9;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _temps.addStatusListener((s) {
      if (s == AnimationStatus.completed && !_tranquille && acte != ActeNoel.carte) _suite();
    });
    _temps.addListener(_bande);
    unawaited(Chanson.noel().then((c) {
      if (mounted) setState(() => _chanson = c);
    }).catchError((Object _) {}));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    _tranquille = !Anim.permises(context);
    unawaited(Musique.instance.changer(null));
    unawaited(precacheImage(AssetImage(PouvoirNoel.de(p.niveauScolaire).image), context, onError: (_, _) {}));
    _entrer(acte);
  }

  void _entrer(ActeNoel x) {
    unawaited(Voix.instance.arreter());
    if (acte == ActeNoel.chanson && x != ActeNoel.chanson) {
      unawaited(_lecteur.arreter());
      _choeur.taire();
    }
    setState(() {
      acte = x;
      _coeurs.clear();
    });
    _temps
      ..duration = Duration(milliseconds: (_duree * 1000).round())
      ..value = 0;
    switch (x) {
      case ActeNoel.bonjour:
        unawaited(Sons.jouer('son-rideau'));
        unawaited(Voix.instance.direClip('noel-spectacle'));
        _tranquille ? _temps.value = 1 : _temps.forward();
      case ActeNoel.chanson:
        unawaited(_chanter());
      case ActeNoel.carte:
        unawaited(Sons.jouer('son-or'));
        unawaited(Voix.instance.direSuite(_gagnee != null ? [_gagnee!.clip, 'noel-jeu'] : [_jourJ ? 'noel-carte' : 'noel-patience']));
        _tranquille ? _temps.value = .02 : _temps.forward();
    }
  }

  Future<void> _chanter() async {
    final c = _chanson ??= await Chanson.noel();
    if (!mounted || acte != ActeNoel.chanson) return;
    final depuis = await _lecteur.jouer(c);
    if (!mounted || acte != ActeNoel.chanson) return unawaited(_lecteur.arreter());
    _coffre = 'cache';
    _choeur
      ..coffre('cache')
      ..chanter(c, depuis);
    _temps
      ..duration = Duration(milliseconds: (c.fin * 1000).round())
      ..forward(from: depuis / c.fin);
  }

  void _bande() {
    final c = _chanson;
    if (acte != ActeNoel.chanson || c == null) return;
    final e = t >= c.ouverture ? 'ouvert' : t >= c.coffre ? 'ferme' : 'cache';
    if (e == _coffre) return;
    _coffre = e;
    _choeur.coffre(e);
    if (e == 'ouvert') unawaited(HapticFeedback.heavyImpact());
  }

  void _suite() => acte == ActeNoel.carte ? widget.onFini() : _entrer(ActeNoel.values[acte.index + 1]);

  Future<void> _ouvrirLaCarte() async {
    if (!_jourJ || _gagnee != null) return;
    unawaited(HapticFeedback.heavyImpact());
    unawaited(Sons.jouer('son-or'));
    final gagnee = await p.ouvrirCarteNoel();
    if (!mounted) return;
    setState(() {
      _gagnee = gagnee;
      _ouverteA = _tranquille ? -9 : t;
    });
    unawaited(Voix.instance.direSuite([gagnee.clip, 'noel-jeu']));
  }

  void _toucher(TapDownDetails d) {
    if (acte == ActeNoel.chanson) {
      setState(() => _coeurs.add((d.localPosition.dx, d.localPosition.dy, t)));
      if (_coeurs.length > 24) _coeurs.removeAt(0);
    } else if (acte == ActeNoel.bonjour && !_tranquille && t > .8) {
      _suite();
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (acte == ActeNoel.chanson && _chanson != null) {
        unawaited(_lecteur.reprendre());
        _choeur.chanter(_chanson!, t);
        if (_temps.value < 1) _temps.forward();
      } else if (!_tranquille && _temps.value < 1) {
        _temps.forward();
      }
    } else if (_temps.isAnimating) {
      _temps.stop();
      unawaited(_lecteur.pause());
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _temps.dispose();
    _lecteur.fermer();
    unawaited(Voix.instance.arreter());
    unawaited(Musique.instance.changer(Musique.accueil));
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF7A101B),
        body: AnnotatedRegion<SystemUiOverlayStyle>(
          value: SystemUiOverlayStyle.light,
          child: GestureDetector(
            key: const Key('noel'),
            behavior: HitTestBehavior.opaque,
            onTapDown: _toucher,
            child: AnimatedBuilder(animation: _temps, builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(context, c.biggest))),
          ),
        ),
      );

  Widget _titre(String texte, double haut, {double taille = 48, double debut = .2}) => Positioned(
        left: 16,
        right: 16,
        top: haut,
        height: taille * 1.35,
        child: Transform.scale(scale: k(debut, .7, Curves.easeOutBack), child: FittedBox(child: Text(texte, style: titreCarte.copyWith(fontSize: taille, color: Colors.white, shadows: const [Shadow(color: Color(0xFF5A0A12), blurRadius: 12), Shadow(color: Color(0xFF5A0A12), offset: Offset(0, 3))])))),
      );

  Widget _scene(BuildContext context, Size s) {
    final m = MediaQuery.paddingOf(context), chante = acte == ActeNoel.chanson, niveau = p.niveauScolaire ?? NiveauScolaire.cp;
    return Stack(clipBehavior: Clip.hardEdge, fit: StackFit.expand, children: [
      const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF7A101B), Color(0xFFC92634), Color(0xFFFBE3E5)], stops: [0, .58, 1]))),
      if (acte != ActeNoel.carte)
        Positioned.fill(
          child: IgnorePointer(
            child: Opacity(
              opacity: chante ? 1 : .01,
              child: SceneChoeur(controleur: _choeur, niveau: niveau, metal: Metal.or, couleur: Couleurs.noel, temps: chante ? t : null, chanson: _chanson, noel: true),
            ),
          ),
        ),
      // la scène 3D a sa propre neige
      if (!chante || !SceneWeb.actif) IgnorePointer(child: CustomPaint(painter: NeigePainter(t), size: Size.infinite)),
      ...switch (acte) { ActeNoel.bonjour => _bonjour(s, m), ActeNoel.chanson => _laChanson(s, m), ActeNoel.carte => _laCarte(s, m) },
      for (final (x, y, d) in _coeurs)
        if (t - d < 1.6 && t >= d)
          Positioned(left: x - 22, top: y - 30 - (t - d) * 130, child: IgnorePointer(child: Opacity(opacity: (1 - (t - d) / 1.6).clamp(0.0, 1.0), child: Icon(x.round().isEven ? Icons.favorite_rounded : Icons.ac_unit_rounded, size: 44, color: Colors.white, shadows: const [Shadow(color: Colors.black38, blurRadius: 6)])))),
      if (acte != ActeNoel.carte)
        Positioned(
          right: 12,
          top: m.top + 10,
          child: Material(
            color: Colors.black.withValues(alpha: .4),
            borderRadius: BorderRadius.circular(24),
            child: InkWell(
              key: const Key('noel-suite'),
              borderRadius: BorderRadius.circular(24),
              onTap: _suite,
              child: Padding(padding: const EdgeInsets.fromLTRB(18, 11, 12, 11), child: Row(mainAxisSize: MainAxisSize.min, children: [Text(chante ? 'Passer' : 'La chanson', style: titreCarte.copyWith(fontSize: 18, color: Colors.white)), const Icon(Icons.skip_next_rounded, color: Colors.white, size: 26)])),
            ),
          ),
        ),
    ]);
  }

  List<Widget> _bonjour(Size s, EdgeInsets m) {
    final h = min(s.height * .44, s.width * .95), l = min(s.width * .98, s.height * .62), monte = k(0, 1, Curves.easeOutBack);
    return [
      _titre('Joyeux Noël !', m.top + 74, taille: 60),
      Positioned(left: (s.width - l) / 2, top: s.height * .3 - sin(t * 6).abs() * 14 + (1 - k(1.4, .9, Curves.easeOutBack)) * s.height, width: l, height: l * .5, child: Image.asset('assets/fetes/lutins.webp', fit: BoxFit.contain, excludeFromSemantics: true)),
      Positioned(left: (s.width - h) / 2, top: s.height * .86 - h * monte - sin(t * 4).abs() * 10, width: h, height: h, child: Image.asset('assets/fetes/riko-pere-noel.webp', fit: BoxFit.contain, alignment: Alignment.bottomCenter, excludeFromSemantics: true)),
      Positioned(
        left: 18,
        right: 18,
        bottom: m.bottom + 22,
        child: Center(child: Container(constraints: const BoxConstraints(maxWidth: 560), padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), border: Border.all(color: Couleurs.noel, width: 4)), child: Text('Ho ho ho ! Les lutins et moi, on a une chanson pour toi !', textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 19, fontWeight: FontWeight.w800, height: 1.25)))),
      ),
    ];
  }

  List<Widget> _laChanson(Size s, EdgeInsets m) {
    final c = _chanson, ouvre = c == null ? 0.0 : k(c.ouverture, 2.2, Curves.easeOutBack), w = min(s.width * .4, s.height * .24 * tailleCarte.aspectRatio);
    return [
      if (c != null && t >= c.ouverture)
        Positioned(
          left: (s.width - w) / 2,
          top: s.height * .3 - (s.height * .17) * ouvre + sin(t * 2) * 6,
          width: w,
          child: Transform(alignment: Alignment.center, transform: Matrix4.identity()..setEntry(3, 2, .0013)..scaleByDouble(max(.05, ouvre), max(.05, ouvre), 1, 1)..rotateY((1 - k(c.ouverture, 3.2)) * 6 * pi), child: _gagnee != null ? CarteNoel(_gagnee!) : DosNoel(texte: _jourJ ? null : '25 décembre')),
        ),
      if (c != null) Positioned(left: 14, right: 14, bottom: m.bottom + 18, child: Center(child: ParolesChantees(chanson: c, temps: t))),
    ];
  }

  List<Widget> _laCarte(Size s, EdgeInsets m) {
    final g = _gagnee, w = min(s.width * .74, (s.height - m.top - m.bottom - 290) * tailleCarte.aspectRatio), h = w / tailleCarte.aspectRatio, f = ((t - _ouverteA) / 1.5).clamp(0.0, 1.0), tour = Curves.easeOutCubic.transform(f), angle = g == null ? sin(t * 2) * .12 : (1 - tour) * 5 * pi;
    final eclat = g == null ? .4 + .2 * sin(t * 3) : 1.0;
    return [
      _titre(g != null ? 'Ton pouvoir de Noël !' : _jourJ ? 'Ta carte de Noël !' : 'Bientôt Noël !', m.top + 34, taille: 44),
      Positioned(
        left: (s.width - w) / 2,
        top: m.top + 110 + max(0.0, (s.height - m.top - m.bottom - 290 - h) / 2),
        width: w,
        height: h,
        child: Semantics(
          button: g == null && _jourJ,
          label: g == null ? 'Ouvrir la carte' : null,
          child: GestureDetector(
            key: const Key('carte-noel'),
            onTap: _ouvrirLaCarte,
            child: Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()..setEntry(3, 2, .0012)..rotateY(angle)..scaleByDouble(g == null ? 1 + .02 * sin(t * 4) : 1, g == null ? 1 + .02 * sin(t * 4) : 1, 1, 1),
              child: DecoratedBox(
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(w * .07), boxShadow: [BoxShadow(color: const Color(0xFFFFE28A).withValues(alpha: .85 * eclat), blurRadius: 50, spreadRadius: 4)]),
                child: g != null && cos(angle) >= 0 ? CarteNoel(g) : DosNoel(texte: _jourJ ? null : '25 décembre'),
              ),
            ),
          ),
        ),
      ),
      if (g != null && f < 1) IgnorePointer(child: ColoredBox(color: Colors.white.withValues(alpha: (1 - f * 2.2).clamp(0.0, .9)))),
      if (g != null && f > .4 && Anim.permises(context)) const IgnorePointer(child: Confettis(nombre: 110)),
      Positioned(
        left: 20,
        right: 20,
        bottom: m.bottom + 18,
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Text(g != null ? 'Range-la bien : tu peux la jouer une fois dans chaque duel de cartes !' : _jourJ ? 'Riko te l\'offre. Touche-la pour découvrir son pouvoir !' : 'Elle s\'ouvre le 25 décembre. Encore un peu de patience !', textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 18, fontWeight: FontWeight.w800, height: 1.2, color: Couleurs.encre)),
              const SizedBox(height: 12),
              if (g == null && _jourJ)
                GrosBouton(key: const Key('ouvrir-carte'), texte: 'J\'ouvre ma carte !', icone: Icons.card_giftcard_rounded, couleur: Couleurs.noel, hauteur: 72, onTap: _ouvrirLaCarte)
              else
                GrosBouton(key: const Key('noel-fini'), texte: g != null ? 'Merci Riko !' : 'À bientôt !', icone: Icons.favorite_rounded, couleur: Couleurs.noel, hauteur: 66, onTap: widget.onFini),
            ]),
          ),
        ),
      ),
    ];
  }
}

/// Une neige douce, en trois profondeurs.
class NeigePainter extends CustomPainter {
  NeigePainter(this.t, {this.nombre = 90, this.couleur = Colors.white});
  final double t;
  final int nombre;
  final Color couleur;
  @override
  void paint(Canvas canvas, Size s) {
    final r = Random(5), p = Paint();
    for (var i = 0; i < nombre; i++) {
      final z = 1 + i % 3, x = r.nextDouble() * s.width, y = (r.nextDouble() * (s.height + 40) + t * (16 + z * 15)) % (s.height + 40) - 20;
      p.color = couleur.withValues(alpha: .35 + .18 * z);
      canvas.drawCircle(Offset(x + sin(t * .8 + i) * 12 * z, y), 1.1 + z * 1.3, p);
    }
  }

  @override
  bool shouldRepaint(NeigePainter old) => old.t != t;
}
