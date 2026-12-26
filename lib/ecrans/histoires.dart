import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:video_player/video_player.dart';

import '../app/theme.dart';
import '../app/version.dart';
import '../data/contenu.dart';
import '../data/histoires.dart';
import '../data/progres.dart';
import '../data/videos_site.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import '../widgets/video_cours.dart';
import '../widgets/voix.dart';
import '../widgets/mini_jeu_attente.dart';
import 'activite.dart';
import 'aventure.dart';

String _image(String nom) => 'assets/images/histoires/$nom.webp';

/// Une image d'épisode : celle de l'application, sinon celle du site, sinon le livre fermé.
Widget _imageDe(Episode e, String sorte, {BoxFit fit = BoxFit.cover, Alignment alignment = Alignment.center, Color? color}) {
  final nom = switch (sorte) { 'scene' => e.scene, 'teaser' => e.afficheTeaser, _ => e.affiche }, mode = color == null ? null : BlendMode.modulate;
  Widget secours(BuildContext _, Object _, StackTrace? _) => sorte == 'affiche' ? Image.asset(_image('decor-bibliotheque'), fit: fit, color: color, colorBlendMode: mode) : _imageDe(e, 'affiche', fit: fit, alignment: alignment, color: color);
  return switch (e.images[sorte]) {
    final u? when !Version.horsLigne => Image.network('$u', fit: fit, alignment: alignment, color: color, colorBlendMode: mode, errorBuilder: secours),
    _ => Image.asset(_image(nom), fit: fit, alignment: alignment, color: color, colorBlendMode: mode, errorBuilder: secours),
  };
}

/// L'image d'un épisode, pour les autres écrans (la fin d'un livre).
Widget imageEpisode(Episode e) => _imageDe(e, 'affiche', alignment: const Alignment(0, .2));

const _blanc = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.05, shadows: [Shadow(blurRadius: 10, color: Color(0xB3000000))]);
const _nuit = Color(0xFF1B1147);
const _couleurs = {'Terre': Color(0xFF3FA35B), 'Feu': Color(0xFFEF5A2E), 'Eau': Color(0xFF2E9BE6), 'Air': Color(0xFF5CC9C0), 'Éther': Color(0xFF9A6BF0), 'Amour': Color(0xFFF0558B), 'Lumière': Color(0xFFF7B928)};
const _icones = {'Terre': Icons.terrain_rounded, 'Feu': Icons.local_fire_department_rounded, 'Eau': Icons.water_drop_rounded, 'Air': Icons.air_rounded, 'Éther': Icons.auto_awesome_rounded, 'Amour': Icons.favorite_rounded, 'Lumière': Icons.wb_sunny_rounded};
const _heros = [('riko', 'Riko'), ('lina', 'Lina'), ('noe', 'Noé'), ('hulot', 'Papi Hulot'), ('fraisie', 'Fraisie'), ('brumeux', 'Grand Brumeux')];

/// « Les histoires de Riko » : les dessins animés de la série, comme au cinéma. Une grande affiche, l'épisode de dimanche
/// avec son annonce et sa mission, puis la saison, les héros et les douze voyages.
class EcranHistoires extends StatefulWidget {
  const EcranHistoires({super.key, required this.contenu, required this.progres, required this.allerA, this.histoires});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  /// Donné dans les tests ; sinon lu dans l'application.
  final Histoires? histoires;
  @override
  State<EcranHistoires> createState() => _EcranHistoiresState();
}

class _EcranHistoiresState extends State<EcranHistoires> {
  Contenu get contenu => widget.contenu;
  Progres get progres => widget.progres;
  ValueChanged<int> get allerA => widget.allerA;
  Histoires? get histoires => widget.histoires;

  @override
  void initState() {
    super.initState();
    if (histoires == null) unawaited(Histoires.charger());
  }

