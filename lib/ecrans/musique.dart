import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../app/version.dart';
import '../data/contenu.dart';
import '../data/fetes.dart';
import '../data/matieres.dart';
import '../data/musique.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../widgets/choeur.dart';
import 'fiche_jeu.dart';
import 'histoires.dart';

const _nuit = Color(0xFF150C2B), _loge = Color(0xFF2A1B4F), _rouge = Color(0xFFE5202B), _gris = Color(0xFFCFC4EA);
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);
const _texte = TextStyle(fontWeight: FontWeight.w700, color: _gris, height: 1.3, fontSize: 15.5);
const _ombre = [Shadow(blurRadius: 12, color: Color(0xE6000000))];
String _image(String n) => 'assets/images/musique/page-$n.webp';

/// Les jeux de musique : ceux des leçons de musique.
List<Jeu> jeuxDeMusique(Contenu contenu) {
  final m = matieres.firstWhere((m) => m.id == 'musique'), lecons = {for (final a in m.activites(contenu)) a.num};
  return [for (final j in jeux) if (lecons.contains(j.activite)) j];
}

/// « La musique de Riko » : la scène, les clips en grandes vignettes, les paroles pour chanter, puis les jeux de musique.
class EcranMusique extends StatefulWidget {
  const EcranMusique({super.key, required this.contenu, required this.progres, required this.allerA, this.juke});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  /// Donnée dans les tests ; sinon lue dans l'application.
  final Juke? juke;
  @override
  State<EcranMusique> createState() => _EcranMusiqueState();
}

class _EcranMusiqueState extends State<EcranMusique> {
  /// Tout, « ecole », « cantine », « aimes » ou « jeux ».
  String _rayon = 'tout';

  @override
  void initState() {
    super.initState();
    if (widget.juke == null) unawaited(Juke.charger());
  }

  Future<void> _regarder(ClipRiko c) => EcranFilm.ouvrir(context, c.film!, titre: c.titre);

  Future<void> _aimer(ClipRiko c) async {
    await Juke.aimer(widget.progres, c);
    if (mounted) setState(() {});
  }

