import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';

/// Une page racontée par Renardeau.
class PageRenardeau {
  const PageRenardeau({required this.titre, required this.texte, required this.animation, required this.pose, required this.couleur, this.icone});
  final String titre, texte, animation, pose;
  final Color couleur;
  final IconData? icone;
}

const pagesPresentation = [
  PageRenardeau(titre: 'Coucou, moi c\'est Riko !', texte: 'Je suis très curieux. Avec moi, tu vas découvrir l\'I.A. en t\'amusant.', animation: Animations3D.coucou, pose: 'eleve-marche', couleur: Couleurs.orange),
  PageRenardeau(titre: 'C\'est quoi, une I.A. ?', texte: 'C\'est une machine qui a beaucoup appris. Elle peut répondre, dessiner et inventer des histoires. Mais elle peut aussi se tromper !', animation: Animations3D.parle, pose: 'reflechit', couleur: Couleurs.bleu),
  PageRenardeau(titre: 'Toujours avec un adulte', texte: 'L\'I.A., on l\'utilise à deux. Demande à un adulte de rester à côté de toi pour chaque activité.', animation: Animations3D.daccord, pose: 'famille', couleur: Couleurs.vert),
  PageRenardeau(titre: 'Gagne des étoiles !', texte: 'Plein d\'activités t\'attendent. Tu gagnes des étoiles, tu ouvres mes jeux en 3D, et à la fin tu reçois ton diplôme.', animation: Animations3D.bravo, pose: 'eleve-trophee', couleur: Couleurs.violet),
  PageRenardeau(titre: 'Gagne des cartes !', texte: 'Chaque leçon te fait gagner une carte. Avec trois étoiles, elle devient une carte en or ! Collectionne les animaux ou les Végéfruités.', animation: Animations3D.saute, pose: 'eleve-marche', couleur: Couleurs.rouge, icone: Icons.style_rounded),
];

/// Les deux carnets en papier, pour travailler sans écran.
const pageCarnets = PageRenardeau(titre: 'Et sans écran ?', texte: 'Imprime ton carnet avec un adulte : un carnet pour toi, et un pour tes parents !', animation: Animations3D.presenterEcran, pose: 'eleve-livre', couleur: Couleurs.sapin, icone: Icons.menu_book_rounded);

/// Tout ce que Riko raconte à la première ouverture.
const pagesAccueil = [...pagesPresentation, pageCarnets];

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
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
  }

  /// Renardeau en 3D, gardé d'une page à l'autre (il parle pendant la lecture).
  final renard = ControleurRenardeau();

  void _lire() {
    if (!widget.progres.lectureAuto || !mounted) return;
    renard.lire(surSurnom ? _surnomTexte : widget.pages[i].texte);
  }

  Future<void> _suivant() async {
    if (i < total - 1) {
      setState(() => i++);
      // après la nouvelle image : le geste de la page part d'abord, la parole suit
      WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
      return;
    }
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
      body: SafeArea(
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
            SizedBox(
              width: double.infinity,
              child: GrosBouton(
                key: const Key('suivant'),
                texte: i < total - 1 ? 'Suivant' : "C'est parti !",
                icone: i < total - 1 ? Icons.arrow_forward_rounded : Icons.rocket_launch_rounded,
                couleur: couleur,
                onTap: _suivant,
              ),
            ),
          ])),
        ),
      ),
    );
  }
}
