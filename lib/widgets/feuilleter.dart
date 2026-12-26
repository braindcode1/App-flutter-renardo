import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import 'anim.dart';
import 'sons.dart';

/// Un livre qu'on lit à l'écran. La page se tourne avec le doigt, comme du papier, avec son bruit ; les flèches font pareil,
/// deux doigts agrandissent, et le livre s'ouvre en plein écran.
/// [chapitres] : un mot et sa page, pour y aller d'un geste.
class Feuilleter extends StatefulWidget {
  const Feuilleter({super.key, required this.total, required this.page, this.format = a4, this.chapitres = const [], this.couleur = Couleurs.sapin, this.encre = Couleurs.encre, this.debut = 0, this.plein = false, this.ou, this.apres, this.marge = 22});
  static const a4 = Size(595, 842);
  final int total;
  final Widget Function(int n) page;
  final Size format;
  final List<(String, int)> chapitres;
  final Color couleur, encre;

  /// La page ouverte au départ.
  final int debut;

  /// La page ouverte, suivie et choisie de l'extérieur : l'écran a alors ses propres boutons, et la barre s'en va.
  final ValueNotifier<int>? ou;

  /// Ce qu'on fait en tournant la dernière page.
  final VoidCallback? apres;
  final double marge;

  /// Déjà en plein écran : la croix referme, et rend la page où l'on est.
  final bool plein;
  @override
  State<Feuilleter> createState() => _FeuilleterState();
}

class _FeuilleterState extends State<Feuilleter> with SingleTickerProviderStateMixin {
  /// La page ouverte, à la virgule : 3,4, la page 3 est tournée aux quatre dixièmes.
  late final _ou = AnimationController.unbounded(vsync: this, value: widget.debut.toDouble());
  late final _mots = [for (final _ in widget.chapitres) GlobalKey()];
  final _loupe = TransformationController();
  late int i = widget.debut;
  int _prise = 0;
  bool _agrandi = false;
  int get _ici => widget.chapitres.lastIndexWhere((c) => c.$2 <= i);

  @override
  void initState() {
    super.initState();
    widget.ou?.addListener(_suivre);
    _loupe.addListener(() {
      final a = _loupe.value.getMaxScaleOnAxis() > 1.02;
      if (a != _agrandi) setState(() => _agrandi = a);
    });
  }

  void _suivre() {
    if (widget.ou!.value != i) _aller(widget.ou!.value);
  }

  @override
  void dispose() {
    widget.ou?.removeListener(_suivre);
    _ou.dispose();
    _loupe.dispose();
    super.dispose();
  }

  /// Une page voisine se tourne. Plus loin, on y saute, et c'est la dernière feuille qui se tourne.
  void _aller(int n) {
    n = n.clamp(0, widget.total - 1);
    if (n != i) {
      unawaited(Sons.jouer('son-page-${n.isEven ? 1 : 2}', volume: .8));
      if ((n - i).abs() > 1) _ou.value = (n > i ? n - 1 : n + 1).toDouble();
      _loupe.value = Matrix4.identity();
      setState(() => i = n);
      widget.ou?.value = n;
      if (_ici >= 0) {
        if (_mots[_ici].currentContext case final c?) unawaited(Scrollable.ensureVisible(c, alignment: .5, duration: Anim.permises(context) ? const Duration(milliseconds: 220) : Duration.zero));
      }
    }
    if (Anim.permises(context)) {
      unawaited(_ou.animateTo(n.toDouble(), duration: Duration(milliseconds: (560 * (n - _ou.value).abs()).round().clamp(160, 560)), curve: Curves.easeOutCubic));
    } else {
      _ou.value = n.toDouble();
    }
  }