  void _paroles(ClipRiko c) => unawaited(showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        backgroundColor: _loge,
        showDragHandle: true,
        shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
        builder: (feuille) => DraggableScrollableSheet(
          expand: false,
          initialChildSize: .75,
          maxChildSize: .92,
          builder: (_, d) => ListView(controller: d, padding: const EdgeInsets.fromLTRB(22, 0, 22, 28), children: [
            Text('Chante avec ${c.artiste}', style: _texte),
            Text(c.titre, style: _titre.copyWith(fontSize: 30)),
            const SizedBox(height: 14),
            for (final (i, l) in c.paroles.indexed) Padding(padding: const EdgeInsets.only(bottom: 10), child: Text(l, style: _titre.copyWith(fontSize: 21, fontWeight: FontWeight.w700, color: i.isEven ? Colors.white : Couleurs.or))),
            const SizedBox(height: 12),
            _Rouge(cle: Key('chanter-${c.id}'), icone: Icons.mic_rounded, texte: 'Chanter avec le clip', onTap: () {
              Navigator.of(feuille).pop();
              unawaited(_regarder(c));
            }),
          ]),
        ),
      ));

  void _jouer(Jeu j) => widget.progres.ouvert(j, widget.contenu) ? unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: widget.contenu, progres: widget.progres, versActivites: () => _onglet(1))) : _onglet(2);
  void _onglet(int i) {
    Navigator.of(context).popUntil((r) => r.isFirst);
    widget.allerA(i);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        body: SafeArea(
          bottom: false,
          child: Column(children: [
            const _Enseigne(),
            Expanded(
              child: widget.juke != null
                  ? _page(widget.juke!)
                  : ValueListenableBuilder(valueListenable: Juke.liste, builder: (_, j, _) => j == null ? const Center(child: CircularProgressIndicator(color: _rouge)) : _page(j)),
            ),
          ]),
        ),
      );

  Widget _page(Juke j) => ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final aimes = Juke.aimes(widget.progres), jeuxM = jeuxDeMusique(widget.contenu);
          final clips = [for (final c in j.prets) if (_rayon == 'tout' || _rayon == c.rayon || (_rayon == 'aimes' && aimes.contains(c.id))) c];
          final suite = _rayon == 'tout';
          // Sur la scène : le clip de la fête ou de la saison, sinon la chanson de l'école.
          final chant = Chanson.nomDe(widget.progres.feteDuJour), vedette = j.prets.where((c) => c.id == chant).firstOrNull ?? j.prets.firstOrNull;
          return LayoutBuilder(builder: (context, l) {
            final large = l.maxWidth >= 720, marge = large ? ((l.maxWidth - 1040) / 2).clamp(24, double.infinity).toDouble() : 16.0, colonnes = large ? 2 : 1, utile = l.maxWidth - 2 * marge;
            Widget grille(List<Widget> x) => Wrap(spacing: 18, runSpacing: 22, children: [for (final w in x) SizedBox(width: (utile - 18 * (colonnes - 1)) / colonnes, child: w)]);
            return ListView(key: const Key('page-musique'), padding: const EdgeInsets.only(bottom: 36), children: [
              if (suite && vedette != null) _Scene(clip: vedette, regarder: () => unawaited(_regarder(vedette))),
              _Rayons(choisi: _rayon, marge: marge, choisir: (r) => setState(() => _rayon = r)),
              if (_rayon != 'jeux')
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: marge),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(_rayon == 'aimes' ? 'Mes clips préférés' : 'Les clips de Riko', style: _titre.copyWith(fontSize: 25)),
                    const SizedBox(height: 12),
                    if (clips.isEmpty) const Text('Touche le cœur d\'un clip pour le ranger ici.', style: _texte),
                    grille([
                      for (final c in clips) _CarteClip(clip: c, aime: aimes.contains(c.id), regarder: () => unawaited(_regarder(c)), aimer: () => unawaited(_aimer(c)), paroles: () => _paroles(c)),
                      if (suite) _Bientot(j.enRepetition.firstOrNull),
                    ]),
                  ]),
                ),
              if (suite || _rayon == 'jeux') ...[
                const SizedBox(height: 28),
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: marge),
                  child: Column(children: [
                    const _SalleInstruments(),
                    const SizedBox(height: 14),
                    LayoutBuilder(builder: (_, c) {
                      final n = c.maxWidth >= 720 ? 4 : c.maxWidth >= 500 ? 3 : 2;
                      return Wrap(spacing: 12, runSpacing: 12, children: [for (final x in jeuxM) SizedBox(width: (c.maxWidth - 12 * (n - 1)) / n, child: TuileJeu(jeu: x, ouvert: widget.progres.ouvert(x, widget.contenu), onTap: () => _jouer(x)))]);
                    }),
                  ]),
                ),
              ],
            ]);
          });
        },
      );
}

/// Le haut de la page : retour, le bouton rouge et le nom.
class _Enseigne extends StatelessWidget {
  const _Enseigne();
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(8, 6, 16, 8),
        child: Row(children: [
          IconButton(key: const Key('quitter-musique'), tooltip: 'Retour', constraints: const BoxConstraints(minWidth: 48, minHeight: 48), color: Colors.white, icon: const Icon(Icons.arrow_back_rounded, size: 28), onPressed: () => Navigator.of(context).maybePop()),
          const SizedBox(width: 4),
          Container(padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3), decoration: BoxDecoration(color: _rouge, borderRadius: BorderRadius.circular(12)), child: const Icon(Icons.music_note_rounded, color: Colors.white, size: 26)),
          const SizedBox(width: 10),
          Expanded(child: Text('La musique de Riko', maxLines: 1, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 24))),
        ]),
      );
}

