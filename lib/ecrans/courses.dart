import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/livre_recettes_pdf.dart';
import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/cantine.dart';
import '../data/courses.dart';
import '../data/eleves.dart';
import '../data/progres.dart';
import '../jeux/liste_famille.dart';
import '../jeux/partie_en_ligne.dart';
import '../widgets/anim.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart' show Bulle, EcouterClips;
import '../widgets/porte_parentale.dart';
import 'fabrication.dart';
import 'recettes.dart';

const _maison = Color(0xFF55606E), _placard = Color(0xFF9A5B00);

/// « 3 recettes, 21 produits » ; ouvre la liste de courses.
void ouvrirCourses(BuildContext context, Cantine c, Progres p) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCourses(cantine: c, progres: p)));

/// Met une ou plusieurs recettes dans la liste, et propose d'aller la voir.
Future<void> mettreDansLaListe(BuildContext context, Cantine c, Progres p, List<Recette> l, int personnes) async {
  final courses = await Courses.charger(c, p.prefs);
  l.length == 1 ? courses.mettre(l.single, personnes) : courses.mettreTout(l, personnes);
  if (!context.mounted) return;
  ScaffoldMessenger.of(context)
    ..clearSnackBars()
    ..showSnackBar(SnackBar(
      duration: const Duration(seconds: 4),
      persist: false,
      content: Text(l.length == 1 ? 'C\'est dans ta liste de courses !' : '${l.length} recettes dans ta liste de courses !', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
      action: SnackBarAction(label: 'Voir la liste', textColor: const Color(0xFFFFD98A), onPressed: () => ouvrirCourses(context, c, p)),
    ));
}

/// Imprime ou enregistre une seule recette, pour le bon nombre de personnes.
Future<void> imprimerRecette(BuildContext context, Progres p, Recette r, int personnes, {required bool imprimer}) => fabriquerLivre(
      context,
      p,
      titre: r.nom,
      fichier: 'Recette-Riko-${r.id}',
      pages: 1,
      couverture: PhotoRecette(r),
      imprimer: imprimer,
      fabriquer: (_, avance) => pdfUneRecette(r, personnes, avance: avance),
    );

/// Ma liste de courses : les recettes choisies, additionnées et rangées par rayon ; chacun coche avec son élève.
class EcranCourses extends StatelessWidget {
  const EcranCourses({super.key, required this.cantine, required this.progres});
  final Cantine cantine;
  final Progres progres;
  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: Courses.charger(cantine, progres.prefs),
        builder: (context, s) => s.data == null ? const Scaffold(body: Center(child: CircularProgressIndicator())) : _Liste(cantine: cantine, progres: progres, courses: s.data!),
      );
}

class _Liste extends StatelessWidget {
  const _Liste({required this.cantine, required this.progres, required this.courses});
  final Cantine cantine;
  final Progres progres;
  final Courses courses;

  FeuilleCourses _feuille() {
    final l = courses.aAcheter, rayons = <Rayon?>{for (final x in l) x.rayon};
    return (
      rayons: [
        for (final r in rayons)
          (rayon: r?.nom ?? 'Pour la maison', couleur: (r?.couleur ?? _maison).toARGB32(), lignes: [for (final x in l) if (x.rayon == r) (nom: x.nom, combien: x.combien, image: x.image, pris: courses.prisPar(x) != null)]),
      ],
      placard: [for (final x in courses.placard) x.nom.toLowerCase()],
      recettes: [for (final e in courses.recettes.entries) (nom: e.key.nom, personnes: e.value, kcal: e.key.kcal)],
    );
  }

