import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../data/cartes.dart';
import '../data/passage.dart';
import '../data/perfection.dart';
import '../data/personnages.dart';
import '../data/profils.dart';
import '../data/scolarite.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_pays.dart';
import '../widgets/carte_perfect.dart';
import '../widgets/carte_ultra.dart';
import '../widgets/choeur.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'scolarite.dart' show couleurDeClasse;

/// Les actes de la grande fête, dans l'ordre. Un acte vide (aucun pays, aucune carte Ultra…) est sauté.
enum Acte { debut, cartes, monde, ultra, diplomes, riko, profs, chanson, coffre, cadeaux, perfect, bienvenue, livre }

/// La manière dont les cartes arrivent : une par classe.
enum ArriveeCartes { eventail, cascade, vague, spirale, ronde, fusee }

/// La grande fête du passage de classe : toutes les cartes de l'année, les pays, les cartes Ultra Instinct, les diplômes, les
/// bravos de Riko et des profs, la chanson, le coffre-cadeau, puis la nouvelle classe et le cahier de vacances.
/// Dix-huit fêtes : six classes (l'arrivée des cartes, la danse, les couleurs, le cadeau) et trois métaux (la lumière et
/// les feux). Toucher l'écran avance d'un acte ; pendant la chanson, cela envoie des cœurs.
class FeteDeClasse extends StatefulWidget {
  const FeteDeClasse({super.key, required this.annee, required this.vers, required this.prenom, this.depart = Acte.debut});
  final AnneeFinie annee;

  /// La classe d'après ; la même : il la refait ; null : la sixième est finie.
  final NiveauScolaire? vers;
  final String prenom;
  final Acte depart;

  /// Renvoie « livre » si l'enfant veut voir son cahier de vacances.
  static Future<String?> montrer(BuildContext context, AnneeFinie annee, NiveauScolaire? vers) => Navigator.of(context).push(PageRouteBuilder<String>(
        transitionDuration: const Duration(milliseconds: 500),
        pageBuilder: (_, _, _) => FeteDeClasse(annee: annee, vers: vers, prenom: annee.progres.surnom),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));

  @override
  State<FeteDeClasse> createState() => FeteDeClasseState();
}

