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
import '../data/profils.dart';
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
import 'atelier.dart';
import 'kits.dart';
import 'fiche_jeu.dart';
import 'onboarding.dart';
import 'store.dart';

export 'fiche_jeu.dart' show FicheJeu;

/// Pilote du circuit des jeux (jeux-src/scene-circuit.js) ; commandes gardées tant que la scène n'est pas prête.
class ControleurCircuit extends ControleurScene {
  ControleurCircuit() : super('circuit');
  void donnees(Map<String, Object?> d) => envoyer('donnees', [d]);
  void choisir(String id) => envoyer('choisir', [id]);
  void passer() => envoyer('passer', []);
  void fermer() => envoyer('fermer', []);
  void son(bool actif) => envoyer('son', [actif]);
}

/// La page « Jeux » : le store des jeux et, d'un appui, le circuit des jeux en 3D, en plein écran. Renardeau conduit son kart jusqu'au stand choisi,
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

  /// Le circuit 3D n'est chargé qu'à sa première ouverture.
  bool _surCircuit = false, _circuitVu = false;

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
  Widget build(BuildContext context) => IndexedStack(index: _surCircuit ? 1 : 0, sizing: StackFit.expand, children: [
        StoreJeux(contenu: widget.contenu, progres: widget.progres, versActivites: widget.versActivites, versCircuit: () => setState(() => _surCircuit = _circuitVu = true)),
        // le circuit caché derrière le store s'arrête de dessiner
        if (_circuitVu) TickerMode(enabled: _surCircuit, child: _circuit(context)) else const SizedBox.shrink(),
      ]);

  Widget _circuit(BuildContext context) => Stack(children: [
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
            _BoutonRond(key: const Key('vers-store'), icone: Icons.storefront_rounded, couleur: Couleurs.orange, aide: 'Le store des jeux', onTap: () => setState(() => _surCircuit = false)),
            const SizedBox(width: 8),
            Expanded(
              child: Align(
                alignment: Alignment.centerLeft,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), boxShadow: const [BoxShadow(color: Color(0x3323324A), offset: Offset(0, 4))]),
                  child: const Text('Le circuit', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Couleurs.encre)),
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
            Text('Riko prépare la piste…', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Colors.white)),
          ]),
        ),
      );
}

/// Phrase qui explique comment ouvrir un jeu fermé, et l'activité à faire s'il y en a une précise.
(String, Activite?) commentOuvrir(Jeu jeu, Contenu contenu, Progres progres) {
  final liee = progres.leconQuiOuvre(jeu, contenu);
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
              children: [for (final j in liste) _CarteJeu(key: Key('jeu-${j.id}'), contenu: contenu, jeu: j, progres: progres, onTap: () => onJeu(j))],
            ),
            const SizedBox(height: 10),
          ],
          const Text('Les étoiles des jeux sont pour le plaisir : elles ne comptent pas dans le diplôme.', textAlign: TextAlign.center, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
        ],
      );
}

class _CarteJeu extends StatelessWidget {
  const _CarteJeu({super.key, required this.contenu, required this.jeu, required this.progres, required this.onTap});
  final Contenu contenu;
  final Jeu jeu;
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final ouvert = progres.ouvert(jeu, contenu);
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
      final s = await ServeurJeux.demarrer({'questions': questionsPortes(widget.contenu), 'faites': widget.progres.faites, 'mots': Voix.instance.mots, 'classe': widget.progres.niveauScolaire?.age});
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
          } else if (Voix.instance.enCours != '${m['texte']}') {
            Voix.instance.reagir('${m['texte']}');
          }
        }
      case 'lire':
        if (widget.progres.lectureAuto) await _lireQuestion('${m['texte'] ?? ''}');
      case 'clip':
        // jeux de langues : le mot à écouter fait partie du jeu, il est joué même sans lecture automatique
        final nom = '${m['nom'] ?? ''}';
        if (RegExp(r'^en-[a-z0-9-]+$').hasMatch(nom) || Voix.motEtranger.hasMatch(nom)) Voix.instance.direClip(nom);
      case 'erreur':
        if (mounted) setState(() => erreur = true);
      case 'fin':
        _question = '';
        final etoiles = (m['etoiles'] as num? ?? 1).toInt().clamp(1, 3);
        final score = (m['score'] as num? ?? 0).toInt();
        final record = await widget.progres.noterJeu(widget.jeu.id, etoiles: etoiles, score: score);
        if (mounted) await _resultat(etoiles, '${m['phrase'] ?? ''}', record);
    }
  }

  /// La question affichée par le jeu, à lire dès que la voix en cours a fini (la consigne, « Bravo ! »).
  String _question = '';

  /// Lit la question du jeu si elle a son propre enregistrement (« dit-q-… ») ; sinon, silence : elle est écrite à l'écran.
  Future<void> _lireQuestion(String texte) async {
    _question = texte;
    final voix = Voix.instance;
    if (!(voix.clipPour(texte)?.startsWith('dit-q-') ?? false)) return;
    while (mounted && _question == texte && voix.enCours != null && voix.enCours != texte && !(voix.clipPour(voix.enCours!)?.startsWith('dit-q-') ?? false)) {
      await Future<void>.delayed(const Duration(milliseconds: 150));
    }
    if (mounted && _question == texte && voix.enCours != texte) await voix.dire(texte);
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
