import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_devoir.dart';
import '../widgets/carte_kit.dart';
import '../widgets/carte_pays.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/fete.dart';
import '../widgets/perfect.dart';
import '../widgets/equipe.dart';
import '../widgets/mini_jeu_attente.dart';
import '../widgets/saisie_code.dart';
import 'equipe.dart';
import 'fabrication.dart';
import 'jeu_cartes.dart';
import 'kits.dart';
import 'monde.dart';
import 'onboarding.dart';
import 'passeport.dart';

/// Fabrique un PDF (avec une barre d'avancement), puis l'imprime ou le télécharge. Un adulte donne son accord : cela
/// sort de l'application et use de l'encre.
Future<void> sortirPdf(BuildContext context, Progres progres, {required String nom, required bool imprimer, bool couche = false, required Future<Uint8List> Function(void Function(double)) fabriquer}) async {
  if (!await accordAdulte(context, progres, raison: imprimer ? 'Imprimer se fait avec un adulte.' : 'Télécharger se fait avec un adulte.') || !context.mounted) return;
  final avance = ValueNotifier<double>(0);
  final navigateur = Navigator.of(context);
  final messages = ScaffoldMessenger.of(context);
  final cle = GlobalKey<_AttentePdfState>();
  final attente = DialogRoute<void>(context: context, barrierDismissible: false, useSafeArea: false, builder: (_) => _AttentePdf(key: cle, avance: avance));
  navigateur.push(attente);
  try {
    final pdf = await fabriquer((v) => avance.value = v);
    await cle.currentState?.finirAttente(rate: pdf.isEmpty);
    if (attente.isActive) navigateur.removeRoute(attente);
    if (pdf.isEmpty) return;
    await (imprimer ? Sortie.imprimer(pdf, nom, couche: couche) : Sortie.telecharger(pdf, nom));
  } catch (_) {
    if (attente.isActive) navigateur.removeRoute(attente);
    messages.showSnackBar(const SnackBar(content: Text('Les feuilles n\'ont pas pu être préparées sur ce téléphone.')));
  }
}

/// La petite fenêtre d'avancement ; si c'est long, elle laisse la place au petit jeu.
class _AttentePdf extends StatefulWidget {
  const _AttentePdf({super.key, required this.avance});
  final ValueNotifier<double> avance;
  @override
  State<_AttentePdf> createState() => _AttentePdfState();
}

class _AttentePdfState extends State<_AttentePdf> with AttenteJouee {
  @override
  void initState() {
    super.initState();
    commencerAttente();
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: false,
        child: ValueListenableBuilder(
          valueListenable: widget.avance,
          builder: (_, v, _) => jeu
              ? Material(child: vueDuJeu(v, nom: 'Ton PDF', suite: 'À toi de jouer !'))
              : AlertDialog(
                  backgroundColor: Colors.white,
                  title: const Text('Je prépare les feuilles…', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
                  content: LinearProgressIndicator(value: v == 0 ? null : v, minHeight: 10, color: Couleurs.orange, backgroundColor: Couleurs.orangeClair),
                ),
        ),
      );
}

/// Les deux gestes, côte à côte : imprimer et télécharger. Au-dessus, pour un livre, « Lire à l'écran » ([onLire]).
class Sorties extends StatelessWidget {
  const Sorties({super.key, required this.cle, required this.onTap, this.onLire});
  final String cle;
  final void Function(bool imprimer)? onTap;
  final VoidCallback? onLire;
  @override
  Widget build(BuildContext context) => Column(mainAxisSize: MainAxisSize.min, children: [
        if (onLire != null) ...[
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(key: Key('$cle-lire'), style: FilledButton.styleFrom(backgroundColor: const Color(0xFF3E5BB8), padding: const EdgeInsets.symmetric(vertical: 13)), onPressed: onLire, icon: const Icon(Icons.auto_stories_rounded, size: 24), label: const Text('Lire à l\'écran')),
          ),
          const SizedBox(height: 9),
        ],
        _gestes(),
      ]);

