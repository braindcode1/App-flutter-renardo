import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import 'anim.dart';
import 'carte_collection.dart';
import 'carte_kit.dart';
import 'carte_pays.dart';
import 'communs.dart';
import 'globe.dart';
import 'montage.dart';
import 'sons.dart';

/// Ce que le sans-faute ouvre sur la carte du monde.
class MondeFete {
  const MondeFete({required this.conquis, this.pays, this.aChoisir = 0});
  final Set<String> conquis;

  /// Le pays offert par la leçon, s'il y en a un.
  final Pays? pays;

  /// Combien de pays l'enfant peut choisir maintenant.
  final int aChoisir;
}

/// La grande fête du résultat : une seule ligne de temps (comme une « timeline » GSAP) enchaîne le rideau de couleur,
/// les lettres qui rebondissent, les étoiles qui se posent, la carte qui tournoie et le coup de tampon.
/// Le bronze, l'argent et l'or ont chacun leur lumière, leurs particules et leur élan ; le sans-faute ouvre un second
/// acte, la carte du monde.
/// Toucher l'écran va droit à la fin. Rien ne s'affiche si l'enfant a coupé les animations sur son appareil.
/// Un jeu en papier et ses feuilles déjà dessinées, prêtes à se plier.
class MontageFete {
  const MontageFete({required this.kit, required this.papier});
  final Kit kit;
  final List<ui.Image> papier;
}

class Fete extends StatefulWidget {
  const Fete({super.key, required this.titre, required this.couleur, this.etoiles, this.score, this.phrase, this.recto, this.verso, this.nom, this.mot = 'GAGNÉE', this.monde, this.montage, this.encore = 0, this.sonCarte});
  final String titre;
  final Color couleur;

  /// Les étoiles gagnées (null : pas d'étoiles, comme pour les révisions).
  final int? etoiles;

  /// Bonnes réponses et nombre de questions.
  final (int, int)? score;

  /// Une phrase à la place du score (la fin d'un jeu).
  final String? phrase;

  /// La carte gagnée ou améliorée, son dos, son nom, et le mot du tampon.
  final Widget? recto, verso;
  final String? nom;
  final String mot;

  /// Le jeu en papier gagné : sa feuille se plie sous les yeux de l'enfant.
  final MontageFete? montage;

  /// Le second acte du sans-faute.
  final MondeFete? monde;

  /// Le petit son de la carte (la forêt, le jardin).
  final String? sonCarte;

  /// Les étoiles qui manquent encore pour la carte en or.
  final int encore;
  Metal? get metal => Metal.desEtoiles(etoiles ?? 0);

  /// Vrai si l'enfant veut choisir son pays tout de suite.
  static Future<bool> montrer(BuildContext context, Fete fete) async {
    if (!Anim.permises(context)) return false;
    return await Navigator.of(context).push(PageRouteBuilder<bool>(opaque: false, transitionDuration: Duration.zero, reverseTransitionDuration: Duration.zero, pageBuilder: (_, _, _) => fete)) ?? false;
  }

  @override
  State<Fete> createState() => _FeteState();
}

class _FeteState extends State<Fete> with TickerProviderStateMixin {
  // les repères de la ligne de temps, en secondes
  static const _lettres = .35, _pasLettre = .05, _etoiles = .7, _pasEtoile = .34, _vol = .6;
  late final double _score = widget.etoiles == null ? 1.1 : _etoiles + _pasEtoile * 2 + _vol;
  late final double _carte = _score + .25, _tampon = _carte + 1.45;
  late final double _monde = _tampon + 1.0;
  late final double _montage = _score + 1.0;
  late final double _bouton = widget.montage != null ? _montage + 8.0 : widget.monde != null ? _monde + 2.9 : (widget.recto == null ? _score + .7 : _tampon + .55);
  late final double _total = _bouton + .7;

