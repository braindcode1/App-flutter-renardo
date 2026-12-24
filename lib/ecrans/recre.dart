import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../jeux/partie_en_ligne.dart';
import '../jeux/recre.dart';
import '../widgets/podium.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/scene_web.dart';
import 'avatar.dart';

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

  void _jouer(String jeu, Eleve moi, Eleve copain) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => PartieRecre(jeu: jeu, mode: mode, a: moi, b: copain, onQuitter: () => Navigator.of(context).pop())));

  Future<void> _inviter(Eleve moi) async {
    if (!await porteParentale(context, raison: 'Jouer avec un ami relie deux téléphones du même Wi-Fi.') || !mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCode(moi: moi)));
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([Equipe.guide, Equipe.tenues, widget.progres]),
        builder: (context, _) {
          final moi = Avatar.de(), classe = _classe(moi), copain = classe.firstWhere((e) => e.id == _copain, orElse: () => classe.first), amis = Avatar.amis(widget.progres);
          final t = Theme.of(context).textTheme;
          return Scaffold(
            backgroundColor: const Color(0xFFBFE6FF),
            body: SafeArea(
              bottom: false,
              child: Column(children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(10, 8, 10, 6),
                  child: Row(children: [
                    BoutonRond(icone: Icons.arrow_back_rounded, nom: 'Retour', onTap: () => Navigator.of(context).maybePop()),
                    Expanded(child: Text("C'est la récré !", textAlign: TextAlign.center, style: t.headlineSmall)),
                    BoutonRond(key: const Key('recre-avatar'), icone: Icons.face_rounded, nom: 'Mon avatar', onTap: () => EcranAvatar.ouvrir(context, widget.progres)),
                  ]),
                ),
                Expanded(
                  child: Container(
                    decoration: const BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.vertical(top: Radius.circular(32))),
                    clipBehavior: Clip.antiAlias,
                    child: ListView(key: const Key('recre'), padding: const EdgeInsets.fromLTRB(16, 16, 16, 28), children: [
                      Row(children: [
                        Expanded(child: _Joueur(e: moi, role: 'Toi')),
                        Padding(padding: const EdgeInsets.symmetric(horizontal: 10), child: Text('et', style: t.headlineSmall)),
                        Expanded(child: _Joueur(e: copain, role: amis.contains(copain.id) ? 'Ton copain de classe' : 'De ta classe')),
                      ]),
                      const SizedBox(height: 12),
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
                      GrilleRecre(onJeu: (j) => _jouer(j, moi, copain)),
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
            ),
          );
        },
      );
}

/// Les cinq jeux, avec leur image.
class GrilleRecre extends StatelessWidget {
  const GrilleRecre({super.key, required this.onJeu});
  final void Function(String jeu) onJeu;

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final colonnes = c.maxWidth > 640 ? 3 : 2, l = (c.maxWidth - 12 * (colonnes - 1)) / colonnes;
        return Wrap(spacing: 12, runSpacing: 12, children: [
          for (final (i, j) in jeuxRecre.indexed)
            SizedBox(
              // le dernier, seul sur sa ligne, prend toute la place
              width: i == jeuxRecre.length - 1 && jeuxRecre.length % colonnes == 1 ? c.maxWidth : l,
              child: Semantics(
                button: true,
                label: '${j.nom}. ${j.regle}',
                excludeSemantics: true,
                child: Material(
                  color: Colors.white,
                  elevation: 2,
                  shadowColor: Colors.black26,
                  borderRadius: BorderRadius.circular(22),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    key: Key('recre-${j.id}'),
                    onTap: () => onJeu(j.id),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      SizedBox(height: 108, width: double.infinity, child: Image.asset('assets/jeux/images/recre-${j.id}.webp', fit: BoxFit.cover)),
                      Padding(
                        padding: const EdgeInsets.fromLTRB(12, 8, 10, 10),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(j.nom, style: Theme.of(context).textTheme.titleLarge),
                          Text(j.regle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, height: 1.2)),
                        ]),
                      ),
                    ]),
                  ),
                ),
              ),
            ),
        ]);
      });
}