@visibleForTesting
class FeteDeClasseState extends State<FeteDeClasse> with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  AnneeFinie get a => widget.annee;
  NiveauScolaire get niveau => a.niveau;
  Metal get metal => a.metal;
  late final Color couleur = couleurDeClasse(niveau), nuit = Color.lerp(couleur, const Color(0xFF0C0A24), .78)!;
  bool get refait => widget.vers == niveau;

  static const _profs = ['ours', 'loup', 'petitpois', 'orange'], _clipsProfs = ['prof-bruno', 'prof-lupo', 'prof-pisette', 'prof-orangine'];
  static const _bravos = ['Tu sais compter, calculer, et surtout, tu n\'abandonnes jamais.', 'Tu connais de grandes histoires, et tu commences la tienne.', 'Toute l\'école chante pour toi !', 'Prends de l\'élan, et saute dans la classe d\'après !'];

  late final List<Acte> actes = [
    Acte.debut,
    if (a.cartes.isNotEmpty) Acte.cartes,
    if (a.pays.isNotEmpty) Acte.monde,
    if (a.ultras.isNotEmpty) Acte.ultra,
    if (a.faites.isNotEmpty) Acte.diplomes,
    Acte.riko,
    Acte.profs,
    Acte.chanson,
    Acte.coffre,
    Acte.cadeaux,
    if (a.parfaite) Acte.perfect,
    Acte.bienvenue,
    Acte.livre,
  ];

  /// La carte cachée, gagnée avec de l'or partout.
  late final CarteSecrete secrete = a.progres.cartesCachees.where((c) => c.flamme.niveau == niveau).firstOrNull ?? (flamme: FlammePerfect.de(niveau), eleve: Perfection.eleveChoisi);
  late Acte acte = widget.depart;

  /// L'heure dans l'acte, en secondes.
  late final _temps = AnimationController(vsync: this, duration: const Duration(seconds: 5));
  double get t => _temps.value * _duree(acte);
  double k(double debut, double duree, [Curve c = Curves.easeOutCubic]) => c.transform(((t - debut) / duree).clamp(0.0, 1.0));

  final _choeur = ControleurChoeur(), _lecteur = LecteurChanson();
  Chanson? _chanson;
  String _coffre = 'cache';
  double _avant = 0;
  bool _parti = false, _tranquille = false;
  final _coeurs = <(double, double, double)>[];

  double _duree(Acte x) => switch (x) {
        Acte.debut => 5.4,
        Acte.cartes => 7.5,
        Acte.monde => 5.2,
        Acte.ultra => 6.8,
        Acte.diplomes => 6.4,
        Acte.riko => 5.6,
        Acte.profs => 22,
        Acte.chanson => _chanson?.fin ?? 129,
        Acte.coffre => 5,
        Acte.cadeaux => 7,
        Acte.perfect => 16,
        Acte.bienvenue => 6.4,
        Acte.livre => 5,
      };

  /// Dans l'acte « Perfect », l'instant où la flamme se réveille.
  static const _eclair = 5.4;

  /// Ces deux actes attendent l'enfant.
  bool _attend(Acte x) => x == Acte.coffre || x == Acte.livre;

  String get _clipBienvenue => widget.vers == null
      ? 'classe-cinquieme'
      : refait
          ? 'classe-refaire'
          : const {NiveauScolaire.ce1: 'classe-ce1', NiveauScolaire.ce2: 'classe-ce2', NiveauScolaire.cm1: 'classe-cm1', NiveauScolaire.cm2: 'classe-cm2'}[widget.vers] ?? 'classe-sixieme';

  List<(double, String)> _clips(Acte x) => switch (x) {
        Acte.debut => const [(.5, 'classe-debut')],
        Acte.cartes => const [(.4, 'classe-cartes')],
        Acte.monde => const [(.4, 'classe-monde')],
        Acte.ultra => const [(.4, 'classe-ultra')],
        Acte.diplomes => const [(.4, 'classe-diplomes')],
        Acte.riko => [(.5, 'classe-${metal.name}')],
        Acte.profs => [(.3, 'classe-profs'), for (var i = 0; i < 4; i++) (2.9 + i * 4.8, _clipsProfs[i])],
        Acte.chanson => const [],
        Acte.coffre => const [(.4, 'classe-coffre')],
        Acte.cadeaux => const [(.6, 'classe-cadeau')],
        Acte.perfect => [const (.2, 'perfect-attends'), (_eclair, secrete.eleve.fille ? 'perfect-princesse' : 'perfect-cri'), const (_eclair + 4.2, 'perfect-carte')],
        Acte.bienvenue => [(.7, _clipBienvenue)],
        Acte.livre => const [(.4, 'classe-livre')],
      };

  List<(double, String)> _sons(Acte x) => switch (x) {
        Acte.debut => const [(.1, 'son-rideau'), (1.2, 'son-or')],
        Acte.cartes => [(.2, 'son-carte'), (1.6, 'son-bronze'), if (metal.index > 0) (2.8, 'son-argent'), if (metal.index > 1) (4, 'son-or'), (5, 'son-etoile-3')],
        Acte.monde => const [(.2, 'son-monde')],
        Acte.ultra => const [(.1, 'son-or'), (1, 'son-carte'), (2.4, 'son-carte')],
        Acte.diplomes => const [(.2, 'son-papier'), (1.6, 'son-tampon')],
        Acte.riko => [(.1, 'son-etoile-${metal.index + 1}')],
        Acte.profs => const [(.1, 'son-rideau')],
        Acte.chanson => const [],
        Acte.coffre => const [(.1, 'son-construit')],
        Acte.cadeaux => const [(0, 'son-or'), (1, 'son-carte'), (2, 'son-carte'), (3, 'son-carte')],
        Acte.perfect => const [(.1, 'son-monde'), (1.4, 'son-etoile-1'), (2.6, 'son-etoile-2'), (3.8, 'son-etoile-3'), (_eclair - .1, 'son-or'), (_eclair + 1.2, 'son-or'), (_eclair + 3, 'son-carte')],
        Acte.bienvenue => const [(.1, 'son-monde'), (1, 'son-or')],
        Acte.livre => const [(.2, 'son-papier')],
      };

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _temps
      ..addListener(_bande)
      ..addStatusListener((s) {
        if (s == AnimationStatus.completed && !_tranquille && !_attend(acte)) _suite();
      });
    if (actes.contains(Acte.perfect)) unawaited(DessinPerfect.preparer(Perfection.eleveChoisi.id));
    unawaited(Chanson.charger().then((c) {
      if (mounted) setState(() => _chanson = c);
    }).catchError((Object _) {}));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_parti) return;
    _parti = true;
    _tranquille = !Anim.permises(context);
    unawaited(Musique.instance.changer(null)); // la fête a sa musique
    for (final f in ['fetes/voute-diplomes', 'fetes/coffre-ferme', 'fetes/coffre-ouvert', 'fetes/riko-diplome']) {
      unawaited(precacheImage(AssetImage('assets/$f.webp'), context, onError: (_, _) {}));
    }
    _entrer(acte);
  }

  void _entrer(Acte x) {
    unawaited(Voix.instance.arreter());
    if (acte == Acte.chanson && x != Acte.chanson) {
      unawaited(_lecteur.arreter());
      _choeur.taire();
    }
    setState(() {
      acte = x;
      _avant = -1;
      _coeurs.clear();
    });
    _temps.duration = Duration(milliseconds: (_duree(x) * 1000).round());
    if (_tranquille) {
      // sans animation : l'image finie, et un bouton pour la suite
      _temps.value = 1;
      if (x == Acte.chanson) {
        _temps.value = 0;
        unawaited(_chanter());
      } else {
        unawaited(Voix.instance.direSuite([for (final (_, c) in _clips(x)) c]));
      }
    } else {
      _temps.value = 0;
      if (x == Acte.chanson) {
        unawaited(_chanter());
      } else {
        _temps.forward();
      }
    }
  }

  Future<void> _chanter() async {
    final c = _chanson ??= await Chanson.charger();
    if (!mounted || acte != Acte.chanson) return;
    final depuis = await _lecteur.jouer(c);
    if (!mounted || acte != Acte.chanson) return unawaited(_lecteur.arreter());
    _coffre = 'cache';
    _choeur
      ..coffre('cache')
      ..chanter(c, depuis);
    _temps
      ..duration = Duration(milliseconds: (c.fin * 1000).round())
      ..forward(from: depuis / c.fin);
  }

  void _bande() {
    for (final (x, c) in _clips(acte)) {
      if (!_tranquille && x > _avant && x <= t) unawaited(Voix.instance.direClip(c));
    }
    for (final (x, s) in _sons(acte)) {
      if (x > _avant && x <= t) unawaited(Sons.jouer(s));
    }
    if (acte == Acte.perfect && _avant < _eclair && t >= _eclair) unawaited(HapticFeedback.heavyImpact());
    if (acte == Acte.chanson) {
      final e = t >= (_chanson?.ouverture ?? 1e9) ? 'ouvert' : t >= (_chanson?.coffre ?? 1e9) ? 'ferme' : 'cache';
      if (e != _coffre) {
        _coffre = e;
        _choeur.coffre(e);
        if (e == 'ouvert') {
          unawaited(HapticFeedback.heavyImpact());
          unawaited(Sons.jouer('son-or'));
        }
      }
    }
    _avant = t;
  }

  void _suite() {
    if (acte == Acte.livre) return;
    var x = actes[actes.indexOf(acte) + 1];
    // le coffre s'est ouvert pendant la chanson : on passe aux cadeaux
    if (x == Acte.coffre && _coffre == 'ouvert') x = Acte.cadeaux;
    _entrer(x);
  }

  void _toucher(TapDownDetails d) {
    if (acte == Acte.chanson) {
      setState(() => _coeurs.add((d.localPosition.dx, d.localPosition.dy, t)));
      if (_coeurs.length > 24) _coeurs.removeAt(0);
    } else if (acte == Acte.coffre) {
      _ouvrir();
    } else if (!_tranquille && t > .6) {
      _suite();
    }
  }

  void _ouvrir() {
    if (_coffre == 'ouvert') return;
    _coffre = 'ouvert';
    unawaited(HapticFeedback.heavyImpact());
    _entrer(Acte.cadeaux);
  }

  /// L'application passe derrière : la fête s'arrête, et reprend où elle en était.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (_tranquille && acte != Acte.chanson) return;
      if (acte == Acte.chanson && _chanson != null) {
        unawaited(_lecteur.reprendre());
        _choeur.chanter(_chanson!, t);
      }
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
    _lecteur.fermer();
    unawaited(Voix.instance.arreter());
    unawaited(Musique.instance.changer(Musique.accueil));
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: nuit,
        body: AnnotatedRegion<SystemUiOverlayStyle>(
          value: SystemUiOverlayStyle.light,
          child: GestureDetector(
            key: const Key('fete-de-classe'),
            behavior: HitTestBehavior.opaque,
            onTapDown: _toucher,
            child: AnimatedBuilder(animation: _temps, builder: (context, _) => LayoutBuilder(builder: (context, c) => _scene(context, c.biggest))),
          ),
        ),
      );

  Widget _scene(BuildContext context, Size s) {
    final marge = MediaQuery.paddingOf(context), chante = acte == Acte.chanson, salle = acte.index >= Acte.riko.index;
    return Stack(clipBehavior: Clip.hardEdge, fit: StackFit.expand, children: [
      DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(center: const Alignment(0, -.25), radius: 1.15, colors: [Color.lerp(couleur, Colors.white, .12)!, Color.lerp(couleur, nuit, .62)!, nuit]))),
      if (salle) Image.asset('assets/fetes/voute-diplomes.webp', fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox()),
      // la scène 3D se prépare pendant les bravos de Riko et des profs
      if (acte == Acte.riko || acte == Acte.profs || chante)
        Positioned.fill(
          child: IgnorePointer(
            child: Opacity(
              opacity: chante ? 1 : .01,
              child: SceneChoeur(key: const Key('scene-choeur'), controleur: _choeur, niveau: niveau, metal: metal, couleur: couleur, temps: chante ? t : null, chanson: _chanson),
            ),
          ),
        ),
      if (!chante) IgnorePointer(child: CustomPaint(painter: FeuxDeFete(metal, couleur, acte.index * 7 + t), size: Size.infinite)),
      ...switch (acte) {
        Acte.debut => _debut(s),
        Acte.cartes => _cartes(s, marge),
        Acte.monde => _monde(s, marge),
        Acte.ultra => _ultra(s, marge),
        Acte.diplomes => _diplomes(s, marge),
        Acte.riko => _riko(s, marge),
        Acte.profs => _lesProfs(s, marge),
        Acte.chanson => _laChanson(s, marge),
        Acte.coffre => _leCoffre(s, marge),
        Acte.cadeaux => _cadeaux(s, marge),
        Acte.perfect => _perfect(s, marge),
        Acte.bienvenue => _bienvenue(s, marge),
        Acte.livre => _livre(s, marge),
      },
      for (final (x, y, d) in _coeurs)
        if (t - d < 1.6 && t >= d)
          Positioned(left: x - 22, top: y - 30 - (t - d) * 130, child: IgnorePointer(child: Opacity(opacity: (1 - (t - d) / 1.6).clamp(0.0, 1.0), child: Icon(Icons.favorite_rounded, size: 44, color: x.round().isEven ? const Color(0xFFFF5A7A) : const Color(0xFFFFC04D), shadows: const [Shadow(color: Colors.black38, blurRadius: 6)])))),
      if (chante || (_tranquille && !_attend(acte)))
        Positioned(
          right: 12,
          top: marge.top + 10,
          child: Material(
            color: Colors.black.withValues(alpha: .45),
            borderRadius: BorderRadius.circular(24),
            child: InkWell(
              key: const Key('fete-suite'),
              borderRadius: BorderRadius.circular(24),
              onTap: _suite,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(18, 11, 12, 11),
                child: Row(mainAxisSize: MainAxisSize.min, children: [Text(chante ? 'Passer' : 'La suite', style: titreCarte.copyWith(fontSize: 18, color: Colors.white)), const Icon(Icons.skip_next_rounded, color: Colors.white, size: 26)]),
              ),
            ),
          ),
        ),
    ]);
  }

  // ——— les pièces communes

  Widget _titre(String texte, double haut, {double debut = .1, double taille = 44, Color teinte = const Color(0xFFFFE28A)}) => Positioned(
        left: 16,
        right: 16,
        top: haut,
        height: taille * 1.35,
        child: Transform.scale(
          scale: k(debut, .7, Curves.easeOutBack),
          child: FittedBox(child: Text(texte, style: titreCarte.copyWith(fontSize: taille, color: teinte, shadows: [Shadow(color: nuit, blurRadius: 10), Shadow(color: nuit, offset: const Offset(0, 3))]))),
        ),
      );

  Widget _bulle(String texte, double bas, {double debut = .6, Color? bord, String? nom}) => Positioned(
        left: 18,
        right: 18,
        bottom: bas,
        child: Center(
          child: Opacity(
            opacity: k(debut, .4),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 560),
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), border: Border.all(color: bord ?? metal.couleur, width: 4)),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                if (nom != null) Text(nom, style: titreCarte.copyWith(fontSize: 19, color: bord)),
                Text(texte, textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 19, fontWeight: FontWeight.w800, height: 1.25)),
              ]),
            ),
          ),
        ),
      );

  Widget _image(String image, double x, double y, double h, {double echelle = 1, double angle = 0}) => Positioned(
        left: x - h / 2,
        top: y - h,
        width: h,
        height: h,
        child: Transform.rotate(
          angle: angle,
          child: Transform.scale(scale: echelle, alignment: Alignment.bottomCenter, child: Image.asset(image, fit: BoxFit.contain, alignment: Alignment.bottomCenter, excludeFromSemantics: true)),
        ),
      );

  // ——— les actes

  List<Widget> _debut(Size s) {
    final h = min(s.height * .46, s.width * .95), monte = k(0, 1.1, Curves.easeOutBack);
    final prenom = widget.prenom.isEmpty ? '' : ' ${widget.prenom}';
    return [
      _titre('Bravo$prenom !', s.height * .1, debut: .9, taille: 58),
      _titre(niveau == NiveauScolaire.sixieme ? 'Tu as fini la sixième' : 'Tu as fini le ${niveau.libelle}', s.height * .1 + 82, debut: 1.3, taille: 32, teinte: Colors.white),
      _image('assets/fetes/riko-diplome.webp', s.width / 2, s.height * .74 + (1 - monte) * h - sin(t * 5).abs() * 16, h),
      Positioned(left: 0, right: 0, bottom: s.height * .09, child: Center(child: Transform.scale(scale: k(1.8, .7, Curves.elasticOut), child: _Medaille(metal, taille: 104)))),
    ];
  }

  /// L'arrivée d'une carte : sa place dans la page à la fin, et le chemin de sa classe.
  (Offset, double, double) _vol(int i, int n, Offset fin, Size s) {
    final centre = Offset(s.width / 2, s.height * .5), a = k(.2 + i * .13, .95, Curves.easeOutBack), reste = 1 - a;
    return switch (ArriveeCartes.values[niveau.index]) {
      ArriveeCartes.eventail => (Offset.lerp(Offset(centre.dx, s.height * 1.15), fin, a)!, reste * (i - n / 2) * .35, a),
      ArriveeCartes.cascade => (Offset(fin.dx, fin.dy - reste * s.height * .9), reste * (i.isEven ? 1.2 : -1.2), 1),
      ArriveeCartes.vague => (Offset(fin.dx + reste * s.width * (i.isEven ? 1.1 : -1.1), fin.dy + sin(reste * pi * 2) * 70), reste * .7, 1),
      ArriveeCartes.spirale => (centre + Offset.fromDirection((fin - centre).direction + reste * 5, (fin - centre).distance * a), reste * 5, max(.05, a)),
      ArriveeCartes.ronde => (Offset.lerp(centre + Offset.fromDirection(i * 2 * pi / n + t, s.shortestSide * .62), fin, a)!, reste * 2, .4 + .6 * a),
      ArriveeCartes.fusee => (Offset.lerp(Offset(centre.dx + (i.isEven ? -1 : 1) * 30, s.height * 1.2), fin, Curves.easeOutExpo.transform(((t - .2 - i * .13) / 1.1).clamp(0.0, 1.0)))!, 0, 1 + .4 * sin(pi * a.clamp(0.0, 1.0))),
    };
  }

  List<Widget> _cartes(Size s, EdgeInsets m) {
    final montrees = a.cartes.take(12).toList(), couche = s.width > s.height, colonnes = couche ? 6 : montrees.length <= 4 ? 2 : montrees.length <= 6 ? 3 : 4, rangs = (montrees.length / colonnes).ceil();
    final haut = m.top + 86, bas = m.bottom + 178, l = min((s.width - 28) / colonnes, (s.height - haut - bas) / rangs * tailleCarte.aspectRatio), h = l / tailleCarte.aspectRatio;
    final depart = haut + max(0.0, (s.height - haut - bas - rangs * h) / 2);
    return [
      _titre('Tes cartes de l\'année', m.top + 18),
      for (final (i, (carte, mt)) in montrees.indexed)
        () {
          final r = i ~/ colonnes, dans = min(colonnes, montrees.length - r * colonnes), fin = Offset(s.width / 2 + (i % colonnes - (dans - 1) / 2) * l, depart + (r + .5) * h);
          final (p, angle, e) = _vol(i, montrees.length, fin, s);
          return Positioned(left: p.dx - l / 2, top: p.dy - h / 2, width: l, child: Opacity(opacity: k(.15 + i * .13, .25), child: Transform.rotate(angle: angle, child: Transform.scale(scale: e * .93, child: ALEchelle(child: RectoCarte(carte, mt))))));
        }(),
      Positioned(
        left: 12,
        right: 12,
        bottom: m.bottom + 28,
        child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
          for (final (i, mt) in Metal.values.indexed) _compteur(mt, i),
        ]),
      ),
    ];
  }

  Widget _compteur(Metal mt, int i) {
    final n = a.combien(mt), monte = k(1.6 + i * 1.2, 1.1, Curves.easeOut);
    return Expanded(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 170),
        child: Transform.scale(
          scale: .8 + .2 * k(1.6 + i * 1.2, .5, Curves.easeOutBack),
          child: Container(
            margin: const EdgeInsets.symmetric(horizontal: 5),
            padding: const EdgeInsets.symmetric(vertical: 10),
            decoration: BoxDecoration(gradient: _clair(mt), borderRadius: BorderRadius.circular(22), border: Border.all(color: Colors.white, width: 3)),
            child: Column(children: [
              Icon(Icons.style_rounded, color: mt.sombre, size: 28),
              Text('${(n * monte).round()}', style: titreCarte.copyWith(fontSize: 40, height: 1, color: const Color(0xFF2B1C05))),
              Text(mt.nom, style: titreCarte.copyWith(fontSize: 18, color: const Color(0xFF2B1C05))),
            ]),
          ),
        ),
      ),
    );
  }

  List<Widget> _monde(Size s, EdgeInsets m) {
    final l = a.pays.take(6).toList(), colonnes = s.width > s.height ? 6 : l.length < 3 ? l.length : 3, rangs = (l.length / colonnes).ceil();
    final w = min((s.width - 40) / colonnes, (s.height - m.top - 260) / rangs * tailleCarte.aspectRatio), h = w / tailleCarte.aspectRatio;
    return [
      _titre('Tes pays conquis', m.top + 24),
      for (final (i, p) in l.indexed)
        () {
          final r = i ~/ colonnes, dans = min(colonnes, l.length - r * colonnes), e = k(.3 + i * .3, .9, Curves.easeOutBack);
          return Positioned(
            left: s.width / 2 + (i % colonnes - dans / 2) * w,
            top: s.height * .47 - rangs * h / 2 + r * h,
            width: w,
            child: Transform(alignment: Alignment.center, transform: Matrix4.identity()..setEntry(3, 2, .0012)..rotateY((1 - e) * pi)..scaleByDouble(.92, .92, 1, 1), child: Opacity(opacity: e.clamp(0.0, 1.0), child: RectoPays(p))),
          );
        }(),
      _bulle('${a.pays.length} pays ${a.pays.length > 1 ? 'conquis' : 'conquis'} cette année !', m.bottom + 40, debut: 1.4),
    ];
  }

  List<Widget> _ultra(Size s, EdgeInsets m) {
    final l = a.ultras.take(5).toList(), w = min(s.width * .56, (s.height - m.top - 330) * tailleCarte.aspectRatio), h = w / tailleCarte.aspectRatio;
    return [
      _titre('Ultra Instinct !', m.top + 24, taille: 50),
      for (final (i, f) in l.indexed.toList().reversed)
        () {
          final e = k(.4 + i * .45, .9, Curves.easeOutBack), milieu = (l.length - 1) / 2, place = i.isEven ? (i ~/ 2) : -((i + 1) ~/ 2), cote = place.clamp(-milieu, milieu);
          return Positioned(
            left: (s.width - w) / 2 + cote * w * .42 * e,
            top: s.height * .47 - h / 2 + cote.abs() * 26 + (1 - e) * s.height * .7,
            width: w,
            child: Transform.rotate(angle: cote * .13 * e, child: Transform.scale(scale: 1 - cote.abs() * .1, child: CarteRelief(aura: f.element, vivante: false, enfant: (p, _) => CarteUltra(f, penche: Offset(sin(t * 1.6) * .6, 0), t: t / 6 % 1)))),
          );
        }(),
      _bulle('${a.ultras.length} carte${a.ultras.length > 1 ? 's' : ''} parmi les plus fortes !', m.bottom + 40, debut: 1.6),
    ];
  }

  List<Widget> _diplomes(Size s, EdgeInsets m) {
    final w = min(s.width * .92, (s.height - m.top - 300) * tailleDiplome.aspectRatio), h = w / tailleDiplome.aspectRatio, deroule = k(.2, 1.1);
    final noms = [for (final d in a.diplomes) d];
    return [
      _titre('Tes diplômes', m.top + 24),
      Positioned(
        left: (s.width - w) / 2,
        top: s.height * .42 - h / 2,
        width: w,
        height: h,
        child: ClipRect(
          child: Align(
            heightFactor: 1,
            child: Transform.scale(
              scale: .6 + .4 * deroule,
              child: Opacity(
                opacity: deroule,
                child: FeuilleDiplome(
                  titre: 'Classe de ${niveau.nom}',
                  surnom: widget.prenom,
                  texte: 'a terminé son année de ${niveau.nom} : ${a.faites.length} leçon${a.faites.length > 1 ? 's' : ''} et $_etoiles.',
                  metal: metal,
                  couleur: couleur,
                  date: null,
                  mentions: [('Leçons', '${a.faites.length} / ${a.lecons.length}'), ('Étoiles', '${a.etoiles} / ${a.lecons.length * 3}')],
                ),
              ),
            ),
          ),
        ),
      ),
      if (noms.isNotEmpty)
        Positioned(
          left: 12,
          right: 12,
          top: s.height * .42 + h / 2 + 20,
          bottom: m.bottom + 16,
          child: FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.topCenter,
            child: SizedBox(
              width: s.width - 24,
              child: Wrap(alignment: WrapAlignment.center, spacing: 8, runSpacing: 8, children: [
            for (final (i, d) in noms.take(12).indexed)
              Transform.scale(
                scale: k(1.5 + i * .18, .5, Curves.easeOutBack),
                child: Container(
                  padding: const EdgeInsets.fromLTRB(8, 6, 14, 6),
                  decoration: BoxDecoration(gradient: _clair(d.metal), borderRadius: BorderRadius.circular(22), border: Border.all(color: Colors.white, width: 2)),
                  child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(Icons.workspace_premium_rounded, color: d.metal.sombre), const SizedBox(width: 5), Text(d.matiere.titre, style: titreCarte.copyWith(fontSize: 17, color: const Color(0xFF2B1C05)))]),
                ),
              ),
          ]),
            ),
          ),
        )
      else
        _bulle('Le grand diplôme de ta classe est à toi !', m.bottom + 60, debut: 1.5),
    ];
  }

  String get _etoiles => '${a.etoiles} étoile${a.etoiles > 1 ? 's' : ''}';

  List<Widget> _riko(Size s, EdgeInsets m) {
    final h = min(s.height * .48, s.width * .95);
    return [
      _titre(switch (metal) { Metal.or => 'Une année en or !', Metal.argent => 'Quelle belle année !', Metal.bronze => 'Je suis fier de toi !' }, m.top + 26, taille: 46),
      _image('assets/fetes/${metal == Metal.or ? 'riko-diplome' : 'riko-coeur'}.webp', s.width / 2, s.height * .75 - sin(t * (3 + metal.index)).abs() * (10 + 10.0 * metal.index), h, echelle: k(0, .8, Curves.easeOutBack)),
      Positioned(right: s.width * .08, top: s.height * .2, child: Transform.rotate(angle: sin(t * 2) * .12, child: Transform.scale(scale: k(.7, .7, Curves.elasticOut), child: _Medaille(metal, taille: 108)))),
      _bulle(switch (metal) {
        Metal.or => 'Tu es une étoile de l\'école. Je suis tellement fier de toi !',
        Metal.argent => 'Tu as appris tant de choses. Je suis très fier de toi !',
        Metal.bronze => 'Tu as bien travaillé, et tu as osé essayer.',
      }, m.bottom + 34, debut: .8),
    ];
  }

  List<Widget> _lesProfs(Size s, EdgeInsets m) {
    final i = t < 2.9 ? -1 : min(3, ((t - 2.9) / 4.8).floor()), h = min(s.height * .3, s.width * .5), sol = s.height * .74;
    return [
      _titre('Bravo de tes profs !', m.top + 26),
      for (final j in [0, 1, 2, 3]..sort((x, y) => (x == i ? 1 : 0) - (y == i ? 1 : 0)))
        () {
          final parle = j == i || (_tranquille && j == 3), arrive = k(.2 + j * .25, .8, Curves.easeOutBack), saute = parle ? sin(t * 9).abs() * 12 : sin(t * 3 + j).abs() * 4;
          return _image(Equipe.de(_profs[j]).image, s.width * (.14 + j * .24) + (parle ? (s.width / 2 - s.width * (.14 + j * .24)) * .55 : 0), sol + (1 - arrive) * h + (parle ? 26 : 0) - saute, h * (parle ? 1.42 : .92));
        }(),
      if (i >= 0) _bulle(_bravos[i], m.bottom + 30, debut: 2.9 + i * 4.8, bord: Equipe.de(_profs[i]).couleur, nom: 'Bravo ! · ${Equipe.de(_profs[i]).nom}'),
    ];
  }

  List<Widget> _laChanson(Size s, EdgeInsets m) => [
        if (_coffre == 'ouvert') ..._objets(s, s.height * .2, min(s.width * .25, s.height * .15), _chanson!.ouverture + .4),
        if (_chanson case final c?) Positioned(left: 14, right: 14, bottom: m.bottom + 18, child: Center(child: ParolesChantees(chanson: c, temps: t))),
      ];

  List<Widget> _leCoffre(Size s, EdgeInsets m) {
    final h = min(s.height * .52, s.width * .98);
    return [
      _titre('Un cadeau t\'attend !', m.top + 40, taille: 46),
      Positioned(
        left: (s.width - h) / 2,
        top: s.height * .76 - h,
        width: h,
        height: h,
        child: Semantics(
          button: true,
          label: 'Ouvrir le coffre',
          onTap: _ouvrir,
          child: Transform.rotate(angle: sin(t * 16) * .025 * (t % 1.6 < .7 ? 1 : 0), child: Image.asset('assets/fetes/coffre-ferme.webp', key: const Key('coffre'), fit: BoxFit.contain, alignment: Alignment.bottomCenter)),
        ),
      ),
      Positioned(left: 0, right: 0, bottom: m.bottom + 50, child: Center(child: Transform.scale(scale: 1 + .05 * sin(t * 5), child: Container(padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 12), decoration: BoxDecoration(color: const Color(0xFFD9480F), borderRadius: BorderRadius.circular(30), border: Border.all(color: Colors.white, width: 4)), child: Text('Touche le coffre !', style: titreCarte.copyWith(fontSize: 27, color: Colors.white)))))),
    ];
  }

  /// Les trois objets du cadeau, qui sortent du coffre l'un après l'autre.
  List<Widget> _objets(Size s, double y, double l, double debut) => [
        for (final (i, img) in [a.cadeau.imageChaussures, a.cadeau.imageKart, a.cadeau.imageArtefact].indexed)
          () {
            final e = k(debut + i * .5, .9, Curves.easeOutBack), grand = i == 1 ? 1.25 : 1.0;
            return Positioned(
              left: s.width / 2 + (i - 1) * l * 1.18 * e - l * grand / 2,
              top: y + (1 - e) * s.height * .22 - (i == 1 ? 16 : 0) + sin(t * 2 + i) * 6,
              width: l * grand,
              height: l * grand * 1.3,
              child: Transform.scale(scale: e.clamp(0.0, 1.2), child: _cadre(img)),
            );
          }(),
      ];

  Widget _cadre(String image) => DecoratedBox(
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), border: Border.all(color: const Color(0xFFFFD76A), width: 4), boxShadow: [BoxShadow(color: const Color(0xFFFFD76A).withValues(alpha: .6), blurRadius: 24)]),
        child: ClipRRect(borderRadius: BorderRadius.circular(14), child: Image.asset(image, fit: BoxFit.cover, excludeFromSemantics: true)),
      );

  List<Widget> _cadeaux(Size s, EdgeInsets m) {
    final c = a.cadeau, haut = m.top + 96, h = min(150.0, (s.height - haut - m.bottom - 210) / 3), h2 = min(s.height * .27, 250.0);
    return [
      _titre('Tes cadeaux !', m.top + 20, taille: 50),
      for (final (i, (img, nom, texte)) in [(c.imageKart, c.nomKart, 'Son moteur est déjà au maximum !'), (c.imageChaussures, c.nomChaussures, c.baskets ? 'Pour courir comme le vent.' : 'Pour sauter très haut.'), (c.imageArtefact, c.nomArtefact, 'Pose-le sur ta piste.')].indexed)
        () {
          final e = k(.2 + i * .9, .9, Curves.easeOutBack);
          return Positioned(
            left: max(16.0, (s.width - 560) / 2) + (1 - e) * s.width * (i.isEven ? -1 : 1),
            top: haut + i * (h + 10),
            width: min(s.width - 32, 560),
            height: h,
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), border: Border.all(color: metal.couleur, width: 4)),
              child: Row(children: [
                AspectRatio(aspectRatio: .82, child: ClipRRect(borderRadius: BorderRadius.circular(16), child: Image.asset(img, fit: BoxFit.cover, excludeFromSemantics: true))),
                const SizedBox(width: 14),
                Expanded(child: LayoutBuilder(builder: (context, b) => FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: SizedBox(width: max(b.maxWidth, 230), child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [Text(nom, style: titreCarte.copyWith(fontSize: 23, color: couleur)), const SizedBox(height: 4), Text(texte, style: texteCarte.copyWith(fontSize: 16.5, height: 1.2))]))))),
              ]),
            ),
          );
        }(),
      _image('assets/fetes/coffre-ouvert.webp', s.width / 2, s.height - m.bottom - 4, h2),
    ];
  }

  /// De l'or partout : l'élève choisi par l'enfant rassemble son énergie, un éclair, « Perfect ! », le feu d'artifice, et sa
  /// carte cachée apparaît. Pour une fille, le château de sa carte sort de terre dans la lumière.
  List<Widget> _perfect(Size s, EdgeInsets m) {
    final f = secrete.flamme, monte = k(0, _eclair, Curves.easeInQuad), apres = t - _eclair, eclat = apres < 0 ? 0.0 : (1 - apres / 1.1).clamp(0.0, 1.0), carte = k(_eclair + 2.4, 1.6, Curves.easeOutBack);
    final centre = Offset(s.width / 2, s.height * .5), h = min(s.height * .46, s.width * .9), tremble = apres < 0 ? monte * 5 : 0.0;
    final w = min(s.width * .7, (s.height - m.top - m.bottom - 250) * tailleCarte.aspectRatio), hc = w / tailleCarte.aspectRatio, mot = k(_eclair, .55, Curves.elasticOut), haut = k(_eclair + 2.2, .7, Curves.easeInOut);
    return [
      ColoredBox(color: Color.lerp(nuit, f.sombre, k(0, 1))!),
      IgnorePointer(child: CustomPaint(painter: FlammesPainter(f, t * .8, apres < 0 ? .25 + .75 * monte : 1, centre), size: Size.infinite)),
      if (secrete.eleve.fille)
        IgnorePointer(
          child: Align(
            alignment: Alignment.bottomCenter,
            child: FractionallySizedBox(
              heightFactor: .74,
              widthFactor: 1,
              child: Transform.translate(
                offset: Offset(sin(t * 47) * tremble * .4, s.height * .74 * (1 - (.12 + .3 * monte + .58 * k(_eclair, 1.5, Curves.easeOutCubic)))),
                child: ShaderMask(
                  shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.transparent, Colors.white], stops: [0, .28]).createShader(r),
                  blendMode: BlendMode.dstIn,
                  child: Opacity(opacity: .35 + .65 * k(0, _eclair + .6), child: Image.asset(f.chateau, fit: BoxFit.cover, alignment: Alignment.bottomCenter, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox())),
                ),
              ),
            ),
          ),
        ),
      if (apres > 0) IgnorePointer(child: CustomPaint(painter: FeuDArtifice(t, [f.couleur, f.claire, const Color(0xFFFFE28A), Colors.white]), size: Size.infinite)),
      if (carte < 1)
        Positioned(
          left: centre.dx - h / 2 + sin(t * 61) * tremble,
          top: centre.dy - h * .55 - monte * 26 + cos(t * 53) * tremble,
          width: h,
          height: h,
          child: Opacity(opacity: (1 - carte).clamp(0.0, 1.0), child: ColorFiltered(colorFilter: ColorFilter.mode(f.claire.withValues(alpha: (.15 + .6 * monte * (apres < 0 ? 1 : eclat)).clamp(0.0, 1.0)), BlendMode.srcATop), child: Image.asset(secrete.eleve.image, fit: BoxFit.contain, excludeFromSemantics: true))),
        ),
      if (apres < 0) _titre('De l\'or partout !', m.top + 40, taille: 46, teinte: f.claire),
      if (carte > 0)
        Positioned(
          left: (s.width - w) / 2,
          top: m.top + 118 + max(0.0, (s.height - m.top - m.bottom - 250 - hc) / 2),
          width: w,
          child: Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()..setEntry(3, 2, .0013)..scaleByDouble(max(.05, carte), max(.05, carte), 1, 1)..rotateY((1 - k(_eclair + 2.4, 2.2)) * 6 * pi + sin(t * 1.4) * .14),
            child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(w * .07), boxShadow: [BoxShadow(color: f.couleur, blurRadius: 60, spreadRadius: 6)]), child: CartePerfect(secrete, t: t / 5 % 1)),
          ),
        ),
      if (apres > 0)
        Positioned(
          left: 10,
          right: 10,
          top: s.height * .36 + (m.top + 18 - s.height * .36) * haut,
          height: 128 - 44 * haut,
          child: Transform.scale(scale: mot, child: Transform.rotate(angle: -.05 * (1 - haut), child: FittedBox(child: Text('PERFECT !', style: titreCarte.copyWith(fontSize: 96, letterSpacing: 2, color: Colors.white, shadows: [Shadow(color: f.couleur, blurRadius: 26), Shadow(color: f.sombre, offset: const Offset(0, 6))]))))),
        ),
      if (carte > .9) _bulle('Ta carte secrète ! Il n\'y en a que six dans toute l\'école.', m.bottom + 28, debut: _eclair + 4.2, bord: f.couleur),
      if (eclat > 0) IgnorePointer(child: ColoredBox(color: Colors.white.withValues(alpha: eclat))),
    ];
  }

  List<Widget> _bienvenue(Size s, EdgeInsets m) {
    final n = widget.vers, teinte = couleurDeClasse(n ?? niveau), p = k(.2, 1.3, Curves.easeInOutCubic), w = min(s.width * .74, 420.0), h = min(s.height * .42, w * 1.25);
    final ou = n == null ? 'Vers la cinquième !' : refait ? 'On continue ensemble !' : 'Bienvenue en ${n.nom} !';
    final img = 'assets/carnets/eleve-${(n ?? niveau) == NiveauScolaire.sixieme ? '6e' : (n ?? niveau).name}.webp';
    return [
      _titre(ou, m.top + 34, debut: 1.1, taille: 44),
      // la porte de la nouvelle classe s'ouvre
      Positioned(
        left: (s.width - w) / 2,
        top: s.height * .46 - h / 2,
        width: w,
        height: h,
        child: Container(
          decoration: BoxDecoration(color: Colors.white, borderRadius: const BorderRadius.vertical(top: Radius.circular(120), bottom: Radius.circular(18)), border: Border.all(color: teinte, width: 10), boxShadow: [BoxShadow(color: const Color(0xFFFFE28A).withValues(alpha: .8 * p), blurRadius: 60 * p, spreadRadius: 10 * p)]),
          child: ClipRRect(
            borderRadius: const BorderRadius.vertical(top: Radius.circular(110), bottom: Radius.circular(8)),
            child: Stack(fit: StackFit.expand, children: [
              Image.asset(img, fit: BoxFit.cover, alignment: Alignment.center, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: Color.lerp(teinte, Colors.white, .6)!)),
              for (final cote in [-1, 1])
                Align(
                  alignment: Alignment(cote.toDouble(), 0),
                  child: FractionallySizedBox(
                    widthFactor: .5,
                    heightFactor: 1,
                    child: Transform(
                      alignment: Alignment(cote.toDouble(), 0),
                      transform: Matrix4.identity()..setEntry(3, 2, .0012)..rotateY(cote * p * 1.5),
                      child: Opacity(opacity: p > .97 ? 0 : 1, child: DecoratedBox(decoration: BoxDecoration(color: teinte, border: Border.all(color: Color.lerp(teinte, Colors.black, .3)!, width: 4)), child: Align(alignment: Alignment(-cote * .75, 0), child: const CircleAvatar(radius: 9, backgroundColor: Color(0xFFFFD76A))))),
                    ),
                  ),
                ),
            ]),
          ),
        ),
      ),
      _image('assets/profs/riko.webp', s.width * .2, s.height * .78 - sin(t * 5).abs() * 12, min(s.height * .26, 230), echelle: k(.9, .7, Curves.easeOutBack)),
      _bulle(n == null ? 'Ta sixième est finie. Bravo à toi !' : refait ? 'Cette année, on va gagner toutes tes étoiles.' : 'Riko a préparé ${n.lecons(a.album.contenu).length} leçons pour toi. Tu gardes toutes tes étoiles et tes cartes.', m.bottom + 30, debut: 1.6, bord: teinte),
    ];
  }

  List<Widget> _livre(Size s, EdgeInsets m) {
    final h = min(s.height * .44, 430.0), w = h / 1.414, e = k(.1, 1, Curves.easeOutBack);
    return [
      _titre('Ton cahier de vacances', m.top + 30, taille: 40),
      Positioned(
        left: (s.width - w) / 2,
        top: s.height * .4 - h / 2,
        width: w,
        height: h,
        child: Transform(
          alignment: Alignment.centerLeft,
          transform: Matrix4.identity()..setEntry(3, 2, .0011)..rotateY((1 - e) * -1.4),
          child: DecoratedBox(
            decoration: BoxDecoration(borderRadius: const BorderRadius.horizontal(left: Radius.circular(6), right: Radius.circular(18)), boxShadow: [BoxShadow(color: const Color(0xFFFFE28A).withValues(alpha: .7), blurRadius: 40), const BoxShadow(color: Colors.black45, blurRadius: 16, offset: Offset(6, 10))]),
            child: ClipRRect(borderRadius: const BorderRadius.horizontal(left: Radius.circular(6), right: Radius.circular(18)), child: Image.asset('assets/livres-vacances/${niveau.name}-01.webp', fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: couleur))),
          ),
        ),
      ),
      Positioned(
        left: 24,
        right: 24,
        bottom: m.bottom + 22,
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              GrosBouton(key: const Key('fete-livre'), texte: 'Voir mon cahier', sousTexte: 'Un adulte peut l\'imprimer', icone: Icons.auto_stories_rounded, couleur: const Color(0xFFD9480F), hauteur: 80, onTap: () => Navigator.of(context).pop('livre')),
              const SizedBox(height: 12),
              GrosBouton(key: const Key('fete-finie'), texte: 'Voir ma classe', icone: Icons.school_rounded, couleur: couleurDeClasse(widget.vers ?? niveau), hauteur: 62, onTap: () => Navigator.of(context).pop('classe')),
            ]),
          ),
        ),
      ),
    ];
  }
}