/// La scène de la forêt, avec le clip du moment.
class _Scene extends StatelessWidget {
  const _Scene({required this.clip, required this.regarder});
  final ClipRiko clip;
  final VoidCallback regarder;
  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(child: Image.asset(_image('scene-concert'), fit: BoxFit.cover, excludeFromSemantics: true)),
        const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x00150C2B), Color(0x00150C2B), _nuit], stops: [0, .72, 1])))),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 18, 16, 18),
          child: Column(children: [
            Text('En concert ce soir', style: _titre.copyWith(fontSize: 17, color: Couleurs.or, shadows: _ombre)),
            Text(clip.titre, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 34, shadows: _ombre)),
            const SizedBox(height: 4),
            SizedBox(
              height: 190,
              child: Row(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.end, children: [
                for (final (f, h) in const [('eleves/lina', 160.0), ('profs/riko', 188.0), ('eleves/noe', 160.0)]) Padding(padding: const EdgeInsets.symmetric(horizontal: 8), child: Image.asset('assets/$f.webp', height: h, excludeFromSemantics: true)),
              ]),
            ),
            const SizedBox(height: 14),
            _Rouge(cle: const Key('ecouter-clip'), icone: Icons.play_arrow_rounded, texte: 'Écouter le clip', onTap: regarder),
          ]),
        ),
      ]);
}

class _Rouge extends StatelessWidget {
  const _Rouge({required this.cle, required this.icone, required this.texte, required this.onTap});
  final Key cle;
  final IconData icone;
  final String texte;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => FilledButton.icon(
        key: cle,
        style: FilledButton.styleFrom(backgroundColor: _rouge, foregroundColor: Colors.white, minimumSize: const Size(220, 60), shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3))),
        onPressed: onTap,
        icon: Icon(icone, size: 34),
        label: Text(texte, style: _titre.copyWith(fontSize: 21)),
      );
}

/// Les rayons, en pastilles à faire glisser.
class _Rayons extends StatelessWidget {
  const _Rayons({required this.choisi, required this.marge, required this.choisir});
  final String choisi;
  final double marge;
  final ValueChanged<String> choisir;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: EdgeInsets.fromLTRB(marge, 12, marge, 16),
        child: Row(children: [
          for (final (id, nom, icone) in const [('tout', 'Tout', Icons.apps_rounded), ('ecole', 'L\'école', Icons.school_rounded), ('cantine', 'La cantine', Icons.restaurant_rounded), ('fetes', 'Les fêtes', Icons.celebration_rounded), ('jeux', 'Les jeux', Icons.piano_rounded), ('aimes', 'J\'aime', Icons.favorite_rounded)])
            Padding(
              padding: const EdgeInsets.only(right: 9),
              child: Semantics(
                selected: id == choisi,
                child: ActionChip(
                  key: Key('rayon-$id'),
                  onPressed: () => choisir(id),
                  avatar: Icon(icone, size: 21, color: id == choisi ? _nuit : Colors.white),
                  label: Text(nom, style: _titre.copyWith(fontSize: 17, color: id == choisi ? _nuit : Colors.white)),
                  backgroundColor: id == choisi ? Colors.white : _loge,
                  side: BorderSide.none,
                  shape: const StadiumBorder(),
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 11),
                ),
              ),
            ),
        ]),
      );
}

