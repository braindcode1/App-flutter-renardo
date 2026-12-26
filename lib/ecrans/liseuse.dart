import 'dart:async';
import 'dart:math';
import 'dart:typed_data';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

import '../app/theme.dart';
import '../data/jeux_mots.dart';
import '../data/bibliotheque.dart';
import '../data/contenu.dart';
import '../data/lecture.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/feuilleter.dart';
import '../widgets/geste.dart';
import '../widgets/livre_riko.dart';
import '../widgets/voix.dart';
import 'fin_livre.dart';

const _nuit = Color(0xFF2B211E), _creme = Color(0xFFFFEFD2), _pastille = Color(0xFF463A35);
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);

/// La liseuse : les pages du livre se tournent avec le doigt, et chacune se raconte. Une chanson s'écrit en couleur au
/// rythme de la musique. Rien n'écoute l'enfant : quand il chante ou lit tout seul, c'est pour le plaisir.
class EcranLiseuse extends StatefulWidget {
  const EcranLiseuse({super.key, required this.livre, required this.biblio, required this.contenu, required this.progres, this.debut = 0, this.ouvert});
  final LivreRiko livre;
  final Bibliotheque biblio;
  final Contenu contenu;
  final Progres progres;
  final int debut;

  /// Un livre déjà ouvert (relire, ou les essais).
  final LivreOuvert? ouvert;

  static Future<void> ouvrir(BuildContext context, {required LivreRiko livre, required Bibliotheque biblio, required Contenu contenu, required Progres progres}) => Navigator.of(context).push(MaterialPageRoute<void>(
        fullscreenDialog: true,
        builder: (_) => EcranLiseuse(livre: livre, biblio: biblio, contenu: contenu, progres: progres, debut: progres.livresEnCours[livre.id] ?? 0),
      ));

  @override
  State<EcranLiseuse> createState() => _EcranLiseuseState();
}

class _EcranLiseuseState extends State<EcranLiseuse> with SingleTickerProviderStateMixin {
  LivreRiko get l => widget.livre;
  Progres get p => widget.progres;
  late LivreOuvert? o = widget.ouvert;
  double avance = 0;
  bool rate = false;
  late final ou = ValueNotifier(widget.debut);

  /// Le son des pages, gardé d'un livre à l'autre.
  static bool son = true;
  bool pause = false, seul = false, geste = false;
  static const _vuGeste = 'livres_geste_v1';
  final String? _musique = Musique.instance.piste;

  AudioPlayer? _lecteur;
  final _abonnements = <StreamSubscription<Object?>>[];

  /// L'heure de la chanson, en millisecondes : celle du lecteur, complétée entre deux nouvelles.
  final temps = ValueNotifier(0);
  final _chrono = Stopwatch();
  int _base = 0, _tour = 0;
  late final Ticker _battement = createTicker((_) => _battre());

  @override
  void initState() {
    super.initState();
    ou.addListener(_page);
    unawaited(Musique.instance.changer(null));
    o == null ? unawaited(_telecharger()) : _pret();
  }

  @override
  void dispose() {
    ou.dispose();
    _battement.dispose();
    temps.dispose();
    for (final a in _abonnements) {
      unawaited(a.cancel());
    }
    if (_lecteur case final x?) unawaited(x.dispose());
    scheduleMicrotask(Voix.instance.arreter);
    unawaited(Musique.instance.changer(_musique));
    super.dispose();
  }

  Future<void> _telecharger() async {
    setState(() {
      rate = false;
      avance = 0;
    });
    try {
      final x = await widget.biblio.ouvrir(l, avance: (v) => mounted ? setState(() => avance = v) : null, annule: () => !mounted);
      if (!mounted) return;
      if (ou.value >= x.pages.length) ou.value = 0;
      setState(() => o = x);
      _pret();
    } catch (_) {
      if (mounted) setState(() => rate = true);
    }
  }

  void _pret() {
    // la toute première fois, Riko montre comment tourner la page
    if (!(p.prefs.getBool(_vuGeste) ?? false)) {
      geste = true;
      unawaited(Voix.instance.direClip('livres-geste-tourner'));
    } else {
      unawaited(_jouer());
    }
  }

