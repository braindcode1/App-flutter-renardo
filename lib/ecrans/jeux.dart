import 'dart:async';
import 'dart:convert';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../jeux/circuit.dart';
import '../jeux/serveur.dart';
import '../widgets/anim.dart';
import '../widgets/carte_kit.dart';
import '../widgets/defi_du_jour.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/fete.dart';
import '../widgets/montage.dart';
import '../widgets/ouverture_jeu.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_web.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'atelier.dart';
import 'kits.dart';
import 'onboarding.dart';

/// Pilote du circuit des jeux (jeux-src/scene-circuit.js) ; commandes gardées tant que la scène n'est pas prête.
class ControleurCircuit extends ControleurScene {
  ControleurCircuit() : super('circuit');
  void donnees(Map<String, Object?> d) => envoyer('donnees', [d]);
  void choisir(String id) => envoyer('choisir', [id]);
  void passer() => envoyer('passer', []);
  void fermer() => envoyer('fermer', []);
  void son(bool actif) => envoyer('son', [actif]);
}

/// La page « Jeux » : le circuit des jeux en 3D, en plein écran. Renardeau conduit son kart jusqu'au stand choisi,
/// une courte séquence présente le jeu, puis sa fiche s'ouvre. Si la 3D n'est pas disponible (ou dans les tests),
/// une grille des affiches rangées par île la remplace : on peut toujours ouvrir un jeu.
class SalleDeJeux extends StatefulWidget {
  const SalleDeJeux({super.key, required this.contenu, required this.progres, required this.versActivites});
  final Contenu contenu;
  final Progres progres;
  final VoidCallback versActivites;

  @override
  State<SalleDeJeux> createState() => _SalleDeJeuxState();
}

class _SalleDeJeuxState extends State<SalleDeJeux> {
  final circuit = ControleurCircuit();
  Set<String> modeles = {}, affiches = {};
  String? dernier, _envoye;
  bool _ficheOuverte = false;

  @override
  void initState() {
    super.initState();
    widget.progres.addListener(_maj);
    unawaited(_chercherFichiers());
  }

  /// Modèles 3D et affiches réellement embarqués : la scène ne demande que ceux-là (aucun fichier manquant).
  Future<void> _chercherFichiers() async {
    try {
      final m = await ServeurJeux.fichiers('assets/3d/circuit/', '.glb');
      final a = await ServeurJeux.fichiers('assets/jeux/affiches/', '.webp');
      if (!mounted) return;
      setState(() {
        modeles = m;
        affiches = {for (final x in a) x.replaceFirst('affiche-', '')};
      });
    } catch (_) {
      // pas de manifeste (tests) : affiches et modèles de repli
    }
    _maj();
  }

  void _maj() {
    final d = donneesCircuit(widget.contenu, widget.progres, modeles: modeles, affiches: affiches, dernier: dernier);
    final texte = jsonEncode({...d, 'dernier': null});
    if (texte == _envoye) return;
    _envoye = texte;
    circuit.donnees(d);
  }

  @override
  void dispose() {
    widget.progres.removeListener(_maj);
    super.dispose();
  }

  void _message(Map<String, dynamic> m) {
    final jeu = jeux.where((j) => j.id == m['id']).firstOrNull;
    if (jeu == null) return;
    switch (m['type']) {
      case 'stand':
        dernier = jeu.id;
        HapticFeedback.selectionClick();
      case 'fiche':
        unawaited(ouvrirFiche(jeu));
    }
  }

  Future<void> _changerSon() async {
    final v = !widget.progres.sonsCircuit;
    await widget.progres.changerSonsCircuit(v);
    circuit.son(v);
  }

