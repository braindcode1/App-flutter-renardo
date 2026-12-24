import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/carte_collection.dart';
import '../widgets/podium.dart';
import 'vestiaire.dart';

/// « Choisis ton personnage » : les élèves de la classe et l'équipe de L'école de Riko. Celui que l'enfant touche monte sur le
/// podium et l'accompagne partout : accueil, jeux et grande aventure. En classe, chaque matière garde son prof (réglage sous les profs).
class EcranPersonnages extends StatelessWidget {
  const EcranPersonnages({super.key, required this.progres});
  final Progres progres;

  static Future<void> ouvrir(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPersonnages(progres: progres)));

  /// Le voisin de [p] dans sa liste (élèves ou profs), en boucle.
  void _voisin(Personnage p, int pas) {
    final List<Personnage> liste = p is Eleve ? eleves : personnages;
    _choisir(liste[(liste.indexWhere((x) => x.id == p.id) + pas) % liste.length]);
  }

  void _choisir(Personnage p) => Equipe.choisir(progres, p.id);

  void _hasard(Personnage p) {
    final autres = [...eleves, ...personnages].where((x) => x.id != p.id).toList();
    _choisir(autres[Random().nextInt(autres.length)]);
  }

  @override
  Widget build(BuildContext context) => DefaultTabController(
        length: 2,
        initialIndex: Equipe.de(Equipe.guide.value) is Eleve ? 0 : 1,
        child: ListenableBuilder(
          listenable: Listenable.merge([Equipe.guide, Equipe.tenues, progres]),
          builder: (context, _) {
            final p = Equipe.de(Equipe.guide.value);
            final couleur = p is Eleve ? pulls[Equipe.tenue(p).pull].couleur : p.couleur;
            return PageScene(
              titre: 'Choisis ton personnage',
              couleur: couleur,
              action: BoutonRond(
                key: const Key('hasard'),
                icone: Icons.casino_rounded,
                nom: 'Au hasard',
                onTap: () {
                  _hasard(p);
                  DefaultTabController.of(context).animateTo(Equipe.de(Equipe.guide.value) is Eleve ? 0 : 1);
                },
              ),
              scene: GestureDetector(
                onHorizontalDragEnd: (d) => (d.primaryVelocity ?? 0).abs() < 200 ? null : _voisin(p, d.primaryVelocity! < 0 ? 1 : -1),
                child: Podium(
                  perso: p,
                  couleur: couleur,
                  gauche: BoutonRond(key: const Key('precedent'), icone: Icons.chevron_left_rounded, nom: 'Le précédent', onTap: () => _voisin(p, -1)),
                  droite: BoutonRond(key: const Key('suivant'), icone: Icons.chevron_right_rounded, nom: 'Le suivant', onTap: () => _voisin(p, 1)),
                  bas: _Etiquette(p: p, onVetements: p is Eleve ? () => EcranVestiaire.ouvrir(context, progres, p) : null),
                ),
              ),
              panneau: Column(children: [
                const Onglets([('eleves', 'Les élèves'), ('profs', 'Les profs')]),
                Expanded(child: TabBarView(children: [_grille('eleves', eleves, p), _grille('personnages', personnages, p, pied: _reglage())])),
                BoutonFinal(key: const Key('valider'), texte: 'Je joue avec ${p.nom} !', onTap: () => Navigator.of(context).maybePop()),
              ]),
            );
          },
        ),
      );

  Widget _reglage() => SwitchListTile(
        key: const Key('profs-classe'),
        title: const Text('Un prof par matière en classe', style: TextStyle(fontWeight: FontWeight.w800)),
        subtitle: const Text('Sinon, ton personnage présente toutes les leçons.'),
        value: Equipe.profs,
        activeThumbColor: Couleurs.orange,
        onChanged: (v) => Equipe.choisirProfs(progres, v),
      );

  Widget _grille(String cle, List<Personnage> liste, Personnage choisi, {Widget? pied}) => CustomScrollView(
        key: PageStorageKey(cle),
        slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(14, 6, 14, 10),
            sliver: SliverGrid.builder(
              key: Key(cle),
              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 104, mainAxisExtent: 116, crossAxisSpacing: 10, mainAxisSpacing: 10),
              itemCount: liste.length,
              itemBuilder: (context, i) => _Vignette(p: liste[i], choisi: liste[i].id == choisi.id, onTap: () => _choisir(liste[i])),
            ),
          ),
          if (pied != null) SliverToBoxAdapter(child: pied),
        ],
      );
}