  void _finGeste() {
    if (!geste) return;
    setState(() => geste = false);
    unawaited(p.prefs.setBool(_vuGeste, true));
    unawaited(Voix.instance.arreter());
  }

  void _page() {
    if (o == null) return;
    final etait = geste;
    _finGeste();
    setState(() => pause = false);
    unawaited(p.garderPage(l.id, ou.value));
    if (!etait || son) unawaited(_jouer());
  }

  PageLivre get _ici => o!.pages[ou.value.clamp(0, o!.pages.length - 1)];

  Future<void> _taire() async {
    _tour++;
    _battement.stop();
    _chrono
      ..stop()
      ..reset();
    _base = 0;
    temps.value = 0;
    try {
      await _lecteur?.stop();
    } catch (_) {}
  }

  /// Raconte (ou chante) la page ouverte.
  Future<void> _jouer() async {
    await _taire();
    final page = _ici, moi = _tour;
    if (!mounted || !son) return;
    if (page.son == null) {
      // une chanson sans voix : les paroles avancent quand même, à chanter soi-même
      if (page.chant.isNotEmpty) _partir();
      return;
    }
    if (!Voix.disponible) return;
    try {
      await Voix.instance.arreter();
      if (_lecteur == null) {
        await Voix.melanger();
        final x = _lecteur = AudioPlayer(playerId: 'liseuse');
        _abonnements
          ..add(x.onPositionChanged.listen((d) {
            _base = d.inMilliseconds;
            _chrono.reset();
          }))
          ..add(x.onPlayerComplete.listen((_) => _fini()));
      }
      if (moi != _tour) return;
      await _lecteur!.play(BytesSource(Uint8List.fromList(page.son!), mimeType: 'audio/mpeg'), volume: seul && page.chant.isNotEmpty ? .22 : 1);
      if (moi == _tour && mounted && page.chant.isNotEmpty) _partir();
    } catch (_) {
      // page sans son sur cet appareil : elle se lit
    }
  }

  void _partir() {
    _chrono.start();
    if (!_battement.isActive) unawaited(_battement.start());
  }

  void _battre() {
    temps.value = _base + _chrono.elapsedMilliseconds;
    final c = _ici.chant;
    if (_ici.son == null && c.isNotEmpty && temps.value > c.last.debut + c.last.duree + 700) _fini();
  }

  void _fini() {
    if (!mounted) return;
    _battement.stop();
    _chrono.stop();
    // une chanson continue toute seule ; une histoire attend que l'enfant tourne la page
    if (_ici.chant.isNotEmpty && ou.value < o!.pages.length - 1) ou.value++;
  }

  void _pauser() {
    setState(() => pause = !pause);
    pause ? _chrono.stop() : _chrono.start();
    unawaited((pause ? _lecteur?.pause() : _lecteur?.resume())?.catchError((Object _) {}));
  }

  void _seul() {
    setState(() => seul = !seul);
    unawaited(_lecteur?.setVolume(seul ? .22 : 1).catchError((Object _) {}));
  }

  void _son() {
    setState(() => son = !son);
    son ? unawaited(_jouer()) : unawaited(_taire());
  }

