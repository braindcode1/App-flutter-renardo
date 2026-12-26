import 'dart:async';
import 'dart:math';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/carnets_pdf.dart';
import '../app/impression.dart';
import '../app/livre_recettes_pdf.dart';
import '../app/theme.dart';
import '../data/cahiers.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/livre_cartes.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/carte_collection.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/pages_livre.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/saisie_code.dart';
import 'album.dart' show Sorties;
import 'cahier.dart';
import 'cantine.dart';
import 'fabrication.dart';
import 'kits.dart';
import 'livre_cartes.dart';
import 'livre_code.dart';
import 'livre_recettes.dart';
import 'onboarding.dart';

/// Le tutoriel des carnets, en quatre étapes, raconté par Riko.
const pagesCarnets = [
  PageRenardeau(titre: '1. Imprime', texte: 'Avec un adulte, choisis ta classe et imprime ton carnet.', animation: Animations3D.coucou, pose: 'eleve-livre', couleur: Couleurs.orange, icone: Icons.print_rounded),
  PageRenardeau(titre: '2. Découpe', texte: 'Imprime tes cartes en recto verso, puis découpe-les en suivant les pointillés.', animation: Animations3D.compter, pose: 'tableau', couleur: Couleurs.bleu, icone: Icons.content_cut_rounded),
  PageRenardeau(titre: '3. Colle', texte: 'Ta leçon est réussie ? Colle ta carte à sa place dans ton carnet !', animation: Animations3D.bravo, pose: 'applaudit', couleur: Couleurs.vert, icone: Icons.style_rounded),
  PageRenardeau(titre: '4. Compare', texte: 'Ton parent regarde les réponses dans son carnet, et il te met une note.', animation: Animations3D.daccord, pose: 'famille', couleur: Couleurs.violet, icone: Icons.grading_rounded),
];

/// Les livres de la bibliothèque, pour la classe choisie.
enum Livre {
  eleve('Carnet de l\'élève', 'Deux pages par leçon, en grandes lettres : la leçon, le quiz, le devoir, et des cases pour coller les cartes.', Couleurs.orange),
  parent('Carnet du parent', 'Les mêmes pages, avec les réponses, un conseil, la note et la date. Les vrais diplômes sont à la fin.', Color(0xFF2864B7)),
  cartes('Cartes à découper', 'Neuf cartes par feuille, de 63 × 88 mm, à découper en suivant les pointillés. Imprimez en recto verso, « retournement sur les bords longs », à 100 %, sans « ajuster à la page ».', Couleurs.violet),
  diplomes('Les diplômes à imprimer', 'Un diplôme par matière, et le grand diplôme de la classe en or, en argent et en bronze. La note et la date se remplissent au stylo.', Color(0xFFB97A00)),
  jeux('Les jeux à fabriquer', 'Les jeux gagnés dans l\'application, en papier : les patrons, les règles et les tutoriels.', Couleurs.sapin);

  const Livre(this.nom, this.texte, this.couleur);
  final String nom, texte;
  final Color couleur;

  /// Celui-ci montre les réponses : seulement après l'accord d'un adulte.
  bool get adulte => this == parent;
}

/// Un livre prêt à préparer : ses pages, son poids attendu, et comment le fabriquer.
typedef _Pret = ({int pages, double poids, String fichier, bool couche, Future<Uint8List> Function(BuildContext, void Function(double)) faire});

Widget _couverture(Livre l, Classe c, Progres p, {String? matiere}) => switch (l) {
      Livre.eleve || Livre.parent => CouvertureCarnet(classe: c.court, matiere: matiere, parent: l == Livre.parent, surnom: p.surnom),
      Livre.cartes => Image.asset(ImagesLivre.decouper, fit: BoxFit.cover, excludeFromSemantics: true),
      Livre.diplomes => _VitrineDiplomes(c, p, matiere),
      Livre.jeux => Image.asset(ImagesLivre.couverture('jeux', c.court), fit: BoxFit.cover, excludeFromSemantics: true),
    };