  void _jeu(BuildContext context, [String? mission]) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAventure(contenu: contenu, progres: progres, allerA: allerA, mission: mission)));

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        body: Stack(fit: StackFit.expand, children: [
          const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF241663), Color(0xFF3A1F7A), Color(0xFF123A6B)]))),
          const RepaintBoundary(child: CustomPaint(painter: _Etoiles())),
          if (histoires case final h?) _page(h) else ValueListenableBuilder(valueListenable: Histoires.livre, builder: (context, h, _) => h == null ? const Center(child: CircularProgressIndicator(color: Couleurs.or)) : _page(h)),
          Positioned(
            left: 12,
            top: MediaQuery.paddingOf(context).top + 10,
            child: IconButton.filled(
              key: const Key('quitter-histoires'),
              tooltip: 'Revenir à l\'accueil',
              iconSize: 28,
              style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(52, 52)),
              onPressed: () => Navigator.of(context).maybePop(),
              icon: const Icon(Icons.arrow_back_rounded),
            ),
          ),
          Positioned(right: 8, top: MediaQuery.paddingOf(context).top + 12, child: EcouterClips(const ['histoires-accueil'], auto: progres.lectureAuto && progres.histoiresVues.isEmpty)),
        ]),
      );

  Widget _page(Histoires h) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final vedette = h.vedette(progres), suivant = h.prochain(progres), vues = progres.histoiresVues;
          final ouverts = [for (final e in h.episodes) if (h.etat(e, progres) == EtatEpisode.ouvert) e];
          void livre(Episode e) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranLivreHistoires(contenu: contenu, progres: progres, histoires: h, depart: e, versJeu: (id) => _jeu(context, id))));
          return ListView(padding: EdgeInsets.zero, children: [
            _Affiche(episode: vedette, vue: vues.contains(vedette.id), disponible: h.etat(vedette, progres) == EtatEpisode.ouvert, regarder: () => voirEpisode(context, progres, vedette), livre: () => livre(vedette)),
            if (suivant != null) Padding(padding: const EdgeInsets.fromLTRB(16, 6, 16, 0), child: Entree(ordre: 1, child: _Prochain(episode: suivant, histoires: h, progres: progres, mission: () => _jeu(context, suivant.id)))),
            if (h.manquants > 0) Padding(
              padding: const EdgeInsets.fromLTRB(18, 18, 18, 0),
              child: Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(color: Colors.white.withValues(alpha: .10), borderRadius: BorderRadius.circular(18)),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Icon(Icons.info_outline_rounded, color: Color(0xFFFFE08A)),
                  const SizedBox(width: 10),
                  Expanded(child: Text('${h.manquants} fiches d’épisodes ne figurent pas dans le dernier catalogue reçu. Les histoires déjà reçues restent là ; les dates et les missions ne changent pas.', key: const Key('histoires-catalogue-incomplet'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700))),
                ]),
              ),
            ),
            if (h.speciaux.any((e) => e.film != null))
              _Rang(
                titre: 'Les films spéciaux',
                sous: 'À regarder quand tu veux',
                hauteur: 266,
                enfants: [
                  for (final e in h.speciaux)
                    if (e.film != null) _Vignette(key: Key('special-${e.id}'), episode: e, etat: EtatEpisode.ouvert, vue: vues.contains(e.id), date: null, onTap: () => voirEpisode(context, progres, e)),
                ],
              ),
            for (final s in h.saisons)
              if (h.episodesDeSaison(s.n).isNotEmpty)
                _Rang(
                  titre: 'Saison ${s.n} · ${s.element}',
                  sous: '${ouverts.where((e) => e.numeroSaison == s.n).length} à regarder · ${h.episodesDeSaison(s.n).length} fiches sur ${Histoires.episodesParSaison}${h.manquantsSaison(s.n) > 0 ? ' (${h.manquantsSaison(s.n)} non reçues)' : ''}',
                  hauteur: 266,
                  enfants: [
                    for (final e in h.episodesDeSaison(s.n)) _Vignette(episode: e, etat: h.etat(e, progres), vue: vues.contains(e.id), date: e == suivant ? h.date(e) : null, onTap: () => livre(e)),
                  ],
                ),
            if (h.saisons.any((s) => h.episodesDeSaison(s.n).isEmpty))
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 16, 18, 0),
                child: Text('Saisons sans fiche reçue : ${h.saisons.where((s) => h.episodesDeSaison(s.n).isEmpty).map((s) => s.n).join(', ')}.', style: const TextStyle(color: Color(0xFFD9CCFF), fontWeight: FontWeight.w700)),
              ),
            _Rang(
              titre: 'Les héros',
              hauteur: 142,
              enfants: [
                for (final (i, (image, nom)) in _heros.indexed)
                  SizedBox(
                    width: 104,
                    child: Column(children: [
                      Container(
                        width: 100,
                        height: 100,
                        decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: _couleurs.values.elementAt(i), width: 5), boxShadow: const [BoxShadow(blurRadius: 10, color: Colors.black38, offset: Offset(0, 4))]),
                        child: ClipOval(child: Image.asset(_image(image), fit: BoxFit.cover)),
                      ),
                      const SizedBox(height: 6),
                      Text(nom, maxLines: 1, style: _blanc.copyWith(fontSize: 16)),
                    ]),
                  ),
              ],
            ),
            _Rang(titre: 'Les douze voyages', sous: 'Pour délivrer la princesse Solène', hauteur: 236, enfants: [for (final s in h.saisons) _Voyage(saison: s, ouvert: s.n == 1)]),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 34),
              child: _GrosBouton(cle: const Key('histoires-jeu'), texte: 'Jouer dans l\'histoire', icone: Icons.sports_esports_rounded, couleur: Couleurs.vert, onTap: () => _jeu(context)),
            ),
          ]);
        },
      );
}

