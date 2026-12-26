import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/saisons.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';

import '../data/familles.dart';
import '../data/cartes_lecteur.dart';
import '../data/noel.dart';
import '../data/perfection.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_devoir.dart';
import '../widgets/carte_pays.dart';
import '../widgets/carte_perfect.dart';
import '../widgets/carte_fete.dart';
import '../widgets/carte_lecteur.dart';
import '../widgets/carte_noel.dart';
import 'saison.dart';
import '../widgets/carte_ultra.dart';
import '../widgets/ecouter.dart';
import '../widgets/fin_du_jeu.dart';
import '../widgets/perfect.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'album.dart';
import 'carnets.dart';
import 'livre_cartes.dart';
import 'pouvoirs_lecteur.dart';

const _nuit = Color(0xFF101A3C);
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1, color: Colors.white);
Route<void> _page(Widget w) => MaterialPageRoute<void>(builder: (_) => w);

/// Le jeu des cartes : les règles, le duel contre Riko, et toutes les familles à réunir.
class EcranJeuCartes extends StatefulWidget {
  const EcranJeuCartes({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranJeuCartes> createState() => _EcranJeuCartesState();
}

class _EcranJeuCartesState extends State<EcranJeuCartes> {
  ElementCarte? element;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? Perfect.feter(context, widget.contenu, widget.progres) : null);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        appBar: AppBar(backgroundColor: _nuit, foregroundColor: Colors.white, title: const Text('Le jeu des cartes', style: _titre)),
        body: ListenableBuilder(
          listenable: widget.progres,
          builder: (context, _) {
            final toutes = FamilleCartes.toutes(Album(widget.contenu, widget.progres));
            final reunies = toutes.where((f) => f.complete).length;
            // les cartes magiques les plus avancées d'abord
            final magies = CarteMagique.toutes(Album(widget.contenu, widget.progres), toutes);
            final rang = {for (final (i, m) in magies.indexed) m: m.gagnee ? -1.0 : 1 - m.reunies / m.total + i / 1000};
            magies.sort((a, b) => rang[a]!.compareTo(rang[b]!));
            final liste = [for (final f in toutes) if (element == null || f.element == element) f];
            // les familles réunies d'abord, puis les plus avancées
            final ordre = {for (final (i, f) in liste.indexed) f: i};
            liste.sort((a, b) => a.gagnees.length != b.gagnees.length ? b.gagnees.length - a.gagnees.length : ordre[a]! - ordre[b]!);
            return CustomScrollView(slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(18, 4, 18, 14),
                sliver: SliverList.list(children: [
                  _Vitrine(toutes.where((f) => f.complete).firstOrNull ?? toutes.first, reunies: reunies),
                  if (widget.progres.carteDeDuel case final n?) ...[
                    const SizedBox(height: 16),
                    Center(child: SizedBox(width: 232, child: CarteRelief(aura: ElementCarte.feu, enfant: (p, t) => switch (n) { final PouvoirNoel x => CarteNoel(x), final CarteLecteur x => CarteLecteurVue(x, eleve: Perfection.eleveChoisi, t: t), _ => CarteFeteVue(n as CarteFete) }))),
                  ],
                  const SizedBox(height: 12),
                  GrosBouton(key: const Key('cartes-fetes'), texte: 'Mes cartes de fête', sousTexte: 'Une à chaque fête et à chaque saison', icone: Icons.celebration_rounded, couleur: widget.progres.saison.fete.couleur, onTap: () => EcranSaison.ouvrir(context, widget.progres)),
                  const SizedBox(height: 16),
                  GrosBouton(key: const Key('duel'), texte: 'Duel contre Riko', sousTexte: '${widget.progres.duelsGagnes} duel${widget.progres.duelsGagnes > 1 ? 's' : ''} gagné${widget.progres.duelsGagnes > 1 ? 's' : ''}', icone: Icons.sports_kabaddi_rounded, couleur: ElementCarte.feu.couleur, onTap: () => Navigator.of(context).push(_page(EcranDuel(contenu: widget.contenu, progres: widget.progres)))),
                  const SizedBox(height: 12),
                  GrosBouton(key: const Key('regles-cartes'), texte: 'Comment on joue ?', icone: Icons.school_rounded, couleur: ElementCarte.ether.couleur, hauteur: 60, onTap: () => Navigator.of(context).push(_page(ReglesCartes(contenu: widget.contenu, progres: widget.progres)))),
                  const SizedBox(height: 12),
                  GrosBouton(key: const Key('livre-cartes'), texte: 'Mon livre des cartes', sousTexte: 'Il se colorie avec chaque carte gagnée', icone: Icons.auto_stories_rounded, couleur: ElementCarte.terre.couleur, onTap: () => Navigator.of(context).push(_page(EcranLivreCartes(contenu: widget.contenu, progres: widget.progres)))),
                  const SizedBox(height: 12),
                  GrosBouton(key: const Key('mes-livres'), texte: 'Mes livres à imprimer', sousTexte: 'Les carnets, les cartes et les diplômes', icone: Icons.print_rounded, couleur: ElementCarte.eau.couleur, onTap: () => Navigator.of(context).push(_page(EcranCarnets(contenu: widget.contenu, progres: widget.progres)))),
                  const SizedBox(height: 18),
                  Text('Mes cartes secrètes', style: _titre.copyWith(fontSize: 26)),
                  Text('${widget.progres.cartesCachees.length} sur 6 · De l\'or à toutes les leçons d\'une classe', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
                  const SizedBox(height: 10),
                  SizedBox(
                    height: 176,
                    child: ListView(key: const Key('cartes-secretes'), scrollDirection: Axis.horizontal, children: [
                      for (final f in FlammePerfect.values)
                        Padding(padding: const EdgeInsets.only(right: 10), child: switch (widget.progres.cartesCachees.where((c) => c.flamme == f).firstOrNull) { final c? => CartePerfect(c, pouvoir: widget.progres.pouvoirDe(f)?.nom), null => const CartePerfectCachee() }),
                    ]),
                  ),
                  const SizedBox(height: 14),
                  GrosBouton(key: const Key('cartes-lecteur'), texte: 'Mes super-pouvoirs de lecture', sousTexte: '${widget.progres.cartesLecteur.length} sur ${CarteLecteur.values.length} · Une carte tous les 50 livres', icone: Icons.auto_stories_rounded, couleur: Couleurs.violet, onTap: () => Navigator.of(context).push(_page(EcranPouvoirsLecteur(progres: widget.progres)))),
                  const SizedBox(height: 18),
                  Text('Mes cartes magiques', style: _titre.copyWith(fontSize: 26)),
                  Row(children: [
                    Expanded(child: Text('${magies.where((m) => m.gagnee).length} sur ${magies.length}. Réunis toutes les familles d\'une matière !', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15))),
                    BoutonInfo(key: const Key('info-magie'), clips: const ['cartes-magique'], couleur: ElementCarte.ether.couleur),
                  ]),
                  const SizedBox(height: 10),
                  SizedBox(
                    height: 224,
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: magies.length,
                      separatorBuilder: (_, _) => const SizedBox(width: 12),
                      itemBuilder: (context, i) => GestureDetector(
                        key: Key('magie-${magies[i].id}'),
                        onTap: () => voirCarteMagique(context, magies[i]),
                        child: AspectRatio(aspectRatio: tailleCarte.aspectRatio, child: magies[i].gagnee ? CarteRelief(vivante: false, enfant: (p, t) => CarteMagie(magies[i], penche: p, t: t)) : MagieCachee(magies[i])),
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  ListTile(
                    key: const Key('carte-supreme'),
                    tileColor: const Color(0x33FFFFFF),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: const BorderSide(color: Couleurs.or, width: 2)),
                    leading: Icon(widget.progres.finVue ? Icons.emoji_events_rounded : Icons.lock_rounded, color: Couleurs.or, size: 34),
                    title: Text('La carte suprême', style: _titre.copyWith(fontSize: 19)),
                    subtitle: Text(widget.progres.finVue ? 'Touche pour revoir la fin du jeu.' : 'Réunis les ${magies.length} cartes magiques : Riko se transforme !', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                    onTap: () => widget.progres.finVue ? FeteFinale.montrer(context, FinDuJeu(magies)) : unawaited(Voix.instance.dire('Réunis toutes les cartes magiques, et tu gagnes la carte suprême !')),
                  ),
                  const SizedBox(height: 22),
                  Text('Mes familles', style: _titre.copyWith(fontSize: 26)),
                  Text('$reunies sur ${toutes.length} réunies. Une famille réunie fait apparaître la carte $nomUltra.', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
                  const SizedBox(height: 10),
                  Wrap(spacing: 8, runSpacing: 4, children: [
                    for (final e in [null, ...ElementCarte.values])
                      ChoiceChip(
                        key: Key('element-${e?.name ?? 'tous'}'),
                        showCheckmark: false,
                        avatar: e == null ? null : Icon(e.icone, size: 19, color: element == e ? Colors.white : e.couleur),
                        label: Text(e?.nom ?? 'Toutes'),
                        labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: element == e ? Colors.white : Couleurs.encre),
                        selected: element == e,
                        selectedColor: e?.couleur ?? Couleurs.orange,
                        backgroundColor: Colors.white,
                        onSelected: (_) => setState(() => element = e),
                      ),
                  ]),
                ]),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(18, 0, 18, 28),
                sliver: SliverGrid.builder(
                  gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 190, mainAxisSpacing: 14, crossAxisSpacing: 14, childAspectRatio: tailleCarte.aspectRatio),
                  itemCount: liste.length,
                  itemBuilder: (context, i) => GestureDetector(
                    key: Key('famille-${liste[i].num}'),
                    onTap: () => Navigator.of(context).push(_page(EcranFamille(lecon: liste[i].lecon, contenu: widget.contenu, progres: widget.progres))),
                    child: liste[i].complete ? CarteRelief(vivante: false, enfant: (p, t) => CarteUltra(liste[i], penche: p, t: t)) : UltraCachee(liste[i]),
                  ),
                ),
              ),
            ]);
          },
        ),
      );
}

