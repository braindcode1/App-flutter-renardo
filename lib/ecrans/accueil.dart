import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/matieres.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/revisions.dart';
import '../jeux/catalogue.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import 'activite.dart';
import 'aventure.dart';
import 'album.dart';
import 'cantine.dart';
import 'enfants.dart';
import 'histoires.dart';
import 'jeux.dart';
import 'livre.dart';
import 'presentation.dart';
import 'quiz.dart';
import 'personnages.dart';
import 'parcours_jour.dart';
import 'recre.dart';

/// L'accueil : Renardeau au centre, entouré des matières, présente tous les cours et tous les jeux.
/// Ce que Renardeau dit sur l'accueil (enregistré : ni surnom, ni nombre qui change).
const phraseAccueil = "Bonjour ! Bienvenue à l'école de Riko. Touche une matière autour de moi, ou appuie sur le gros bouton orange pour jouer.";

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
        final suivante = contenu.parcours.firstWhere((a) => progres.etoiles(a.num) == 0, orElse: () => contenu.parcours.last);
        final chap = contenu.chapitre(suivante.chap);
        final couleur = couleurHex(chap.couleur);
        final bonjour = progres.surnom.isEmpty ? 'Bonjour\u00a0!' : 'Bonjour ${progres.surnom}\u00a0!';
        final presentes = matieres.where((m) => m.activites(contenu).isNotEmpty).toList();
        void jouer() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: suivante)));
        void matiere(Matiere m) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranMatiere(contenu: contenu, progres: progres, matiere: m)));
        final aRevoir = progres.questionsDuJour(contenu);
        void reviser() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranQuiz.revision(revisions: aRevoir.take(Revisions.parSeance).toList(), progres: progres)));
        void album() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAlbum(contenu: contenu, progres: progres)));
        void presenter() => Navigator.of(context).push(PageRouteBuilder<void>(
              transitionDuration: const Duration(milliseconds: 450),
              pageBuilder: (_, _, _) => EcranPresentation(contenu: contenu, progres: progres, versJeux: () => allerA(2)),
              transitionsBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: ScaleTransition(scale: Tween(begin: .96, end: 1.0).animate(CurvedAnimation(parent: a, curve: Curves.easeOutCubic)), child: child)),
            ));
        void ouvrirJeu(Jeu j) => progres.ouvert(j, contenu)
            ? unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: contenu, progres: progres, versActivites: () => allerA(1)))
            : allerA(2);
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
          children: [
            BoutonParcoursJour(contenu: contenu, progres: progres, allerA: allerA),
            const SizedBox(height: 14),
            BoutonAventure(progres: progres, onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAventure(contenu: contenu, progres: progres, allerA: allerA)))),
            const SizedBox(height: 14),
            BoutonHistoires(onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranHistoires(contenu: contenu, progres: progres, allerA: allerA)))),
            const SizedBox(height: 14),
            // ——— Renardeau au centre de sa forêt, les matières autour de lui ———
            Entree(
              child: Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(30),
                  gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF3E9A72), Couleurs.sapin]),
                ),
                padding: const EdgeInsets.fromLTRB(12, 14, 12, 16),
                child: Column(children: [
                  Row(children: [
                    if (progres.profils.length > 1)
                      Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: Semantics(
                          button: true,
                          label: 'Changer d\'enfant',
                          child: GestureDetector(key: const Key('changer-enfant'), onTap: () => changerEnfant(context, progres), child: Portrait(progres.profil, taille: 54)),
                        ),
                      )
                    else
                      const SizedBox(width: 4),
                    Expanded(child: Text(bonjour, style: t.headlineMedium!.copyWith(color: Colors.white, fontSize: 30))),
                    BoutonEcouter(phraseAccueil, key: const Key('ecouter-accueil'), couleur: Couleurs.orange),
                  ]),
                  const SizedBox(height: 6),
                  _Ronde(
                    key: const Key('matieres-autour'),
                    matieres: presentes,
                    onTap: matiere,
                    parole: _BulleParole(contenu: contenu, matieres: presentes),
                    riko: (hauteur) => Semantics(
                      button: true,
                      label: 'Riko te présente l\'appli',
                      child: GestureDetector(
                        key: const Key('renardeau-centre'),
                        onTap: presenter,
                        child: Renardeau3D(animation: Animations3D.coucou, pose2d: 'eleve-marche', hauteur: hauteur),
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  BoutonPersonnage(key: const Key('choisir-perso'), progres: progres),
                  const SizedBox(height: 10),
                  _BoutonPresentation(onTap: presenter),
                  const SizedBox(height: 12),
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
              child: GrosBouton(key: const Key('jouer'), texte: 'Jouer !', sousTexte: 'Leçon ${suivante.num} · ${suivante.titre}', icone: Icons.play_circle_fill_rounded, hauteur: 92, couleur: Couleurs.orange, onTap: jouer),
            ),
            const SizedBox(height: 6),
            Entree(ordre: 3, child: Center(child: Pastille('${chap.titre} · ${suivante.duree} · avec un adulte', couleur: couleur))),
            if (aRevoir.isNotEmpty) ...[
              const SizedBox(height: 14),
              Entree(ordre: 4, child: _CarteRevisions(nombre: aRevoir.length.clamp(1, Revisions.parSeance), onTap: reviser)),
            ],
            const SizedBox(height: 14),
            Entree(ordre: 4, child: _CarteAlbum(album: Album(contenu, progres), onTap: album)),
            const SizedBox(height: 14),
            Entree(ordre: 4, child: CarteCantine(progres: progres, onLecon: (context, n) => EcranActivite.numero(context, contenu, progres, n))),
            const SizedBox(height: 12),
            Entree(ordre: 4, child: CarteRecre(progres: progres)),
            const SizedBox(height: 12),
            Entree(ordre: 4, child: CarteRecre(progres: progres, avatar: true)),
            const SizedBox(height: 18),

            // ——— Tous les cours ———
            Entree(ordre: 4, child: _Titre(texte: 'Mes cours', detail: '${contenu.activites.length} leçons', action: 'Tout voir', onTap: () => allerA(1))),
            const SizedBox(height: 8),
            LayoutBuilder(builder: (context, c) {
              final colonnes = c.maxWidth > 640 ? 3 : 2;
              final largeur = (c.maxWidth - 12 * (colonnes - 1)) / colonnes;
              return Wrap(spacing: 12, runSpacing: 12, children: [
                for (final (i, m) in presentes.indexed)
                  SizedBox(width: largeur, child: Entree(ordre: 5 + i, child: _CarteMatiere(matiere: m, contenu: contenu, progres: progres, onTap: () => matiere(m)))),
              ]);
            }),
            const SizedBox(height: 20),

            // ——— Tous les jeux ———
            Entree(ordre: 12, child: _Titre(texte: 'Mes jeux 3D', detail: '${jeux.where((j) => progres.ouvert(j, contenu)).length} / ${jeux.length} ouverts', action: 'Salle de jeux', onTap: () => allerA(2))),
            const SizedBox(height: 8),
            SizedBox(
              height: 150,
              child: ListView.separated(
                key: const Key('jeux-accueil'),
                scrollDirection: Axis.horizontal,
                itemCount: jeux.length,
                separatorBuilder: (_, _) => const SizedBox(width: 10),
                itemBuilder: (context, i) => _CarteJeu(jeu: jeux[i], ouvert: progres.ouvert(jeux[i], contenu), onTap: () => ouvrirJeu(jeux[i])),
              ),
            ),
            const SizedBox(height: 20),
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

/// L'album : le score total, et les dernières cartes en éventail.
class _CarteAlbum extends StatelessWidget {
  const _CarteAlbum({required this.album, required this.onTap});
  final Album album;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Carte(
        key: const Key('album'),
        couleur: Couleurs.papier,
        bord: Couleurs.or,
        padding: const EdgeInsets.fromLTRB(12, 10, 10, 10),
        onTap: onTap,
        child: Row(children: [
          SizedBox(
            width: 92,
            height: 84,
            child: Stack(alignment: Alignment.center, children: [
              for (final (i, g) in album.gagnees.take(3).toList().indexed) Transform.translate(offset: Offset((i - 1) * 17, (i - 1).abs() * 3), child: Transform.rotate(angle: (i - 1) * .22, child: SizedBox(width: 52, child: RectoCarte(g.$1, g.$2)))),
              if (album.gagnees.isEmpty) const SizedBox(width: 56, child: VersoCarte()),
            ]),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Mes cartes et diplômes', style: Theme.of(context).textTheme.titleLarge),
              Text('${album.gagnees.length} / ${album.possibles} cartes · ${album.score} points', style: const TextStyle(fontWeight: FontWeight.w700)),
            ]),
          ),
          const Icon(Icons.chevron_right_rounded, color: Couleurs.orange, size: 34),
        ]),
      );
}

/// Les questions ratées à revoir aujourd'hui. Absente s'il n'y en a pas.
class _CarteRevisions extends StatelessWidget {
  const _CarteRevisions({required this.nombre, required this.onTap});
  final int nombre;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Carte(
        key: const Key('revisions'),
        couleur: const Color(0xFFECE4FC),
        bord: Couleurs.violet,
        padding: const EdgeInsets.fromLTRB(12, 10, 10, 10),
        onTap: onTap,
        child: Row(children: [
          const Renardeau('reflechit', hauteur: 76),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Les révisions de Riko', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Couleurs.violet)),
              Text(nombre == 1 ? '1 question à revoir' : '$nombre questions à revoir', style: const TextStyle(fontWeight: FontWeight.w700)),
            ]),
          ),
          const Icon(Icons.play_circle_fill_rounded, color: Couleurs.violet, size: 44),
        ]),
      );
}

