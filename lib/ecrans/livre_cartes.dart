import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/carnets_pdf.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/familles.dart';
import '../data/livre_cartes.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/ecouter.dart';
import '../widgets/pages_livre.dart';
import '../widgets/voix.dart';
import 'album.dart' show Sorties;
import 'fabrication.dart';
import 'jeu_cartes.dart';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1, color: Colors.white);

/// Le livre des cartes : on tourne ses pages, et il se remplit de couleurs avec les cartes gagnées.
class EcranLivreCartes extends StatefulWidget {
  const EcranLivreCartes({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static const phrase = 'Voici ton livre des cartes. Chaque carte gagnée retrouve ses couleurs !';
  static const phraseComplet = 'Ton livre est complet ! Il est à toi : tu peux l\'imprimer avec un adulte.';

  @override
  State<EcranLivreCartes> createState() => _EcranLivreCartesState();
}

class _EcranLivreCartesState extends State<EcranLivreCartes> {
  late var livre = LivreCartes(Album(widget.contenu, widget.progres));

  /// La page ouverte : on y revient quand l'écran tourne.
  PageLivre repere = const PageLivre(SortePage.couverture);
  final _feuilles = GlobalKey<_FeuilletState>();

  @override
  void initState() {
    super.initState();
    widget.progres.addListener(_change);
    if (widget.progres.lectureAuto) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? unawaited(Voix.instance.dire(_phrase, clip: _clip)) : null);
  }

  String get _phrase => livre.complet ? EcranLivreCartes.phraseComplet : EcranLivreCartes.phrase;
  String get _clip => livre.complet ? 'carnet-livre-complet' : 'carnet-livre';
  void _change() => setState(() => livre = LivreCartes(Album(widget.contenu, widget.progres)));

  @override
  void dispose() {
    widget.progres.removeListener(_change);
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final (n, t) = livre.total;
    return Scaffold(
      backgroundColor: nuitLivre,
      appBar: AppBar(
        backgroundColor: nuitLivre,
        foregroundColor: Colors.white,
        title: FittedBox(child: Text('$n cartes sur $t', style: _titre.copyWith(fontSize: 21))),
        actions: [
          if (livre.complet) IconButton(key: const Key('livre-imprimer'), tooltip: 'Imprimer mon livre', iconSize: 29, color: Couleurs.or, onPressed: () => _feuilles.currentState?.ouvrir((p) => p.sorte == SortePage.fin), icon: const Icon(Icons.print_rounded)),
          IconButton(key: const Key('livre-sommaire'), tooltip: 'Le sommaire', iconSize: 29, onPressed: () => _feuilles.currentState?.ouvrir((p) => p.sorte == SortePage.sommaire), icon: const Icon(Icons.list_rounded)),
          Padding(padding: const EdgeInsets.only(right: 10), child: BoutonEcouter(_phrase, clip: _clip, taille: 40)),
        ],
      ),
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, c) {
            // une page de livre : plus haute que large, même sur une tablette couchée
            final h = c.maxHeight - 76, taille = Size(min(c.maxWidth - 24, max(320.0, h * .82)), h);
            return _Feuillet(
              key: _feuilles,
              livre: livre,
              taille: taille,
              largeur: c.maxWidth,
              parPage: PageFamilles.parPage(taille),
              repere: repere,
              onRepere: (p) => repere = p,
              onFamille: (f) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranFamille(lecon: f.lecon, contenu: widget.contenu, progres: widget.progres))),
              fin: _Volumes(livre: livre, progres: widget.progres),
            );
          },
        ),
      ),
    );
  }
}

/// Les pages qui se tournent. Le doigt les emporte vers la gauche, et la suivante attend dessous.
class _Feuillet extends StatefulWidget {
  const _Feuillet({super.key, required this.livre, required this.taille, required this.largeur, required this.parPage, required this.repere, required this.onRepere, required this.onFamille, required this.fin});
  final LivreCartes livre;
  final Size taille;

