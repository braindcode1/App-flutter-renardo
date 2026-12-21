import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../jeux/serveur.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/voix.dart';
import 'atelier.dart';
import 'onboarding.dart';

/// La salle de jeux : les jeux 3D, qui s'ouvrent en terminant des activités.
class SalleDeJeux extends StatelessWidget {
  const SalleDeJeux({super.key, required this.contenu, required this.progres, required this.versActivites});
  final Contenu contenu;
  final Progres progres;
  final VoidCallback versActivites;

  static const _intro = 'Voici mes jeux en 3D ! Fais tes activités pour les ouvrir.';

  void _ferme(BuildContext context, Jeu jeu) {
    final reste = jeu.seuil - progres.terminees;
    final liee = jeu.activite == null ? null : contenu.activites.where((a) => a.num == jeu.activite).firstOrNull;
    final phrase = liee != null
        ? 'Ce jeu est encore fermé. Fais l\'activité « ${liee.titre} », dans le chapitre « ${contenu.chapitre(liee.chap).titre.replaceAll('IA', 'I.A.')} », pour l\'ouvrir !'
        : 'Ce jeu est encore fermé. Termine encore $reste activité${reste > 1 ? 's' : ''} pour l\'ouvrir !';
    if (progres.lectureAuto) Voix.instance.direClip('jeu-ferme', secours: phrase);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Couleurs.creme,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
      builder: (context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          const Flotte(child: Renardeau('reflechit', hauteur: 130)),
          const SizedBox(height: 8),
          Bulle(phrase, couleur: jeu.couleur),
          const SizedBox(height: 14),
          SizedBox(
            width: double.infinity,
            child: GrosBouton(
              key: const Key('vers-activites'),
              texte: 'Faire une activité',
              icone: Icons.auto_stories_rounded,
              couleur: jeu.couleur,
              onTap: () {
                Navigator.of(context).pop();
                versActivites();
              },
            ),
          ),
        ]),
      ),
    ).whenComplete(Voix.instance.arreter);
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: progres,
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
        children: [
          Row(children: [
            Expanded(child: Text('Mes jeux 3D', style: t.headlineLarge)),
            const BoutonEcouter(_intro),
          ]),
          const Text('Apprends, puis joue avec Renardeau', style: TextStyle(fontWeight: FontWeight.w700, color: Couleurs.orange)),
          const SizedBox(height: 14),
          _CarteAtelier(onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => Atelier(progres: progres)))),
          const SizedBox(height: 14),
          GrosBouton(
            key: const Key('fabriquer-un-jeu'),
            texte: 'Comment on fabrique un jeu ?',
            icone: Icons.lightbulb_rounded,
            couleur: Couleurs.sapin,
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
              builder: (context) => Parcours(pages: pagesCreerJeu, progres: progres, etiquette: 'Fabriquer un jeu', onFini: () => Navigator.of(context).pop()),
            )),
          ),
          const SizedBox(height: 14),
          for (final (i, jeu) in jeux.indexed) ...[
            Entree(
              ordre: i * 2,
              child: _CarteJeu(
                key: Key('jeu-${jeu.id}'),
                jeu: jeu,
                ouvert: progres.jeuOuvert(jeu.seuil, activite: jeu.activite),
                etoiles: progres.etoilesJeu(jeu.id),
                record: progres.recordJeu(jeu.id),
                reste: jeu.activite != null ? 1 : jeu.seuil - progres.terminees,
                onTap: () => progres.jeuOuvert(jeu.seuil, activite: jeu.activite)
                    ? Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeu(jeu: jeu, contenu: contenu, progres: progres)))
                    : _ferme(context, jeu),
              ),
            ),
            const SizedBox(height: 14),
          ],
          const Text(
            'Les étoiles des jeux sont pour le plaisir : elles ne comptent pas dans le diplôme.',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700),
          ),
        ],
      ),
    );
  }
}

/// L'entrée de « Mon atelier de jeux » : toujours ouverte, l'enfant y fabrique ses propres jeux.
class _CarteAtelier extends StatelessWidget {
  const _CarteAtelier({required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    const couleur = Couleurs.violet;
    final sombre = HSLColor.fromColor(couleur).withLightness(.3).toColor();
    return Semantics(
      button: true,
      label: 'Mon atelier de jeux',
      child: Material(
        key: const Key('atelier'),
        color: couleur,
        elevation: 6,
        shadowColor: sombre,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        child: InkWell(
          customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 14, 12),
            child: Row(children: [
              Stack(alignment: Alignment.center, children: [
                Container(width: 96, height: 96, decoration: const BoxDecoration(color: Colors.white24, shape: BoxShape.circle)),
                const Flotte(amplitude: 4, child: Renardeau('eleve-tablette', hauteur: 92)),
              ]),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('Mon atelier de jeux', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, height: 1.05, color: Colors.white)),
                  SizedBox(height: 2),
                  Text('Fabrique un jeu pour quelqu\'un !', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5, color: Colors.white)),
                ]),
              ),
              const Icon(Icons.construction_rounded, color: Colors.white, size: 44),
            ]),
          ),
        ),
      ),
    );
  }
}

