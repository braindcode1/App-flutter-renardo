import 'dart:math';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/personnages.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';

/// La « vidéo » d'une leçon : un petit dessin animé joué en direct dans
/// l'application, sans fichier vidéo (rien à télécharger, presque rien à
/// stocker). Renardeau (en 3D) présente la leçon avec la voix
/// enregistrée du cours, l'illustration de la leçon bouge doucement (effet
/// « caméra »), les mots importants rebondissent, des feuilles tombent et des
/// lucioles volent. À la fin : « Le savais-tu ? » puis « À toi de jouer ! ».
class EcranVideoLecon extends StatefulWidget {
  const EcranVideoLecon({super.key, required this.activite, required this.chapitre});
  final Activite activite;
  final Chapitre chapitre;

  /// Découpe le texte lu en phrases, pour les sous-titres.
  static List<String> phrases(String texte) {
    final propre = texte.replaceAll(RegExp(r'<[^>]+>'), '').replaceAll('\u00a0', ' ').trim();
    final morceaux = RegExp(r'[^.!?…]+[.!?…]*\s*').allMatches(propre).map((m) => m.group(0)!.trim()).where((s) => s.isNotEmpty).toList();
    return morceaux.isEmpty ? [propre] : morceaux;
  }

  /// Les mots en gras de l'explication : ce sont eux qui rebondissent à l'écran.
  static List<String> motsCles(String explication, {int max = 6}) {
    final vus = <String>{};
    for (final m in RegExp(r'<b>(.*?)</b>').allMatches(explication)) {
      final mot = m.group(1)!.trim();
      if (mot.length <= 26) vus.add(mot);
      if (vus.length == max) break;
    }
    return vus.toList();
  }

  /// Durée estimée d'une lecture à voix haute (environ 14 caractères par seconde).
  static Duration dureeEstimee(String texte) => Duration(milliseconds: max(4000, (texte.length / 14 * 1000).round()));

  @override
  State<EcranVideoLecon> createState() => _EcranVideoLeconState();
}

/// Les quatre moments du dessin animé.
enum Scene { titre, recit, savais, fin }

class _EcranVideoLeconState extends State<EcranVideoLecon> with TickerProviderStateMixin {
  static const intro = 2.6, savais = 5.5, fin = 3.5;

  late final a = widget.activite;
  late final couleur = couleurHex(widget.chapitre.couleur);
  late final clair = couleurHex(widget.chapitre.clair);
  late final phrases = EcranVideoLecon.phrases(a.parole);
  late final mots = EcranVideoLecon.motsCles(a.explication);
  late final clip = 'cours-${a.num.toString().padLeft(2, '0')}';

  /// Durée de la voix, en secondes (lue dans l'enregistrement s'il existe).
  late double recit = EcranVideoLecon.dureeEstimee(widget.activite.parole).inMilliseconds / 1000;
  late final AnimationController temps;
  late final AnimationController boucle = AnimationController(vsync: this, duration: const Duration(seconds: 8));
  bool voixLancee = false, enPause = false;

  /// Un seul Renardeau en 3D du début à la fin : il se déplace d'une scène à l'autre, et dit le cours.
  final renard = ControleurRenardeau();
  Scene? _geste;


  double get total => intro + recit + savais + fin;
  double get t => temps.value * total;

  Scene get scene {
    if (t < intro) return Scene.titre;
    if (t < intro + recit) return Scene.recit;
    if (t < intro + recit + savais) return Scene.savais;
    return Scene.fin;
  }

  @override
  void initState() {
    super.initState();
    temps = AnimationController(vsync: this, duration: Duration(milliseconds: (total * 1000).round()))..addListener(_tic);
    _preparer();
  }

  Future<void> _preparer() async {
    if (Voix.disponible) {
      AudioPlayer? sonde;
      try {
        sonde = AudioPlayer(playerId: 'duree-$clip');
        await sonde.setSource(AssetSource('voix/$clip.mp3'));
        final d = await sonde.getDuration();
        if (d != null && d.inMilliseconds > 1000) recit = d.inMilliseconds / 1000 + .6;
      } catch (_) {
        // pas d'enregistrement : durée estimée
      } finally {
        await sonde?.dispose();
      }
    }
    if (!mounted) return;
    temps.duration = Duration(milliseconds: (total * 1000).round());
    if (Anim.actives) {
      boucle.repeat();
      temps.forward();
    } else {
      temps.value = (intro + .1) / total; // tests : on montre le récit, sans boucle
    }
    setState(() {});
  }