  Widget _gestes() => Row(children: [
        for (final (imprimer, icone, texte) in const [(true, Icons.print_rounded, 'Imprimer'), (false, Icons.download_rounded, 'Télécharger')]) ...[
          if (!imprimer) const SizedBox(width: 10),
          Expanded(
            child: FilledButton.icon(
              key: Key('$cle-${imprimer ? 'imprimer' : 'telecharger'}'),
              style: FilledButton.styleFrom(backgroundColor: imprimer ? Couleurs.orange : Couleurs.sapin, padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 6)),
              onPressed: onTap == null ? null : () => onTap!(imprimer),
              icon: Icon(icone, size: 22),
              label: FittedBox(child: Text(texte)),
            ),
          ),
        ],
      ]);
}

/// Les vues de l'album.
enum Vue {
  equipes('Équipes', Icons.groups_rounded),
  cartes('Cartes', Icons.style_rounded),
  devoirs('Devoirs', Icons.park_rounded),
  diplomes('Diplômes', Icons.workspace_premium_rounded),
  monde('Monde', Icons.public_rounded),
  jeux('Jeux', Icons.content_cut_rounded);

  const Vue(this.nom, this.icone);
  final String nom;
  final IconData icone;
}

/// L'album de l'enfant : son score total, ses équipes, ses diplômes et toutes ses cartes, à regarder, imprimer ou télécharger.
class EcranAlbum extends StatefulWidget {
  const EcranAlbum({super.key, required this.contenu, required this.progres, this.vue = Vue.equipes});
  final Vue vue;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranAlbum> createState() => _EcranAlbumState();
}

class _EcranAlbumState extends State<EcranAlbum> {
  /// La matière affichée ; null : toutes les cartes gagnées.
  String? matiere;

  Progres get p => widget.progres;

  late Vue vue = widget.vue;

  void _diplomes(List<FeuilleDiplome> d, String nom, bool imprimer) => sortirPdf(context, p, nom: nom, imprimer: imprimer, couche: true, fabriquer: (_) => pdfDiplomes(context, d));