  Future<void> _papier(BuildContext context) async {
    final choix = await showModalBottomSheet<(bool, bool)>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      backgroundColor: Couleurs.creme,
      builder: (context) {
        Widget b(Key k, IconData i, String nom, String detail, (bool, bool) v) => ListTile(key: k, leading: CircleAvatar(backgroundColor: Couleurs.orange, foregroundColor: Colors.white, child: Icon(i)), title: Text(nom, style: titreCantine.copyWith(fontSize: 18)), subtitle: Text(detail), onTap: () => Navigator.of(context).pop(v));
        return SafeArea(
          child: SingleChildScrollView(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              b(const Key('papier-liste'), Icons.print_rounded, 'Imprimer la liste', 'À cocher au magasin', (true, false)),
              if (courses.recettes.isNotEmpty) b(const Key('papier-tout'), Icons.menu_book_rounded, 'Imprimer la liste et les recettes', '${courses.recettes.length} recette${courses.recettes.length > 1 ? 's' : ''}, une par page', (true, true)),
              b(const Key('papier-envoyer'), Icons.ios_share_rounded, 'Envoyer la liste en PDF', 'À un parent, avec les applications du téléphone', (false, false)),
              const SizedBox(height: 12),
            ]),
          ),
        );
      },
    );
    if (choix == null || !context.mounted) return;
    final recettes = choix.$2 ? courses.recettes.keys.toList() : <Recette>[], feuille = _feuille();
    await fabriquerLivre(context, progres, titre: 'Ma liste de courses', fichier: 'Liste-de-courses-Riko', pages: 1 + recettes.length, couverture: Image.asset('assets/cantine/decor-marche.webp', fit: BoxFit.cover), imprimer: choix.$1, fabriquer: (_, avance) => pdfCourses(feuille, recettes, avance: avance));
  }

  Future<void> _famille(BuildContext context) async {
    if (ListeEnFamille.enCours.value == null && !await porteParentale(context, raison: 'Partager la liste se fait avec un adulte.')) return;
    if (!context.mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranFamilleCourses(courses: courses)));
  }

  Future<void> _vider(BuildContext context) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Vider la liste ?', style: titreCantine.copyWith(fontSize: 22)),
        content: Text(ListeEnFamille.enCours.value == null ? 'Les recettes et les produits s\'en vont. Tu pourras recommencer.' : 'Elle sera vidée aussi sur les téléphones reliés.'),
        actions: [TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Garder')), FilledButton(key: const Key('vider-oui'), onPressed: () => Navigator.of(context).pop(true), child: const Text('Vider'))],
      ),
    );
    if (ok ?? false) courses.vider();
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([courses, ListeEnFamille.enCours]),
        builder: (context, _) {
          final t = Theme.of(context).textTheme, achats = courses.aAcheter, recettes = courses.recettes, moi = Avatar.de(), famille = ListeEnFamille.enCours.value;
          final rayons = <Rayon?>{for (final x in achats) x.rayon}.toList(), vide = courses.lignes.isEmpty;
          return Scaffold(
            backgroundColor: Couleurs.creme,
            appBar: AppBar(title: const Text('Ma liste de courses'), backgroundColor: Couleurs.creme, actions: [if (!vide) IconButton(key: const Key('vider'), tooltip: 'Vider la liste', icon: const Icon(Icons.delete_outline_rounded), onPressed: () => _vider(context))]),
            body: LayoutBuilder(builder: (context, c) {
              final marge = c.maxWidth > 760 ? (c.maxWidth - 720) / 2 : 16.0;
              return ListView(key: const Key('courses'), padding: EdgeInsets.fromLTRB(marge, 4, marge, 32), children: [
                _entete(context, achats.length, moi),
                const SizedBox(height: 12),
                Row(children: [
                  Expanded(child: _action(const Key('courses-ajouter'), Icons.add_rounded, 'Ajouter', Couleurs.orange, () => _ajouter(context))),
                  const SizedBox(width: 10),
                  Expanded(child: _action(const Key('courses-imprimer'), Icons.print_rounded, 'Imprimer', Couleurs.sapin, vide ? null : () => _papier(context))),
                  const SizedBox(width: 10),
                  Expanded(child: _action(const Key('courses-famille'), Icons.family_restroom_rounded, famille == null ? 'En famille' : 'Reliés', famille == null ? Couleurs.bleu : Couleurs.violet, () => _famille(context))),
                ]),
                if (vide) ...[
                  const SizedBox(height: 26),
                  Text('Ta liste est vide', textAlign: TextAlign.center, style: t.headlineSmall),
                  const SizedBox(height: 6),
                  const Bulle('Choisis des recettes : la liste de courses se fait toute seule ! Coche avec ta famille, ou imprime-la.', couleur: Couleurs.sapin, taille: 17),
                  const SizedBox(height: 16),
                  Center(child: FilledButton.icon(key: const Key('courses-recettes'), onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranRecettes(cantine: cantine, progres: progres))), icon: const Icon(Icons.restaurant_menu_rounded), label: const Text('Choisir une recette'))),
                ],
                if (recettes.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  Text('Au menu', style: t.titleLarge),
                  for (final MapEntry(key: r, value: n) in recettes.entries) _recette(context, r, n),
                  const SizedBox(height: 10),
                  _nutrition(context, recettes),
                ],
                for (final r in rayons) ...[
                  const SizedBox(height: 18),
                  Row(children: [Container(width: 14, height: 14, decoration: BoxDecoration(color: r?.couleur ?? _maison, shape: BoxShape.circle)), const SizedBox(width: 8), Expanded(child: Text(r?.nom ?? 'Pour la maison', style: t.titleLarge))]),
                  const SizedBox(height: 6),
                  _bloc([for (final x in achats) if (x.rayon == r) _ligne(context, x, moi)]),
                ],
                if (courses.placard.isNotEmpty) ...[
                  const SizedBox(height: 18),
                  Row(children: [Flexible(child: Text('Regarde dans le placard', style: t.titleLarge)), const EcouterClips(['courses-placard'], couleur: Couleurs.sapin)]),
                  const Text('Il en faut juste un peu. Touche ce que tu as déjà.', style: TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  Wrap(spacing: 8, runSpacing: 8, children: [for (final x in courses.placard) _puce(x, false)]),
                ],
                if (courses.aLaMaisonDeja.isNotEmpty) ...[
                  const SizedBox(height: 18),
                  Text('Déjà à la maison', style: t.titleLarge),
                  const SizedBox(height: 8),
                  Wrap(spacing: 8, runSpacing: 8, children: [for (final x in courses.aLaMaisonDeja) _puce(x, true)]),
                ],
                if (!vide) const Padding(padding: EdgeInsets.only(top: 20), child: Text('Les quantités sont arrondies. En cas d\'allergie, un adulte lit toujours les étiquettes.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5))),
              ]);
            }),
          );
        },
      );

  Widget _entete(BuildContext context, int total, Eleve moi) {
    final n = courses.prises, fini = total > 0 && n == total;
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), color: Couleurs.sapin),
      child: Stack(children: [
        Positioned.fill(child: Image.asset('assets/cantine/decor-marche.webp', fit: BoxFit.cover, alignment: Alignment.center, excludeFromSemantics: true)),
        const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(colors: [Color(0xF01F5B45), Color(0xB01F5B45), Color(0x201F5B45)])))),
        Padding(
          padding: const EdgeInsets.fromLTRB(18, 16, 8, 0),
          child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(bottom: 18),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(fini ? 'Tout est dans le panier !' : total == 0 ? 'Prépare le panier' : '$n sur $total dans le panier', key: const Key('courses-compte'), style: titreCantine.copyWith(fontSize: 23, color: Colors.white)),
                  const SizedBox(height: 10),
                  ClipRRect(borderRadius: BorderRadius.circular(9), child: LinearProgressIndicator(value: total == 0 ? 0 : n / total, minHeight: 14, color: const Color(0xFFFFD25E), backgroundColor: Colors.white38)),
                ]),
              ),
            ),
            const SizedBox(width: 6),
            Image.asset(moi.image, height: 128, cacheHeight: 390, excludeFromSemantics: true),
          ]),
        ),
        if (fini) const Positioned.fill(child: IgnorePointer(child: Confettis())),
      ]),
    );
  }

  Widget _action(Key k, IconData i, String nom, Color c, VoidCallback? f) => Material(
        color: f == null ? Colors.black26 : c,
        borderRadius: BorderRadius.circular(20),
        child: InkWell(
          key: k,
          borderRadius: BorderRadius.circular(20),
          onTap: f,
          child: Padding(padding: const EdgeInsets.symmetric(vertical: 11, horizontal: 4), child: Column(children: [Icon(i, color: Colors.white, size: 30), FittedBox(child: Text(nom, style: titreCantine.copyWith(fontSize: 16, color: Colors.white)))])),
        ),
      );

  Widget _bloc(List<Widget> l) => Material(color: Colors.white, borderRadius: BorderRadius.circular(24), clipBehavior: Clip.antiAlias, child: Column(children: [for (final (i, w) in l.indexed) ...[if (i > 0) const Divider(height: 1, indent: 16, endIndent: 16), w]]));

  Widget _recette(BuildContext context, Recette r, int n) => Padding(
        padding: const EdgeInsets.only(top: 8),
        child: _bloc([
          Padding(
            padding: const EdgeInsets.all(10),
            child: Row(children: [
              Expanded(
                child: InkWell(
                  onTap: () => ouvrirRecette(context, cantine, r, progres),
                  child: Row(children: [
                    ClipRRect(borderRadius: BorderRadius.circular(16), child: SizedBox(width: 74, height: 62, child: PhotoRecette(r, largeur: 240))),
                    const SizedBox(width: 10),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(r.nom, maxLines: 2, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 16.5)), Text('Pour $n', style: titreCantine.copyWith(fontSize: 14.5, color: r.repas.couleur))])),
                  ]),
                ),
              ),
              IconButton(key: Key('moins-${r.id}'), tooltip: n == 1 ? 'Enlever cette recette' : 'Moins de personnes', icon: Icon(n == 1 ? Icons.delete_outline_rounded : Icons.remove_circle_outline_rounded, size: 30), onPressed: () => courses.mettre(r, n - 1)),
              IconButton(key: Key('plus-${r.id}'), tooltip: 'Plus de personnes', icon: const Icon(Icons.add_circle_outline_rounded, size: 30), onPressed: n < 24 ? () => courses.mettre(r, n + 1) : null),
            ]),
          ),
        ]),
      );

  Widget _nutrition(BuildContext context, Map<Recette, int> l) {
    final n = l.length, a = l.keys.map(apports).toList();
    int m(int Function(Apports) f) => (a.fold(0, (s, x) => s + f(x)) / n).round();
    final portions = l.values.fold(0, (s, x) => s + x), vege = l.keys.where((r) => r.vegetarienne).length;
    Widget v(String nom, String val, Color c) => Expanded(child: Container(margin: const EdgeInsets.symmetric(horizontal: 2), padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 8), decoration: BoxDecoration(color: c.withValues(alpha: .13), borderRadius: BorderRadius.circular(16)), child: Column(children: [FittedBox(child: Text(val, style: titreCantine.copyWith(fontSize: 18, color: c))), FittedBox(child: Text(nom, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5)))])));
    return _bloc([
      Padding(
        padding: const EdgeInsets.all(14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text('$portions portions à cuisiner', style: titreCantine.copyWith(fontSize: 18)),
          Text('En moyenne, une portion apporte :', style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: 8),
          Row(children: [v('Énergie', '${m((x) => x.kcal)} kcal', const Color(0xFFC9560C)), v('Protéines', '${m((x) => x.proteines)} g', Couleurs.rouge), v('Glucides', '${m((x) => x.glucides)} g', const Color(0xFF8F5E00)), v('Lipides', '${m((x) => x.lipides)} g', const Color(0xFF75620A))]),
          const SizedBox(height: 8),
          Text(vege == 0 ? 'Et si tu ajoutais une recette de légumes ?' : '$vege recette${vege > 1 ? 's' : ''} sans viande ni poisson : bravo pour la variété !', style: const TextStyle(fontWeight: FontWeight.w700)),
        ]),
      ),
    ]);
  }

  Widget _image(LigneCourses x, double t) => x.image != null ? Image.asset(x.image!, width: t, height: t, fit: BoxFit.contain, cacheHeight: 300, excludeFromSemantics: true) : SizedBox(width: t, height: t, child: Center(child: CircleAvatar(radius: t * .38, backgroundColor: (x.rayon?.couleur ?? _maison).withValues(alpha: .16), foregroundColor: x.rayon?.couleur ?? _maison, child: Icon(x.icone ?? Icons.shopping_basket_rounded, size: t * .42))));

  Widget _ligne(BuildContext context, LigneCourses x, Eleve moi) {
    final qui = courses.prisPar(x), c = x.rayon?.couleur ?? _maison;
    return Semantics(
      checked: qui != null,
      child: InkWell(
        key: Key('ligne-${x.cle}'),
        onTap: () => courses.prendre(x, qui == null ? moi : null),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 6, 2, 6),
          child: Row(children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 250),
              width: 34,
              height: 34,
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(color: qui == null ? Colors.white : Couleurs.orangeClair, shape: BoxShape.circle, border: Border.all(color: qui == null ? c : Couleurs.vert, width: 3)),
              child: qui == null ? null : Transform.scale(scale: 2.1, alignment: const Alignment(0, -.92), child: Image.asset(qui.image, cacheHeight: 220, semanticLabel: 'Pris par ${qui.nom}')),
            ),
            const SizedBox(width: 8),
            Opacity(opacity: qui == null ? 1 : .45, child: _image(x, 54)),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(x.nom, style: titreCantine.copyWith(fontSize: 17.5, color: qui == null ? Couleurs.encre : Colors.black54, decoration: qui == null ? null : TextDecoration.lineThrough)),
                Text([if (x.combien.isNotEmpty) x.combien, if (qui != null) 'pris par ${qui.nom}'].join(' · '), style: titreCantine.copyWith(fontSize: 15, color: qui == null ? c : Couleurs.sapin)),
              ]),
            ),
            PopupMenuButton<String>(
              key: Key('menu-${x.cle}'),
              tooltip: 'Changer',
              icon: const Icon(Icons.more_vert_rounded),
              onSelected: (v) => switch (v) {
                'plus' when x.rayon == null => courses.ajouterProduit(x.cle.substring(2), courses.produit(x.cle.substring(2)) + 1),
                'plus' => courses.ajouter(x.aliment!, courses.nombre(x.aliment!) + 1),
                'moins' when x.rayon == null => courses.ajouterProduit(x.cle.substring(2), courses.produit(x.cle.substring(2)) - 1),
                'moins' => courses.ajouter(x.aliment!, courses.nombre(x.aliment!) - 1),
                _ => courses.aLaMaison(x, true),
              },
              itemBuilder: (_) => [
                PopupMenuItem(value: 'maison', key: Key('deja-${x.cle}'), child: const Text('On en a déjà')),
                if (x.rayon == null || x.aliment != null) const PopupMenuItem(value: 'plus', child: Text('Un de plus')),
                if (x.rayon == null || x.aliment != null && courses.nombre(x.aliment!) > 0) const PopupMenuItem(value: 'moins', child: Text('Un de moins')),
              ],
            ),
          ]),
        ),
      ),
    );
  }

  Widget _puce(LigneCourses x, bool la) => ActionChip(
        key: Key('puce-${x.cle}'),
        backgroundColor: la ? const Color(0xFFE2F3EA) : const Color(0xFFFFF0C2),
        side: BorderSide.none,
        avatar: Icon(la ? Icons.check_circle_rounded : Icons.kitchen_rounded, color: la ? Couleurs.sapin : _placard, size: 22),
        label: Text(x.nom, style: titreCantine.copyWith(fontSize: 15.5)),
        onPressed: () => courses.aLaMaison(x, !la),
      );

  Future<void> _ajouter(BuildContext context) => showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        useSafeArea: true,
        showDragHandle: true,
        backgroundColor: Couleurs.creme,
        builder: (_) => _Ajouter(cantine: cantine, progres: progres, courses: courses),
      );
}