  late final _temps = AnimationController(vsync: this, duration: Duration(milliseconds: (_total * 1000).round()));
  late final _sortie = AnimationController(vsync: this, duration: const Duration(milliseconds: 480));
  late final _boucle = AnimationController(vsync: this, duration: const Duration(seconds: 12));
  late final List<double> _chocs = [
    for (var i = 0; i < (widget.etoiles ?? 0); i++) _etoiles + _pasEtoile * i + _vol,
    if (widget.recto != null) _tampon,
    if (widget.monde != null) _monde + 1.5,
    if (widget.montage != null) _montage + 7.3,
  ];
  int _vibre = 0, _joue = 0;

  /// La bande-son, calée sur la même ligne de temps.
  late final List<(double, String)> _sons = [
    (.02, 'son-rideau'),
    for (var i = 0; i < (widget.etoiles ?? 0); i++) (_etoiles + _pasEtoile * i + _vol - .05, 'son-etoile-${i + 1}'),
    if (widget.recto != null) ...[
      (_carte, 'son-carte'),
      (_carte + 1.0, 'son-${(widget.metal ?? Metal.or).name}'),
      if (widget.sonCarte case final s?) (_carte + 1.2, s),
      (_tampon - .03, 'son-tampon'),
    ],
    if (widget.monde != null) ...[(_monde, 'son-monde'), (_monde + 1.5, 'son-or')],
    if (widget.montage case final m?) ...[
      (_montage, 'son-rideau'),
      (_montage + .7, m.kit.fabrique == Fabrique.plier ? 'son-papier' : 'son-ciseaux'),
      (_montage + 2.6, 'son-papier'),
      (_montage + 4.6, 'son-construit'),
      (_montage + 5.6, 'son-carte'),
      (_montage + 6.4, 'son-or'),
      (_montage + 7.27, 'son-tampon'),
    ],
  ];

  /// La lumière du métal gagné ; sans étoiles (révisions), la couleur de la matière, plus vive.
  late final Color _vif = () {
    if (widget.metal case final m?) return const [Color(0xFFB5602B), Color(0xFF54779C), Color(0xFFDB930B)][m.index];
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
    while (_joue < _sons.length && t >= _sons[_joue].$1) {
      Sons.jouer(_sons[_joue++].$2);
    }
    while (_vibre < _chocs.length && t >= _chocs[_vibre]) {
      _vibre++;
      _vibre > (widget.etoiles ?? 0) ? HapticFeedback.heavyImpact() : HapticFeedback.lightImpact();
    }
  }

  @override
  void dispose() {
    _temps.dispose();
    _sortie.dispose();
    _boucle.dispose();
    super.dispose();
  }

  bool get _choisir => (widget.monde?.aChoisir ?? 0) > 0;

