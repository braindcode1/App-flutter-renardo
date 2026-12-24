import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../jeux/recre.dart';
import '../widgets/podium.dart';
import '../widgets/scene_web.dart';
import '../widgets/voix.dart';
import 'mon_avatar.dart';
import 'personnages.dart';
import 'recre.dart';
import 'vestiaire.dart';

/// Le jeu de l'avatar : l'enfant l'habille, choisit sa voix, lui fait dire des mots avec des boutons, et lui fait des copains d'école.
class EcranAvatar extends StatefulWidget {
  const EcranAvatar({super.key, required this.progres});
  final Progres progres;

  static Future<void> ouvrir(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAvatar(progres: progres)));

  @override
  State<EcranAvatar> createState() => _EcranAvatarState();
}

/// La rencontre avec un nouveau copain : trois questions, puis « On devient copains ? ».
class _Rencontre {
  _Rencontre(this.eleve, Random hasard) : tirees = ([...questions]..shuffle(hasard)).take(3).toList();
  final Eleve eleve;
  final List<({Mot question, List<Mot> choix})> tirees;
  int rang = 0;
}

class _EcranAvatarState extends State<EcranAvatar> {
  final _hasard = Random();
  var scene = ControleurRecre();
  String _apparence = '';
  Eleve? copain;
  _Rencontre? rencontre;
  Mot? bulle;
  int qui = 0;
  Timer? _suite;

  /// Vrai pendant que le copain répond : les boutons attendent.
  bool _occupe = false;
  Completer<String>? _photo;

  @override
  void initState() {
    super.initState();
    Voix.instance.addListener(_voix);
    unawaited(Voix.instance.preparer());
  }