  /// La fiche du jeu, en feuille du bas ; à sa fermeture, la scène range l'affiche.
  Future<void> ouvrirFiche(Jeu jeu) async {
    if (_ficheOuverte) return;
    _ficheOuverte = true;
    await FicheJeu.ouvrir(context, jeu: jeu, contenu: widget.contenu, progres: widget.progres, versActivites: widget.versActivites);
    _ficheOuverte = false;
    circuit.fermer();
  }

  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(
          child: SceneWeb(
            controleur: circuit,
            adresse: (s) => s.adresseCircuit(),
            onMessage: _message,
            chargement: const _Chargement(),
            repli: ListenableBuilder(listenable: widget.progres, builder: (context, _) => GrilleJeux(contenu: widget.contenu, progres: widget.progres, onJeu: (j) => unawaited(ouvrirFiche(j)))),
          ),
        ),
        Positioned(
          top: 10,
          left: 12,
          right: 12,
          child: Row(children: [
            Expanded(
              child: Align(
                alignment: Alignment.centerLeft,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), boxShadow: const [BoxShadow(color: Color(0x3323324A), offset: Offset(0, 4))]),
                  child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Le circuit des jeux', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Couleurs.encre))),
                ),
              ),
            ),
            _BoutonRond(
              key: const Key('atelier'),
              icone: Icons.construction_rounded,
              couleur: Couleurs.violet,
              aide: 'Mon atelier de jeux : fabrique un jeu pour quelqu\'un',
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => Atelier(progres: widget.progres))),
            ),
            const SizedBox(width: 8),
            _BoutonRond(
              key: const Key('fabriquer-un-jeu'),
              icone: Icons.lightbulb_rounded,
              couleur: Couleurs.sapin,
              aide: 'Comment on fabrique un jeu ?',
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
                builder: (context) => Parcours(pages: pagesCreerJeu, progres: widget.progres, etiquette: 'Fabriquer un jeu', onFini: () => Navigator.of(context).pop()),
              )),
            ),
            const SizedBox(width: 8),
            ListenableBuilder(
              listenable: widget.progres,
              builder: (context, _) => _BoutonRond(
                key: const Key('son-circuit'),
                icone: widget.progres.sonsCircuit ? Icons.volume_up_rounded : Icons.volume_off_rounded,
                couleur: widget.progres.sonsCircuit ? Couleurs.orange : Couleurs.encre,
                aide: widget.progres.sonsCircuit ? 'Couper les bruitages' : 'Remettre les bruitages',
                onTap: _changerSon,
              ),
            ),
          ]),
        ),
        Positioned(
          top: 70,
          right: 12,
          child: Material(
            color: Couleurs.orange,
            elevation: 3,
            borderRadius: BorderRadius.circular(22),
            child: InkWell(
              key: const Key('jeux-papier'),
              borderRadius: BorderRadius.circular(22),
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKits(contenu: widget.contenu, progres: widget.progres))),
              child: const Padding(
                padding: EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Icon(Icons.content_cut_rounded, color: Colors.white, size: 22),
                  SizedBox(width: 6),
                  Text('Jeux à fabriquer', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: Colors.white)),
                ]),
              ),
            ),
          ),
        ),
        Positioned(left: 0, right: 0, bottom: 14, child: Center(child: BoutonDefi(contenu: widget.contenu, progres: widget.progres))),
      ]);
}

class _BoutonRond extends StatelessWidget {
  const _BoutonRond({super.key, required this.icone, required this.couleur, required this.aide, required this.onTap});
  final IconData icone;
  final Color couleur;
  final String aide;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: couleur,
        shape: const CircleBorder(),
        elevation: 4,
        child: IconButton(tooltip: aide, iconSize: 28, icon: Icon(icone, color: Colors.white), onPressed: onTap),
      );
}

class _Chargement extends StatelessWidget {
  const _Chargement();
  @override
  Widget build(BuildContext context) => const ColoredBox(
        color: Color(0xFF69C3EE),
        child: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Flotte(child: Renardeau('eleve-trophee', hauteur: 200)),
            SizedBox(height: 12),
            Text('Renardeau prépare la piste…', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Colors.white)),
          ]),
        ),
      );
}

/// Phrase qui explique comment ouvrir un jeu fermé, et l'activité à faire s'il y en a une précise.
(String, Activite?) commentOuvrir(Jeu jeu, Contenu contenu, Progres progres) {
  final liee = jeu.activite == null ? null : contenu.activites.where((a) => a.num == jeu.activite).firstOrNull;
  if (liee != null) {
    return ('Ce jeu est encore fermé. Fais l\'activité « ${liee.titre} », dans le chapitre « ${contenu.chapitre(liee.chap).titre.replaceAll('IA', 'I.A.')} », pour l\'ouvrir !', liee);
  }
  final reste = jeu.seuil - progres.terminees;
  return ('Ce jeu est encore fermé. Termine encore $reste activité${reste > 1 ? 's' : ''} pour l\'ouvrir !', null);
}

