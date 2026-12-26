import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/fetes.dart';
import '../data/progres.dart';
import '../data/saisons.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_fete.dart';
import '../widgets/choeur.dart';
import '../widgets/decor_fete.dart';
import '../widgets/scene_chanson.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'anniversaire.dart';
import 'noel.dart';
import 'saison.dart';

/// L'ouverture animée d'un thème, une fois par an et par enfant : le décor s'installe, Riko arrive déguisé, puis il offre
/// la carte de la fête, ou montre les objectifs de la saison.
class EcranTheme extends StatefulWidget {
  const EcranTheme({super.key, required this.progres, required this.fete, required this.onFini});
  final Progres progres;
  final Fete fete;
  final VoidCallback onFini;

  /// Chaque thème a son ouverture ; Noël, l'anniversaire et la rentrée ont leur spectacle.
  static Widget pour(Fete f, Progres p, VoidCallback fini, {Key? key}) => switch (f) {
        Fete.noel => EcranNoel(key: key, progres: p, onFini: fini),
        Fete.anniversaire || Fete.rentree => EcranAnniversaire(key: key, progres: p, fete: f, onFini: fini),
        _ => EcranTheme(key: key, progres: p, fete: f, onFini: fini),
      };

  static Future<void> ouvrir(BuildContext context, Progres p, Fete f) => Navigator.of(context).push(PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 450),
        pageBuilder: (context, _, _) => pour(f, p, () => Navigator.of(context).pop()),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));

  @override
  State<EcranTheme> createState() => _EcranThemeState();
}

class _EcranThemeState extends State<EcranTheme> with SingleTickerProviderStateMixin {
  Fete get f => widget.fete;
  Progres get p => widget.progres;
  late final _chute = AnimationController(vsync: this, duration: const Duration(seconds: 60));
  bool _suite = false, _chante = false;
  CarteFete? _carte;

  bool get _nuit => f == Fete.nouvelAn;
  Color get _encre => _nuit ? Colors.white : f.couleur;

  /// L'édition en cours ; pendant un « Aperçu » hors saison, la prochaine (la carte n'est alors pas gardée).
  late final int _annee = f.edition(Progres.maintenant()) ?? f.prochaine(Progres.maintenant()).year;
  late final bool _aOuvrir = p.carteFeteAOuvrir(f);

  @override
  void initState() {
    super.initState();
    unawaited(Sons.jouer('son-rideau'));
    unawaited(Voix.instance.direClip(f.voix));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    Anim.permises(context) ? _chute.repeat() : _chute.value = .03;
  }