  void _tic() {
    if (!voixLancee && t >= intro) {
      voixLancee = true;
      Voix.instance.dire(a.parole, clip: clip);
    }
    if (temps.isCompleted) setState(() {});
    final s = scene;
    if (s == _geste) return;
    _geste = s;
    // le récit : il suit la voix (suitVoix)
    if (s == Scene.savais) renard.jouer(Animations3D.idee, boucle: false);
    if (s == Scene.fin) renard.jouer(Animations3D.applaudir, boucle: false);
  }

  void _pause() {
    setState(() => enPause = !enPause);
    if (enPause) {
      temps.stop();
      boucle.stop();
      Voix.instance.arreter();
    } else {
      // On reprend au début de la scène en cours : la voix ne sait pas repartir au milieu.
      if (scene == Scene.recit) {
        temps.value = intro / total;
        voixLancee = false;
      }
      boucle.repeat();
      temps.forward();
    }
  }

  void _revoir() {
    Voix.instance.arreter();
    voixLancee = false;
    enPause = false;
    temps.value = 0;
    boucle.repeat();
    temps.forward();
    setState(() {});
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    temps.dispose();
    boucle.dispose();
    super.dispose();
  }

  /// Avancement (0 → 1) à l'intérieur d'une scène.
  double avance(double debut, double duree) => ((t - debut) / duree).clamp(0.0, 1.0);

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF14261E),
        body: SafeArea(
          child: AnimatedBuilder(
            animation: Listenable.merge([temps, boucle]),
            builder: (context, _) => Column(children: [
              _barreHaut(),
              Expanded(child: GestureDetector(key: const Key('video-scene'), onTap: temps.isCompleted ? null : _pause, child: _scene())),
              _barreBas(),
            ]),
          ),
        ),
      );

  Widget _barreHaut() => Padding(
        padding: const EdgeInsets.fromLTRB(8, 6, 8, 6),
        child: Row(children: [
          IconButton(key: const Key('video-fermer'), tooltip: 'Fermer', onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close_rounded, color: Colors.white, size: 30)),
          Expanded(
            child: Text('Leçon en vidéo · ${widget.chapitre.titre}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, color: Colors.white70, fontSize: 15)),
          ),
        ]),
      );

  Widget _barreBas() => Padding(
        padding: const EdgeInsets.fromLTRB(16, 6, 16, 14),
        child: Row(children: [
          IconButton.filled(
            key: const Key('video-pause'),
            style: IconButton.styleFrom(backgroundColor: couleur),
            onPressed: temps.isCompleted ? _revoir : _pause,
            icon: Icon(temps.isCompleted ? Icons.replay_rounded : (enPause ? Icons.play_arrow_rounded : Icons.pause_rounded), color: Colors.white, size: 30),
            tooltip: temps.isCompleted ? 'Revoir' : (enPause ? 'Reprendre' : 'Pause'),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: LinearProgressIndicator(value: temps.value, minHeight: 10, color: couleur, backgroundColor: Colors.white24),
            ),
          ),
        ]),
      );

  Widget _scene() => LayoutBuilder(builder: (context, c) {
        final w = c.maxWidth, h = c.maxHeight;
        final s = scene;
        return ClipRect(
          child: Stack(fit: StackFit.expand, children: [
            _fond(s),
            Positioned.fill(child: IgnorePointer(child: CustomPaint(painter: ForetAnimee(boucle.value, couleur: clair)))),
            if (s == Scene.titre) _titre(w, h),
            _renardeau(s, w, h),
            if (s == Scene.recit) ..._recit(w, h),
            if (s == Scene.savais) _savais(w, h),
            if (s == Scene.fin) _fin(w, h),
            if (enPause) const Center(child: Icon(Icons.play_circle_fill_rounded, color: Colors.white70, size: 96)),
          ]),
        );
      });

  /// Fond : l'illustration de la leçon, avec un lent zoom et un glissement.
  Widget _fond(Scene s) {
    final k = avance(intro, recit + savais);
    final image = a.image;
    final ciel = DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [couleur, Color.lerp(couleur, Colors.black, .45)!])));
    if (image == null || s == Scene.titre || s == Scene.fin) return ciel;
    return Stack(fit: StackFit.expand, children: [
      ciel,
      Transform.scale(
        scale: 1.08 + .14 * Curves.easeInOut.transform(k),
        alignment: Alignment(-.4 + .8 * k, -.2 + .3 * k),
        child: Opacity(opacity: s == Scene.savais ? .35 : 1, child: Image.asset(image, key: const Key('video-image'), fit: BoxFit.cover)),
      ),
      const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [.55, 1], colors: [Colors.transparent, Color(0xCC000000)]))),
    ]);
  }

  Widget _titre(double w, double h) {
    final rebond = Curves.elasticOut.transform(avance(0, 1.2));
    return Stack(children: [
      Positioned(
        left: 0,
        right: 0,
        top: h * .12,
        child: Transform.scale(
          scale: .4 + .6 * rebond,
          child: Column(children: [
            Pastille('Chapitre ${widget.chapitre.n}', couleur: Colors.white),
            const SizedBox(height: 10),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 22),
              child: Text(a.titre, key: const Key('video-titre'), textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 34, height: 1.1, shadows: [Shadow(blurRadius: 8, color: Colors.black38)])),
            ),
          ]),
        ),
      ),
    ]);
  }

  List<Widget> _recit(double w, double h) {
    final k = avance(intro, recit);
    // Sous-titre : la phrase en cours, au prorata de sa longueur.
    final longueurs = [for (final p in phrases) p.length];
    final totalL = longueurs.fold<int>(0, (s, l) => s + l);
    var cumul = 0, i = 0;
    for (; i < phrases.length; i++) {
      cumul += longueurs[i];
      if (k * totalL <= cumul) break;
    }
    final phrase = phrases[min(i, phrases.length - 1)];
    return [
      // Les mots importants arrivent un par un pendant la seconde moitié.
      for (var m = 0; m < mots.length; m++) _motCle(m, w, h, avance(intro + recit * (.35 + .55 * m / max(1, mots.length)), .7)),
      Positioned(
        left: 12,
        right: 12,
        bottom: 10,
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 280),
          child: Container(
            key: ValueKey(phrase),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: couleur, width: 3)),
            child: Text(phrase, key: const Key('video-sous-titre'), textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17, height: 1.3, color: Couleurs.encre)),
          ),
        ),
      ),
    ];
  }

  Widget _motCle(int m, double w, double h, double k) {
    if (k <= 0) return const SizedBox.shrink();
    final droite = m.isEven;
    final y = h * (.08 + .11 * m);
    final flotte = Anim.actives ? sin((boucle.value * 2 * pi) + m) * 4 : 0.0;
    return Positioned(
      top: y + flotte,
      right: droite ? 14 : null,
      left: droite ? null : w * .42,
      child: Transform.scale(
        scale: Curves.elasticOut.transform(k),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
          decoration: BoxDecoration(color: m % 3 == 0 ? Couleurs.or : (m % 3 == 1 ? Colors.white : clair), borderRadius: BorderRadius.circular(16), boxShadow: const [BoxShadow(blurRadius: 6, color: Colors.black26, offset: Offset(0, 3))]),
          child: Text(mots[m], style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: m % 3 == 0 ? Couleurs.encre : couleur)),
        ),
      ),
    );
  }

  Widget _savais(double w, double h) {
    final k = Curves.easeOutBack.transform(avance(intro + recit, .9));
    return Stack(children: [
      Positioned(
        left: 18,
        right: 18,
        top: h * .1,
        child: Transform.scale(
          scale: .3 + .7 * k,
          child: Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(color: Couleurs.papier, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.or, width: 4)),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              const Text('Le savais-tu ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, color: Color(0xFFB27800))),
              const SizedBox(height: 6),
              TexteRiche(a.savais, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, height: 1.35, color: Couleurs.encre)),
            ]),
          ),
        ),
      ),
    ]);
  }

  Widget _fin(double w, double h) {
    final k = Curves.elasticOut.transform(avance(intro + recit + savais, 1.4));
    return Stack(children: [
      if (Anim.actives) const Positioned.fill(child: IgnorePointer(child: Confettis())),
      Positioned(
        left: 0,
        right: 0,
        top: h * .1,
        child: Transform.scale(
          scale: .3 + .7 * k,
          child: const Text('À toi de jouer !', textAlign: TextAlign.center, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 38)),
        ),
      ),
      Positioned(
        left: 24,
        right: 24,
        bottom: 12,
        child: GrosBouton(key: const Key('video-activite'), texte: "Je fais l'activité", icone: Icons.arrow_forward_rounded, couleur: couleur, onTap: () => Navigator.of(context).pop()),
      ),
    ]);
  }

  /// Renardeau en 3D (l'image officielle s'il n'est pas disponible) : au centre pour le titre et la fin, à gauche
  /// pendant le récit, à droite pour « Le savais-tu ? ». Il glisse d'une place à l'autre sans être rechargé.
  Widget _renardeau(Scene s, double w, double h) {
    final haut = h * .4, large = min(w * .62, haut * .8);
    final (x, bas) = switch (s) {
      Scene.titre => ((w - large) / 2, 8.0),
      Scene.recit => (-large * .12, 78.0),
      Scene.savais => (w - large * .95, 8.0),
      Scene.fin => ((w - large) / 2, 86.0),
    };
    return AnimatedPositioned(
      key: const Key('presentateur'),
      duration: Anim.actives ? const Duration(milliseconds: 700) : Duration.zero,
      curve: Curves.easeInOutCubic,
      left: x,
      bottom: bas,
      width: large,
      height: haut,
      child: IgnorePointer(child: Renardeau3D(perso: Equipe.presentateur(widget.chapitre.matiere), controleur: renard, animation: Animations3D.coucou, pose2d: a.pose, hauteur: haut, suitVoix: true, montre: Animations3D.presenterAGauche)),
    );
  }
}

