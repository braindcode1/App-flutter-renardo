import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/matieres.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import 'activite.dart';

/// « L'IA pour les enfants » : les 30 activités, chapitre par chapitre.
class Livre extends StatelessWidget {
  const Livre({super.key, required this.contenu, required this.progres, this.matiere});
  final Contenu contenu;
  final Progres progres;

  /// Seulement les chapitres de cette matière (page ouverte depuis l'accueil).
  final Matiere? matiere;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: progres,
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
        children: [
          Text(matiere?.titre ?? "L'IA pour les enfants", style: t.headlineLarge),
          Text(
            '${matiere?.activites(contenu).length ?? contenu.activites.length} activités à faire avec un adulte',
            style: TextStyle(
              fontWeight: FontWeight.w700,
              color: Couleurs.orange,
            ),
          ),
          const SizedBox(height: 14),
          if (progres.diplome && matiere == null) ...[
            Diplome(surnom: progres.surnom),
            const SizedBox(height: 14),
          ],
          for (final c in matiere?.chapitres(contenu) ?? contenu.chapitres) ...[
            CarteChapitre(chapitre: c, contenu: contenu, progres: progres),
            const SizedBox(height: 14),
          ],
        ],
      ),
    );
  }
}

/// Un chapitre et ses activités (titre, accroche, Renardeau, étoiles de chaque activité).
class CarteChapitre extends StatelessWidget {
  const CarteChapitre({
    super.key,
    required this.chapitre,
    required this.contenu,
    required this.progres,
  });
  final Chapitre chapitre;
  final Contenu contenu;
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(chapitre.couleur);
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: couleur, width: 2.5),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          Container(
            color: couleur,
            padding: const EdgeInsets.fromLTRB(16, 10, 8, 0),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'CHAPITRE ${chapitre.n}',
                          style: const TextStyle(
                            fontFamily: 'Baloo2',
                            fontWeight: FontWeight.w700,
                            fontSize: 13,
                            letterSpacing: 1,
                            color: Colors.white,
                          ),
                        ),
                        Text(
                          chapitre.titre,
                          style: Theme.of(context).textTheme.headlineSmall!
                              .copyWith(color: Colors.white),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          chapitre.accroche,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 13.5,
                            fontWeight: FontWeight.w700,
                            height: 1.3,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                Renardeau(chapitre.pose, hauteur: 104),
              ],
            ),
          ),
          for (final a in contenu.duChapitre(chapitre.n))
            Material(
              type: MaterialType.transparency,
              child: ListTile(
                contentPadding: const EdgeInsets.symmetric(horizontal: 14),
                leading: CircleAvatar(
                  backgroundColor: couleurHex(chapitre.clair),
                  child: Text(
                    '${a.num}',
                    style: TextStyle(
                      fontFamily: 'Baloo2',
                      fontWeight: FontWeight.w800,
                      color: couleur,
                    ),
                  ),
                ),
                title: Text(
                  a.titre,
                  style: const TextStyle(
                    fontFamily: 'Baloo2',
                    fontWeight: FontWeight.w700,
                    fontSize: 16.5,
                  ),
                ),
                subtitle: Text(
                  '${a.duree} · ${a.age}',
                  style: const TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                trailing: Etoiles(progres.etoiles(a.num)),
                key: Key('activite-${a.num}'),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => EcranActivite(
                      contenu: contenu,
                      progres: progres,
                      activite: a,
                    ),
                  ),
                ),
              ),
            ),
          const SizedBox(height: 6),
        ],
      ),
    );
  }
}

/// Le diplôme de Champion de l'IA (les 30 activités du livre sur l'IA terminées).
class Diplome extends StatelessWidget {
  const Diplome({super.key, required this.surnom});
  final String surnom;
  @override
  Widget build(BuildContext context) => Carte(
    couleur: Couleurs.papier,
    bord: Couleurs.or,
    child: Row(
      children: [
        const Renardeau('eleve-trophee', hauteur: 110),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                "Diplôme de Champion de l'IA",
                style: Theme.of(
                  context,
                ).textTheme.titleLarge!.copyWith(color: Couleurs.sapin),
              ),
              Text(
                surnom.isEmpty
                    ? 'Bravo, tu as terminé les 30 activités du livre !'
                    : 'Bravo $surnom, tu as terminé les 30 activités du livre !',
                style: const TextStyle(fontWeight: FontWeight.w700),
              ),
            ],
          ),
        ),
      ],
    ),
  );
}

/// Les leçons d'une matière, ouvertes depuis l'accueil.
class EcranMatiere extends StatelessWidget {
  const EcranMatiere({super.key, required this.contenu, required this.progres, required this.matiere});
  final Contenu contenu;
  final Progres progres;
  final Matiere matiere;
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: matiere.clair, title: Text(matiere.accroche)),
        body: SafeArea(top: false, child: Livre(contenu: contenu, progres: progres, matiere: matiere)),
      );
}

/// Une salle de classe de « Mon école » : ses chapitres et leurs activités, dans l'ordre du livre.
/// Toutes les leçons restent toujours accessibles.
class EcranClasse extends StatelessWidget {
  const EcranClasse({super.key, required this.salle, required this.contenu, required this.progres});
  final Salle salle;
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: couleurHex(salle.matiere.clair), title: Text('La classe : ${salle.matiere.titre}')),
        body: SafeArea(
          top: false,
          child: ListenableBuilder(
            listenable: progres,
            builder: (context, _) => ListView(
              padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
              children: [
                Text('${salle.activites.length} activités à faire avec un adulte', style: TextStyle(fontWeight: FontWeight.w700, color: couleurHex(salle.matiere.couleur))),
                const SizedBox(height: 14),
                for (final c in salle.chapitres) ...[
                  CarteChapitre(chapitre: c, contenu: contenu, progres: progres),
                  const SizedBox(height: 14),
                ],
              ],
            ),
          ),
        ),
      );
}