/// L'affiche d'un jeu (`assets/jeux/affiches/affiche-<id>.webp`) ; si elle manque : dégradé de la couleur du jeu, son
/// icône et Renardeau 2D officiel. [renardeau] : Renardeau (image officielle de la pose du jeu) se pose en bas à gauche,
/// là où l'affiche laisse la place, avec un petit flottement.
class AfficheJeu extends StatelessWidget {
  const AfficheJeu({super.key, required this.jeu, this.ouvert = true, this.renardeau = false, this.rayon = 24});
  final Jeu jeu;
  final bool ouvert, renardeau;
  final double rayon;

  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: 1,
        child: LayoutBuilder(builder: (context, c) {
          final cote = c.maxWidth;
          Widget image = Image.asset(jeu.affiche, fit: BoxFit.cover, errorBuilder: (context, _, _) => _AfficheRepli(jeu: jeu, renardeau: !renardeau, cote: cote));
          if (!ouvert) image = ColorFiltered(colorFilter: const ColorFilter.matrix([.33, .33, .33, 0, 20, .33, .33, .33, 0, 20, .33, .33, .33, 0, 20, 0, 0, 0, 1, 0]), child: image);
          return ClipRRect(
            borderRadius: BorderRadius.circular(rayon),
            child: Stack(fit: StackFit.expand, children: [
              image,
              if (renardeau) Positioned(left: cote * .02, bottom: 0, child: Flotte(amplitude: 5, child: Renardeau(jeu.pose, hauteur: cote * .5))),
              if (!ouvert) Center(child: Icon(Icons.lock_rounded, color: Colors.white, size: cote * .3, shadows: const [Shadow(blurRadius: 12, color: Colors.black38)])),
            ]),
          );
        }),
      );
}

class _AfficheRepli extends StatelessWidget {
  const _AfficheRepli({required this.jeu, required this.renardeau, required this.cote});
  final Jeu jeu;
  final bool renardeau;
  final double cote;
  @override
  Widget build(BuildContext context) => DecoratedBox(
        key: Key('affiche-repli-${jeu.id}'),
        decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color.lerp(jeu.couleur, Colors.white, .45)!, jeu.couleur])),
        child: Stack(children: [
          Positioned(right: cote * .06, top: cote * .06, child: Icon(jeu.icone, color: Colors.white, size: cote * .36)),
          if (renardeau) Positioned(left: cote * .03, bottom: 0, child: Renardeau(jeu.pose, hauteur: cote * .55)),
        ]),
      );
}

/// Repli de la carte 3D : les affiches des jeux, île par île.
class GrilleJeux extends StatelessWidget {
  const GrilleJeux({super.key, required this.contenu, required this.progres, required this.onJeu});
  final Contenu contenu;
  final Progres progres;
  final void Function(Jeu jeu) onJeu;

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 72, 16, 24),
        children: [
          for (final (ile, liste) in jeuxParIle(contenu)) ...[
            Padding(
              padding: const EdgeInsets.only(top: 6, bottom: 8),
              child: Row(children: [
                CircleAvatar(backgroundColor: ile.couleur, child: Icon(ile.icone, color: Colors.white)),
                const SizedBox(width: 10),
                Expanded(child: Text(ile.nom, style: Theme.of(context).textTheme.headlineSmall)),
              ]),
            ),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: .7,
              children: [for (final j in liste) _CarteJeu(key: Key('jeu-${j.id}'), jeu: j, progres: progres, onTap: () => onJeu(j))],
            ),
            const SizedBox(height: 10),
          ],
          const Text('Les étoiles des jeux sont pour le plaisir : elles ne comptent pas dans le diplôme.', textAlign: TextAlign.center, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
        ],
      );
}

