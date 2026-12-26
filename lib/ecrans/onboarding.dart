import 'dart:math';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/accessoires.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/profils.dart';
import '../data/anniversaire.dart';
import '../data/fetes.dart';
import '../data/progres.dart';
import 'anniversaire.dart';
import '../data/scolarite.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/geste.dart';
import '../widgets/podium.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_renardeau.dart';
import '../widgets/voix.dart';
import 'scolarite.dart';
import 'recre.dart';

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
  pageBibliotheque,
  pageCantine,
  pageCarnets,
  pageMontee,
  pageFetes,
  PageRenardeau(titre: 'Et pour les parents', texte: 'Et pour vous, les parents : pas de publicité, pas d\'abonnement, pas de compte. Et c\'est vous qui choisissez le temps d\'écran.', animation: Animations3D.daccord, pose: 'famille', couleur: Couleurs.vert, demo: 'parents'),
];

/// La bibliothèque : lire tout seul, ou écouter.
const pageBibliotheque = PageRenardeau(titre: 'Ma bibliothèque', texte: 'Et voici ma bibliothèque ! Des héros, des mangas, des fables et des chansons. Tu lis tout seul, ou tu écoutes.', animation: Animations3D.presenterADroite, pose: 'lecture', couleur: Couleurs.sapin, demo: 'livres');

/// La cantine : cuisiner ensemble, avec le menu, les recettes et la liste de courses.
const pageCantine = PageRenardeau(titre: 'À table !', texte: 'À la cantine, découvre les aliments, et cuisine avec tes parents. Il y a mille cinq cents recettes !', animation: Animations3D.presenterADroite, pose: 'famille', couleur: Couleurs.orange, demo: 'cantine');

/// La grande fête de fin d'année, et le passage de classe.
const pageMontee = PageRenardeau(titre: 'Monte de classe !', texte: 'À la fin de l\'année, on fait une grande fête ! Tu gagnes un superkart, et tu montes de classe.', animation: Animations3D.hourra, pose: 'eleve-trophee', couleur: Couleurs.bleu, demo: 'montee');

/// Les jours de fête : Noël, Pâques, la rentrée…
const pageFetes = PageRenardeau(titre: 'Les jours de fête', texte: 'Et les jours de fête, toute l\'école se déguise ! Noël, Pâques, la rentrée… Il y a toujours une surprise.', animation: Animations3D.danse, pose: 'applaudit', couleur: Couleurs.noel, demo: 'fetes');

/// Les deux carnets en papier, pour travailler sans écran.
const pageCarnets = PageRenardeau(titre: 'Et sans écran ?', texte: 'Imprime ton carnet avec un adulte : un carnet pour toi, et un pour tes parents !', animation: Animations3D.montrerEnHaut, pose: 'eleve-livre', couleur: Couleurs.sapin, demo: 'carnets');

/// L'enfant construit son avatar : il choisit un élève, puis l'habille avec ce qui est offert au départ. Il le garde comme guide.
const pagesAvatar = [
  PageRenardeau(titre: 'Crée ton avatar', texte: 'Maintenant, crée ton avatar ! Touche un visage, et regarde-le arriver.', animation: Animations3D.coucou, pose: 'eleve-marche', couleur: Couleurs.violet),
  PageRenardeau(titre: 'Habille ton avatar', texte: 'Habille-le comme tu veux ! Choisis sa couleur et ses accessoires. Avec tes leçons, tu vas en gagner d\'autres.', animation: Animations3D.saute, pose: 'applaudit', couleur: Couleurs.violet),
];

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
  const Parcours({super.key, required this.pages, required this.progres, required this.onFini, this.demanderSurnom = false, this.demanderClasse = false, this.creerAvatar = false, this.etiquette = 'Bienvenue'});
  final List<PageRenardeau> pages;
  final Progres progres;
  final VoidCallback onFini;
  final bool demanderSurnom;

  /// Après le surnom, un adulte donne la classe de l'enfant (il peut aussi la choisir plus tard).
  final bool demanderClasse;

  /// Après les pages, l'enfant construit son avatar ([pagesAvatar]).
  final bool creerAvatar;
  final String etiquette;
  @override
  State<Parcours> createState() => _ParcoursState();
}

class _ParcoursState extends State<Parcours> {
  int i = 0;
  late final champ = TextEditingController(text: widget.progres.surnom);

  /// La dernière étape de la présentation est le choix du surnom.
  late final pages = [...widget.pages, if (widget.creerAvatar) ...pagesAvatar];
  int get total => pages.length + (widget.demanderSurnom ? 1 : 0) + (widget.demanderClasse ? 1 : 0);
  bool get surSurnom => widget.demanderSurnom && i == pages.length;
  bool get surClasse => widget.demanderClasse && i == total - 1;
  late NiveauScolaire? classe = widget.progres.niveauScolaire;

