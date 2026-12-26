import 'dart:math';

import 'package:flutter/material.dart';

import '../data/permis.dart';
import '../data/profils.dart';
import 'carte_collection.dart' show tailleDiplome;

const tailleLicence = Size(680, 430), tailleMagique = Size(300, 470);
const _encre = Color(0xFF4A1626), _nuit = Color(0xFF1C2B44), _or = Color(0xFFFFD23D);
TextStyle _t(double taille, [Color c = _encre, double h = 1.1]) => TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille, color: c, height: h);
const _categories = [('À pied', Icons.directions_walk_rounded), ('Trottinette', Icons.electric_scooter_rounded), ('Vélo', Icons.pedal_bike_rounded), ('Copilote', Icons.airline_seat_recline_normal_rounded)];
const _mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/// Ce qui est écrit sur le permis d'un enfant.
class Titulaire {
  const Titulaire({required this.nom, required this.photo, required this.score, required this.date, this.missions = 0, this.panneaux = 0, this.classe});
  final String nom, photo;
  final int score, missions, panneaux;
  final DateTime date;
  final String? classe;
  String get le => '${date.day == 1 ? '1er' : date.day} ${_mois[date.month - 1]} ${date.year}';
}

/// Dessiné à sa taille, puis mis à la place donnée : le papier et l'écran montrent la même chose.
class _ALaTaille extends StatelessWidget {
  const _ALaTaille(this.taille, {required this.child});
  final Size taille;
  final Widget child;
  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: taille.aspectRatio,
        child: FittedBox(child: SizedBox.fromSize(size: taille, child: MediaQuery(data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling), child: DefaultTextStyle(style: _t(20), child: child)))),
      );
}

/// Le permis de Riko : la carte rose, avec la photo de l'élève choisi par l'enfant.
class LicenceRiko extends StatelessWidget {
  const LicenceRiko(this.qui, {super.key});
  final Titulaire qui;

  Widget _ligne(String quoi, String valeur) => Padding(
        padding: const EdgeInsets.only(bottom: 9),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(quoi, style: _t(14, const Color(0xFF8C3A55))),
          SizedBox(height: 30, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text(valeur, style: _t(26)))),
        ]),
      );

  @override
  Widget build(BuildContext context) => _ALaTaille(
        tailleLicence,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(30),
          child: CustomPaint(
            painter: const _Guilloches(),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(26, 18, 26, 16),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Row(children: [
                  Container(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4), decoration: BoxDecoration(color: const Color(0xFF1F4E9C), borderRadius: BorderRadius.circular(8)), child: Text('RIKO', style: _t(22, Colors.white))),
                  const SizedBox(width: 14),
                  Text('PERMIS DE RIKO', style: _t(36).copyWith(letterSpacing: 2)),
                  const Spacer(),
                  const Icon(Icons.verified_rounded, size: 44, color: Color(0xFF2E8B57)),
                ]),
                const SizedBox(height: 14),
                Expanded(
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Container(
                      width: 178,
                      height: 222,
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(18), border: Border.all(color: Colors.white, width: 5), gradient: const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFFBFE3FF), Color(0xFFEAF6DD)])),
                      child: ClipRRect(borderRadius: BorderRadius.circular(13), child: Image.asset(qui.photo, fit: BoxFit.cover, alignment: Alignment.topCenter)),
                    ),
                    const SizedBox(width: 22),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        _ligne('1. Titulaire', qui.nom.isEmpty ? '……………………' : qui.nom),
                        _ligne('2. Examen du code réussi', '${qui.score} sur 20, le ${qui.le}'),
                        _ligne('3. Grand Monde', '${qui.missions} mission${qui.missions > 1 ? 's' : ''} · ${qui.panneaux} panneau${qui.panneaux > 1 ? 'x' : ''}'),
                        _ligne('4. Numéro', 'RIKO-${qui.date.year}-${(qui.nom.codeUnits.fold(qui.score, (a, b) => (a * 31 + b) % 9999)).toString().padLeft(4, '0')}${qui.classe == null ? '' : ' · ${qui.classe}'}'),
                      ]),
                    ),
                  ]),
                ),
                Row(children: [
                  for (final (nom, icone) in _categories)
                    Expanded(
                      child: Container(
                        margin: const EdgeInsets.symmetric(horizontal: 4),
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        decoration: BoxDecoration(color: Colors.white.withValues(alpha: .8), borderRadius: BorderRadius.circular(14)),
                        child: Column(children: [Icon(icone, size: 34, color: _encre), Text(nom, style: _t(15))]),
                      ),
                    ),
                ]),
                const SizedBox(height: 8),
                Text('Un permis pour jouer : il ne permet pas de conduire.', textAlign: TextAlign.center, style: _t(13, const Color(0xFF8C3A55))),
              ]),
            ),
          ),
        ),
      );
}