/// Ouvre le film d'un épisode, et retient qu'il a été vu jusqu'au bout. [mission] : dans le jeu, seulement l'histoire, sans la chanson
/// d'ouverture ni le générique de fin.
Future<void> voirEpisode(BuildContext context, Progres progres, Episode e, {bool mission = false}) async {
  if (e.film == null) return;
  final fini = await EcranFilm.ouvrir(context, e.film!.video, titre: e.titre, bornes: mission ? e.film!.histoire : null);
  if (fini == true) await progres.marquerHistoire(e.id);
}

class _GrosBouton extends StatelessWidget {
  const _GrosBouton({required this.cle, required this.texte, required this.icone, required this.couleur, required this.onTap, this.encre = Colors.white});
  final Key cle;
  final String texte;
  final IconData icone;
  final Color couleur, encre;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => FilledButton.icon(
        key: cle,
        style: FilledButton.styleFrom(backgroundColor: couleur, foregroundColor: encre, minimumSize: const Size(64, 62), padding: const EdgeInsets.symmetric(horizontal: 14), shape: const StadiumBorder(), elevation: 6, shadowColor: Colors.black),
        onPressed: onTap,
        icon: Icon(icone, size: 32),
        label: FittedBox(fit: BoxFit.scaleDown, child: Text(texte, maxLines: 1, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21))),
      );
}

class _Etiquette extends StatelessWidget {
  const _Etiquette(this.texte, {this.icone});
  final String texte;
  final IconData? icone;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(color: Couleurs.or, borderRadius: BorderRadius.circular(99)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          if (icone != null) Padding(padding: const EdgeInsets.only(right: 5), child: Icon(icone, size: 17, color: Couleurs.encre)),
          Flexible(child: Text(texte, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, height: 1.1, color: Couleurs.encre))),
        ]),
      );
}

/// La grande affiche : l'épisode à regarder maintenant.
class _Affiche extends StatelessWidget {
  const _Affiche({required this.episode, required this.vue, required this.disponible, required this.regarder, required this.livre});
  final Episode episode;
  final bool vue, disponible;
  final VoidCallback regarder, livre;
  @override
  Widget build(BuildContext context) {
    final t = MediaQuery.sizeOf(context), h = (t.height * .72).clamp(460.0, 760.0);
    return SizedBox(
      height: h,
      child: Stack(fit: StackFit.expand, clipBehavior: Clip.hardEdge, children: [
        // l'image monte un peu : les visages restent au-dessus du titre
        Positioned(
          left: 0,
          right: 0,
          top: -h * .2,
          height: h * 1.16,
          child: ShaderMask(
            blendMode: BlendMode.dstIn,
            shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.black, Colors.black, Colors.transparent], stops: [0, .72, 1]).createShader(r),
            child: GestureDetector(onTap: disponible ? regarder : null, child: _imageDe(episode, 'scene', alignment: const Alignment(0, .35))),
          ),
        ),
        const IgnorePointer(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x99100A30), Color(0x00100A30), Color(0x00100A30), Color(0xCC1B1147)], stops: [0, .24, .5, 1])))),
        Positioned(
          top: MediaQuery.paddingOf(context).top + 12,
          left: 76,
          right: 14,
          child: Text('Les histoires de Riko', style: _blanc.copyWith(fontSize: 27, color: const Color(0xFFFFE08A))),
        ),
        Positioned(
          left: 18,
          right: 18,
          bottom: 14,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 560),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                _Etiquette(!disponible ? 'En attente de publication' : vue ? 'Déjà vue, encore !' : 'Nouvelle histoire', icone: vue ? Icons.replay_rounded : Icons.star_rounded),
                const SizedBox(height: 8),
                Text(episode.titre, textAlign: TextAlign.center, style: _blanc.copyWith(fontSize: t.width > 600 ? 50 : 38)),
                const SizedBox(height: 6),
                Text('Épisode ${episode.n}', style: _blanc.copyWith(fontSize: 18, fontWeight: FontWeight.w700)),
                const SizedBox(height: 14),
                Row(children: [
                  Expanded(flex: 3, child: _GrosBouton(cle: const Key('regarder-histoire'), texte: disponible ? 'Regarder' : 'Film indisponible', icone: Icons.play_arrow_rounded, couleur: Couleurs.orange, onTap: disponible ? regarder : null)),
                  const SizedBox(width: 10),
                  Expanded(flex: 2, child: _GrosBouton(cle: const Key('livre-histoire'), texte: 'Le livre', icone: Icons.auto_stories_rounded, couleur: Colors.white, encre: Couleurs.encre, onTap: livre)),
                ]),
              ]),
            ),
          ),
        ),
      ]),
    );
  }
}

