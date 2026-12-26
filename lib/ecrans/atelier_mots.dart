import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/jeux_mots.dart';
import '../data/bibliotheque.dart';
import '../data/contenu.dart';
import '../data/lecture.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'bibliotheque.dart' show ageDeLecture, barreVerte;

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1, color: Couleurs.encre);
const _couleurs = [Couleurs.vert, Couleurs.orange, Couleurs.violet];
const _icones = {
  JeuMots.machine: Icons.settings_suggest_rounded, JeuMots.tape: Icons.back_hand_rounded, JeuMots.oreille: Icons.hearing_rounded, JeuMots.image: Icons.image_search_rounded, JeuMots.train: Icons.train_rounded, JeuMots.outils: Icons.handyman_rounded,
  JeuMots.chasse: Icons.search_rounded, JeuMots.eclair: Icons.bolt_rounded, JeuMots.rime: Icons.music_note_rounded, JeuMots.manque: Icons.air_rounded, JeuMots.melange: Icons.shuffle_rounded, JeuMots.livre: Icons.auto_stories_rounded, //
};

/// « L'atelier des mots » : apprendre à lire en jouant, des sons jusqu'aux phrases, avec les mots des livres.
class EcranAtelierMots extends StatelessWidget {
  const EcranAtelierMots({super.key, required this.biblio, required this.contenu, required this.progres, this.livre, this.pages = const []});
  final Bibliotheque biblio;
  final Contenu contenu;
  final Progres progres;

  /// Le livre qu'on vient de lire : on joue avec ses mots.
  final LivreRiko? livre;
  final List<String> pages;

