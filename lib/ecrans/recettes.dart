import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cantine.dart';
import '../data/courses.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import '../widgets/porte_parentale.dart';
import 'cantine.dart' show ouvrirAliment;
import 'courses.dart';
import 'cuisiner.dart';

Future<void> ouvrirRecette(BuildContext context, Cantine c, Recette r, Progres p) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranRecette(cantine: c, recette: r, progres: p)));

/// « Les recettes FoodEatUp » : chercher parmi les 1 499, par repas, par pays, par fête.
class EcranRecettes extends StatefulWidget {
  const EcranRecettes({super.key, required this.cantine, required this.progres, this.repas, this.fete, this.pays, this.mesCartes = false});
  final Cantine cantine;
  final Progres progres;
  final Repas? repas;
  final String? fete, pays;
  final bool mesCartes;
  @override
  State<EcranRecettes> createState() => _EcranRecettesState();
}

class _EcranRecettesState extends State<EcranRecettes> {
  late Repas? repas = widget.repas;
  late String? fete = widget.fete, pays = widget.pays;
  late bool cartes = widget.mesCartes;
  bool vege = false, rapide = false, aimees = false;
  String mots = '';
  Timer? _attend;

  List<Recette> _trouver() {
    final m = [for (final x in simple(mots).split(' ')) if (x.isNotEmpty) x], a = aimees ? CartesRecettes.aimees(widget.progres) : const <String>{}, g = cartes ? CartesRecettes.de(widget.progres) : const <String, int>{};
    return [
      for (final r in widget.cantine.recettes)
        if ((repas == null || r.repas == repas) && (fete == null || r.fete == fete) && (pays == null || r.pays == pays) && (!vege || r.vegetarienne) && (!rapide || r.minutes <= 20) && (!aimees || a.contains(r.id)) && (!cartes || g.containsKey(r.id)) && m.every(r.cherche.contains)) r,
    ];
  }

  @override
  void dispose() {
    _attend?.cancel();
    super.dispose();
  }

