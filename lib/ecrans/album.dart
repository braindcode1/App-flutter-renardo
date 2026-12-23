import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/communs.dart';
import '../widgets/equipe.dart';
import '../widgets/saisie_code.dart';
import 'equipe.dart';

/// Fabrique un PDF (avec une barre d'avancement), puis l'imprime ou le télécharge. Un adulte donne son accord : cela
/// sort de l'application et use de l'encre.
Future<void> sortirPdf(BuildContext context, Progres progres, {required String nom, required bool imprimer, bool couche = false, required Future<Uint8List> Function(void Function(double)) fabriquer}) async {
  if (!await accordAdulte(context, progres, raison: imprimer ? 'Imprimer se fait avec un adulte.' : 'Télécharger se fait avec un adulte.') || !context.mounted) return;
  final avance = ValueNotifier<double>(0);
  final navigateur = Navigator.of(context);
  final messages = ScaffoldMessenger.of(context);
  final attente = DialogRoute<void>(
    context: context,
    barrierDismissible: false,
    builder: (_) => PopScope(
      canPop: false,
      child: AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Je prépare les feuilles…', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: ValueListenableBuilder(valueListenable: avance, builder: (_, v, _) => LinearProgressIndicator(value: v == 0 ? null : v, minHeight: 10, color: Couleurs.orange, backgroundColor: Couleurs.orangeClair)),
      ),
    ),
  );
  navigateur.push(attente);
  try {
    final pdf = await fabriquer((v) => avance.value = v);
    if (attente.isActive) navigateur.removeRoute(attente);
    if (pdf.isEmpty) return;
    await (imprimer ? Sortie.imprimer(pdf, nom, couche: couche) : Sortie.telecharger(pdf, nom));
  } catch (_) {
    if (attente.isActive) navigateur.removeRoute(attente);
    messages.showSnackBar(const SnackBar(content: Text('Les feuilles n\'ont pas pu être préparées sur ce téléphone.')));
  }
}

/// Les deux gestes, côte à côte : imprimer et télécharger.
class Sorties extends StatelessWidget {
  const Sorties({super.key, required this.cle, required this.onTap});
  final String cle;
  final void Function(bool imprimer)? onTap;
  @override
  Widget build(BuildContext context) => Row(children: [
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

/// Les trois vues de l'album.
enum Vue {
  equipes('Équipes', Icons.groups_rounded),
  cartes('Cartes', Icons.style_rounded),
  diplomes('Diplômes', Icons.workspace_premium_rounded);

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

  void _cartes(List<(CarteAlbum, Metal)> c, String nom, bool imprimer) => sortirPdf(context, p, nom: nom, imprimer: imprimer, fabriquer: (avance) => pdfCartes(context, c, avance: avance));

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: Couleurs.creme, title: Text(p.surnom.isEmpty ? 'Mon album' : 'L\'album de ${p.surnom}')),
        body: ListenableBuilder(listenable: p, builder: (context, _) => _page(context, Album(widget.contenu, p))),
      );

  Widget _page(BuildContext context, Album a) => CustomScrollView(slivers: [
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(18, 8, 18, 14),
          sliver: SliverList.list(children: [
            _Score(a),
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
                        Text(v.nom, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: vue == v ? Colors.white : Couleurs.encre)),
                      ]),
                    ),
                  ),
                ),
            ]),
          ]),
        ),
        ...switch (vue) { Vue.equipes => _vueEquipes(context, a), Vue.cartes => _vueCartes(context, a), Vue.diplomes => _vueDiplomes(context, a) },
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
        Text('Chaque matière est une équipe. Termine ses leçons pour recruter les joueurs ; Renardeau est le capitaine !', style: t.bodyMedium),
        if (entamees.isNotEmpty) ...[
          const SizedBox(height: 12),
          Sorties(cle: 'album', onTap: (i) => sortirPdf(context, p, nom: 'Album-Renardeau', imprimer: i, fabriquer: (av) => pdfAlbum(context, a, entamees, avance: av))),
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

  List<Widget> _vueDiplomes(BuildContext context, Album a) {
    final gagnes = a.diplomes.where((d) => d.gagne).toList();
    final ordre = [...a.diplomes]..sort((x, y) => (y.faites / max(1, y.lecons)).compareTo(x.faites / max(1, x.lecons)));
    return [
      _bloc([
        Carte(
          child: Column(children: [
            GestureDetector(key: const Key('grand-diplome'), onTap: () => _voirDiplome(a.grandDiplome, 'Diplome-Renardeau'), child: FeuilleAffichee(a.grandDiplome)),
            const SizedBox(height: 12),
            Sorties(cle: 'grand-diplome', onTap: (i) => _diplomes([a.grandDiplome], 'Diplome-Renardeau', i)),
          ]),
        ),
        const SizedBox(height: 14),
        Text('Complète une équipe pour gagner son diplôme, avec ta note et tes étoiles.', style: Theme.of(context).textTheme.bodyMedium),
        if (gagnes.length > 1) ...[
          const SizedBox(height: 10),
          Sorties(cle: 'diplomes', onTap: (i) => _diplomes([for (final d in gagnes) a.feuille(d)], 'Diplomes-Renardeau', i)),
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
          Sorties(cle: 'cartes', onTap: (i) => _cartes(gagnees, 'Cartes-Renardeau${salle == null ? '' : '-${salle.id}'}', i)),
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
          Flexible(child: CarteARetourner(RectoCarte(c, m))),
          const SizedBox(height: 8),
          const Text('Touche la carte pour la retourner', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          Sorties(cle: 'carte', onTap: (i) => sortirPdf(context, progres, nom: 'Carte-${c.nom}', imprimer: i, fabriquer: (av) => pdfCartes(context, [(c, m)], avance: av))),
        ]),
      ),
    );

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
                const Text('Score total Renardeau', style: TextStyle(color: Color(0xFFDDF3E6), fontWeight: FontWeight.w800)),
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

/// Une carte qui se retourne au toucher.
class CarteARetourner extends StatefulWidget {
  const CarteARetourner(this.recto, {super.key});
  final Widget recto;
  @override
  State<CarteARetourner> createState() => _CarteARetournerState();
}

class _CarteARetournerState extends State<CarteARetourner> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 450));
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => GestureDetector(
        key: const Key('retourner'),
        onTap: () {
          final verso = _c.value < .5;
          Anim.permises(context) ? (verso ? _c.forward() : _c.reverse()) : _c.value = verso ? 1 : 0;
        },
        child: AnimatedBuilder(
          animation: _c,
          builder: (_, _) {
            final angle = _c.value * pi;
            final dos = angle > pi / 2;
            return Transform(
              alignment: Alignment.center,
              transform: Matrix4.identity()
                ..setEntry(3, 2, .0012)
                ..rotateY(dos ? angle - pi : angle),
              child: dos ? const VersoCarte() : widget.recto,
            );
          },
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
      SizedBox(width: largeur, child: Entree(echelle: .3, child: CarteARetourner(RectoCarte(carte, metal)))),
      if (diplome.gagne && avant == 0) ...[
        const SizedBox(height: 8),
        Text('Équipe complète ! Ton diplôme : ${diplome.matiere.titre}', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium!.copyWith(color: Couleurs.orange)),
      ],
      const SizedBox(height: 6),
      const Text('Ton nouveau joueur est dans l\'album.', style: TextStyle(fontWeight: FontWeight.w700)),
    ]);
  }
}