class _CarteJeu extends StatelessWidget {
  const _CarteJeu({super.key, required this.jeu, required this.progres, required this.onTap});
  final Jeu jeu;
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final ouvert = progres.jeuOuvert(jeu.seuil, activite: jeu.activite);
    return Semantics(
      button: true,
      label: '${jeu.titre}${ouvert ? '' : ', fermé'}',
      child: Material(
        color: Colors.white,
        elevation: 4,
        shadowColor: jeu.couleur.withValues(alpha: .4),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        child: InkWell(
          customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(8),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              AfficheJeu(jeu: jeu, ouvert: ouvert, rayon: 18),
              const SizedBox(height: 4),
              Text(jeu.titre, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.05, color: Couleurs.encre)),
              const Spacer(),
              if (ouvert) Etoiles(progres.etoilesJeu(jeu.id), taille: 20) else const Text('Fermé', style: TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF8E97A6))),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Fiche d'un jeu : grande affiche avec Renardeau, titre, accroche, règle à écouter, score et étoiles, et soit
/// « Jouer », soit comment l'ouvrir (avec un bouton vers l'activité à faire).
class FicheJeu extends StatefulWidget {
  const FicheJeu({super.key, required this.jeu, required this.contenu, required this.progres, required this.onJouer, required this.onActivites});
  final Jeu jeu;
  final Contenu contenu;
  final Progres progres;

  /// « Jouer » : vrai si Renardeau a fini de dire la règle (le jeu ne la répète pas).
  final ValueChanged<bool> onJouer;
  final VoidCallback onActivites;

  /// Renardeau présente le jeu dans une feuille du bas, d'où l'on joue. Se termine quand la feuille se ferme.
  static Future<void> ouvrir(BuildContext page, {required Jeu jeu, required Contenu contenu, required Progres progres, required VoidCallback versActivites}) async {
    bool? jouer;
    await showModalBottomSheet<void>(
      context: page,
      isScrollControlled: true,
      backgroundColor: Couleurs.creme,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
      builder: (context) => FicheJeu(
        jeu: jeu,
        contenu: contenu,
        progres: progres,
        onJouer: (regleDite) {
          jouer = regleDite;
          Navigator.of(context).pop();
        },
        onActivites: () {
          Navigator.of(context).pop();
          versActivites();
        },
      ),
    );
    await Voix.instance.arreter();
    if (jouer != null && page.mounted) {
      unawaited(Navigator.of(page).push(MaterialPageRoute<void>(builder: (_) => EcranJeu(jeu: jeu, contenu: contenu, progres: progres, regleDite: jouer!))));
    }
  }

  @override
  State<FicheJeu> createState() => _FicheJeuState();
}

class _FicheJeuState extends State<FicheJeu> {
  late final ouvert = widget.progres.jeuOuvert(widget.jeu.seuil, activite: widget.jeu.activite);
  late final (String, Activite?) ouvrir = commentOuvrir(widget.jeu, widget.contenu, widget.progres);

