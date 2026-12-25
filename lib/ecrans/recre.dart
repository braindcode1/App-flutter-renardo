import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/videos_site.dart';
import '../jeux/partie_en_ligne.dart';
import '../jeux/recre.dart';
import '../widgets/ecouter.dart' show BoutonEcouter, EcouterClips;
import '../widgets/podium.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/scene_web.dart';
import '../widgets/video_cours.dart';
import 'avatar.dart';
import 'cooperation.dart';

/// L'espace récré : football, basket, ping-pong, tennis et billes, contre un copain de la classe, à deux sur ce téléphone, ou avec un
/// ami sur le sien grâce à un code.
class EcranRecre extends StatefulWidget {
  const EcranRecre({super.key, required this.progres});
  final Progres progres;

  static Future<void> ouvrir(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranRecre(progres: progres)));

  @override
  State<EcranRecre> createState() => _EcranRecreState();
}

class _EcranRecreState extends State<EcranRecre> {
  ModeRecre mode = ModeRecre.solo;
  String? _copain;

  /// Les copains d'abord, puis le reste de la classe ; jamais l'avatar lui-même.
  List<Eleve> _classe(Eleve moi) {
    final amis = Avatar.amis(widget.progres);
    return [for (final e in eleves) if (amis.contains(e.id) && e.id != moi.id) e, for (final e in eleves) if (!amis.contains(e.id) && e.id != moi.id) e];
  }

  void _jouer(String jeu, Eleve moi, Eleve copain) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => PartieRecre(jeu: jeu, mode: mode, a: moi, b: copain, voix: Avatar.voix(widget.progres, moi), onQuitter: () => Navigator.of(context).pop())));

  Future<void> _inviter(Eleve moi) async {
    if (!await porteParentale(context, raison: 'Jouer avec un ami relie deux téléphones du même Wi-Fi.') || !mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCode(moi: moi, auto: widget.progres.lectureAuto)));
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([Equipe.guide, Equipe.tenues, widget.progres]),
        builder: (context, _) {
          final moi = Avatar.de(), classe = _classe(moi), copain = classe.firstWhere((e) => e.id == _copain, orElse: () => classe.first), amis = Avatar.amis(widget.progres);
          final t = Theme.of(context).textTheme;
          return Scaffold(
            backgroundColor: Couleurs.creme,
            body: ListView(key: const Key('recre'), padding: EdgeInsets.zero, children: [
              _Cour(
                a: moi,
                b: copain,
                roleB: amis.contains(copain.id) ? 'Ton copain' : 'De ta classe',
                onAvatar: () => EcranAvatar.ouvrir(context, widget.progres),
              ),
              Transform.translate(
                offset: const Offset(0, -28),
                child: Container(
                  decoration: const BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.vertical(top: Radius.circular(32))),
                  padding: const EdgeInsets.fromLTRB(16, 18, 16, 4),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                      Row(children: [Expanded(child: Text('Avec qui joues-tu ?', style: t.titleLarge)), const EcouterClips(['visite-recre', 'ami-qui'], couleur: Couleurs.bleu)]),
                      const SizedBox(height: 10),
                      SizedBox(
                        height: 78,
                        child: ListView.separated(
                          key: const Key('recre-classe'),
                          scrollDirection: Axis.horizontal,
                          itemCount: classe.length,
                          separatorBuilder: (_, _) => const SizedBox(width: 8),
                          itemBuilder: (context, i) => VisageEleve(key: Key('copain-${classe[i].id}'), e: classe[i], choisi: classe[i].id == copain.id, ami: amis.contains(classe[i].id), onTap: () => setState(() => _copain = classe[i].id)),
                        ),
                      ),
                      const SizedBox(height: 14),
                      SegmentedButton<ModeRecre>(
                        key: const Key('recre-mode'),
                        segments: const [
                          ButtonSegment(value: ModeRecre.solo, icon: Icon(Icons.person_rounded), label: Text('Je joue seul')),
                          ButtonSegment(value: ModeRecre.deux, icon: Icon(Icons.people_alt_rounded), label: Text('À deux ici')),
                        ],
                        selected: {mode},
                        showSelectedIcon: false,
                        style: SegmentedButton.styleFrom(minimumSize: const Size(0, 52), backgroundColor: Colors.white, selectedBackgroundColor: Couleurs.encre, selectedForegroundColor: Colors.white, textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 17)),
                        onSelectionChanged: (s) => setState(() => mode = s.first),
                      ),
                      const SizedBox(height: 14),
                      Text('Choisis ton jeu !', style: t.titleLarge),
                      const SizedBox(height: 10),
                      GrilleRecre(moi: moi, onJeu: (j) => _jouer(j, moi, copain)),
                      const SizedBox(height: 16),
                      CarteCooperation(progres: widget.progres),
                      const SizedBox(height: 16),
                      _Bandeau(
                        key: const Key('recre-code'),
                        titre: 'Joue avec un ami',
                        texte: 'Chacun sur son téléphone, avec un code, sur le même Wi-Fi.',
                        icone: Icons.wifi_rounded,
                        onTap: () => _inviter(moi),
                      ),
                  ]),
                ),
              ),
            ]),
          );
        },
      );
}