  void _terminer() {
    unawaited(_taire());
    unawaited(Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranFinLivre(livre: l, ouvert: o!, biblio: widget.biblio, contenu: widget.contenu, progres: p))));
  }

  Future<void> _feuille(Widget w) async {
    final jouait = _ici.chant.isNotEmpty && !pause;
    if (jouait) _pauser();
    if (!jouait) await _taire();
    if (!mounted) return;
    await showModalBottomSheet<void>(context: context, isScrollControlled: true, backgroundColor: Couleurs.creme, constraints: const BoxConstraints(maxWidth: 720), builder: (_) => w);
    await Voix.instance.arreter();
    if (mounted && jouait && pause) _pauser();
  }

  Widget _rond(String cle, String mot, IconData icone, VoidCallback? onTap, {Color fond = _pastille, Color encre = Colors.white, double taille = 50}) => IconButton.filled(
        key: Key(cle),
        tooltip: mot,
        style: IconButton.styleFrom(backgroundColor: fond, foregroundColor: encre, disabledBackgroundColor: _pastille.withValues(alpha: .4), minimumSize: Size(taille, taille)),
        icon: Icon(icone, size: taille * .54),
        onPressed: onTap,
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        body: SafeArea(child: o == null ? _attente() : _livre(o!)),
      );

  Widget _attente() => Stack(children: [
        Positioned(left: 12, top: 10, child: _rond('fermer-livre', 'Fermer', Icons.close_rounded, () => Navigator.of(context).pop())),
        Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(28),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              CouvertureLivre(l, largeur: 190),
              const SizedBox(height: 26),
              Text(rate ? 'Ce livre ne peut pas venir sans Internet.' : 'Ton livre arrive…', key: const Key('livre-arrive'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 24)),
              const SizedBox(height: 14),
              if (rate) ...[
                Text('Demande à un adulte. Les livres déjà téléchargés, eux, s\'ouvrent partout.', textAlign: TextAlign.center, style: _titre.copyWith(fontFamily: 'Nunito', fontSize: 16)),
                const SizedBox(height: 16),
                SizedBox(width: 260, child: GrosBouton(key: const Key('recommencer-livre'), texte: 'Recommencer', icone: Icons.refresh_rounded, onTap: () => unawaited(_telecharger()))),
              ] else
                SizedBox(width: 260, child: ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: avance == 0 ? null : avance, minHeight: 14, color: Couleurs.or, backgroundColor: _pastille))),
            ]),
          ),
        ),
      ]);

  Widget _livre(LivreOuvert o) {
    final n = ou.value.clamp(0, o.pages.length - 1), page = o.pages[n], chante = page.chant.isNotEmpty, dernier = n == o.pages.length - 1;
    final entete = Padding(
      padding: const EdgeInsets.fromLTRB(12, 8, 12, 6),
      child: Row(children: [
        _rond('fermer-livre', 'Fermer', Icons.close_rounded, () => Navigator.of(context).pop()),
        const SizedBox(width: 12),
        Expanded(child: Text(l.titre, maxLines: 2, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 18))),
        const SizedBox(width: 8),
        _rond('son-livre', son ? 'Couper la voix' : 'Écouter la page', son ? Icons.volume_up_rounded : Icons.volume_off_rounded, _son, fond: son ? Couleurs.orange : _pastille),
        const SizedBox(width: 8),
        ListenableBuilder(
          listenable: p,
          builder: (_, _) {
            final aime = p.livresAimes.contains(l.id);
            return _rond('aimer', aime ? 'Enlever de mes favoris' : 'Mettre dans mes favoris', aime ? Icons.favorite_rounded : Icons.favorite_border_rounded, () => unawaited(p.aimerLivre(l.id)), encre: aime ? const Color(0xFFFF6B8F) : Colors.white);
          },
        ),
      ]),
    );
    final couleur = couleurHex(widget.biblio.rayon(l).couleur);
    final pages = Stack(alignment: Alignment.center, children: [
      Positioned.fill(
        child: Feuilleter(
          ou: ou,
          total: o.pages.length,
          debut: n,
          marge: 10,
          format: const Size(900, 1200),
          apres: _terminer,
          page: (i) => Semantics(
            label: 'Page ${i + 1}. ${o.pages[i].texte}',
            image: true,
            child: Stack(fit: StackFit.expand, children: [
              Image.memory(o.pages[i].image, fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true),
              if (o.pages[i].chant.isNotEmpty && i == n) CustomPaint(painter: Chant(o.pages[i].chant, temps, couleur)),
            ]),
          ),
        ),
      ),
      if (geste)
        Positioned.fill(
          child: GestureDetector(
            key: const Key('geste-livre'),
            // le doigt qui glisse tourne déjà la page
            onTap: () {
              _finGeste();
              unawaited(_jouer());
            },
            onHorizontalDragEnd: (d) => (d.primaryVelocity ?? 0) < 0 && !dernier ? ou.value = n + 1 : null,
            child: ColoredBox(
              color: const Color(0x99000000),
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                const MainQuiMontre(Geste.glisserCote),
                Padding(padding: const EdgeInsets.symmetric(horizontal: 26), child: Text('Pour tourner la page, glisse ton doigt vers la gauche. Comme avec un vrai livre\u00a0!', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 21))),
              ]),
            ),
          ),
        ),
    ]);
    final lisible = Syllabes.mots(page.texte).isNotEmpty;
    Widget aide(String cle, IconData icone, String texte, VoidCallback onTap) => FilledButton.icon(
          key: Key(cle),
          style: FilledButton.styleFrom(backgroundColor: _pastille, foregroundColor: _creme, minimumSize: const Size(48, 46), padding: const EdgeInsets.symmetric(horizontal: 16), textStyle: _titre.copyWith(fontSize: 16)),
          icon: Icon(icone, size: 22),
          label: Text(texte),
          onPressed: onTap,
        );
    final commandes = Column(mainAxisSize: MainAxisSize.min, children: [
      if (chante)
        Padding(
          padding: const EdgeInsets.fromLTRB(14, 6, 14, 2),
          child: Row(children: [
            Expanded(child: _Commande(cle: 'pause-chanson', icone: pause ? Icons.play_arrow_rounded : Icons.pause_rounded, texte: pause ? 'Reprendre' : 'Pause', fond: couleur, onTap: _pauser)),
            const SizedBox(width: 10),
            Expanded(child: _Commande(cle: 'chanter-seul', icone: seul ? Icons.check_rounded : Icons.mic_external_on_rounded, texte: 'Je chante seul', fond: seul ? Couleurs.vert : _pastille, onTap: _seul)),
          ]),
        )
      else
        Padding(
          padding: const EdgeInsets.fromLTRB(14, 6, 14, 2),
          child: Wrap(alignment: WrapAlignment.center, crossAxisAlignment: WrapCrossAlignment.center, spacing: 10, runSpacing: 6, children: [
            if (n == 0) Text('Glisse ton doigt pour tourner la page', style: _titre.copyWith(fontSize: 15.5, color: _creme)),
            if (lisible && n > 0) aide('mots-de-la-page', Icons.text_fields_rounded, 'Lire les mots', () => unawaited(_feuille(FeuilleMots(texte: page.texte, biblio: widget.biblio)))),
            if (o.mots.isNotEmpty) aide('aide-du-prof', Icons.support_agent_rounded, 'Aide', () => unawaited(_feuille(FeuilleAide(livre: o)))),
          ]),
        ),
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
        child: ClipRRect(borderRadius: BorderRadius.circular(5), child: LinearProgressIndicator(value: (n + 1) / o.pages.length, minHeight: 8, color: Couleurs.or, backgroundColor: _pastille)),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(14, 8, 14, 10),
        child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          _rond('page-avant', 'Page d\'avant', Icons.arrow_back_rounded, n == 0 ? null : () => ou.value = n - 1, taille: 60),
          Flexible(child: FittedBox(child: Text('Page ${n + 1} sur ${o.pages.length}', key: const Key('numero-page'), style: _titre.copyWith(fontSize: 19)))),
          _rond('page-apres', dernier ? 'Finir le livre' : 'Page d\'après', dernier ? Icons.check_rounded : Icons.arrow_forward_rounded, dernier ? _terminer : () => ou.value = n + 1, fond: Couleurs.or, encre: Couleurs.encre, taille: 60),
        ]),
      ),
    ]);
    return LayoutBuilder(
      builder: (context, c) => c.maxWidth > c.maxHeight * 1.1
          // tablette ou téléphone couché : le livre prend toute la hauteur, les boutons passent à côté
          ? Row(children: [
              Expanded(flex: 3, child: Padding(padding: const EdgeInsets.symmetric(vertical: 10), child: pages)),
              SizedBox(width: max(300, c.maxWidth * .34), child: LayoutBuilder(builder: (context, d) => SingleChildScrollView(child: ConstrainedBox(constraints: BoxConstraints(minHeight: d.maxHeight), child: Column(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [entete, commandes]))))),
            ])
          : Column(children: [
              entete,
              Expanded(child: pages),
              ConstrainedBox(constraints: const BoxConstraints(maxWidth: 760), child: commandes),
            ]),
    );
  }
}