/// L'épisode de dimanche : ses dix secondes d'annonce, sa mission, et les dodos qui restent.
class _Prochain extends StatelessWidget {
  const _Prochain({required this.episode, required this.histoires, required this.progres, required this.mission});
  final Episode episode;
  final Histoires histoires;
  final Progres progres;
  final VoidCallback mission;
  @override
  Widget build(BuildContext context) {
    final n = histoires.dodos(episode), gagne = progres.missions.contains(episode.id), pret = episode.film != null, montre = episode.teaser;
    void annonce() => unawaited(EcranFilm.ouvrir(context, montre!, titre: 'Teaser : ${episode.titre}'));
    return Center(
      child: Container(
        key: const Key('prochain-episode'),
        constraints: const BoxConstraints(maxWidth: 620),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), color: const Color(0xFFFFF6DF), boxShadow: const [BoxShadow(blurRadius: 18, color: Colors.black38, offset: Offset(0, 8))]),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            GestureDetector(
              key: const Key('voir-annonce'),
              onTap: montre == null ? null : annonce,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: SizedBox(
                  width: 138,
                  height: 207,
                  child: Stack(fit: StackFit.expand, children: [
                    _imageDe(episode, montre == null ? 'affiche' : 'teaser'),
                    if (montre != null) ...[
                      const Center(child: CircleAvatar(radius: 29, backgroundColor: Couleurs.orange, child: Icon(Icons.play_arrow_rounded, color: Colors.white, size: 44))),
                    ],
                  ]),
                ),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(gagne ? 'Mission réussie !' : 'La prochaine histoire', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: Couleurs.orange)),
                Text(episode.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 23, height: 1.05, color: Couleurs.encre)),
                const SizedBox(height: 8),
                if (gagne || n == 0)
                  const Text('Le dessin animé n’est pas encore disponible.', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16))
                else ...[
                  Text('Elle s\'ouvre ${histoires.date(episode)}.', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 6),
                  Row(children: [
                    const Icon(Icons.bedtime_rounded, color: Couleurs.violet, size: 28),
                    const SizedBox(width: 6),
                    Flexible(child: Text(n == 1 ? 'Encore 1 dodo' : 'Encore $n dodos', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, color: Couleurs.violet))),
                  ]),
                ],
              ]),
            ),
          ]),
          if (!gagne) ...[
            const SizedBox(height: 12),
            Text(pret ? 'Tu ne veux pas attendre ? Réussis sa mission !' : 'En attendant, réussis sa mission !', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
            const SizedBox(height: 8),
            _GrosBouton(cle: const Key('faire-mission'), texte: 'Faire la mission', icone: Icons.sports_esports_rounded, couleur: Couleurs.vert, onTap: mission),
          ],
        ]),
      ),
    );
  }
}

