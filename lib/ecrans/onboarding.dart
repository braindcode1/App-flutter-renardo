import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/geste.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';

/// Une page racontée par Renardeau.
class PageRenardeau {
  const PageRenardeau({required this.titre, required this.texte, required this.animation, required this.pose, required this.couleur, this.icone, this.demo});
  final String titre, texte, animation, pose;
  final Color couleur;
  final IconData? icone;

  /// La présentation animée jouée autour de Riko (jeux-src/demo.js).
  final String? demo;
}

/// Tout ce que Riko raconte à la première ouverture : son école en images animées (jeux-src/demo.js) pendant qu'il parle.
const pagesAccueil = [
  PageRenardeau(titre: 'Bienvenue à l\'école !', texte: 'Coucou, moi, c\'est Riko ! Bienvenue dans mon école.', animation: Animations3D.coucou, pose: 'eleve-marche', couleur: Couleurs.orange, demo: 'bonjour'),
  PageRenardeau(titre: 'Un prof par matière', texte: 'Ici, chaque matière a son prof. Il t\'explique la leçon en vidéo, tout doucement.', animation: Animations3D.presenterADroite, pose: 'tableau', couleur: Couleurs.bleu, demo: 'profs'),
  PageRenardeau(titre: 'Apprends, puis joue !', texte: 'Quand tu as compris, tu gagnes un jeu. Et il y en a cent quatre-vingt-seize !', animation: Animations3D.hourra, pose: 'eleve-trophee', couleur: Couleurs.rouge, demo: 'jeux'),
  PageRenardeau(titre: 'Pars à l\'aventure', texte: 'Avec moi, pars explorer six mondes, et découvre les fêtes et les langues de toute la Terre.', animation: Animations3D.montrerEnHaut, pose: 'eleve-marche', couleur: Couleurs.sapin, demo: 'mondes'),
  PageRenardeau(titre: 'Collectionne les cartes', texte: 'À chaque leçon réussie, tu gagnes une carte pour ta collection.', animation: Animations3D.montrerEnHaut, pose: 'applaudit', couleur: Couleurs.violet, demo: 'cartes'),
  pageCarnets,
  PageRenardeau(titre: 'Et pour les parents', texte: 'Et pour vous, les parents : pas de publicité, pas d\'abonnement, pas de compte. Et c\'est vous qui choisissez le temps d\'écran.', animation: Animations3D.daccord, pose: 'famille', couleur: Couleurs.vert, demo: 'parents'),
];

/// Les deux carnets en papier, pour travailler sans écran.
const pageCarnets = PageRenardeau(titre: 'Et sans écran ?', texte: 'Imprime ton carnet avec un adulte : un carnet pour toi, et un pour tes parents !', animation: Animations3D.montrerEnHaut, pose: 'eleve-livre', couleur: Couleurs.sapin, demo: 'carnets');

/// « Comment on fabrique un jeu avec l'I.A. ? », raconté par Renardeau dans la
/// salle de jeux. Les activités 31 à 33 font faire chaque étape à l'enfant.
const pagesCreerJeu = [
  PageRenardeau(titre: 'Un jeu, ça se fabrique !', texte: 'Mes jeux ne sont pas apparus par magie. Des adultes les ont fabriqués avec l\'aide d\'une I.A. Je te montre comment, en cinq étapes.', animation: Animations3D.coucou, pose: 'eleve-tablette', couleur: Couleurs.sapin, icone: Icons.sports_esports_rounded),
  PageRenardeau(titre: '1. Trouve ton idée', texte: 'Qui est le héros ? Quel est le but ? Dessine ton jeu sur une feuille. Si tu peux l\'expliquer en trois phrases, ton idée est prête.', animation: Animations3D.idee, pose: 'reflechit', couleur: Couleurs.orange, icone: Icons.lightbulb_rounded),
  PageRenardeau(titre: '2. Écris les règles', texte: 'Un jeu, c\'est des règles simples. Par exemple : une ligne pleine disparaît. Un fruit coupé donne un point. À zéro vie, la partie s\'arrête.', animation: Animations3D.compter, pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.rule_rounded),
  PageRenardeau(titre: '3. Décris-le à l\'I.A.', texte: 'Avec un adulte, explique ton jeu à l\'I.A., une petite chose à la fois. Plus tu es précis, mieux elle écrit le programme. Et tes secrets restent secrets !', animation: Animations3D.parleGauche, pose: 'dictee', couleur: Couleurs.violet, icone: Icons.chat_rounded),
  PageRenardeau(titre: '4. Joue et cherche les erreurs', texte: 'L\'I.A. peut se tromper. Alors on joue pour de vrai, plusieurs fois, et on note ce qui ne va pas. Ces erreurs s\'appellent des bugs.', animation: Animations3D.reflechir, pose: 'erreur', couleur: Couleurs.rouge, icone: Icons.bug_report_rounded),
  PageRenardeau(titre: '5. Corrige et recommence', texte: 'Dis à l\'I.A. ce qu\'il faut changer, une seule chose à la fois. Puis rejoue. C\'est toi, avec l\'adulte, qui décides quand le jeu est réussi.', animation: Animations3D.daccord, pose: 'applaudit', couleur: Couleurs.vert, icone: Icons.build_rounded),
  PageRenardeau(titre: 'À toi de créer !', texte: 'Dans le chapitre « Je crée mon jeu avec l\'I.A. », trois activités t\'apprennent tout ça. Chacune ouvre un de mes nouveaux jeux : les briques, les fruits et les karts !', animation: Animations3D.danse, pose: 'eleve-trophee', couleur: Couleurs.sapin, icone: Icons.star_rounded),
];