  Future<void> _choisirPays() async {
    final p = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Couleurs.creme,
      builder: (context) => SafeArea(
        child: SizedBox(
          height: MediaQuery.sizeOf(context).height * .8,
          child: ListView(children: [
            Padding(padding: const EdgeInsets.fromLTRB(18, 18, 18, 6), child: Text('Les recettes de 100 pays', style: Theme.of(context).textTheme.titleLarge)),
            for (final x in widget.cantine.pays)
              ListTile(
                key: Key('pays-$x'),
                leading: SizedBox(width: 40, child: PetitDrapeau(widget.cantine.recettes.firstWhere((r) => r.pays == x), hauteur: 26)),
                title: Text(x, style: titreCantine.copyWith(fontSize: 18)),
                onTap: () => Navigator.of(context).pop(x),
              ),
          ]),
        ),
      ),
    );
    if (p != null && mounted) setState(() => pays = p);
  }

  Widget _filtre(String cle, String nom, bool choisi, VoidCallback onTap, {Color couleur = Couleurs.sapin, IconData? icone}) => Padding(
        padding: const EdgeInsets.only(right: 8),
        child: ChoiceChip(
          key: Key(cle),
          showCheckmark: false,
          avatar: icone == null ? null : Icon(icone, size: 20, color: choisi ? Colors.white : couleur),
          label: Text(nom),
          labelStyle: titreCantine.copyWith(fontSize: 16, color: choisi ? Colors.white : Couleurs.encre),
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
          selected: choisi,
          selectedColor: couleur,
          backgroundColor: Colors.white,
          side: BorderSide(color: couleur, width: 1.5),
          onSelected: (_) => setState(onTap),
        ),
      );

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final l = _trouver(), g = CartesRecettes.de(widget.progres);
          return Scaffold(
            appBar: AppBar(title: Text(widget.mesCartes ? 'Mes cartes-recettes' : 'Les recettes FoodEatUp'), actions: [if (!widget.mesCartes) EcouterClips(const ['cantine-recettes'], auto: widget.progres.lectureAuto)]),
            body: CustomScrollView(key: const Key('recettes'), slivers: [
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
                  child: TextField(
                    key: const Key('chercher-recette'),
                    onChanged: (v) {
                      _attend?.cancel();
                      _attend = Timer(const Duration(milliseconds: 250), () => mounted ? setState(() => mots = v) : null);
                    },
                    style: titreCantine.copyWith(fontSize: 18, fontWeight: FontWeight.w700),
                    decoration: InputDecoration(hintText: 'Chercher : crêpe, tomate, Japon…', prefixIcon: const Icon(Icons.search_rounded, size: 28), filled: true, fillColor: Colors.white, border: OutlineInputBorder(borderRadius: BorderRadius.circular(20), borderSide: BorderSide.none)),
                  ),
                ),
              ),
              SliverToBoxAdapter(
                child: SizedBox(
                  height: 54,
                  child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [
                    for (final r in Repas.values) _filtre('repas-${r.id}', r.pluriel, repas == r, () => repas = repas == r ? null : r, couleur: r.couleur, icone: r.icone),
                  ]),
                ),
              ),
              SliverToBoxAdapter(
                child: SizedBox(
                  height: 54,
                  child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [
                    _filtre('filtre-pays', pays ?? 'Tous les pays', pays != null, () => pays == null ? _choisirPays() : pays = null, couleur: Couleurs.bleu, icone: Icons.public_rounded),
                    for (final f in const ['noel', 'nouvel-an', 'paques']) _filtre('fete-$f', '${fetesCantine[f]!.$2} ${fetesCantine[f]!.$1}', fete == f, () => fete = fete == f ? null : f, couleur: Couleurs.noel),
                    _filtre('filtre-vege', 'Végétarien', vege, () => vege = !vege, icone: Icons.eco_rounded),
                    _filtre('filtre-rapide', '20 min ou moins', rapide, () => rapide = !rapide, couleur: Couleurs.violet, icone: Icons.bolt_rounded),
                    _filtre('filtre-aimees', 'Mes préférées', aimees, () => aimees = !aimees, couleur: Couleurs.rouge, icone: Icons.favorite_rounded),
                    _filtre('filtre-cartes', 'Mes cartes', cartes, () => cartes = !cartes, couleur: const Color(0xFFB97A00), icone: Icons.style_rounded),
                  ]),
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(18, 8, 18, 10),
                  child: Text(l.isEmpty ? (cartes ? 'Pas encore de carte ici. Cuisine une recette pour gagner la première !' : 'Aucune recette ne va avec ce choix.') : '${l.length} recette${l.length > 1 ? 's' : ''}', key: const Key('nombre-recettes'), style: Theme.of(context).textTheme.titleMedium),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 28),
                sliver: SliverGrid.builder(
                  gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 260, mainAxisExtent: 226, crossAxisSpacing: 12, mainAxisSpacing: 12),
                  itemCount: l.length,
                  itemBuilder: (context, i) => TuileRecette(l[i], key: Key('recette-${l[i].id}'), sorte: g[l[i].id] ?? 0, onTap: () => ouvrirRecette(context, widget.cantine, l[i], widget.progres)),
                ),
              ),
            ]),
          );
        },
      );
}

/// La fiche d'une recette : ce qu'il faut, ce que fait l'enfant, ce que fait l'adulte.
class EcranRecette extends StatefulWidget {
  const EcranRecette({super.key, required this.cantine, required this.recette, required this.progres});
  final Cantine cantine;
  final Recette recette;
  final Progres progres;
  @override
  State<EcranRecette> createState() => _EcranRecetteState();
}

class _EcranRecetteState extends State<EcranRecette> {
  Recette get r => widget.recette;
  late int personnes = r.pour;
  final faites = <int>{};
  bool nutrition = false, toute = false;