  void _cartes(List<(CarteAlbum, Metal)> c, String nom, bool imprimer) => sortirPdf(context, p, nom: nom, imprimer: imprimer, fabriquer: (avance) => pdfCartes(context, [for (final (x, m) in c) carteDeLecon(x, m)], avance: avance));

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: Couleurs.creme, title: Text(p.surnom.isEmpty ? 'Mon album' : 'L\'album de ${p.surnom}'), actions: const [EcouterClips(['visite-album'], couleur: Couleurs.sapin)]),
        body: ListenableBuilder(listenable: p, builder: (context, _) => _page(context, Album(widget.contenu, p))),
      );

  Widget _page(BuildContext context, Album a) => CustomScrollView(slivers: [
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(18, 8, 18, 14),
          sliver: SliverList.list(children: [
            _Score(a),
            const SizedBox(height: 14),
            GrosBouton(key: const Key('album-passeport'), texte: 'Mon passeport', sousTexte: 'Éléments, école, cartes et découvertes', icone: Icons.explore_rounded, couleur: Couleurs.sapin, onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPasseport(contenu: widget.contenu, progres: p)))),
            const SizedBox(height: 14),
            _ChoixCollection(p),
            const SizedBox(height: 14),
            GrosBouton(key: const Key('jeu-cartes'), texte: 'Le jeu des cartes', sousTexte: 'Familles, duels et cartes $nomUltra', icone: Icons.auto_awesome_rounded, couleur: ElementCarte.ether.couleur, onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeuCartes(contenu: widget.contenu, progres: p)))),
            const SizedBox(height: 10),
            TextButton.icon(
              key: const Key('regle-cartes'),
              icon: const Icon(Icons.play_circle_fill_rounded, color: Couleurs.violet, size: 28),
              label: const Text('Comment on joue ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.violet)),
              onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => Parcours(pages: pagesCartes, progres: p, etiquette: 'Les cartes', onFini: () => Navigator.of(context).pop()))),
            ),
            const SizedBox(height: 14),
            Row(children: [
              for (final v in Vue.values)
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 3),
                    child: Carte(
                      key: Key('vue-${v.name}'),
                      couleur: vue == v ? Couleurs.orange : Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      onTap: () => setState(() => vue = v),
                      child: Column(children: [
                        Icon(v.icone, color: vue == v ? Colors.white : Couleurs.orange),
                        FittedBox(child: Text(v.nom, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 14, color: vue == v ? Colors.white : Couleurs.encre))),
                      ]),
                    ),
                  ),
                ),
            ]),
          ]),
        ),
        ...switch (vue) { Vue.equipes => _vueEquipes(context, a), Vue.cartes => _vueCartes(context, a), Vue.diplomes => _vueDiplomes(context, a), Vue.monde => [_bloc([VueMonde(contenu: widget.contenu, progres: p)])], Vue.jeux => _vueJeux(context), Vue.devoirs => _vueDevoirs(context) },
      ]);

  SliverPadding _bloc(List<Widget> enfants) => SliverPadding(padding: const EdgeInsets.fromLTRB(18, 0, 18, 14), sliver: SliverList.list(children: enfants));

  SliverPadding _grille(double largeur, double ratio, int n, Widget Function(BuildContext, int) un) => SliverPadding(
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 28),
        sliver: SliverGrid.builder(
          gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: largeur, mainAxisSpacing: 12, crossAxisSpacing: 12, childAspectRatio: ratio),
          itemCount: n,
          itemBuilder: un,
        ),
      );

  List<Widget> _vueEquipes(BuildContext context, Album a) {
    final t = Theme.of(context).textTheme;
    final salles = widget.contenu.salles;
    final entamees = [for (final s in salles) if (a.diplome(s).faites > 0) s];
    final pages = entamees.fold(1, (n, s) => n + PageEquipe.pages(a, s));
    return [
      _bloc([
        Text('Chaque matière est une équipe. Termine ses leçons pour recruter les joueurs ; son prof est le capitaine !', style: t.bodyMedium),
        if (entamees.isNotEmpty) ...[
          const SizedBox(height: 12),
          Sorties(cle: 'album', onLire: () => fabriquerLivre(context, p, titre: 'L\'album de Riko', fichier: '', pages: pages, couverture: CouvertureAlbum(album: a), lire: true, fabriquer: (c, av) => pdfAlbum(c, a, entamees, avance: av)), onTap: (i) => sortirPdf(context, p, nom: 'Album-Riko', imprimer: i, fabriquer: (av) => pdfAlbum(context, a, entamees, avance: av))),
          const SizedBox(height: 6),
          Text('Mon album en papier : la couverture et mes équipes, $pages pages.', textAlign: TextAlign.center, style: t.bodySmall),
        ],
      ]),
      _grille(190, .86, salles.length, (context, i) => VignetteEquipe(
            salle: salles[i],
            album: a,
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranEquipe(salle: salles[i], contenu: widget.contenu, progres: p))),
          )),
    ];
  }

  FamilleDevoir? famille;

  /// Les cartes des devoirs : la nature (arbres et fleurs), le matériel, et les objets du jeu des éléments.
  List<Widget> _vueDevoirs(BuildContext context) {
    final gagnees = p.cartesDevoirs, faits = {for (final c in gagnees) c.id};
    // rien de gagné : on montre des cartes mystère, pour donner envie
    final liste = famille != null ? CarteDevoir.de(famille!) : gagnees.isEmpty ? [for (final f in FamilleDevoir.values) ...CarteDevoir.de(f).take(1)] : gagnees.reversed.toList();
    int n(FamilleDevoir f) => gagnees.where((c) => c.famille == f).length;
    return [
      _bloc([
        Text(gagnees.isEmpty ? 'Fais ton premier devoir, en bas d\'une leçon : il te fait gagner une carte et des crédits !' : 'Un devoir, une carte ! Tu en as gagné ${gagnees.length} sur ${CarteDevoir.toutes.length}.', style: Theme.of(context).textTheme.bodyMedium),
        const SizedBox(height: 10),
        Center(child: Credits('${p.creditsAventure} crédits pour l\'aventure', taille: 18)),
        const SizedBox(height: 10),
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final f in [null, ...FamilleDevoir.values])
            ChoiceChip(
              key: Key('famille-${f?.name ?? 'gagnees'}'),
              showCheckmark: false,
              avatar: f == null ? null : Icon(iconeDevoir(f), size: 19, color: famille == f ? Colors.white : couleurDevoir(f)),
              label: Text(f == null ? 'Gagnées' : '${f.nom} ${n(f)}/${CarteDevoir.de(f).length}'),
              labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: famille == f ? Colors.white : Couleurs.encre),
              selected: famille == f,
              selectedColor: f == null ? Couleurs.orange : couleurDevoir(f),
              onSelected: (_) => setState(() => famille = f),
            ),
        ]),
      ]),
      _grille(190, tailleCarte.aspectRatio, liste.length, (context, i) {
        final c = liste[i], g = faits.contains(c.id), f = FamilleCartes(widget.contenu.activites.firstWhere((a) => a.num == c.num), Album(widget.contenu, p));
        return GestureDetector(
          key: Key('carte-devoir-${c.num}'),
          onTap: !g ? null : () => voirCarteDevoir(context, f),
          child: RectoDevoir(f, gagnee: g),
        );
      }),
    ];
  }

  /// L'album des jeux en papier : à gagner, gagnés, puis fabriqués à la maison.
  List<Widget> _vueJeux(BuildContext context) {
    final gagnes = p.kitsGagnes, faits = kits.where(p.kitFabrique).length;
    return [
      _bloc([
        Bulle('Quand tu as fabriqué un jeu, touche sa carte puis « Je l\'ai fabriqué » : je pose mon tampon !', lu: 'Voici l\'album de tes jeux en papier. Quand tu en as fabriqué un, touche le bouton : je pose mon tampon !', clip: 'kits-album', couleur: Couleurs.violet, taille: 16),
        const SizedBox(height: 12),
        Row(children: [
          for (final (n, t, ic, c) in [(gagnes.length, 'gagnés', Icons.emoji_events_rounded, Couleurs.orange), (faits, 'fabriqués', Icons.content_cut_rounded, Couleurs.vert)])
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4),
                child: Carte(padding: const EdgeInsets.all(10), child: FittedBox(fit: BoxFit.scaleDown, child: Row(children: [Icon(ic, color: c), Text(' $n / ${kits.length} $t', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16))]))),
              ),
            ),
        ]),
        const SizedBox(height: 12),
        Sorties(cle: 'album-jeux', onLire: () => fabriquerLivre(context, p, titre: 'L\'album des jeux', fichier: '', pages: PageAlbumKits.pages(p), couverture: PageAlbumKits(progres: p, page: 0), lire: true, fabriquer: (c, av) => pdfAlbumKits(c, p, avance: av)), onTap: (i) => sortirPdf(context, p, nom: 'Album-des-jeux', imprimer: i, fabriquer: (av) => pdfAlbumKits(context, p, avance: av))),
        const SizedBox(height: 6),
        const Text('Mon album de jeux en papier, pour y coller mes cartes.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
      ]),
      _grille(210, .69, kits.length, (context, i) {
        final k = kits[i];
        return GestureDetector(
          key: Key('album-kit-${k.id}'),
          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: k, contenu: widget.contenu, progres: p))),
          child: Stack(clipBehavior: Clip.none, children: [RectoKit(k), Positioned(right: -2, bottom: 0, child: TamponKit(k, p))]),
        );
      }),
    ];
  }

  List<Widget> _vueDiplomes(BuildContext context, Album a) {
    final gagnes = a.diplomes.where((d) => d.gagne).toList();
    final ordre = [...a.diplomes]..sort((x, y) => (y.faites / max(1, y.lecons)).compareTo(x.faites / max(1, x.lecons)));
    return [
      _bloc([
        Carte(
          child: Column(children: [
            GestureDetector(key: const Key('grand-diplome'), onTap: () => _voirDiplome(a.grandDiplome, 'Diplome-Riko'), child: FeuilleAffichee(a.grandDiplome)),
            const SizedBox(height: 12),
            Sorties(cle: 'grand-diplome', onTap: (i) => _diplomes([a.grandDiplome], 'Diplome-Riko', i)),
          ]),
        ),
        const SizedBox(height: 14),
        Text('Complète une équipe pour gagner son diplôme, avec ta note et tes étoiles.', style: Theme.of(context).textTheme.bodyMedium),
        if (gagnes.length > 1) ...[
          const SizedBox(height: 10),
          Sorties(cle: 'diplomes', onTap: (i) => _diplomes([for (final d in gagnes) a.feuille(d)], 'Diplomes-Riko', i)),
        ],
      ]),
      _grille(150, 1, ordre.length, (context, i) => _VignetteDiplome(ordre[i], onTap: ordre[i].gagne ? () => _voirDiplome(a.feuille(ordre[i]), 'Diplome-${ordre[i].matiere.id}') : null)),
    ];
  }

  List<Widget> _vueCartes(BuildContext context, Album a) {
    final t = Theme.of(context).textTheme;
    final salle = widget.contenu.salles.where((s) => s.id == matiere).firstOrNull;
    final cartes = salle == null ? [for (final (c, m) in a.gagnees) (c, m as Metal?)] : a.cartes(salle);
    final gagnees = [for (final (c, m) in cartes) if (m != null) (c, m)];
    return [
      _bloc([
        Text(
          a.gagnees.isEmpty ? 'Termine une leçon pour gagner ta première carte !' : 'Plus tu gagnes d\'étoiles dans une leçon, plus sa carte est précieuse : bronze, argent, puis or.',
          style: t.bodyMedium,
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 46,
          child: ListView(scrollDirection: Axis.horizontal, children: [
            for (final (id, titre, couleur) in [(null, 'Gagnées', Couleurs.orange), for (final s in widget.contenu.salles) (s.id, s.matiere.titre, couleurHex(s.matiere.couleur))])
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  key: Key('filtre-${id ?? 'gagnees'}'),
                  showCheckmark: false,
                  label: Text(titre),
                  labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: matiere == id ? Colors.white : Couleurs.encre),
                  selected: matiere == id,
                  selectedColor: couleur,
                  onSelected: (_) => setState(() => matiere = id),
                ),
              ),
          ]),
        ),
        if (gagnees.isNotEmpty) ...[
          const SizedBox(height: 10),
          Sorties(cle: 'cartes', onTap: (i) => _cartes(gagnees, 'Cartes-Riko${salle == null ? '' : '-${salle.id}'}', i)),
          const SizedBox(height: 6),
          Text(
            '${gagnees.length} carte${gagnees.length > 1 ? 's' : ''}, ${(gagnees.length / 9).ceil()} feuille${gagnees.length > 9 ? 's' : ''} A4. Pour le dos des cartes, choisissez « recto verso, bord long ».',
            textAlign: TextAlign.center,
            style: t.bodySmall,
          ),
        ],
      ]),
      _grille(190, tailleCarte.aspectRatio, cartes.length, (context, i) {
        final (c, m) = cartes[i];
        if (m == null) return CarteAGagner(c);
        return GestureDetector(key: Key('carte-${c.cle}'), onTap: () => voirCarte(context, p, c, m), child: RectoCarte(c, m));
      }),
    ];
  }

  Future<void> _voirDiplome(FeuilleDiplome d, String nom) => showDialog<void>(
        context: context,
        builder: (_) => Dialog(
          insetPadding: const EdgeInsets.all(14),
          backgroundColor: Colors.white,
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              InteractiveViewer(child: d),
              const SizedBox(height: 12),
              Sorties(cle: 'diplome', onTap: (i) => _diplomes([d], nom, i)),
            ]),
          ),
        ),
      );
}

