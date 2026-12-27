import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/ateliers_pratiques.dart';
import '../data/progres.dart';
import '../widgets/anglais.dart';
import '../widgets/anim.dart';
import '../widgets/cartes_a_gagner.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/jeu_du_cours.dart';
import '../widgets/lecon_animee.dart';
import '../widgets/perfect.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/video_cours.dart';
import '../widgets/voix.dart';
import 'album.dart';
import 'atelier_pratique.dart';
import 'devoir.dart';
import '../jeux/catalogue.dart';
import 'jeux.dart';
import 'quiz.dart';
import 'video_lecon.dart';
import 'visite.dart';
import '../data/personnages.dart';
import '../data/boutique.dart';
import 'boutique.dart';

export 'quiz.dart' show etoilesQuiz;

/// Le texte de la leçon est remplacé par l'animation : « Lis le texte » devient « Regarde la leçon ».
String etapeAffichee(String etape) => etape.replaceFirst(RegExp(r"^Lis (le texte|ce texte|la leçon|l'explication)"), 'Regarde la leçon animée');

/// Une leçon. Celle d'une classe fermée montre la page « une autre classe », et s'ouvre toute seule après le déblocage.
class EcranActivite extends StatelessWidget {
  const EcranActivite({super.key, required this.contenu, required this.progres, required this.activite, this.dureeVoix});
  final Contenu contenu;

  /// Durée connue de la voix du cours (enregistrement de la vidéo d'exemple).
  final Duration? dureeVoix;
  final Progres progres;
  final Activite activite;

  /// Ouvre la leçon numéro [n], si elle existe.
  static void numero(BuildContext context, Contenu contenu, Progres progres, int n) {
    final a = contenu.activites.where((a) => a.num == n).firstOrNull;
    if (a != null) Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: a)));
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) => progres.leconOuverte(activite)
            ? _Lecon(contenu: contenu, progres: progres, activite: activite, dureeVoix: dureeVoix)
            : ClasseFermee(contenu: contenu, progres: progres, activite: activite),
      );
}

class _Lecon extends StatefulWidget {
  const _Lecon({required this.contenu, required this.progres, required this.activite, this.dureeVoix});
  final Contenu contenu;
  final Duration? dureeVoix;
  final Progres progres;
  final Activite activite;
  @override
  State<_Lecon> createState() => _LeconState();
}

class _LeconState extends State<_Lecon> {
  late final a = widget.activite;
  late final prof = Equipe.presentateur(widget.contenu.chapitres.where((c) => c.n == a.chap).firstOrNull?.matiere);
  late final chap = widget.contenu.chapitre(a.chap);
  late final couleur = couleurHex(chap.couleur);
  late final clair = couleurHex(chap.clair);
  late final etapesFaites = List<bool>.filled(a.etapes.length, false);
  bool videoIllisible = false;
  late final coches = List<bool>.filled(a.items.length, false);

  Future<void> _quiz() async {
    await Voix.instance.arreter();
    if (!mounted) return;
    await EcranQuiz.ouvrir(context, activite: a, progres: widget.progres, couleur: couleur, clair: clair, contenu: widget.contenu);
    await _perfect();
  }

  Future<void> _atelierPratique(DefiPratique defi) async {
    await Voix.instance.arreter();
    if (mounted) await EcranExercicePratique.ouvrir(context, defi, widget.progres, a.titre, imageLecon: a.image, couleurMatiere: couleur, paires: a.anglais);
  }

  Future<void> _laboratoire() async {
    await Voix.instance.arreter();
    if (mounted) await EcranLaboratoire.ouvrir(context, widget.contenu, widget.progres);
  }

  /// La cinquième carte de la famille vient d'arriver : la fusion.
  Future<void> _perfect() async => mounted ? Perfect.feter(context, widget.contenu, widget.progres, lecon: a.num) : null;