/// Un clip : sa grande vignette, sa durée, son titre, le cœur et les paroles.
class _CarteClip extends StatelessWidget {
  const _CarteClip({required this.clip, required this.aime, required this.regarder, required this.aimer, required this.paroles});
  final ClipRiko clip;
  final bool aime;
  final VoidCallback regarder, aimer, paroles;
  @override
  Widget build(BuildContext context) {
    final c = clip;
    Widget dessin(BuildContext _, [Object? _, Object? _]) => Image.asset(c.image, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => Image.asset(_image('scene-concert'), fit: BoxFit.cover, excludeFromSemantics: true));
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Semantics(
        button: true,
        label: 'Regarder le clip ${c.titre}',
        child: GestureDetector(
          key: Key('clip-${c.id}'),
          onTap: regarder,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(22),
            child: AspectRatio(
              aspectRatio: 16 / 9,
              child: Stack(fit: StackFit.expand, children: [
                c.affiche == null || Version.horsLigne ? dessin(context) : Image.network('${c.affiche}', fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: dessin),
                const Positioned(left: 10, bottom: 10, child: CircleAvatar(radius: 31, backgroundColor: Colors.white, child: CircleAvatar(radius: 28, backgroundColor: _rouge, child: Icon(Icons.play_arrow_rounded, size: 45, color: Colors.white)))),
                Positioned(right: 10, bottom: 10, child: Container(padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3), decoration: BoxDecoration(color: const Color(0xD9000000), borderRadius: BorderRadius.circular(9)), child: Text(c.minutes, style: _titre.copyWith(fontSize: 16)))),
              ]),
            ),
          ),
        ),
      ),
      const SizedBox(height: 10),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        CircleAvatar(radius: 25, backgroundColor: switch (c.rayon) { 'cantine' => const Color(0xFFF2A33A), 'fetes' => const Color(0xFF9A5BD6), _ => const Color(0xFF3E9A72) }, child: Icon(switch (c.rayon) { 'cantine' => Icons.restaurant_rounded, 'fetes' => Icons.celebration_rounded, _ => Icons.school_rounded }, color: Colors.white, size: 29)),
        const SizedBox(width: 11),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(c.titre, style: _titre.copyWith(fontSize: 21)), Text(c.artiste, style: _texte)])),
        IconButton(key: Key('aimer-${c.id}'), tooltip: aime ? 'Je n\'aime plus' : 'J\'aime', constraints: const BoxConstraints(minWidth: 50, minHeight: 50), onPressed: aimer, icon: Icon(aime ? Icons.favorite_rounded : Icons.favorite_border_rounded, size: 32, color: aime ? const Color(0xFFFF5C7A) : Colors.white)),
      ]),
      const SizedBox(height: 4),
      Text(c.resume, style: _texte),
      if (c.paroles.isNotEmpty) ...[
        const SizedBox(height: 10),
        FilledButton.icon(
          key: Key('paroles-${c.id}'),
          style: FilledButton.styleFrom(backgroundColor: _loge, foregroundColor: Colors.white, minimumSize: const Size(64, 50), padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10), shape: const StadiumBorder()),
          onPressed: paroles,
          icon: const Icon(Icons.mic_rounded, color: Couleurs.or),
          label: Text('Les paroles, pour chanter', style: _titre.copyWith(fontSize: 17)),
        ),
      ],
    ]);
  }
}

/// Le rideau fermé : un prochain clip arrive.
class _Bientot extends StatelessWidget {
  const _Bientot(this.clip);
  final ClipRiko? clip;
  @override
  Widget build(BuildContext context) => Column(key: const Key('clip-bientot'), crossAxisAlignment: CrossAxisAlignment.start, children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(22),
          child: AspectRatio(
            aspectRatio: 16 / 9,
            child: Stack(fit: StackFit.expand, children: [
              Image.asset(_image('rideau-bientot'), fit: BoxFit.cover, excludeFromSemantics: true),
              Center(child: Text('Bientôt', style: _titre.copyWith(fontSize: 40, shadows: _ombre))),
            ]),
          ),
        ),
        const SizedBox(height: 10),
        Text(clip?.titre ?? 'Un nouveau clip se prépare', style: _titre.copyWith(fontSize: 21)),
        Text(clip?.resume ?? 'Riko et ses amis répètent derrière le rideau.', style: _texte),
      ]);
}