/// Une carte en grand, à retourner, imprimer ou télécharger.
Future<void> voirCarte(BuildContext context, Progres progres, CarteAlbum c, Metal m) => showDialog<void>(
      context: context,
      barrierColor: const Color(0xE6123528),
      builder: (dialogue) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        insetPadding: const EdgeInsets.all(22),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Flexible(child: CarteARetourner(recto: RectoCarte(c, m), verso: VersoFiche(c), mystere: VersoCarte(c.collection), eclat: m.eclat)),
          const SizedBox(height: 8),
          const Text('Touche ou fais glisser la carte pour la retourner', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          if (!c.maitresse) ...[
            Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              BoutonInfo(key: const Key('info-carte'), couleur: ElementCarte.deMatiere(c.matiere.id).couleur, clips: ['cartes-${ElementCarte.deMatiere(c.matiere.id).name}', if (effetsDuel.containsKey(c.code)) 'cartes-effet-${c.code}', 'cartes-evolution']),
              if (m != Metal.bronze) ...[
                const SizedBox(width: 10),
                Flexible(
                  child: FilledButton.icon(
                    key: const Key('metamorphose'),
                    style: FilledButton.styleFrom(backgroundColor: Couleurs.violet, side: const BorderSide(color: Colors.white, width: 2.5), padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11)),
                    onPressed: () => Metamorphose.montrer(context, c, m, ElementCarte.deMatiere(c.matiere.id)),
                    icon: const Icon(Icons.bolt_rounded, size: 26),
                    label: const FittedBox(child: Text('Métamorphose', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19))),
                  ),
                ),
              ],
            ]),
            const SizedBox(height: 10),
          ],
          Sorties(cle: 'carte', onTap: (i) => sortirPdf(context, progres, nom: 'Carte-${c.nom}', imprimer: i, fabriquer: (av) => pdfCartes(context, [carteDeLecon(c, m)], avance: av))),
        ]),
      ),
    );

