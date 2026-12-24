import 'dart:async';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../jeux/circuit.dart';
import '../jeux/logiques.dart';
import '../widgets/anim.dart';
import '../widgets/carte_kit.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/jeu_du_cours.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/video_cours.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'jeux.dart';
import 'kits.dart';
import 'personnages.dart';
import 'store.dart';

/// La leçon qui ouvre un jeu, s'il y en a une précise.
Activite? leconDuJeu(Jeu jeu, Contenu contenu) => jeu.activite == null ? null : contenu.activites.where((a) => a.num == jeu.activite).firstOrNull;

/// La page d'un jeu, comme dans un store : la vidéo « Comment jouer ? » en haut, l'icône et le bouton « Jouer », les
/// écrans du jeu, sa règle dite par Renardeau, le cours qui va avec, et des jeux du même genre.
class FicheJeu extends StatefulWidget {
  const FicheJeu({super.key, required this.jeu, required this.contenu, required this.progres, required this.onActivites, this.video = false});
  final Jeu jeu;
  final Contenu contenu;
  final Progres progres;
  final VoidCallback onActivites;

  /// Lance tout de suite la vidéo (on vient de toucher sa vignette).
  final bool video;

  /// Ouvre la page du jeu. Se termine quand elle se ferme.
  static Future<void> ouvrir(BuildContext page, {required Jeu jeu, required Contenu contenu, required Progres progres, required VoidCallback versActivites, bool video = false}) async {
    await Navigator.of(page).push(MaterialPageRoute<void>(
      builder: (context) => FicheJeu(
        jeu: jeu,
        contenu: contenu,
        progres: progres,
        video: video,
        onActivites: () {
          Navigator.of(context).pop();
          versActivites();
        },
      ),
    ));
    await Voix.instance.arreter();
  }

  @override
  State<FicheJeu> createState() => _FicheJeuState();
}

class _FicheJeuState extends State<FicheJeu> {
  Jeu get jeu => widget.jeu;
  late final clip = 'jeu-${jeu.id}';
  late final voisins = _voisins();
  bool _enTrain = false, _dite = false, _illisible = false;

  /// La même logique et la même matière d'abord, puis la même matière, puis la même logique.
  List<Jeu> _voisins() {
    final ile = ileDuJeu(jeu, widget.contenu), l = logiqueDuJeu(jeu.id);
    int points(Jeu j) => (ileDuJeu(j, widget.contenu) == ile ? 2 : 0) + (logiqueDuJeu(j.id) == l ? 1 : 0);
    final r = [for (final j in jeux) if (j.id != jeu.id && points(j) > 0) j]..sort((a, b) => points(b).compareTo(points(a)) * 1000 + jeux.indexOf(a).compareTo(jeux.indexOf(b)));
    return r.take(10).toList();
  }