/// Toutes les matières en cadre autour de Riko : une rangée en haut, une en bas, le reste sur les côtés. Riko parle au milieu.
class _Ronde extends StatelessWidget {
  const _Ronde({super.key, required this.matieres, required this.onTap, required this.parole, required this.riko});
  final List<Matiere> matieres;
  final ValueChanged<Matiere> onTap;
  final Widget parole;
  final Widget Function(double hauteur) riko;

  static const hauteurParole = 112.0;

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final large = c.maxWidth >= 520;
        final largeur = c.maxWidth.clamp(0.0, 1100.0);
        final colonnes = c.maxWidth >= 900 ? 9 : large ? 7 : 5;
        final cote = largeur / colonnes; // la place d'une bulle
        final rond = large ? 58.0 : 44.0;
        final rang = large ? 88.0 : 62.0;
        final n = matieres.length;
        // peu de matières : seulement les deux côtés
        final haut = n > 12 ? colonnes : 0;
        final lignes = ((n - 2 * haut) / 2).ceil().clamp(1, 99);
        Widget bulle(int i) => SizedBox(width: cote, height: rang, child: i < n ? _BulleMatiere(matiere: matieres[i], ordre: i, rond: rond, onTap: () => onTap(matieres[i])) : null);
        Widget rangee(int de) => Row(mainAxisSize: MainAxisSize.min, children: [for (var i = de; i < de + colonnes; i++) bulle(i)]);
        Widget colonne(int de, int a, double h) => SizedBox(height: h, child: Column(mainAxisAlignment: MainAxisAlignment.spaceAround, children: [for (var i = de; i < a; i++) bulle(i)]));
        final milieu = (rang * lignes).clamp(hauteurParole + 200, double.infinity);
        final droite = haut + lignes, bas = (haut + 2 * lignes).clamp(0, n);
        return Center(
          child: SizedBox(
            width: largeur,
            child: Column(children: [
              if (haut > 0) KeyedSubtree(key: const Key('matieres-haut'), child: rangee(0)),
              Row(children: [
                colonne(haut, droite, milieu),
                Expanded(
                  child: SizedBox(
                    height: milieu,
                    child: Column(children: [
                      SizedBox(height: hauteurParole, child: Center(child: parole)),
                      Expanded(child: riko(milieu - hauteurParole)),
                    ]),
                  ),
                ),
                colonne(droite, bas, milieu),
              ]),
              if (haut > 0) rangee(bas),
            ]),
          ),
        );
      });
}