/// La couleur de chaque jeu.
const _teintes = {'foot': Color(0xFF2E8B57), 'basket': Color(0xFFC9560C), 'pingpong': Couleurs.bleu, 'tennis': Color(0xFFB5482A), 'billes': Couleurs.violet};

Image _icone(String jeu, double taille) => Image.asset('assets/jeux/images/icone-$jeu.webp', width: taille, height: taille, cacheWidth: 256, excludeFromSemantics: true);

/// Les cinq jeux : leur terrain, l'avatar de l'enfant dessus, et leur icône.
class GrilleRecre extends StatelessWidget {
  const GrilleRecre({super.key, required this.moi, required this.onJeu});
  final Eleve moi;
  final void Function(String jeu) onJeu;

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final colonnes = c.maxWidth > 640 ? 3 : 2, l = (c.maxWidth - 12 * (colonnes - 1)) / colonnes;
        return Wrap(spacing: 12, runSpacing: 12, children: [
          for (final (i, j) in jeuxRecre.indexed)
            SizedBox(
              // le dernier, seul sur sa ligne, prend toute la place
              width: i == jeuxRecre.length - 1 && jeuxRecre.length % colonnes == 1 ? c.maxWidth : l,
              child: Stack(children: [
                _Affiche(jeu: j, moi: moi, onTap: () => onJeu(j.id)),
                Positioned(right: 8, top: 8, child: BoutonRond(key: Key('tuto-recre-${j.id}'), icone: Icons.question_mark_rounded, nom: 'Comment jouer : ${j.nom}', onTap: () => TutoRecre.ouvrir(context, j.id, onJouer: () => onJeu(j.id)))),
              ]),
            ),
        ]);
      });
}

class _Affiche extends StatelessWidget {
  const _Affiche({required this.jeu, required this.moi, required this.onTap});
  final ({String id, String nom, String regle}) jeu;
  final Eleve moi;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final couleur = _teintes[jeu.id]!;
    return Semantics(
      button: true,
      label: '${jeu.nom}. ${jeu.regle}',
      excludeSemantics: true,
      child: Material(
        color: couleur,
        elevation: 4,
        shadowColor: Colors.black38,
        borderRadius: BorderRadius.circular(26),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key('recre-${jeu.id}'),
          onTap: onTap,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            SizedBox(
              height: 142,
              child: Stack(children: [
                Positioned.fill(child: Image.asset('assets/jeux/images/terrain-${jeu.id}.webp', fit: BoxFit.cover, alignment: const Alignment(0, -.35))),
                Positioned(left: 14, bottom: 2, child: Image.asset(moi.image, height: 128, cacheHeight: 400, excludeFromSemantics: true)),
                Positioned(right: 12, bottom: 12, child: _icone(jeu.id, 66)),
              ]),
            ),
            // deux lignes au plus, réservées partout : les cartes d'une même rangée ont la même hauteur
            Container(
              height: 78,
              padding: const EdgeInsets.fromLTRB(12, 6, 8, 6),
              child: Row(children: [
                Expanded(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    FittedBox(fit: BoxFit.scaleDown, child: Text(jeu.nom, style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Colors.white, height: 1.1))),
                    Flexible(child: Text(jeu.regle, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 14, height: 1.15))),
                  ]),
                ),
                const SizedBox(width: 6),
                Container(width: 38, height: 38, decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle), child: Icon(Icons.play_arrow_rounded, color: couleur, size: 28)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Comment jouer : la vidéo du jeu, sa règle dite par la voix, puis « Je joue ! ».
class TutoRecre extends StatefulWidget {
  const TutoRecre({super.key, required this.jeu, required this.onJouer});
  final String jeu;
  final VoidCallback onJouer;

  static Future<void> ouvrir(BuildContext context, String jeu, {required VoidCallback onJouer}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => TutoRecre(jeu: jeu, onJouer: onJouer)));

  @override
  State<TutoRecre> createState() => _TutoRecreState();
}

class _TutoRecreState extends State<TutoRecre> {
  VideoSite? _video;