  @override
  void initState() {
    super.initState();
    Voix.instance.addListener(_surVoix);
    if (!widget.progres.lectureAuto || widget.video) return;
    // Renardeau présente le jeu, ou dit comment l'ouvrir, avec la voix enregistrée
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final ouvert = widget.progres.ouvert(jeu, widget.contenu);
      unawaited(ouvert ? Voix.instance.dire(jeu.regle, clip: clip) : Voix.instance.dire(commentOuvrir(jeu, widget.contenu, widget.progres).$1, clip: 'jeu-ferme'));
    });
  }

  void _surVoix() {
    final v = Voix.instance;
    if (_enTrain && v.enCours == null) _dite = true;
    _enTrain = v.sonne && v.enCours == jeu.regle;
  }

  @override
  void dispose() {
    Voix.instance.removeListener(_surVoix);
    super.dispose();
  }

  Future<void> _jouer() async {
    final dite = _dite;
    await Voix.instance.arreter();
    if (!mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeu(jeu: jeu, contenu: widget.contenu, progres: widget.progres, regleDite: dite)));
  }

  Future<void> _lecon(Activite a) async {
    await Voix.instance.arreter();
    if (!mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: widget.contenu, progres: widget.progres, activite: a)));
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final p = widget.progres;
          final ouvert = p.ouvert(jeu, widget.contenu);
          final (phrase, activite) = commentOuvrir(jeu, widget.contenu, p);
          final lecon = leconDuJeu(jeu, widget.contenu);
          return Scaffold(
            backgroundColor: Colors.white,
            body: Colonne(child: SafeArea(
              bottom: false,
              child: Column(children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(4, 2, 16, 2),
                  child: Row(children: [
                    IconButton(key: const Key('retour-store'), tooltip: 'Retour', iconSize: 30, icon: const Icon(Icons.arrow_back_rounded, color: Couleurs.encre), onPressed: () => Navigator.of(context).pop()),
                    const Renardeau('tete', hauteur: 34),
                    const SizedBox(width: 8),
                    const Expanded(child: Text('Le store des jeux', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, color: Couleurs.encre))),
                  ]),
                ),
                Expanded(
                  // tout est construit d'un coup : Renardeau, plus bas, parle dès l'ouverture
                  child: SingleChildScrollView(padding: const EdgeInsets.only(bottom: 32), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    Padding(padding: const EdgeInsets.symmetric(horizontal: 14), child: _enTete(ouvert)),
                    const SizedBox(height: 16),
                    Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: _titre(ouvert)),
                    const SizedBox(height: 14),
                    _chiffres(ouvert),
                    const SizedBox(height: 14),
                    Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: _action(ouvert, activite)),
                    const SizedBox(height: 20),
                    EcransDuJeu(jeu: jeu),
                    const TitreRang('À propos de ce jeu'),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 18),
                      // Renardeau en 3D présente le jeu : il dit la règle avec la voix enregistrée
                      child: Row(children: [
                        SizedBox(width: 104, child: Renardeau3D(key: const Key('presentateur'), pose2d: jeu.pose, hauteur: 158, suitVoix: true, montre: Animations3D.presenterAGauche)),
                        const SizedBox(width: 8),
                        Expanded(child: Bulle(ouvert ? jeu.regle : phrase, clip: ouvert ? clip : 'jeu-ferme', couleur: jeu.couleur, taille: 15.5)),
                      ]),
                    ),
                    const SizedBox(height: 10),
                    Center(child: BoutonPersonnage(key: const Key('choisir-perso-jeu'), progres: p)),
                    if (Kit.duJeu(jeu.id) case final k?) ...[TitreRang(p.kitGagne(k) ? 'Ton jeu à fabriquer' : 'À gagner : un jeu à fabriquer'), Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: _kit(k))],
                    if (lecon != null) ...[const TitreRang('Le cours qui va avec'), Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: _cours(lecon))],
                    const TitreRang('Des jeux qui se ressemblent'),
                    RangJeux(jeux: voisins, contenu: widget.contenu, progres: p, onJeu: (j) => unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: widget.contenu, progres: p, versActivites: widget.onActivites))),
                    const SizedBox(height: 20),
                    Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: BandeauCreer(progres: p, petit: true)),
                    const SizedBox(height: 16),
                    const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 24),
                      child: Text('Les étoiles des jeux sont pour le plaisir : elles ne comptent pas dans le diplôme.', textAlign: TextAlign.center, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700)),
                    ),
                  ])),
                ),
              ]),
            )),
          );
        },
      );

  /// La vidéo, en grand comme sur un site de vidéos ; l'affiche du jeu s'il n'y a pas encore de vidéo.
  Widget _enTete(bool ouvert) {
    final tuto = widget.contenu.tutos[jeu.id];
    if (tuto != null && !_illisible) {
      return VideoCours(key: const Key('tuto-jeu'), video: tuto, titre: jeu.titre, image: jeu.affiche, appel: 'Comment jouer ?', genre: 'Tutoriel du jeu', couleur: jeu.couleur, depart: widget.video, secours: () => setState(() => _illisible = true));
    }
    return Column(children: [
      AfficheLarge(key: const Key('fiche-affiche'), jeu: jeu, renardeau: true),
      if (_illisible) TextButton.icon(key: const Key('tuto-reessayer'), onPressed: () => setState(() => _illisible = false), icon: const Icon(Icons.wifi_off_rounded), label: const Text("La vidéo n'est pas arrivée. Réessayer")),
    ]);
  }

  Widget _titre(bool ouvert) => Row(children: [
        IconeJeu(jeu: jeu, ouvert: ouvert, taille: 88),
        const SizedBox(width: 18),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(jeu.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 25, height: 1.08, color: Couleurs.encre)),
            const SizedBox(height: 2),
            Text(jeu.accroche, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5, color: jeu.couleur)),
          ]),
        ),
      ]);

  /// Les repères du jeu, séparés par des traits : ce sont ceux de l'enfant, jamais des notes inventées.
  Widget _chiffres(bool ouvert) {
    final p = widget.progres, l = logiqueDuJeu(jeu.id), classe = classeDuJeu(jeu, widget.contenu);
    Widget un(Widget haut, String bas) => ConstrainedBox(
          constraints: const BoxConstraints(minWidth: 92),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Column(children: [
              SizedBox(height: 28, child: Center(child: haut)),
              const SizedBox(height: 2),
              Text(bas, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13, color: Color(0xFF5B6575))),
            ]),
          ),
        );
    Widget mot(String t) => Text(t, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.encre));
    final ile = ileDuJeu(jeu, widget.contenu);
    final cases = [
      un(Etoiles(p.etoilesJeu(jeu.id), taille: 22), 'Mes étoiles'),
      if (p.recordJeu(jeu.id) > 0) un(mot('${p.recordJeu(jeu.id)}'), 'Mon record'),
      if (classe != null) un(mot(classe.court), 'Classe'),
      un(Icon(ile.icone, color: ile.couleur, size: 26), nomMatiere(ile)),
      un(Icon(l.icone, color: l.couleur, size: 26), l.nom),
    ];
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 6),
      child: Row(children: [
        for (final (i, c) in cases.indexed) ...[if (i > 0) Container(width: 1.5, height: 30, color: const Color(0xFFDDE1E8)), c],
      ]),
    );
  }

  Widget _action(bool ouvert, Activite? activite) {
    if (ouvert) return GrosBouton(key: const Key('jouer'), texte: 'Jouer', icone: Icons.sports_esports_rounded, couleur: jeu.couleur, onTap: () => unawaited(_jouer()));
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Row(children: [
        const CadenasRouge(taille: 40),
        const SizedBox(width: 10),
        Expanded(
          child: Text(
            activite == null ? 'Termine encore ${jeu.seuil - widget.progres.terminees} activité${jeu.seuil - widget.progres.terminees > 1 ? 's' : ''} pour débloquer le jeu !' : 'Fais le cours et ${activite.quiz ? 'le quiz' : "l'activité"} pour débloquer le jeu !',
            style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, height: 1.15, color: Color(0xFF9A2A1E)),
          ),
        ),
      ]),
      const SizedBox(height: 12),
      if (activite != null)
        GrosBouton(key: const Key('vers-activite'), texte: 'Faire le cours', sousTexte: activite.titre, icone: Icons.auto_stories_rounded, couleur: jeu.couleur, onTap: () => unawaited(_lecon(activite)))
      else
        GrosBouton(key: const Key('vers-activites'), texte: 'Faire une activité', icone: Icons.auto_stories_rounded, couleur: jeu.couleur, onTap: widget.onActivites),
    ]);
  }

  /// Le jeu en papier que ce jeu fait gagner, avec sa carte et son tampon.
  Widget _kit(Kit k) => Carte(
        key: const Key('fiche-kit'),
        bord: Couleurs.or,
        padding: const EdgeInsets.all(10),
        onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: k, contenu: widget.contenu, progres: widget.progres))),
        child: Row(children: [
          SizedBox(width: 112, child: Stack(clipBehavior: Clip.none, children: [RectoKit(k), Positioned(right: -14, bottom: -4, child: TamponKit(k, widget.progres, taille: 54))])),
          const SizedBox(width: 24),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(k.titre, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, height: 1.15, color: k.couleur)),
              const SizedBox(height: 4),
              Text(widget.progres.kitGagne(k) ? 'Touche pour l\'imprimer et le fabriquer.' : 'Termine ce jeu : tu gagnes sa carte et ses feuilles à découper.', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, height: 1.25)),
            ]),
          ),
        ]),
      );

  Widget _cours(Activite a) => Carte(
        key: const Key('cours-du-jeu'),
        couleur: Couleurs.creme,
        padding: const EdgeInsets.all(12),
        onTap: () => unawaited(_lecon(a)),
        child: Row(children: [
          if (a.image != null) ...[ClipRRect(borderRadius: BorderRadius.circular(14), child: Image.asset(a.image!, width: 104, height: 66, fit: BoxFit.cover, cacheWidth: 320, errorBuilder: (_, _, _) => const SizedBox.shrink())), const SizedBox(width: 12)],
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Leçon ${a.num}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: Couleurs.orange)),
              Text(a.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, height: 1.1, color: Couleurs.encre)),
            ]),
          ),
          Icon(widget.progres.faite(a.num) ? Icons.check_circle_rounded : Icons.chevron_right_rounded, color: widget.progres.faite(a.num) ? Couleurs.vert : Couleurs.encre, size: 30),
        ]),
      );
}