/// Une matière en petite bulle flottante, autour de Renardeau.
class _BulleMatiere extends StatelessWidget {
  const _BulleMatiere({required this.matiere, required this.ordre, required this.rond, required this.onTap});
  final Matiere matiere;
  final int ordre;
  final double rond;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Entree(
        ordre: 2 + ordre ~/ 3,
        echelle: .4,
        child: Flotte(
          amplitude: 2 + (ordre % 3).toDouble(),
          duree: Duration(milliseconds: 2200 + 300 * (ordre % 8)),
          child: Semantics(
            button: true,
            label: matiere.titre,
            child: GestureDetector(
              key: Key('bulle-${matiere.id}'),
              behavior: HitTestBehavior.opaque,
              onTap: onTap,
              child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                Container(
                  width: rond,
                  height: rond,
                  decoration: BoxDecoration(
                    color: matiere.couleur,
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.white, width: 3),
                    boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))],
                  ),
                  child: Icon(matiere.icone, color: Colors.white, size: rond * .52),
                ),
                const SizedBox(height: 2),
                Flexible(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 2),
                    child: FittedBox(fit: BoxFit.scaleDown, child: Text(matiere.court, maxLines: 1, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: rond * .29, height: 1.1, color: Colors.white))),
                  ),
                ),
              ]),
            ),
          ),
        ),
      );
}

/// La bulle de Renardeau : il présente, à tour de rôle, chaque matière puis les jeux.
class _BulleParole extends StatefulWidget {
  const _BulleParole({required this.contenu, required this.matieres});
  final Contenu contenu;
  final List<Matiere> matieres;
  @override
  State<_BulleParole> createState() => _BulleParoleState();
}

class _BulleParoleState extends State<_BulleParole> {
  int i = 0;
  Timer? _tic;

  List<String> get _phrases => [
        'Coucou ! Ici, ${widget.contenu.activites.length} leçons et ${jeux.length} jeux t\'attendent.',
        for (final m in widget.matieres) '${m.titre} : ${m.accroche.toLowerCase()} (${m.activites(widget.contenu).length} leçons).',
        'Et ${jeux.length} jeux en 3D pour jouer après les leçons !',
        'Touche-moi : je te fais la visite !',
      ];