/// En haut de la page : une grande carte brillante, à faire bouger du doigt.
class _Vitrine extends StatelessWidget {
  const _Vitrine(this.famille, {required this.reunies});
  final FamilleCartes famille;
  final int reunies;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(0, 34, 0, 8),
        child: Column(children: [
          Center(child: SizedBox(width: 232, child: CarteRelief(aura: famille.element, enfant: (p, t) => CarteUltra(famille, penche: p, t: t)))),
          const SizedBox(height: 26),
          Text(reunies == 0 ? 'Ta première carte $nomUltra t\'attend !' : 'Fais bouger ta carte avec ton doigt !', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 21)),
        ]),
      );
}

/// Une carte pas encore réunie : son ombre, et les cinq cartes déjà gagnées ou non.
class UltraCachee extends StatelessWidget {
  const UltraCachee(this.famille, {super.key});
  final FamilleCartes famille;
  @override
  Widget build(BuildContext context) {
    final f = famille, e = f.element;
    return Semantics(
      label: 'Famille de la leçon ${f.num}, ${f.gagnees.length} cartes sur 5',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), border: Border.all(color: e.clair, width: 5), gradient: RadialGradient(colors: [e.couleur, e.sombre])),
            child: Column(children: [
              Row(children: [Icon(e.icone, color: e.clair, size: 34), const Spacer(), Text('n° ${f.num}', style: titreCarte.copyWith(fontSize: 25, color: Colors.white))]),
              Expanded(child: ColorFiltered(colorFilter: ColorFilter.mode(e.sombre.withValues(alpha: .85), BlendMode.srcIn), child: Icon(Icons.person_rounded, size: 210))),
              const SizedBox(height: 8),
              SizedBox(height: 50, child: Center(child: Text(f.lecon.titre, maxLines: 2, textAlign: TextAlign.center, overflow: TextOverflow.ellipsis, style: titreCarte.copyWith(fontSize: 21, color: Colors.white)))),
              const SizedBox(height: 8),
              Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                for (final m in Membre.values) CircleAvatar(radius: 24, backgroundColor: f.gagnees.contains(m) ? Couleurs.or : Colors.black38, child: Icon(m.icone, size: 28, color: f.gagnees.contains(m) ? Couleurs.encre : Colors.white54)),
              ]),
            ]),
          ),
        ),
      ),
    );
  }
}