class _Guilloches extends CustomPainter {
  const _Guilloches();
  @override
  void paint(Canvas c, Size s) {
    c.drawRect(Offset.zero & s, Paint()..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFFCD9E4), Color(0xFFF7B9CB), Color(0xFFFFE3D0)]).createShader(Offset.zero & s));
    final trait = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = .9
      ..color = const Color(0x33B4466B);
    for (var k = 0; k < 26; k++) {
      final p = Path();
      for (var x = 0.0; x <= s.width; x += 8) {
        final y = s.height * k / 25 + sin(x / 46 + k * .7) * 13;
        x == 0 ? p.moveTo(x, y) : p.lineTo(x, y);
      }
      c.drawPath(p, trait);
    }
    for (var r = 20.0; r < 150; r += 11) {
      c.drawCircle(Offset(s.width - 80, s.height * .42), r, trait);
    }
  }

  @override
  bool shouldRepaint(_Guilloches o) => false;
}

/// La carte magique : sa face (dorée et brillante) ou son dos (les cinq règles d'or).
class CarteMagique extends StatelessWidget {
  const CarteMagique(this.qui, {super.key, this.dos = false, this.eclat = .35});
  final Titulaire qui;
  final bool dos;

  /// Où passe le reflet, de 0 à 1.
  final double eclat;

  static const regles = ['Je m’arrête au bord du trottoir.', 'Je regarde à gauche, à droite, encore à gauche.', 'À vélo et à trottinette, je mets mon casque.', 'En voiture, j’attache ma ceinture.', 'Au stop, on s’arrête vraiment.'];

  Widget _face() => Column(children: [
        Text('CARTE MAGIQUE', style: _t(27, _or).copyWith(letterSpacing: 1.5)),
        Text('du conducteur malin', style: _t(16, Colors.white)),
        const SizedBox(height: 8),
        Expanded(child: Image.asset('assets/renardeau/renardeau-eleve-trophee.webp', fit: BoxFit.contain)),
        const SizedBox(height: 8),
        SizedBox(height: 48, child: FittedBox(child: Text(qui.nom.isEmpty ? '……………' : qui.nom, style: _t(38, Colors.white)))),
        const SizedBox(height: 4),
        Row(mainAxisAlignment: MainAxisAlignment.center, children: [for (var i = 0; i < 3; i++) Icon(Icons.star_rounded, size: i == 1 ? 46 : 32, color: _or)]),
        Text('Permis obtenu le ${qui.le}', style: _t(14, Colors.white)),
      ]);

  Widget _dos() => Column(children: [
        Text('MES CINQ RÈGLES D’OR', textAlign: TextAlign.center, style: _t(23, _or)),
        const SizedBox(height: 10),
        for (final (i, r) in regles.indexed)
          Expanded(
            child: Row(children: [
              Container(width: 34, height: 34, alignment: Alignment.center, decoration: const BoxDecoration(shape: BoxShape.circle, color: _or), child: Text('${i + 1}', style: _t(19, _nuit))),
              const SizedBox(width: 10),
              Expanded(child: Text(r, style: _t(17, Colors.white, 1.15))),
            ]),
          ),
      ]);

