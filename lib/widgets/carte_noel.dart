import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/noel.dart';
import 'carte_collection.dart';

const _blanc = Color(0xFFFFFDFB), _rouge = Color(0xFFC81E2B), _or = Color(0xFFFFD76A);

/// La carte de Noël de Riko : un bord de sucre d'orge, le dessin du pouvoir, et ce qu'il fait dans un duel.
class CarteNoel extends StatelessWidget {
  const CarteNoel(this.pouvoir, {super.key});
  final PouvoirNoel pouvoir;
  @override
  Widget build(BuildContext context) => Semantics(
        label: 'Carte de Noël : ${pouvoir.nom}. ${pouvoir.texte}',
        child: ExcludeSemantics(
          child: ALEchelle(
            child: _Bord(
              child: Stack(fit: StackFit.expand, children: [
                Image.asset(pouvoir.image, fit: BoxFit.cover, alignment: const Alignment(0, -.7), errorBuilder: (_, _, _) => const ColoredBox(color: _rouge)),
                Positioned(
                  left: 0,
                  right: 0,
                  bottom: 0,
                  child: Container(
                    padding: const EdgeInsets.fromLTRB(14, 34, 14, 12),
                    decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x00700D16), Color(0xF2700D16), Color(0xFF700D16)], stops: [0, .3, 1])),
                    child: Column(children: [
                      FittedBox(child: Text(pouvoir.nom, style: titreCarte.copyWith(fontSize: 34, color: _or))),
                      const SizedBox(height: 3),
                      Text(pouvoir.texte, textAlign: TextAlign.center, style: texteCarte.copyWith(fontSize: 15.5, height: 1.2, color: Colors.white)),
                      const SizedBox(height: 6),
                      Text('1 fois par duel', style: titreCarte.copyWith(fontSize: 13.5, color: _or)),
                    ]),
                  ),
                ),
                Positioned(
                  left: 8,
                  top: 8,
                  child: Container(
                    padding: const EdgeInsets.fromLTRB(9, 4, 11, 4),
                    decoration: BoxDecoration(color: _rouge, borderRadius: BorderRadius.circular(16), border: Border.all(color: _blanc, width: 2)),
                    child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.ac_unit_rounded, size: 16, color: Colors.white), const SizedBox(width: 4), Text('Noël · ${pouvoir.niveau.libelle}', style: titreCarte.copyWith(fontSize: 15, color: Colors.white))]),
                  ),
                ),
              ]),
            ),
          ),
        ),
      );
}

/// La carte encore emballée : papier rouge, ruban blanc.
class DosNoel extends StatelessWidget {
  const DosNoel({super.key, this.texte});

  /// Une étiquette sur le ruban (« 25 décembre »).
  final String? texte;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: _Bord(
          child: Stack(fit: StackFit.expand, children: [
            CustomPaint(painter: _Papier()),
            const Center(child: ColoredBox(color: _blanc, child: SizedBox(width: 40, height: double.infinity))),
            const Align(alignment: Alignment(0, -.12), child: ColoredBox(color: _blanc, child: SizedBox(height: 40, width: double.infinity))),
            Align(
              alignment: const Alignment(0, -.16),
              child: Container(
                width: 128,
                height: 128,
                decoration: BoxDecoration(shape: BoxShape.circle, color: _rouge, border: Border.all(color: _blanc, width: 8)),
                child: Padding(padding: const EdgeInsets.all(14), child: Image.asset('assets/renardeau/renardeau-tete.webp', fit: BoxFit.contain)),
              ),
            ),
            if (texte != null)
              Align(
                alignment: const Alignment(0, .62),
                child: Container(padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8), decoration: BoxDecoration(color: _blanc, borderRadius: BorderRadius.circular(20), border: Border.all(color: _rouge, width: 3)), child: Text(texte!, style: titreCarte.copyWith(fontSize: 25, color: Couleurs.noel))),
              ),
          ]),
        ),
      );
}

class _Bord extends StatelessWidget {
  const _Bord({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(22),
        child: CustomPaint(painter: _SucreDOrge(), child: Padding(padding: const EdgeInsets.all(12), child: ClipRRect(borderRadius: BorderRadius.circular(13), child: child))),
      );
}

class _SucreDOrge extends CustomPainter {
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Offset.zero & s, Paint()..color = _blanc);
    final p = Paint()
      ..color = _rouge
      ..strokeWidth = 13;
    for (var x = -s.height; x < s.width; x += 34) {
      canvas.drawLine(Offset(x, s.height + 10), Offset(x + s.height + 10, 0), p);
    }
  }

  @override
  bool shouldRepaint(_SucreDOrge old) => false;
}

class _Papier extends CustomPainter {
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Offset.zero & s, Paint()..color = _rouge);
    final p = Paint()
      ..color = Colors.white.withValues(alpha: .8)
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 40; i++) {
      final c = Offset((i % 5 + ((i ~/ 5).isOdd ? .5 : 0)) * s.width / 4.5, (i ~/ 5) * s.height / 7);
      for (var k = 0; k < 3; k++) {
        final d = Offset.fromDirection(k * pi / 3, 9);
        canvas.drawLine(c - d, c + d, p);
      }
    }
  }

  @override
  bool shouldRepaint(_Papier old) => false;
}