/// Une rangée qui glisse sous le doigt.
class _Rang extends StatelessWidget {
  const _Rang({required this.titre, required this.hauteur, required this.enfants, this.sous});
  final String titre;
  final String? sous;
  final double hauteur;
  final List<Widget> enfants;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(top: 26),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Padding(padding: const EdgeInsets.symmetric(horizontal: 18), child: Text(titre, style: _blanc.copyWith(fontSize: 26))),
          if (sous != null) Padding(padding: const EdgeInsets.fromLTRB(18, 2, 18, 0), child: Text(sous!, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: Color(0xFFD9CCFF)))),
          const SizedBox(height: 12),
          SizedBox(height: hauteur, child: ListView.separated(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), itemCount: enfants.length, separatorBuilder: (_, _) => const SizedBox(width: 12), itemBuilder: (_, i) => enfants[i])),
        ]),
      );
}

/// L'affiche d'un épisode, ouverte ou encore fermée.
class _Vignette extends StatelessWidget {
  const _Vignette({super.key, required this.episode, required this.etat, required this.vue, required this.date, required this.onTap});
  final Episode episode;
  final EtatEpisode etat;
  final bool vue;
  final String? date;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final ferme = etat == EtatEpisode.ferme, ouvert = etat == EtatEpisode.ouvert, bord = BorderRadius.circular(20);
    return Semantics(
      button: !ferme,
      label: '${episode.n == 0 ? 'Film spécial' : 'Épisode ${episode.n}'}, ${episode.titre}${ferme ? ', bientôt' : ''}',
      excludeSemantics: true,
      child: GestureDetector(
        key: Key('episode-${episode.id}'),
        onTap: ferme ? null : onTap,
        child: SizedBox(
          width: 160,
          child: Column(children: [
            Expanded(
              child: Container(
                foregroundDecoration: BoxDecoration(borderRadius: bord, border: Border.all(color: ouvert ? Couleurs.or : Colors.white.withValues(alpha: ferme ? .25 : .95), width: 4)),
                decoration: BoxDecoration(borderRadius: bord, boxShadow: const [BoxShadow(blurRadius: 12, color: Colors.black45, offset: Offset(0, 6))]),
                child: ClipRRect(
                  borderRadius: bord,
                  child: Stack(fit: StackFit.expand, children: [
                    _imageDe(episode, 'affiche', color: ferme ? const Color(0xFF8D84B8) : null),
                    Align(
                      alignment: const Alignment(0, .2),
                      child: CircleAvatar(
                        radius: ouvert ? 28 : 21,
                        backgroundColor: ouvert ? Couleurs.orange : const Color(0xCC100A30),
                        child: Icon(ouvert ? Icons.play_arrow_rounded : Icons.lock_rounded, color: Colors.white, size: ouvert ? 42 : 24),
                      ),
                    ),
                    if (vue) const Positioned(right: 9, top: 9, child: CircleAvatar(radius: 16, backgroundColor: Couleurs.vert, child: Icon(Icons.check_rounded, color: Colors.white, size: 24))),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: 7),
            Text(episode.cataloguePrecedent ? 'Catalogue précédent' : date?.replaceFirst('dimanche', 'Dimanche') ?? (ouvert ? 'À regarder' : episode.film == null ? 'Film en préparation' : 'Bientôt'), maxLines: 1, style: _blanc.copyWith(fontSize: 16, color: ouvert || date != null ? const Color(0xFFFFE08A) : const Color(0xFFB9AEE0))),
          ]),
        ),
      ),
    );
  }
}

/// Une saison : un grand chiffre, un pays, un élément.
class _Voyage extends StatelessWidget {
  const _Voyage({required this.saison, required this.ouvert});
  final Saison saison;
  final bool ouvert;
  @override
  Widget build(BuildContext context) {
    final c = _couleurs[saison.element] ?? Couleurs.or;
    return SizedBox(
      width: 196,
      child: Stack(children: [
        Positioned(
          left: 34,
          right: 0,
          top: 0,
          bottom: 0,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(24),
            child: Stack(fit: StackFit.expand, children: [
              Image.asset(_image(saison.image), fit: BoxFit.cover),
              DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.transparent, Color.lerp(c, Colors.black, .45)!.withValues(alpha: .95)], stops: const [.3, 1]))),
              Positioned(right: 9, top: 9, child: CircleAvatar(radius: 20, backgroundColor: c, child: Icon(_icones[saison.element], color: Colors.white, size: 25))),
              Positioned(
                left: 34,
                right: 10,
                bottom: 12,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(saison.titre, maxLines: 4, style: _blanc.copyWith(fontSize: 17)),
                  if (!ouvert) Padding(padding: const EdgeInsets.only(top: 4), child: Text('Bientôt', style: _blanc.copyWith(fontSize: 14, color: const Color(0xFFFFE08A)))),
                ]),
              ),
            ]),
          ),
        ),
        Positioned(
          left: 0,
          bottom: -18,
          child: Stack(children: [
            Text('${saison.n}', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 104, height: 1.1, letterSpacing: -8, foreground: Paint()..style = PaintingStyle.stroke..strokeWidth = 10..strokeJoin = StrokeJoin.round..color = Colors.white)),
            Text('${saison.n}', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 104, height: 1.1, letterSpacing: -8, color: c)),
          ]),
        ),
      ]),
    );
  }
}