  void _jouer(BuildContext context, JeuMots j) => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(
        builder: (_) => j == JeuMots.machine
            ? EcranMachine(progres: progres, jouer: (context) => _partie(context, j))
            : EcranPartieMots(jeu: j, progres: progres, fabrique: _fabrique()),
      )));

  void _partie(BuildContext context, JeuMots j) => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPartieMots(jeu: j, progres: progres, fabrique: _fabrique()))));

  FabriqueMots _fabrique() => FabriqueMots(biblio, age: livre?.age ?? ageDeLecture(progres), pages: pages);

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: barreVerte('L\'atelier des mots', actions: const [EcouterClips(['lire-bienvenue'], taille: 42)]),
        body: ListenableBuilder(
          listenable: progres,
          builder: (context, _) {
            final jour = FabriqueMots.motDuJour(biblio, Progres.maintenant()), n = progres.ceinture, c = JardinDesMots.ceintures[n], suite = n + 1 < JardinDesMots.ceintures.length ? JardinDesMots.ceintures[n + 1] : null, fleurs = progres.fleurs;
            return ListView(padding: EdgeInsets.fromLTRB(16, 14, 16, 24 + MediaQuery.paddingOf(context).bottom), children: [
              if (livre case final l?) Padding(padding: const EdgeInsets.only(bottom: 10), child: Text('Avec les mots de «\u00a0${l.titre}\u00a0»', style: Theme.of(context).textTheme.titleLarge)),
              Carte(
                child: Row(children: [
                  Container(
                    width: 58,
                    height: 58,
                    decoration: BoxDecoration(color: Color(c.$3), shape: BoxShape.circle, border: Border.all(color: const Color(0xFFEFDFC2), width: 3)),
                    child: Icon(Icons.sports_martial_arts_rounded, size: 34, color: c.$3 == 0xFFFFFFFF || c.$3 == 0xFFF7C93E ? Couleurs.encre : Colors.white),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Ceinture ${c.$1}', key: const Key('ceinture'), style: _titre.copyWith(fontSize: 21)),
                      Text(suite == null ? 'Tu es un maître des mots !' : '${fleurs.length} mot${fleurs.length > 1 ? 's' : ''} en fleur · encore ${suite.$2 - fleurs.length} pour la ${suite.$1}', style: const TextStyle(fontWeight: FontWeight.w700, height: 1.2)),
                    ]),
                  ),
                ]),
              ),
              const SizedBox(height: 10),
              Carte(
                key: const Key('mot-du-jour'),
                couleur: const Color(0xFFFFF0C2),
                onTap: () => unawaited(Voix.instance.direSuite([jour.clip, 'lire-mot-du-jour'])),
                child: Row(children: [
                  Image.asset(jour.image, width: 72, height: 72, fit: BoxFit.contain, excludeFromSemantics: true),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Le mot du jour', style: _titre.copyWith(fontSize: 15, color: const Color(0xFF96500B))),
                      FittedBox(child: Syllabee(jour.mot, taille: 30)),
                    ]),
                  ),
                  const Icon(Icons.volume_up_rounded, color: Couleurs.orange, size: 34),
                ]),
              ),
              for (final (m, nom) in JeuMots.marches.indexed) ...[
                Padding(padding: const EdgeInsets.fromLTRB(2, 20, 2, 10), child: Text('${m + 1}. $nom', style: Theme.of(context).textTheme.headlineSmall)),
                LayoutBuilder(builder: (context, place) {
                  final col = (place.maxWidth / 230).floor().clamp(2, 4), l = (place.maxWidth - 12 * (col - 1)) / col - .1;
                  return Wrap(spacing: 12, runSpacing: 12, children: [
                    for (final j in JeuMots.values)
                      if (j.marche == m)
                        SizedBox(
                          width: l,
                          child: Carte(
                            key: Key('jeu-${j.name}'),
                            couleur: _couleurs[m],
                            padding: const EdgeInsets.all(14),
                            onTap: () => _jouer(context, j),
                            child: ConstrainedBox(
                              constraints: const BoxConstraints(minHeight: 112),
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                Icon(_icones[j], color: Colors.white, size: 40),
                                const SizedBox(height: 8),
                                Text(j.nom, style: _titre.copyWith(fontSize: 18, color: Colors.white)),
                                const SizedBox(height: 2),
                                Text(j.regle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, height: 1.2, color: Colors.white)),
                              ]),
                            ),
                          ),
                        ),
                  ]);
                }),
              ],
              if (fleurs.isNotEmpty) ...[
                Padding(padding: const EdgeInsets.fromLTRB(2, 22, 2, 8), child: Text('Mon jardin des mots', style: Theme.of(context).textTheme.headlineSmall)),
                Wrap(spacing: 8, runSpacing: 8, children: [
                  for (final (i, f) in fleurs.reversed.take(60).indexed)
                    ActionChip(
                      avatar: Icon(Icons.local_florist_rounded, color: const [Color(0xFFE0245E), Couleurs.orange, Couleurs.violet, Couleurs.bleu][i % 4]),
                      label: Text(f, style: _titre.copyWith(fontSize: 16)),
                      backgroundColor: Colors.white,
                      onPressed: () => unawaited(Voix.instance.direSuite(voixDuMot(f, biblio.mots, (c) => Voix.instance.phrase(c) != null))),
                    ),
                ]),
              ],
            ]);
          },
        ),
      );
}

/// Un mot avec ses syllabes en deux couleurs.
class Syllabee extends StatelessWidget {
  const Syllabee(this.mot, {super.key, this.taille = 40});
  final String mot;
  final double taille;
  @override
  Widget build(BuildContext context) {
    var k = 0;
    return Text.rich(TextSpan(children: [for (final b in Syllabes.couper(mot)) TextSpan(text: b.texte, style: TextStyle(color: b.muet ? const Color(0xFF7B8494) : [Couleurs.bleu, Couleurs.rouge][k++ % 2]))]), style: _titre.copyWith(fontSize: taille));
  }
}

/// La machine à syllabes : deux roues qu'on fait tourner, et le son qui en sort.
class EcranMachine extends StatefulWidget {
  const EcranMachine({super.key, required this.progres, required this.jouer});
  final Progres progres;
  final void Function(BuildContext) jouer;
  @override
  State<EcranMachine> createState() => _EcranMachineState();
}

class _EcranMachineState extends State<EcranMachine> {
  int c = 5, v = 0;
  Timer? _calme;
  String get syllabe => '${rouesConsonnes[c]}${rouesVoyelles[v]}';