  Future<void> _cuisinee() async {
    if (!await porteParentale(context, raison: 'Vous avez cuisiné cette recette ensemble ? Bravo !') || !mounted) return;
    await CartesRecettes.gagner(widget.progres, r, enVrai: true);
    if (mounted) await montrerCarteGagnee(context, r, 2, auto: widget.progres.lectureAuto);
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, c = widget.cantine, enTete = MediaQuery.sizeOf(context).width >= 700 ? 380.0 : 270.0;
    Widget bloc(List<Widget> l, {Color couleur = Colors.white}) => Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 14), child: Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 720), child: Carte(couleur: couleur, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: l)))));
    return ListenableBuilder(
      listenable: widget.progres,
      builder: (context, _) {
        final sorte = CartesRecettes.de(widget.progres)[r.id] ?? 0, aimee = CartesRecettes.aimees(widget.progres).contains(r.id);
        return Scaffold(
          body: CustomScrollView(key: const Key('fiche-recette'), slivers: [
            SliverAppBar(
              pinned: true,
              expandedHeight: enTete,
              backgroundColor: r.repas.couleur,
              foregroundColor: Colors.white,
              actions: [IconButton(key: const Key('aimer-recette'), iconSize: 32, tooltip: aimee ? 'Retirer de mes préférées' : 'Ajouter à mes préférées', icon: Icon(aimee ? Icons.favorite_rounded : Icons.favorite_border_rounded), onPressed: () => CartesRecettes.aimer(widget.progres, r))],
              flexibleSpace: FlexibleSpaceBar(
                background: Stack(fit: StackFit.expand, children: [
                  PhotoRecette(r),
                  const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.center, colors: [Colors.black54, Colors.transparent]))),
                ]),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.only(top: 16),
              sliver: SliverList.list(children: [
                bloc([
                  Wrap(spacing: 8, runSpacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
                    Etiquette(r.repas.nom, icone: r.repas.icone, couleur: Colors.white, fond: r.repas.couleur),
                    if (r.pays != null) ...[PetitDrapeau(r, hauteur: 22), Text(r.pays!, style: titreCantine.copyWith(fontSize: 15))],
                    if (r.fete != null) Etiquette('${fetesCantine[r.fete]!.$2} ${fetesCantine[r.fete]!.$1}', couleur: Couleurs.noel, fond: const Color(0xFFFDE6E6)),
                    if (r.vegetarienne) const Etiquette('Végétarien', icone: Icons.eco_rounded, couleur: Couleurs.sapin, fond: Color(0xFFE2F3EA)),
                  ]),
                  const SizedBox(height: 10),
                  Text(r.nom, style: t.headlineSmall),
                  const SizedBox(height: 6),
                  Text(r.texte, style: t.bodyMedium),
                  const SizedBox(height: 12),
                  Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [
                    _temps(Icons.countertops_rounded, 'Préparer', r.preparation),
                    if (r.cuisson > 0) _temps(Icons.local_fire_department_rounded, 'Cuire', r.cuisson),
                    if (r.repos > 0) _temps(Icons.hourglass_bottom_rounded, 'Attendre', r.repos),
                  ]),
                ]),
                if (r.mot != null && r.imageHote != null)
                  bloc(couleur: r.repas.couleur.withValues(alpha: .14), [
                    Row(children: [Image.asset(r.imageHote!, height: 118, cacheHeight: 360, excludeFromSemantics: true), const SizedBox(width: 12), Expanded(child: Text(r.mot!, style: titreCantine.copyWith(fontSize: 17, fontWeight: FontWeight.w700, height: 1.3)))]),
                  ]),
                bloc([
                  Row(children: [
                    Expanded(child: Text('Les ingrédients', style: t.titleLarge)),
                    IconButton.filledTonal(key: const Key('moins-personnes'), tooltip: 'Moins de personnes', onPressed: personnes > 1 ? () => setState(() => personnes--) : null, icon: const Icon(Icons.remove_rounded)),
                    SizedBox(width: 44, child: Text('$personnes', key: const Key('personnes'), textAlign: TextAlign.center, semanticsLabel: 'Pour $personnes personnes', style: titreCantine.copyWith(fontSize: 26))),
                    IconButton.filledTonal(key: const Key('plus-personnes'), tooltip: 'Plus de personnes', onPressed: personnes < 24 ? () => setState(() => personnes++) : null, icon: const Icon(Icons.add_rounded)),
                  ]),
                  Text('Pour $personnes personne${personnes > 1 ? 's' : ''}', style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  for (final i in r.ingredients)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 5),
                      child: Row(children: [
                        SizedBox.square(dimension: 46, child: r.imageDe(i) == null ? null : ClipRRect(borderRadius: BorderRadius.circular(12), child: Image.asset(r.imageDe(i)!, cacheHeight: 150, fit: BoxFit.contain, excludeFromSemantics: true))),
                        const SizedBox(width: 10),
                        Expanded(flex: 3, child: Text(i.nom, style: t.bodyMedium)),
                        const SizedBox(width: 12),
                        Expanded(flex: 2, child: Text(quantite(i, r.pour, personnes), textAlign: TextAlign.end, style: titreCantine.copyWith(fontSize: 17, color: r.repas.couleur))),
                      ]),
                    ),
                  const SizedBox(height: 12),
                  FilledButton.icon(key: const Key('mettre-courses'), onPressed: () => mettreDansLaListe(context, c, widget.progres, [r], personnes), icon: const Icon(Icons.shopping_basket_rounded), label: const Text('Dans ma liste de courses')),
                  const SizedBox(height: 8),
                  Row(children: [
                    Expanded(child: _papier('imprimer-recette', Icons.print_rounded, 'Imprimer', () => imprimerRecette(context, widget.progres, r, personnes, imprimer: true))),
                    const SizedBox(width: 10),
                    Expanded(child: _papier('envoyer-recette', Icons.ios_share_rounded, 'Envoyer', () => imprimerRecette(context, widget.progres, r, personnes, imprimer: false))),
                  ]),
                  if (r.aliments.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    Text('Touche un personnage pour le connaître :', style: titreCantine.copyWith(fontSize: 15.5)),
                    SizedBox(
                      height: 104,
                      child: ListView(scrollDirection: Axis.horizontal, children: [
                        for (final a in r.aliments)
                          if (c.alimentDe[a] case final x?) Semantics(button: true, label: x.nom, child: InkWell(key: Key('ingredient-$a'), onTap: () => ouvrirAliment(context, c, x, widget.progres), child: Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: Column(children: [PersoAliment(a, taille: 78), Text(x.nom, style: titreCantine.copyWith(fontSize: 13.5))])))),
                      ]),
                    ),
                  ],
                ]),
                if (r.allergenes.isNotEmpty)
                  bloc(couleur: const Color(0xFFFFF0C2), [
                    Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      const Icon(Icons.warning_amber_rounded, color: Color(0xFF9A5B00), size: 30),
                      const SizedBox(width: 10),
                      Expanded(child: Text('Allergènes : ${{for (final a in r.allergenes) nomAllergene(a)}.join(', ')}. En cas d\'allergie, un adulte vérifie toujours les étiquettes.', key: const Key('allergenes'), style: t.bodyMedium)),
                    ]),
                  ]),
                bloc([
                  Row(children: [Expanded(child: Text('On cuisine !', style: t.titleLarge)), EcouterClips(['recette-mains', if (r.four != null && r.cuisson > 0) 'recette-four', if (r.allergenes.isNotEmpty) 'recette-allergie'], couleur: Couleurs.sapin)]),
                  const SizedBox(height: 4),
                  const Wrap(spacing: 8, runSpacing: 6, children: [
                    Etiquette('À toi', icone: Icons.child_care_rounded, couleur: Couleurs.sapin, fond: Color(0xFFE2F3EA)),
                    Etiquette('Avec un adulte', icone: Icons.supervisor_account_rounded, couleur: Color(0xFFA34700), fond: Couleurs.orangeClair),
                  ]),
                  if (r.four != null && r.cuisson > 0) Padding(padding: const EdgeInsets.only(top: 8), child: Text('Cuisson à ${r.four} °C : c\'est l\'adulte qui règle et qui ouvre.', style: const TextStyle(fontWeight: FontWeight.w700))),
                  for (final (i, e) in r.etapes.indexed)
                    InkWell(
                      key: Key('etape-$i'),
                      onTap: () => setState(() => faites.contains(i) ? faites.remove(i) : faites.add(i)),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Container(width: 40, height: 40, alignment: Alignment.center, decoration: BoxDecoration(color: faites.contains(i) ? Couleurs.vert : e.adulte ? Couleurs.orange : Couleurs.sapin, shape: BoxShape.circle), child: faites.contains(i) ? const Icon(Icons.check_rounded, color: Colors.white) : Text('${i + 1}', style: titreCantine.copyWith(fontSize: 20, color: Colors.white))),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                              Text(e.titre, style: titreCantine.copyWith(fontSize: 18)),
                              Text('${e.adulte ? 'Avec un adulte' : 'À toi'}${e.minutes > 0 ? ' · ${e.minutes} min' : ''}', style: titreCantine.copyWith(fontSize: 14, color: e.adulte ? const Color(0xFFA34700) : Couleurs.sapin)),
                              const SizedBox(height: 2),
                              Text(e.texte, style: t.bodyMedium),
                            ]),
                          ),
                        ]),
                      ),
                    ),
                  if (r.astuce != null) Padding(padding: const EdgeInsets.only(top: 6), child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [const Icon(Icons.lightbulb_rounded, color: Couleurs.or), const SizedBox(width: 8), Expanded(child: Text(r.astuce!, style: t.bodyMedium))])),
                  if (r.garde != null) Padding(padding: const EdgeInsets.only(top: 6), child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [const Icon(Icons.kitchen_rounded, color: Couleurs.bleu), const SizedBox(width: 8), Expanded(child: Text(r.garde!, style: t.bodyMedium))])),
                ]),
                bloc(couleur: sorte == 2 ? const Color(0xFFFFF0C2) : Colors.white, [
                  Text(sorte == 2 ? 'Carte d\'or gagnée !' : 'Gagne ta carte-recette', style: t.titleLarge),
                  const SizedBox(height: 10),
                  Row(children: [
                    SizedBox(width: 118, child: CarteRecette(r, sorte: sorte)),
                    const SizedBox(width: 14),
                    Expanded(child: Text(sorte == 2 ? 'Tu as cuisiné cette recette en vrai. Bravo, chef !' : sorte == 1 ? 'Tu as la carte d\'argent. Cuisine la recette en vrai avec un adulte pour avoir l\'or !' : 'Dans le jeu : une carte d\'argent. En vrai, avec un adulte : une carte d\'or !', style: t.bodyMedium)),
                  ]),
                  const SizedBox(height: 12),
                  if (r.aliments.length >= 3) FilledButton.icon(key: const Key('jouer-recette'), onPressed: () => EcranCuisiner.ouvrir(context, c, widget.progres, recette: r), icon: const Icon(Icons.sports_esports_rounded), label: const Text('La cuisiner dans le jeu')),
                  const SizedBox(height: 8),
                  if (sorte < 2) OutlinedButton.icon(key: const Key('cuisinee'), style: OutlinedButton.styleFrom(minimumSize: const Size(48, 54), textStyle: titreCantine.copyWith(fontSize: 17), foregroundColor: Couleurs.sapin, side: const BorderSide(color: Couleurs.sapin, width: 2), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18))), onPressed: _cuisinee, icon: const Icon(Icons.soup_kitchen_rounded), label: const Text('On l\'a cuisinée en vrai !')) else TextButton.icon(onPressed: () => montrerCarteGagnee(context, r, 2), icon: const Icon(Icons.style_rounded), label: const Text('Voir ma carte')),
                ]),
                bloc([
                  InkWell(
                    key: const Key('voir-nutrition'),
                    onTap: () => setState(() => nutrition = !nutrition),
                    child: Row(children: [Expanded(child: Text('Le calcul nutritionnel', style: t.titleLarge)), Icon(nutrition ? Icons.expand_less_rounded : Icons.expand_more_rounded, size: 32)]),
                  ),
                  if (nutrition) _calcul(context),
                ]),
                const SizedBox(height: 24),
              ]),
            ),
          ]),
        );
      },
    );
  }

  Widget _papier(String cle, IconData i, String nom, VoidCallback f) => OutlinedButton.icon(key: Key(cle), style: OutlinedButton.styleFrom(minimumSize: const Size(48, 50), foregroundColor: Couleurs.encre, textStyle: titreCantine.copyWith(fontSize: 16), padding: const EdgeInsets.symmetric(horizontal: 8)), onPressed: f, icon: Icon(i), label: FittedBox(fit: BoxFit.scaleDown, child: Text(nom)));

  Widget _calcul(BuildContext context) {
    final n = toute ? personnes : 1, a = apports(r, n), p = partsEnergie(r);
    Widget part(int v, Color x) => Expanded(flex: max(1, v), child: Container(height: 30, color: x, alignment: Alignment.center, child: v < 9 ? null : Text('$v %', style: titreCantine.copyWith(fontSize: 14.5, color: Colors.white))));
    Widget legende(String nom, Color x) => Row(mainAxisSize: MainAxisSize.min, children: [Container(width: 13, height: 13, decoration: BoxDecoration(color: x, shape: BoxShape.circle)), const SizedBox(width: 5), Text(nom, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14))]);
    const jaune = Color(0xFF8F5E00), kaki = Color(0xFF75620A);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const SizedBox(height: 8),
      SegmentedButton<bool>(
        key: const Key('calcul-pour'),
        showSelectedIcon: false,
        segments: [const ButtonSegment(value: false, label: Text('Une portion')), ButtonSegment(value: true, label: Text('Tout le plat ($personnes)'))],
        selected: {toute},
        onSelectionChanged: (v) => setState(() => toute = v.first),
      ),
      const SizedBox(height: 8),
      BarreNutriment('Énergie', a.kcal.toDouble(), 'kcal', r.kcal / 700, const Color(0xFFC9560C), explique: 'Les calories mesurent l\'énergie : le carburant de ton corps.'),
      BarreNutriment('Protéines', a.proteines.toDouble(), 'g', r.proteines / 45, Couleurs.rouge, explique: 'Pour construire tes muscles et grandir.'),
      BarreNutriment('Glucides', a.glucides.toDouble(), 'g', r.glucides / 90, jaune, explique: 'L\'énergie pour bouger et réfléchir.'),
      BarreNutriment('Lipides', a.lipides.toDouble(), 'g', r.lipides / 45, kaki, explique: 'Les graisses : utiles au cerveau, en petite quantité.'),
      const SizedBox(height: 8),
      Text('D\'où vient l\'énergie ?', style: titreCantine.copyWith(fontSize: 17)),
      const SizedBox(height: 6),
      ClipRRect(borderRadius: BorderRadius.circular(12), child: Row(children: [part(p.proteines, Couleurs.rouge), part(p.glucides, jaune), part(p.lipides, kaki)])),
      const SizedBox(height: 6),
      Wrap(spacing: 14, runSpacing: 4, children: [legende('Protéines', Couleurs.rouge), legende('Glucides', jaune), legende('Lipides', kaki)]),
      const SizedBox(height: 10),
      const Text('Valeurs estimées. Un enfant ne compte pas ses calories : il mange selon sa faim, et goûte de tout.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5)),
    ]);
  }

  Widget _temps(IconData i, String nom, int m) => Flexible(child: Column(children: [Icon(i, color: r.repas.couleur, size: 30), Text(m >= 60 ? '${m ~/ 60} h${m % 60 == 0 ? '' : ' ${m % 60}'}' : '$m min', style: titreCantine.copyWith(fontSize: 18)), Text(nom, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14))]));
}