  /// Toute la largeur de l'écran, autour de la page.
  final double largeur;
  final int parPage;
  final PageLivre repere;
  final void Function(PageLivre) onRepere;
  final void Function(FamilleCartes) onFamille;
  final Widget fin;
  @override
  State<_Feuillet> createState() => _FeuilletState();
}

class _FeuilletState extends State<_Feuillet> {
  late List<PageLivre> pages = widget.livre.pages(parPage: widget.parPage);
  late int i = _place(widget.repere);
  late PageController vue = PageController(initialPage: _rang(i));
  int _edition = 0;

  /// Les pages sont empilées à l'envers : la page qu'on tourne se dessine au-dessus de la suivante.
  int _rang(int page) => pages.length - 1 - page;
  int _place(PageLivre p) => max(0, pages.indexWhere((x) => x.contient(p)));

  @override
  void didUpdateWidget(_Feuillet avant) {
    super.didUpdateWidget(avant);
    if (avant.livre != widget.livre || avant.parPage != widget.parPage) pages = widget.livre.pages(parPage: widget.parPage);
    if (avant.parPage == widget.parPage) return;
    // l'écran a tourné : moins ou plus de familles par page, mais on reste au même endroit
    i = _place(widget.repere);
    final vieille = vue;
    vue = PageController(initialPage: _rang(i));
    _edition++;
    WidgetsBinding.instance.addPostFrameCallback((_) => vieille.dispose());
  }

  @override
  void dispose() {
    vue.dispose();
    super.dispose();
  }

  void ouvrir(bool Function(PageLivre) laquelle) => _aller(pages.indexWhere(laquelle));

  void _aller(int page) {
    if (page < 0 || page >= pages.length || page == i) return;
    if (Anim.permises(context) && (page - i).abs() == 1) {
      vue.animateToPage(_rang(page), duration: const Duration(milliseconds: 520), curve: Curves.easeInOutCubic);
    } else {
      vue.jumpToPage(_rang(page));
    }
  }

  /// La page [rang] pendant qu'on la tourne : elle pivote autour de la reliure, à gauche.
  Widget _tourner(int rang, Widget page) => AnimatedBuilder(
        animation: vue,
        child: page,
        builder: (context, enfant) {
          final d = rang - (vue.hasClients && vue.position.haveDimensions ? vue.page! : rang.toDouble());
          if (d.abs() < .0001) return enfant!;
          final angle = d.clamp(0.0, 1.0);
          return Transform.translate(
            // la page reste à sa place : seul son bord se soulève
            offset: Offset(d * widget.largeur, 0),
            child: Transform(
              alignment: Alignment(-widget.taille.width / widget.largeur, 0),
              transform: Matrix4.identity()
                ..setEntry(3, 2, .0009)
                ..rotateY(angle * pi / 2),
              child: ColorFiltered(colorFilter: ColorFilter.mode(nuitLivre.withValues(alpha: .35 * angle), BlendMode.srcATop), child: enfant),
            ),
          );
        },
      );

