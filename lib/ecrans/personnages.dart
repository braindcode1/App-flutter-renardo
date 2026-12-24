import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/renardeau3d.dart';

/// « Choisis ton personnage » : l'équipe de L'école de Riko. Celui que l'enfant touche l'accompagne partout : accueil, jeux et
/// grande aventure. En classe, chaque matière garde son prof (réglage en bas de page).
class EcranPersonnages extends StatelessWidget {
  const EcranPersonnages({super.key, required this.progres});
  final Progres progres;

  static Future<void> ouvrir(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPersonnages(progres: progres)));

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(title: const Text('Choisis ton personnage')),
      body: SafeArea(
        child: ListenableBuilder(
          listenable: Listenable.merge([Equipe.guide, progres]),
          builder: (context, _) {
            final p = Equipe.de(Equipe.guide.value);
            return Column(children: [
              Container(
                margin: const EdgeInsets.fromLTRB(16, 10, 16, 8),
                padding: const EdgeInsets.fromLTRB(8, 10, 16, 10),
                decoration: BoxDecoration(color: p.couleur.withValues(alpha: .16), borderRadius: BorderRadius.circular(28), border: Border.all(color: p.couleur, width: 2.5)),
                child: Row(children: [
                  // une nouvelle scène à chaque choix : il arrive en faisant coucou
                  SizedBox(width: 150, child: Renardeau3D(key: ValueKey('choisi-${p.id}'), animation: Animations3D.coucou, hauteur: 190, perso: p.id)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(p.nom, key: const Key('nom-choisi'), style: t.headlineMedium),
                      Text(p.role, style: t.titleMedium),
                      const SizedBox(height: 8),
                      const Text('Il joue avec toi dans les jeux et dans la grande aventure.', style: TextStyle(fontWeight: FontWeight.w600, height: 1.3)),
                    ]),
                  ),
                ]),
              ),
              Expanded(
                child: GridView.builder(
                  key: const Key('personnages'),
                  padding: const EdgeInsets.fromLTRB(16, 6, 16, 12),
                  gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 130, mainAxisExtent: 184, crossAxisSpacing: 10, mainAxisSpacing: 10),
                  itemCount: personnages.length,
                  itemBuilder: (context, i) => _Vignette(p: personnages[i], choisi: personnages[i].id == p.id, onTap: () => Equipe.choisir(progres, personnages[i].id)),
                ),
              ),
              SwitchListTile(
                key: const Key('profs-classe'),
                title: const Text('Un prof par matière en classe', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Sinon, ton personnage présente toutes les leçons.'),
                value: Equipe.profs,
                activeThumbColor: Couleurs.orange,
                onChanged: (v) => Equipe.choisirProfs(progres, v),
              ),
            ]);
          },
        ),
      ),
    );
  }
}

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
        child: Material(
          color: choisi ? p.couleur.withValues(alpha: .22) : Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: choisi ? p.couleur : const Color(0x1F23324A), width: choisi ? 3 : 1.5)),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: Key('perso-${p.id}'),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(6, 8, 6, 8),
              child: Column(children: [
                Expanded(child: Image.asset(p.image, fit: BoxFit.contain, cacheHeight: 360)),
                const SizedBox(height: 4),
                FittedBox(child: Text(p.nom, style: Theme.of(context).textTheme.titleMedium)),
                Text(p.role, maxLines: 2, textAlign: TextAlign.center, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, height: 1.15)),
              ]),
            ),
          ),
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