  @override
  void dispose() {
    _chute.dispose();
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  void _chanter() {
    unawaited(Voix.instance.arreter());
    setState(() => _chante = true);
  }

  void _avancer() {
    if (_chante) unawaited(Musique.instance.changer(Musique.accueil));
    setState(() {
      _suite = true;
      _chante = false;
    });
    unawaited(Voix.instance.direClip(f.saison ? 'saison-objectifs' : 'fete-carte'));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit ? const Color(0xFF0E1A44) : f.clair,
        body: AnnotatedRegion<SystemUiOverlayStyle>(
          value: _nuit ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
          child: Stack(key: Key('theme-${f.name}'), fit: StackFit.expand, children: [
            if (_nuit)
              const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF0E1A44), Color(0xFF27408B), Color(0xFF7A5BA8)], stops: [0, .62, 1])))
            else
              Image.asset(f.fond, fit: BoxFit.fill, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox()),
            IgnorePointer(child: RepaintBoundary(child: CustomPaint(painter: ChutePainter(f, _chute), size: Size.infinite))),
            if (!_suite && Chanson.existe(f)) SceneDeChanson(progres: p, fete: f, chante: _chante, cadeau: DosFete(f, texte: 'Pour toi !'), onFini: _avancer),
            if (!_chante)
              SafeArea(
              child: AnimatedSwitcher(
                duration: const Duration(milliseconds: 450),
                child: KeyedSubtree(key: ValueKey(_suite), child: LayoutBuilder(builder: (context, c) => _suite ? (f.saison ? _objectifs(c) : _cadeau(c)) : _bonjour(c))),
              ),
            ),
          ]),
        ),
      );

  Widget _titre(String t) => FittedBox(child: Text(t, style: titreCarte.copyWith(fontSize: 56, color: _encre, shadows: [for (final (x, y) in const [(-3.0, 0.0), (3.0, 0.0), (0.0, -3.0), (0.0, 3.0)]) Shadow(color: _nuit ? const Color(0xFF0A1130) : Colors.white, offset: Offset(x, y), blurRadius: 3), Shadow(color: _nuit ? const Color(0xFF0A1130) : Colors.white, blurRadius: 16)])));

  Widget _page(List<Widget> haut, Widget milieu, List<Widget> bas) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
        child: Column(children: [
          ...haut,
          const SizedBox(height: 10),
          Expanded(child: Center(child: milieu)),
          const SizedBox(height: 12),
          ConstrainedBox(constraints: const BoxConstraints(maxWidth: 520), child: Column(children: bas)),
        ]),
      );

  Widget _bonjour(BoxConstraints c) => _page(
        [Entree(echelle: .2, child: _titre(f.titre))],
        Entree(ordre: 3, dy: 260, echelle: .6, duree: const Duration(milliseconds: 900), child: Flotte(amplitude: 9, child: Image.asset(f.riko, height: min(c.maxHeight * .6, 520), fit: BoxFit.contain, excludeFromSemantics: true))),
        [
          Entree(ordre: 6, child: BulleFete(f.texte, couleur: f.couleur)),
          const SizedBox(height: 14),
          if (Chanson.existe(f)) ...[
            Entree(ordre: 8, child: GrosBouton(key: const Key('theme-chanson'), texte: 'La chanson !', icone: Icons.music_note_rounded, couleur: _nuit ? Couleurs.orange : f.couleur, hauteur: 70, onTap: _chanter)),
            TextButton(key: const Key('theme-suite'), onPressed: _avancer, style: TextButton.styleFrom(foregroundColor: _encre, textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18)), child: Text(f.saison ? 'Voir mes objectifs' : 'Ouvrir mon cadeau')),
          ] else
          Entree(ordre: 8, child: GrosBouton(key: const Key('theme-suite'), texte: f.saison ? 'Mes objectifs' : 'Mon cadeau', icone: f.saison ? Icons.flag_rounded : Icons.card_giftcard_rounded, couleur: _nuit ? Couleurs.orange : f.couleur, hauteur: 70, onTap: _avancer)),
        ],
      );

  Widget _cadeau(BoxConstraints c) {
    final deja = _aOuvrir ? null : p.carteDe(f, _annee), h = min(c.maxHeight - 250, 470.0);
    return _page(
      [_titre(_carte != null || deja != null ? 'Ta carte de fête !' : 'Une carte pour toi !')],
      SizedBox(
        height: h,
        width: h * tailleCarte.aspectRatio,
        child: deja != null
            ? CarteFeteVue(deja)
            : CarteAOuvrir(
                dos: DosFete(f, texte: 'Touche-moi !'),
                // un « Aperçu » des parents montre la carte sans la donner
                ouvrir: () async => _aOuvrir ? await p.ouvrirCarteFete(f, _annee) : CarteFete(f, _annee),
                apres: (x) => setState(() => _carte = x),
              ),
      ),
      [
        BulleFete(_carte != null || deja != null ? 'Elle est rangée avec tes cartes, dans « Ma saison ».' : 'Touche la carte pour l\'ouvrir.', couleur: f.couleur),
        const SizedBox(height: 14),
        GrosBouton(key: const Key('theme-fini'), texte: _carte != null || deja != null ? 'Merci Riko !' : 'Plus tard', icone: Icons.favorite_rounded, couleur: _nuit ? Couleurs.orange : f.couleur, hauteur: 66, onTap: widget.onFini),
      ],
    );
  }

  Widget _objectifs(BoxConstraints c) {
    final bilan = p.bilanDe(Saison(f, _annee));
    return _page(
      [_titre('Mes 3 objectifs')],
      SingleChildScrollView(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 560),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            SizedBox(height: min(c.maxHeight * .3, 270), child: AspectRatio(aspectRatio: tailleCarte.aspectRatio, child: DosFete(f, cadenas: true, texte: 'À gagner !'))),
            const SizedBox(height: 14),
            for (final (i, o) in ObjectifSaison.values.indexed) Entree(ordre: 2 + i, child: LigneObjectif(objectif: o, bilan: bilan)),
          ]),
        ),
      ),
      [GrosBouton(key: const Key('theme-fini'), texte: 'C\'est parti !', icone: Icons.rocket_launch_rounded, couleur: f.couleur, hauteur: 70, onTap: widget.onFini)],
    );
  }
}