  Future<void> _terminer() async {
    final nb = etapesFaites.where((e) => e).length;
    if (nb == 0) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Coche les étapes que tu as faites !')));
      return;
    }
    final avant = widget.progres.etoiles(a.num);
    await widget.progres.noter(a.num, nb);
    if (!mounted) return;
    if (widget.progres.lectureAuto) Voix.instance.direClip(nb == 3 ? 'bravo-3' : 'activite-finie');
    await CarteGagnee.feter(context, contenu: widget.contenu, progres: widget.progres, fete: CarteGagnee.fete(contenu: widget.contenu, progres: widget.progres, activite: a, avant: avant, etoiles: nb, couleur: couleur));
    if (!mounted) return;
    await showDialog<void>(
      context: context,
      builder: (context) => Stack(children: [
        Center(
          child: Entree(
            echelle: .5,
            child: Material(
              color: Colors.white,
              borderRadius: BorderRadius.circular(30),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(22, 14, 22, 18),
                child: SizedBox(
                  width: 300,
                  child: SingleChildScrollView(child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Renardeau3D(perso: prof, animation: nb == 3 ? Animations3D.leverLesBras : Animations3D.applaudir, pose2d: nb == 3 ? 'eleve-trophee' : 'applaudit', hauteur: 190),
                    Text(nb == 3 ? 'Bravo, champion !' : 'Bien joué !', style: Theme.of(context).textTheme.headlineMedium),
                    const SizedBox(height: 4),
                    Row(mainAxisSize: MainAxisSize.min, children: [
                      for (var i = 0; i < 3; i++) Entree(ordre: 3 + i * 3, echelle: 0, dy: 0, child: Icon(i < nb ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: 58)),
                    ]),
                    if (nb < 3) const Padding(padding: EdgeInsets.only(top: 6), child: Text('Tu peux recommencer pour gagner plus d\'étoiles.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700))),
                    const SizedBox(height: 10),
                    CarteGagnee(contenu: widget.contenu, progres: widget.progres, activite: a, avant: avant, largeur: 170),
                    const SizedBox(height: 14),
                    SizedBox(width: double.infinity, child: GrosBouton(key: const Key('continuer'), texte: 'Continuer', icone: Icons.arrow_forward_rounded, couleur: couleur, onTap: () => Navigator.of(context).pop())),
                  ])),
                ),
              ),
            ),
          ),
        ),
        const Positioned.fill(child: Confettis()),
      ]),
    );
    await Voix.instance.arreter();
    await _perfect();
  }

  late final jeu = jeuxDesCours(widget.contenu)[a.num]!;
  final _carteJeu = GlobalKey();

  void _voirJeu() {
    final c = _carteJeu.currentContext;
    if (c != null) Scrollable.ensureVisible(c, duration: Anim.permises(context) ? const Duration(milliseconds: 600) : Duration.zero, curve: Curves.easeInOut, alignment: .1);
  }

  Future<void> _jouer() async {
    await Voix.instance.arreter();
    if (!mounted) return;
    await FicheJeu.ouvrir(context, jeu: jeu, contenu: widget.contenu, progres: widget.progres, versActivites: () {});
    await _perfect();
  }

  late final clipCours = 'cours-${a.num.toString().padLeft(2, '0')}';

  final _defile = ScrollController();
  late bool visite = widget.progres.visiteCours;

  Future<void> _ouvrirVisite() async {
    await Voix.instance.arreter();
    if (mounted) setState(() => visite = true);
  }

  void _finirVisite() {
    unawaited(widget.progres.terminerVisiteCours());
    setState(() => visite = false);
    if (_defile.hasClients) _defile.jumpTo(0); // la leçon commence en haut de la page
  }

  @override
  void initState() {
    super.initState();
    // avec une vidéo de cours, Renardeau ne lit pas toute la leçon avant : il la raconte dans la vidéo
    if (widget.progres.lectureAuto && a.video == null && !visite) WidgetsBinding.instance.addPostFrameCallback((_) => Voix.instance.dire(a.parole, clip: clipCours));
  }

  Future<void> _pleinEcran() async {
    await Voix.instance.arreter();
    if (!mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranVideoLecon(activite: a, chapitre: chap)));
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    _defile.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Stack(children: [
      Positioned.fill(child: ExcludeSemantics(excluding: visite, child: Builder(builder: _page))),
      if (visite) Positioned.fill(child: VisiteGuidee(progres: widget.progres, racine: context, etapes: etapesVisiteCours(quiz: a.quiz), page: true, onFini: _finirVisite)),
    ]);
  }

  Widget _page(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(
        backgroundColor: couleur,
        foregroundColor: Colors.white,
        title: Text('Activité ${a.num}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: Colors.white)),
        actions: [Padding(padding: const EdgeInsets.only(right: 14), child: ListenableBuilder(listenable: widget.progres, builder: (_, _) => Etoiles(widget.progres.etoiles(a.num), taille: 26)))],
      ),
      body: ListView(
        controller: _defile,
        padding: EdgeInsets.zero,
        children: [
          Container(
            color: couleur,
            child: Colonne(child: Container(width: double.infinity, padding: const EdgeInsets.fromLTRB(18, 0, 18, 18), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Chapitre ${chap.n} · ${chap.titre}'.toUpperCase(), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 12.5, letterSpacing: 1, color: Colors.white)),
              Text(a.titre, style: t.headlineMedium!.copyWith(color: Colors.white)),
              const SizedBox(height: 10),
              Wrap(spacing: 8, runSpacing: 6, children: [
                Pastille(a.age, couleur: couleur),
                Pastille(a.duree, couleur: couleur),
                Pastille('avec un adulte', couleur: couleur),
              ]),
              const SizedBox(height: 10),
              OutlinedButton.icon(
                key: const Key('comment-ca-marche'),
                style: OutlinedButton.styleFrom(foregroundColor: Colors.white, side: const BorderSide(color: Colors.white, width: 2), minimumSize: const Size(0, 48)),
                onPressed: _ouvrirVisite,
                icon: const Icon(Icons.help_rounded),
                label: const Text('Comment ça marche ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17)),
              ),
            ]))),
          ),
          Colonne(child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              CartesAGagner(contenu: widget.contenu, progres: widget.progres, lecon: a, couleur: couleur),
              CartesDuJeu(contenu: widget.contenu, progres: widget.progres, lecon: a),
              if (atelierParLecon[a.num] case final defi?) ...[
                const SizedBox(height: 12),
                BandeauAtelierPratique(defi: defi, progres: widget.progres, ouvrir: () => _atelierPratique(defi), catalogue: _laboratoire),
              ],
              const SizedBox(height: 10),
              // Renardeau en 3D présente la leçon : il dit lui-même tout ce qui est lu sur cette page
              Renardeau3D(key: const Key('presentateur'), perso: prof, animation: Animations3D.coucou, pose2d: a.pose, hauteur: 230, suitVoix: true, montre: Animations3D.montrerEnBas),
              const SizedBox(height: 6),
              ListenableBuilder(listenable: widget.progres, builder: (_, _) => EtapesDuCours(jeu: jeu, quiz: a.quiz, faite: widget.progres.faite(a.num), ouvert: widget.progres.ouvert(jeu, widget.contenu), couleur: couleur, clair: clair, versJeu: _voirJeu)),
              const SizedBox(height: 12),
              Entree(ordre: 1, child: Bulle(a.bulle, key: const Key('bulle-cours'), lu: a.parole, clip: clipCours, couleur: couleur, taille: 17.5)),
              const SizedBox(height: 10),
              // la vidéo de cours si elle est prête, sinon la leçon en dessin animé, à la place du long texte
              Entree(
                ordre: 2,
                child: a.video != null && !videoIllisible
                    ? VideoCours(key: const Key('video'), video: a.video!, titre: a.titre, image: a.image, couleur: couleur, secours: () => setState(() => videoIllisible = true))
                    : LeconAnimee(key: const Key('lecon'), activite: a, couleur: couleur, clair: clair, pleinEcran: _pleinEcran, dureeVoix: widget.dureeVoix),
              ),
              if (videoIllisible)
                TextButton.icon(
                  key: const Key('video-reessayer'),
                  onPressed: () => setState(() => videoIllisible = false),
                  icon: const Icon(Icons.wifi_off_rounded),
                  label: const Text("La vidéo n'est pas arrivée. Réessayer"),
                ),
              const SizedBox(height: 14),
              Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Pastille("J'apprends", couleur: couleur, plein: true),
                const SizedBox(width: 8),
                Expanded(child: Text(a.apprendre, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5))),
              ]),
              if (a.anglais.isNotEmpty) ...[
                const SizedBox(height: 12),
                ListeAnglais(key: const Key('anglais'), paires: a.anglais, couleur: couleur),
              ],
              const SizedBox(height: 12),
              _SavaisTu(key: const Key('savais'), texte: a.savais),
              const SizedBox(height: 8),
              // le texte reste disponible, replié, pour l'adulte qui lit avec l'enfant
              Theme(
                data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                child: ExpansionTile(
                  key: const Key('texte-adulte'),
                  tilePadding: const EdgeInsets.symmetric(horizontal: 6),
                  leading: Icon(Icons.menu_book_rounded, color: couleur),
                  title: Text('Le texte de la leçon (pour l\'adulte)', style: TextStyle(fontWeight: FontWeight.w800, color: couleur, fontSize: 15)),
                  children: [
                    Carte(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Align(alignment: Alignment.centerRight, child: BoutonEcouter(a.explication, couleur: couleur, taille: 44)),
                        TexteRiche(a.explication),
                      ]),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              Text('À toi de jouer !', style: t.headlineMedium!.copyWith(color: couleur)),
              const SizedBox(height: 6),
              for (var i = 0; i < a.etapes.length; i++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: _Etape(
                    key: Key('etape-$i'),
                    numero: i + 1,
                    texte: etapeAffichee(a.etapes[i]),
                    faite: etapesFaites[i],
                    couleur: couleur,
                    clair: clair,
                    onTap: () => setState(() => etapesFaites[i] = !etapesFaites[i]),
                  ),
                ),
              const SizedBox(height: 8),
              _PhraseMagique(texte: a.magique, reponse: a.reponseIa, couleur: couleur),
              const SizedBox(height: 12),
              if (a.quiz)
                Carte(
                  bord: clair,
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    Text('Le quiz de Riko', style: t.titleLarge!.copyWith(color: couleur)),
                    Text('${a.items.length} questions, une à la fois : vrai ou faux ?', style: const TextStyle(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 10),
                    GrosBouton(key: const Key('quiz'), texte: 'Jouer au quiz', icone: Icons.quiz_rounded, couleur: couleur, hauteur: 72, onTap: _quiz),
                  ]),
                )
              else if (a.items.isNotEmpty && (a.type == 'cocher' || a.type == 'pacte'))
                Carte(
                  bord: clair,
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(a.type == 'pacte' ? 'Je promets…' : 'Coche tes réponses', style: t.titleLarge!.copyWith(color: couleur)),
                    const SizedBox(height: 4),
                    for (var i = 0; i < a.items.length; i++)
                      CheckboxListTile(
                              value: coches[i],
                              onChanged: (v) => setState(() => coches[i] = v ?? false),
                              activeColor: couleur,
                              dense: true,
                              controlAffinity: ListTileControlAffinity.leading,
                              contentPadding: EdgeInsets.zero,
                              title: Text(a.items[i], style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                            ),
                    const Text('Compare tes réponses avec un adulte.', style: TextStyle(fontSize: 13, fontStyle: FontStyle.italic)),
                  ]),
                )
              else
                Carte(
                  bord: clair,
                  child: Row(children: [
                    Icon(Icons.edit_rounded, color: couleur, size: 30),
                    const SizedBox(width: 10),
                    const Expanded(child: Text("Prends une feuille et des crayons : cette activité se fait sur papier, ou dans le livre.", style: TextStyle(fontWeight: FontWeight.w700))),
                  ]),
                ),
              const SizedBox(height: 12),
              Carte(
                bord: clair,
                padding: const EdgeInsets.all(12),
                child: Row(children: [
                  ClipOval(child: Container(color: Couleurs.orangeClair, child: const Renardeau('tete', hauteur: 54))),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Le conseil de Riko', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: couleur, fontSize: 15.5)),
                      Text(a.conseil, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.3)),
                    ]),
                  ),
                ]),
              ),
              const SizedBox(height: 18),
              if (!a.quiz) ...[
                GrosBouton(key: const Key('terminer'), texte: "J'ai terminé !", icone: Icons.star_rounded, couleur: couleur, hauteur: 72, onTap: _terminer),
                const SizedBox(height: 14),
              ],
              ListenableBuilder(
                listenable: widget.progres,
                builder: (_, _) => JeuDuCours(key: _carteJeu, jeu: jeu, quiz: a.quiz, ouvert: widget.progres.ouvert(jeu, widget.contenu), etoiles: widget.progres.etoilesJeu(jeu.id), tuto: widget.contenu.tutos[jeu.id], onJouer: _jouer, versQuiz: a.quiz ? _quiz : _terminer),
              ),
              const SizedBox(height: 14),
              CarteLeDevoir(key: const Key('devoir'), activite: a, contenu: widget.contenu, progres: widget.progres, couleur: couleur),
            ]),
          )),
        ],
      ),
    );
  }
}