/// Feuilles qui tombent et lucioles qui clignotent (dessinées, aucune image).
class ForetAnimee extends CustomPainter {
  ForetAnimee(this.v, {required this.couleur});
  final double v;
  final Color couleur;
  static final _hasard = Random(7);
  static final _feuilles = [for (var i = 0; i < 14; i++) (_hasard.nextDouble(), _hasard.nextDouble(), .5 + _hasard.nextDouble(), _hasard.nextInt(3))];
  static final _lucioles = [for (var i = 0; i < 12; i++) (_hasard.nextDouble(), _hasard.nextDouble(), _hasard.nextDouble())];
  static const _teintes = [Color(0xFFE8731A), Color(0xFFF2B33D), Color(0xFFC0392B)];

  @override
  void paint(Canvas canvas, Size size) {
    for (final (x, y0, vitesse, c) in _feuilles) {
      final y = ((y0 + v * vitesse) % 1.0) * (size.height + 40) - 20;
      final dx = sin((v * 6 + x * 10) * pi) * 18;
      canvas.save();
      canvas.translate(x * size.width + dx, y);
      canvas.rotate(sin(v * 8 * pi + x * 6) * .9);
      canvas.drawOval(const Rect.fromLTWH(-7, -3.5, 14, 7), Paint()..color = _teintes[c].withValues(alpha: .85));
      canvas.restore();
    }
    for (final (x, y, phase) in _lucioles) {
      final lum = (sin((v * 10 + phase * 6) * pi) + 1) / 2;
      final p = Offset(x * size.width + sin(v * 4 * pi + phase * 9) * 12, y * size.height * .7 + cos(v * 4 * pi + phase * 5) * 10);
      canvas.drawCircle(p, 7, Paint()..color = const Color(0xFFFFF3A0).withValues(alpha: .18 * lum));
      canvas.drawCircle(p, 2.4, Paint()..color = const Color(0xFFFFF7C2).withValues(alpha: .4 + .6 * lum));
    }
  }

  @override
  bool shouldRepaint(ForetAnimee old) => old.v != v;
}
