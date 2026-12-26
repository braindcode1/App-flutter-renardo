import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'anim.dart';

/// Un livre qu'on lit à l'écran : une page à la fois, on glisse ou on touche les flèches, et deux doigts agrandissent.
/// [chapitres] : un mot et sa page, pour y aller d'un geste.
class Feuilleter extends StatefulWidget {
  const Feuilleter({super.key, required this.total, required this.page, this.format = a4, this.chapitres = const [], this.couleur = Couleurs.sapin, this.encre = Couleurs.encre, this.onPage});
  static const a4 = Size(595, 842);
  final int total;
  final Widget Function(int n) page;
  final Size format;
  final List<(String, int)> chapitres;
  final Color couleur, encre;
  final void Function(int n)? onPage;
  @override
  State<Feuilleter> createState() => _FeuilleterState();
}

class _FeuilleterState extends State<Feuilleter> {
  final _pages = PageController(viewportFraction: .86);
  late final _mots = [for (final _ in widget.chapitres) GlobalKey()];
  int i = 0;
  int get _ici => widget.chapitres.lastIndexWhere((c) => c.$2 <= i);

  /// Le chapitre de la page reste sous les yeux.
  void _suivre() {
    if (_ici < 0) return;
    if (_mots[_ici].currentContext case final c?) Scrollable.ensureVisible(c, alignment: .5, duration: Anim.permises(context) ? const Duration(milliseconds: 220) : Duration.zero);
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  /// Une page voisine se tourne ; plus loin, on y saute.
  void _aller(int n) => (n - i).abs() == 1 && Anim.permises(context) ? _pages.animateToPage(n, duration: const Duration(milliseconds: 280), curve: Curves.easeOutCubic) : _pages.jumpToPage(n);

  Widget _fleche(String cle, String mot, IconData icone, int vers) => IconButton.filled(
        key: Key(cle),
        tooltip: mot,
        style: IconButton.styleFrom(backgroundColor: widget.couleur, foregroundColor: Colors.white, minimumSize: const Size(50, 50)),
        icon: Icon(icone, size: 30),
        onPressed: vers < 0 || vers >= widget.total ? null : () => _aller(vers),
      );

  @override
  Widget build(BuildContext context) {
    final ici = _ici;
    return Column(children: [
      if (widget.chapitres.isNotEmpty)
        SizedBox(
          height: 54,
          child: SingleChildScrollView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 12), child: Row(children: [
            for (final (n, (nom, page)) in widget.chapitres.indexed)
              Padding(
                key: _mots[n],
                padding: const EdgeInsets.only(right: 7),
                child: ChoiceChip(
                  key: Key('chapitre-$page'),
                  showCheckmark: false,
                  label: Text(nom),
                  labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: n == ici ? Colors.white : Couleurs.encre),
                  selected: n == ici,
                  selectedColor: widget.couleur,
                  backgroundColor: Colors.white,
                  onSelected: (_) => _aller(page),
                ),
              ),
          ])),
        ),
      Expanded(
        child: PageView.builder(
          key: const Key('cahier-pages'),
          controller: _pages,
          itemCount: widget.total,
          onPageChanged: (n) {
            setState(() => i = n);
            _suivre();
            widget.onPage?.call(n);
          },
          itemBuilder: (_, n) => Center(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 7),
              child: AspectRatio(
                aspectRatio: widget.format.aspectRatio,
                child: DecoratedBox(
                  decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 14, offset: Offset(3, 7))]),
                  child: InteractiveViewer(maxScale: 4, child: FittedBox(child: SizedBox.fromSize(size: widget.format, child: widget.page(n)))),
                ),
              ),
            ),
          ),
        ),
      ),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          _fleche('page-avant', 'Page d\'avant', Icons.arrow_back_rounded, i - 1),
          Text('Page ${i + 1} sur ${widget.total}', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: widget.encre)),
          _fleche('page-apres', 'Page d\'après', Icons.arrow_forward_rounded, i + 1),
        ]),
      ),
    ]);
  }
}