class _Commande extends StatelessWidget {
  const _Commande({required this.cle, required this.icone, required this.texte, required this.fond, required this.onTap});
  final String cle, texte;
  final IconData icone;
  final Color fond;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => FilledButton(
        key: Key(cle),
        style: FilledButton.styleFrom(backgroundColor: fond, foregroundColor: Colors.white, minimumSize: const Size(48, 54), padding: const EdgeInsets.symmetric(horizontal: 10)),
        onPressed: onTap,
        child: FittedBox(child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(icone, size: 26), const SizedBox(width: 8), Text(texte)])),
      );
}

/// Les paroles qui s'allument : ce qui est chanté garde une couleur douce, la syllabe du moment est jaune.
class Chant extends CustomPainter {
  Chant(this.chant, this.temps, this.couleur) : super(repaint: temps);
  final List<Syllabe> chant;
  final ValueNotifier<int> temps;
  final Color couleur;

  /// Le rang de la syllabe chantée à [ms], ou -1.
  static int rang(List<Syllabe> c, int ms) => c.lastIndexWhere((s) => s.debut <= ms);

  @override
  void paint(Canvas canvas, Size s) {
    final n = rang(chant, temps.value);
    if (n < 0) return;
    // un seul dessin pour tout ce qui est déjà chanté : deux syllabes voisines ne se superposent pas
    Path marque(Iterable<Syllabe> l) {
      final p = Path();
      for (final x in l) {
        p.addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x.x * s.width, x.y * s.height, x.l * s.width, x.h * s.height).inflate(s.width * .006), Radius.circular(s.width * .012)));
      }
      return p;
    }

    final ici = marque([chant[n]]);
    Paint encre(Color c) => Paint()
      ..blendMode = BlendMode.multiply
      ..color = c;
    canvas
      ..drawPath(Path.combine(PathOperation.difference, marque(chant.take(n)), ici), encre(Color.lerp(couleur, Colors.white, .72)!))
      ..drawPath(ici, encre(const Color(0xFFFFC93C)));
  }

  @override
  bool shouldRepaint(Chant o) => o.chant != chant;
}

