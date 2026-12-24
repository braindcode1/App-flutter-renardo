import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import 'communs.dart';
import 'voix.dart';

/// Les mots et phrases d'une leçon de langue (anglais, chinois, arabe…) : une carte par expression.
/// Toucher la carte fait entendre l'enregistrement (`assets/voix/<clip>.mp3`). Tant qu'une voix manque, la carte se lit seulement.
/// L'enfant répète à voix haute s'il le veut : l'application n'écoute jamais (pas de micro).
class ListeAnglais extends StatelessWidget {
  const ListeAnglais({super.key, required this.paires, required this.couleur, this.ecouter});
  final List<PaireAnglaise> paires;
  final Color couleur;

  /// Ce que fait un appui (par défaut : Renardeau joue l'enregistrement).
  final ValueChanged<PaireAnglaise>? ecouter;

  void _jouer(PaireAnglaise p) => (ecouter ?? (p) => Voix.instance.direClip(p.clip))(p);

  /// L'enregistrement est là (toujours vrai pour l'anglais).
  static bool _pret(PaireAnglaise p) => p.anglaise || Voix.instance.existe('', clip: p.clip);

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: Voix.instance, builder: (context, _) => _liste(context));

  Widget _liste(BuildContext context) => Carte(
        bord: couleur,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(paires.any(_pret) ? "J'écoute et je répète" : 'Je lis et je répète', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: couleur)),
          const SizedBox(height: 2),
          Text(paires.any(_pret) ? 'Touche une carte pour entendre ${paires.every((p) => p.anglaise) ? 'l\'anglais' : 'le mot'}, puis répète à voix haute !' : 'Lis chaque mot avec un adulte, puis répète à voix haute !', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
          const SizedBox(height: 8),
          for (final (i, p) in paires.indexed)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: _CarteAnglaise(key: Key('anglais-$i'), paire: p, couleur: couleur, onTap: _pret(p) || ecouter != null ? () => _jouer(p) : null),
            ),
        ]),
      );
}

class _CarteAnglaise extends StatelessWidget {
  const _CarteAnglaise({super.key, required this.paire, required this.couleur, required this.onTap});
  final PaireAnglaise paire;
  final Color couleur;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Voix.instance,
        builder: (context, _) {
          final joue = Voix.instance.enCours == paire.en;
          return Semantics(
            button: onTap != null,
            label: '${onTap == null ? '' : 'Écouter : '}${paire.en}, ${paire.fr}',
            child: Material(
              color: joue ? couleur.withValues(alpha: .12) : Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: couleur, width: joue ? 3 : 2)),
              child: InkWell(
                customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                onTap: onTap,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(10, 10, 14, 10),
                  child: Row(children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(color: joue ? Couleurs.encre : couleur, shape: BoxShape.circle),
                      child: Icon(joue ? Icons.graphic_eq_rounded : (onTap == null ? Icons.chat_bubble_rounded : Icons.volume_up_rounded), color: Colors.white, size: 28),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(paire.en.replaceFirst(' · ', '\n'), style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, height: 1.15, color: couleur)),
                        Text(paire.fr, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: Couleurs.encre)),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
          );
        },
      );
}