  Future<void> _toucher() async {
    if (_sortie.isAnimating || _sortie.isCompleted) return;
    if (t < _bouton) {
      _vibre = _chocs.length;
      // droit à la fin : seulement le dernier son
      _joue = max(_joue, _sons.length - 1);
      await _temps.animateTo(1, duration: const Duration(milliseconds: 350));
      return;
    }
    await _sortie.forward();
    if (mounted) Navigator.of(context).pop(_choisir);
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
    final sansCarte = widget.recto == null;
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
                metal: widget.metal,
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
          Positioned(top: yTitre, left: 12, right: 12, height: 66, child: FittedBox(child: _titre(widget.titre, _lettres))),
          if (widget.etoiles != null)
            for (var i = 0; i < 3; i++) _etoile(i, place(i), Offset(milieu, h + 60)),
          if (widget.score != null || widget.phrase != null)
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
                    constraints: BoxConstraints(maxWidth: w - 40),
                    child: Text(switch (widget.score) { (final bons, final total) => '${(bons * k(_score, .6, Curves.easeOut)).round()} / $total bonnes réponses', null => widget.phrase! }, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 18)),
                  ),
                ),
              ),
            ),
          if (widget.recto != null) ...[
            _carteQuiTourne(centreCarte, largeCarte, h),
            if (t >= _tampon - .26)
              Positioned(
                left: coin.dx - 52,
                top: coin.dy - 52,
                child: Opacity(
                  opacity: k(_tampon - .26, .1),
                  child: Transform.scale(scale: 3.4 - 2.4 * k(_tampon - .26, .26, Curves.easeInQuart) - .12 * sin(choc * pi), child: Tampon(widget.metal, taille: 104, mot: widget.mot)),
                ),
              ),
          ],
          _renardeau(s, sansCarte),
          if (widget.montage case final m? when t >= _montage) Positioned.fill(child: _acteMontage(m, s, marge)),
          if (widget.monde case final m? when t >= _monde) Positioned.fill(child: _acteMonde(m, s, marge, coin)),
          Positioned(
            left: 24,
            right: 24,
            bottom: 22 + MediaQuery.paddingOf(context).bottom,
            child: IgnorePointer(
              ignoring: t < _bouton,
              child: Transform.translate(
                offset: Offset(0, 130 * (1 - k(_bouton, .6, Curves.easeOutBack))),
                child: GrosBouton(key: const Key('fete-suite'), texte: _choisir ? 'Choisir mon pays' : (widget.montage != null ? 'Continuer' : widget.nom == null ? 'Voir mon résultat' : '${widget.nom} est à toi !'), sousTexte: widget.encore > 0 ? 'Encore ${widget.encore} étoile${widget.encore > 1 ? 's' : ''} pour l\'or' : null, icone: _choisir ? Icons.public_rounded : Icons.arrow_forward_rounded, couleur: Couleurs.orange, onTap: _toucher),
              ),
            ),
          ),
        ]),
      ),
    );
  }

  /// Les lettres tombent une par une, puis ondulent.
  Widget _titre(String titre, double debut) => Row(mainAxisSize: MainAxisSize.min, children: [
        for (final (i, l) in titre.characters.indexed)
          Builder(builder: (_) {
            final p = k(debut + i * _pasLettre, .8, Curves.elasticOut), vu = k(debut + i * _pasLettre, .12);
            final onde = sin(_boucle.value * 2 * pi * 5 - i * .55) * 3 * k(debut + .5, .6);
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
            child: Transform.scale(scale: .5 + .75 * vol - .25 * pose, child: Icon(Icons.star_rounded, size: taille, color: const [Color(0xFFFFB27A), Color(0xFFEAF1F8), Color(0xFFFFC93C)][widget.metal!.index], shadows: const [Shadow(color: Color(0x99402000), offset: Offset(0, 4)), Shadow(color: Color(0x99FFF3C4), blurRadius: 18)])),
          ),
        ),
    ]);
  }

  /// La carte arrive du fond, face cachée, tourne deux fois et demie et se dévoile.
  Widget _carteQuiTourne(Offset centre, double large, double h) {
    final a = k(_carte, 1.35, Curves.easeOutCubic), zoom = k(_carte, 1.2, Curves.easeOutBack);
    if (a == 0) return const SizedBox.shrink();
    final repos = k(_carte + 1.35, .5);
    // plus le métal est précieux, plus la carte tournoie
    final angle = (3 + 2 * widget.metal!.index) * pi * (1 - a) + sin(_boucle.value * 2 * pi * 3) * .1 * repos;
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
          child: dos ? widget.verso : widget.recto,
        ),
      ),
    );
  }

  /// Second acte, le sans-faute : la nuit s'ouvre depuis le tampon, la Terre arrive en tournant, et des drapeaux
  /// tournent autour d'elle.
  Widget _acteMonde(MondeFete m, Size s, double marge, Offset depuis) {
    final w = s.width, h = s.height;
    final arrive = k(_monde + .25, 1.3, Curves.easeOutCubic), pose = k(_monde + 1.5, .8, Curves.elasticOut);
    final cote = min(w * .84, h * .44);
    final centre = Offset(w / 2, marge + h * .15 + cote / 2);
    final but = m.pays;
    // trois tours de Terre, puis une rotation tranquille ; elle s'arrête sur le pays offert
    final lng = (but?.lng ?? 10) - 1080 * (1 - arrive) + (but == null ? _boucle.value * 360 : 0);
    final carteP = k(_monde + 1.7, .9, Curves.easeOutBack);
    final orbite = k(_monde + 1.2, .8, Curves.easeOutBack);
    final tour = (_boucle.value * 2 + (1 - arrive)) * 2 * pi;
    Widget drapeau(int i, bool devant) {
      final a = tour + i * 2 * pi / _drapeaux.length;
      if ((sin(a) > 0) != devant) return const SizedBox.shrink();
      final prof = (sin(a) + 1) / 2, large = 30 + 20 * prof;
      final p = centre + Offset(cos(a) * cote * .55, sin(a) * cote * .17 - cos(a) * cote * .12) * orbite;
      return Positioned(left: p.dx - large / 2, top: p.dy - large * .37, child: Opacity(opacity: (.45 + .55 * prof) * orbite.clamp(0, 1), child: Drapeau(Monde.de(_drapeaux[i]), largeur: large)));
    }

    final phrase = but != null ? '${but.nom} est à toi !' : (m.aChoisir > 0 ? 'Un nouveau pays t\'attend !' : 'Encore une leçon en or, et tu choisis un pays !');
    return ClipPath(
      clipper: _Rideau(k(_monde, .6, Curves.easeInOutCubic), depuis, 1.05),
      child: Stack(clipBehavior: Clip.none, children: [
        Positioned.fill(child: CustomPaint(painter: _Nuit(t: t - _monde, tour: _boucle.value, centre: centre, rayon: cote / 2, pose: t - _monde - 1.5))),
        Positioned(top: marge + h * .045, left: 12, right: 12, height: 72, child: FittedBox(child: _titre('Perfect !', _monde + .45))),
        for (var i = 0; i < _drapeaux.length; i++) drapeau(i, false),
        Positioned(
          left: centre.dx - cote / 2,
          top: centre.dy - cote / 2 + h * .5 * (1 - arrive),
          width: cote,
          height: cote,
          child: Transform.scale(scale: .08 + .84 * arrive + .08 * pose, child: Terre(lat: but?.lat.clamp(-50, 50).toDouble() ?? 20, lng: (lng + 180) % 360 - 180, conquis: m.conquis)),
        ),
        for (var i = 0; i < _drapeaux.length; i++) drapeau(i, true),
        Positioned(
          top: centre.dy + cote * .5 + 14,
          left: 20,
          right: 20,
          child: Center(
            child: Transform.scale(
              scale: k(_monde + 1.9, .6, Curves.easeOutBack),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 7),
                decoration: BoxDecoration(gradient: reflet(Metal.or), borderRadius: BorderRadius.circular(22)),
                child: Text(phrase, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 19, height: 1.15)),
              ),
            ),
          ),
        ),
        // la carte gagnée reste là, en petit, tamponnée ; et le pays offert à côté
        for (final (i, carte) in [widget.recto!, if (but != null) RectoPays(but)].indexed)
          Positioned(
            left: 22 + i * w * .29,
            bottom: 112 + MediaQuery.paddingOf(context).bottom - h * .4 * (1 - carteP),
            width: min(w * .3, h * .15),
            child: Transform.rotate(angle: i == 0 ? -.1 : .06, child: Stack(clipBehavior: Clip.none, children: [carte, Positioned(right: -14, bottom: -8, child: Tampon(Metal.or, taille: w * .13))])),
          ),
        Positioned(
          right: 6,
          bottom: 100 + MediaQuery.paddingOf(context).bottom + sin(_boucle.value * 2 * pi * 8).abs() * 12,
          child: Transform.translate(offset: Offset(220 * (1 - k(_monde + 1.8, .8, Curves.elasticOut)), 0), child: Renardeau('eleve-trophee', hauteur: min(200, h * .22))),
        ),
      ]),
    );
  }

  /// Le second acte d'un jeu : la feuille imprimée se découpe, se plie et devient l'objet ; puis sa carte arrive.
  Widget _acteMontage(MontageFete m, Size s, double marge) {
    final w = s.width, h = s.height, d = _montage, kit = m.kit;
    const debut = .5, duree = 5.0, fin = debut + duree;
    final p = ((t - d - debut) / duree).clamp(0.0, 1.0);
    final cote = min(w * 1.02, h * .56), centre = Offset(w / 2, marge + h * .16 + cote / 2);
    final large = min(w * .66, h * .56 / 1.4), fondu = k(d + fin, .35, Curves.easeInCubic);
    final carte = k(d + fin + .1, 1.0, Curves.easeOutCubic), zoom = k(d + fin + .1, .9, Curves.easeOutBack), angle = 3 * pi * (1 - carte);
    final pose = d + 7.3, choc = k(pose, .45);
    final coin = centre + Offset(large * .42, large * .55);
    final gestes = switch (kit.fabrique) {
      Fabrique.plier => const ['J\'imprime', 'Je plie', 'Je replie', 'Je joue !'],
      Fabrique.construire => const ['J\'imprime', 'Je découpe', 'Je monte', 'Je joue !'],
      Fabrique.jouer => const ['J\'imprime', 'Je découpe', 'J\'installe', 'Je joue !'],
    };
    return ClipPath(
      clipper: _Rideau(k(d, .6, Curves.easeInOutCubic), centre, 1.05),
      child: Stack(clipBehavior: Clip.none, children: [
        Positioned.fill(
          child: CustomPaint(
            painter: _Decor(
              couleur: Color.lerp(kit.couleur, Colors.white, .08)!,
              metal: null,
              eclat: const Color(0xFFFFF3C4),
              tour: _boucle.value,
              t: t - d,
              centre: centre,
              etoiles: const [],
              revele: fin + .15,
              tampon: (coin, pose - d),
            ),
          ),
        ),
        Positioned(top: marge + h * .045, left: 14, right: 14, height: 62, child: FittedBox(child: _titre(kit.titre, d + .35))),
        if (fondu < 1)
          Positioned(
            left: centre.dx - cote / 2,
            top: centre.dy - cote / 2,
            width: cote,
            height: cote,
            child: Opacity(opacity: k(d + .3, .3) * (1 - fondu), child: Transform.scale(scale: 1 - .35 * fondu, child: Montage(kit: kit, papier: m.papier, t: p))),
          ),
        if (carte > 0)
          Positioned(
            left: centre.dx - large / 2,
            top: centre.dy - large * .7,
            width: large,
            child: Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, .0014)
                ..scaleByDouble(max(.05, zoom), max(.05, zoom), 1, 1)
                ..rotateY(cos(angle) < 0 ? angle + pi : angle + sin(_boucle.value * 6 * pi) * .1 * carte),
              child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), boxShadow: const [BoxShadow(color: Colors.black45, blurRadius: 24, offset: Offset(0, 12))]), child: cos(angle) < 0 ? VersoKit(kit) : RectoKit(kit)),
            ),
          ),
        if (t >= pose - .26)
          Positioned(
            left: coin.dx - 52,
            top: coin.dy - 52,
            child: Opacity(opacity: k(pose - .26, .1), child: Transform.scale(scale: 3.4 - 2.4 * k(pose - .26, .26, Curves.easeInQuart) - .12 * sin(choc * pi), child: const Tampon(Metal.or, taille: 104, mot: 'GAGNÉ'))),
          ),
        Positioned(
          left: -4,
          bottom: 158 + MediaQuery.paddingOf(context).bottom + sin(_boucle.value * 16 * pi).abs() * 10,
          child: Transform.translate(offset: Offset(-220 * (1 - k(d + fin + .7, .8, Curves.elasticOut)), 0), child: Renardeau('eleve-trophee', hauteur: min(170, h * .19))),
        ),
        // les quatre gestes s'allument l'un après l'autre
        Positioned(
          left: 12,
          right: 12,
          bottom: 116 + MediaQuery.paddingOf(context).bottom,
          child: Row(children: [
            for (final (i, g) in gestes.indexed)
              Expanded(
                child: Transform.scale(
                  scale: k(d + .5 + i * .1, .5, Curves.easeOutBack) * (1 + .1 * sin(((p * 4 - i).clamp(0.0, 1.0)) * pi)),
                  child: Container(
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
                    decoration: BoxDecoration(color: p * 4 >= i + .02 ? Colors.white : Colors.white24, borderRadius: BorderRadius.circular(16)),
                    child: FittedBox(fit: BoxFit.scaleDown, child: Text(g, style: titreCarte.copyWith(fontSize: 15, color: p * 4 >= i + .02 ? Couleurs.encre : Colors.white))),
                  ),
                ),
              ),
          ]),
        ),
      ]),
    );
  }

  static const _drapeaux = ['fr', 'jp', 'br', 'ma', 'ca', 'in', 'au', 'sn'];

  /// Renardeau (l'image officielle) bondit dans la scène et saute de joie.
  Widget _renardeau(Size s, bool seul) {
    final p = k(seul ? _score + .1 : _carte + .7, .8, Curves.elasticOut);
    final trophee = (widget.etoiles ?? 3) == 3;
    // l'image qui applaudit est un buste : plus petite, posée derrière le bouton
    final haut = seul ? s.height * .34 : min(210.0, s.height * .24) * (trophee ? 1 : .68);
    final saut = sin(_boucle.value * 2 * pi * 8).abs() * 9 * k(_bouton, .4);
    return Positioned(
      left: seul ? 0 : -8,
      right: seul ? 0 : null,
      bottom: (trophee ? 96 : 84) + MediaQuery.paddingOf(context).bottom,
      child: IgnorePointer(
        child: Transform.translate(
          offset: Offset(seul ? 0 : -220 * (1 - p), (seul ? 420 * (1 - p) : 0) - saut),
          child: Transform.rotate(angle: seul ? 0 : .5 * (1 - p), child: Renardeau(trophee ? 'eleve-trophee' : 'applaudit', hauteur: haut)),
        ),
      ),
    );
  }
}

