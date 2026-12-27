import 'dart:async';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/boutique.dart';
import 'boutique.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_devoir.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/perfect.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/video_cours.dart';
import '../widgets/voix.dart';
import 'album.dart';

/// Les étapes d'un devoir, toujours les mêmes, comme dans les vidéos : écouter, lire, présenter.
enum EtapeDevoir {
  programme(''),
  ecoute('J\'écoute'),
  lis('Je lis'),
  reponds('Je réponds'),
  presente('Je présente'),
  fini('');

  const EtapeDevoir(this.nom);
  final String nom;
}

/// Le devoir d'une leçon. Le professeur est toujours là : le bouton « Demander de l'aide » suit toujours le même fil,
/// avec les voix déjà enregistrées : « Je suis là pour t'aider », « Écoute bien, je te réexplique », la voix du cours,
/// « C'est plus clair ? », « À toi maintenant ! ».
class EcranDevoir extends StatelessWidget {
  const EcranDevoir({super.key, required this.activite, required this.contenu, required this.progres});
  final Activite activite;
  final Contenu contenu;
  final Progres progres;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) =>
            progres.leconOuverte(activite) ? _Devoir(activite: activite, contenu: contenu, progres: progres) : ClasseFermee(contenu: contenu, progres: progres, activite: activite),
      );
}

class _Devoir extends StatefulWidget {
  const _Devoir({required this.activite, required this.contenu, required this.progres});
  final Activite activite;
  final Contenu contenu;
  final Progres progres;
  @override
  State<_Devoir> createState() => _DevoirState();
}

class _DevoirState extends State<_Devoir> {
  late final a = widget.activite;
  late final chap = widget.contenu.chapitre(a.chap);
  late final couleur = couleurHex(chap.couleur), clair = couleurHex(chap.clair);
  late final prof = Equipe.presentateur(chap.matiere);
  late final carte = CarteDevoir.toutes[a.num];
  FamilleCartes get famille => FamilleCartes(a, Album(widget.contenu, widget.progres));

  /// Les phrases du devoir se disent avec la voix du cours : Antoine jusqu'à la leçon 296, Simon ensuite.
  late final _suffixe = a.num <= 296 ? '-a' : '';
  String phrase(String nom) => 'aide-$nom$_suffixe';
  late final clipCours = 'cours-${a.num.toString().padLeft(2, '0')}';

  /// Le fil du bouton d'aide.
  late final filAide = [phrase('la'), phrase('ecoute'), clipCours, phrase('clair'), phrase('toi')];
  late final etapes = [for (final e in EtapeDevoir.values) if (e != EtapeDevoir.reponds || a.quiz) e];

  static String _net(String s) => s.replaceAll(RegExp(r'<[^>]+>'), '').trim();

  /// Le texte à lire, phrase par phrase, et les mots-clés (en gras dans le cours).
  late final phrases = [for (final p in _net(a.explication).split(RegExp(r'(?<=[.!?…])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇŒ«])'))) if (p.trim().isNotEmpty) p.trim()];
  late final motsCles = {for (final m in RegExp(r'<b>(.*?)</b>').allMatches(a.explication)) if (_net(m.group(1)!) case final t when t.length < 32) t}.take(6).toList();

  /// La question du devoir : elle change d'une leçon à l'autre.
  late final question = a.num % a.items.length;
  int i = 0, lue = 0;
  bool aide = false, dejaFait = false, videoIllisible = false;
  bool? choix;
  EtapeDevoir get etape => etapes[i];

  @override
  void initState() {
    super.initState();
    dejaFait = widget.progres.devoirFait(a.num);
    _parler([phrase('salut'), phrase('heure')]);
  }

  @override
  void dispose() {
    Voix.instance.arreter();
    super.dispose();
  }

  void _parler(List<String> clips) {
    if (widget.progres.lectureAuto) WidgetsBinding.instance.addPostFrameCallback((_) => unawaited(Voix.instance.direSuite(clips)));
  }