/// Ajouter un aliment du marché, un produit de la maison ou une recette, toujours en touchant une image.
class _Ajouter extends StatefulWidget {
  const _Ajouter({required this.cantine, required this.progres, required this.courses});
  final Cantine cantine;
  final Progres progres;
  final Courses courses;
  @override
  State<_Ajouter> createState() => _AjouterState();
}

class _AjouterState extends State<_Ajouter> {
  Rayon? rayon = Rayon.fruits;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: widget.courses,
        builder: (context, _) {
          final c = widget.courses, l = [for (final a in widget.cantine.aliments) if (a.rayon == rayon) a], maison = produitsMaison.entries.toList();
          Widget tuile(Key k, Widget image, String nom, int n, void Function(int) f) => Semantics(
                button: true,
                label: '$nom, $n dans la liste',
                excludeSemantics: true,
                child: Material(
                  color: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: n > 0 ? Couleurs.vert : Colors.transparent, width: 3)),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    key: k,
                    onTap: () => f(min20(n + 1)),
                    child: Stack(children: [
                      Column(children: [Expanded(child: Padding(padding: const EdgeInsets.fromLTRB(8, 8, 8, 2), child: Center(child: image))), Padding(padding: const EdgeInsets.fromLTRB(4, 0, 4, 6), child: Text(nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 14)))]),
                      if (n > 0) Positioned(right: 4, top: 4, child: CircleAvatar(radius: 15, backgroundColor: Couleurs.vert, child: Text('$n', style: titreCantine.copyWith(fontSize: 16, color: Colors.white)))),
                      if (n > 0) Positioned(left: 0, top: 0, child: IconButton(visualDensity: VisualDensity.compact, icon: const Icon(Icons.remove_circle_rounded, color: Couleurs.rouge), onPressed: () => f(n - 1))),
                    ]),
                  ),
                ),
              );
          Widget onglet(Rayon? r, String nom, Color x) => Padding(padding: const EdgeInsets.only(right: 8), child: ChoiceChip(key: Key('ajout-${r?.name ?? 'maison'}'), showCheckmark: false, label: Text(nom, style: titreCantine.copyWith(fontSize: 16, color: rayon == r ? Colors.white : x)), selected: rayon == r, selectedColor: x, backgroundColor: Colors.white, side: BorderSide(color: x, width: 2), onSelected: (_) => setState(() => rayon = r)));
          return SizedBox(
            height: MediaQuery.sizeOf(context).height * .82,
            child: Column(children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(children: [
                  Expanded(child: Text('J\'ajoute à la liste', style: Theme.of(context).textTheme.titleLarge)),
                  TextButton.icon(key: const Key('ajout-recette'), onPressed: () => Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranRecettes(cantine: widget.cantine, progres: widget.progres))), icon: const Icon(Icons.restaurant_menu_rounded), label: const Text('Une recette')),
                ]),
              ),
              SizedBox(height: 58, child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [for (final r in Rayon.values) onglet(r, r.nom, r.couleur), onglet(null, 'Pour la maison', _maison)])),
              Expanded(
                child: GridView.builder(
                  key: ValueKey(rayon),
                  padding: const EdgeInsets.fromLTRB(16, 6, 16, 16),
                  gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 130, mainAxisExtent: 112 + MediaQuery.textScalerOf(context).scale(20), mainAxisSpacing: 10, crossAxisSpacing: 10),
                  itemCount: rayon == null ? maison.length : l.length,
                  itemBuilder: (_, i) {
                    if (rayon != null) return tuile(Key('ajout-${l[i].id}'), PersoAliment(l[i].id, taille: 92), l[i].nom, c.nombre(l[i]), (n) => c.ajouter(l[i], n));
                    final MapEntry(key: id, value: (nom, icone)) = maison[i];
                    return tuile(Key('ajout-m-$id'), Icon(icone, size: 54, color: _maison), nom, c.produit(id), (n) => c.ajouterProduit(id, n));
                  },
                ),
              ),
              Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 12), child: SizedBox(width: double.infinity, child: FilledButton(key: const Key('ajout-fini'), onPressed: () => Navigator.of(context).pop(), child: const Text('C\'est bon !')))),
            ]),
          );
        },
      );

  static int min20(int n) => n > 20 ? 20 : n;
}