  @override
  void initState() {
    super.initState();
    if (Anim.actives) _tic = Timer.periodic(const Duration(seconds: 4), (_) => setState(() => i = (i + 1) % _phrases.length));
  }

  @override
  void dispose() {
    _tic?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = _phrases[i % _phrases.length];
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 4),
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
      child: AnimatedSwitcher(
        duration: Anim.permises(context) ? const Duration(milliseconds: 300) : Duration.zero,
        child: Text(p, key: ValueKey(p), textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.15, color: Couleurs.encre)),
      ),
    );
  }
}

class _BoutonPresentation extends StatelessWidget {
  const _BoutonPresentation({required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: Couleurs.or,
        borderRadius: BorderRadius.circular(22),
        elevation: 4,
        child: InkWell(
          key: const Key('presentation'),
          borderRadius: BorderRadius.circular(22),
          onTap: onTap,
          child: const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              Icon(Icons.view_in_ar_rounded, color: Couleurs.encre, size: 28),
              SizedBox(width: 8),
              Flexible(child: Text('Riko te fait la visite en 3D', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.encre))),
            ]),
          ),
        ),
      );
}

class _Titre extends StatelessWidget {
  const _Titre({required this.texte, required this.detail, required this.action, required this.onTap});
  final String texte, detail, action;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(texte, style: Theme.of(context).textTheme.headlineSmall),
            Text(detail, style: const TextStyle(fontWeight: FontWeight.w700, color: Couleurs.orange)),
          ]),
        ),
        TextButton(onPressed: onTap, child: Text(action, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16))),
      ]);
}

/// Une matière : son illustration, son nom, et où on en est.
class _CarteMatiere extends StatelessWidget {
  const _CarteMatiere({required this.matiere, required this.contenu, required this.progres, required this.onTap});
  final Matiere matiere;
  final Contenu contenu;
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final activites = matiere.activites(contenu);
    final faites = activites.where((a) => progres.etoiles(a.num) > 0).length;
    final image = matiere.vitrine(contenu);
    return Semantics(
      button: true,
      label: matiere.titre,
      child: Material(
        color: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: matiere.couleur, width: 2.5)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: Key('matiere-${matiere.id}'),
          onTap: onTap,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            AspectRatio(
              aspectRatio: 16 / 10,
              child: Stack(fit: StackFit.expand, children: [
                Container(color: matiere.clair),
                if (image != null) Image.asset(image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox.shrink()),
                if (image == null) Align(alignment: Alignment.bottomRight, child: Renardeau(matiere.pose, hauteur: 90)),
                Positioned(
                  left: 8,
                  top: 8,
                  child: CircleAvatar(radius: 18, backgroundColor: matiere.couleur, child: Icon(matiere.icone, color: Colors.white, size: 20)),
                ),
              ]),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(matiere.titre, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16.5, height: 1.1)),
                const SizedBox(height: 6),
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(value: activites.isEmpty ? 0 : faites / activites.length, minHeight: 9, backgroundColor: matiere.clair, color: matiere.couleur),
                ),
                const SizedBox(height: 4),
                Text('$faites / ${activites.length} leçons', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: matiere.couleur)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Un jeu 3D, dans la rangée de l'accueil (cadenas s'il est encore fermé).
class _CarteJeu extends StatelessWidget {
  const _CarteJeu({required this.jeu, required this.ouvert, required this.onTap});
  final Jeu jeu;
  final bool ouvert;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: ouvert ? jeu.titre : '${jeu.titre}, encore fermé',
        child: SizedBox(
          width: 124,
          child: Material(
            color: ouvert ? jeu.couleur : Colors.grey.shade400,
            borderRadius: BorderRadius.circular(22),
            child: InkWell(
              key: Key('accueil-jeu-${jeu.id}'),
              borderRadius: BorderRadius.circular(22),
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(children: [
                  Stack(clipBehavior: Clip.none, children: [
                    CircleAvatar(radius: 30, backgroundColor: Colors.white, child: Icon(jeu.icone, size: 34, color: ouvert ? jeu.couleur : Colors.grey)),
                    if (!ouvert) const Positioned(right: -4, bottom: -4, child: CircleAvatar(radius: 13, backgroundColor: Couleurs.encre, child: Icon(Icons.lock_rounded, size: 15, color: Colors.white))),
                  ]),
                  const SizedBox(height: 8),
                  Expanded(
                    child: Text(jeu.titre, textAlign: TextAlign.center, maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 14.5, height: 1.05, color: Colors.white)),
                  ),
                ]),
              ),
            ),
          ),
        ),
      );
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