class _CarteJeu extends StatelessWidget {
  const _CarteJeu({super.key, required this.jeu, required this.ouvert, required this.etoiles, required this.record, required this.reste, required this.onTap});
  final Jeu jeu;
  final bool ouvert;
  final int etoiles, record, reste;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final couleur = ouvert ? jeu.couleur : const Color(0xFF8E97A6);
    final sombre = HSLColor.fromColor(couleur).withLightness(.3).toColor();
    return Semantics(
      button: true,
      label: '${jeu.titre}${ouvert ? '' : ', fermé'}',
      child: Material(
        color: couleur,
        elevation: 6,
        shadowColor: sombre,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
        child: InkWell(
          customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(28)),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 14, 12),
            child: Row(children: [
              Stack(alignment: Alignment.center, children: [
                Container(width: 112, height: 112, decoration: const BoxDecoration(color: Colors.white24, shape: BoxShape.circle)),
                Opacity(opacity: ouvert ? 1 : .45, child: ouvert ? Flotte(amplitude: 4, child: Renardeau(jeu.pose, hauteur: 108)) : Renardeau(jeu.pose, hauteur: 108)),
                if (!ouvert) const Icon(Icons.lock_rounded, color: Colors.white, size: 54),
              ]),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(jeu.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, height: 1.05, color: Colors.white)),
                  const SizedBox(height: 2),
                  Text(ouvert ? jeu.accroche : 'Encore $reste activité${reste > 1 ? 's' : ''} à terminer', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5, color: Colors.white)),
                  const SizedBox(height: 8),
                  if (ouvert)
                    Row(children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
                        child: Etoiles(etoiles, taille: 24),
                      ),
                      if (record > 0) ...[
                        const SizedBox(width: 8),
                        Text('Record : $record', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: Colors.white)),
                      ],
                    ])
                  else
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: LinearProgressIndicator(value: ((jeu.seuil - reste) / jeu.seuil).clamp(0, 1), minHeight: 12, backgroundColor: Colors.white30, color: Colors.white),
                    ),
                ]),
              ),
              Icon(ouvert ? Icons.play_circle_fill_rounded : Icons.chevron_right_rounded, color: Colors.white, size: 52),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Le jeu lui-même : une scène three.js servie depuis l'application.
class EcranJeu extends StatefulWidget {
  const EcranJeu({super.key, required this.jeu, required this.contenu, required this.progres});
  final Jeu jeu;
  final Contenu contenu;
  final Progres progres;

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
    if (EcranJeu.actif) _lancer();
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
          // la consigne du jeu : la phrase courte enregistrée ; le reste : la voix du téléphone
          if (!_consigneDite) {
            _consigneDite = true;
            Voix.instance.direClip('jeu-${widget.jeu.id}', secours: '${m['texte']}');
          } else {
            Voix.instance.dire('${m['texte']}');
          }
        }
      case 'clip':
        // jeux d'anglais : le mot à écouter fait partie du jeu, il est joué même sans lecture automatique
        final nom = '${m['nom'] ?? ''}';
        if (RegExp(r'^en-[a-z0-9-]+$').hasMatch(nom)) Voix.instance.direClip(nom, secours: '${m['texte'] ?? ''}');
      case 'erreur':
        if (mounted) setState(() => erreur = true);
      case 'fin':
        final etoiles = (m['etoiles'] as num? ?? 1).toInt().clamp(1, 3);
        final score = (m['score'] as num? ?? 0).toInt();
        final record = await widget.progres.noterJeu(widget.jeu.id, etoiles: etoiles, score: score);
        if (mounted) await _resultat(etoiles, '${m['phrase'] ?? ''}', record);
    }
  }

  Future<void> _resultat(int etoiles, String phrase, bool record) async {
    HapticFeedback.mediumImpact();
    if (widget.progres.lectureAuto) Voix.instance.direClip(record ? 'record' : 'bravo-$etoiles', secours: '${etoiles == 3 ? 'Bravo, champion !' : 'Bien joué !'} $phrase');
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
                    Renardeau3D(animation: etoiles == 3 ? Animations3D.bravo : Animations3D.courage, pose2d: etoiles == 3 ? 'eleve-trophee' : 'applaudit', hauteur: 170),
                    Text(etoiles == 3 ? 'Bravo, champion !' : 'Bien joué !', style: Theme.of(context).textTheme.headlineMedium),
                    Row(mainAxisSize: MainAxisSize.min, children: [
                      for (var i = 0; i < 3; i++) Entree(ordre: 3 + i * 3, echelle: 0, dy: 0, child: Icon(i < etoiles ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: 56)),
                    ]),
                    Text(phrase, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5)),
                    if (record) const Padding(padding: EdgeInsets.only(top: 6), child: Pastille('Nouveau record !', couleur: Couleurs.orange, plein: true)),
                    const SizedBox(height: 12),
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
    Voix.instance.arreter();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFBFE6FF),
        body: Stack(children: [
          if (web != null) Positioned.fill(child: SafeArea(child: WebViewWidget(controller: web!))),
          if (web == null)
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