  @override
  void initState() {
    super.initState();
    unawaited(_chercher());
  }

  Future<void> _chercher() async {
    try {
      final v = VideoSite.tutos(await rootBundle.loadString('assets/data/tutos-jeux.json'))['recre-${widget.jeu}'];
      if (mounted) setState(() => _video = v);
    } catch (_) {
      // pas de vidéo : l'image du terrain et la règle suffisent
    }
  }

  @override
  Widget build(BuildContext context) {
    final jeu = jeuxRecre.firstWhere((j) => j.id == widget.jeu), couleur = _teintes[jeu.id]!, regle = reglesRecre[jeu.id]!, image = 'assets/jeux/images/terrain-${jeu.id}.webp', v = _video;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(title: Text(jeu.nom)),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 720),
            child: ListView(key: const Key('tuto-recre'), padding: const EdgeInsets.all(16), children: [
              if (v != null)
                VideoCours(key: const Key('tuto-recre-video'), video: v, titre: jeu.nom, image: image, appel: 'Comment jouer ?', genre: 'Tutoriel du jeu', couleur: couleur, secours: () => setState(() => _video = null))
              else
                ClipRRect(borderRadius: BorderRadius.circular(24), child: AspectRatio(aspectRatio: 16 / 9, child: Image.asset(image, fit: BoxFit.cover, excludeFromSemantics: true))),
              const SizedBox(height: 16),
              Row(children: [
                _icone(jeu.id, 72),
                const SizedBox(width: 12),
                Expanded(child: Text(jeu.regle, style: Theme.of(context).textTheme.titleLarge)),
                BoutonEcouter(regle, clip: 'jeu-recre-${jeu.id}', couleur: couleur),
              ]),
              const SizedBox(height: 14),
              for (final (i, phrase) in RegExp(r'[^.!]+[.!]').allMatches(regle).skip(1).indexed)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    CircleAvatar(radius: 18, backgroundColor: couleur, child: Text('${i + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, color: Colors.white))),
                    const SizedBox(width: 12),
                    Expanded(child: Padding(padding: const EdgeInsets.only(top: 5), child: Text(phrase[0]!.trim().replaceAll(' :', '\u00a0:'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18, height: 1.3)))),
                  ]),
                ),
              const SizedBox(height: 8),
              FilledButton.icon(
                key: const Key('tuto-recre-jouer'),
                style: FilledButton.styleFrom(backgroundColor: couleur, minimumSize: const Size.fromHeight(60)),
                onPressed: () {
                  Navigator.of(context).pop();
                  widget.onJouer();
                },
                icon: const Icon(Icons.play_arrow_rounded, size: 30),
                label: const Text('Je joue !'),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Le haut de l'écran : la cour de l'école et les deux joueurs, face à face.
class _Cour extends StatelessWidget {
  const _Cour({required this.a, required this.b, required this.roleB, this.onAvatar});
  final Eleve a, b;
  final String roleB;
  final VoidCallback? onAvatar;

  @override
  Widget build(BuildContext context) {
    final haut = MediaQuery.paddingOf(context).top;
    return SizedBox(
      height: 336 + haut,
      child: Stack(children: [
        const Positioned.fill(child: Image(image: AssetImage('assets/jeux/images/recre-cour.webp'), fit: BoxFit.cover, alignment: Alignment(0, -.5))),
        Positioned(
          left: 0,
          right: 0,
          bottom: 38,
          child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Expanded(child: _Joueur(e: a, role: 'Toi')),
            Expanded(child: _Joueur(e: b, role: roleB)),
          ]),
        ),
        Positioned(
          left: 0,
          right: 0,
          bottom: 122,
          child: Center(
            child: Container(
              width: 46,
              height: 46,
              alignment: Alignment.center,
              decoration: BoxDecoration(color: Couleurs.orange, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 4), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))]),
              child: const Text('et', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, height: 1, color: Colors.white)),
            ),
          ),
        ),
        Positioned(
          left: 10,
          right: 10,
          top: haut + 8,
          child: Row(children: [
            BoutonRond(icone: Icons.arrow_back_rounded, nom: 'Retour', onTap: () => Navigator.of(context).maybePop()),
            Expanded(
              child: Center(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 6),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(30), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))]),
                  child: FittedBox(child: Text("C'est la récré !", style: Theme.of(context).textTheme.titleLarge)),
                ),
              ),
            ),
            if (onAvatar != null) BoutonRond(key: const Key('recre-avatar'), icone: Icons.checkroom_rounded, nom: 'Mon avatar', onTap: onAvatar!) else const SizedBox(width: 52),
          ]),
        ),
      ]),
    );
  }
}