/// Une carte magique pas encore gagnée : son ombre, et les familles qu'il reste à réunir.
class MagieCachee extends StatelessWidget {
  const MagieCachee(this.carte, {super.key});
  final CarteMagique carte;
  @override
  Widget build(BuildContext context) {
    final e = carte.element;
    return Semantics(
      label: 'Carte magique de la matière ${carte.matiere.titre}, ${carte.reunies} familles sur ${carte.total}',
      child: ExcludeSemantics(
        child: ALEchelle(
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), border: Border.all(color: Couleurs.or, width: 5), gradient: RadialGradient(colors: [e.couleur, e.sombre])),
            child: Column(children: [
              Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [Icon(e.icone, color: e.clair, size: 36), const Icon(Icons.lock_rounded, color: Colors.white70, size: 34)]),
              Expanded(child: FittedBox(child: ColorFiltered(colorFilter: ColorFilter.mode(e.sombre.withValues(alpha: .85), BlendMode.srcIn), child: const Icon(Icons.auto_fix_high_rounded, size: 190)))),
              SizedBox(height: 62, child: Center(child: Text(carte.matiere.titre, maxLines: 2, textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 26, color: Colors.white)))),
              const SizedBox(height: 8),
              ClipRRect(borderRadius: BorderRadius.circular(9), child: LinearProgressIndicator(value: carte.reunies / carte.total, minHeight: 16, color: Couleurs.or, backgroundColor: Colors.black38)),
              const SizedBox(height: 6),
              SizedBox(height: 30, child: FittedBox(child: Text('${carte.reunies} sur ${carte.total} familles', style: titreCarte.copyWith(fontSize: 22, color: const Color(0xFFFFE28A))))),
            ]),
          ),
        ),
      ),
    );
  }
}

/// La carte magique en grand.
Future<void> voirCarteMagique(BuildContext context, CarteMagique m) => _grande(
      context,
      SizedBox(width: 290, child: m.gagnee ? CarteRelief(aura: m.element, enfant: (p, t) => CarteMagie(m, penche: p, t: t)) : MagieCachee(m)),
      info: BoutonInfo(clips: [m.gagnee ? 'cartes-voici-magique' : 'cartes-magique', 'cartes-${m.element.name}'], couleur: m.element.couleur),
    );

/// Une famille : la carte réunie (ou son ombre), ses cinq cartes, et ce qu'il reste à faire.
class EcranFamille extends StatelessWidget {
  const EcranFamille({super.key, required this.lecon, required this.contenu, required this.progres});
  final Activite lecon;
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final f = FamilleCartes(lecon, Album(contenu, progres)), e = f.element;
          return Scaffold(
            backgroundColor: e.sombre,
            appBar: AppBar(backgroundColor: e.sombre, foregroundColor: Colors.white, title: Text('Famille ${f.num}', style: _titre)),
            body: ListView(padding: const EdgeInsets.fromLTRB(18, 28, 18, 28), children: [
              Center(
                child: SizedBox(
                  width: 268,
                  child: f.complete ? CarteRelief(aura: e, enfant: (p, t) => CarteUltra(f, penche: p, t: t)) : UltraCachee(f),
                ),
              ),
              const SizedBox(height: 30),
              Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                Flexible(child: Text(f.complete ? 'Famille réunie !' : '${f.gagnees.length} cartes sur 5', style: _titre.copyWith(fontSize: 24))),
                const SizedBox(width: 10),
                BoutonInfo(key: const Key('info-ultra'), clips: [f.complete ? 'cartes-voici-ultra' : 'cartes-manque', 'cartes-${e.name}'], couleur: e.couleur),
              ]),
              if (f.complete) ...[
                const SizedBox(height: 12),
                GrosBouton(key: const Key('revoir-perfect'), texte: 'Revoir la fusion', icone: Icons.replay_rounded, couleur: e.couleur, hauteur: 58, onTap: () => Perfect.montrer(context, f)),
              ],
              const SizedBox(height: 18),
              for (final m in Membre.values)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Container(
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: .12), borderRadius: BorderRadius.circular(22), border: Border.all(color: f.gagnees.contains(m) ? Couleurs.or : Colors.white24, width: 2)),
                    padding: const EdgeInsets.all(10),
                    child: Row(children: [
                      GestureDetector(key: Key('membre-${m.name}'), onTap: () => _voir(context, f, m), child: SizedBox(width: 96, child: CarteDeFamille(f, m))),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(m.nom, style: _titre.copyWith(fontSize: 21)),
                          Text(f.gagnees.contains(m) ? 'Gagnée ! Touche-la pour la voir.' : 'À gagner avec ${m.gain}.', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
                        ]),
                      ),
                      Icon(f.gagnees.contains(m) ? Icons.check_circle_rounded : Icons.lock_rounded, color: f.gagnees.contains(m) ? Couleurs.or : Colors.white54, size: 32),
                    ]),
                  ),
                ),
              if (!f.complete) GrosBouton(key: const Key('vers-lecon'), texte: 'Aller à la leçon', icone: Icons.arrow_forward_rounded, couleur: Couleurs.orange, onTap: () => Navigator.of(context).push(_page(EcranActivite(activite: lecon, contenu: contenu, progres: progres)))),
            ]),
          );
        },
      );

  void _voir(BuildContext context, FamilleCartes f, Membre m) {
    if (!f.gagnees.contains(m)) return;
    final metal = Metal.desEtoiles(f.etoiles) ?? Metal.bronze;
    switch (m) {
      case Membre.animal:
        unawaited(voirCarte(context, progres, f.animal!, metal));
      case Membre.vege:
        unawaited(voirCarte(context, progres, f.vege!, metal));
      case Membre.nature:
        unawaited(voirCarteDevoir(context, f));
      case Membre.pays:
        unawaited(_grande(context, CarteARetourner(recto: RectoPays(f.pays!), verso: VersoPays(f.pays!), mystere: VersoPays(f.pays!), eclat: Couleurs.or)));
      case Membre.element:
        unawaited(_grande(context, CarteRelief(aura: f.element, enfant: (_, _) => RectoElement(f.element)), info: BoutonInfo(clips: ['cartes-${f.element.name}', 'cartes-avantage'], couleur: f.element.couleur)));
    }
  }
}