/// Une étape à cocher : grande zone tactile, gros numéro, coche qui rebondit.
class _Etape extends StatelessWidget {
  const _Etape({super.key, required this.numero, required this.texte, required this.faite, required this.couleur, required this.clair, required this.onTap});
  final int numero;
  final String texte;
  final bool faite;
  final Color couleur, clair;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        checked: faite,
        child: Material(
          color: faite ? clair : Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: couleur, width: faite ? 3 : 2)),
          child: InkWell(
            customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(children: [
                AnimatedScale(
                  scale: faite ? 1.12 : 1,
                  duration: const Duration(milliseconds: 350),
                  curve: Curves.elasticOut,
                  child: Container(
                    width: 52,
                    height: 52,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: faite ? couleur : Colors.white, shape: BoxShape.circle, border: Border.all(color: couleur, width: 3)),
                    child: faite ? const Icon(Icons.check_rounded, color: Colors.white, size: 36) : Text('$numero', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, color: couleur)),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(child: Text(texte, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.3))),
                BoutonEcouter(texte, couleur: couleur, taille: 40),
              ]),
            ),
          ),
        ),
      );
}

/// « Le savais-tu ? » : une carte fermée qui se retourne quand on la touche, et Renardeau lit le secret.
class _SavaisTu extends StatefulWidget {
  const _SavaisTu({super.key, required this.texte});
  final String texte;
  @override
  State<_SavaisTu> createState() => _SavaisTuState();
}

