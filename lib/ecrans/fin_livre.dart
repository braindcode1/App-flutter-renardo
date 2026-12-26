import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../app/version.dart';
import '../data/bibliotheque.dart';
import '../data/cantine.dart';
import '../data/cartes_lecteur.dart';
import '../data/chaine.dart';
import '../data/contenu.dart';
import '../data/histoires.dart';
import '../data/monde.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/cantine.dart';
import '../widgets/carte_lecteur.dart';
import '../widgets/carte_pays.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/livre_riko.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'atelier_mots.dart';
import 'bibliotheque.dart';
import 'histoires.dart';
import 'liseuse.dart';
import 'monde.dart';
import 'poeme_coeur.dart';
import 'pouvoirs_lecteur.dart';
import 'recettes.dart';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1);

/// Une suite au livre : ce que c'est, son nom, son image, et ce qui s'ouvre.
typedef SuiteLivre = ({String cle, String sorte, String titre, Widget image, Color couleur, IconData icone, VoidCallback ouvrir});

/// « C'est la fin ! » : le bouton doré « J'ai lu ce livre ! », puis les leçons, le dessin animé ou la recette du livre.
class EcranFinLivre extends StatefulWidget {
  const EcranFinLivre({super.key, required this.livre, required this.ouvert, required this.biblio, required this.contenu, required this.progres});
  final LivreRiko livre;
  final LivreOuvert ouvert;
  final Bibliotheque biblio;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranFinLivre> createState() => _EcranFinLivreState();
}

class _EcranFinLivreState extends State<EcranFinLivre> {
  LivreRiko get l => widget.livre;
  Progres get p => widget.progres;
  final suites = <SuiteLivre>[];

  /// La question de la dernière page.
  late final String? question = RegExp(r'[^.!?…]*\?').firstMatch(widget.ouvert.pages.last.texte.replaceFirst(RegExp(r'^Fin\.\s*'), ''))?[0]?.trim();

  @override
  void initState() {
    super.initState();
    unawaited(_suites());
  }