/// « Lire les mots » : le texte de la page en grand, ses syllabes en deux couleurs, ses lettres muettes en gris.
/// On touche un mot, et Riko le découpe.
class FeuilleMots extends StatefulWidget {
  const FeuilleMots({super.key, required this.texte, required this.biblio});
  final String texte;
  final Bibliotheque biblio;
  @override
  State<FeuilleMots> createState() => _FeuilleMotsState();
}

class _FeuilleMotsState extends State<FeuilleMots> {
  String? mot;
  static const _deux = [Couleurs.bleu, Color(0xFFC0392B)], _muet = Color(0xFF7B8494);

  List<InlineSpan> _syllabes(String m) {
    var k = 0;
    return [for (final b in Syllabes.couper(m)) TextSpan(text: b.texte, style: TextStyle(color: b.muet ? _muet : _deux[k++ % 2]))];
  }

  void _toucher(String m) {
    setState(() => mot = m);
    unawaited(Voix.instance.direSuite(voixDuMot(m, widget.biblio.mots, (c) => Voix.instance.phrase(c) != null)));
  }

  @override
  Widget build(BuildContext context) {
    final m = mot, dit = m == null ? const <String>[] : voixDuMot(m, widget.biblio.mots, (c) => Voix.instance.phrase(c) != null);
    return SafeArea(
      child: ConstrainedBox(
        constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .8),
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 18, 20, 20),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Container(
              constraints: const BoxConstraints(minHeight: 92),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), border: Border.all(color: Couleurs.or, width: 3)),
              child: m == null
                  ? Center(child: Text('Touche un mot, et je te montre ses syllabes.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge))
                  : Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                      if (dit.isNotEmpty) IconButton.filled(tooltip: 'Écouter le mot', style: IconButton.styleFrom(backgroundColor: Couleurs.orange, minimumSize: const Size(52, 52)), icon: const Icon(Icons.volume_up_rounded, size: 28, color: Colors.white), onPressed: () => _toucher(m)),
                      Flexible(
                        child: Wrap(key: const Key('mot-decoupe'), alignment: WrapAlignment.center, spacing: 6, runSpacing: 6, children: [
                          for (final (i, w) in Syllabes.wagons(m).indexed)
                            Entree(
                              key: ValueKey('$m$i'),
                              ordre: i * 3,
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                                decoration: BoxDecoration(color: _deux[i % 2], borderRadius: BorderRadius.circular(14)),
                                child: Text(w, style: _titre.copyWith(fontSize: 30)),
                              ),
                            ),
                        ]),
                      ),
                    ]),
            ),
            const SizedBox(height: 16),
            Text.rich(
              TextSpan(children: [
                for (final (t, estMot) in Syllabes.decouper(widget.texte.replaceAll(RegExp(r'([!?])\.'), r'$1').replaceAllMapped(RegExp(r'([!?…])\.'), (x) => x[1]!).replaceAll(' / ', '\n')))
                  if (estMot)
                    WidgetSpan(
                      alignment: PlaceholderAlignment.baseline,
                      baseline: TextBaseline.alphabetic,
                      child: GestureDetector(
                        onTap: () => _toucher(t),
                        child: DecoratedBox(
                          decoration: BoxDecoration(color: t == m ? const Color(0xFFFFE28A) : null, borderRadius: BorderRadius.circular(8)),
                          child: Padding(padding: const EdgeInsets.symmetric(horizontal: 2), child: Text.rich(TextSpan(children: _syllabes(t)), style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 27, height: 1.6))),
                        ),
                      ),
                    )
                  else
                    TextSpan(text: t),
              ]),
              style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 27, height: 1.6, color: Couleurs.encre),
            ),
          ]),
        ),
      ),
    );
  }
}