/// « Ma collection » : les animaux de la forêt ou les Végéfruités, au choix de l'enfant.
class _ChoixCollection extends StatelessWidget {
  const _ChoixCollection(this.p);
  final Progres p;
  @override
  Widget build(BuildContext context) => Row(children: [
        for (final c in Collection.values) ...[
          if (c.index > 0) const SizedBox(width: 10),
          Expanded(
            child: Semantics(
              selected: p.collection == c,
              child: Carte(
                key: Key('collection-${c.name}'),
                padding: const EdgeInsets.all(8),
                couleur: p.collection == c ? c.clair : Colors.white,
                bord: p.collection == c ? c.couleur : null,
                onTap: () => p.choisirCollection(c),
                child: Row(children: [
                  ClipRRect(borderRadius: BorderRadius.circular(12), child: Image.asset(c.image(c.vedette), width: 52, height: 52, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox(width: 52, height: 52))),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      FittedBox(fit: BoxFit.scaleDown, child: Text(c.nom, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, height: 1.1))),
                      Text(p.collection == c ? 'Ma collection' : c.lieu, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                    ]),
                  ),
                ]),
              ),
            ),
          ),
        ],
      ]);
}

/// Le score total Renardeau, son détail, et le compte des cartes par métal.
class _Score extends StatelessWidget {
  const _Score(this.a);
  final Album a;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          gradient: const LinearGradient(colors: [Couleurs.sapin, Color(0xFF2E7D5B)], begin: Alignment.topLeft, end: Alignment.bottomRight),
          borderRadius: BorderRadius.circular(26),
        ),
        child: Column(children: [
          Row(children: [
            const Renardeau('eleve-trophee', hauteur: 112),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Text('Score total Riko', style: TextStyle(color: Color(0xFFDDF3E6), fontWeight: FontWeight.w800)),
                Text('${a.score}', key: const Key('score'), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 52, height: 1, color: Couleurs.or)),
                for (final (nom, n) in a.detailScore)
                  if (n > 0) Text('$nom : $n', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),
              ]),
            ),
          ]),
          const SizedBox(height: 12),
          Row(children: [
            for (final m in Metal.values.reversed) ...[
              if (m != Metal.or) const SizedBox(width: 8),
              Expanded(
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), gradient: LinearGradient(colors: [m.couleur, m.eclat, m.couleur])),
                  child: Column(children: [
                    Text('${a.combien(m)}', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 24, height: 1.1, color: m.sombre)),
                    Text(m.nom, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: m.sombre)),
                  ]),
                ),
              ),
            ],
          ]),
          const SizedBox(height: 8),
          Text('${a.gagnees.length} cartes sur ${a.possibles}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
        ]),
      );
}