/// La carte qui vient d'être gagnée, en grand, avec des confettis.
Future<void> montrerCarteGagnee(BuildContext context, Recette r, int sorte, {bool auto = false}) => showDialog<void>(
      context: context,
      barrierColor: Colors.black87,
      builder: (context) => Stack(alignment: Alignment.center, children: [
        const Positioned.fill(child: IgnorePointer(child: Confettis())),
        Material(
          color: Colors.transparent,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text(sorte == 2 ? 'Ta carte d\'or !' : 'Ta carte d\'argent !', style: titreCantine.copyWith(fontSize: 30, color: Colors.white)),
            const SizedBox(height: 12),
            Entree(echelle: .5, child: CarteRetournee(r, sorte: sorte, hauteur: (MediaQuery.sizeOf(context).height * .58).clamp(280, 560))),
            const SizedBox(height: 10),
            Row(mainAxisSize: MainAxisSize.min, children: [Flexible(child: Text('Touche la carte pour la retourner', style: titreCantine.copyWith(fontSize: 16, color: Colors.white))), EcouterClips(const ['recette-carte'], auto: auto, couleur: Couleurs.sapin)]),
            const SizedBox(height: 12),
            FilledButton(key: const Key('fermer-carte'), onPressed: () => Navigator.of(context).pop(), child: const Text('Super !')),
          ]),
        ),
      ]),
    );
