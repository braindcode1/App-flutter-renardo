import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/carte_collection.dart';
import '../widgets/communs.dart';
import '../widgets/equipe.dart';
import 'activite.dart';
import 'album.dart';

/// L'équipe d'une matière sur son terrain : Renardeau capitaine, un personnage par leçon. Équipe complète : le diplôme.
class EcranEquipe extends StatelessWidget {
  const EcranEquipe({super.key, required this.salle, required this.contenu, required this.progres});
  final Salle salle;
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: couleurHex(salle.matiere.clair), title: Text('Équipe · ${salle.matiere.titre}')),
        body: ListenableBuilder(listenable: progres, builder: (context, _) => _page(context, Album(contenu, progres))),
      );

  Widget _page(BuildContext context, Album a) {
    final t = Theme.of(context).textTheme;
    final d = a.diplome(salle);
    final joueurs = a.cartes(salle).where((c) => !c.$1.maitresse).toList();
    final couleur = couleurHex(salle.matiere.couleur);
    // en quinconce, comme une vraie composition : trois joueurs, puis quatre
    final lignes = <List<(CarteAlbum, Metal?)>>[];
    for (var i = 0; i < joueurs.length;) {
      final n = lignes.length.isEven ? 3 : 4;
      lignes.add(joueurs.skip(i).take(n).toList());
      i += n;
    }
    return ListView(padding: const EdgeInsets.fromLTRB(14, 12, 14, 28), children: [
      Row(children: [
        for (final (v, l, i) in [('${d.faites} / ${d.lecons}', 'joueurs', Icons.groups_rounded), ('${d.etoiles} / ${d.lecons * 3}', 'étoiles', Icons.star_rounded), (d.note, 'note', Icons.grade_rounded)])
          Expanded(
            child: Container(
              margin: const EdgeInsets.symmetric(horizontal: 4),
              padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: couleur, width: 2)),
              child: Column(children: [
                Icon(i, color: couleur, size: 22),
                FittedBox(child: Text(v, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, height: 1.15))),
                Text(l, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
              ]),
            ),
          ),
      ]),
      const SizedBox(height: 12),
      if (d.gagne)
        Carte(
          key: const Key('equipe-complete'),
          couleur: Couleurs.papier,
          bord: d.metal.couleur,
          child: Column(children: [
            Text('Équipe complète, bravo !', style: t.titleLarge!.copyWith(color: d.metal.sombre)),
            const SizedBox(height: 8),
            FeuilleAffichee(a.feuille(d)),
            const SizedBox(height: 10),
            Sorties(cle: 'diplome-equipe', onTap: (i) => sortirPdf(context, progres, nom: 'Diplome-${salle.id}', imprimer: i, couche: true, fabriquer: (_) => pdfDiplomes(context, [a.feuille(d)]))),
          ]),
        )
      else
        Text('Encore ${d.lecons - d.faites} joueur${d.lecons - d.faites > 1 ? 's' : ''} à gagner pour compléter l\'équipe et recevoir le diplôme.', textAlign: TextAlign.center, style: t.bodyMedium),
      const SizedBox(height: 12),
      Pelouse(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 26, 12, 30),
          child: Column(children: [
            GestureDetector(
              key: const Key('capitaine'),
              onTap: a.metalMatiere(salle) == null ? null : () => voirCarte(context, progres, a.deMatiere(salle), a.metalMatiere(salle)!),
              child: Capitaine(salle.matiere, a.metalMatiere(salle)),
            ),
            for (final ligne in lignes)
              Padding(
                padding: const EdgeInsets.only(top: 18),
                child: Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
                  for (final (c, m) in ligne)
                    Flexible(
                      child: GestureDetector(
                        key: Key('joueur-${c.numero}'),
                        // un joueur à gagner mène à sa leçon
                        onTap: () => m == null
                            ? Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: salle.activites.firstWhere((x) => '${x.num}' == c.numero))))
                            : voirCarte(context, progres, c, m),
                        child: Joueur(c, m),
                      ),
                    ),
                ]),
              ),
          ]),
        ),
      ),
      const SizedBox(height: 14),
      Sorties(cle: 'equipe', onTap: (i) => sortirPdf(context, progres, nom: 'Album-${salle.id}', imprimer: i, fabriquer: (av) => pdfAlbum(context, a, [salle], couverture: false, avance: av))),
      const SizedBox(height: 6),
      Text('La page de cette équipe, pour l\'album en papier.', textAlign: TextAlign.center, style: t.bodySmall),
    ]);
  }
}

/// La vignette d'une équipe dans l'album.
class VignetteEquipe extends StatelessWidget {
  const VignetteEquipe({super.key, required this.salle, required this.album, required this.onTap});
  final Salle salle;
  final Album album;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final d = album.diplome(salle);
    final couleur = couleurHex(salle.matiere.couleur);
    final m = album.metalMatiere(salle);
    return Carte(
      key: Key('equipe-${salle.id}'),
      padding: const EdgeInsets.fromLTRB(10, 10, 10, 10),
      bord: m?.couleur ?? couleur.withValues(alpha: .35),
      onTap: onTap,
      child: Column(children: [
        FittedBox(child: Capitaine(salle.matiere, m, taille: 74)),
        const SizedBox(height: 4),
        Expanded(child: Center(child: Text(salle.matiere.titre, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, height: 1.05, color: couleur)))),
        ClipRRect(borderRadius: BorderRadius.circular(6), child: LinearProgressIndicator(value: d.faites / d.lecons, minHeight: 8, color: couleur, backgroundColor: couleur.withValues(alpha: .18))),
        const SizedBox(height: 4),
        Text(d.gagne ? 'Complète · ${d.note}' : '${d.faites} / ${d.lecons} joueurs', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5)),
      ]),
    );
  }
}
