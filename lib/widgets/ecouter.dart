import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'voix.dart';

/// Gros bouton haut-parleur : Renardeau lit le texte à voix haute.
/// Un second appui arrête la lecture.
class BoutonEcouter extends StatelessWidget {
  const BoutonEcouter(this.texte, {super.key, this.couleur = Couleurs.orange, this.taille = 52});
  final String texte;
  final Color couleur;
  final double taille;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Voix.instance,
        builder: (context, _) {
          final lit = Voix.instance.enCours == texte;
          return Semantics(
            button: true,
            label: lit ? 'Arrêter la lecture' : 'Écouter Renardeau',
            child: Material(
              color: lit ? Couleurs.encre : couleur,
              shape: const CircleBorder(),
              elevation: 3,
              child: InkWell(
                customBorder: const CircleBorder(),
                onTap: () => Voix.instance.dire(texte),
                child: SizedBox(width: taille, height: taille, child: Icon(lit ? Icons.stop_rounded : Icons.volume_up_rounded, color: Colors.white, size: taille * .58)),
              ),
            ),
          );
        },
      );
}

/// Bulle de parole de Renardeau, avec son bouton « écouter ».
class Bulle extends StatelessWidget {
  const Bulle(this.texte, {super.key, this.couleur = Couleurs.orange, this.taille = 19});
  final String texte;
  final Color couleur;
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(16, 14, 10, 14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: couleur, width: 3),
          boxShadow: [BoxShadow(color: couleur.withValues(alpha: .25), offset: const Offset(0, 5))],
        ),
        child: Row(children: [
          Expanded(child: Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: taille, height: 1.25, color: Couleurs.encre))),
          const SizedBox(width: 8),
          BoutonEcouter(texte, couleur: couleur),
        ]),
      );
}