  @override
  void dispose() {
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  void _pousser(Widget w) => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => w)));

  Future<void> _suites() async {
    final o = <SuiteLivre>[];
    if (l.episode case final id?) {
      try {
        if (id.startsWith('m')) {
          final e = (await Chaine.charger(actualiser: false)).emissions.where((e) => e.id == id).firstOrNull;
          if (e?.film case final film?) {
            o.add((cle: 'emission', sorte: 'L\'épisode de la cuisine', titre: e!.titre, image: e.affiche == null || Version.horsLigne ? const Renardeau('famille', hauteur: 80) : Image.network('${e.affiche}', fit: BoxFit.cover, errorBuilder: (_, _, _) => const Renardeau('famille', hauteur: 80)), couleur: const Color(0xFFC9560C), icone: Icons.play_arrow_rounded, ouvrir: () async {
              if (await EcranFilm.ouvrir(context, film, titre: e.titre) == true) await p.marquerHistoire(e.id);
            }));
          }
        } else if ((await Histoires.charger(actualiser: false)).parId(id) case final e? when e.film != null) {
          o.add((cle: 'episode', sorte: 'Le dessin animé', titre: e.titre, image: imageEpisode(e), couleur: Couleurs.violet, icone: Icons.play_arrow_rounded, ouvrir: () => unawaited(voirEpisode(context, p, e))));
        }
      } catch (_) {} // programme illisible : le livre se finit sans lui
    }
    if (l.recette case final id?) {
      try {
        final c = await Cantine.charger();
        if (c.parId[id] case final r?) o.add((cle: 'recette', sorte: 'La recette', titre: r.nom, image: PhotoRecette(r, largeur: 300), couleur: const Color(0xFFC9560C), icone: Icons.restaurant_rounded, ouvrir: () => unawaited(ouvrirRecette(context, c, r, p))));
      } catch (_) {}
    }
    if (mounted) setState(() => suites.addAll(o));
  }

  Future<void> _lu() async {
    await Voix.instance.arreter();
    final neuf = await p.marquerLivreLu(l.id);
    if (mounted) await Navigator.of(context).push(PageRouteBuilder<void>(transitionDuration: const Duration(milliseconds: 350), pageBuilder: (_, _, _) => EcranBravoLivre(livre: l, neuf: neuf, contenu: widget.contenu, progres: p), transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w)));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(leading: IconButton(tooltip: 'Fermer', icon: const Icon(Icons.close_rounded), onPressed: () => Navigator.of(context).pop()), actions: const [EcouterClips(['livres-fin', 'livres-suite'], taille: 42)]),
        body: ListenableBuilder(
          listenable: p,
          builder: (context, _) {
            final lu = p.livresLus.contains(l.id), poeme = widget.biblio.poemes.where((x) => x.livre == l.id).firstOrNull;
            final pays = [for (final x in Monde.pays) if (x.code == l.pays && p.paysConquis.contains(x.code)) x].firstOrNull;
            final tout = <SuiteLivre>[
              for (final n in l.lecons.take(3))
                if (widget.contenu.activites.where((a) => a.num == n).firstOrNull case final a?)
                  (cle: 'lecon-$n', sorte: 'La leçon', titre: a.titre, image: a.image == null ? Renardeau(a.pose, hauteur: 80, perso: 'riko') : Image.asset(a.image!, fit: BoxFit.cover, cacheWidth: 300, errorBuilder: (_, _, _) => const Renardeau('tableau', hauteur: 80, perso: 'riko')), couleur: Couleurs.vert, icone: Icons.play_arrow_rounded, ouvrir: () => EcranActivite.numero(context, widget.contenu, p, n)),
              ...suites,
              if (pays != null) (cle: 'pays', sorte: 'Le pays', titre: pays.nom, image: Center(child: Drapeau(pays, largeur: 70)), couleur: Couleurs.bleu, icone: Icons.public_rounded, ouvrir: () => unawaited(voirPays(context, p, pays))),
              if (poeme != null) (cle: 'par-coeur', sorte: 'Un poème par cœur', titre: 'Apprends-le avec sa phrase-astuce', image: CouvertureLivre(l, largeur: 60), couleur: Couleurs.violet, icone: Icons.favorite_rounded, ouvrir: () => _pousser(EcranPoeme(poeme: poeme, biblio: widget.biblio, progres: p))),
              (cle: 'mots', sorte: 'L\'atelier des mots', titre: 'Joue avec les mots de ce livre', image: const Renardeau('dictee', hauteur: 80, perso: 'riko'), couleur: Couleurs.orange, icone: Icons.extension_rounded, ouvrir: () => _pousser(EcranAtelierMots(biblio: widget.biblio, contenu: widget.contenu, progres: p, livre: l, pages: [for (final x in widget.ouvert.pages.skip(1)) x.texte]))),
            ];
            return Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 720),
                child: ListView(padding: EdgeInsets.fromLTRB(18, 4, 18, 24 + MediaQuery.paddingOf(context).bottom), children: [
                  Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
                    CouvertureLivre(l, largeur: 106, progres: p),
                    const SizedBox(width: 20),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text('C\'est la fin\u00a0!', style: Theme.of(context).textTheme.headlineMedium),
                        const SizedBox(height: 6),
                        Text(question ?? 'Quel moment as-tu préféré\u00a0?', style: Theme.of(context).textTheme.bodyLarge),
                      ]),
                    ),
                  ]),
                  const SizedBox(height: 20),
                  _BoutonDore(texte: lu ? 'Je l\'ai lu encore une fois\u00a0!' : 'J\'ai lu ce livre\u00a0!', onTap: () => unawaited(_lu())),
                  const SizedBox(height: 22),
                  Text('Continue l\'aventure', style: Theme.of(context).textTheme.headlineSmall),
                  const SizedBox(height: 10),
                  for (final (i, s) in tout.indexed) Padding(padding: const EdgeInsets.only(bottom: 11), child: Entree(ordre: i, child: _Suite(s))),
                  const SizedBox(height: 4),
                  OutlinedButton.icon(
                    key: const Key('relire'),
                    style: OutlinedButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(48, 56), side: const BorderSide(color: Color(0xFFEFDFC2), width: 2.5), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)), textStyle: _titre.copyWith(fontSize: 17)),
                    icon: const Icon(Icons.replay_rounded, color: Couleurs.orange),
                    label: const Text('Relire le livre'),
                    onPressed: () => unawaited(Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranLiseuse(livre: l, biblio: widget.biblio, contenu: widget.contenu, progres: p, ouvert: widget.ouvert)))),
                  ),
                ]),
              ),
            );
          },
        ),
      );
}