/// La liste partagée : un code sur un téléphone, les autres le tapent.
class EcranFamilleCourses extends StatefulWidget {
  const EcranFamilleCourses({super.key, required this.courses});
  final Courses courses;
  @override
  State<EcranFamilleCourses> createState() => _EcranFamilleCoursesState();
}

class _EcranFamilleCoursesState extends State<EcranFamilleCourses> {
  final _champ = TextEditingController();
  bool _cherche = false;
  String? _souci;

  Future<void> _ouvrir(Future<ListeEnFamille> Function() f, String souci) async {
    setState(() {
      _cherche = true;
      _souci = null;
    });
    try {
      await f();
    } on FormatException {
      _souci = 'Ce code n\'est pas complet. Il a 5 lettres ou chiffres.';
    } on SocketException {
      _souci = souci;
    }
    if (mounted) setState(() => _cherche = false);
  }

  @override
  void dispose() {
    _champ.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(title: const Text('La liste en famille'), backgroundColor: Couleurs.creme, actions: const [EcouterClips(['courses-partage'], couleur: Couleurs.bleu)]),
        body: ValueListenableBuilder(
          valueListenable: ListeEnFamille.enCours,
          builder: (context, l, _) => LayoutBuilder(
            builder: (context, c) => ListView(padding: EdgeInsets.symmetric(horizontal: c.maxWidth > 640 ? (c.maxWidth - 600) / 2 : 20, vertical: 8), children: l == null ? _choix() : [ListenableBuilder(listenable: l, builder: (context, _) => _reliee(l))]),
          ),
        ),
      );