/// La règle des cartes, racontée par Renardeau (bouton « Comment on joue ? » de l'album).
const pagesCartes = [
  PageRenardeau(titre: 'Gagne tes cartes', texte: 'Chaque leçon te fait gagner une carte. Avec trois étoiles, elle devient une carte en or ! Collectionne les animaux ou les Végéfruités.', animation: Animations3D.coucou, pose: 'eleve-marche', couleur: Couleurs.orange, icone: Icons.style_rounded),
  PageRenardeau(titre: 'Complète ton équipe', texte: 'Chaque matière est une équipe. Équipe complète, diplôme gagné !', animation: Animations3D.bravo, pose: 'eleve-trophee', couleur: Couleurs.sapin, icone: Icons.groups_rounded),
  PageRenardeau(titre: 'Joue à deux', texte: 'Chacun retourne une carte. Choisis une force : le plus grand nombre gagne les deux cartes. Et tu peux utiliser un pouvoir à chaque manche !', animation: Animations3D.compter, pose: 'tableau', couleur: Couleurs.violet, icone: Icons.bolt_rounded),
  PageRenardeau(titre: 'Pars à la conquête du monde', texte: 'Tes leçons en or ouvrent les pays du monde. Touche un pays, trouve sa capitale, et il est à toi !', animation: Animations3D.danse, pose: 'applaudit', couleur: Couleurs.bleu, icone: Icons.public_rounded),
];

/// Des pages racontées par Renardeau, avec le choix du surnom à la première ouverture.
class Parcours extends StatefulWidget {
  const Parcours({super.key, required this.pages, required this.progres, required this.onFini, this.demanderSurnom = false, this.etiquette = 'Bienvenue'});
  final List<PageRenardeau> pages;
  final Progres progres;
  final VoidCallback onFini;
  final bool demanderSurnom;
  final String etiquette;
  @override
  State<Parcours> createState() => _ParcoursState();
}

class _ParcoursState extends State<Parcours> {
  int i = 0;
  late final champ = TextEditingController(text: widget.progres.surnom);

  /// La dernière étape de la présentation est le choix du surnom.
  int get total => widget.pages.length + (widget.demanderSurnom ? 1 : 0);
  bool get surSurnom => widget.demanderSurnom && i == widget.pages.length;

  static const _surnomTitre = 'Choisis ton surnom';
  static const _surnomTexte = 'Invente un surnom de détective. Pas ton vrai nom : c\'est notre premier secret !';

  @override
  void initState() {
    super.initState();
    _demo();
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
  }

  /// L'école s'anime autour de lui, page après page.
  void _demo() {
    if (widget.pages.any((p) => p.demo != null)) renard.demo(surSurnom ? null : widget.pages[i].demo);
  }

  /// Renardeau en 3D, gardé d'une page à l'autre (il parle pendant la lecture).
  final renard = ControleurRenardeau();

  void _lire() {
    if (!widget.progres.lectureAuto || !mounted) return;
    renard.lire(surSurnom ? _surnomTexte : widget.pages[i].texte);
  }

  void _aller(int page) {
    setState(() => i = page);
    _demo();
    // après la nouvelle image : le geste de la page part d'abord, la parole suit
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
  }

  /// Le doigt glisse vers la gauche : page suivante ; vers la droite : page d'avant. Le surnom se valide au bouton.
  void _glisser(DragEndDetails d) {
    final v = d.primaryVelocity ?? 0;
    if (v < -150 && i < total - 1) _aller(i + 1);
    if (v > 150 && i > 0) _aller(i - 1);
  }

