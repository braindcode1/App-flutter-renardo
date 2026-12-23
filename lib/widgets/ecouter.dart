import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'voix.dart';

/// Gros bouton haut-parleur : Renardeau lit le texte à voix haute.
/// Un second appui arrête la lecture. Sans enregistrement, le bouton n'est pas montré.
class BoutonEcouter extends StatelessWidget {
  const BoutonEcouter(this.texte, {super.key, this.couleur = Couleurs.orange, this.taille = 52, this.clip});
  final String texte;

  /// L'enregistrement à jouer (sinon il est retrouvé par le texte).
  final String? clip;
  final Color couleur;
  final double taille;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Voix.instance,
        builder: (context, _) {
          if (!Voix.instance.existe(texte, clip: clip)) return const SizedBox.shrink();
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
                onTap: () => Voix.instance.dire(texte, clip: clip),
                child: SizedBox(width: taille, height: taille, child: Icon(lit ? Icons.stop_rounded : Icons.volume_up_rounded, color: Colors.white, size: taille * .58)),
              ),
            ),
          );
        },
      );
}

/// Bulle de parole de Renardeau, avec son bouton « écouter ».
class Bulle extends StatelessWidget {
  const Bulle(this.texte, {super.key, this.couleur = Couleurs.orange, this.taille = 19, this.clip, this.lu});
  final String? clip;

  /// Ce que Renardeau dit, si c'est plus long que le texte montré.
  final String? lu;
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
          BoutonEcouter(lu ?? texte, couleur: couleur, clip: clip),
        ]),
      );
}

/// Sous-titre court et lisible, sous Renardeau en grand (le texte reste accessible sans prendre tout l'écran).
class SousTitre extends StatelessWidget {
  const SousTitre(this.texte, {super.key, this.couleur = Couleurs.orange, this.ecouter = true});
  final String texte;
  final Color couleur;

  /// Avec le bouton haut-parleur qui lit le texte.
  final bool ecouter;
  @override
  Widget build(BuildContext context) => Container(
        padding: EdgeInsets.fromLTRB(16, 10, ecouter ? 8 : 16, 10),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: .93),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: couleur, width: 2),
        ),
        child: Row(children: [
          Expanded(child: Text(texte, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16.5, height: 1.3, color: Couleurs.encre))),
          if (ecouter) ...[const SizedBox(width: 6), BoutonEcouter(texte, couleur: couleur, taille: 44)],
        ]),
      );
}