/// Devant le podium : le nom, le rôle, et l'accès aux vêtements pour un élève.
class _Etiquette extends StatelessWidget {
  const _Etiquette({required this.p, this.onVetements});
  final Personnage p;
  final VoidCallback? onVetements;

  @override
  Widget build(BuildContext context) => Center(
        child: Container(
          padding: const EdgeInsets.fromLTRB(20, 6, 6, 6),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(32), boxShadow: const [BoxShadow(color: Color(0x26000000), blurRadius: 10, offset: Offset(0, 3))]),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Flexible(
              child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(p.nom, key: const Key('nom-choisi'), maxLines: 1, overflow: TextOverflow.ellipsis, style: Theme.of(context).textTheme.headlineSmall),
                Text(p.role, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, height: 1.1)),
              ]),
            ),
            const SizedBox(width: 14),
            if (onVetements != null)
              FilledButton.icon(
                key: const Key('vetements'),
                onPressed: onVetements,
                style: FilledButton.styleFrom(backgroundColor: Couleurs.encre, minimumSize: const Size(48, 48), shape: const StadiumBorder(), padding: const EdgeInsets.symmetric(horizontal: 16), textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 16)),
                icon: const Icon(Icons.checkroom_rounded, size: 22),
                label: const Text('L\'habiller'),
              ),
          ]),
        ),
      );
}

/// Un visage à toucher ; celui qui est choisi grandit un peu et porte une coche.
class _Vignette extends StatelessWidget {
  const _Vignette({required this.p, required this.choisi, required this.onTap});
  final Personnage p;
  final bool choisi;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: choisi,
        label: '${p.nom}, ${p.role}',
        excludeSemantics: true,
        child: AnimatedScale(
          scale: choisi ? 1.04 : 1,
          duration: const Duration(milliseconds: 180),
          child: Stack(children: [
            Positioned.fill(
              child: Material(
                color: Color.lerp(p.couleur, Colors.white, choisi ? .55 : .78),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: choisi ? Couleurs.orange : Colors.white, width: choisi ? 4 : 2)),
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  key: Key('perso-${p.id}'),
                  onTap: onTap,
                  child: Column(children: [
                    Expanded(child: LayoutBuilder(builder: (context, c) => OverflowBox(maxWidth: double.infinity, maxHeight: double.infinity, alignment: Alignment.bottomCenter, child: Buste(p, hauteur: c.maxHeight - 5, part: .5)))),
                    Container(
                      width: double.infinity,
                      height: 28,
                      alignment: Alignment.center,
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                      color: Colors.white,
                      child: FittedBox(child: Text(p.nom, style: Theme.of(context).textTheme.titleMedium)),
                    ),
                  ]),
                ),
              ),
            ),
            if (choisi) const Positioned(right: 6, top: 6, child: CircleAvatar(radius: 12, backgroundColor: Couleurs.orange, child: Icon(Icons.check_rounded, size: 18, color: Colors.white))),
          ]),
        ),
      );
}

/// Le bouton qui ouvre l'équipe, sur l'accueil et dans les jeux.
class BoutonPersonnage extends StatelessWidget {
  const BoutonPersonnage({super.key, required this.progres});
  final Progres progres;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
        valueListenable: Equipe.guide,
        builder: (context, id, _) => GestureDetector(
          onTap: () => EcranPersonnages.ouvrir(context, progres),
          child: Container(
            padding: const EdgeInsets.fromLTRB(8, 6, 16, 6),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(26)),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Image.asset(Equipe.de(id).image, height: 40, cacheHeight: 120),
              const SizedBox(width: 8),
              Flexible(child: Text('Je joue avec ${Equipe.de(id).nom} · Changer', style: const TextStyle(fontWeight: FontWeight.w800, color: Couleurs.encre))),
            ]),
          ),
        ),
      );
}