/// Les vrais diplômes de la classe, en or, en argent et en bronze, posés l'un sous l'autre.
class _VitrineDiplomes extends StatelessWidget {
  const _VitrineDiplomes(this.classe, this.progres, this.matiere);
  final Classe classe;
  final Progres progres;
  final String? matiere;
  @override
  Widget build(BuildContext context) => FittedBox(
        fit: BoxFit.cover,
        child: SizedBox(
          width: 1240,
          height: 1754,
          child: Stack(children: [
            const Positioned.fill(child: FondCarnet()),
            for (final (i, m) in const [Metal.bronze, Metal.argent, Metal.or].indexed)
              Positioned(
                left: 70.0 + 45 * (2 - i),
                top: 950.0 - 440 * i,
                width: 1010,
                child: DecoratedBox(
                  decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 30, offset: Offset(0, 14))]),
                  child: FittedBox(
                    child: SizedBox.fromSize(
                      size: tailleDiplome,
                      child: FeuilleDiplome(titre: matiere ?? 'Classe de ${classe.court}', surnom: progres.surnom, texte: matiere == null ? 'a terminé les leçons de son carnet de ${classe.court}.' : 'a terminé ses leçons en classe de ${classe.court}.', metal: m, date: null, mentions: const [('Moyenne', '        / 20')]),
                    ),
                  ),
                ),
              ),
          ]),
        ),
      );
}

_Pret _preparer(Livre l, Album album, Classe c, {Salle? salle, bool avecCartes = true, int paquet = 0}) {
  final suite = salle == null ? '' : '-${Carnet.simple(salle.matiere.titre)}';
  switch (l) {
    case Livre.eleve || Livre.parent:
      final carnet = Carnet(album, c, l == Livre.parent ? VersionCarnet.parent : VersionCarnet.eleve, salle: salle, avecCartes: avecCartes);
      return (pages: carnet.pages.length, poids: carnet.poids, fichier: carnet.nom, couche: false, faire: (context, av) => pdfCarnet(context, album, carnet, avance: av));
    case Livre.cartes:
      final cartes = cartesDuCarnet(album, c, salle: salle), n = min(Planches.parPaquet, cartes.length - paquet * Planches.parPaquet);
      return (
        pages: 2 * Planches.feuilles(cartes.length, paquet),
        poids: n * Planches.poidsCarte,
        fichier: 'Cartes-${c.court}$suite-${paquet + 1}',
        couche: false,
        faire: (context, av) => Planches.pdf(context, cartes, paquet, titre: '${c.court}${salle == null ? '' : ', ${salle.matiere.titre}'}', avance: av),
      );
    case Livre.diplomes:
      final d = diplomesDuCarnet(album, c, salle: salle);
      return (pages: d.length, poids: d.length * Leger.poidsDiplome, fichier: 'Diplomes-${c.court}$suite', couche: true, faire: (context, av) => pdfDiplomes(context, d, echelle: Leger.diplome, qualite: Leger.qualite, avance: av));
    case Livre.jeux:
      return (pages: 0, poids: 0, fichier: '', couche: false, faire: (_, _) async => Uint8List(0));
  }
}

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.12, color: Colors.white);
const _fond = BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF2F4590), nuitLivre]));

Widget _pastille(String cle, String nom, bool choisie, Color couleur, VoidCallback onTap) => ChoiceChip(
      key: Key(cle),
      showCheckmark: false,
      label: Text(nom),
      labelStyle: _titre.copyWith(fontSize: 17, color: choisie ? Colors.white : Couleurs.encre),
      selected: choisie,
      selectedColor: couleur,
      backgroundColor: Colors.white,
      side: BorderSide(color: couleur),
      onSelected: (_) => onTap(),
    );

/// « Mes livres » : la bibliothèque des carnets, des cartes, des diplômes et des jeux, à télécharger ou à imprimer pour
/// travailler sans écran.
class EcranCarnets extends StatefulWidget {
  const EcranCarnets({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static const phrase = 'Imprimez deux carnets : un pour votre enfant, un pour vous avec les réponses.';

  static void tutoriel(BuildContext context, Progres progres) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => Parcours(pages: pagesCarnets, progres: progres, etiquette: 'Les carnets', onFini: () => Navigator.of(context).pop())));

