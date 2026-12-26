import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/cartes.dart';
import '../data/fetes.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'choeur.dart';
import 'decor_fete.dart';
import 'voix.dart';

/// Toute la troupe chante la chanson d'une fête, costumée, dans son décor ; à « Ouvre ta carte ! », le coffre lance le cadeau.
/// Tant que [chante] est faux, la scène 3D se prépare sans se montrer.
class SceneDeChanson extends StatefulWidget {
  const SceneDeChanson({super.key, required this.progres, required this.fete, required this.chante, required this.cadeau, required this.onFini});
  final Progres progres;
  final Fete fete;
  final bool chante;
  final Widget cadeau;
  final VoidCallback onFini;
  @override
  State<SceneDeChanson> createState() => _SceneDeChansonState();
}

class _SceneDeChansonState extends State<SceneDeChanson> with TickerProviderStateMixin, WidgetsBindingObserver {
  Fete get f => widget.fete;
  late final _temps = AnimationController(vsync: this, duration: const Duration(seconds: 80));
  late final _chute = AnimationController(vsync: this, duration: const Duration(seconds: 60));
  double get t => _temps.value * (_temps.duration!.inMilliseconds / 1000);
  final _choeur = ControleurChoeur(), _lecteur = LecteurChanson();
  Chanson? _chanson;
  String _coffre = 'cache';
  bool _parti = false, _fini = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _temps
      ..addListener(_bande)
      ..addStatusListener((s) {
        if (s == AnimationStatus.completed) _finir();
      });
    unawaited(Chanson.de(f).then((c) {
      if (mounted) setState(() => _chanson = c);
    }).catchError((Object _) {}));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Anim.permises(context) ? _chute.repeat() : _chute.value = .03;
    if (widget.chante) unawaited(_chanter());
  }

  @override
  void didUpdateWidget(SceneDeChanson oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.chante) unawaited(_chanter());
  }

  Future<void> _chanter() async {
    if (_parti) return;
    _parti = true;
    unawaited(Musique.instance.changer(null));
    final c = _chanson ??= await Chanson.de(f);
    if (!mounted || _fini) return;
    final depuis = await _lecteur.jouer(c);
    if (!mounted || _fini) return unawaited(_lecteur.arreter());
    _choeur
      ..coffre('cache')
      ..chanter(c, depuis);
    _temps
      ..duration = Duration(milliseconds: (c.fin * 1000).round())
      ..forward(from: depuis / c.fin);
  }

  void _bande() {
    final c = _chanson;
    if (c == null) return;
    final e = t >= c.ouverture ? 'ouvert' : t >= c.coffre ? 'ferme' : 'cache';
    if (e == _coffre) return;
    _coffre = e;
    _choeur.coffre(e);
    if (e == 'ouvert') unawaited(HapticFeedback.heavyImpact());
  }

  void _finir() {
    if (_fini) return;
    _fini = true;
    _temps.stop();
    unawaited(_lecteur.arreter());
    _choeur.taire();
    widget.onFini();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (!_parti || _fini) return;
    if (state == AppLifecycleState.resumed) {
      unawaited(_lecteur.reprendre());
      if (_chanson != null) _choeur.chanter(_chanson!, t);
      if (_temps.value < 1) _temps.forward();
    } else if (_temps.isAnimating) {
      _temps.stop();
      unawaited(_lecteur.pause());
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _temps.dispose();
    _chute.dispose();
    _lecteur.fermer();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final sombre = Color.lerp(f.couleur, const Color(0xFF120A2A), .5)!;
    return IgnorePointer(
      ignoring: !widget.chante,
      child: Opacity(
        opacity: widget.chante ? 1 : .01,
        child: DecoratedBox(
          key: const Key('scene-chanson'),
          decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [sombre, f.couleur, Color.lerp(f.couleur, Colors.white, .72)!], stops: const [0, .55, 1])),
          child: Stack(fit: StackFit.expand, children: [
            AnimatedBuilder(animation: _temps, builder: (context, _) => SceneChoeur(controleur: _choeur, niveau: widget.progres.niveauScolaire ?? NiveauScolaire.cp, metal: Metal.or, couleur: f.couleur, temps: widget.chante ? t : null, chanson: _chanson, fete: f)),
            if (widget.chante) IgnorePointer(child: RepaintBoundary(child: CustomPaint(painter: ChutePainter(f, _chute), size: Size.infinite))),
            if (widget.chante)
              SafeArea(
                child: LayoutBuilder(
                  builder: (context, c) => AnimatedBuilder(
                    animation: _temps,
                    builder: (context, _) {
                      final ch = _chanson, ouvre = ch == null ? 0.0 : Curves.easeOutBack.transform(((t - ch.ouverture) / 2).clamp(0.0, 1.0)), l = min(min(c.maxWidth * .42, 210.0), c.maxHeight * .34);
                      return Stack(children: [
                        if (ch != null && t >= ch.ouverture)
                          Align(alignment: Alignment(0, -.55 + .3 * (1 - ouvre)), child: Transform.scale(scale: max(.02, ouvre), child: SizedBox(width: l, height: l / tailleCarte.aspectRatio, child: widget.cadeau))),
                        Positioned(
                          right: 12,
                          top: 10,
                          child: FilledButton.icon(key: const Key('passer-chanson'), style: FilledButton.styleFrom(backgroundColor: Colors.black45, minimumSize: const Size(0, 48)), onPressed: _finir, icon: const Icon(Icons.skip_next_rounded), label: const Text('Passer')),
                        ),
                        if (ch != null) Align(alignment: Alignment.bottomCenter, child: Padding(padding: const EdgeInsets.all(16), child: ParolesChantees(chanson: ch, temps: t))),
                      ]);
                    },
                  ),
                ),
              ),
          ]),
        ),
      ),
    );
  }
}