  @override
  void dispose() {
    Voix.instance.removeListener(_voix);
    _suite?.cancel();
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  /// Le son commence : les lèvres de celui qui parle le suivent.
  void _voix() {
    if (Voix.instance.sonne && Voix.instance.enCours == bulle?.texte) scene.levres(qui, Voix.instance.bouche);
  }

  Progres get progres => widget.progres;

  static bool _enregistree(String voix) => Voix.disponible && Voix.instance.phrase(Avatar.clip(voix, motDe['salut']!)) != null;

  void _dire(int joueur, Mot m, Eleve e) {
    setState(() {
      bulle = m;
      qui = joueur;
    });
    scene.dire(joueur, m.geste);
    final clip = Avatar.clip(joueur == 0 ? Avatar.voix(progres, e) : Avatar.voixDe(e), m);
    if (Voix.instance.phrase(clip) != null) unawaited(Voix.instance.direClip(clip));
  }

  void _puis(int ms, VoidCallback f) {
    _suite?.cancel();
    _suite = Timer(Duration(milliseconds: ms), () => mounted ? f() : null);
  }

  void _parler(Mot m, Eleve moi) {
    _dire(0, m, moi);
    final c = copain;
    if (c == null || rencontre != null) return;
    _puis(2300, () => _dire(1, motDe[m.reponses[_hasard.nextInt(m.reponses.length)]]!, c));
  }

  // ---- les copains
  void _choisirCopain(Eleve e, Eleve moi) {
    final ami = Avatar.amis(progres).contains(e.id);
    setState(() {
      copain = e;
      rencontre = ami ? null : _Rencontre(e, _hasard);
      bulle = null;
      _occupe = !ami;
    });
    scene.inviter(e);
    _puis(1800, () {
      _dire(1, motDe['salut']!, e);
      if (!ami) _puis(2300, _question);
    });
  }

  void _question() {
    final r = rencontre;
    if (r == null) return;
    _dire(1, r.tirees[r.rang].question, r.eleve);
    setState(() => _occupe = false);
  }

  void _repondre(Mot choix, Eleve moi) {
    final r = rencontre!, autre = r.tirees[r.rang].choix.firstWhere((c) => c.id != choix.id);
    setState(() => _occupe = true);
    _dire(0, choix, moi);
    void suite() => _puis(2300, () {
          setState(() => r.rang++);
          r.rang < r.tirees.length ? _question() : setState(() => _occupe = false);
        });
    // deux copains peuvent aimer des choses différentes
    _puis(2100, () {
      if (_hasard.nextInt(3) > 0) {
        _dire(1, moiAussi, r.eleve);
        suite();
      } else {
        _dire(1, pareil, r.eleve);
        _puis(1700, () {
          _dire(1, autre, r.eleve);
          suite();
        });
      }
    });
  }

  void _demander(Eleve moi) {
    final r = rencontre!;
    setState(() => _occupe = true);
    _dire(0, demande, moi);
    _puis(2500, () {
      _dire(1, copains, r.eleve);
      unawaited(Avatar.ajouterAmi(progres, r.eleve.id));
      _puis(2200, () => setState(() {
            rencontre = null;
            _occupe = false;
          }));
    });
  }

  void _partir() {
    _suite?.cancel();
    scene.inviter(null);
    setState(() {
      copain = rencontre = bulle = null;
      _occupe = false;
    });
  }

  // ---- la carte
  Future<void> _emporter(Eleve moi) async {
    ui.Image? image;
    if (scene.pret) {
      _photo = Completer<String>();
      scene.photo();
      try {
        final b64 = (await _photo!.future.timeout(const Duration(seconds: 5))).split(',').last;
        image = await decodeImageFromList(base64Decode(b64));
      } catch (_) {
        image = null; // la carte montre le portrait de départ
      }
    }
    if (mounted) await EcranMonAvatar.ouvrir(context, progres, moi, photo: image);
  }

  void _message(Map<String, dynamic> m) {
    if (m['type'] == 'photo' && !(_photo?.isCompleted ?? true)) _photo!.complete('${m['image']}');
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([Equipe.guide, Equipe.tenues, progres, Voix.instance]),
        builder: (context, _) {
          final moi = Avatar.de(), tenue = Equipe.tenue(moi), couleur = pulls[tenue.pull].couleur;
          if (_apparence != Equipe.apparence(moi.id)) {
            // un autre élève ou une autre tenue : la scène est refaite, le copain attend dehors
            _apparence = Equipe.apparence(moi.id);
            scene = ControleurRecre();
            _suite?.cancel();
            copain = rencontre = bulle = null;
            _occupe = false;
          }
          return PageScene(
            titre: moi.nom,
            couleur: couleur,
            partScene: 52,
            action: BoutonRond(key: const Key('avatar-changer'), icone: Icons.switch_account_rounded, nom: "Changer d'avatar", onTap: () => EcranPersonnages.ouvrir(context, progres)),
            scene: Stack(children: [
              Positioned.fill(
                child: SceneWeb(
                  key: ValueKey(_apparence),
                  controleur: scene,
                  adresse: (s) => s.adresseRecre(jeu: 'cour', a: moi),
                  onMessage: _message,
                  chargement: const Center(child: CircularProgressIndicator()),
                  repli: Center(child: LayoutBuilder(builder: (context, c) => Image.asset(moi.image, height: c.maxHeight * .92, fit: BoxFit.contain))),
                ),
              ),
              if (bulle case final m?) Positioned(left: 12, right: 12, top: 6, child: Align(alignment: copain == null ? Alignment.topCenter : qui == 0 ? Alignment.topLeft : Alignment.topRight, child: Bulle(key: const Key('bulle'), texte: m.texte, nom: qui == 0 ? moi.nom : copain?.nom ?? ''))),
              Positioned(
                right: 8,
                bottom: 12,
                child: Column(children: [
                  BoutonRond(key: const Key('avatar-habiller'), icone: Icons.checkroom_rounded, nom: "L'habiller", onTap: () => EcranVestiaire.ouvrir(context, progres, moi)),
                  const SizedBox(height: 8),
                  BoutonRond(key: const Key('avatar-emporter'), icone: Icons.badge_rounded, nom: 'Ma carte et mon fichier 3D', onTap: () => _emporter(moi)),
                ]),
              ),
            ]),
            panneau: rencontre != null ? _panneauRencontre(moi) : _panneauMots(moi),
          );
        },
      );

  Widget _panneauMots(Eleve moi) {
    final voix = [for (final v in voixAvatar) if (_enregistree(v.id)) v];
    return DefaultTabController(
      length: themes.length + 1,
      child: Column(children: [
        Onglets([('copains', 'Copains'), for (final t in themes) (t.nom, t.nom)], defile: true),
        if (voix.length > 1)
          Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Wrap(spacing: 8, children: [
              for (final v in voix)
                ChoiceChip(
                  key: Key('voix-${v.id}'),
                  label: Text('${v.image} ${v.nom}'),
                  selected: Avatar.voix(progres, moi) == v.id,
                  onSelected: (_) async {
                    await Avatar.choisirVoix(progres, v.id);
                    if (mounted) _dire(0, motDe['salut']!, moi);
                  },
                ),
            ]),
          ),
        Expanded(
          child: TabBarView(children: [
            _ongletCopains(moi),
            for (final t in themes)
              SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(14, 6, 14, 20),
                child: Wrap(spacing: 10, runSpacing: 10, alignment: WrapAlignment.center, children: [for (final m in t.mots) BoutonMot(m: m, onTap: () => _parler(m, moi))]),
              ),
          ]),
        ),
      ]),
    );
  }

  Widget _ongletCopains(Eleve moi) {
    final amis = Avatar.amis(progres), autres = [for (final e in eleves) if (e.id != moi.id) e];
    autres.sort((a, b) => (amis.contains(a.id) ? 0 : 1) - (amis.contains(b.id) ? 0 : 1));
    final c = copain;
    return ListView(padding: const EdgeInsets.fromLTRB(14, 4, 14, 20), children: [
      if (c != null)
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: Row(children: [
            Expanded(child: FilledButton.icon(key: const Key('jouer-ensemble'), onPressed: () => EcranRecre.ouvrir(context, progres), icon: const Icon(Icons.sports_soccer_rounded), label: const Text('Jouer à la récré'))),
            const SizedBox(width: 10),
            TextButton(key: const Key('copain-parti'), onPressed: _partir, child: const Text('Au revoir')),
          ]),
        ),
      Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(amis.isEmpty ? 'Touche un élève pour faire sa connaissance.' : 'Tu as ${amis.length} ${amis.length > 1 ? 'copains' : 'copain'} dans la classe !', key: const Key('nombre-copains'), style: Theme.of(context).textTheme.titleMedium),
      ),
      Wrap(alignment: WrapAlignment.spaceBetween, spacing: 6, runSpacing: 10, children: [
        for (final e in autres) VisageEleve(key: Key('ami-${e.id}'), e: e, choisi: e.id == c?.id, ami: amis.contains(e.id), onTap: () => _choisirCopain(e, moi)),
      ]),
    ]);
  }

  Widget _panneauRencontre(Eleve moi) {
    final r = rencontre!, fini = r.rang >= r.tirees.length, t = Theme.of(context).textTheme;
    return ListView(key: const Key('rencontre'), padding: const EdgeInsets.fromLTRB(18, 18, 18, 20), children: [
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [for (var i = 0; i < r.tirees.length; i++) Padding(padding: const EdgeInsets.symmetric(horizontal: 3), child: Icon(i < r.rang ? Icons.favorite_rounded : Icons.favorite_border_rounded, color: Couleurs.rouge, size: 28))]),
      const SizedBox(height: 10),
      Text(fini ? 'Tu connais mieux ${r.eleve.nom} !' : 'Fais connaissance avec ${r.eleve.nom}', textAlign: TextAlign.center, style: t.titleLarge),
      const SizedBox(height: 14),
      if (fini)
        Center(child: BoutonMot(m: demande, onTap: _occupe ? null : () => _demander(moi)))
      else
        Wrap(spacing: 12, runSpacing: 12, alignment: WrapAlignment.center, children: [for (final m in r.tirees[r.rang].choix) BoutonMot(m: m, onTap: _occupe ? null : () => _repondre(m, moi))]),
      const SizedBox(height: 10),
      Center(child: TextButton(onPressed: _partir, child: const Text('Plus tard'))),
    ]);
  }
}