/// Un métal clair : on lit bien ce qui est écrit dessus.
LinearGradient _clair(Metal m) => LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [m.couleur, m.eclat, m.eclat, m.couleur], stops: const [0, .3, .7, 1]);

/// La médaille de l'année.
class _Medaille extends StatelessWidget {
  const _Medaille(this.metal, {required this.taille});
  final Metal metal;
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        width: taille,
        height: taille,
        decoration: BoxDecoration(shape: BoxShape.circle, gradient: _clair(metal), border: Border.all(color: Colors.white, width: taille * .05), boxShadow: [BoxShadow(color: metal.eclat.withValues(alpha: .8), blurRadius: 26)]),
        child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
          Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i <= metal.index; i++) Icon(Icons.star_rounded, size: taille * .22, color: metal.sombre)]),
          Text(metal.nom, style: titreCarte.copyWith(fontSize: taille * .23, color: metal.sombre)),
        ]),
      );
}

/// Un grand feu d'artifice : dix fusées à la fois, qui montent puis éclatent.
class FeuDArtifice extends CustomPainter {
  FeuDArtifice(this.t, this.teintes);
  final double t;
  final List<Color> teintes;

  @override
  void paint(Canvas canvas, Size s) {
    final p = Paint();
    for (var i = 0; i < 10; i++) {
      final u = t * .5 + i * .271, tour = u.floor(), c = u - tour, r = Random(tour * 31 + i), x = s.width * (.06 + .88 * r.nextDouble()), y = s.height * (.06 + .5 * r.nextDouble()), couleur = teintes[(i + tour) % teintes.length];
      if (c < .3) {
        final m = Curves.easeOut.transform(c / .3), yy = s.height + (y - s.height) * m;
        for (var j = 0; j < 6; j++) {
          canvas.drawCircle(Offset(x, yy + j * 9), 3.4 - j * .45, p..color = couleur.withValues(alpha: 1 - j * .16));
        }
        continue;
      }
      final e = (c - .3) / .7, portee = s.shortestSide * (.2 + .16 * r.nextDouble()), n = 34;
      for (var j = 0; j < n; j++) {
        final a = j * 2 * pi / n + r.nextDouble() * .05, d = Curves.easeOutCubic.transform(e) * portee * (j % 3 == 0 ? 1 : j % 3 == 1 ? .74 : .48);
        for (var q = 0; q < 3; q++) {
          final d2 = d * (1 - q * .07);
          canvas.drawCircle(Offset(x + cos(a) * d2, y + sin(a) * d2 + e * e * 46), (3.6 - q) * (1 - e * .5), p..color = (j % 4 == 0 ? Colors.white : couleur).withValues(alpha: (1 - e) * (1 - q * .3)));
        }
      }
    }
  }