class _SavaisTuState extends State<_SavaisTu> {
  bool ouvert = false;
  static const brun = Color(0xFFB27800);

  void _ouvrir() {
    setState(() => ouvert = true);
    Voix.instance.dire(widget.texte);
  }

  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
        duration: Anim.permises(context) ? const Duration(milliseconds: 550) : Duration.zero,
        transitionBuilder: (child, anim) => AnimatedBuilder(
          animation: anim,
          child: child,
          builder: (_, child) => Transform(alignment: Alignment.center, transform: Matrix4.identity()..setEntry(3, 2, .0015)..rotateY((1 - anim.value) * pi / 2), child: child),
        ),
        child: ouvert
            ? Carte(
                key: const ValueKey('ouvert'),
                couleur: Couleurs.papier,
                bord: Couleurs.or,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    const Icon(Icons.lightbulb_rounded, color: brun, size: 30),
                    const SizedBox(width: 6),
                    Expanded(child: Text('Le savais-tu ?', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: brun))),
                    BoutonEcouter(widget.texte, couleur: brun, taille: 44),
                  ]),
                  const SizedBox(height: 4),
                  TexteRiche(widget.texte, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17, height: 1.35)),
                ]),
              )
            : Carte(
                key: const ValueKey('ferme'),
                couleur: Couleurs.or,
                onTap: _ouvrir,
                child: const Row(children: [
                  Icon(Icons.card_giftcard_rounded, color: Colors.white, size: 44),
                  SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Le savais-tu ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Colors.white)),
                      Text('Touche la carte pour découvrir le secret', style: TextStyle(fontWeight: FontWeight.w800, color: Colors.white)),
                    ]),
                  ),
                  Icon(Icons.touch_app_rounded, color: Colors.white, size: 34),
                ]),
              ),
      );
}