/// Un mot à dire.
class BoutonMot extends StatelessWidget {
  const BoutonMot({super.key, required this.m, required this.onTap});
  final Mot m;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => FilledButton(
        key: Key('mot-${m.id}'),
        onPressed: onTap,
        style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, elevation: 2, shadowColor: Colors.black26, minimumSize: const Size(72, 54), padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)), textStyle: const TextStyle(fontFamily: 'Baloo2', fontSize: 19, fontWeight: FontWeight.w700, height: 1.1)),
        child: Text(m.texte, textAlign: TextAlign.center),
      );
}

/// Ce que dit un personnage.
class Bulle extends StatelessWidget {
  const Bulle({super.key, required this.texte, required this.nom});
  final String texte, nom;

  @override
  Widget build(BuildContext context) => Semantics(
        liveRegion: true,
        child: Container(
          constraints: const BoxConstraints(maxWidth: 270),
          padding: const EdgeInsets.fromLTRB(16, 7, 16, 9),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), boxShadow: const [BoxShadow(color: Color(0x33000000), blurRadius: 10, offset: Offset(0, 3))]),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(nom, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: Couleurs.violet, height: 1.1)),
            Text(texte, style: const TextStyle(fontFamily: 'Baloo2', fontSize: 21, fontWeight: FontWeight.w700, color: Couleurs.encre, height: 1.15)),
          ]),
        ),
      );
}