/// Le rideau : un rond de couleur qui s'ouvre du milieu, et se referme à la fin.
class _Rideau extends CustomClipper<Path> {
  const _Rideau(this.v, [this.depuis, this.portee = .62]);
  final double v, portee;
  final Offset? depuis;
  @override
  Path getClip(Size s) => v >= 1 ? (Path()..addRect((Offset.zero & s).inflate(40))) : (Path()..addOval(Rect.fromCircle(center: depuis ?? s.center(Offset.zero), radius: s.longestSide * portee * v)));
  @override
  bool shouldReclip(_Rideau old) => old.v != v;
}

/// Le ciel du sans-faute : étoiles qui scintillent, étoiles filantes, halo et anneau d'or autour de la Terre.
class _Nuit extends CustomPainter {
  _Nuit({required this.t, required this.tour, required this.centre, required this.rayon, required this.pose});
  final double t, tour, rayon, pose;
  final Offset centre;
  static final _r = Random(5);
  static final _ciel = [for (var i = 0; i < 90; i++) (_r.nextDouble(), _r.nextDouble(), .8 + _r.nextDouble() * 1.8, _r.nextDouble() * 6)];

  @override
  void paint(Canvas canvas, Size s) {
    final tout = (Offset.zero & s).inflate(40);
    canvas.drawRect(tout, Paint()..shader = const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF081C3F), Color(0xFF1B3F86), Color(0xFF5A3A9E)]).createShader(tout));
    for (final (x, y, g, phase) in _ciel) {
      canvas.drawCircle(Offset(x * s.width, y * s.height), g, Paint()..color = Colors.white.withValues(alpha: .3 + .6 * sin(t * 2.4 + phase).abs()));
    }
    for (var i = 0; i < 3; i++) {
      final p = ((t - .5 - i * .55) / .7).clamp(0.0, 1.0);
      if (p == 0 || p == 1) continue;
      final o = Offset(s.width * (1.05 - p * 1.2), s.height * (.05 + i * .13 + p * .22));
      canvas.drawLine(o, o + Offset(80, -28), Paint()
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round
        ..shader = LinearGradient(colors: [Colors.white.withValues(alpha: 1 - p), Colors.white.withValues(alpha: 0)]).createShader(Rect.fromPoints(o, o + const Offset(80, -28))));
    }
    if (pose <= 0) return;
    final halo = Curves.easeOut.transform((pose / .6).clamp(0.0, 1.0));
    final rayons = Path();
    for (var i = 0; i < 14; i++) {
      final a = (i / 14 + tour) * 2 * pi;
      rayons.addPolygon([centre, centre + Offset(cos(a), sin(a)) * rayon * 2.2, centre + Offset(cos(a + .22), sin(a + .22)) * rayon * 2.2], true);
    }
    canvas.drawPath(rayons, Paint()..shader = RadialGradient(colors: [const Color(0xFFFFE28A).withValues(alpha: .5 * halo), const Color(0x00FFE28A)]).createShader(Rect.fromCircle(center: centre, radius: rayon * 2)));
    _Decor.onde(canvas, centre, pose, rayon * 2);
    _Decor.gerbe(canvas, centre, pose, 90, s.width * .95, 1.4, Metal.or);
  }

  @override
  bool shouldRepaint(_Nuit old) => true;
}