/// Le bouton doré, avec sa tranche.
class _BoutonDore extends StatelessWidget {
  const _BoutonDore({required this.texte, required this.onTap});
  final String texte;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: texte,
        excludeSemantics: true,
        child: GestureDetector(
          key: const Key('livre-lu'),
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minHeight: 72),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFFFFD45C), Color(0xFFF2B33D)]),
              borderRadius: BorderRadius.circular(22),
              boxShadow: const [BoxShadow(color: Color(0xFFC98516), offset: Offset(0, 6))],
            ),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              const Icon(Icons.star_rounded, color: Couleurs.encre, size: 32),
              const SizedBox(width: 10),
              Flexible(child: Text(texte, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 22, color: Couleurs.encre))),
            ]),
          ),
        ),
      );
}

class _Suite extends StatelessWidget {
  const _Suite(this.s);
  final SuiteLivre s;
  @override
  Widget build(BuildContext context) => Carte(
        key: Key('suite-${s.cle}'),
        padding: const EdgeInsets.all(9),
        onTap: s.ouvrir,
        child: Row(children: [
          ClipRRect(borderRadius: BorderRadius.circular(16), child: ColoredBox(color: Couleurs.orangeClair, child: SizedBox(width: 92, height: 74, child: ExcludeSemantics(child: Center(child: s.image is Image || s.image is PhotoRecette ? SizedBox.expand(child: s.image) : s.image))))),
          const SizedBox(width: 13),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(s.sorte, style: _titre.copyWith(fontSize: 14.5, color: s.couleur)),
              Text(s.titre, maxLines: 3, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 17.5, color: Couleurs.encre)),
            ]),
          ),
          const SizedBox(width: 8),
          CircleAvatar(radius: 24, backgroundColor: s.couleur, child: Icon(s.icone, color: Colors.white, size: 28)),
        ]),
      );
}

/// « Bravo ! » : la couverture devient dorée, son sceau se pose, les confettis tombent.
class EcranBravoLivre extends StatefulWidget {
  const EcranBravoLivre({super.key, required this.livre, required this.neuf, required this.contenu, required this.progres});
  final LivreRiko livre;

  /// Vrai la première fois que ce livre est lu.
  final bool neuf;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranBravoLivre> createState() => _EcranBravoLivreState();
}