  @override
  Widget build(BuildContext context) => _ALaTaille(
        tailleMagique,
        child: Container(
          padding: const EdgeInsets.all(7),
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), gradient: const SweepGradient(colors: [_or, Color(0xFFFF8AC0), Color(0xFF8AD8FF), Color(0xFF9CF2A8), _or])),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(24),
            child: CustomPaint(
              painter: const _Etoiles(),
              foregroundPainter: _Reflet(eclat),
              child: Padding(padding: const EdgeInsets.fromLTRB(16, 16, 16, 14), child: dos ? _dos() : _face()),
            ),
          ),
        ),
      );
}

class _Etoiles extends CustomPainter {
  const _Etoiles();
  @override
  void paint(Canvas c, Size s) {
    c.drawRect(Offset.zero & s, Paint()..shader = const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFF2B2A6E), _nuit, Color(0xFF5B2A7A)]).createShader(Offset.zero & s));
    final h = Random(7);
    for (var i = 0; i < 70; i++) {
      c.drawCircle(Offset(h.nextDouble() * s.width, h.nextDouble() * s.height), .6 + h.nextDouble() * 1.8, Paint()..color = Colors.white.withValues(alpha: .25 + h.nextDouble() * .6));
    }
  }

  @override
  bool shouldRepaint(_Etoiles o) => false;
}

class _Reflet extends CustomPainter {
  const _Reflet(this.k);
  final double k;
  @override
  void paint(Canvas c, Size s) {
    final x = -1.8 + k * 3.6;
    c.drawRect(Offset.zero & s, Paint()..shader = LinearGradient(begin: Alignment(x - .5, -1), end: Alignment(x + .5, 1), colors: const [Color(0x00FFFFFF), Color(0x40FFFFFF), Color(0x00FFFFFF)]).createShader(Offset.zero & s));
  }

  @override
  bool shouldRepaint(_Reflet o) => o.k != k;
}

/// La feuille à imprimer : le permis, la carte magique recto et verso, à découper.
class FeuillePermis extends StatelessWidget {
  const FeuillePermis(this.qui, {super.key});
  final Titulaire qui;
  List<String> get images => [qui.photo, 'assets/renardeau/renardeau-eleve-trophee.webp'];

  Widget _aDecouper(double largeur, Widget carte) => Container(width: largeur, padding: const EdgeInsets.all(6), decoration: BoxDecoration(border: Border.all(color: const Color(0xFFB9B2A6), width: 1.2), borderRadius: BorderRadius.circular(34)), child: carte);

  @override
  Widget build(BuildContext context) => _ALaTaille(
        tailleDiplome,
        child: ColoredBox(
          color: const Color(0xFFFFFDF7),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(30, 26, 30, 22),
            child: Column(children: [
              Text(qui.nom.isEmpty ? 'Bravo ! Tu as ton permis de Riko' : 'Bravo ${qui.nom} ! Tu as ton permis de Riko', maxLines: 1, style: _t(36, _nuit)),
              Text('Découpe le long des traits, puis colle les deux faces de la carte magique dos à dos.', style: _t(17, const Color(0xFF6B6458))),
              Expanded(
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  _aDecouper(600, LicenceRiko(qui)),
                  const SizedBox(width: 16),
                  Column(mainAxisAlignment: MainAxisAlignment.center, children: [_aDecouper(196, CarteMagique(qui)), const SizedBox(height: 4), _aDecouper(196, CarteMagique(qui, dos: true))]),
                ]),
              ),
              Text('L’auto-école de Riko · un permis pour jouer et apprendre, pas un permis de conduire.', style: _t(14, const Color(0xFF6B6458))),
            ]),
          ),
        ),
      );
}

/// Le titulaire d'après la progression.
Titulaire titulaire({required String nom, required String photo, required int score, required int missions, required int panneaux, DateTime? date, NiveauScolaire? niveau}) =>
    Titulaire(nom: nom, photo: photo, score: max(score, seuilPermis), date: date ?? DateTime.now(), missions: missions, panneaux: panneaux, classe: niveau?.libelle);
