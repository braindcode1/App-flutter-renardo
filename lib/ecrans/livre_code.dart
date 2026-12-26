import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../app/version.dart';
import '../data/paquets.dart';
import '../data/permis.dart';
import '../data/progres.dart';
import '../widgets/carte_collection.dart' show tailleDiplome;
import '../widgets/feuilleter.dart';
import '../widgets/mini_jeu_attente.dart';
import '../widgets/permis_riko.dart';
import '../widgets/saisie_code.dart';
import 'album.dart' show Sorties;
import 'fabrication.dart';
import 'permis_riko.dart' show titulaireDe;

/// « Mon livre du code de la route », du CP à la 6e, et le livre des parents. Dessinés dans Figma par tool/livre-code/ ; on
/// les ouvre toute l'année. La page 2 des [parents], le permis de l'enfant, est faite par l'application.
class LivreCode {
  const LivreCode({this.parents = false});
  final bool parents;
  int get pages => parents ? 13 : 69;
  String get nom => parents ? 'Code de la route : livre des parents' : 'Mon livre du code de la route';
  String get couverture => 'assets/livres-vacances/code${parents ? '-parents' : ''}-01.webp';
  String get paquet => 'livre-code${parents ? '-parents' : ''}';
  String get fichier => parents ? 'Code-de-la-route-parents' : 'Livre-du-code-de-la-route';

  /// Un mot, et le rang de sa page.
  List<(String, int)> get chapitres => parents
      ? const [('Livre', 0), ('Son permis', 1), ('Conseils', 2), ('Réponses', 7)]
      : const [('Livre', 0), ('CP', 5), ('CE1', 10), ('CE2', 20), ('CM1', 26), ('CM2', 32), ('6e', 40), ('Panneaux', 43), ('Jeux', 56), ('Marques', 65), ('Permis', 67)];
}

class EcranLivreCode extends StatefulWidget {
  const EcranLivreCode({super.key, required this.progres, this.parents = false});
  final Progres progres;
  final bool parents;

  /// Le livre des parents montre les réponses : un adulte donne son accord.
  static Future<void> ouvrir(BuildContext context, Progres p, {bool parents = false}) async {
    if (parents && !await accordAdulte(context, p, raison: 'Ce livre montre les réponses : il est pour les parents.')) return;
    if (!context.mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranLivreCode(progres: p, parents: parents)));
  }

  @override
  State<EcranLivreCode> createState() => _EcranLivreCodeState();
}

class _EcranLivreCodeState extends State<EcranLivreCode> with AttenteJouee {
  late final livre = LivreCode(parents: widget.parents);
  late List<Uint8List> images = Paquets.prets(livre.paquet) ?? const [];
  double recu = 0;
  bool rate = false;

  @override
  void initState() {
    super.initState();
    if (images.isEmpty) unawaited(_chercher());
  }

  /// Les pages arrivent d'Internet la première fois ; ensuite, le livre s'ouvre sans connexion.
  Future<void> _chercher() async {
    setState(() => rate = false);
    if (!Version.horsLigne) commencerAttente();
    try {
      final l = await Paquets.ouvrir(livre.paquet, annule: () => !mounted, avance: (x) => mounted ? setState(() => recu = x) : null);
      await finirAttente();
      if (mounted) setState(() => images = l);
    } on Object {
      await finirAttente(rate: true);
      if (mounted) setState(() => rate = true);
    }
  }

  bool _sonPermis(int n) => widget.parents && n == 1;
  Widget _page(int n) {
    final fond = Image.memory(images[n], fit: BoxFit.fill, gaplessPlayback: true, semanticLabel: 'Page ${n + 1}');
    return _sonPermis(n) ? PageSonPermis(progres: widget.progres, fond: fond) : fond;
  }

  FeuillePermis get _feuille => FeuillePermis(titulaireDe(widget.progres));

  void _sortir({bool imprimer = false}) => unawaited(fabriquerLivre(
        context,
        widget.progres,
        titre: livre.nom,
        fichier: livre.fichier,
        pages: images.length,
        couverture: Image.asset(livre.couverture, fit: BoxFit.cover),
        imprimer: imprimer,
        accord: widget.parents,
        fabriquer: (c, avance) => pdfDePages(c, livre.nom, images.length, (n) => (_page(n), _sonPermis(n) ? _feuille.images : const [], [images[n]]), avance: avance),
      ));

  void _imprimerPermis() => unawaited(fabriquerLivre(context, widget.progres, titre: 'Le permis de Riko', fichier: 'permis-de-riko', pages: 1, couverture: Center(child: _feuille), imprimer: true, couche: true, accord: true, fabriquer: (c, avance) => pdfPermis(c, _feuille, avance: avance)));