class _Etoiles extends CustomPainter {
  const _Etoiles();
  @override
  void paint(Canvas canvas, Size size) {
    final r = Random(7), p = Paint();
    for (var i = 0; i < 90; i++) {
      canvas.drawCircle(Offset(r.nextDouble() * size.width, r.nextDouble() * size.height), .7 + r.nextDouble() * 1.9, p..color = Colors.white.withValues(alpha: .2 + r.nextDouble() * .5));
    }
  }

  @override
  bool shouldRepaint(_Etoiles oldDelegate) => false;
}

/// Le livre des histoires : une page par épisode ouvert, plus celle du prochain. On tourne les pages du doigt.
class EcranLivreHistoires extends StatefulWidget {
  const EcranLivreHistoires({super.key, required this.contenu, required this.progres, required this.histoires, required this.depart, required this.versJeu});
  final Contenu contenu;
  final Progres progres;
  final Histoires histoires;
  final Episode depart;
  final ValueChanged<String> versJeu;
  @override
  State<EcranLivreHistoires> createState() => _EcranLivreHistoiresState();
}

class _EcranLivreHistoiresState extends State<EcranLivreHistoires> {
  late final pages = [for (final e in widget.histoires.episodes) if (widget.histoires.etat(e, widget.progres) != EtatEpisode.ferme) e];
  late final tour = PageController(initialPage: max(0, pages.indexOf(widget.depart)));

  @override
  void dispose() {
    tour.dispose();
    super.dispose();
  }

  void _tourner(int d) => tour.animateToPage((tour.page!.round() + d).clamp(0, pages.length - 1), duration: const Duration(milliseconds: 420), curve: Curves.easeInOutCubic);

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF6B3F1D),
        appBar: AppBar(title: const Text('Le livre des histoires'), backgroundColor: const Color(0xFF6B3F1D), foregroundColor: Colors.white, titleTextStyle: _blanc.copyWith(fontSize: 24)),
        body: SafeArea(
          child: PageView(controller: tour, children: [
            for (final (i, e) in pages.indexed)
              Padding(
                padding: const EdgeInsets.fromLTRB(12, 4, 12, 14),
                child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 640), child: _feuille(e, i))),
              ),
          ]),
        ),
      );

  Widget _feuille(Episode e, int i) {
    final ouvert = widget.histoires.etat(e, widget.progres) == EtatEpisode.ouvert, lecon = widget.contenu.activites.where((a) => a.num == e.lecon).firstOrNull;
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: const BorderRadius.horizontal(left: Radius.circular(10), right: Radius.circular(26)),
        gradient: const LinearGradient(colors: [Color(0xFFE9D3A6), Color(0xFFFFF7E3), Color(0xFFFFFBF0)], stops: [0, .08, 1]),
        boxShadow: const [BoxShadow(blurRadius: 18, color: Colors.black54, offset: Offset(4, 8))],
      ),
      child: ListView(padding: const EdgeInsets.fromLTRB(24, 18, 18, 18), children: [
        Text('Chapitre ${e.n}', textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, color: Couleurs.orange)),
        Text(e.titre, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 31, height: 1.05, color: Couleurs.encre)),
        const SizedBox(height: 12),
        Center(child: SizedBox(height: 390, child: ClipRRect(borderRadius: BorderRadius.circular(20), child: _imageDe(e, 'affiche', fit: BoxFit.contain)))),
        const SizedBox(height: 14),
        Text(e.resume, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 19, height: 1.4, color: Couleurs.encre)),
        const SizedBox(height: 16),
        if (ouvert)
          _GrosBouton(cle: Key('voir-${e.id}'), texte: 'Regarder', icone: Icons.play_arrow_rounded, couleur: Couleurs.orange, onTap: () => voirEpisode(context, widget.progres, e))
        else ...[
          if (e.teaser != null) _GrosBouton(cle: Key('annonce-${e.id}'), texte: 'Voir le teaser', icone: Icons.movie_rounded, couleur: Couleurs.orange, onTap: () => EcranFilm.ouvrir(context, e.teaser!, titre: 'Teaser : ${e.titre}')),
          const SizedBox(height: 10),
          _GrosBouton(cle: Key('mission-${e.id}'), texte: 'Faire la mission', icone: Icons.sports_esports_rounded, couleur: Couleurs.vert, onTap: () => widget.versJeu(e.id)),
        ],
        if (lecon != null) ...[
          const SizedBox(height: 10),
          _GrosBouton(cle: Key('lecon-${e.id}'), texte: 'La leçon : ${e.apprend}', icone: Icons.menu_book_rounded, couleur: Couleurs.bleu, onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: widget.contenu, progres: widget.progres, activite: lecon)))),
        ],
        const SizedBox(height: 14),
        Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          IconButton.filled(tooltip: 'Page d\'avant', onPressed: i == 0 ? null : () => _tourner(-1), iconSize: 30, icon: const Icon(Icons.arrow_back_rounded)),
          Text('${i + 1} / ${pages.length}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18)),
          IconButton.filled(key: Key('tourner-$i'), tooltip: 'Page suivante', onPressed: i == pages.length - 1 ? null : () => _tourner(1), iconSize: 30, icon: const Icon(Icons.arrow_forward_rounded)),
        ]),
      ]),
    );
  }
}