/// La phrase magique et la réponse qu'une I.A. lui a donnée, déjà enregistrée dans l'application : l'enfant n'a rien
/// à copier ni à taper. La réponse s'écrit lettre après lettre, comme quand une I.A. répond.
class _PhraseMagique extends StatefulWidget {
  const _PhraseMagique({required this.texte, required this.reponse, required this.couleur});
  final String texte;
  final String? reponse;
  final Color couleur;
  @override
  State<_PhraseMagique> createState() => _PhraseMagiqueState();
}

class _PhraseMagiqueState extends State<_PhraseMagique> with SingleTickerProviderStateMixin {
  late final AnimationController ecrit = AnimationController(vsync: this, duration: Duration(milliseconds: (widget.reponse?.length ?? 0) * 22 + 400));
  bool visible = false;

  void _montrer() {
    setState(() => visible = true);
    if (Anim.permises(context)) {
      ecrit.forward(from: 0);
    } else {
      ecrit.value = 1;
    }
  }

  @override
  void dispose() {
    ecrit.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final couleur = widget.couleur;
    final reponse = widget.reponse;
    return Container(
      decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(20)),
      padding: const EdgeInsets.all(12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const Row(children: [
          Icon(Icons.auto_awesome_rounded, color: Colors.white, size: 22),
          SizedBox(width: 6),
          Expanded(child: Text('La phrase magique', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 19))),
        ]),
        const SizedBox(height: 8),
        // la question posée à l'I.A., en bulle de conversation
        Align(
          alignment: Alignment.centerRight,
          child: Container(
            margin: const EdgeInsets.only(left: 30),
            decoration: const BoxDecoration(color: Colors.white, borderRadius: BorderRadius.only(topLeft: Radius.circular(18), topRight: Radius.circular(18), bottomLeft: Radius.circular(18), bottomRight: Radius.circular(4))),
            padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
            child: Text('« ${widget.texte} »', key: const Key('phrase-magique'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15, height: 1.35)),
          ),
        ),
        const SizedBox(height: 10),
        if (reponse == null)
          const Text('À taper avec un adulte dans une I.A.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700))
        else if (!visible)
          GrosBouton(key: const Key('voir-reponse-ia'), texte: 'Voir la réponse de l\'I.A.', sousTexte: 'déjà enregistrée, rien à copier', icone: Icons.smart_toy_rounded, couleur: Couleurs.encre, onTap: _montrer)
        else
          Entree(
            echelle: .9,
            child: Container(
              key: const Key('reponse-ia'),
              margin: const EdgeInsets.only(right: 18),
              decoration: const BoxDecoration(color: Color(0xFFF1F4FF), borderRadius: BorderRadius.only(topLeft: Radius.circular(18), topRight: Radius.circular(18), bottomRight: Radius.circular(18), bottomLeft: Radius.circular(4))),
              padding: const EdgeInsets.fromLTRB(12, 10, 8, 12),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  const Icon(Icons.smart_toy_rounded, color: Couleurs.encre, size: 26),
                  const SizedBox(width: 6),
                  const Expanded(child: Text('L\'I.A. répond', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: Couleurs.encre))),
                  BoutonEcouter(reponse, couleur: couleur, taille: 44),
                ]),
                const SizedBox(height: 4),
                AnimatedBuilder(
                  animation: ecrit,
                  builder: (_, _) {
                    final n = (reponse.length * ecrit.value).round();
                    return Text(n >= reponse.length ? reponse : '${reponse.substring(0, n)}▌', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15.5, height: 1.4, color: Couleurs.encre));
                  },
                ),
                const SizedBox(height: 8),
                const Text('Réponse préparée par une I.A. et relue. Une I.A. peut se tromper : vérifie avec un adulte !', style: TextStyle(fontSize: 12.5, fontStyle: FontStyle.italic, fontWeight: FontWeight.w600)),
              ]),
            ),
          ),
      ]),
    );
  }
}