Future<void> _grande(BuildContext context, Widget carte, {Widget? info}) => showDialog<void>(
      context: context,
      barrierColor: const Color(0xE6101A3C),
      builder: (_) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        insetPadding: const EdgeInsets.all(40),
        child: Column(mainAxisSize: MainAxisSize.min, children: [Flexible(child: carte), if (info != null) ...[const SizedBox(height: 26), info]]),
      ),
    );

/// La carte d'un devoir en grand : son dos dit tout, et le professeur l'explique.
Future<void> voirCarteDevoir(BuildContext context, FamilleCartes f) {
  final c = f.nature!, e = f.element;
  return _grande(
      context,
      CarteARetourner(recto: RectoDevoir(f), verso: VersoDevoir(c, element: e), mystere: const VersoCarte(), eclat: couleurDevoir(c.famille)),
      info: Column(children: [
        const Text('Touche la carte pour la retourner', textAlign: TextAlign.center, style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        BoutonInfo(key: const Key('info-devoir'), clips: [c.famille.nature ? 'cartes-nature' : 'cartes-materiel', 'cartes-${e.name}', 'cartes-effet-${c.effet}'], couleur: couleurDevoir(c.famille)),
      ]),
    );
}

/// Le bouton « i » d'une carte : le professeur explique ses règles et son pouvoir.
class BoutonInfo extends StatelessWidget {
  const BoutonInfo({super.key, required this.clips, required this.couleur});
  final List<String> clips;
  final Color couleur;
  @override
  Widget build(BuildContext context) => FilledButton.icon(
        style: FilledButton.styleFrom(backgroundColor: couleur, foregroundColor: Colors.white, side: const BorderSide(color: Colors.white, width: 2.5), padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11)),
        onPressed: () => Voix.instance.direSuite(clips),
        icon: const Icon(Icons.info_rounded, size: 26),
        label: const Text('Info', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19)),
      );
}

// ——— Les règles ———

/// Une règle : ce que dit le professeur (le même texte que l'enregistrement) et le dessin qui la montre.
class RegleCarte {
  const RegleCarte(this.clip, this.titre, this.texte, {this.note});
  final String clip, titre, texte;

  /// Une phrase à lire, sans voix.
  final String? note;
}

const reglesCartes = [
  RegleCarte('cartes-bienvenue', 'Le jeu des cartes', 'Bienvenue dans le jeu des cartes de Riko ! Chaque leçon cache une famille de cinq cartes.'),
  RegleCarte('cartes-famille', 'Une famille', 'L\'animal, le Végéfruité, la nature, le pays et l\'élément : ensemble, ils forment une famille.'),
  RegleCarte('cartes-etoiles', 'Gagne tes cartes', 'Une étoile, tu gagnes l\'animal. Deux étoiles, le Végéfruité. Trois étoiles, le pays !'),
  RegleCarte('cartes-devoir', 'Le devoir et le jeu', 'Fais ton devoir pour gagner la carte nature. Joue au jeu du cours pour gagner l\'élément.'),
  RegleCarte('cartes-evolution', 'La métamorphose', 'Avec tes étoiles, tes cartes se métamorphosent : Éveil, Énergie, puis Super !'),
  RegleCarte('cartes-forces', 'Les trois forces', 'Chaque carte a trois forces : Savoir, Courage et Vitesse.'),
  RegleCarte('cartes-choisir', 'Le duel', 'Pour jouer, choisis une carte, puis une force. Le plus grand nombre gagne la manche !'),
  RegleCarte('cartes-elements', 'Les éléments', 'L\'eau éteint le feu. Le feu réchauffe l\'air. Et la terre boit l\'eau.', note: 'L\'air monte jusqu\'à l\'éther, le ciel des étoiles. L\'éther porte la terre.'),
  RegleCarte('cartes-avantage', 'L\'avantage', 'Le bon élément donne vingt points de plus.'),
  RegleCarte('cartes-lien', 'L\'Amour, le 6e élément', 'Dans la nature, tout est lié ! Si tu as l\'animal qui aime ta plante, ta carte gagne dix points.', note: 'L\'Amour ne bat personne : il réunit. C\'est lui qui fait les familles.'),
  RegleCarte('cartes-trois-points', 'Gagner', 'Le premier à trois points gagne le duel.'),
  RegleCarte('cartes-perfect', 'Perfect !', 'Toute la famille est réunie ? Perfect ! Les cinq cartes fusionnent.'),
  RegleCarte('cartes-ultra', nomUltra, 'Et voici la carte la plus forte : la carte Ultra Instinct !'),
  RegleCarte('cartes-magique', 'La carte magique', 'Réunis toutes les familles d\'une matière, et tu gagnes sa carte magique ! Une fois par duel, elle ajoute trente points.'),
];