  /// 0 : choisir l'élève ; 1 : l'habiller ; -1 : une autre page.
  int get etapeAvatar => widget.creerAvatar && !surSurnom && !surClasse && i >= widget.pages.length ? i - widget.pages.length : -1;

  /// L'élève choisi ; null tant que l'enfant n'en a touché aucun (Riko reste alors le guide).
  Eleve? avatar = Equipe.de(Equipe.guide.value) is Eleve ? Equipe.de(Equipe.guide.value) as Eleve : null;

  Future<void> _choisirAvatar(Eleve e) async {
    setState(() => avatar = e);
    await Equipe.choisir(widget.progres, e.id);
  }

  Future<void> _porter(Tenue t) async {
    await Equipe.porter(widget.progres, avatar!, t);
    if (mounted) setState(() {});
  }

  static const _surnomTitre = 'Choisis ton surnom';
  static const _surnomTexte = 'Invente un surnom de détective. Pas ton vrai nom : c\'est notre premier secret !';

  static const _classeTitre = 'Quelle est ta classe ?';
  static const _classeTexte = 'Avec un adulte, touche ta classe. Je te prépare tes leçons et tes jeux !';

  @override
  void initState() {
    super.initState();
    _demo();
    WidgetsBinding.instance.addPostFrameCallback((_) => _lire());
  }

  /// L'école s'anime autour de lui, page après page.
  void _demo() {
    if (pages.any((p) => p.demo != null) && etapeAvatar < 0) renard.demo(surSurnom || surClasse ? null : pages[i].demo);
  }

  /// Renardeau en 3D, gardé d'une page à l'autre (il parle pendant la lecture).
  final renard = ControleurRenardeau();

  void _lire() {
    if (!widget.progres.lectureAuto || !mounted) return;
    renard.lire(surClasse ? _classeTexte : surSurnom ? _surnomTexte : pages[i].texte);
  }

  void _aller(int page) {
    // sans élève choisi, la page des vêtements habille la première de la classe
    setState(() => i = page);
    if (etapeAvatar == 1 && avatar == null) _choisirAvatar(eleves.first);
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
    if (classe case final n? when widget.demanderClasse) await widget.progres.changerNiveauScolaire(widget.progres.profilActif, n);
    widget.onFini();
  }

  @override
  void dispose() {
    champ.dispose();
    super.dispose();
  }