  @override
  State<EcranCarnets> createState() => _EcranCarnetsState();
}

class _EcranCarnetsState extends State<EcranCarnets> {
  static final _classes = [for (final c in classes) if (c.age != null) c];
  Classe classe = _classes.first;
  Progres get p => widget.progres;

  Future<void> _ouvrir(Livre l) async {
    if (l.adulte && !await accordAdulte(context, p, raison: 'Ce carnet montre les réponses : il est pour les parents.')) return;
    if (!mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => l == Livre.jeux ? EcranKits(contenu: widget.contenu, progres: p) : EcranLivre(livre: l, classe: classe, contenu: widget.contenu, progres: p)));
  }

  /// Ce qu'il y a dans un livre, sous sa couverture.
  String _dit(Livre l, Album album, int jeux) {
    if (l == Livre.jeux) return '$jeux jeux à gagner';
    if (l == Livre.cartes) return '${cartesDuCarnet(album, classe).length} cartes';
    final a = _preparer(l, album, classe);
    return '${a.pages} pages · env. ${enMo(a.poids)}';
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: nuitLivre,
        appBar: AppBar(backgroundColor: const Color(0xFF2F4590), foregroundColor: Colors.white, title: Text('Mes livres', style: _titre.copyWith(fontSize: 25))),
        body: DecoratedBox(
          decoration: _fond,
          child: ListenableBuilder(
            listenable: p,
            builder: (context, _) {
              final album = Album(widget.contenu, p), livre = LivreCartes(album), jeux = kits.where((k) => k.age == classe.age).length;
              final (n, t) = livre.total;
              return LayoutBuilder(
                builder: (context, c) {
                  final marge = max(18.0, (c.maxWidth - 900) / 2), colonnes = max(2, ((c.maxWidth - 2 * marge) / 230).floor()), l = (c.maxWidth - 2 * marge - 16 * (colonnes - 1)) / colonnes;
                  Widget livreEnRayon(String cle, Widget couverture, String nom, String sous, VoidCallback onTap, {bool cadenas = false}) => Semantics(
                        button: true,
                        label: '$nom, $sous',
                        child: ExcludeSemantics(
                          child: GestureDetector(
                            key: Key(cle),
                            onTap: onTap,
                            child: SizedBox(
                              width: l,
                              child: Column(children: [
                                AspectRatio(
                                  aspectRatio: 1240 / 1754,
                                  child: Stack(fit: StackFit.expand, children: [
                                    DecoratedBox(
                                      decoration: const BoxDecoration(borderRadius: BorderRadius.horizontal(left: Radius.circular(5), right: Radius.circular(13)), boxShadow: [BoxShadow(color: Colors.black45, blurRadius: 13, offset: Offset(4, 8))]),
                                      child: ClipRRect(borderRadius: const BorderRadius.horizontal(left: Radius.circular(5), right: Radius.circular(13)), child: couverture),
                                    ),
                                  ]),
                                ),
                                const SizedBox(height: 9),
                                Text.rich(TextSpan(children: [if (cadenas) const WidgetSpan(alignment: PlaceholderAlignment.middle, child: Padding(padding: EdgeInsets.only(right: 5), child: Icon(Icons.lock_rounded, color: Couleurs.or, size: 18))), TextSpan(text: nom)]), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 18)),
                                const SizedBox(height: 2),
                                Text(sous, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 14.5, color: Couleurs.or)),
                              ]),
                            ),
                          ),
                        ),
                      );
                  return ListView(padding: EdgeInsets.symmetric(horizontal: marge, vertical: 10), children: [
                    const Bulle(EcranCarnets.phrase, clip: 'carnet-parents', couleur: Couleurs.sapin, taille: 17),
                    const SizedBox(height: 14),
                    Wrap(alignment: WrapAlignment.center, spacing: 8, children: [for (final x in _classes) _pastille('classe-${x.court}', x.court, x == classe, Couleurs.orange, () => setState(() => classe = x))]),
                    const SizedBox(height: 14),
                    Wrap(spacing: 16, runSpacing: 24, children: [
                      if (NiveauScolaire.values.where((n) => n.age == classe.age).firstOrNull case final n?)
                        for (final parents in const [false, true])
                          if (CahierVacances(n, parents: parents) case final c)
                            livreEnRayon(
                              parents ? 'cahier-parents' : 'cahier-vacances',
                              Image.asset(c.couverture, fit: BoxFit.cover, excludeFromSemantics: true),
                              parents ? 'Le cahier des parents' : 'Le cahier de vacances',
                              c.passage.replaceFirst('d', 'D'),
                              () async {
                                if (parents && !await accordAdulte(context, p, raison: 'Ce cahier montre les réponses : il est pour les parents.')) return;
                                if (!context.mounted) return;
                                await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCahier(progres: p, niveau: n, contenu: widget.contenu, parents: parents)));
                              },
                              cadenas: parents,
                            ),
                      for (final parents in const [false, true])
                        if (LivreCode(parents: parents) case final c)
                          livreEnRayon(
                            parents ? 'livre-code-parents' : 'livre-code',
                            Image.asset(c.couverture, fit: BoxFit.cover, excludeFromSemantics: true),
                            parents ? 'Le code de la route des parents' : 'Mon livre du code de la route',
                            parents ? 'Réponses et permis' : 'Du CP à la 6e · ${c.pages} pages',
                            () => EcranLivreCode.ouvrir(context, p, parents: parents),
                            cadenas: parents,
                          ),
                      for (final x in Livre.values)
                        livreEnRayon(
                          'livre-${x.name}',
                          _couverture(x, classe, p),
                          x.nom,
                          _dit(x, album, jeux),
                          () => _ouvrir(x),
                          cadenas: x.adulte,
                        ),
                      livreEnRayon('vers-livre', ColorFiltered(colorFilter: teinte(livre.couleurs), child: Image.asset(ImagesLivre.cartes, fit: BoxFit.cover, excludeFromSemantics: true)), 'Le grand livre des cartes', livre.complet ? 'Complet et offert !' : '$n cartes sur $t', () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranLivreCartes(contenu: widget.contenu, progres: p)))),
                      livreEnRayon(
                        'livre-recettes',
                        const CouvertureRecettes(TomeRecettes('tout', '1 499 recettes', '', [])),
                        'Le livre de recettes',
                        'À cuisiner en famille',
                        () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => PageCantine(page: (c) => EcranLivreRecettes(cantine: c, progres: p)))),
                      ),
                    ]),
                    const SizedBox(height: 24),
                    Carte(
                      padding: EdgeInsets.zero,
                      child: ListTile(
                        key: const Key('tuto-carnets'),
                        leading: const Icon(Icons.play_circle_fill_rounded, color: Couleurs.orange, size: 38),
                        title: Text('Comment ça marche ?', style: _titre.copyWith(fontSize: 18, color: Couleurs.encre)),
                        subtitle: const Text('Imprimer, découper, coller, noter'),
                        trailing: const Icon(Icons.chevron_right_rounded),
                        onTap: () => EcranCarnets.tutoriel(context, p),
                      ),
                    ),
                    const SizedBox(height: 24),
                  ]);
                },
              );
            },
          ),
        ),
      );
}