  List<Widget> _choix() {
    final t = Theme.of(context).textTheme;
    return [
      Carte(
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Icon(Icons.family_restroom_rounded, size: 44, color: Couleurs.bleu),
          const SizedBox(width: 12),
          Expanded(child: Text('Parents et enfants ont la même liste. Quand l\'un coche les carottes, tout le monde le voit, avec son élève !', style: t.bodyLarge)),
        ]),
      ),
      if (_souci != null) Container(padding: const EdgeInsets.all(14), margin: const EdgeInsets.only(top: 14), decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(18)), child: Text(_souci!, key: const Key('famille-souci'), style: const TextStyle(fontWeight: FontWeight.w800))),
      const SizedBox(height: 22),
      Text('Je partage ma liste', style: t.titleLarge),
      const Text('Les téléphones doivent être sur le même Wi-Fi.', style: TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 10),
      FilledButton.icon(key: const Key('famille-creer'), onPressed: _cherche ? null : () => _ouvrir(() => ListeEnFamille.creer(widget.courses, Avatar.de()), 'Je ne trouve pas de Wi-Fi. Allume le Wi-Fi, puis essaie encore.'), icon: const Icon(Icons.add_rounded), label: const Text('Créer un code')),
      const SizedBox(height: 28),
      Text('J\'ai le code de la famille', style: t.titleLarge),
      const SizedBox(height: 10),
      TextField(
        key: const Key('famille-champ'),
        controller: _champ,
        maxLength: 5,
        textAlign: TextAlign.center,
        textCapitalization: TextCapitalization.characters,
        autocorrect: false,
        enableSuggestions: false,
        style: titreCantine.copyWith(fontSize: 34, letterSpacing: 10),
        inputFormatters: [TextInputFormatter.withFunction((_, n) => n.copyWith(text: n.text.toUpperCase())), FilteringTextInputFormatter.allow(RegExp('[${PartieEnLigne.signes}]'))],
        decoration: InputDecoration(filled: true, fillColor: Colors.white, counterText: '', border: OutlineInputBorder(borderRadius: BorderRadius.circular(20))),
      ),
      const SizedBox(height: 10),
      FilledButton.icon(key: const Key('famille-rejoindre'), onPressed: _cherche ? null : () => _ouvrir(() => ListeEnFamille.rejoindre(_champ.text, widget.courses, Avatar.de()), 'Personne ne répond. Vérifie le code, et que vous êtes sur le même Wi-Fi.'), icon: const Icon(Icons.login_rounded), label: Text(_cherche ? 'Je cherche…' : 'Rejoindre')),
      const SizedBox(height: 24),
      const Text('Pour les parents : les téléphones se parlent directement sur votre Wi-Fi, sans Internet ni compte. Ils échangent seulement les recettes, les aliments cochés et l\'élève choisi. Au magasin, chacun garde sa liste ; de retour sur le même Wi-Fi, un nouveau code remet tout ensemble.', style: TextStyle(fontSize: 14.5)),
      const SizedBox(height: 10),
      const Text('Sur un seul téléphone, tous les profils de la famille partagent déjà cette liste.', style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700)),
      const SizedBox(height: 20),
    ];
  }

  Widget _reliee(ListeEnFamille l) {
    final t = Theme.of(context).textTheme, f = l.famille;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (!l.invite) ...[
        const SizedBox(height: 10),
        Row(mainAxisAlignment: MainAxisAlignment.center, children: [Flexible(child: Text('Le code de la famille', textAlign: TextAlign.center, style: t.titleLarge)), const EcouterClips(['courses-famille'], couleur: Couleurs.bleu)]),
        const SizedBox(height: 10),
        Container(padding: const EdgeInsets.symmetric(vertical: 14), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.orange, width: 4)), child: FittedBox(fit: BoxFit.scaleDown, child: Text(l.code, key: const Key('famille-code'), semanticsLabel: l.code.split('').join(' '), style: titreCantine.copyWith(fontSize: 60, letterSpacing: 12)))),
        const SizedBox(height: 8),
        const Text('Sur les autres téléphones : Ma liste de courses, En famille, puis ce code.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700)),
      ],
      const SizedBox(height: 22),
      Text(f.length == 1 ? 'J\'attends la famille…' : '${f.length} téléphones reliés', key: const Key('famille-relies'), textAlign: TextAlign.center, style: t.titleLarge),
      const SizedBox(height: 12),
      Wrap(alignment: WrapAlignment.center, spacing: 14, runSpacing: 12, children: [for (final e in f) Column(children: [Image.asset(e.image, height: 120, cacheHeight: 360, excludeFromSemantics: true), Text(e.nom, style: titreCantine.copyWith(fontSize: 16))])]),
      const SizedBox(height: 22),
      FilledButton.icon(key: const Key('famille-liste'), onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.checklist_rounded), label: const Text('Voir la liste')),
      const SizedBox(height: 8),
      TextButton(key: const Key('famille-arreter'), onPressed: l.fermer, child: const Text('Arrêter le partage')),
    ]);
  }
}