/// Les écrans du jeu, à faire glisser ; un appui les montre en grand. Rien si le jeu n'en a pas.
class EcransDuJeu extends StatelessWidget {
  const EcransDuJeu({super.key, required this.jeu});
  final Jeu jeu;

  @override
  Widget build(BuildContext context) {
    final l = jeu.ecrans;
    if (l.isEmpty) return const SizedBox.shrink();
    return SizedBox(
      height: 262,
      child: ListView.builder(
        key: const Key('ecrans-jeu'),
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 18),
        itemCount: l.length,
        itemBuilder: (context, i) => Padding(
          padding: const EdgeInsets.only(right: 10),
          child: Semantics(
            button: true,
            label: 'Écran ${i + 1} du jeu, voir en grand',
            child: GestureDetector(
              key: Key('ecran-$i'),
              onTap: () => showDialog<void>(context: context, barrierColor: Colors.black87, builder: (_) => _EcransEnGrand(chemins: l, depart: i)),
              child: Container(
                decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), border: Border.all(color: const Color(0xFFDDE1E8), width: 2)),
                child: ClipRRect(borderRadius: BorderRadius.circular(14), child: AspectRatio(aspectRatio: 300 / 634, child: Image.asset(l[i], fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: Color.lerp(jeu.couleur, Colors.white, .8)!, child: Icon(jeu.icone, color: jeu.couleur, size: 40))))),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _EcransEnGrand extends StatelessWidget {
  const _EcransEnGrand({required this.chemins, required this.depart});
  final List<String> chemins;
  final int depart;
  @override
  Widget build(BuildContext context) => SafeArea(
        child: Stack(children: [
          PageView(
            controller: PageController(initialPage: depart, viewportFraction: .86),
            children: [for (final c in chemins) Padding(padding: const EdgeInsets.fromLTRB(8, 64, 8, 24), child: Center(child: ClipRRect(borderRadius: BorderRadius.circular(22), child: Image.asset(c, fit: BoxFit.contain))))],
          ),
          Positioned(top: 8, right: 8, child: IconButton.filled(tooltip: 'Fermer', style: IconButton.styleFrom(backgroundColor: Colors.white, minimumSize: const Size(52, 52)), onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close_rounded, color: Couleurs.encre, size: 30))),
        ]),
      );
}