/// Le tutoriel : une règle par page, dite par le professeur et montrée avec de vraies cartes.
class ReglesCartes extends StatefulWidget {
  const ReglesCartes({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<ReglesCartes> createState() => _ReglesCartesState();
}

class _ReglesCartesState extends State<ReglesCartes> {
  int i = 0;
  RegleCarte get r => reglesCartes[i];

  /// Une famille en exemple : une leçon dont la carte nature est une plante aimée par un animal.
  late final FamilleCartes f = () {
    final toutes = FamilleCartes.toutes(Album(widget.contenu, widget.progres));
    return toutes.firstWhere((f) => (f.nature?.famille.nature ?? false) && f.nature!.animal == 'abeille' && f.pays != null, orElse: () => toutes.first);
  }();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
  }

  void _lire() => widget.progres.lectureAuto && mounted ? unawaited(Voix.instance.direClip(r.clip)) : null;
  void _aller(int n) {
    if (n < 0) return;
    if (n >= reglesCartes.length) {
      Navigator.of(context).pop();
      return;
    }
    setState(() => i = n);
    _lire();
  }

  @override
  void dispose() {
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        appBar: AppBar(backgroundColor: _nuit, foregroundColor: Colors.white, title: Text('Règle ${i + 1} sur ${reglesCartes.length}', style: _titre.copyWith(fontSize: 20))),
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 0, 18, 16),
            child: Column(children: [
              ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: (i + 1) / reglesCartes.length, minHeight: 9, color: Couleurs.or, backgroundColor: Colors.white24)),
              const SizedBox(height: 10),
              Text(r.titre, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 29, color: const Color(0xFFFFE28A))),
              Expanded(child: LayoutBuilder(key: ValueKey('dessin-$i'), builder: (context, c) => Center(child: FittedBox(fit: BoxFit.scaleDown, child: _dessin(c.biggest))))),
              SousTitre(r.texte, couleur: f.element.couleur),
              if (r.note case final n?) Padding(padding: const EdgeInsets.only(top: 8), child: Text(n, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 17))),
              const SizedBox(height: 14),
              Row(children: [
                if (i > 0) Padding(padding: const EdgeInsets.only(right: 10), child: IconButton.filled(key: const Key('regle-avant'), tooltip: 'Avant', iconSize: 30, padding: const EdgeInsets.all(14), style: IconButton.styleFrom(backgroundColor: Colors.white24, foregroundColor: Colors.white), onPressed: () => _aller(i - 1), icon: const Icon(Icons.arrow_back_rounded))),
                Expanded(child: GrosBouton(key: const Key('regle-suivante'), texte: i < reglesCartes.length - 1 ? 'Suivant' : 'J\'ai compris !', icone: Icons.arrow_forward_rounded, couleur: Couleurs.orange, hauteur: 62, onTap: () => _aller(i + 1))),
              ]),
            ]),
          ),
        ),
      );

  Widget _carte(Membre m, double w, int ordre, {double angle = 0}) => Entree(ordre: ordre * 2, echelle: 0, child: Transform.rotate(angle: angle, child: SizedBox(width: w, child: CarteDeFamille(f, m, toujours: true))));

  Widget _dessin(Size s) {
    final w = min(s.width, 520.0), h = s.height;
    // la plus grande largeur de carte qui tient en [n] colonnes et [l] lignes
    double carte(int n, int l, [double reste = 0]) => min((w - 12 * (n - 1)) / n, (h - reste - 12 * l) / l * tailleCarte.aspectRatio);
    Widget legende(String t) => Padding(padding: const EdgeInsets.only(top: 6), child: Text(t, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 17)));
    Widget sous(Membre m, double l, int o) => SizedBox(width: l, child: Column(mainAxisSize: MainAxisSize.min, children: [_carte(m, l, o), FittedBox(fit: BoxFit.scaleDown, child: legende(m.gain))]));
    return switch (r.clip) {
      'cartes-famille' || 'cartes-bienvenue' => () {
          final l = carte(3, 2);
          return Column(mainAxisSize: MainAxisSize.min, children: [
            Row(mainAxisSize: MainAxisSize.min, spacing: 12, children: [for (final (o, m) in [Membre.animal, Membre.vege, Membre.nature].indexed) _carte(m, l, o)]),
            const SizedBox(height: 12),
            Row(mainAxisSize: MainAxisSize.min, spacing: 12, children: [for (final (o, m) in [Membre.pays, Membre.element].indexed) _carte(m, l, o + 3)]),
          ]);
        }(),
      'cartes-etoiles' => Row(mainAxisSize: MainAxisSize.min, spacing: 12, children: [for (final (o, m) in [Membre.animal, Membre.vege, Membre.pays].indexed) sous(m, carte(3, 1, 40), o)]),
      'cartes-devoir' => Row(mainAxisSize: MainAxisSize.min, spacing: 18, children: [for (final (o, m) in [Membre.nature, Membre.element].indexed) sous(m, carte(2, 1, 40), o)]),
      'cartes-evolution' => Row(mainAxisSize: MainAxisSize.min, spacing: 12, children: [
          for (final (o, n) in formes.indexed)
            Entree(ordre: o * 4, echelle: 0, child: Column(mainAxisSize: MainAxisSize.min, children: [SizedBox(width: carte(3, 1, 70), child: CarteRelief(vivante: false, brillance: o * .28, aura: o == 2 ? f.element : null, enfant: (_, _) => RectoCarte(f.animal!, Metal.values[o]))), const SizedBox(height: 14), SizedBox(width: carte(3, 1, 70), child: FittedBox(fit: BoxFit.scaleDown, child: Column(children: [Row(mainAxisSize: MainAxisSize.min, children: [for (var k = 0; k <= o; k++) const Icon(Icons.star_rounded, color: Couleurs.or, size: 24)]), legende(n)])))])),
        ]),
      'cartes-forces' => Column(mainAxisSize: MainAxisSize.min, children: [
          _carte(Membre.animal, carte(1, 1, 80), 0),
          const SizedBox(height: 10),
          Wrap(spacing: 8, runSpacing: 8, alignment: WrapAlignment.center, children: [for (final (o, x) in Force.values.indexed) Entree(ordre: 2 + o * 2, child: _Pastille(x.icone, x.nom, x.couleur))]),
        ]),
      'cartes-choisir' => FittedBox(child: Row(mainAxisSize: MainAxisSize.min, children: [
          _carte(Membre.animal, carte(2, 1) * .86, 0, angle: -.06),
          Entree(ordre: 3, echelle: 0, child: Padding(padding: const EdgeInsets.symmetric(horizontal: 10), child: Text('VS', style: _titre.copyWith(fontSize: 36, color: Couleurs.or)))),
          _carte(Membre.vege, carte(2, 1) * .86, 2, angle: .06),
        ])),
      'cartes-elements' || 'cartes-avantage' => RoueElements(min(w, h)),
      'cartes-lien' => FittedBox(child: Row(mainAxisSize: MainAxisSize.min, children: [
          _carte(Membre.nature, carte(2, 1) * .84, 0),
          const Entree(ordre: 3, echelle: 0, child: Padding(padding: EdgeInsets.symmetric(horizontal: 8), child: Icon(Icons.favorite_rounded, color: Color(0xFFFF6B8E), size: 56))),
          SizedBox(width: carte(2, 1) * .84, child: Entree(ordre: 5, child: VersoDevoir(f.nature!, element: f.element))),
        ])),
      'cartes-trois-points' => Row(mainAxisSize: MainAxisSize.min, children: [for (var n = 0; n < 3; n++) Entree(ordre: n * 4, echelle: 0, child: Icon(Icons.star_rounded, color: Couleurs.or, size: min(w / 3.2, 120)))]),
      'cartes-perfect' => SizedBox.square(
          dimension: min(w, h),
          child: Stack(alignment: Alignment.center, children: [
            for (final (o, m) in Membre.values.indexed) Align(alignment: Alignment(cos(-pi / 2 + o * 2 * pi / 5) * .95, sin(-pi / 2 + o * 2 * pi / 5) * .95), child: _carte(m, min(w, h) * .27, o)),
            const Entree(ordre: 11, echelle: 0, child: Icon(Icons.auto_awesome_rounded, color: Color(0xFFFFE28A), size: 90)),
          ]),
        ),
      'cartes-magique' => SizedBox(width: carte(1, 1, 70), child: CarteRelief(aura: f.element, enfant: (p, t) => CarteMagie(CarteMagique(f.matiere, [f]), penche: p, t: t))),
      _ => SizedBox(width: carte(1, 1, 70), child: CarteRelief(aura: f.element, enfant: (p, t) => CarteUltra(f, penche: p, t: t))),
    };
  }
}