/// Un film en plein écran, du premier au dernier instant, ou seulement l'histoire (les missions du jeu).
/// Renvoie `true` s'il a été vu jusqu'au bout, `false` si l'enfant le passe, `null` s'il n'a pas pu être lu.
class EcranFilm extends StatefulWidget {
  const EcranFilm({super.key, required this.video, required this.titre, this.bornes, this.discret = false});
  final VideoSite video;
  final String titre;

  /// Où commence et où finit la partie à montrer, d'après la durée du film ; null : tout le film.
  final Bornes Function(Duration duree)? bornes;

  /// Dans le jeu : si le film ne vient pas, l'écran se referme sans rien dire (la scène 3D raconte à sa place).
  final bool discret;

  static Future<bool?> ouvrir(BuildContext context, VideoSite v, {required String titre, Bornes Function(Duration duree)? bornes, bool discret = false}) =>
      Navigator.of(context).push<bool>(MaterialPageRoute(fullscreenDialog: true, builder: (_) => EcranFilm(video: v, titre: titre, bornes: bornes, discret: discret)));

  @override
  State<EcranFilm> createState() => _EcranFilmState();
}

class _EcranFilmState extends State<EcranFilm> with WidgetsBindingObserver {
  VideoPlayerController? video;
  double avance = 0;
  bool perdu = false, parti = false;

  /// Le film se fait attendre : « Attrape les 7 éléments » remplace le rond de chargement.
  bool jeu = false, pret = false;
  Timer? _patience;
  Duration? _fin;

  /// La boucle de l'application, qui se tait pendant le film.
  final String? _fond = Musique.instance.piste;

  @override
  void initState() {
    super.initState();
    unawaited(Musique.instance.changer(null));
    WidgetsBinding.instance.addObserver(this);
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    if (!Version.horsLigne) {
      _patience = Timer(MiniJeuAttente.patience, () {
        if (mounted && video == null && !perdu) setState(() => jeu = true);
      });
    }
    unawaited(_charger());
  }

  Future<void> _charger() async {
    VideoPlayerController? v;
    try {
      await Voix.instance.arreter();
      if (Version.horsLigne) {
        v = VideoPlayerController.asset(widget.video.embarquee);
      } else {
        final f = await VideothequeSite.instance.obtenir(widget.video, annule: () => !mounted, avance: (x) {
          if (mounted && (x - avance > .02 || x == 1)) setState(() => avance = x);
        });
        if (!mounted) return;
        v = VideoPlayerController.file(f);
      }
      await v.initialize().timeout(const Duration(seconds: 12));
      if (!mounted) return unawaited(v.dispose());
      final b = widget.bornes?.call(v.value.duration);
      _fin = b?.fin;
      if (b != null && b.debut > Duration.zero) await v.seekTo(b.debut);
      if (!mounted) return unawaited(v.dispose());
      _patience?.cancel();
      if (jeu) {
        setState(() => pret = true);
        await Future<void>.delayed(MiniJeuAttente.annonce);
        if (!mounted) return unawaited(v.dispose());
      }
      v.addListener(_suivre);
      setState(() => video = v);
      await v.play();
    } catch (_) {
      unawaited(v?.dispose().catchError((_) {}));
      _patience?.cancel();
      if (!mounted) return;
      widget.discret ? _finir(null) : setState(() => perdu = true);
    }
  }

