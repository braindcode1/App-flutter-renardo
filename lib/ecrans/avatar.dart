import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/avatar_studio.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/profils.dart';
import '../jeux/recre.dart';
import '../widgets/ecouter.dart' show EcouterClips;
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

  /// Le bouton du haut choisi : 0, les copains ; puis les thèmes des mots.
  int _theme = 0;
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
            titre: progres.niveauScolaire == null ? moi.nom : '${moi.nom} · ${progres.niveauScolaire!.libelle}',
            couleur: couleur,
            partScene: 52,
            action: Row(mainAxisSize: MainAxisSize.min, children: [const EcouterClips(['visite-avatar'], couleur: Couleurs.violet), BoutonRond(key: const Key('avatar-changer'), icone: Icons.switch_account_rounded, nom: "Changer d'avatar", onTap: () => EcranPersonnages.ouvrir(context, progres))]),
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
                  const SizedBox(height:8),
                  BoutonRond(key: const Key('avatar-studio'), icone: Icons.movie_creation_outlined, nom: 'Studio des gestes', onTap: _studio),
                ]),
              ),
            ]),
            panneau: rencontre != null ? _panneauRencontre(moi) : _panneauMots(moi),
          );
        },
      );

  Future<void> _studio() => showModalBottomSheet<void>(
        context: context,
        showDragHandle: true,
        isScrollControlled: true,
        builder: (c) => SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Studio de mon avatar', style: Theme.of(c).textTheme.titleLarge),
              const Text('Choisis un geste pour voir ton avatar s’animer. Tu pourras réutiliser ce geste dans ton fichier 3D avec un parent.'),
              const SizedBox(height: 12),
              Flexible(child: SingleChildScrollView(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                for (final (nom,debut,fin) in sectionsStudio) ...[
                  Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text(nom, style: Theme.of(c).textTheme.titleMedium)),
                  Wrap(spacing: 8, runSpacing: 8, children: [
                    for (final g in gestesStudio.sublist(debut,fin)) ActionChip(key: Key('studio-${g.id}'), avatar: Text(g.emoji), label: Text(g.nom), onPressed: () { Navigator.pop(c); scene.dire(0,g.id); }),
                  ]),
                ],
              ]))),
            ]),
          ),
        ),
      );

  Widget _panneauMots(Eleve moi) {
    final voix = [for (final v in voixAvatar) if (_enregistree(v.id)) v], sienne = Avatar.voix(progres, moi);
    final maVoix = voixAvatar.firstWhere((v) => v.id == sienne);
    return Column(children: [
      const SizedBox(height: 10),
      if (voix.length > 1)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14),
          child: Row(children: [
            Expanded(
              child: FilledButton(
                key: const Key('ma-voix'),
                onPressed: () => _choisirVoix(moi, voix),
                style: FilledButton.styleFrom(backgroundColor: Couleurs.violet, minimumSize: const Size(0, 54), shape: const StadiumBorder(), textStyle: _titre),
                child: FittedBox(child: Text('${maVoix.image}  Ma voix : ${maVoix.nom}')),
              ),
            ),
            const SizedBox(width: 10),
            FilledButton(
              key: const Key('surprise'),
              onPressed: () => _parler(_auHasard(), moi),
              style: FilledButton.styleFrom(backgroundColor: Couleurs.orange, minimumSize: const Size(0, 54), shape: const StadiumBorder(), padding: const EdgeInsets.symmetric(horizontal: 18), textStyle: _titre),
              child: const Text('🎲  Surprise'),
            ),
          ]),
        ),
      SizedBox(
        height: 104,
        child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.fromLTRB(10, 10, 10, 6), children: [
          _BoutonTheme(nom: 'Copains', image: imageGeste('CopainCopain'), couleur: Couleurs.rouge, choisi: _theme == 0, onTap: () => setState(() => _theme = 0)),
          for (final (i, t) in themes.indexed) _BoutonTheme(nom: t.nom, image: imageGeste(t.geste), couleur: _couleurs[i], choisi: _theme == i + 1, onTap: () => setState(() => _theme = i + 1)),
        ]),
      ),
      Expanded(
        child: _theme == 0
            ? _ongletCopains(moi)
            : GridView.extent(
                key: ValueKey('mots-$_theme'),
                maxCrossAxisExtent: 132,
                childAspectRatio: .78,
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                padding: const EdgeInsets.fromLTRB(14, 6, 14, 20),
                children: [for (final m in themes[_theme - 1].mots) VignetteMot(m: m, couleur: _couleurs[_theme - 1], actif: qui == 0 && bulle?.id == m.id, onTap: () => _parler(m, moi))],
              ),
      ),
    ]);
  }

  static const _titre = TextStyle(fontFamily: 'Baloo2', fontSize: 19, fontWeight: FontWeight.w800);
  static const _couleurs = [Couleurs.orange, Couleurs.vert, Couleurs.bleu, Color(0xFFD6457F), Couleurs.violet, Color(0xFF0E8A94)];

  Mot _auHasard() {
    final l = _theme == 0 ? [for (final t in themes) ...t.mots] : themes[_theme - 1].mots;
    Mot m;
    do {
      m = l[_hasard.nextInt(l.length)];
    } while (m.id == bulle?.id);
    return m;
  }

  /// De grandes cartes : on touche une voix, elle dit « Salut ! », et c'est la sienne.
  Future<void> _choisirVoix(Eleve moi, List<({String id, String nom, String image})> voix) => showModalBottomSheet<void>(
        context: context,
        backgroundColor: Couleurs.creme,
        isScrollControlled: true,
        barrierColor: Colors.black26,
        builder: (context) => SafeArea(
          child: ListenableBuilder(
            listenable: progres,
            builder: (context, _) => SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(16, 18, 16, 16),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text('Touche une voix pour l\'écouter', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 14),
                Wrap(spacing: 10, runSpacing: 10, alignment: WrapAlignment.center, children: [
                  for (final v in voix)
                    _CarteVoix(
                      key: Key('voix-${v.id}'),
                      nom: v.nom,
                      image: v.image,
                      choisie: Avatar.voix(progres, moi) == v.id,
                      onTap: () async {
                        await Avatar.choisirVoix(progres, v.id);
                        if (mounted) _dire(0, motDe['salut']!, moi);
                      },
                    ),
                ]),
                const SizedBox(height: 16),
                FilledButton(key: const Key('voix-choisie'), onPressed: () => Navigator.of(context).pop(), style: FilledButton.styleFrom(minimumSize: const Size(220, 54), textStyle: _titre), child: const Text("C'est ma voix !")),
              ]),
            ),
          ),
        ),
      );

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