/// Un joueur debout, son ombre et son étiquette.
class _Joueur extends StatelessWidget {
  const _Joueur({required this.e, required this.role});
  final Eleve e;
  final String role;

  @override
  Widget build(BuildContext context) => Column(mainAxisSize: MainAxisSize.min, children: [
        SizedBox(
          height: 206,
          child: Stack(alignment: Alignment.bottomCenter, children: [
            Positioned(bottom: 5, child: Container(width: 84, height: 15, decoration: const BoxDecoration(borderRadius: BorderRadius.all(Radius.elliptical(42, 8)), color: Colors.black26))),
            Image.asset(e.image, fit: BoxFit.contain, cacheHeight: 620),
          ]),
        ),
        Container(
          constraints: const BoxConstraints(minWidth: 112),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 3),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: pulls[Equipe.tenue(e).pull].couleur, width: 3)),
          child: Column(children: [
            Text(e.nom, style: Theme.of(context).textTheme.titleMedium!.copyWith(height: 1.15)),
            Text(role, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, height: 1.15)),
          ]),
        ),
      ]);
}

/// Un élève à choisir, en petit ; un cœur pour un copain.
class VisageEleve extends StatelessWidget {
  const VisageEleve({super.key, required this.e, required this.choisi, required this.onTap, this.ami = false});
  final Eleve e;
  final bool choisi, ami;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: choisi,
        label: ami ? '${e.nom}, dans tes copains' : e.nom,
        excludeSemantics: true,
        child: GestureDetector(
          onTap: onTap,
          child: SizedBox(
            width: 64,
            child: Column(children: [
              Stack(clipBehavior: Clip.none, children: [
                Container(
                  width: 54,
                  height: 54,
                  clipBehavior: Clip.antiAlias,
                  decoration: BoxDecoration(shape: BoxShape.circle, color: Color.lerp(e.couleur, Colors.white, .6), border: Border.all(color: choisi ? Couleurs.orange : Colors.white, width: choisi ? 3.5 : 2)),
                  child: OverflowBox(maxHeight: 110, maxWidth: 110, alignment: Alignment.topCenter, child: Image.asset(e.image, height: 104, cacheHeight: 260, fit: BoxFit.contain, alignment: Alignment.topCenter)),
                ),
                if (ami) const Positioned(right: -4, top: -2, child: Icon(Icons.favorite_rounded, color: Couleurs.rouge, size: 20)),
              ]),
              const SizedBox(height: 3),
              FittedBox(child: Text(e.nom, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 14, height: 1.1))),
            ]),
          ),
        ),
      );
}