  @override
  void initState() {
    super.initState();
    Voix.instance.addListener(_surVoix);
    if (!widget.progres.lectureAuto) return;
    // Renardeau présente le jeu, ou dit comment l'ouvrir, avec la voix enregistrée
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) unawaited(ouvert ? Voix.instance.dire(widget.jeu.regle, clip: clip) : Voix.instance.dire(ouvrir.$1, clip: 'jeu-ferme'));
    });
  }

  late final clip = 'jeu-${widget.jeu.id}';
  bool _enTrain = false, _dite = false;

  void _surVoix() {
    final v = Voix.instance;
    if (_enTrain && v.enCours == null) _dite = true;
    _enTrain = v.sonne && v.enCours == widget.jeu.regle;
  }

  @override
  void dispose() {
    Voix.instance.removeListener(_surVoix);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final jeu = widget.jeu, p = widget.progres;
    final (phrase, activite) = ouvrir;
    return ConstrainedBox(
      constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * .9),
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Center(child: SizedBox(width: (MediaQuery.sizeOf(context).height * .22).clamp(110, 210), child: AfficheJeu(key: const Key('fiche-affiche'), jeu: jeu, ouvert: ouvert))),
          const SizedBox(height: 12),
          Text(jeu.titre, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium),
          Text(jeu.accroche, textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: jeu.couleur)),
          const SizedBox(height: 10),
          // Renardeau en 3D présente le jeu : il dit la règle avec la voix enregistrée
          Row(children: [
            SizedBox(width: 112, child: Renardeau3D(key: const Key('presentateur'), pose2d: jeu.pose, hauteur: 170, suitVoix: true, montre: Animations3D.presenterAGauche)),
            const SizedBox(width: 6),
            Expanded(child: Bulle(ouvert ? jeu.regle : phrase, clip: ouvert ? clip : 'jeu-ferme', couleur: jeu.couleur, taille: 15.5)),
          ]),
          const SizedBox(height: 12),
          if (ouvert) ...[
            Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              Etoiles(p.etoilesJeu(jeu.id), taille: 30),
              if (p.recordJeu(jeu.id) > 0) ...[const SizedBox(width: 12), Pastille('Record : ${p.recordJeu(jeu.id)}', couleur: jeu.couleur, plein: true)],
            ]),
            const SizedBox(height: 12),
            GrosBouton(key: const Key('jouer'), texte: 'Jouer', icone: Icons.play_arrow_rounded, couleur: jeu.couleur, onTap: () => widget.onJouer(_dite)),
          ] else ...[
            if (activite != null)
              GrosBouton(
                key: const Key('vers-activite'),
                texte: "Faire l'activité",
                sousTexte: activite.titre,
                icone: Icons.auto_stories_rounded,
                couleur: jeu.couleur,
                onTap: () {
                  Navigator.of(context).pop();
                  unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: widget.contenu, progres: p, activite: activite))));
                },
              )
            else
              GrosBouton(key: const Key('vers-activites'), texte: 'Faire une activité', icone: Icons.auto_stories_rounded, couleur: jeu.couleur, onTap: widget.onActivites),
          ],
          if (Kit.duJeu(jeu.id) case final k?) ...[
            const SizedBox(height: 12),
            Carte(
              key: const Key('fiche-kit'),
              bord: Couleurs.or,
              padding: const EdgeInsets.all(10),
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: k, contenu: widget.contenu, progres: p))),
              child: Row(children: [
                SizedBox(width: 112, child: Stack(clipBehavior: Clip.none, children: [RectoKit(k), Positioned(right: -14, bottom: -4, child: TamponKit(k, p, taille: 54))])),
                const SizedBox(width: 24),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p.kitGagne(k) ? 'Ton jeu à fabriquer' : 'À gagner : un jeu à fabriquer', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5)),
                    Text(k.titre, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, height: 1.15, color: k.couleur)),
                    const SizedBox(height: 4),
                    Text(p.kitGagne(k) ? 'Touche pour l\'imprimer et le fabriquer.' : 'Termine ce jeu : tu gagnes sa carte et ses feuilles à découper.', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, height: 1.25)),
                  ]),
                ),
              ]),
            ),
          ],
          const SizedBox(height: 8),
          const Text('Les étoiles des jeux sont pour le plaisir : elles ne comptent pas dans le diplôme.', textAlign: TextAlign.center, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700)),
        ]),
      ),
    );
  }
}

/// Le jeu lui-même : une scène three.js servie depuis l'application.
class EcranJeu extends StatefulWidget {
  const EcranJeu({super.key, required this.jeu, required this.contenu, required this.progres, this.regleDite = false});
  final Jeu jeu;
  final Contenu contenu;
  final Progres progres;

  /// Renardeau vient de dire la règle en entier : le jeu ne la répète pas à l'ouverture.
  final bool regleDite;

  /// Coupé dans les tests (pas de WebView).
  static bool actif = true;
  @override
  State<EcranJeu> createState() => _EcranJeuState();
}

class _EcranJeuState extends State<EcranJeu> {
  ServeurJeux? serveur;
  WebViewController? web;
  bool erreur = false;
  bool _consigneDite = false;