/// Un thème : une grande pastille avec l'élève en action.
class _BoutonTheme extends StatelessWidget {
  const _BoutonTheme({required this.nom, required this.image, required this.couleur, required this.choisi, required this.onTap});
  final String nom, image;
  final Color couleur;
  final bool choisi;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: choisi,
        child: InkWell(
          key: Key('onglet-$nom'),
          borderRadius: BorderRadius.circular(22),
          onTap: onTap,
          child: SizedBox(
            width: 82,
            child: Column(children: [
              AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                width: 62,
                height: 62,
                decoration: BoxDecoration(shape: BoxShape.circle, color: choisi ? couleur : couleur.withValues(alpha: .16), border: Border.all(color: choisi ? couleur : Colors.white, width: 3)),
                child: ClipOval(child: Image.asset(image, fit: BoxFit.cover, alignment: Alignment.topCenter, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox())),
              ),
              const SizedBox(height: 2),
              Expanded(child: FittedBox(child: Text(nom, style: TextStyle(fontFamily: 'Baloo2', fontSize: 16, fontWeight: choisi ? FontWeight.w800 : FontWeight.w600, color: choisi ? couleur : Couleurs.encre, height: 1.1)))),
            ]),
          ),
        ),
      );
}

/// Un mot à dire, avec l'élève en train de faire le geste : on le choisit sans savoir lire.
class VignetteMot extends StatelessWidget {
  const VignetteMot({super.key, required this.m, required this.couleur, required this.actif, required this.onTap});
  final Mot m;
  final Color couleur;
  final bool actif;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => AnimatedScale(
        scale: actif ? 1.04 : 1,
        duration: const Duration(milliseconds: 160),
        child: Material(
          color: actif ? Color.alphaBlend(couleur.withValues(alpha: .22), Colors.white) : Colors.white,
          elevation: 2,
          shadowColor: Colors.black26,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: actif ? couleur : couleur.withValues(alpha: .25), width: actif ? 4 : 2)),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: Key('mot-${m.id}'),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(6, 6, 6, 6),
              child: Column(children: [
                Expanded(child: Image.asset(m.image, fit: BoxFit.contain, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox())),
                SizedBox(
                  height: 40,
                  child: Center(child: Text(m.texte, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontSize: 16, fontWeight: FontWeight.w700, color: Couleurs.encre, height: 1.1))),
                ),
              ]),
            ),
          ),
        ),
      );
}

class _CarteVoix extends StatelessWidget {
  const _CarteVoix({super.key, required this.nom, required this.image, required this.choisie, required this.onTap});
  final String nom, image;
  final bool choisie;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: choisie,
        child: Material(
          color: choisie ? const Color(0xFFE9DFFA) : Colors.white,
          elevation: 2,
          shadowColor: Colors.black26,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24), side: BorderSide(color: choisie ? Couleurs.violet : Colors.transparent, width: 4)),
          child: InkWell(
            borderRadius: BorderRadius.circular(24),
            onTap: onTap,
            child: SizedBox(
              width: 100,
              height: 112,
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                Text(image, style: const TextStyle(fontSize: 40, height: 1.15)),
                Text(nom, style: const TextStyle(fontFamily: 'Baloo2', fontSize: 18, fontWeight: FontWeight.w800, color: Couleurs.encre, height: 1.1)),
                Icon(choisie ? Icons.check_circle_rounded : Icons.volume_up_rounded, size: 22, color: Couleurs.violet),
              ]),
            ),
          ),
        ),
      );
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