/// Le fond : rayons qui tournent, poussière d'or, gerbes d'étincelles, onde de choc et confettis.
class _Decor extends CustomPainter {
  _Decor({required this.couleur, required this.metal, required this.eclat, required this.tour, required this.t, required this.centre, required this.etoiles, this.revele, this.tampon});
  final Metal? metal;
  final Color couleur, eclat;
  final double tour, t;
  final Offset centre;
  final List<(Offset, double)> etoiles;
  final double? revele;
  final (Offset, double)? tampon;

  // bronze : feuilles et cuivre ; argent : éclats de glace ; or : confettis de fête
  static const _bronze = [Color(0xFFFFB27A), Color(0xFFFFE3C2), Color(0xFFE8731A), Color(0xFFF2B33D), Color(0xFF8BC06A), Color(0xFFC0562B)];
  static const _argent = [Color(0xFFFFFFFF), Color(0xFFBFE6FF), Color(0xFFE3EAF1), Color(0xFF8FC7F2), Color(0xFFD9CCFF), Color(0xFFFFFFFF)];
  static const _or = [Color(0xFFFFC93C), Color(0xFFFFFFFF), Color(0xFFFF8A3D), Color(0xFF63D2FF), Color(0xFF8BE08B), Color(0xFFFF8FC7)];
  static final _r = Random(11);
  static final _grains = [for (var i = 0; i < 90; i++) (_r.nextDouble() * 2 * pi, .35 + _r.nextDouble() * .65, _r.nextDouble() * 6, i % 6)];
  static final _poussiere = [for (var i = 0; i < 26; i++) (_r.nextDouble(), _r.nextDouble(), 1.5 + _r.nextDouble() * 2.5)];