class _Joueur extends StatelessWidget {
  const _Joueur({required this.e, required this.role});
  final Eleve e;
  final String role;

  @override
  Widget build(BuildContext context) {
    final couleur = pulls[Equipe.tenue(e).pull].couleur;
    return Container(
      height: 150,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(color: Color.lerp(couleur, Colors.white, .6), borderRadius: BorderRadius.circular(24)),
      child: Column(children: [
        const SizedBox(height: 6),
        Expanded(child: Image.asset(e.image, fit: BoxFit.contain, cacheHeight: 400)),
        Container(
          width: double.infinity,
          color: Colors.white,
          padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 6),
          child: Column(children: [
            Text(e.nom, style: Theme.of(context).textTheme.titleMedium),
            FittedBox(child: Text(role, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, height: 1.1))),
          ]),
        ),
      ]),
    );
  }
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
  const PartieRecre({super.key, required this.jeu, required this.mode, required this.a, required this.b, required this.onQuitter, this.partie, this.tenueB});
  final String jeu;
  final ModeRecre mode;

  /// Le joueur 0 et le joueur 1 (à deux téléphones : celui qui a créé la partie, puis l'invité).
  final Eleve a, b;
  final VoidCallback onQuitter;
  final PartieEnLigne? partie;

  /// La tenue du copain, quand elle vient de l'autre téléphone.
  final String? tenueB;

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
    scene.dire(qui, m.geste);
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
                  ),
                  onMessage: _message,
                  delai: const Duration(seconds: 30),
                  chargement: Center(child: Column(mainAxisSize: MainAxisSize.min, children: [const CircularProgressIndicator(), const SizedBox(height: 14), Text('On sort en récré…', style: Theme.of(context).textTheme.titleLarge)])),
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
  const EcranCode({super.key, required this.moi});
  final Eleve moi;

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
    if (p == null || p.etat != EtatPartie.liee) return _page(p == null ? _choix() : _attente(p));
    return ValueListenableBuilder(
      valueListenable: p.jeu,
      builder: (context, jeu, _) => jeu == null
          ? _page(_liee(p))
          : PartieRecre(key: ValueKey(jeu), jeu: jeu, mode: ModeRecre.ligne, a: p.cote == 0 ? p.moi : p.ami!, b: p.cote == 0 ? p.ami! : p.moi, partie: p, tenueB: p.tenueAmi, onQuitter: p.quitterJeu),
    );
  }

  Widget _page(List<Widget> enfants) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(title: const Text('Jouer avec un ami'), backgroundColor: Couleurs.creme),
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
          GrilleRecre(onJeu: p.choisir),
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
        color: avatar ? Couleurs.violet : const Color(0xFF2F78C4),
        borderRadius: BorderRadius.circular(26),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key(avatar ? 'ouvrir-avatar' : 'ouvrir-recre'),
          onTap: () => avatar ? EcranAvatar.ouvrir(context, progres) : EcranRecre.ouvrir(context, progres),
          child: IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              SizedBox(width: 128, child: Image.asset('assets/jeux/images/recre-${avatar ? 'avatar' : 'foot'}.webp', fit: BoxFit.cover)),
              const SizedBox(width: 14),
              Expanded(
                child: Container(
                  constraints: const BoxConstraints(minHeight: 112),
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(avatar ? 'Mon avatar' : 'La récré', style: Theme.of(context).textTheme.headlineSmall!.copyWith(color: Colors.white)),
                  Text(avatar ? 'Habille-le, parle avec lui, fais-toi des copains.' : 'Foot, basket, ping-pong, tennis et billes.', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, height: 1.2)),
                  ]),
                ),
              ),
              const Icon(Icons.chevron_right_rounded, color: Colors.white, size: 32),
              const SizedBox(width: 6),
            ]),
          ),
        ),
      );
}