  Future<void> _pleinEcran() async {
    unawaited(SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky));
    final n = await Navigator.of(context, rootNavigator: true).push<int>(PageRouteBuilder<int>(
      transitionDuration: const Duration(milliseconds: 260),
      pageBuilder: (_, _, _) => Scaffold(
        backgroundColor: const Color(0xFF141B33),
        body: Feuilleter(total: widget.total, page: widget.page, format: widget.format, couleur: widget.couleur, encre: Colors.white, debut: i, plein: true),
      ),
      transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: .9, end: 1.0).animate(CurvedAnimation(parent: a, curve: Curves.easeOutCubic)), child: w)),
    ));
    unawaited(SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge));
    if (!mounted || n == null || n == i) return;
    _ou.value = n.toDouble();
    setState(() => i = n);
  }

  Widget _bouton(String cle, String mot, IconData icone, VoidCallback? onTap) => IconButton.filled(
        key: Key(cle),
        tooltip: mot,
        style: IconButton.styleFrom(backgroundColor: widget.couleur, foregroundColor: Colors.white, minimumSize: const Size(50, 50)),
        icon: Icon(icone, size: 30),
        onPressed: onTap,
      );

  /// Une feuille, tournée de [v] (0 : à plat, 1 : passée) autour de sa reliure, à gauche. La lumière glisse dessus.
  Widget _feuille(int n, double v, Size s) => Positioned.fill(
        key: ValueKey(n),
        child: Offstage(
          offstage: v >= 1,
          child: Transform(
            alignment: Alignment.centerLeft,
            transform: v == 0
                ? Matrix4.identity()
                : (Matrix4.identity()
                  ..setEntry(3, 2, .0011)
                  ..rotateY(v * pi * .56)
                  ..rotateZ(-sin(v * pi) * .025)),
            child: DecoratedBox(
              decoration: BoxDecoration(boxShadow: [if (v > 0) BoxShadow(color: Colors.black.withValues(alpha: .35 * (1 - v)), blurRadius: 22, offset: const Offset(9, 5))]),
              child: Stack(fit: StackFit.expand, children: [
                FittedBox(child: SizedBox.fromSize(size: widget.format, child: RepaintBoundary(child: widget.page(n)))),
                if (v > 0)
                  IgnorePointer(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          stops: [0, (.25 + v * .4).clamp(0, 1), (.5 + v * .4).clamp(0, 1), 1],
                          colors: [Colors.black.withValues(alpha: .34 * sin(v * pi / 2)), Colors.black.withValues(alpha: .10 * v), Colors.white.withValues(alpha: .30 * sin(v * pi)), Colors.black.withValues(alpha: .22 * v)],
                        ),
                      ),
                    ),
                  ),
              ]),
            ),
          ),
        ),
      );

  Widget _livre(Size s) => AnimatedBuilder(
        animation: _ou,
        builder: (_, _) {
          final p = _ou.value.clamp(0.0, widget.total - 1.0), bas = p.floor(), v = p - bas;
          return Stack(clipBehavior: Clip.none, children: [
            const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(color: Colors.white, boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 14, offset: Offset(3, 7))]))),
            // la page d'après attend dessous, celle d'avant est déjà tournée : prêtes toutes les deux
            for (var n = min(bas + 2, widget.total - 1); n >= max(bas - 1, 0); n--) _feuille(n, n < bas ? 1 : (n == bas ? v : 0), s),
          ]);
        },
      );

  @override
  Widget build(BuildContext context) {
    final ici = _ici;
    final pages = LayoutBuilder(
      key: const Key('cahier-pages'),
      builder: (_, c) {
        final marge = widget.plein ? 0.0 : widget.marge, l = min(c.maxWidth - 2 * marge, c.maxHeight * widget.format.aspectRatio), s = Size(l, l / widget.format.aspectRatio);
        return GestureDetector(
          behavior: HitTestBehavior.opaque,
          // agrandie, la page se promène sous le doigt ; sinon, le doigt la tourne
          onHorizontalDragStart: _agrandi ? null : (_) => _prise = i,
          onHorizontalDragUpdate: _agrandi ? null : (d) => _ou.value = (_ou.value - d.primaryDelta! / s.width).clamp(max(0, _prise - 1), min(widget.total - 1, _prise + 1)).toDouble(),
          onHorizontalDragEnd: _agrandi
              ? null
              : (d) {
                  final e = _ou.value - _prise, vite = d.primaryVelocity ?? 0;
                  if (_prise == widget.total - 1 && vite < -250 && e >= 0) widget.apres?.call();
                  _aller(vite < -250 && e > 0 || e > .35 ? _prise + 1 : (vite > 250 && e < 0 || e < -.35 ? _prise - 1 : _prise));
                },
          onHorizontalDragCancel: _agrandi ? null : () => _aller(i),
          child: Center(child: InteractiveViewer(transformationController: _loupe, maxScale: 4, panEnabled: _agrandi, clipBehavior: Clip.none, child: SizedBox.fromSize(size: s, child: _livre(s)))),
        );
      },
    );
    final barre = Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
      child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
        _bouton('page-avant', 'Page d\'avant', Icons.arrow_back_rounded, i == 0 ? null : () => _aller(i - 1)),
        Flexible(
          child: FittedBox(child: Text('Page ${i + 1} sur ${widget.total}', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: widget.encre))),
        ),
        if (widget.plein) _bouton('quitter-plein-ecran', 'Quitter le plein écran', Icons.fullscreen_exit_rounded, () => Navigator.of(context).pop(i)) else _bouton('plein-ecran', 'Plein écran', Icons.fullscreen_rounded, () => unawaited(_pleinEcran())),
        _bouton('page-apres', 'Page d\'après', Icons.arrow_forward_rounded, i == widget.total - 1 ? null : () => _aller(i + 1)),
      ]),
    );
    if (widget.plein) {
      return PopScope<int>(
        canPop: false,
        onPopInvokedWithResult: (fait, _) => fait ? null : Navigator.of(context).pop(i),
        child: SafeArea(child: Column(children: [Expanded(child: pages), barre])),
      );
    }
    return Column(children: [
      if (widget.chapitres.isNotEmpty)
        SizedBox(
          height: 54,
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(children: [
              for (final (n, (nom, page)) in widget.chapitres.indexed)
                Padding(
                  key: _mots[n],
                  padding: const EdgeInsets.only(right: 7),
                  child: ChoiceChip(
                    key: Key('chapitre-$page'),
                    showCheckmark: false,
                    label: Text(nom),
                    labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: n == ici ? Colors.white : Couleurs.encre),
                    selected: n == ici,
                    selectedColor: widget.couleur,
                    backgroundColor: Colors.white,
                    onSelected: (_) => _aller(page),
                  ),
                ),
            ]),
          ),
        ),
      Expanded(child: pages),
      if (widget.ou == null) barre,
    ]);
  }
}