/// La ronde des éléments : chaque flèche va vers celui qu'il bat.
class RoueElements extends StatelessWidget {
  const RoueElements(this.taille, {super.key});
  final double taille;
  @override
  Widget build(BuildContext context) {
    final rond = taille * .27, r = (taille - rond) / 2, c = taille / 2;
    Offset p(double i) => Offset(c + cos(-pi / 2 + i * 2 * pi / 5) * r, c + sin(-pi / 2 + i * 2 * pi / 5) * r);
    return SizedBox.square(
      dimension: taille,
      child: Stack(children: [
        for (final (i, e) in ElementCarte.values.indexed) ...[
          Positioned(left: p(i + .5).dx - 18, top: p(i + .5).dy - 18, child: Transform.rotate(angle: (i + .5) * 2 * pi / 5, child: Icon(Icons.arrow_forward_rounded, size: 36, color: e.clair))),
          Positioned(
            left: p(i.toDouble()).dx - rond / 2,
            top: p(i.toDouble()).dy - rond / 2,
            width: rond,
            height: rond,
            child: Entree(
              ordre: i * 2,
              echelle: 0,
              child: Container(
                decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(colors: [e.clair, e.couleur]), border: Border.all(color: Colors.white, width: 3)),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(e.icone, color: e.sombre, size: rond * .42), Text(e.nom, style: _titre.copyWith(fontSize: rond * .19, color: e.sombre))]),
              ),
            ),
          ),
        ],
        // l'Amour, au milieu : il ne bat personne, il réunit
        Center(
          child: Entree(
            ordre: 11,
            echelle: 0,
            child: SizedBox.square(
              dimension: taille * .3,
              child: Stack(alignment: Alignment.center, children: [
                Icon(amour.icone, size: taille * .3, color: amour.couleur),
                Text(amour.nom, style: _titre.copyWith(fontSize: taille * .055, color: Colors.white)),
              ]),
            ),
          ),
        ),
      ]),
    );
  }
}

class _Pastille extends StatelessWidget {
  const _Pastille(this.icone, this.texte, this.couleur);
  final IconData icone;
  final String texte;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(18), border: Border.all(color: Colors.white, width: 2)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [Icon(icone, color: Colors.white, size: 21), const SizedBox(width: 5), Text(texte, style: _titre.copyWith(fontSize: 17))]),
      );
}

// ——— Le duel ———