  @override
  Widget build(BuildContext context) {
    final anime = Anim.permises(context);
    Widget bouton(String cle, IconData icone, String nom, int page) => IconButton.filled(key: Key(cle), tooltip: nom, iconSize: 32, padding: const EdgeInsets.all(12), style: IconButton.styleFrom(backgroundColor: Couleurs.orange, foregroundColor: Colors.white, disabledBackgroundColor: Colors.white12, disabledForegroundColor: Colors.white30), onPressed: page < 0 || page >= pages.length ? null : () => _aller(page), icon: Icon(icone));
    const coins = BorderRadius.horizontal(left: Radius.circular(5), right: Radius.circular(20));
    return Column(children: [
      Expanded(
        child: PageView.builder(
          key: ValueKey(_edition),
          controller: vue,
          reverse: true,
          itemCount: pages.length,
          onPageChanged: (rang) => setState(() {
            i = _rang(rang);
            widget.onRepere(pages[i]);
          }),
          itemBuilder: (context, rang) {
            final page = Center(
              child: Container(
                key: Key('page-${_rang(rang)}'),
                width: widget.taille.width,
                height: widget.taille.height,
                clipBehavior: Clip.antiAlias,
                // l'ombre de la reliure
                foregroundDecoration: BoxDecoration(borderRadius: coins, gradient: LinearGradient(colors: [nuitLivre.withValues(alpha: .38), nuitLivre.withValues(alpha: 0)], stops: const [0, .055])),
                decoration: const BoxDecoration(color: Couleurs.creme, borderRadius: coins, boxShadow: [BoxShadow(color: Colors.black45, blurRadius: 12, offset: Offset(3, 5))]),
                child: DessinPage(
                  pages[_rang(rang)],
                  widget.livre,
                  onFamille: widget.onFamille,
                  onAller: (e, m) => ouvrir((p) => p.element == e && (m == null ? p.sorte == SortePage.element : p.sorte == SortePage.matiere && p.magie!.id == m.id)),
                  fin: widget.fin,
                ),
              ),
            );
            return anime ? _tourner(rang, page) : page;
          },
        ),
      ),
      SizedBox(
        height: 76,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(children: [
            bouton('livre-avant', Icons.chevron_left_rounded, 'Page d\'avant', i - 1),
            Expanded(child: Center(child: Text('Page ${i + 1} sur ${pages.length}', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 18)))),
            bouton('livre-apres', Icons.chevron_right_rounded, 'Page suivante', i + 1),
          ]),
        ),
      ),
    ]);
  }
}

/// Le livre à imprimer, un volume par matière.
class _Volumes extends StatefulWidget {
  const _Volumes({required this.livre, required this.progres});
  final LivreCartes livre;
  final Progres progres;
  @override
  State<_Volumes> createState() => _VolumesState();
}

class _VolumesState extends State<_Volumes> {
  late String id = widget.livre.magies.first.id;
  int partie = 0;
  @override
  Widget build(BuildContext context) {
    final m = widget.livre.magies.firstWhere((m) => m.id == id);
    final parties = Planches.paquets(LivrePapier.nombre(m));
    void faire({bool imprimer = false, bool lire = false}) => unawaited(fabriquerLivre(
          context,
          widget.progres,
          titre: 'Le grand livre des cartes · ${m.matiere.titre}',
          fichier: 'Livre-des-cartes-${Carnet.simple(m.matiere.titre)}-${partie + 1}',
          pages: LivrePapier.pages(m, partie),
          couverture: Image.asset(ImagesLivre.matiere(m.id), fit: BoxFit.cover),
          imprimer: imprimer,
          lire: lire,
          fabriquer: (context, av) => LivrePapier.pdf(context, m, partie, avance: av),
        ));
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 420),
      child: Column(children: [
        DropdownMenu<String>(
          key: const Key('volume'),
          initialSelection: id,
          expandedInsets: EdgeInsets.zero,
          menuHeight: 320,
          leadingIcon: Icon(m.element.icone, color: m.element.couleur),
          textStyle: _titre.copyWith(fontSize: 18, color: Couleurs.encre),
          inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white, border: OutlineInputBorder(borderRadius: BorderRadius.circular(18))),
          onSelected: (v) => setState(() {
            id = v ?? id;
            partie = 0;
          }),
          dropdownMenuEntries: [for (final e in ElementCarte.values) for (final m in widget.livre.matieres(e)) DropdownMenuEntry(value: m.id, label: m.matiere.titre, leadingIcon: Icon(e.icone, color: e.couleur))],
        ),
        if (parties > 1) ...[
          const SizedBox(height: 8),
          Wrap(spacing: 8, children: [for (var i = 0; i < parties; i++) ChoiceChip(key: Key('partie-$i'), label: Text('Partie ${i + 1}'), selected: i == partie, onSelected: (_) => setState(() => partie = i))]),
        ],
        const SizedBox(height: 6),
        Text('${LivrePapier.pages(m, partie)} pages, en recto verso', style: _titre.copyWith(fontSize: 15)),
        const SizedBox(height: 10),
        Sorties(cle: 'livre', onTap: (i) => faire(imprimer: i), onLire: () => faire(lire: true)),
      ]),
    );
  }
}