/// « Aide » : le prof redonne chaque mot du livre, comment il se dit, et ce qu'il veut dire.
class FeuilleAide extends StatefulWidget {
  const FeuilleAide({super.key, required this.livre});
  final LivreOuvert livre;
  @override
  State<FeuilleAide> createState() => _FeuilleAideState();
}

class _FeuilleAideState extends State<FeuilleAide> {
  @override
  void initState() {
    super.initState();
    unawaited(Voix.instance.direClip('amis-aide'));
  }

  @override
  Widget build(BuildContext context) => SafeArea(
        child: ConstrainedBox(
          constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .8),
          child: ListView(shrinkWrap: true, padding: const EdgeInsets.fromLTRB(16, 16, 16, 16), children: [
            Row(children: [
              if (widget.livre.prof case final x?) Image.asset('assets/profs/$x.webp', height: 84, errorBuilder: (_, _, _) => const SizedBox.shrink()),
              const SizedBox(width: 12),
              Expanded(child: Text('Un mot oublié\u00a0? ${widget.livre.nomProf ?? 'Ton prof'} te le redit.', style: Theme.of(context).textTheme.headlineSmall)),
            ]),
            const SizedBox(height: 10),
            for (final m in widget.livre.mots)
              ListenableBuilder(
                listenable: Voix.instance,
                builder: (context, _) {
                  final clip = m.clip, dit = clip != null && Voix.instance.existe('', clip: clip);
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Material(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(18),
                        onTap: dit ? () => unawaited(Voix.instance.direClip(clip)) : null,
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Row(children: [
                            Expanded(
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                Text(m.mot, style: Theme.of(context).textTheme.titleLarge),
                                Text('On dit «\u00a0${m.son}\u00a0»', style: const TextStyle(fontWeight: FontWeight.w800, color: Color(0xFFB4540B))),
                                Text(m.sens, style: const TextStyle(fontWeight: FontWeight.w700)),
                              ]),
                            ),
                            if (dit) const Icon(Icons.volume_up_rounded, color: Couleurs.orange, size: 32),
                          ]),
                        ),
                      ),
                    ),
                  );
                },
              ),
          ]),
        ),
      );
}