class _VignetteDiplome extends StatelessWidget {
  const _VignetteDiplome(this.d, {this.onTap});
  final DiplomeMatiere d;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final couleur = d.gagne ? d.metal.couleur : const Color(0xFFB9AD99);
    return SizedBox(
      width: 134,
      child: Carte(
        key: Key('diplome-${d.matiere.id}'),
        bord: couleur,
        padding: const EdgeInsets.fromLTRB(8, 8, 8, 6),
        onTap: onTap,
        child: Column(children: [
          Icon(d.gagne ? Icons.workspace_premium_rounded : Icons.lock_rounded, color: couleur, size: 38),
          Expanded(child: Center(child: Text(d.matiere.titre, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, height: 1.1)))),
          Text(d.gagne ? d.metal.nom : '${d.faites} / ${d.lecons} leçons', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5, color: d.gagne ? d.metal.sombre : const Color(0xFF6F6455))),
        ]),
      ),
    );
  }
}

/// Une carte qui se retourne au toucher ou en la faisant glisser. Elle arrive face cachée, puis se dévoile dans un
/// éclat de lumière.
class CarteARetourner extends StatefulWidget {
  const CarteARetourner({super.key, required this.recto, required this.verso, required this.mystere, required this.eclat, this.attente = const Duration(milliseconds: 450)});