/// Le duel contre Riko. Aucune carte n'est perdue, et on peut toujours prendre sa revanche.
class EcranDuel extends StatefulWidget {
  const EcranDuel({super.key, required this.contenu, required this.progres, this.hasard});
  final Contenu contenu;
  final Progres progres;
  final Random? hasard;
  @override
  State<EcranDuel> createState() => _EcranDuelState();
}

class _EcranDuelState extends State<EcranDuel> {
  late Duel duel = Duel(Album(widget.contenu, widget.progres), hasard: widget.hasard);
  CarteDuel? choisie;
  Force? force;
  int? resultat;
  CarteDuel? face;

  /// La carte magique est posée pour cette manche.
  bool magie = false;

  /// La carte de Noël est posée pour cette manche.
  bool noel = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _dire(['cartes-duel', 'cartes-toi']));
  }

  void _dire(List<String> clips) => unawaited(Voix.instance.direSuite(clips));

  @override
  void dispose() {
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  void _choisir(CarteDuel c) {
    if (resultat != null) return;
    final premiere = choisie == null;
    setState(() => choisie = c);
    unawaited(Sons.jouer('son-carte'));
    if (premiere) _dire(['cartes-force']);
  }

  void _jouer(Force f) {
    final c = choisie!, contre = duel.enFace;
    magie = magie && duel.magiePrete;
    noel = noel && !magie && duel.noelPret;
    final r = duel.jouer(c, f, avecMagie: magie, avecNoel: noel);
    setState(() {
      force = f;
      face = contre;
      resultat = r;
    });
    unawaited(Sons.jouer(r > 0 ? 'son-or' : r == 0 ? 'son-argent' : 'son-bronze'));
    if (duel.finie && duel.gagne) unawaited(widget.progres.gagnerDuel());
    _dire([r > 0 ? 'cartes-manche' : r == 0 ? 'cartes-egalite' : 'cartes-perdue', if (duel.finie && duel.moi != duel.lui) duel.gagne ? 'cartes-victoire' : 'cartes-revanche']);
  }

  void _suite() {
    setState(() {
      if (duel.finie) duel = Duel(Album(widget.contenu, widget.progres), hasard: widget.hasard);
      choisie = face = null;
      magie = noel = false;
      force = null;
      resultat = null;
    });
    _dire([duel.manche == 0 ? 'cartes-duel' : 'cartes-toi']);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        appBar: AppBar(
          backgroundColor: _nuit,
          foregroundColor: Colors.white,
          title: const Text('Duel contre Riko', style: _titre),
          actions: [IconButton(key: const Key('duel-info'), tooltip: 'Les règles', icon: const Icon(Icons.info_rounded, size: 30), onPressed: () => Navigator.of(context).push(_page(ReglesCartes(contenu: widget.contenu, progres: widget.progres))))],
        ),
        body: SafeArea(
          child: LayoutBuilder(builder: (context, c) {
            final large = min((c.maxWidth - 60) / 2, (c.maxHeight - 330) * tailleCarte.aspectRatio).clamp(90.0, 260.0);
            return Column(children: [
              _score(),
              const SizedBox(height: 8),
              Row(mainAxisAlignment: MainAxisAlignment.center, children: [_moi(large), SizedBox(width: 44, child: Center(child: Text('VS', style: _titre.copyWith(fontSize: 24, color: Couleurs.or)))), _riko(large)]),
              Expanded(child: Center(child: SingleChildScrollView(padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8), child: resultat == null ? _choix() : _fin()))),
              _main(),
            ]);
          }),
        ),
      );

  Widget _score() => Padding(
        padding: const EdgeInsets.symmetric(horizontal: 18),
        child: Row(children: [
          Text('Toi', style: _titre.copyWith(fontSize: 19)),
          const SizedBox(width: 6),
          for (var i = 0; i < Duel.but; i++) Icon(Icons.star_rounded, key: Key('moi-$i-${i < duel.moi}'), size: 27, color: i < duel.moi ? Couleurs.or : Colors.white24),
          const Spacer(),
          for (var i = Duel.but - 1; i >= 0; i--) Icon(Icons.star_rounded, size: 27, color: i < duel.lui ? Couleurs.or : Colors.white24),
          const SizedBox(width: 6),
          Text('Riko', style: _titre.copyWith(fontSize: 19)),
        ]),
      );

  Widget _moi(double l) {
    final c = choisie;
    return SizedBox(
      width: l,
      child: c == null
          ? AspectRatio(aspectRatio: tailleCarte.aspectRatio, child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), color: Colors.white10, border: Border.all(color: Colors.white38, width: 3)), child: Center(child: Padding(padding: const EdgeInsets.all(12), child: Text('Choisis ta carte', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 20))))))
          : Entree(key: ValueKey(c.cle), dy: 60, child: CarteRelief(vivante: c.ultra, aura: resultat == 1 || c.ultra ? c.element : null, brillance: c.ultra ? .5 : c.metal.index * .22, enfant: (p, t) => c.ultra ? CarteUltra(c.famille, penche: p, t: t) : rectoDuel(c))),
    );
  }

  Widget _riko(double l) => SizedBox(
        width: l,
        child: AnimatedSwitcher(
          duration: Anim.permises(context) ? const Duration(milliseconds: 450) : Duration.zero,
          transitionBuilder: (w, a) => AnimatedBuilder(animation: a, child: w, builder: (_, w) => Transform(alignment: Alignment.center, transform: Matrix4.identity()..setEntry(3, 2, .0014)..rotateY((1 - a.value) * pi / 2), child: w)),
          child: face == null ? const VersoCarte(Collection.foret, ValueKey('dos')) : KeyedSubtree(key: ValueKey(face!.cle), child: CarteRelief(vivante: false, aura: resultat == -1 ? face!.element : null, brillance: 0, enfant: (_, _) => rectoDuel(face!))),
        ),
      );

  Widget _choix() {
    final c = choisie;
    if (c == null) {
      // une grande invite : la flèche montre les cartes, en bas
      return Container(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 12),
        decoration: BoxDecoration(color: Colors.white10, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.or.withValues(alpha: .6), width: 2)),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(duel.pretees > 0 && duel.manche == 0 ? 'Riko te prête ${duel.pretees} carte${duel.pretees > 1 ? 's' : ''}. Gagne les tiennes avec les leçons !' : 'Touche une de tes cartes, en bas.', textAlign: TextAlign.center, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 18)),
          const Icon(Icons.keyboard_double_arrow_down_rounded, color: Couleurs.or, size: 44),
        ]),
      );
    }
    return Column(children: [
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(c.element.icone, color: c.element.clair), const SizedBox(width: 6), Flexible(child: Text('Élément ${c.element.nom}${c.aidee ? ' · animal ami +10' : ''}', style: _titre.copyWith(fontSize: 17, color: c.element.clair)))]),
      Text(effetsDuel[c.effet]!, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 14.5)),
      if (duel.magiePrete)
        Padding(
          padding: const EdgeInsets.only(top: 6),
          child: FilledButton.icon(
            key: const Key('jouer-magie'),
            style: FilledButton.styleFrom(backgroundColor: magie ? Couleurs.or : Colors.white24, foregroundColor: magie ? Couleurs.encre : Colors.white, side: const BorderSide(color: Couleurs.or, width: 2)),
            onPressed: () {
              setState(() {
                magie = !magie;
                noel = false;
              });
              if (magie) unawaited(Sons.jouer('son-etoile-3'));
            },
            icon: Icon(magie ? Icons.check_circle_rounded : Icons.auto_fix_high_rounded, size: 22),
            label: Text('Carte magique +${Duel.magie}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16)),
          ),
        ),
      if (duel.noelPret)
        Padding(
          padding: const EdgeInsets.only(top: 6),
          child: FilledButton.icon(
            key: const Key('jouer-noel'),
            style: FilledButton.styleFrom(backgroundColor: noel ? Colors.white : Couleurs.noel, foregroundColor: noel ? Couleurs.noel : Colors.white, side: const BorderSide(color: Colors.white, width: 2)),
            onPressed: () {
              setState(() {
                noel = !noel;
                magie = false;
              });
              if (noel) _dire([?duel.noel!.clip]);
            },
            icon: Icon(noel ? Icons.check_circle_rounded : (duel.noel is CarteLecteur ? Icons.auto_stories_rounded : Icons.ac_unit_rounded), size: 22),
            label: Text('${duel.noel!.etiquette} : ${duel.noel!.nom}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16)),
          ),
        ),
      const SizedBox(height: 8),
      Row(children: [
        for (final f in Force.values)
          Expanded(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: Material(
                color: f.couleur,
                borderRadius: BorderRadius.circular(20),
                child: InkWell(
                  key: Key('force-${f.name}'),
                  borderRadius: BorderRadius.circular(20),
                  onTap: () => _jouer(f),
                  child: Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Column(children: [Icon(f.icone, color: Colors.white, size: 24), Text('${c.valeur(f)}', style: _titre.copyWith(fontSize: 27, height: 1)), FittedBox(child: Text(f.nom, style: _titre.copyWith(fontSize: 15)))])),
                ),
              ),
            ),
          ),
      ]),
    ]);
  }

  Widget _fin() {
    final c = choisie!, r = resultat!, f = force!;
    final (a, b) = duel.points;
    final texte = r > 0 ? 'Manche gagnée !' : r == 0 ? 'Égalité ! On continue.' : 'Riko gagne cette manche.';
    final pourquoi = c.element.bat(face!.element) ? '${c.element.avecArticle} est plus fort${c.element == ElementCarte.eau || c.element == ElementCarte.terre ? 'e' : ''} : +20 pour toi !' : face!.element.bat(c.element) ? '${face!.element.avecArticle} donne +20 à Riko.' : null;
    return Column(children: [
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        Text('$a', style: _titre.copyWith(fontSize: 40, color: r >= 0 ? Couleurs.or : Colors.white)),
        Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: _Pastille(f.icone, f.nom, f.couleur)),
        Text('$b', style: _titre.copyWith(fontSize: 40, color: r <= 0 ? Couleurs.or : Colors.white)),
      ]),
      Text(duel.finie ? (duel.moi == duel.lui ? 'Match nul !' : duel.gagne ? 'Tu as gagné le duel !' : 'Riko a gagné ce duel.') : texte, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 23)),
      if (c.aidee) const Text('L\'Amour aide ta carte : +${CarteDuel.bonusAmour} !', textAlign: TextAlign.center, style: TextStyle(color: Color(0xFFFFC2D2), fontWeight: FontWeight.w800, fontSize: 15)),
      if (pourquoi != null) Text(pourquoi, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
      const SizedBox(height: 10),
      ConstrainedBox(constraints: const BoxConstraints(maxWidth: 380), child: GrosBouton(key: const Key('duel-suite'), texte: duel.finie ? 'Une revanche !' : 'Manche suivante', icone: duel.finie ? Icons.replay_rounded : Icons.arrow_forward_rounded, couleur: Couleurs.orange, hauteur: 58, onTap: _suite)),
    ]);
  }

  Widget _main() => SizedBox(
        height: 132,
        child: Row(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.end, children: [
          for (final (i, c) in duel.main.indexed)
            Flexible(
              child: Padding(
                padding: EdgeInsets.fromLTRB(4, 0, 4, choisie == c ? 20 : 6),
                child: GestureDetector(
                  key: Key('main-$i'),
                  onTap: () => _choisir(c),
                  child: Opacity(opacity: resultat != null ? .55 : 1, child: ConstrainedBox(constraints: const BoxConstraints(maxHeight: 108), child: rectoDuel(c))),
                ),
              ),
            ),
        ]),
      );
}
