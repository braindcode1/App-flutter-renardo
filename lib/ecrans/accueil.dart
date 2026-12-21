import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import 'activite.dart';

class Accueil extends StatelessWidget {
  const Accueil({super.key, required this.contenu, required this.progres, required this.allerA});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return ListenableBuilder(
      listenable: progres,
      builder: (context, _) {
        final suivante = contenu.activites.firstWhere((a) => progres.etoiles(a.num) == 0, orElse: () => contenu.activites.last);
        final chap = contenu.chapitre(suivante.chap);
        final couleur = couleurHex(chap.couleur);
        final bonjour = progres.surnom.isEmpty ? 'Bonjour !' : 'Bonjour ${progres.surnom} !';
        final phrase = '$bonjour Prêt à découvrir l\'I.A. en t\'amusant ? Appuie sur le gros bouton orange pour jouer.';
        void jouer() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: suivante)));
        return ListView(
          padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
          children: [
            Entree(
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(30),
                  gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF2C7A5B), Couleurs.sapin]),
                ),
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
                child: Column(children: [
                  Row(children: [
                    Expanded(child: Text(bonjour, style: t.headlineMedium!.copyWith(color: Colors.white, fontSize: 30))),
                    BoutonEcouter(phrase, couleur: Couleurs.orange),
                  ]),
                  const Renardeau3D(animation: Animations3D.coucou, pose2d: 'eleve-marche', hauteur: 210),
                  const SizedBox(height: 6),
                  Wrap(alignment: WrapAlignment.center, spacing: 10, runSpacing: 8, children: [
                    _Compteur(icone: Icons.star_rounded, texte: '${progres.total} / ${contenu.activites.length * 3}'),
                    _Compteur(icone: Icons.check_circle_rounded, texte: '${progres.terminees} / ${contenu.activites.length}'),
                  ]),
                ]),
              ),
            ),
            const SizedBox(height: 16),
            Entree(
              ordre: 2,
              child: GrosBouton(key: const Key('jouer'), texte: 'Jouer !', sousTexte: 'Activité ${suivante.num} · ${suivante.titre}', icone: Icons.play_circle_fill_rounded, hauteur: 92, couleur: Couleurs.orange, onTap: jouer),
            ),
            const SizedBox(height: 6),
            Entree(ordre: 3, child: Center(child: Pastille('${chap.titre} · ${suivante.duree} · avec un adulte', couleur: couleur))),
            const SizedBox(height: 16),
            Row(children: [
              Expanded(child: Entree(ordre: 4, dx: -30, dy: 0, child: _Tuile(pose: 'lecture', titre: 'Toutes les activités', couleur: Couleurs.bleu, onTap: () => allerA(1)))),
              const SizedBox(width: 12),
              Expanded(child: Entree(ordre: 5, dx: 30, dy: 0, child: _Tuile(pose: 'eleve-trophee', titre: 'Mes jeux 3D', couleur: Couleurs.violet, onTap: () => allerA(2)))),
            ]),
            const SizedBox(height: 18),
            Entree(ordre: 6, child: Text('Mes ${contenu.chapitres.length} chapitres', style: t.headlineSmall)),
            const SizedBox(height: 8),
            for (final c in contenu.chapitres) ...[
              Entree(ordre: 6 + c.n, child: _LigneChapitre(chapitre: c, activites: contenu.duChapitre(c.n), progres: progres, onTap: () => allerA(1))),
              const SizedBox(height: 10),
            ],
            const SizedBox(height: 4),
            Carte(
              couleur: Couleurs.orangeClair,
              onTap: () => allerA(3),
              child: Row(children: [
                const Renardeau('cartable', hauteur: 84),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('Le programme scolaire, en jouant', style: t.titleLarge),
                    const Text('Choisis ta classe, du CP à la terminale.', style: TextStyle(fontWeight: FontWeight.w700)),
                  ]),
                ),
                const Icon(Icons.chevron_right_rounded, color: Couleurs.orange, size: 34),
              ]),
            ),
          ],
        );
      },
    );
  }
}

class _Compteur extends StatelessWidget {
  const _Compteur({required this.icone, required this.texte});
  final IconData icone;
  final String texte;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icone, color: Couleurs.or, size: 26),
          const SizedBox(width: 6),
          Text(texte, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, color: Couleurs.sapin)),
        ]),
      );
}

/// Grande tuile carrée avec Renardeau : une image, deux mots.
class _Tuile extends StatelessWidget {
  const _Tuile({required this.pose, required this.titre, required this.couleur, required this.onTap});
  final String pose, titre;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final sombre = HSLColor.fromColor(couleur).withLightness(.3).toColor();
    return Semantics(
      button: true,
      label: titre,
      child: Material(
        color: couleur,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
        shadowColor: sombre,
        elevation: 5,
        child: InkWell(
          customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(10, 12, 10, 12),
            child: Column(children: [
              Flotte(amplitude: 4, child: Renardeau(pose, hauteur: 96)),
              const SizedBox(height: 6),
              Text(titre, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, height: 1.05, color: Colors.white)),
            ]),
          ),
        ),
      ),
    );
  }
}

class _LigneChapitre extends StatelessWidget {
  const _LigneChapitre({required this.chapitre, required this.activites, required this.progres, required this.onTap});
  final Chapitre chapitre;
  final List<Activite> activites;
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(chapitre.couleur);
    final faites = activites.where((a) => progres.etoiles(a.num) > 0).length;
    return Carte(
      padding: const EdgeInsets.all(12),
      onTap: onTap,
      child: Row(children: [
        Container(
          width: 54,
          height: 54,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: couleur, shape: BoxShape.circle),
          child: Text('${chapitre.n}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 28, color: Colors.white)),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(chapitre.titre, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 6),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: TweenAnimationBuilder<double>(
                tween: Tween(begin: 0, end: faites / activites.length),
                duration: Anim.permises(context) ? const Duration(milliseconds: 900) : Duration.zero,
                curve: Curves.easeOutCubic,
                builder: (context, v, _) => LinearProgressIndicator(value: v, minHeight: 12, backgroundColor: couleurHex(chapitre.clair), color: couleur),
              ),
            ),
          ]),
        ),
        const SizedBox(width: 12),
        Text('$faites/${activites.length}', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: couleur)),
      ]),
    );
  }
}