  void _avancer() {
    unawaited(Voix.instance.arreter());
    setState(() => i++);
    if (etape == EtapeDevoir.ecoute) _parler([clipCours]);
    if (etape == EtapeDevoir.lis) _parler([phrase('toi')]);
  }

  void _demanderAide() {
    setState(() => aide = true);
    unawaited(Voix.instance.direSuite(filAide));
  }

  void _finirAide() {
    unawaited(Voix.instance.arreter());
    setState(() => aide = false);
  }

  Future<void> _terminer() async {
    final neuf = await widget.progres.terminerDevoir(a.num);
    if (!mounted) return;
    setState(() {
      dejaFait = !neuf;
      i++;
    });
    unawaited(Voix.instance.direSuite([phrase('fini'), if (neuf && carte != null) phrase(carte!.famille.nature ? 'nature' : 'materiel'), if (neuf) phrase('credits')]));
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: couleur, foregroundColor: Colors.white, title: Text('Devoir ${a.num}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: Colors.white))),
        body: Colonne(child: SafeArea(
          top: false,
          child: Stack(children: [
            Column(children: [
              if (etape != EtapeDevoir.fini) _Chemin(etapes: [for (final e in etapes) if (e.nom.isNotEmpty) e], ici: etape, couleur: couleur),
              Expanded(
                child: ListView(key: ValueKey('page-$i-$aide'), padding: const EdgeInsets.fromLTRB(18, 8, 18, 18), children: [
                  // le professeur reste à l'écran pendant tout le devoir : il dit lui-même chaque phrase
                  Renardeau3D(key: const Key('prof-devoir'), perso: prof, suitVoix: true, hauteur: etape == EtapeDevoir.fini ? 150 : 190, animation: etape == EtapeDevoir.fini ? Animations3D.leverLesBras : Animations3D.coucou, pose2d: etape == EtapeDevoir.fini ? 'eleve-trophee' : a.pose, montre: Animations3D.montrerEnBas),
                  const SizedBox(height: 8),
                  ...(aide ? _aide(context) : _page(context)),
                ]),
              ),
              if (etape != EtapeDevoir.fini) _boutonAide(),
            ]),
            if (etape == EtapeDevoir.fini) const Positioned.fill(child: IgnorePointer(child: Confettis())),
          ]),
        )),
      );

  Widget _boutonAide() => Container(
        padding: const EdgeInsets.fromLTRB(18, 8, 18, 10),
        decoration: const BoxDecoration(color: Colors.white, boxShadow: [BoxShadow(color: Color(0x22000000), blurRadius: 8, offset: Offset(0, -2))]),
        child: aide
            ? GrosBouton(key: const Key('aide-finie'), texte: 'C\'est clair, merci !', icone: Icons.thumb_up_alt_rounded, couleur: Couleurs.vert, hauteur: 60, onTap: _finirAide)
            : GrosBouton(key: const Key('demander-aide'), texte: 'Demander de l\'aide', icone: Icons.pan_tool_rounded, couleur: Couleurs.orange, hauteur: 60, onTap: _demanderAide),
      );

  Widget _titre(String t) => Text(t, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall!.copyWith(color: couleur));

  Widget _dessin() => a.image == null ? const SizedBox.shrink() : ClipRRect(borderRadius: BorderRadius.circular(22), child: Image.asset(a.image!, height: 190, width: double.infinity, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.shrink()));

  Widget _suivant(String texte, {IconData icone = Icons.arrow_forward_rounded, VoidCallback? onTap}) =>
      Padding(padding: const EdgeInsets.only(top: 16), child: GrosBouton(key: const Key('suivant'), texte: texte, icone: icone, couleur: couleur, hauteur: 62, onTap: onTap ?? _avancer));

  /// La vidéo « Mon devoir » : un élève montre comment lire et présenter la leçon.
  Widget _video() => videoIllisible
      ? Center(
          child: TextButton.icon(
            key: const Key('video-devoir-reessayer'),
            onPressed: () => setState(() => videoIllisible = false),
            icon: const Icon(Icons.wifi_off_rounded),
            label: const Text("La vidéo n'est pas arrivée. Réessayer"),
          ),
        )
      : Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 250),
            child: VideoCours(key: const Key('video-devoir'), video: a.videoDevoir!, titre: a.titre, image: a.image, appel: 'Un élève te montre', genre: 'Vidéo du devoir', couleur: couleur, format: 9 / 16, secours: () => setState(() => videoIllisible = true)),
          ),
        );

  Widget _mots() => Wrap(alignment: WrapAlignment.center, spacing: 10, runSpacing: 10, children: [
        for (final m in motsCles)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: couleur, width: 2)),
            child: Text(m, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18)),
          ),
      ]);

  /// Le professeur aide : le fil est écrit, et la phrase qu'il dit est allumée.
  List<Widget> _aide(BuildContext context) => [
        _titre('Le professeur t\'aide'),
        const SizedBox(height: 10),
        ListenableBuilder(
          listenable: Voix.instance,
          builder: (context, _) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (final (k, texte) in ['Je suis là pour t\'aider.', 'Écoute bien, je te réexplique.', a.parole, 'Voilà ! C\'est plus clair ?', 'À toi maintenant ! Tu peux le faire !'].indexed)
              () {
                final dit = Voix.instance.enCours != null && Voix.instance.enCours == (Voix.instance.phrase(filAide[k]) ?? texte);
                return AnimatedContainer(
                  duration: const Duration(milliseconds: 250),
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(color: dit ? Couleurs.papier : Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: dit ? Couleurs.orange : clair, width: dit ? 3 : 2)),
                  child: Text(texte, style: TextStyle(fontWeight: FontWeight.w700, fontSize: k == 2 ? 17 : 15.5, height: 1.35)),
                );
              }(),
          ]),
        ),
        if (motsCles.isNotEmpty) ...[const SizedBox(height: 4), const Text('Les mots à retenir', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800)), const SizedBox(height: 8), _mots()],
        const SizedBox(height: 10),
        Center(child: TextButton.icon(key: const Key('aide-encore'), onPressed: () => unawaited(Voix.instance.direSuite(filAide)), icon: const Icon(Icons.replay_rounded), label: const Text('Réexplique-moi encore'))),
      ];

  List<Widget> _page(BuildContext context) => switch (etape) {
        EtapeDevoir.programme => [
            _titre(a.titre),
            const SizedBox(height: 10),
            Bulle('Salut ! C\'est l\'heure des devoirs !', lu: 'Salut ! Bienvenue dans l\'école de Riko !', clip: phrase('salut'), couleur: couleur, taille: 18),
            const SizedBox(height: 12),
            Carte(
              bord: clair,
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Mon objectif', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: couleur, fontSize: 17)),
                Text(a.apprendre, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.3)),
              ]),
            ),
            const SizedBox(height: 12),
            if (carte != null)
              Carte(
                bord: Couleurs.or,
                padding: const EdgeInsets.all(12),
                child: Row(children: [
                  SizedBox(width: 104, child: RectoDevoir(famille, gagnee: dejaFait)),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(dejaFait ? 'Ta carte est dans ton album.' : 'À gagner', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: couleur, fontSize: 18, height: 1.15)),
                      Text(dejaFait ? 'Tu peux refaire le devoir pour t\'entraîner.' : carte!.famille.gain, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                      if (!dejaFait) ...[const SizedBox(height: 8), const Credits('+ ${Devoirs.credits} crédits', taille: 17)],
                    ]),
                  ),
                ]),
              ),
            if (a.videoDevoir != null) ...[const SizedBox(height: 14), _video()],
            _suivant('Je commence', icone: Icons.play_arrow_rounded),
          ],
        EtapeDevoir.ecoute => [
            _titre('J\'écoute le professeur'),
            const SizedBox(height: 10),
            _dessin(),
            const SizedBox(height: 12),
            Bulle(a.parole, clip: clipCours, couleur: couleur, taille: 17.5),
            _suivant('J\'ai bien écouté'),
          ],
        EtapeDevoir.lis => [
            _titre('Je lis à voix haute'),
            const SizedBox(height: 10),
            Text('Phrase ${lue + 1} sur ${phrases.length}', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Entree(key: ValueKey('phrase-$lue'), child: Carte(bord: couleur, padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 24), child: Text(phrases[lue], textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 23, height: 1.45)))),
            if (lue > 0) Center(child: TextButton.icon(onPressed: () => setState(() => lue--), icon: const Icon(Icons.arrow_back_rounded), label: const Text('Relire la phrase d\'avant'))),
            _suivant(lue < phrases.length - 1 ? 'Je l\'ai lue' : 'J\'ai tout lu !', onTap: () => lue < phrases.length - 1 ? setState(() => lue++) : _avancer()),
          ],
        EtapeDevoir.reponds => [
            _titre('Vrai ou faux ?'),
            const SizedBox(height: 10),
            Carte(bord: couleur, padding: const EdgeInsets.all(20), child: Text(a.items[question], textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 21, height: 1.35))),
            const SizedBox(height: 14),
            if (choix != a.reponses[question])
              Row(children: [
                for (final (v, t, ic, c) in const [(true, 'Vrai', Icons.check_rounded, Couleurs.vert), (false, 'Faux', Icons.close_rounded, Couleurs.rouge)])
                  Expanded(child: Padding(padding: const EdgeInsets.symmetric(horizontal: 5), child: GrosBouton(key: Key('reponse-$v'), texte: t, icone: ic, couleur: c, hauteur: 66, onTap: () => _repondre(v)))),
              ]),
            if (choix != null) ...[
              const SizedBox(height: 12),
              Text(choix == a.reponses[question] ? 'Oui, c\'est la bonne réponse !' : 'Presque ! Essaie encore, ou demande de l\'aide.', textAlign: TextAlign.center, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: choix == a.reponses[question] ? Couleurs.vert : Couleurs.orange)),
            ],
            if (choix == a.reponses[question]) _suivant('Je continue'),
          ],
        EtapeDevoir.presente => [
            _titre('Je présente mon devoir'),
            const SizedBox(height: 8),
            const Text('Mets-toi debout, devant ta famille ou ton miroir.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5)),
            const SizedBox(height: 12),
            for (final (k, t) in ['Je dis bonjour et mon prénom.', 'J\'annonce : « Je vous présente ${a.titre} ».', 'J\'explique, avec mes mots.', 'Je dis merci et je demande s\'il y a des questions.'].indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(children: [
                  CircleAvatar(radius: 16, backgroundColor: couleur, child: Text('${k + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white))),
                  const SizedBox(width: 10),
                  Expanded(child: Text(t, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16.5))),
                ]),
              ),
            if (motsCles.isNotEmpty) ...[const SizedBox(height: 6), const Text('Mes mots pour m\'aider', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800)), const SizedBox(height: 8), _mots()],
            _suivant('J\'ai présenté mon devoir !', icone: Icons.star_rounded, onTap: _terminer),
          ],
        EtapeDevoir.fini => [
            Text('Devoir terminé, bravo !', textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium!.copyWith(color: couleur)),
            const SizedBox(height: 4),
            Text(dejaFait ? 'Tu l\'avais déjà fait : tu deviens de plus en plus fort !' : 'Tu as gagné :', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
            const SizedBox(height: 10),
            if (carte != null) Center(child: SizedBox(width: 235, child: dejaFait ? RectoDevoir(famille) : CarteARetourner(recto: RectoDevoir(famille), verso: VersoDevoir(carte!, element: ElementCarte.deMatiere(widget.contenu.salleDuChapitre(a.chap).matiere.id)), mystere: const VersoCarte(), eclat: couleurDevoir(carte!.famille)))),
            const SizedBox(height: 12),
            if (!dejaFait) ...[
              const Center(child: Credits('+ ${Devoirs.credits} crédits pour l\'aventure', taille: 19)),
              if (carte?.famille == FamilleDevoir.jeu) const Padding(padding: EdgeInsets.only(top: 8), child: Text('Ton nouvel objet t\'attend dans le jeu des éléments !', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800))),
            ],
            const SizedBox(height: 16),
            GrosBouton(key: const Key('voir-cartes-devoirs'), texte: 'Voir mes cartes', icone: Icons.style_rounded, couleur: Couleurs.vert, hauteur: 60, onTap: () => Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranAlbum(contenu: widget.contenu, progres: widget.progres, vue: Vue.devoirs)))),
            const SizedBox(height: 10),
            GrosBouton(key: const Key('fini'), texte: 'Continuer', icone: Icons.arrow_forward_rounded, couleur: couleur, hauteur: 60, onTap: _continuer),
          ],
      };

  /// La famille est peut-être réunie : la fusion, puis retour à la leçon.
  Future<void> _continuer() async {
    await Perfect.feter(context, widget.contenu, widget.progres, lecon: a.num);
    if (mounted) Navigator.of(context).pop();
  }

  void _repondre(bool v) {
    setState(() => choix = v);
    unawaited(Voix.instance.direSuite([v == a.reponses[question] ? 'reaction-juste' : phrase('presque')]));
  }
}