  @override
  void dispose() {
    _calme?.cancel();
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  void _tourne(VoidCallback f) {
    setState(f);
    _calme?.cancel();
    _calme = Timer(const Duration(milliseconds: 450), _dire);
  }

  void _dire() => unawaited(Voix.instance.direClip(clipSyllabe(rouesConsonnes[c], rouesVoyelles[v])));

  Widget _roue(String cle, List<String> l, int debut, Color couleur, ValueChanged<int> change) => Container(
        width: 116,
        height: 230,
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(26), border: Border.all(color: couleur, width: 5)),
        child: ListWheelScrollView.useDelegate(
          key: Key(cle),
          controller: FixedExtentScrollController(initialItem: debut),
          itemExtent: 84,
          physics: const FixedExtentScrollPhysics(),
          onSelectedItemChanged: (i) => change(i % l.length),
          childDelegate: ListWheelChildLoopingListDelegate(children: [for (final x in l) Center(child: Text(x, textScaler: TextScaler.noScaling, style: _titre.copyWith(fontSize: 54, color: couleur)))]),
        ),
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: barreVerte('La machine à syllabes', actions: const [EcouterClips(['lire-machine'], auto: true, taille: 42)]),
        body: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 520),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                Text('Tourne les roues, et lis ce qui sort.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 18),
                Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  _roue('roue-consonne', rouesConsonnes, c, Couleurs.bleu, (i) => _tourne(() => c = i)),
                  Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: Text('+', style: _titre.copyWith(fontSize: 40))),
                  _roue('roue-voyelle', rouesVoyelles, v, Couleurs.rouge, (i) => _tourne(() => v = i)),
                ]),
                const SizedBox(height: 18),
                Material(
                  color: const Color(0xFFFFF0C2),
                  borderRadius: BorderRadius.circular(26),
                  child: InkWell(
                    key: const Key('ecouter-syllabe'),
                    borderRadius: BorderRadius.circular(26),
                    onTap: _dire,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 30, vertical: 10),
                      child: Row(mainAxisSize: MainAxisSize.min, children: [Text(syllabe, key: const Key('syllabe'), style: _titre.copyWith(fontSize: 60)), const SizedBox(width: 18), const Icon(Icons.volume_up_rounded, color: Couleurs.orange, size: 44)]),
                    ),
                  ),
                ),
                const SizedBox(height: 22),
                GrosBouton(key: const Key('jouer-syllabes'), texte: 'À toi de jouer !', icone: Icons.play_circle_fill_rounded, onTap: () => widget.jouer(context)),
              ]),
            ),
          ),
        ),
      );
}

/// Une partie de six questions. Une erreur se corrige tout de suite : on cherche encore, sans perdre.
class EcranPartieMots extends StatefulWidget {
  const EcranPartieMots({super.key, required this.jeu, required this.progres, required this.fabrique});
  final JeuMots jeu;
  final Progres progres;
  final FabriqueMots fabrique;
  @override
  State<EcranPartieMots> createState() => _EcranPartieMotsState();
}