  @override
  bool shouldRepaint(FeuDArtifice old) => old.t != t;
}

/// Le ciel de la fête. Bronze : des étincelles qui montent. Argent : en plus, de grands rayons qui tournent. Or : en plus,
/// des feux d'artifice et une pluie d'or.
class FeuxDeFete extends CustomPainter {
  FeuxDeFete(this.metal, this.couleur, this.t);
  final Metal metal;
  final Color couleur;
  final double t;

  @override
  void paint(Canvas canvas, Size s) {
    final p = Paint(), r = Random(11);
    if (metal != Metal.bronze) {
      final c = Offset(s.width / 2, s.height * .42), portee = s.longestSide;
      p.color = metal.eclat.withValues(alpha: .13);
      for (var i = 0; i < 12; i++) {
        final a = i * pi / 6 + t * .12;
        canvas.drawPath(Path()..moveTo(c.dx, c.dy)..lineTo(c.dx + cos(a) * portee, c.dy + sin(a) * portee)..lineTo(c.dx + cos(a + .24) * portee, c.dy + sin(a + .24) * portee)..close(), p);
      }
    }
    for (var i = 0; i < 46 + 24 * metal.index; i++) {
      final x = r.nextDouble() * s.width, v = 26 + r.nextDouble() * 46, d = r.nextDouble() * s.height, rayon = 1.6 + r.nextDouble() * 3.2, y = s.height - (d + t * v) % (s.height + 20);
      p.color = (i % 4 == 0 ? Colors.white : metal.eclat).withValues(alpha: .35 + .5 * sin(t * 3 + i).abs());
      canvas.drawCircle(Offset(x + sin(t + i) * 9, y), rayon, p);
    }
    if (metal != Metal.or) return;
    const teintes = [Color(0xFFFFE28A), Color(0xFFFF8FA3), Color(0xFF8FE3FF), Color(0xFFB8F28A)];
    for (var i = 0; i < 4; i++) {
      final cycle = (t * .55 + i * .37) % 1.0, tour = (t * .55 + i * .37).floor(), g = Random(tour * 13 + i), c = Offset(s.width * (.12 + .76 * g.nextDouble()), s.height * (.08 + .34 * g.nextDouble())), portee = s.shortestSide * (.14 + .12 * g.nextDouble());
      for (var j = 0; j < 22; j++) {
        final a = j * 2 * pi / 22, d = Curves.easeOutCubic.transform(cycle) * portee * (j.isEven ? 1 : .66);
        p.color = teintes[(i + tour) % 4].withValues(alpha: (1 - cycle) * .95);
        canvas.drawCircle(c + Offset(cos(a) * d, sin(a) * d + cycle * cycle * 34), 3.4 * (1 - cycle * .6), p);
      }
    }
    for (var i = 0; i < 34; i++) {
      final x = r.nextDouble() * s.width, y = (r.nextDouble() * s.height + t * (70 + r.nextDouble() * 80)) % (s.height + 30) - 15;
      p.color = const Color(0xFFFFD04A).withValues(alpha: .85);
      canvas
        ..save()
        ..translate(x + sin(t * 2 + i) * 12, y)
        ..rotate(t * 3 + i)
        ..drawRect(Rect.fromCenter(center: Offset.zero, width: 8, height: 13 * cos(t * 5 + i).abs() + 2), p)
        ..restore();
    }
  }

  @override
  bool shouldRepaint(FeuxDeFete old) => old.t != t || old.metal != metal;
}