  Future<void> _suivant() async {
    if (i < total - 1) return _aller(i + 1);
    await Voix.instance.arreter();
    if (widget.demanderSurnom) await widget.progres.changerSurnom(champ.text);
    widget.onFini();
  }

  @override
  void dispose() {
    champ.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = surSurnom ? null : widget.pages[i];
    final couleur = p?.couleur ?? Couleurs.orange;
    final texte = p?.texte ?? _surnomTexte;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      body: GestureDetector(
        behavior: HitTestBehavior.translucent,
        onHorizontalDragEnd: _glisser,
        child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 16),
          child: Colonne(largeur: 720, child: Column(children: [
            Row(children: [
              Expanded(
                child: Row(children: [
                  for (var k = 0; k < total; k++)
                    Expanded(
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 300),
                        curve: Curves.easeOutBack,
                        height: k == i ? 12 : 8,
                        margin: const EdgeInsets.symmetric(horizontal: 3),
                        decoration: BoxDecoration(color: k <= i ? couleur : Colors.black12, borderRadius: BorderRadius.circular(8)),
                      ),
                    ),
                ]),
              ),
              TextButton(
                key: const Key('passer'),
                onPressed: () async {
                  await Voix.instance.arreter();
                  widget.onFini();
                },
                child: const Text('Passer', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
              ),
            ]),
            // Renardeau en grand : une seule scène 3D pour toutes les pages, l'animation change en fondu
            Expanded(
              child: SizedBox.expand( // toute la largeur pour la scène
              child: Stack(alignment: Alignment.center, children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 400),
                  width: 260,
                  height: 260,
                  decoration: BoxDecoration(color: couleur.withValues(alpha: .16), shape: BoxShape.circle),
                ),
                Positioned.fill(
                  child: LayoutBuilder(
                    builder: (context, c) => Renardeau3D(controleur: renard, animation: p?.animation ?? Animations3D.saute, pose2d: p?.pose ?? 'cartable', hauteur: c.maxHeight),
                  ),
                ),
                // la première page montre le geste pour avancer
                if (i == 0 && p?.demo != null) const Positioned(right: -10, bottom: -10, child: Entree(ordre: 40, child: MainQuiMontre(Geste.glisserCote))),
                if (p?.icone != null)
                  Positioned(
                    right: 6,
                    top: 10,
                    child: Entree(
                      key: ValueKey('icone-$i'),
                      ordre: 4,
                      echelle: 0,
                      child: Flotte(
                        amplitude: 5,
                        child: Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(color: couleur, shape: BoxShape.circle, boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 4))]),
                          child: Icon(p!.icone, color: Colors.white, size: 44),
                        ),
                      ),
                    ),
                  ),
              ]),
              ),
            ),
            // le texte, réduit en sous-titre lisible (avec son haut-parleur)
            KeyedSubtree(
              key: ValueKey(i),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                const SizedBox(height: 8),
                Entree(
                  ordre: 1,
                  child: Text(p?.titre ?? _surnomTitre, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium!.copyWith(color: couleur, fontSize: 26)),
                ),
                const SizedBox(height: 8),
                Entree(ordre: 2, child: SousTitre(texte, couleur: couleur)),
                if (surSurnom) ...[
                  const SizedBox(height: 12),
                  Entree(
                    ordre: 3,
                    child: TextField(
                      key: const Key('surnom'),
                      controller: champ,
                      maxLength: 16,
                      textAlign: TextAlign.center,
                      textCapitalization: TextCapitalization.words,
                      style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26),
                      decoration: InputDecoration(
                        hintText: 'Super Lapin',
                        filled: true,
                        fillColor: Colors.white,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(22), borderSide: const BorderSide(color: Couleurs.orange, width: 3)),
                        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(22), borderSide: const BorderSide(color: Couleurs.orange, width: 3)),
                      ),
                    ),
                  ),
                ],
              ]),
            ),
            const SizedBox(height: 14),
            Row(children: [
              if (i > 0) ...[
                IconButton.filled(
                  key: const Key('page-avant'),
                  tooltip: 'Page d\'avant',
                  onPressed: () => _aller(i - 1),
                  style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: couleur, fixedSize: const Size.square(62), side: BorderSide(color: couleur, width: 3)),
                  icon: const Icon(Icons.arrow_back_rounded, size: 32),
                ),
                const SizedBox(width: 12),
              ],
              Expanded(
              child: GrosBouton(
                key: const Key('suivant'),
                texte: i < total - 1 ? 'Suivant' : "C'est parti !",
                icone: i < total - 1 ? Icons.arrow_forward_rounded : Icons.rocket_launch_rounded,
                couleur: couleur,
                onTap: _suivant,
              ),
              ),
            ]),
          ])),
        ),
      ),
      ),
    );
  }
}