/// Le chemin du devoir : les étapes faites, celle d'ici, et les suivantes.
class _Chemin extends StatelessWidget {
  const _Chemin({required this.etapes, required this.ici, required this.couleur});
  final List<EtapeDevoir> etapes;
  final EtapeDevoir ici;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
        child: Row(children: [
          for (final (k, e) in etapes.indexed)
            Expanded(
              child: Semantics(
                selected: e == ici,
                child: Column(children: [
                  CircleAvatar(
                    radius: 15,
                    backgroundColor: e.index <= ici.index ? couleur : const Color(0xFFD9D4C8),
                    child: e.index < ici.index ? const Icon(Icons.check_rounded, size: 19, color: Colors.white) : Text('${k + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white)),
                  ),
                  FittedBox(child: Text(e.nom, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 13.5, color: e == ici ? couleur : Couleurs.encre))),
                ]),
              ),
            ),
        ]),
      );
}

/// Sur la page d'une leçon : le devoir à faire, la carte et les crédits à gagner.
class CarteLeDevoir extends StatelessWidget {
  const CarteLeDevoir({super.key, required this.activite, required this.contenu, required this.progres, required this.couleur});
  final Activite activite;
  final Contenu contenu;
  final Progres progres;
  final Color couleur;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final carte = CarteDevoir.toutes[activite.num], fait = progres.devoirFait(activite.num);
          return Carte(
            bord: Couleurs.or,
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [
                if (carte != null) ...[SizedBox(width: 92, child: RectoDevoir(FamilleCartes(activite, Album(contenu, progres)), gagnee: fait)), const SizedBox(width: 14)],
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('Le devoir', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: couleur)),
                    Text(fait ? 'Devoir fait, bravo ! Ta carte est dans ton album.' : 'Écoute, lis et présente ta leçon. Le professeur t\'aide quand tu veux.', style: const TextStyle(fontWeight: FontWeight.w700, height: 1.3)),
                    if (!fait) ...[const SizedBox(height: 8), const Credits('+ ${Devoirs.credits} crédits', taille: 16)],
                  ]),
                ),
              ]),
              const SizedBox(height: 12),
              GrosBouton(
                key: const Key('faire-devoir'),
                texte: fait ? 'Refaire le devoir' : 'Faire mon devoir',
                icone: Icons.edit_note_rounded,
                couleur: couleur,
                hauteur: 62,
                onTap: () async {
                  await Voix.instance.arreter();
                  if (context.mounted) await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranDevoir(activite: activite, contenu: contenu, progres: progres)));
                },
              ),
            ]),
          );
        },
      );
}