  /// L'avatar en 3D ; avant le premier choix, la main montre qu'il faut toucher un visage.
  Widget _podium() {
    final e = avatar;
    if (e != null) {
      final couleur = pulls[Equipe.tenue(e).pull].couleur;
      return AnimatedContainer(
        duration: const Duration(milliseconds: 350),
        margin: const EdgeInsets.only(top: 8),
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(32), gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(couleur, Colors.white, .28)!, Color.lerp(couleur, Colors.white, .66)!])),
        child: Podium(key: const Key('podium-avatar'), perso: e, couleur: couleur, animation: pages[i].animation),
      );
    }
    return Container(
      margin: const EdgeInsets.only(top: 8),
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(32)),
      child: LayoutBuilder(builder: (context, c) {
        // trois élèves sur le podium de l'image, dessinée au bas du cadre
        final h = min(c.maxHeight * .66, c.maxWidth * .95);
        return Stack(alignment: Alignment.bottomCenter, children: [
          const Positioned.fill(child: Image(image: AssetImage('assets/jeux/images/fond-carte.webp'), fit: BoxFit.cover, alignment: Alignment.bottomCenter)),
          Positioned(
            bottom: max(c.maxHeight, c.maxWidth) * .15,
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              for (final x in [eleves[1], eleves[0], eleves[2]]) Image.asset(x.image, height: x == eleves[0] ? h : h * .82, fit: BoxFit.contain, excludeFromSemantics: true),
            ]),
          ),
        ]);
      }),
    );
  }

  Widget _bande(double hauteur, List<Widget> enfants, {Key? cle}) => SizedBox(
        height: hauteur,
        child: ListView.separated(key: cle, scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 4), itemCount: enfants.length, separatorBuilder: (_, _) => const SizedBox(width: 8), itemBuilder: (_, k) => Center(child: enfants[k])),
      );

  Widget _visages() => Padding(
        padding: const EdgeInsets.only(top: 12),
        child: Stack(clipBehavior: Clip.none, children: [
          _bande(82, cle: const Key('visages'), [for (final e in eleves) VisageEleve(key: Key('visage-${e.id}'), e: e, choisi: e.id == avatar?.id, onTap: () => _choisirAvatar(e))]),
          if (avatar == null) Positioned(left: 108 - MainQuiMontre.taille / 2, top: 34 - MainQuiMontre.taille / 2, child: const IgnorePointer(child: MainQuiMontre(Geste.toucher, couleur: Couleurs.violet))),
        ]),
      );

  /// Ce qui est offert au départ : les pulls, puis un accessoire de chaque sorte.
  Widget _placard() {
    final e = avatar ?? eleves.first, t = Equipe.tenue(e);
    Widget rond(String cle, String nom, bool choisi, VoidCallback onTap, Widget enfant, {Color fond = Colors.white}) => Semantics(
          button: true,
          selected: choisi,
          label: nom,
          excludeSemantics: true,
          child: GestureDetector(
            key: Key(cle),
            onTap: onTap,
            child: Container(
              width: 58,
              height: 58,
              padding: const EdgeInsets.all(7),
              decoration: BoxDecoration(color: fond, shape: BoxShape.circle, border: Border.all(color: choisi ? Couleurs.orange : Colors.black12, width: choisi ? 4 : 2)),
              child: enfant,
            ),
          ),
        );
    return Column(mainAxisSize: MainAxisSize.min, children: [
      const SizedBox(height: 10),
      _bande(64, [
        for (final (k, p) in pulls.indexed)
          if (p.cours == 0 || k == e.pull)
            rond('creer-pull-$k', 'Pull ${p.nom}', t.pull == k, () => _porter(Tenue(k, t.cheveux, t.lunettes, t.accessoires)), DecoratedBox(decoration: BoxDecoration(color: p.couleur, shape: BoxShape.circle))),
      ]),
      const SizedBox(height: 6),
      _bande(64, cle: const Key('creer-accessoires'), [
        for (final MapEntry(key: endroit, value: placard) in placards.entries)
          for (final a in placard.choix)
            if (a.cours == 0)
              rond('creer-$endroit-${a.id}', a.nom, t.accessoires[endroit]?.id == a.id, () => _porter(t.avec(endroit, t.accessoires[endroit]?.id == a.id ? null : (id: a.id, encre: _encres[endroit] ?? 0))), Image.asset(vignette(endroit, a.id), fit: BoxFit.contain, cacheWidth: 140)),
      ]),
    ]);
  }

  static const _encres = {'yeux': 8, 'jambes': 8, 'pieds': 5};

  @override
  Widget build(BuildContext context) {
    final p = surSurnom || surClasse ? null : pages[i];
    final couleur = p?.couleur ?? (surClasse && classe != null ? couleurDeClasse(classe!) : Couleurs.orange);
    final texte = p?.texte ?? (surClasse ? _classeTexte : _surnomTexte);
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
                if (etapeAvatar < 0) AnimatedContainer(
                  duration: const Duration(milliseconds: 400),
                  width: 260,
                  height: 260,
                  decoration: BoxDecoration(color: couleur.withValues(alpha: .16), shape: BoxShape.circle),
                ),
                if (etapeAvatar >= 0) Positioned.fill(child: _podium()) else Positioned.fill(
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
                  child: Text(p?.titre ?? (surClasse ? _classeTitre : _surnomTitre), textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium!.copyWith(color: couleur, fontSize: 26)),
                ),
                const SizedBox(height: 8),
                Entree(ordre: 2, child: SousTitre(texte, couleur: couleur)),
                if (etapeAvatar == 0) _visages() else if (etapeAvatar == 1) _placard(),
                if (surClasse) ...[const SizedBox(height: 12), Entree(ordre: 3, child: ChoixClasse(choisie: classe, onChoix: (n) => setState(() => classe = n))), if (classe?.suivant != null) RappelDeJuin(progres: widget.progres, porte: true)],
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
                  Entree(
                    ordre: 4,
                    child: ListenableBuilder(
                      listenable: widget.progres,
                      builder: (context, _) => OutlinedButton.icon(
                        key: const Key('mon-anniversaire'),
                        style: OutlinedButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Fete.anniversaire.couleur, side: BorderSide(color: Fete.anniversaire.couleur, width: 2.5), minimumSize: const Size(0, 54), textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19)),
                        icon: const Icon(Icons.cake_rounded, size: 28),
                        label: Text(switch (widget.progres.naissance) { final n? => 'Mon anniversaire : ${dateAnniversaire(n)}', null => 'Mon anniversaire' }),
                        onPressed: () => demanderAnniversaire(context, widget.progres),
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