class _SalleInstruments extends StatelessWidget {
  const _SalleInstruments();
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(24),
        child: Stack(alignment: Alignment.bottomLeft, children: [
          Positioned.fill(child: Image.asset(_image('salle-instruments'), fit: BoxFit.cover, alignment: const Alignment(0, -.2), excludeFromSemantics: true)),
          const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x00150C2B), Color(0xE6150C2B)], stops: [.35, 1])))),
          Container(
            width: double.infinity,
            constraints: const BoxConstraints(minHeight: 170),
            alignment: Alignment.bottomLeft,
            padding: const EdgeInsets.all(16),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Les jeux musicaux', style: _titre.copyWith(fontSize: 27, shadows: _ombre)), Text('À toi de jouer !', style: _texte.copyWith(color: Couleurs.or, shadows: _ombre))]),
          ),
        ]),
      );
}

/// Un jeu de la page ([page] : musique ou ia), comme dans la salle de jeux : sa couverture, son icône, son titre et sa petite phrase.
class TuileJeu extends StatelessWidget {
  const TuileJeu({super.key, required this.jeu, required this.ouvert, required this.onTap, this.page = 'musique'});
  final Jeu jeu;
  final String page;
  final bool ouvert;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final echelle = MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.15);
    return Semantics(
      button: true,
      label: ouvert ? jeu.titre : '${jeu.titre}, encore fermé',
      child: Material(
        color: _loge,
        borderRadius: BorderRadius.circular(24),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key('$page-jeu-${jeu.id}'),
          onTap: onTap,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Stack(children: [
              AspectRatio(aspectRatio: 1.12, child: Image.asset(jeu.affiche, fit: BoxFit.cover, alignment: Alignment.topCenter, cacheWidth: 512, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: jeu.couleur))),
              if (!ouvert) const Positioned(right: 9, top: 9, child: CircleAvatar(radius: 17, backgroundColor: _nuit, child: Icon(Icons.lock_rounded, size: 21, color: Couleurs.or))),
              Positioned(
                left: 9,
                bottom: 9,
                child: Container(
                  width: 58,
                  height: 58,
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(17), border: Border.all(color: jeu.couleur, width: 3)),
                  child: Image.asset(jeu.image, fit: BoxFit.contain, cacheWidth: 160, excludeFromSemantics: true, errorBuilder: (_, _, _) => Icon(jeu.icone, color: jeu.couleur)),
                ),
              ),
            ]),
            Container(
              width: double.infinity,
              constraints: const BoxConstraints(minHeight: 92),
              padding: const EdgeInsets.fromLTRB(11, 9, 11, 11),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(jeu.titre, textScaler: echelle, style: _titre.copyWith(fontSize: 16.5)),
                const SizedBox(height: 3),
                Text(jeu.accroche, textScaler: echelle, style: _texte.copyWith(fontSize: 13.5, height: 1.2)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// L'entrée de la musique, sur l'accueil : le tourne-disque de la forêt.
class BoutonMusique extends StatelessWidget {
  const BoutonMusique({super.key, required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'La musique de Riko, les clips et les jeux musicaux',
        child: GestureDetector(
          key: const Key('musique'),
          onTap: onTap,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(30),
            child: Stack(children: [
              Positioned.fill(child: Image.asset(_image('bouton-musique'), fit: BoxFit.cover, alignment: const Alignment(1, .2))),
              const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(colors: [Color(0xE6150C2B), Color(0x66150C2B), Color(0x00150C2B)], stops: [0, .5, .8])))),
              Container(
                constraints: const BoxConstraints(minHeight: 164),
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                alignment: Alignment.centerLeft,
                child: FractionallySizedBox(
                  widthFactor: .62,
                  alignment: Alignment.centerLeft,
                  child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('La musique\nde Riko', style: _titre.copyWith(fontSize: 27, shadows: _ombre)),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.fromLTRB(8, 5, 14, 5),
                      decoration: BoxDecoration(color: _rouge, borderRadius: BorderRadius.circular(30)),
                      child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.play_arrow_rounded, color: Colors.white, size: 28), Flexible(child: Text('Voir les clips', style: _titre.copyWith(fontSize: 17)))]),
                    ),
                  ]),
                ),
              ),
            ]),
          ),
        ),
      );
}