  Widget _attente(TextTheme t) => Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Flexible(child: Image.asset(livre.couverture, excludeFromSemantics: true)),
          const SizedBox(height: 14),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 26),
            child: Text(
              Version.horsLigne ? 'Ce livre est dans la version avec Internet.' : (rate ? 'Il faut Internet pour la première ouverture. Ensuite, le livre reste dans le téléphone.' : 'Ton livre arrive…'),
              textAlign: TextAlign.center,
              style: t.titleMedium,
            ),
          ),
          const SizedBox(height: 10),
          if (rate && !Version.horsLigne)
            FilledButton.icon(key: const Key('livre-code-reessayer'), onPressed: _chercher, icon: const Icon(Icons.refresh_rounded), label: const Text('Réessayer'))
          else if (!rate)
            SizedBox(width: 220, child: LinearProgressIndicator(value: recu == 0 ? null : recu, minHeight: 10, borderRadius: BorderRadius.circular(9))),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    final couleur = widget.parents ? const Color(0xFF1F7354) : const Color(0xFFD9600F), t = Theme.of(context).textTheme, pret = images.isNotEmpty;
    return Scaffold(
      backgroundColor: Color.lerp(couleur, Colors.white, .82),
      appBar: AppBar(backgroundColor: couleur, foregroundColor: Colors.white, title: FittedBox(child: Text(livre.nom, style: t.titleLarge!.copyWith(color: Colors.white)))),
      body: jeu
          ? vueDuJeu(recu, nom: 'Ton livre')
          : SafeArea(
              child: Column(children: [
                const SizedBox(height: 6),
                Expanded(child: pret ? ListenableBuilder(listenable: widget.progres, builder: (_, _) => Feuilleter(total: images.length, page: _page, chapitres: livre.chapitres, couleur: couleur)) : _attente(t)),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 14),
                  child: Column(children: [
                    if (widget.parents) ...[
                      SizedBox(
                        width: double.infinity,
                        child: FilledButton.icon(
                          key: const Key('imprimer-son-permis'),
                          style: FilledButton.styleFrom(backgroundColor: couleur, padding: const EdgeInsets.symmetric(vertical: 12)),
                          onPressed: widget.progres.permisObtenu ? _imprimerPermis : null,
                          icon: const Icon(Icons.badge_rounded),
                          label: FittedBox(child: Text(widget.progres.permisObtenu ? 'Imprimer son permis' : 'Son permis : après l\'examen')),
                        ),
                      ),
                      const SizedBox(height: 8),
                    ],
                    Sorties(cle: 'livre-code', onTap: pret ? (i) => _sortir(imprimer: i) : null),
                  ]),
                ),
              ]),
            ),
    );
  }
}

/// La page 2 du livre des parents : la feuille du permis, en couleur quand l'enfant l'a gagné, grisée en attendant.
class PageSonPermis extends StatelessWidget {
  const PageSonPermis({super.key, required this.progres, required this.fond});
  final Progres progres;
  final Widget fond;
  static const _gris = ColorFilter.matrix([.2126, .7152, .0722, 0, 0, .2126, .7152, .0722, 0, 0, .2126, .7152, .0722, 0, 0, 0, 0, 0, .45, 0]);

  @override
  Widget build(BuildContext context) {
    final gagne = progres.permisObtenu, feuille = FittedBox(child: SizedBox.fromSize(size: tailleDiplome, child: FeuillePermis(titulaireDe(progres))));
    const texte = TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 15.5, height: 1.35, color: Couleurs.encre), titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 25, height: 1.15, color: Color(0xFF1F7354));
    return MediaQuery(
      data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
      child: Stack(fit: StackFit.expand, children: [
        fond,
        Padding(
          padding: const EdgeInsets.fromLTRB(34, 96, 34, 70),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(gagne ? 'Bravo${progres.surnom.trim().isEmpty ? '' : ' ${progres.surnom.trim()}'} ! Le permis est gagné.' : 'Le permis se prépare…', style: titre),
            const SizedBox(height: 6),
            Text(gagne ? 'Imprimez cette feuille sans les autres : bouton « Imprimer son permis », en largeur.' : 'Votre enfant le gagne à l\'examen de l\'application : $seuilPermis bonnes réponses sur 20.', style: texte),
            const SizedBox(height: 16),
            DecoratedBox(
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 12, offset: Offset(0, 5))]),
              child: gagne ? feuille : ColorFiltered(colorFilter: _gris, child: feuille),
            ),
            const SizedBox(height: 20),
            for (final (i, l) in const ['Imprimez à 100 %, sur du papier épais si possible.', 'Découpez le permis et la carte magique, puis collez la carte recto contre verso.', 'Collez-les à la page 68 du livre de votre enfant.', 'Le permis de Riko est un jeu : ce n\'est pas un vrai permis.'].indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: 11),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  CircleAvatar(radius: 13, backgroundColor: const Color(0xFF1F7354), child: Text('${i + 1}', style: texte.copyWith(color: Colors.white, fontSize: 14))),
                  const SizedBox(width: 10),
                  Expanded(child: Text(l, style: texte)),
                ]),
              ),
          ]),
        ),
      ]),
    );
  }
}