  @override
  void initState() {
    super.initState();
    Musique.instance.changer(musiqueDuJeu(widget.jeu.id));
    if (EcranJeu.actif) _lancer();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && kit != null && Anim.permises(context)) _papier = papierDuKit(context, kit!);
    });
  }

  Future<void> _lancer() async {
    try {
      final s = await ServeurJeux.demarrer({'questions': questionsPortes(widget.contenu), 'faites': widget.progres.faites});
      final c = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(const Color(0xFFBFE6FF))
        ..addJavaScriptChannel('Renardeau', onMessageReceived: (m) => recevoir(m.message))
        // le jeu ne quitte jamais l'application : toute autre adresse est refusée
        ..setNavigationDelegate(NavigationDelegate(onNavigationRequest: (r) => r.url.startsWith('http://127.0.0.1:') ? NavigationDecision.navigate : NavigationDecision.prevent));
      await c.loadRequest(s.adresse(widget.jeu.id));
      if (!mounted) {
        await s.arreter();
        return;
      }
      setState(() {
        serveur = s;
        web = c;
      });
    } catch (_) {
      if (mounted) setState(() => erreur = true);
    }
  }

  /// Message envoyé par le jeu : une phrase à lire, un enregistrement en anglais, la fin de partie, une erreur.
  @visibleForTesting
  Future<void> recevoir(String message) async {
    final Map<String, dynamic> m;
    try {
      m = jsonDecode(message) as Map<String, dynamic>;
    } catch (_) {
      return;
    }
    switch (m['type']) {
      case 'dire':
        if (widget.progres.lectureAuto) {
          // la consigne du jeu : la phrase courte enregistrée ; puis les phrases du jeu
          if (!_consigneDite) {
            _consigneDite = true;
            if (widget.regleDite) return;
            Voix.instance.direClip('jeu-${widget.jeu.id}');
          } else {
            Voix.instance.reagir('${m['texte']}');
          }
        }
      case 'clip':
        // jeux d'anglais : le mot à écouter fait partie du jeu, il est joué même sans lecture automatique
        final nom = '${m['nom'] ?? ''}';
        if (RegExp(r'^en-[a-z0-9-]+$').hasMatch(nom)) Voix.instance.direClip(nom);
      case 'erreur':
        if (mounted) setState(() => erreur = true);
      case 'fin':
        final etoiles = (m['etoiles'] as num? ?? 1).toInt().clamp(1, 3);
        final score = (m['score'] as num? ?? 0).toInt();
        final record = await widget.progres.noterJeu(widget.jeu.id, etoiles: etoiles, score: score);
        if (mounted) await _resultat(etoiles, '${m['phrase'] ?? ''}', record);
    }
  }

  late final kit = Kit.duJeu(widget.jeu.id);

  /// Les feuilles du jeu en papier, dessinées pendant la partie pour se plier à la fin.
  Future<List<ui.Image>>? _papier;

  /// La fête de fin de partie : les étoiles, puis le jeu en papier qui se fabrique, ou la carte du jeu.
  Future<void> _feter(int etoiles, String phrase, bool record) async {
    if (!Anim.permises(context)) return;
    final metal = Metal.desEtoiles(etoiles)!;
    final papier = kit == null ? const <ui.Image>[] : await (_papier ??= papierDuKit(context, kit!));
    if (!mounted) return;
    final monte = kit != null && papier.isNotEmpty;
    await Fete.montrer(
      context,
      Fete(
        titre: record ? 'Record !' : const ['', 'Bien joué !', 'Super !', 'Champion !'][etoiles],
        couleur: widget.jeu.couleur,
        etoiles: etoiles,
        phrase: phrase.isEmpty ? null : phrase,
        recto: monte ? null : RectoJeu(widget.jeu, metal: metal),
        verso: monte ? null : VersoJeu(widget.jeu),
        mot: 'RÉUSSI',
        montage: monte ? MontageFete(kit: kit!, papier: papier) : null,
      ),
    );
  }

  Future<void> _resultat(int etoiles, String phrase, bool record) async {
    HapticFeedback.mediumImpact();
    if (widget.progres.lectureAuto) Voix.instance.direClip(record ? 'record' : 'bravo-$etoiles');
    await _feter(etoiles, phrase, record);
    if (!mounted) return;
    final rejouer = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (context) => Stack(children: [
        Center(
          child: Entree(
            echelle: .5,
            child: Material(
              color: Colors.white,
              borderRadius: BorderRadius.circular(30),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 18),
                child: SizedBox(
                  width: 310,
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Renardeau3D(animation: etoiles == 3 ? Animations3D.leverLesBras : Animations3D.applaudir, pose2d: etoiles == 3 ? 'eleve-trophee' : 'applaudit', hauteur: 170),
                    Text(etoiles == 3 ? 'Bravo, champion !' : 'Bien joué !', style: Theme.of(context).textTheme.headlineMedium),
                    Row(mainAxisSize: MainAxisSize.min, children: [
                      for (var i = 0; i < 3; i++) Entree(ordre: 3 + i * 3, echelle: 0, dy: 0, child: Icon(i < etoiles ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: 56)),
                    ]),
                    Text(phrase, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5)),
                    if (record) const Padding(padding: EdgeInsets.only(top: 6), child: Pastille('Nouveau record !', couleur: Couleurs.orange, plein: true)),
                    const SizedBox(height: 12),
                    if (kit case final k?) ...[
                      SizedBox(
                        width: double.infinity,
                        child: GrosBouton(
                          key: const Key('fabriquer-kit'),
                          texte: 'Je le fabrique !',
                          sousTexte: k.titre,
                          icone: Icons.content_cut_rounded,
                          couleur: Couleurs.orange,
                          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: k, contenu: widget.contenu, progres: widget.progres))),
                        ),
                      ),
                      const SizedBox(height: 4),
                    ],
                    SizedBox(width: double.infinity, child: GrosBouton(key: const Key('rejouer'), texte: 'Rejouer', icone: Icons.replay_rounded, couleur: widget.jeu.couleur, onTap: () => Navigator.of(context).pop(true))),
                    const SizedBox(height: 4),
                    SizedBox(width: double.infinity, child: GrosBouton(key: const Key('quitter-jeu'), texte: 'Retour', icone: Icons.home_rounded, couleur: Couleurs.encre, hauteur: 56, onTap: () => Navigator.of(context).pop(false))),
                  ]),
                ),
              ),
            ),
          ),
        ),
        const Positioned.fill(child: Confettis()),
      ]),
    );
    await Voix.instance.arreter();
    if (!mounted) return;
    if (rejouer ?? false) {
      await web?.reload();
    } else {
      Navigator.of(context).pop();
    }
  }

  @override
  void dispose() {
    serveur?.arreter();
    unawaited(_papier?.then((l) {
      for (final i in l) {
        i.dispose();
      }
    }));
    Musique.instance.changer(Musique.accueil);
    Voix.instance.arreter();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFBFE6FF),
        body: Stack(children: [
          if (web != null) Positioned.fill(child: SafeArea(child: WebViewWidget(controller: web!))),
          if (web == null && SceneWeb.rendu != null)
            Positioned.fill(child: SceneWeb.rendu!('jeu'))
          else if (web == null)
            Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Flotte(child: Renardeau(erreur ? 'erreur' : widget.jeu.pose, hauteur: 190)),
                  const SizedBox(height: 12),
                  Bulle(erreur ? 'Oups, ce jeu ne se lance pas sur cet appareil.' : widget.jeu.regle, couleur: widget.jeu.couleur),
                ]),
              ),
            ),
          Positioned.fill(child: OuvertureJeu(jeu: widget.jeu, pret: web != null || erreur || !EcranJeu.actif)),
          SafeArea(
            child: Align(
              alignment: Alignment.topRight,
              child: Padding(
                padding: const EdgeInsets.only(top: 52, right: 10),
                child: Material(
                  color: Colors.white,
                  shape: const CircleBorder(),
                  elevation: 3,
                  child: IconButton(key: const Key('fermer-jeu'), tooltip: 'Quitter le jeu', iconSize: 30, icon: const Icon(Icons.close_rounded, color: Couleurs.encre), onPressed: () => Navigator.of(context).pop()),
                ),
              ),
            ),
          ),
        ]),
      );
}