class _Bandeau extends StatelessWidget {
  const _Bandeau({super.key, required this.titre, required this.texte, required this.icone, required this.onTap});
  final String titre, texte;
  final IconData icone;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Material(
        color: Couleurs.bleu,
        borderRadius: BorderRadius.circular(24),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(children: [
              Icon(icone, color: Colors.white, size: 34),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(titre, style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Colors.white)),
                  Text(texte, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                ]),
              ),
              const Icon(Icons.chevron_right_rounded, color: Colors.white, size: 32),
            ]),
          ),
        ),
      );
}

/// Une partie, en plein écran. [partie] : celle de deux téléphones ; les coups passent par elle.
class PartieRecre extends StatefulWidget {
  const PartieRecre({super.key, required this.jeu, required this.mode, required this.a, required this.b, required this.onQuitter, this.partie, this.tenueB, this.voix});
  final String jeu;
  final ModeRecre mode;

  /// Le joueur 0 et le joueur 1 (à deux téléphones : celui qui a créé la partie, puis l'invité).
  final Eleve a, b;
  final VoidCallback onQuitter;
  final PartieEnLigne? partie;

  /// La tenue du copain, quand elle vient de l'autre téléphone.
  final String? tenueB;

  /// La voix choisie pour l'avatar ; sinon, celle qui va avec l'élève.
  final String? voix;

  @override
  State<PartieRecre> createState() => _PartieRecreState();
}

class _PartieRecreState extends State<PartieRecre> {
  final scene = ControleurRecre();
  final _abonnements = <StreamSubscription<Object?>>[];
  Mot? _bulle;
  int _qui = 0;
  Timer? _reponse, _efface;

  int get _moi => widget.partie?.cote ?? 0;

  @override
  void initState() {
    super.initState();
    if (widget.partie case final p?) {
      _abonnements
        ..add(p.coups.listen(scene.recevoir))
        ..add(p.mots.listen((m) => _dire(1 - _moi, m)));
    }
  }

  @override
  void dispose() {
    for (final a in _abonnements) {
      a.cancel();
    }
    _reponse?.cancel();
    _efface?.cancel();
    super.dispose();
  }

  void _dire(int qui, Mot m) {
    scene.dire(qui, m.geste, m.id);
    _efface?.cancel();
    _efface = Timer(const Duration(milliseconds: 2400), () => mounted ? setState(() => _bulle = null) : null);
    setState(() {
      _bulle = m;
      _qui = qui;
    });
  }