/// La fiche d'un livre : sa couverture en grand, ses choix, son poids, puis « Imprimer » et « Télécharger ».
class EcranLivre extends StatefulWidget {
  const EcranLivre({super.key, required this.livre, required this.classe, required this.contenu, required this.progres});
  final Livre livre;
  final Classe classe;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranLivre> createState() => _EcranLivreState();
}

class _EcranLivreState extends State<EcranLivre> {
  Salle? salle;
  bool avecCartes = true;
  int paquet = 0;
  late final album = Album(widget.contenu, widget.progres);
  Livre get l => widget.livre;

  void _choisir(Salle? s) => setState(() {
        salle = s;
        paquet = 0;
      });

  @override
  Widget build(BuildContext context) {
    final c = widget.classe, carnet = l == Livre.eleve || l == Livre.parent;
    final salles = [for (final s in widget.contenu.salles) if (s.activites.any((a) => a.ageMin == c.age)) s];
    final paquets = l == Livre.cartes ? Planches.paquets(cartesDuCarnet(album, c, salle: salle).length) : 1;
    final pret = _preparer(l, album, c, salle: salle, avecCartes: avecCartes, paquet: paquet), couverture = _couverture(l, c, widget.progres, matiere: salle?.matiere.titre);
    void faire({bool imprimer = false, bool lire = false}) => unawaited(fabriquerLivre(
          context,
          widget.progres,
          titre: '${l.nom} · ${c.court}${salle == null ? '' : ' · ${salle!.matiere.titre}'}',
          fichier: pret.fichier,
          pages: pret.pages,
          couverture: couverture,
          imprimer: imprimer,
          lire: lire,
          couche: pret.couche,
          accord: l.adulte,
          fabriquer: pret.faire,
        ));
    return Scaffold(
      backgroundColor: nuitLivre,
      appBar: AppBar(backgroundColor: const Color(0xFF2F4590), foregroundColor: Colors.white, title: FittedBox(child: Text('${l.nom} · ${c.court}', style: _titre.copyWith(fontSize: 22)))),
      body: DecoratedBox(
        decoration: _fond,
        child: LayoutBuilder(
          builder: (context, b) => ListView(padding: EdgeInsets.symmetric(horizontal: max(18, (b.maxWidth - 620) / 2), vertical: 12), children: [
            Center(
              child: Container(
                height: (b.maxHeight * .44).clamp(230.0, 460.0),
                decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black54, blurRadius: 22, offset: Offset(0, 10))]),
                child: AspectRatio(aspectRatio: 1240 / 1754, child: ClipRRect(borderRadius: BorderRadius.circular(12), child: couverture)),
              ),
            ),
            const SizedBox(height: 18),
            Text('${pret.pages} pages · environ ${enMo(pret.poids)}', key: const Key('livre-poids'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 20, color: Couleurs.or)),
            const SizedBox(height: 6),
            Text(l.texte, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.35, color: Colors.white)),
            const SizedBox(height: 14),
            Sorties(cle: 'livre-${l.name}', onTap: (i) => faire(imprimer: i), onLire: () => faire(lire: true)),
            const SizedBox(height: 18),
            Carte(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                if (paquets > 1) ...[
                  Text('Le paquet', style: _titre.copyWith(fontSize: 19, color: Couleurs.encre)),
                  Wrap(spacing: 8, children: [for (var i = 0; i < paquets; i++) _pastille('paquet-$i', '${i + 1}', i == paquet, Couleurs.violet, () => setState(() => paquet = i))]),
                  const SizedBox(height: 10),
                ],
                Text('La matière', style: _titre.copyWith(fontSize: 19, color: Couleurs.encre)),
                Wrap(spacing: 8, children: [
                  _pastille('matiere-toutes', 'Toutes', salle == null, Couleurs.sapin, () => _choisir(null)),
                  for (final s in salles) _pastille('matiere-${s.id}', s.matiere.titre, salle?.id == s.id, Couleurs.sapin, () => _choisir(s)),
                ]),
                if (carnet)
                  SwitchListTile(
                    key: const Key('avec-cartes'),
                    contentPadding: EdgeInsets.zero,
                    title: Text('Avec les pages pour coller toutes les cartes', style: _titre.copyWith(fontSize: 16.5, color: Couleurs.encre)),
                    subtitle: const Text('Sinon, une seule carte par leçon : moins de papier.'),
                    value: avecCartes,
                    activeThumbColor: Couleurs.orange,
                    onChanged: (v) => setState(() => avecCartes = v),
                  ),
              ]),
            ),
            const SizedBox(height: 24),
          ]),
        ),
      ),
    );
  }
}
