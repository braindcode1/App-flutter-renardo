import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/progres.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import '../widgets/scene_web.dart';
import '../widgets/voix.dart';

typedef MiniJeu = ({String id, String nom, String texte, Color couleur});

/// Les jeux de cuisine FoodEatUp, dans la cantine (`assets/cantine/jeux/`, importés par tool/cantine/jeux.py).
const miniJeux = <MiniJeu>[
  (id: 'panier-malin', nom: 'Le panier malin', texte: 'Fais les courses de la recette, en bonne quantité.', couleur: Couleurs.sapin),
  (id: 'pizza-creator', nom: 'La pizzeria', texte: 'Prépare les pizzas des clients.', couleur: Color(0xFFC9560C)),
  (id: 'crepe-party', nom: 'La crêpe party', texte: 'Fais sauter les crêpes au bon moment.', couleur: Color(0xFFB97A00)),
  (id: 'atelier-patisserie', nom: 'L\'atelier pâtisserie', texte: 'Décore de beaux gâteaux.', couleur: Color(0xFFB3266E)),
  (id: 'potager-du-chef', nom: 'Le potager du chef', texte: 'Sème, arrose et récolte.', couleur: Color(0xFF3F7D3A)),
  (id: 'recette-secrete', nom: 'La recette secrète', texte: 'Retrouve la recette cachée.', couleur: Couleurs.violet),
  (id: 'devine-le-vegefruit', nom: 'Devine le végéfruité', texte: 'Reconnais l\'aliment mystère.', couleur: Couleurs.bleu),
  (id: 'poke-bowl-art', nom: 'Le bol arc-en-ciel', texte: 'Compose un bol plein de couleurs.', couleur: Color(0xFF1F6B63)),
];

class VignetteMiniJeu extends StatelessWidget {
  const VignetteMiniJeu(this.jeu, {super.key, required this.progres});
  final MiniJeu jeu;
  final Progres progres;
  @override
  Widget build(BuildContext context) => SizedBox(
        width: 172,
        child: Semantics(
          button: true,
          label: '${jeu.nom}. ${jeu.texte}',
          child: ExcludeSemantics(
            child: Material(
              color: jeu.couleur,
              borderRadius: BorderRadius.circular(22),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                key: Key('mini-${jeu.id}'),
                onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranMiniJeu(jeu: jeu, progres: progres))),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Expanded(child: Image.asset('assets/cantine/jeux/games/${jeu.id}/cover.webp', fit: BoxFit.cover, cacheWidth: 420, errorBuilder: (_, _, _) => const SizedBox.shrink())),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(11, 7, 8, 8),
                    child: ListenableBuilder(
                      listenable: progres,
                      builder: (context, _) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(jeu.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 16.5, color: Colors.white)),
                        Etoiles(progres.etoilesJeu('cantine-${jeu.id}'), taille: 18),
                      ]),
                    ),
                  ),
                ]),
              ),
            ),
          ),
        ),
      );
}

class EcranMiniJeu extends StatefulWidget {
  const EcranMiniJeu({super.key, required this.jeu, required this.progres});
  final MiniJeu jeu;
  final Progres progres;
  @override
  State<EcranMiniJeu> createState() => _EcranMiniJeuState();
}

class _EcranMiniJeuState extends State<EcranMiniJeu> {
  final scene = ControleurScene('cantine');

  void _message(Map<String, dynamic> m) {
    switch (m['type']) {
      case 'debut':
        unawaited(Voix.instance.arreter()); // la partie commence : la règle se tait
      case 'fin':
        final etoiles = (m['etoiles'] as num? ?? 1).toInt().clamp(0, 3);
        widget.progres.noterJeu('cantine-${widget.jeu.id}', etoiles: etoiles, score: (m['score'] as num? ?? 0).toInt());
        if (widget.progres.lectureAuto) unawaited(Voix.instance.direSuite([etoiles == 0 ? 'reaction-presque' : 'bravo-$etoiles']));
      case 'quitter':
        Navigator.of(context).maybePop();
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(widget.jeu.nom), backgroundColor: widget.jeu.couleur, foregroundColor: Colors.white, titleTextStyle: titreCantine.copyWith(fontSize: 21, color: Colors.white), actions: [EcouterClips(['mini-${widget.jeu.id}', 'mini-${widget.jeu.id}-regle'], auto: widget.progres.lectureAuto, couleur: Couleurs.encre)]),
        body: SafeArea(
          top: false,
          child: SceneWeb(
            controleur: scene,
            adresse: (s) => s.adresseMiniJeu(widget.jeu.id),
            onMessage: _message,
            chargement: Stack(fit: StackFit.expand, children: [Image.asset('assets/cantine/jeux/games/${widget.jeu.id}/cover.webp', fit: BoxFit.cover), const Center(child: CircularProgressIndicator(color: Colors.white))]),
            repli: Center(child: Padding(padding: const EdgeInsets.all(24), child: Text('Ce téléphone ne peut pas afficher ce jeu.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge))),
          ),
        ),
      );
}