  Future<void> _parler() async {
    final m = await showModalBottomSheet<Mot>(
      context: context,
      backgroundColor: Couleurs.creme,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Wrap(spacing: 10, runSpacing: 10, alignment: WrapAlignment.center, children: [for (final m in motsRecre) BoutonMot(m: m, onTap: () => Navigator.of(context).pop(m))]),
        ),
      ),
    );
    if (m == null || !mounted) return;
    _dire(_moi, m);
    widget.partie?.dire(m);
    if (widget.mode == ModeRecre.solo) _reponse = Timer(const Duration(milliseconds: 2500), () => mounted ? _dire(1, motDe[m.reponses.first]!) : null);
  }

  void _message(Map<String, dynamic> m) {
    if (m['type'] == 'envoi' && m['m'] is Map) widget.partie?.jouer((m['m'] as Map).cast<String, Object?>());
    if (m['type'] == 'fin') HapticFeedback.mediumImpact();
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: false,
        onPopInvokedWithResult: (fait, _) => fait ? null : widget.onQuitter(),
        child: Scaffold(
          backgroundColor: const Color(0xFFBFE6FF),
          body: SafeArea(
            bottom: false,
            child: Stack(children: [
              Positioned.fill(
                child: SceneWeb(
                  controleur: scene,
                  adresse: (s) => s.adresseRecre(
                    jeu: widget.jeu,
                    mode: widget.mode.name,
                    cote: _moi,
                    a: widget.a,
                    b: widget.b,
                    tenueA: _moi == 1 ? widget.tenueB : null,
                    tenueB: _moi == 0 ? widget.tenueB : null,
                    voixA: widget.voix ?? Avatar.voixDe(widget.a),
                    voixB: Avatar.voixDe(widget.b),
                  ),
                  onMessage: _message,
                  delai: const Duration(seconds: 30),
                  chargement: _Attente(jeu: widget.jeu),
                  repli: Center(child: Padding(padding: const EdgeInsets.all(24), child: Column(mainAxisSize: MainAxisSize.min, children: [ClipRRect(borderRadius: BorderRadius.circular(24), child: Image.asset('assets/jeux/images/recre-${widget.jeu}.webp')), const SizedBox(height: 14), Text('Ce téléphone ne peut pas afficher ce jeu en 3D.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge)]))),
                ),
              ),
              Positioned(left: 8, top: 8, child: BoutonRond(key: const Key('recre-quitter'), icone: Icons.arrow_back_rounded, nom: 'Quitter la partie', onTap: widget.onQuitter)),
              if (widget.mode != ModeRecre.deux) Positioned(right: 8, top: 122, child: BoutonRond(key: const Key('recre-parler'), icone: Icons.chat_bubble_rounded, nom: 'Dire un mot', onTap: _parler)),
              if (_bulle case final m?) Positioned(left: 70, right: 70, top: 122, child: Align(alignment: _qui == _moi ? Alignment.centerLeft : Alignment.centerRight, child: Bulle(texte: m.texte, nom: (_qui == 0 ? widget.a : widget.b).nom))),
            ]),
          ),
        ),
      );
}

/// Inviter un ami, ou le rejoindre, avec un code ; puis choisir le jeu.
class EcranCode extends StatefulWidget {
  const EcranCode({super.key, required this.moi, this.auto = false});
  final Eleve moi;

  /// La lecture automatique est choisie.
  final bool auto;

  @override
  State<EcranCode> createState() => _EcranCodeState();
}

class _EcranCodeState extends State<EcranCode> {
  final _champ = TextEditingController();
  PartieEnLigne? partie;
  String? _souci;
  bool _cherche = false;

  Future<void> _ouvrir(Future<PartieEnLigne> Function() f, String souci) async {
    setState(() {
      _cherche = true;
      _souci = null;
    });
    try {
      final p = await f();
      if (!mounted) return p.dispose();
      p.addListener(_maj);
      partie = p;
    } on FormatException {
      _souci = 'Ce code n\'est pas complet. Il a 5 lettres ou chiffres.';
    } on SocketException {
      _souci = souci;
    }
    if (mounted) setState(() => _cherche = false);
  }

  void _maj() {
    if (!mounted) return;
    if (partie?.etat == EtatPartie.finie) {
      final p = partie!;
      partie = null;
      _souci = p.ami == null ? 'La partie s\'est fermée. Crée un nouveau code.' : '${p.ami!.nom} est parti. À bientôt !';
      p.removeListener(_maj);
      scheduleMicrotask(p.dispose);
    }
    setState(() {});
  }

  @override
  void dispose() {
    partie?.removeListener(_maj);
    partie?.dispose();
    _champ.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = partie;
    if (p == null || p.etat != EtatPartie.liee) return p == null ? _page(_choix(), const ['ami-wifi']) : _page(_attente(p), const ['ami-code']);
    return ValueListenableBuilder(
      valueListenable: p.jeu,
      builder: (context, jeu, _) => jeu == null
          ? _page(_liee(p), [p.cote == 0 ? 'ami-choisis' : 'ami-relies'])
          : PartieRecre(key: ValueKey(jeu), jeu: jeu, mode: ModeRecre.ligne, a: p.cote == 0 ? p.moi : p.ami!, b: p.cote == 0 ? p.ami! : p.moi, partie: p, tenueB: p.tenueAmi, onQuitter: p.quitterJeu),
    );
  }

  Widget _page(List<Widget> enfants, List<String> voix) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(title: const Text('Jouer avec un ami'), backgroundColor: Couleurs.creme, actions: [EcouterClips(voix, key: ValueKey(voix.first), auto: widget.auto, couleur: Couleurs.bleu)]),
        body: ListView(padding: const EdgeInsets.fromLTRB(20, 8, 20, 28), children: enfants),
      );

  List<Widget> _choix() {
    final t = Theme.of(context).textTheme;
    return [
      if (_souci != null) Container(padding: const EdgeInsets.all(14), margin: const EdgeInsets.only(bottom: 16), decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(18)), child: Text(_souci!, key: const Key('code-souci'), style: const TextStyle(fontWeight: FontWeight.w800))),
      Text('J\'invite un ami', style: t.titleLarge),
      const Text('Les deux téléphones doivent être sur le même Wi-Fi.', style: TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 10),
      FilledButton.icon(key: const Key('code-creer'), onPressed: _cherche ? null : () => _ouvrir(() => PartieEnLigne.creer(widget.moi, Equipe.tenue(widget.moi).code), 'Je ne trouve pas de Wi-Fi. Allume le Wi-Fi, puis essaie encore.'), icon: const Icon(Icons.add_rounded), label: const Text('Créer un code')),
      const SizedBox(height: 30),
      Text('J\'ai un code', style: t.titleLarge),
      const SizedBox(height: 10),
      TextField(
        key: const Key('code-champ'),
        controller: _champ,
        maxLength: 5,
        textAlign: TextAlign.center,
        textCapitalization: TextCapitalization.characters,
        autocorrect: false,
        enableSuggestions: false,
        style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 34, letterSpacing: 10, color: Couleurs.encre),
        inputFormatters: [TextInputFormatter.withFunction((_, n) => n.copyWith(text: n.text.toUpperCase())), FilteringTextInputFormatter.allow(RegExp('[${PartieEnLigne.signes}]'))],
        decoration: InputDecoration(filled: true, fillColor: Colors.white, counterText: '', border: OutlineInputBorder(borderRadius: BorderRadius.circular(20))),
      ),
      const SizedBox(height: 10),
      FilledButton.icon(
        key: const Key('code-rejoindre'),
        onPressed: _cherche ? null : () => _ouvrir(() => PartieEnLigne.rejoindre(_champ.text, widget.moi, Equipe.tenue(widget.moi).code), 'Personne ne répond. Vérifie le code, et que vous êtes sur le même Wi-Fi.'),
        icon: const Icon(Icons.login_rounded),
        label: Text(_cherche ? 'Je cherche…' : 'Rejoindre'),
      ),
      const SizedBox(height: 28),
      const Text('Pour les parents : les deux téléphones se parlent directement, sans passer par Internet. Ils échangent seulement l\'élève choisi, ses vêtements, les coups du jeu et des mots tout faits. Pas de message libre, pas de prénom, pas de micro.', style: TextStyle(fontSize: 14)),
    ];
  }

  List<Widget> _attente(PartieEnLigne p) => [
        const SizedBox(height: 20),
        Text('Donne ce code à ton ami :', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.symmetric(vertical: 18),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.orange, width: 3)),
          child: FittedBox(fit: BoxFit.scaleDown, child: Text(p.code, key: const Key('code'), semanticsLabel: p.code.split('').join(' '), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 64, letterSpacing: 12, height: 1.1, color: Couleurs.encre))),
        ),
        const SizedBox(height: 24),
        const Center(child: CircularProgressIndicator()),
        const SizedBox(height: 14),
        const Text('J\'attends ton ami…', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 20),
        Center(child: TextButton(onPressed: p.fermer, child: const Text('Arrêter'))),
      ];

  List<Widget> _liee(PartieEnLigne p) => [
        Row(children: [Expanded(child: _Joueur(e: p.moi, role: 'Toi')), const SizedBox(width: 14), Expanded(child: _Joueur(e: p.ami!, role: 'Ton ami'))]),
        const SizedBox(height: 18),
        if (p.cote == 0) ...[
          Text('Choisis le jeu !', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          GrilleRecre(moi: p.moi, onJeu: p.choisir),
        ] else
          Text('Vous êtes reliés ! Ton ami choisit le jeu…', key: const Key('code-lie'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
      ];
}

/// L'entrée de la récré : son image, et un appui pour sortir jouer.
class CarteRecre extends StatelessWidget {
  const CarteRecre({super.key, required this.progres, this.avatar = false});
  final Progres progres;

  /// Vrai : l'entrée du jeu de l'avatar.
  final bool avatar;

  @override
  Widget build(BuildContext context) => Material(
        color: avatar ? Couleurs.violet : Couleurs.bleu,
        elevation: 4,
        shadowColor: Colors.black38,
        borderRadius: BorderRadius.circular(28),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key(avatar ? 'ouvrir-avatar' : 'ouvrir-recre'),
          onTap: () => avatar ? EcranAvatar.ouvrir(context, progres) : EcranRecre.ouvrir(context, progres),
          child: ListenableBuilder(
            listenable: Listenable.merge([Equipe.guide, progres]),
            builder: (context, _) {
              final moi = Avatar.de(), amis = Avatar.amis(progres);
              final copains = [for (final e in eleves) if (e.id != moi.id && amis.contains(e.id)) e, for (final e in eleves) if (e.id != moi.id && !amis.contains(e.id)) e];
              Widget debout(Eleve e, double h) => Image.asset(e.image, height: h, cacheHeight: 460, excludeFromSemantics: true);
              return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                SizedBox(
                  height: 158,
                  child: Stack(alignment: Alignment.bottomCenter, children: [
                    Positioned.fill(child: Image.asset('assets/jeux/images/${avatar ? 'fond-carte' : 'recre-cour'}.webp', fit: BoxFit.cover, alignment: Alignment(0, avatar ? .78 : 0))),
                    if (avatar)
                      Positioned(bottom: 24, child: debout(moi, 138))
                    else ...[
                      Positioned(bottom: 4, child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [debout(copains[0], 128), debout(moi, 146), debout(copains[1], 128)])),
                      Positioned(left: 14, bottom: 12, child: _icone('foot', 46)),
                      Positioned(right: 14, bottom: 12, child: _icone('basket', 46)),
                    ],
                  ]),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(18, 8, 10, 12),
                  child: Row(children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(avatar ? 'Mon avatar' : 'La récré', style: Theme.of(context).textTheme.headlineSmall!.copyWith(color: Colors.white, height: 1.2)),
                        Text(avatar ? 'Habille-le, parle avec lui, fais-toi des copains.' : 'Foot, basket, ping-pong, tennis et billes.', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, height: 1.2)),
                      ]),
                    ),
                    const SizedBox(width: 10),
                    Container(width: 46, height: 46, decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle), child: Icon(avatar ? Icons.checkroom_rounded : Icons.play_arrow_rounded, color: avatar ? Couleurs.violet : Couleurs.bleu, size: 30)),
                  ]),
                ),
              ]);
            },
          ),
        ),
      );
}

/// Pendant que la cour se charge : le terrain du jeu et son icône.
class _Attente extends StatelessWidget {
  const _Attente({required this.jeu});
  final String jeu;

  @override
  Widget build(BuildContext context) => Stack(alignment: Alignment.center, children: [
        Positioned.fill(child: Image.asset('assets/jeux/images/terrain-$jeu.webp', fit: BoxFit.cover)),
        Container(
          padding: const EdgeInsets.fromLTRB(28, 22, 28, 22),
          decoration: BoxDecoration(color: Colors.white.withValues(alpha: .94), borderRadius: BorderRadius.circular(32)),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            _icone(jeu, 110),
            const SizedBox(height: 12),
            Text('On sort en récré…', style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 12),
            SizedBox(width: 150, child: LinearProgressIndicator(minHeight: 8, borderRadius: BorderRadius.circular(8), color: _teintes[jeu])),
          ]),
        ),
      ]);
}