class _EcranPartieMotsState extends State<EcranPartieMots> {
  JeuMots get jeu => widget.jeu;
  late var questions = widget.fabrique.partie(jeu);
  int i = 0, reussies = 0, fleurs = 0;
  late int ceinture = widget.progres.ceinture;
  final touches = <int>{}, poses = <int>[];
  bool fini = false, rate = false, cache = false, bilan = false;
  int? secoue;
  Timer? _eclair;
  static int _parties = 0;
  QuestionMots get q => questions[i];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _poser(consigne: true));
  }

  @override
  void dispose() {
    _eclair?.cancel();
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  void _poser({bool consigne = false}) {
    if (!mounted) return;
    unawaited(Voix.instance.direSuite([if (consigne) ?jeu.consigne, ?q.clip]));
    if (jeu != JeuMots.eclair) return;
    _eclair?.cancel();
    setState(() => cache = false);
    _eclair = Timer(Duration(milliseconds: consigne ? 2600 : 1300), () => mounted ? setState(() => cache = true) : null);
  }

  void _faux(int n) {
    rate = true;
    setState(() => secoue = n);
    unawaited(Voix.instance.direClip('lire-presque'));
  }

  Future<void> _juste() async {
    setState(() => fini = true);
    if (!rate) reussies++;
    unawaited(Sons.jouer('son-etoile-${1 + i % 3}'));
    unawaited(Voix.instance.direSuite(['lire-oui']));
    if (q.mot case final m? when !rate) {
      if (await widget.progres.motReussi(m)) fleurs++;
    }
  }

  void _choisir(int n) {
    if (fini || touches.contains(n) || (jeu == JeuMots.eclair && !cache)) return;
    if (!q.justes.contains(n)) {
      if (q.justes.length == 1) touches.add(n);
      return _faux(n);
    }
    setState(() => touches.add(n));
    unawaited(Sons.jouer('son-papier'));
    if (q.justes.every(touches.contains)) unawaited(_juste());
  }

  void _accrocher(int n) {
    if (fini || poses.contains(n)) return;
    if (q.pieces[n] != q.ordre[poses.length]) return _faux(n);
    setState(() => poses.add(n));
    unawaited(Sons.jouer('son-papier'));
    if (poses.length < q.ordre.length) return;
    unawaited(_juste().then((_) => jeu == JeuMots.train ? Voix.instance.direSuite([?q.clip, 'lire-train-fin']) : null));
  }

  void _suivante() {
    if (i + 1 < questions.length) {
      setState(() {
        i++;
        touches.clear();
        poses.clear();
        fini = rate = cache = false;
        secoue = null;
      });
      return _poser();
    }
    setState(() => bilan = true);
    _parties++;
    unawaited(Sons.jouer('son-or'));
    unawaited(Voix.instance.direSuite([
      if (reussies == questions.length) 'lire-pro',
      if (widget.progres.ceinture > ceinture) 'lire-niveau' else if (fleurs > 0) 'lire-jardin',
      if (_parties % 4 == 0) 'lire-pause',
    ]));
  }

  void _rejouer() {
    setState(() {
      questions = widget.fabrique.partie(jeu);
      i = reussies = fleurs = 0;
      ceinture = widget.progres.ceinture;
      touches.clear();
      poses.clear();
      fini = rate = cache = bilan = false;
      secoue = null;
    });
    _poser();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(title: FittedBox(fit: BoxFit.scaleDown, child: Text(jeu.nom)), actions: [if (!bilan && (jeu.consigne != null || q.clip != null)) IconButton.filled(key: const Key('reecouter'), tooltip: 'Réécouter', style: IconButton.styleFrom(backgroundColor: Couleurs.orange), icon: const Icon(Icons.volume_up_rounded, color: Colors.white), onPressed: () => _poser(consigne: q.clip == null)), const SizedBox(width: 10)]),
        body: SafeArea(child: bilan ? _bilan() : _question()),
      );

  Widget _question() {
    final couleur = _couleurs[jeu.marche];
    final devant = Column(mainAxisSize: MainAxisSize.min, children: [
      Text(jeu == JeuMots.chasse ? 'Touche les ${q.justes.length} mots où tu entends « ${q.montre} ».' : jeu.regle, textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
      const SizedBox(height: 12),
      if (q.image case final im?) Image.asset(im, height: 130, fit: BoxFit.contain, excludeFromSemantics: true),
      if (jeu == JeuMots.chasse)
        Text(q.montre!, style: _titre.copyWith(fontSize: 64, color: couleur))
      else if (q.montre case final t?)
        AnimatedOpacity(
          opacity: jeu == JeuMots.eclair && cache && !fini ? 0 : 1,
          duration: const Duration(milliseconds: 120),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), border: Border.all(color: couleur, width: 3)),
            child: jeu.marche == 2 ? Text(fini && jeu == JeuMots.manque ? q.reponse! : t, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 25, height: 1.35)) : FittedBox(child: Text(t, style: _titre.copyWith(fontSize: 46))),
          ),
        ),
      if (q.montre == null && q.image == null && q.ordre.isEmpty && q.images.isEmpty && q.clip != null)
        IconButton.filled(tooltip: 'Écouter', style: IconButton.styleFrom(backgroundColor: couleur, minimumSize: const Size(120, 120)), icon: const Icon(Icons.hearing_rounded, size: 66, color: Colors.white), onPressed: _poser),
      if (q.ordre.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(top: 10),
          child: Wrap(alignment: WrapAlignment.center, crossAxisAlignment: WrapCrossAlignment.center, spacing: 6, runSpacing: 8, children: [
            if (jeu == JeuMots.train) Icon(Icons.train_rounded, size: 52, color: couleur),
            for (final (n, w) in q.ordre.indexed)
              Container(
                constraints: const BoxConstraints(minWidth: 62, minHeight: 54),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(color: n < poses.length ? couleur : Colors.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: couleur, width: 2.5)),
                child: Text(n < poses.length ? w : ' ', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 26, color: Colors.white)),
              ),
          ]),
        ),
    ]);
    final reponses = q.ordre.isNotEmpty
        ? Wrap(alignment: WrapAlignment.center, spacing: 10, runSpacing: 10, children: [
            for (final (n, w) in q.pieces.indexed) Visibility.maintain(visible: !poses.contains(n), child: _Tuile(cle: 'piece-$n', texte: w, couleur: couleur, secoue: secoue == n && !fini, onTap: () => _accrocher(n))),
          ])
        : q.images.isNotEmpty
            ? LayoutBuilder(builder: (context, c) {
                final large = min(jeu == JeuMots.livre ? 170.0 : 210.0, (c.maxWidth - 14) / 2);
                return Center(heightFactor: 1, child: SizedBox(width: large * 2 + 14.5, child: Wrap(alignment: WrapAlignment.center, spacing: 14, runSpacing: 14, children: [
                  for (final (n, im) in q.images.indexed)
                    _Image(cle: 'choix-$n', image: im, nom: jeu == JeuMots.image && !fini ? 'Image ${n + 1}' : q.choix[n], ecrit: jeu == JeuMots.rime, large: large, livre: jeu == JeuMots.livre, bon: q.justes.contains(n) && touches.contains(n), faux: touches.contains(n) && !q.justes.contains(n), secoue: secoue == n && !fini, onTap: () => _choisir(n)),
                ])));
              })
            : Wrap(alignment: WrapAlignment.center, spacing: 12, runSpacing: 12, children: [
                for (final (n, w) in q.choix.indexed)
                  AnimatedOpacity(opacity: jeu == JeuMots.eclair && !cache ? .25 : 1, duration: const Duration(milliseconds: 150), child: _Tuile(cle: 'choix-$n', texte: w, couleur: touches.contains(n) ? (q.justes.contains(n) ? Couleurs.vert : const Color(0xFFB9B2A6)) : couleur, secoue: secoue == n && !fini, onTap: () => _choisir(n))),
              ]);
    final suite = fini
        ? Column(mainAxisSize: MainAxisSize.min, children: [
            Text(q.reponse == null || jeu == JeuMots.manque ? 'Oui\u00a0!' : 'Oui\u00a0! ${q.reponse}', key: const Key('bonne-reponse'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 21, color: const Color(0xFF1F7A45))),
            const SizedBox(height: 8),
            GrosBouton(key: const Key('question-suivante'), texte: i + 1 < questions.length ? 'La suite' : 'J\'ai fini\u00a0!', icone: Icons.arrow_forward_rounded, couleur: Couleurs.vert, onTap: _suivante),
          ])
        : const SizedBox(height: 74);
    return LayoutBuilder(builder: (context, place) {
      final couche = place.maxWidth > place.maxHeight * 1.1 && place.maxWidth > 700;
      // sur une grande tablette, tout le jeu grandit
      final k = (MediaQuery.sizeOf(context).shortestSide / 600).clamp(1.0, 1.4);
      Widget defile(Widget w) => Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(vertical: 12),
              child: k == 1 ? w : LayoutBuilder(builder: (_, c) => FittedBox(child: SizedBox(width: c.maxWidth / k, child: Center(heightFactor: 1, child: w)))),
            ),
          );
      return Padding(
        padding: const EdgeInsets.fromLTRB(18, 4, 18, 14),
        child: Column(children: [
          Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 760), child: ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: (i + (fini ? 1 : 0)) / questions.length, minHeight: 12, color: Couleurs.or, backgroundColor: const Color(0xFFEFDFC2))))),
          Expanded(
            child: couche
                ? Row(children: [Expanded(child: defile(devant)), const SizedBox(width: 26), Expanded(child: defile(reponses))])
                : defile(ConstrainedBox(constraints: const BoxConstraints(maxWidth: 640), child: Column(children: [devant, const SizedBox(height: 22), reponses]))),
          ),
          ConstrainedBox(constraints: const BoxConstraints(maxWidth: 640), child: suite),
        ]),
      );
    });
  }

  Widget _bilan() {
    final n = questions.length, change = widget.progres.ceinture > ceinture;
    return Stack(children: [
      const Positioned.fill(child: IgnorePointer(child: Confettis())),
      Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(22),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Renardeau(reussies * 2 >= n ? 'applaudit' : 'lecture', hauteur: 190, perso: 'riko'),
              const SizedBox(height: 10),
              Text(reussies == n ? 'Tout juste\u00a0!' : 'Bien joué\u00a0!', style: Theme.of(context).textTheme.headlineLarge),
              const SizedBox(height: 6),
              Etoiles(reussies == n ? 3 : (reussies * 2 >= n ? 2 : 1), taille: 48),
              const SizedBox(height: 6),
              Text('$reussies sur $n du premier coup', key: const Key('bilan-mots'), style: Theme.of(context).textTheme.titleLarge),
              if (fleurs > 0) Text('$fleurs nouvelle${fleurs > 1 ? 's' : ''} fleur${fleurs > 1 ? 's' : ''} dans ton jardin\u00a0!', style: Theme.of(context).textTheme.titleMedium),
              if (change) Text('Tu passes ceinture ${JardinDesMots.ceintures[widget.progres.ceinture].$1}\u00a0!', style: _titre.copyWith(fontSize: 20, color: const Color(0xFFB4540B))),
              const SizedBox(height: 18),
              GrosBouton(key: const Key('rejouer-mots'), texte: 'Encore une partie', icone: Icons.replay_rounded, onTap: _rejouer),
              GrosBouton(key: const Key('autre-jeu'), texte: 'Un autre jeu', icone: Icons.extension_rounded, couleur: Couleurs.sapin, onTap: () => Navigator.of(context).pop()),
            ]),
          ),
        ),
      ),
    ]);
  }
}

