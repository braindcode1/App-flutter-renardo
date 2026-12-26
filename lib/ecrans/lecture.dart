import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../widgets/feuilleter.dart';
import '../widgets/pages_livre.dart';

/// Un livre de l'école lu à l'écran, sans l'imprimer : les pages du PDF, dessinées une à une quand on les tourne.
class EcranLecture extends StatefulWidget {
  const EcranLecture({super.key, required this.titre, required this.pdf, required this.pages, this.couche = false});
  final String titre;
  final Uint8List pdf;
  final int pages;

  /// Des feuilles A4 en largeur.
  final bool couche;
  @override
  State<EcranLecture> createState() => _EcranLectureState();
}

class _EcranLectureState extends State<EcranLecture> {
  final _dessins = <int, Future<Uint8List?>>{};
  Future<void> _file = Future.value();

  /// Une page à la fois, et cinq au plus en mémoire.
  Future<Uint8List?> _page(int n) {
    _dessins.removeWhere((k, _) => (k - n).abs() > 2);
    return _dessins[n] ??= () {
      final f = _file.then((_) async => mounted && _dessins.containsKey(n) ? await Sortie.page(widget.pdf, n) : null).catchError((Object _) => null);
      _file = f;
      return f;
    }();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: nuitLivre,
        appBar: AppBar(backgroundColor: const Color(0xFF2F4590), foregroundColor: Colors.white, title: FittedBox(child: Text(widget.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, color: Colors.white)))),
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.only(top: 12),
            child: Feuilleter(
              total: widget.pages,
              format: widget.couche ? Feuilleter.a4.flipped : Feuilleter.a4,
              couleur: const Color(0xFF3E5BB8),
              encre: Colors.white,
              page: (n) => ColoredBox(
                color: Colors.white,
                child: FutureBuilder<Uint8List?>(
                  future: _page(n),
                  builder: (_, s) => switch (s.data) {
                    final o? => Image.memory(o, fit: BoxFit.fill, gaplessPlayback: true, semanticLabel: 'Page ${n + 1}'),
                    null when s.connectionState == ConnectionState.done => const Center(child: Icon(Icons.broken_image_rounded, size: 90, color: Colors.black26)),
                    null => const Center(child: SizedBox.square(dimension: 70, child: CircularProgressIndicator(strokeWidth: 8))),
                  },
                ),
              ),
            ),
          ),
        ),
      );
}