  static Path _eclair(Offset o, double r) => Path()
    ..moveTo(o.dx, o.dy - r)
    ..quadraticBezierTo(o.dx, o.dy, o.dx + r, o.dy)
    ..quadraticBezierTo(o.dx, o.dy, o.dx, o.dy + r)
    ..quadraticBezierTo(o.dx, o.dy, o.dx - r, o.dy)
    ..quadraticBezierTo(o.dx, o.dy, o.dx, o.dy - r);
  static Path _feuille(double r) => Path()
    ..moveTo(0, -r)
    ..quadraticBezierTo(r * .9, 0, 0, r)
    ..quadraticBezierTo(-r * .9, 0, 0, -r);

  static void gerbe(Canvas c, Offset o, double age, int nombre, double portee, double duree, Metal? metal) {
    if (age <= 0 || age >= duree) return;
    final p = age / duree, loin = Curves.easeOutCubic.transform(p);
    final palette = metal == Metal.bronze ? _bronze : (metal == Metal.argent ? _argent : _or);
    for (final (angle, force, phase, teinte) in _grains.take(nombre * (4 + (metal ?? Metal.or).index) ~/ 6)) {
      final q = o + Offset(cos(angle), sin(angle)) * portee * force * loin + Offset(0, 90 * p * p);
      c
        ..save()
        ..translate(q.dx, q.dy)
        ..rotate(phase + p * 9);
      final peinture = Paint()..color = palette[teinte].withValues(alpha: 1 - p * p);
      final g = 7.5 * (1 - p * .5);
      metal == Metal.argent ? c.drawPath(_eclair(Offset.zero, g * 1.5), peinture) : metal == Metal.bronze ? c.drawPath(_feuille(g * 1.6), peinture) : teinte.isEven ? c.drawRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset.zero, width: g * 1.4, height: g * 2.4), const Radius.circular(2)), peinture) : c.drawCircle(Offset.zero, g, peinture);
      c.restore();
    }
  }

  static void onde(Canvas c, Offset o, double age, double rayon) {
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
      if (metal == Metal.bronze) {
        // des feuilles d'automne qui tombent
        final v = (y + t * .045 * g) % 1.0;
        canvas
          ..save()
          ..translate(x * s.width + sin(t * 1.6 + y * 9) * 26, v * s.height)
          ..rotate(t * 1.3 + x * 9)
          ..drawPath(_feuille(5 + g * 1.6), Paint()..color = _bronze[(x * 60).floor() % 6].withValues(alpha: .6))
          ..restore();
        continue;
      }
      if (metal == Metal.argent) {
        // des reflets de glace qui s'allument et s'éteignent
        final f = pow(sin(t * 2.2 + x * 20), 4).toDouble();
        canvas.drawPath(_eclair(Offset(x * s.width, y * s.height), (5 + g * 3.5) * (.3 + .7 * f)), Paint()..color = Colors.white.withValues(alpha: .15 + .75 * f));
        continue;
      }
      final v = (y - t * .05 * g) % 1.0;
      canvas.drawCircle(Offset(x * s.width + sin(t * 1.4 + y * 9) * 12, v * s.height), g, Paint()..color = const Color(0xFFFFF3C4).withValues(alpha: .25 + .3 * sin(t * 3 + x * 20).abs()));
    }
    for (final (o, quand) in etoiles) {
      gerbe(canvas, o, t - quand, 26, 95, .8, metal);
      onde(canvas, o, t - quand, 74);
    }
    if (revele case final r?) {
      final age = t - r;
      if (age > 0 && age < .6) canvas.drawCircle(centre, 260 * Curves.easeOut.transform(age / .6), Paint()..color = eclat.withValues(alpha: .55 * (1 - age / .6)));
      gerbe(canvas, centre, age, 60, s.width * .75, 1.3, metal);
    }
    if (tampon case (final o, final quand)) {
      onde(canvas, o, t - quand, 190);
      gerbe(canvas, o, t - quand, 90, s.width * .8, 1.2, metal);
    } else if (etoiles.isNotEmpty) {
      gerbe(canvas, centre, t - etoiles.last.$2 - .2, 90, s.width * .8, 1.4, metal);
    }
  }

  @override
  bool shouldRepaint(_Decor old) => true;
}