/// Un petit « non » de la tête.
class _Secousse extends StatelessWidget {
  const _Secousse({required this.active, required this.child});
  final bool active;
  final Widget child;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        key: ValueKey(active),
        tween: Tween(begin: 0, end: active && Anim.permises(context) ? 1 : 0),
        duration: const Duration(milliseconds: 420),
        builder: (_, t, w) => Transform.translate(offset: Offset(sin(t * pi * 5) * 9 * (1 - t), 0), child: w),
        child: child,
      );
}

class _Tuile extends StatelessWidget {
  const _Tuile({required this.cle, required this.texte, required this.couleur, required this.secoue, required this.onTap});
  final String cle, texte;
  final Color couleur;
  final bool secoue;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => _Secousse(
        active: secoue,
        child: FilledButton(
          key: Key(cle),
          style: FilledButton.styleFrom(backgroundColor: couleur, foregroundColor: Colors.white, minimumSize: const Size(76, 62), padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8), textStyle: _titre.copyWith(fontSize: 26)),
          onPressed: onTap,
          child: Text(texte),
        ),
      );
}

class _Image extends StatelessWidget {
  const _Image({required this.cle, required this.image, required this.nom, required this.ecrit, required this.large, required this.livre, required this.bon, required this.faux, required this.secoue, required this.onTap});
  final String cle, image, nom;
  final double large;

  /// Le mot sous l'image ; une couverture de livre.
  final bool ecrit, livre, bon, faux, secoue;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => _Secousse(
        active: secoue,
        child: Semantics(
          button: true,
          label: nom,
          excludeSemantics: true,
          child: GestureDetector(
            key: Key(cle),
            onTap: onTap,
            child: Opacity(
              opacity: faux ? .4 : 1,
              child: Container(
                width: large,
                padding: EdgeInsets.all(livre ? 6 : 10),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: bon ? Couleurs.vert : const Color(0xFFEFDFC2), width: bon ? 5 : 3)),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  AspectRatio(aspectRatio: livre ? 3 / 4 : 1.25, child: Image.asset(image, fit: livre ? BoxFit.cover : BoxFit.contain)),
                  if (ecrit) FittedBox(child: Text(nom, style: _titre.copyWith(fontSize: 24))),
                ]),
              ),
            ),
          ),
        ),
      );
}