  void _finir(bool? vu) {
    if (parti || !mounted) return;
    parti = true;
    Navigator.of(context).pop(vu);
  }

  void _suivre() {
    final v = video?.value;
    if (v == null) return;
    if (v.hasError) return _finir(null);
    EcranAllume.garder(v.isPlaying);
    final fin = _fin ?? v.duration - const Duration(milliseconds: 150);
    if (v.duration > Duration.zero && v.position >= fin) _finir(true);
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state != AppLifecycleState.resumed) video?.pause();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _patience?.cancel();
    video?.removeListener(_suivre);
    video?.dispose();
    unawaited(Musique.instance.changer(_fond));
    EcranAllume.garder(false);
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Colors.black,
        body: Stack(fit: StackFit.expand, children: [
          if (video case final v?)
            GestureDetector(key: const Key('film'), onTap: () => basculerVideo(v), child: Center(child: AspectRatio(aspectRatio: v.value.aspectRatio, child: VideoPlayer(v))))
          else if (jeu && !perdu)
            // tablette : le jeu garde la forme d'un téléphone
            Center(child: ConstrainedBox(constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).height * .75), child: MiniJeuAttente(avance: avance, pret: pret)))
          else
            Center(
              child: Padding(
                padding: const EdgeInsets.all(28),
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  if (perdu) const Icon(Icons.wifi_off_rounded, color: Colors.white, size: 72) else SizedBox.square(dimension: 82, child: CircularProgressIndicator(color: Couleurs.or, strokeWidth: 9, value: avance > 0 && avance < 1 ? avance : null)),
                  const SizedBox(height: 22),
                  Text(perdu ? 'Le film ne peut pas venir sans Internet. Demande à un adulte.' : 'Le film arrive…', textAlign: TextAlign.center, style: _blanc.copyWith(fontSize: 25)),
                ]),
              ),
            ),
          Positioned(
            right: 14,
            top: MediaQuery.paddingOf(context).top + 12,
            child: FilledButton.icon(
              key: const Key('fermer-film'),
              style: FilledButton.styleFrom(backgroundColor: const Color(0xA6000000), foregroundColor: Colors.white, shape: const StadiumBorder(side: BorderSide(color: Colors.white70, width: 2))),
              onPressed: () => _finir(false),
              icon: Icon(widget.discret ? Icons.skip_next_rounded : Icons.close_rounded, size: 28),
              label: Text(widget.discret ? 'Passer' : 'Fermer'),
            ),
          ),
        ]),
      );
}

/// L'entrée des histoires, sur l'accueil.
class BoutonHistoires extends StatelessWidget {
  const BoutonHistoires({super.key, required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'Les histoires de Riko, les dessins animés',
        child: GestureDetector(
          key: const Key('histoires'),
          onTap: onTap,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(30),
            child: Stack(alignment: Alignment.center, children: [
                Positioned.fill(child: Image.asset(_image('grande-s01e01'), fit: BoxFit.cover, alignment: const Alignment(0, .12))),
                const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(colors: [Color(0xF2241663), Color(0x88241663), Color(0x00241663)], stops: [0, .5, .85])))),
                Container(
                  constraints: const BoxConstraints(minHeight: 132), // plus haut quand le texte est agrandi
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                  child: Row(children: [
                    Expanded(child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Les histoires\nde Riko', style: _blanc.copyWith(fontSize: 27)),
                      const SizedBox(height: 4),
                      Text('Un épisode chaque dimanche', style: _blanc.copyWith(fontSize: 16, color: const Color(0xFFFFE08A))),
                    ])),
                    const CircleAvatar(radius: 28, backgroundColor: Couleurs.orange, child: Icon(Icons.play_arrow_rounded, size: 42, color: Colors.white)),
                  ]),
                ),
              ]),
          ),
        ),
      );
}