class _EcranBravoLivreState extends State<EcranBravoLivre> with TickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 2600));
  late final tour = AnimationController(vsync: this, duration: const Duration(seconds: 24));
  final _sons = [(.02, 'son-rideau'), (.16, 'son-carte'), (.42, 'son-or'), (.62, 'son-tampon')];
  int _joue = 0;
  bool lance = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (lance) return;
    lance = true;
    unawaited(Voix.instance.direClip('livres-bravo'));
    if (!Anim.permises(context)) {
      c.value = 1;
      return;
    }
    c.addListener(() {
      while (_joue < _sons.length && c.value >= _sons[_joue].$1) {
        unawaited(Sons.jouer(_sons[_joue++].$2));
      }
    });
    unawaited(c.forward());
    unawaited(tour.repeat());
  }

  @override
  void dispose() {
    c.dispose();
    tour.dispose();
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  double k(double a, double d, [Curve courbe = Curves.linear]) => courbe.transform(((c.value - a) / d).clamp(0.0, 1.0));

  @override
  Widget build(BuildContext context) {
    final lus = widget.progres.livresLus.length, carte = widget.progres.carteLecteurAOuvrir, palier = widget.neuf && carte == null && LecteurDeRiko.paliersLecteur.contains(lus);
    return Scaffold(
      backgroundColor: Couleurs.sapin,
      body: Stack(fit: StackFit.expand, children: [
        AnimatedBuilder(animation: tour, builder: (_, _) => CustomPaint(painter: _Soleil(tour.value * 2 * pi))),
        const IgnorePointer(child: Confettis(nombre: 110)),
        SafeArea(
          child: LayoutBuilder(builder: (context, place) {
            final large = min(place.maxWidth * .56, place.maxHeight * .30), couche = place.maxWidth > place.maxHeight * 1.1;
            final livre = AnimatedBuilder(
              animation: c,
              builder: (_, _) {
                final a = k(.06, .4, Curves.easeOutCubic), sceau = k(.56, .14, Curves.easeInQuart);
                return Transform(
                  alignment: Alignment.center,
                  transform: Matrix4.identity()
                    ..setEntry(3, 2, .0012)
                    ..scaleByDouble(max(.05, k(.06, .4, Curves.easeOutBack)), max(.05, k(.06, .4, Curves.easeOutBack)), 1, 1)
                    ..rotateY((1 - a) * pi * 4)
                    ..rotateZ(-.06),
                  child: Stack(clipBehavior: Clip.none, children: [
                    CouvertureLivre(widget.livre, largeur: large, lu: c.value > .4, marques: false),
                    if (sceau > 0) Positioned(left: -large * .08, bottom: -large * .03, child: Transform.scale(scale: 3 - 2 * sceau, child: Opacity(opacity: sceau.clamp(0, 1), child: EtiquetteLu(taille: large * .38)))),
                  ]),
                );
              },
            );
            final mots = Column(mainAxisSize: MainAxisSize.min, children: [
              ScaleTransition(scale: CurvedAnimation(parent: c, curve: const Interval(.5, .8, curve: Curves.elasticOut)), child: FittedBox(child: Text('Bravo\u00a0!', style: _titre.copyWith(fontSize: 62, color: const Color(0xFFFFD23F), shadows: const [Shadow(color: Color(0xFF123B2D), offset: Offset(0, 5))])))),
              const SizedBox(height: 8),
              Text('Tu as lu «\u00a0${widget.livre.titre}\u00a0».', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 21, color: Colors.white)),
              Text(palier ? 'Nouvelle médaille\u00a0: $lus livres\u00a0!' : 'Ça fait $lus livre${lus > 1 ? 's' : ''}\u00a0!', key: const Key('combien-lus'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 21, color: palier ? const Color(0xFFFFD23F) : Colors.white)),
            ]);
            final riko = Entree(dx: 90, ordre: 10, child: Renardeau('applaudit', hauteur: min(210, place.maxHeight * .25), perso: 'riko'));
            final bouton = Row(children: [
              Expanded(
                child: carte != null
                    // cinquante livres de plus : une carte de super-pouvoir l'attend
                    ? _BoutonDore(texte: 'Ouvre ta carte\u00a0!', onTap: () async {
                        await Voix.instance.arreter();
                        if (context.mounted) await FetePalier.feter(context, widget.progres);
                        if (context.mounted) await Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranPouvoirsLecteur(progres: widget.progres)));
                      })
                    : GrosBouton(
                  key: const Key('voir-ma-bibliotheque'),
                  texte: 'Voir ma bibliothèque',
                  couleur: Couleurs.orange,
                  onTap: () => unawaited(Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranMesLivres(contenu: widget.contenu, progres: widget.progres)))),
                ),
              ),
              const SizedBox(width: 10),
              IconButton.filled(key: const Key('suite-du-livre'), tooltip: 'Continuer l\'aventure', style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.sapin, minimumSize: const Size(62, 62)), icon: const Icon(Icons.arrow_forward_rounded, size: 32), onPressed: () => Navigator.of(context).pop()),
            ]);
            return Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 12),
              child: Center(
                child: ConstrainedBox(
                  constraints: BoxConstraints(maxWidth: couche ? 1000 : 640),
                  child: couche
                      ? Row(children: [
                          Expanded(child: Center(child: livre)),
                          Expanded(child: FittedBox(fit: BoxFit.scaleDown, child: SizedBox(width: 440, child: Column(mainAxisSize: MainAxisSize.min, children: [mots, riko, const SizedBox(height: 12), bouton])))),
                        ])
                      : Column(children: [
                          Expanded(flex: 5, child: Center(child: livre)),
                          Flexible(flex: 3, child: FittedBox(fit: BoxFit.scaleDown, child: SizedBox(width: min(place.maxWidth - 40, 600), child: mots))),
                          Expanded(flex: 3, child: Align(alignment: Alignment.bottomRight, child: FittedBox(child: riko))),
                          bouton,
                        ]),
                ),
              ),
            );
          }),
        ),
      ]),
    );
  }
}

class _Soleil extends CustomPainter {
  const _Soleil(this.a);
  final double a;
  @override
  void paint(Canvas canvas, Size s) {
    final c = Offset(s.width / 2, s.height * .38), r = s.width + s.height, t = Paint()..color = const Color(0xFF3E9A5F).withValues(alpha: .55);
    for (var i = 0; i < 12; i++) {
      canvas.drawPath(Path()..moveTo(c.dx, c.dy)..arcTo(Rect.fromCircle(center: c, radius: r), a + i * pi / 6, pi / 12, false)..close(), t);
    }
  }

  @override
  bool shouldRepaint(_Soleil o) => o.a != a;
}