  /// [mystere] : le dos montré à l'arrivée, avant de savoir quelle carte c'est.
  final Widget recto, verso, mystere;
  final Color eclat;

  /// Le temps passé face cachée avant de se dévoiler.
  final Duration attente;
  @override
  State<CarteARetourner> createState() => _CarteARetournerState();
}

class _CarteARetournerState extends State<CarteARetourner> with TickerProviderStateMixin {
  /// En demi-tours : pair, le recto ; impair, le dos.
  late final _tour = AnimationController.unbounded(vsync: this);
  late final _eclat = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100));
  bool _arrivee = false, _devoilee = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_arrivee) return;
    _arrivee = true;
    if (!Anim.permises(context)) {
      _devoilee = true;
      return;
    }
    _tour.value = -1;
    Future.delayed(widget.attente, () {
      if (mounted && _tour.value == -1) _vers(0);
    });
  }

  @override
  void dispose() {
    _tour.dispose();
    _eclat.dispose();
    super.dispose();
  }

  Future<void> _vers(int face) async {
    if (!Anim.permises(context)) {
      _tour.value = face.toDouble();
      return;
    }
    await _tour.animateTo(face.toDouble(), duration: const Duration(milliseconds: 850), curve: Curves.easeInOutBack);
    if (mounted && face.isEven && _tour.value == face) await _eclat.forward(from: 0);
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, place) => GestureDetector(
          key: const Key('retourner'),
          onTap: () => _vers(_tour.value.round() + 1),
          onHorizontalDragUpdate: (d) => _tour.value += d.primaryDelta! / (place.maxWidth.isFinite ? place.maxWidth : 300),
          onHorizontalDragEnd: (d) => _vers((_tour.value + (d.primaryVelocity ?? 0) / 2000).round()),
          child: AnimatedBuilder(
            animation: Listenable.merge([_tour, _eclat]),
            builder: (_, _) {
              final angle = _tour.value * pi;
              final dos = cos(angle) < 0;
              if (!dos) _devoilee = true;
              // la carte se soulève un peu au milieu du tour
              final leve = sin(angle).abs();
              return Transform(
                alignment: Alignment.center,
                transform: Matrix4.identity()
                  ..setEntry(3, 2, .0014)
                  ..scaleByDouble(1 + .07 * leve, 1 + .07 * leve, 1, 1)
                  ..rotateY(dos ? angle + pi : angle)
                  ..rotateZ(.05 * sin(angle)),
                child: CustomPaint(
                  foregroundPainter: EclatCarte(_eclat.value, widget.eclat),
                  child: DecoratedBox(
                    decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: .28), blurRadius: 10 + 22 * leve, offset: Offset(0, 4 + 14 * leve))]),
                    child: dos ? (_devoilee ? widget.verso : widget.mystere) : widget.recto,
                  ),
                ),
              );
            },
          ),
        ),
      );
}

/// La récompense de fin de leçon : la carte gagnée, ou passée au métal suivant. Rien si l'enfant n'a pas fait mieux.
class CarteGagnee extends StatelessWidget {
  const CarteGagnee({super.key, required this.contenu, required this.progres, required this.activite, required this.avant, this.largeur = 190});
  final Contenu contenu;
  final Progres progres;
  final Activite activite;

  /// Les étoiles de la leçon avant cette partie.
  final int avant;
  final double largeur;

  /// Montre la fête, puis la carte du monde si l'enfant veut choisir son pays tout de suite.
  static Future<void> feter(BuildContext context, {required Contenu contenu, required Progres progres, required Fete fete}) async {
    final choisir = await Fete.montrer(context, fete);
    if (choisir && context.mounted) await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAlbum(contenu: contenu, progres: progres, vue: Vue.monde)));
  }

  /// La fête du résultat, avec la carte si elle vient d'être gagnée ou améliorée.
  static Fete fete({required Contenu contenu, required Progres progres, required Activite activite, required int avant, required int etoiles, required Color couleur, (int, int)? score}) {
    final a = Album(contenu, progres);
    final num = activite.num, mieux = progres.etoiles(num) > avant, parfait = mieux && progres.etoiles(num) == 3;
    final carte = mieux ? a.deLecon(activite) : null;
    final code = TourDuMonde.paysDe(num);
    return Fete(
      titre: const ['Courage !', 'Bien joué !', 'Super !', 'Champion !'][etoiles.clamp(0, 3)],
      couleur: couleur,
      etoiles: etoiles,
      score: score,
      recto: carte == null ? null : RectoCarte(carte, a.metalLecon(num)!),
      verso: carte == null ? null : VersoCarte(carte.collection),
      nom: carte?.nom,
      sonCarte: a.collection == Collection.vege ? 'son-vegefruit' : 'son-animal',
      encore: 3 - progres.etoiles(num),
      monde: parfait && carte != null && Monde.pays.isNotEmpty ? MondeFete(conquis: progres.paysConquis, pays: code == null ? null : Monde.de(code), aChoisir: code == null ? progres.paysAConquerir(contenu) : 0) : null,
    );
  }

  @override
  Widget build(BuildContext context) {
    final a = Album(contenu, progres);
    final carte = a.deLecon(activite), metal = a.metalLecon(activite.num);
    if (carte == null || metal == null || progres.etoiles(activite.num) <= avant) return const SizedBox.shrink();
    final diplome = a.diplome(contenu.salleDuChapitre(activite.chap));
    return Column(key: const Key('carte-gagnee'), mainAxisSize: MainAxisSize.min, children: [
      Text(
        avant == 0 ? 'Tu gagnes ${carte.nom} !' : 'Ta carte passe en ${metal.nom.toLowerCase()} !',
        textAlign: TextAlign.center,
        style: Theme.of(context).textTheme.titleLarge!.copyWith(color: metal.sombre),
      ),
      const SizedBox(height: 8),
      SizedBox(
        width: largeur,
        child: Stack(clipBehavior: Clip.none, children: [
          Entree(echelle: .3, child: CarteARetourner(recto: RectoCarte(carte, metal), verso: VersoFiche(carte), mystere: VersoCarte(carte.collection), eclat: metal.eclat, attente: const Duration(milliseconds: 900))),
          // le coup de tampon, une fois la carte dévoilée
          Positioned(right: -26, bottom: -8, child: IgnorePointer(child: Entree(ordre: 24, echelle: 2.4, dy: 0, child: Tampon(metal, taille: 78)))),
        ]),
      ),
      if (diplome.gagne && avant == 0) ...[
        const SizedBox(height: 8),
        Text('Équipe complète ! Ton diplôme : ${diplome.matiere.titre}', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium!.copyWith(color: Couleurs.orange)),
      ],
      if (metal == Metal.or)
        if (TourDuMonde.paysDe(activite.num) case final code?) ...[
          const SizedBox(height: 8),
          Row(mainAxisSize: MainAxisSize.min, children: [
            Drapeau(Monde.de(code), largeur: 44),
            const SizedBox(width: 10),
            Flexible(child: Text('Et un pays : ${Monde.de(code).nom} est à toi !', key: const Key('pays-offert'), style: Theme.of(context).textTheme.titleMedium!.copyWith(color: const Color(0xFF155A96)))),
          ]),
        ],
      const SizedBox(height: 6),
      const Text('Ton nouveau joueur est dans l\'album.', style: TextStyle(fontWeight: FontWeight.w700)),
    ]);
  }
}
