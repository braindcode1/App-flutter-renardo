import 'dart:math';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../data/kits.dart';
import 'feuilles_kits.dart';

/// Un point dans l'espace, en millimètres : x à droite, y vers le bas, z vers celui qui regarde.
class P3 {
  const P3(this.x, this.y, this.z);
  final double x, y, z;
  P3 operator +(P3 o) => P3(x + o.x, y + o.y, z + o.z);
  P3 operator -(P3 o) => P3(x - o.x, y - o.y, z - o.z);
  P3 operator *(double k) => P3(x * k, y * k, z * k);
  P3 tourX(double a) => P3(x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a));
  P3 tourY(double a) => P3(x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a));
  P3 tourZ(double a) => P3(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z);
  static P3 entre(P3 a, P3 b, double t) => a + (b - a) * t;

  /// Tourne autour de la droite a → b (dans le plan de la feuille).
  P3 autour(Offset a, Offset b, double angle) {
    final d = (b - a) / (b - a).distance, c = cos(angle), s = sin(angle);
    final px = x - a.dx, py = y - a.dy;
    final k = (px * d.dx + py * d.dy) * (1 - c);
    return P3(a.dx + px * c + d.dy * z * s + d.dx * k, a.dy + py * c - d.dx * z * s + d.dy * k, z * c + (d.dx * py - d.dy * px) * s);
  }
}

P3 _p(Offset o, [double z = 0]) => P3(o.dx, o.dy, z);

/// Un morceau de papier : ses points sur la feuille imprimée, et où ils sont dans l'espace.
class Morceau {
  Morceau(this.page, this.feuille, this.espace, {this.triangles, this.dos, this.ordre, this.dosImprime = false});
  final int page;
  final List<Offset> feuille;
  final List<P3> espace;
  final List<int>? triangles;

  /// Au verso : une autre page imprimée (le dos des cartes), sinon du papier blanc.
  final int? dos;

  /// Le rang des feuilles posées à plat l'une sur l'autre (sinon : la distance).
  final double? ordre;

  /// Les deux faces montrent le dessin (l'intérieur d'une boîte, un aileron).
  final bool dosImprime;
}

/// Coupe un contour quelconque en triangles (« oreilles »).
List<int> enTriangles(List<Offset> p) {
  double aire(Offset a, Offset b, Offset c) => (b.dx - a.dx) * (c.dy - a.dy) - (b.dy - a.dy) * (c.dx - a.dx);
  var tout = 0.0;
  for (var i = 0; i < p.length; i++) {
    final a = p[i], b = p[(i + 1) % p.length];
    tout += a.dx * b.dy - b.dx * a.dy;
  }
  final reste = [for (var i = 0; i < p.length; i++) tout > 0 ? i : p.length - 1 - i];
  final r = <int>[];
  var garde = 0;
  while (reste.length > 3 && garde++ < 2000) {
    for (var i = 0; i < reste.length; i++) {
      final a = reste[(i - 1 + reste.length) % reste.length], b = reste[i], c = reste[(i + 1) % reste.length];
      if (aire(p[a], p[b], p[c]) <= 1e-9) continue;
      if (reste.any((q) => q != a && q != b && q != c && aire(p[a], p[b], p[q]) >= 0 && aire(p[b], p[c], p[q]) >= 0 && aire(p[c], p[a], p[q]) >= 0)) continue;
      r.addAll([a, b, c]);
      reste.removeAt(i);
      garde = 0;
      break;
    }
  }
  if (reste.length == 3) r.addAll(reste);
  return r;
}

/// La caméra d'une scène : elle regarde [centre], inclinée de [x], puis tournée de [y] ou de [z].
typedef Vue3 = ({P3 centre, double x, double y, double z, double rayon});

/// L'état d'une scène à un instant : les morceaux et la caméra. [chutes] : ce qui reste visible du reste de la feuille.
typedef Scene3 = ({List<Morceau> morceaux, Vue3 vue, double chutes});

double _k(double t, double a, double b, [Curve c = Curves.easeInOutCubic]) => c.transform(((t - a) / (b - a)).clamp(0.0, 1.0));
double _m(double a, double b, double t) => a + (b - a) * t;
const _pageDroite = Offset(222, 0);
Offset _sur(int page) => page == 0 ? Offset.zero : _pageDroite;

// ===================================================================================== Le pliage de papier

class _Pli {
  const _Pli(this.a, this.b, {this.qui, this.sens = 1});

  /// Ce qui est à gauche de a → b se rabat ; vers celui qui regarde si [sens] vaut 1.
  final Offset a, b;
  final bool Function(Offset centre)? qui;
  final double sens;
  double cote(Offset p) => (b.dx - a.dx) * (p.dy - a.dy) - (b.dy - a.dy) * (p.dx - a.dx);
}

class _Couche {
  _Couche(this.feuille, this.plan, this.rang);
  final List<Offset> feuille, plan;
  final double rang;
  Offset get centre => feuille.reduce((a, b) => a + b) / feuille.length.toDouble();
  Offset get milieu => plan.reduce((a, b) => a + b) / plan.length.toDouble();
}

/// Une feuille pliée étape par étape : à chaque étape on coupe les couches le long du pli, puis on les rabat à plat.
class _Origami {
  /// [envers] : on commence dessins contre la table, la feuille est vue de dos.
  _Origami(List<Offset> contour, this.etapes, {bool envers = true}) {
    var etat = [_Couche(contour, [for (final p in contour) envers ? Offset(210 - p.dx, p.dy) : p], 0)];
    for (final plis in etapes) {
      for (final p in plis) {
        etat = [for (final c in etat) ..._couper(c, p)];
      }
      avant.add(etat);
      final haut = etat.map((c) => c.rang).reduce(max), bas = etat.map((c) => c.rang).reduce(min);
      etat = [
        for (final c in etat)
          if (_pliDe(c, plis) case final p?) _Couche(c.feuille, [for (final q in c.plan) _miroir(q, p)], p.sens > 0 ? haut + 1 + (haut - c.rang) : bas - 1 - (c.rang - bas)) else c,
      ];
    }
    avant.add(etat);
  }
  final List<List<_Pli>> etapes;
  final List<List<_Couche>> avant = [];

  static _Pli? _pliDe(_Couche c, List<_Pli> plis) => plis.where((p) => p.cote(c.milieu) > 1e-6 && (p.qui?.call(c.centre) ?? true)).firstOrNull;
  static Offset _miroir(Offset q, _Pli p) {
    final d = (p.b - p.a) / (p.b - p.a).distance, v = q - p.a, k = v.dx * d.dx + v.dy * d.dy;
    return p.a + d * (2 * k) - v;
  }

  static List<_Couche> _couper(_Couche c, _Pli p) {
    if (!(p.qui?.call(c.centre) ?? true)) return [c];
    final cotes = [for (final q in c.plan) p.cote(q)];
    if (cotes.every((v) => v >= -1e-6) || cotes.every((v) => v <= 1e-6)) return [c];
    final r = <_Couche>[];
    for (final s in const [1.0, -1.0]) {
      final f = <Offset>[], q = <Offset>[];
      for (var i = 0; i < c.plan.length; i++) {
        final j = (i + 1) % c.plan.length, a = cotes[i] * s, b = cotes[j] * s;
        if (a >= 0) {
          f.add(c.feuille[i]);
          q.add(c.plan[i]);
        }
        if ((a > 0 && b < 0) || (a < 0 && b > 0)) {
          final t = a / (a - b);
          f.add(Offset.lerp(c.feuille[i], c.feuille[j], t)!);
          q.add(Offset.lerp(c.plan[i], c.plan[j], t)!);
        }
      }
      if (f.length > 2) r.add(_Couche(f, q, c.rang));
    }
    return r;
  }

  static const epaisseur = .35;
  List<Morceau> a(int etape, double u, {bool dos = false}) => [
        for (final c in avant[etape])
          () {
            final p = etape < etapes.length ? _pliDe(c, etapes[etape]) : null;
            return Morceau(0, c.feuille, [for (final q in c.plan) p == null ? _p(q, c.rang * epaisseur) : _p(q, c.rang * epaisseur).autour(p.a, p.b, p.sens * pi * u)], ordre: (dos ? -1 : 1) * (p == null ? c.rang : p.sens * 1000 + (u < .5 ? c.rang : -c.rang)));
          }(),
      ];
}

const _page = [Offset.zero, Offset(210, 0), Offset(210, 297), Offset(0, 297)];
final _bateau = _Origami(_page, [
  const [_Pli(Offset(210, 148.5), Offset(0, 148.5))],
  const [_Pli(Offset(105, 148.5), Offset(0, 253.5)), _Pli(Offset(210, 253.5), Offset(105, 148.5))],
  [
    _Pli(const Offset(0, 253.5), const Offset(210, 253.5), qui: (c) => c.dy < 148.5),
    _Pli(const Offset(0, 253.5), const Offset(210, 253.5), qui: (c) => c.dy > 148.5, sens: -1),
  ],
], envers: false);
final _avion = _Origami(_page, const [
  [_Pli(Offset(105, 0), Offset(0, 105)), _Pli(Offset(210, 105), Offset(105, 0))],
  [_Pli(Offset(105, 0), Offset(0, 253.5)), _Pli(Offset(210, 253.5), Offset(105, 0))],
  // de simples coupes, pour la dernière étape : la carlingue et les ailes
  [_Pli(Offset(91, 0), Offset(91, 297)), _Pli(Offset(105, 0), Offset(105, 297)), _Pli(Offset(119, 0), Offset(119, 297))],
]);
final _cocotte = () {
  const o = Offset(105, 158);
  Offset q(double x, double y, int n) {
    var a = Offset(x, y);
    for (var i = 0; i < n; i++) {
      a = Offset(-a.dy, a.dx);
    }
    return o + a;
  }

  return _Origami(const [Offset(15, 68), Offset(195, 68), Offset(195, 248), Offset(15, 248)], [
    [for (var n = 0; n < 4; n++) _Pli(q(0, -90, n), q(-90, 0, n))],
    [for (var n = 0; n < 4; n++) _Pli(q(-45, -90, n), q(-45, 90, n), sens: -1)],
  ]);
}();

Scene3 _plierBateau(double t) {
  final (e, u) = t < .4 ? (0, _k(t, .12, .38)) : (t < .66 ? (1, _k(t, .42, .64)) : (2, _k(t, .68, .92)));
  return (morceaux: _bateau.a(e, u), vue: (centre: P3(105, _m(148.5, 205, _k(t, .1, .5)), 0), x: _m(0, .5, _k(t, 0, .2)), y: _m(0, .3, _k(t, .5, 1)), z: 0, rayon: _m(185, 112, _k(t, .1, .7))), chutes: 0);
}

Scene3 _plierAvion(double t) {
  final vue = (centre: P3(105, 158, _k(t, .6, .9) * 8), x: _m(0, .95, _k(t, .05, .75)), y: 0.0, z: _m(0, -.75, _k(t, .55, 1)), rayon: 178.0);
  if (t < .56) {
    final (e, u) = t < .33 ? (0, _k(t, .1, .31)) : (1, _k(t, .34, .55));
    return (morceaux: _avion.a(e, u), vue: vue, chutes: 0);
  }
  // le corps se referme, les ailes restent à plat
  final corps = _k(t, .56, .8) * 1.42, ailes = _k(t, .6, .86, Curves.easeOutBack) * .16;
  P3 forme(Offset q, double z) {
    final s = q.dx < 105 ? -1.0 : 1.0, d = (q.dx - 105).abs();
    final c = min(d, 14.0), a = max(0.0, d - 14);
    return P3(105 + s * (c * cos(corps) + a * cos(ailes) - z * sin(d > 14 ? 0 : corps)), q.dy, c * sin(corps) + a * sin(ailes) + z * cos(d > 14 ? 0 : corps));
  }

  return (morceaux: [for (final c in _avion.avant[2]) Morceau(0, c.feuille, [for (final q in c.plan) forme(q + (Offset(c.milieu.dx, q.dy) - q) * 1e-4, c.rang * .25)])], vue: vue, chutes: 0);
}

Scene3 _plierCocotte(double t) {
  final tour = _k(t, .4, .56) * pi;
  final m = t < .57 ? _cocotte.a(0, _k(t, .14, .38), dos: tour > pi / 2) : _cocotte.a(1, _k(t, .58, .84), dos: true);
  // la feuille se retourne entre les deux séries de plis
  return (
    morceaux: [for (final x in m) Morceau(0, x.feuille, [for (final p in x.espace) (p - const P3(105, 158, 0)).tourY(tour) + const P3(105, 158, 0)], ordre: x.ordre)],
    vue: (centre: const P3(105, 158, 0), x: _m(0, .6, _k(t, .05, .3)), y: 0, z: _m(0, -.35, _k(t, .5, 1)), rayon: _m(150, 84, _k(t, .3, .9))),
    chutes: 1 - _k(t, .02, .12),
  );
}

// ===================================================================================== Les volumes

/// Plie une face autour d'une charnière, dessins à l'extérieur, puis suit la face qui la porte.
P3 _derriere(P3 p, Offset a, Offset b, double angle) => p.autour(a, b, angle);

List<Offset> _rectangle(Rect r) => [r.topLeft, r.topRight, r.bottomRight, r.bottomLeft];

List<Morceau> _cubeEn(int page, Offset haut, double c, double u, P3 Function(P3) place) {
  final x = haut.dx, y = haut.dy;
  Rect r(double dx, double dy) => Rect.fromLTWH(x + dx * c, y + dy * c, c, c);
  double pas(int i) => ((u * 5 - i).clamp(0.0, 1.0)) * pi / 2;
  P3 dessus(P3 p) => _derriere(p, Offset(x + c, y + c), Offset(x, y + c), -pas(2));
  P3 gauche(P3 p) => _derriere(p, Offset(x, y + c), Offset(x, y + 2 * c), -pas(0));
  P3 droite(P3 p) => _derriere(p, Offset(x + c, y + 2 * c), Offset(x + c, y + c), -pas(1));
  P3 dessous(P3 p) => _derriere(p, Offset(x, y + 2 * c), Offset(x + c, y + 2 * c), -pas(3));
  P3 fond(P3 p) => dessous(_derriere(p, Offset(x, y + 3 * c), Offset(x + c, y + 3 * c), -pas(4)));
  return [
    for (final (q, f) in [(r(0, 1), (P3 p) => p), (r(0, 0), dessus), (r(-1, 1), gauche), (r(1, 1), droite), (r(0, 2), dessous), (r(0, 3), fond)])
      Morceau(page, _rectangle(q), [for (final o in _rectangle(q)) place(f(_p(o)))]),
  ];
}

Scene3 _plierDe(double t) {
  const haut = Offset(76, 38), c = 58.0;
  final u = _k(t, .15, .78, Curves.easeInOut);
  return (
    morceaux: _cubeEn(0, haut, c, u, (p) => p),
    vue: (centre: P3(105, _m(148.5, haut.dy + 1.5 * c, _k(t, .1, .7)), -c / 2 * u), x: -.5 * _k(t, .15, .5), y: _m(0, .7, _k(t, .1, .55)) + _k(t, .7, 1, Curves.easeInOutCubic) * 2 * pi, z: 0, rayon: _m(165, 62, _k(t, .1, .85))),
    chutes: 1 - _k(t, .03, .15),
  );
}

List<List<Offset>> _faceCrenelee(double x, double y, double l, double h, int n) {
  final pas = l / (2 * n);
  return [
    _rectangle(Rect.fromLTWH(x, y, l, h)),
    for (var i = 0; i < n; i++) _rectangle(Rect.fromLTWH(x + (2 * i + .5) * pas, y - 6, pas, 6)),
  ];
}

Scene3 _construireChateau(double t) {
  const c = 22.0, h = 88.0;
  const coins = [Offset(7, 38), Offset(107, 38), Offset(7, 160), Offset(107, 160)], murs = [Offset(18, 38), Offset(118, 38), Offset(18, 106), Offset(118, 106)];
  const places = [P3(-59, -44, -37), P3(37, -44, -37), P3(-59, -44, 59), P3(37, -44, 59)];
  final m = <Morceau>[];
  for (var i = 0; i < 4; i++) {
    final o = coins[i], u = _k(t, .14 + i * .04, .42 + i * .04), v = _k(t, .4 + i * .04, .62 + i * .04, Curves.easeInOutBack);
    for (var f = 0; f < 4; f++) {
      for (final q in _faceCrenelee(o.dx + f * c, o.dy, c, h, 2)) {
        m.add(Morceau(0, q, [
          for (final p in q)
            () {
              var r = _p(p);
              for (var g = f; g > 0; g--) {
                r = r.autour(Offset(o.dx + g * c, o.dy + h), Offset(o.dx + g * c, o.dy), -u * pi / 2);
              }
              return r + (P3(places[i].x - o.dx, places[i].y - o.dy, places[i].z)) * v;
            }(),
        ]));
      }
    }
  }
  for (var i = 0; i < 4; i++) {
    final o = murs[i], v = _k(t, .56 + i * .05, .8 + i * .05, Curves.easeInOutCubic);
    final angle = const [0.0, pi, pi / 2, -pi / 2][i];
    final but = const [P3(0, 20, 48), P3(0, 20, -48), P3(48, 20, 0), P3(-48, 20, 0)][i];
    final milieu = o + const Offset(37, 24);
    for (final q in _faceCrenelee(o.dx, o.dy, 74, 48, 5)) {
      m.add(Morceau(1, q, [for (final p in q) (_p(p - milieu).tourY(angle * v)) + P3.entre(_p(milieu + _pageDroite), but, v)]));
    }
  }
  final z = _k(t, .35, .85);
  return (
    morceaux: m,
    vue: (centre: P3(_m(216, 0, z), _m(148.5, 4, z), 0), x: -.55 * _k(t, .3, .7), y: _m(0, -.6, _k(t, .3, .7)) + _k(t, .82, 1) * 1.1, z: 0, rayon: _m(262, 96, z)),
    chutes: 1 - _k(t, .03, .14),
  );
}

Scene3 _roulerVolcan(double t) {
  const o = Offset(105, 42), grand = 88.0, petit = 17.0, da = 2.94, ile = Offset(105, 218);
  final u = _k(t, .16, .6);
  // une feuille roulée ne s'étire jamais : l'angle du cône se resserre jusqu'à faire le tour complet
  final phi = _m(pi / 2, asin(da / (2 * pi)), u), s = sin(phi);
  final pose = _k(t, .58, .8, Curves.easeInOutCubic);
  const pied = grand * da / (2 * pi);
  final haut = sqrt(grand * grand - pied * pied);
  P3 place(double r, double th) => P3(o.dx - r * s * sin(th / s), o.dy + r * s * cos(th / s), -r * cos(phi)) + P3(0, (ile.dy - o.dy) * pose, haut * _k(t, .16, .62) + (pose < 1 ? 30 * sin(pose * pi) : 0));
  final m = <Morceau>[
    Morceau(0, [for (var i = 0; i < 48; i++) ile + Offset(cos(i * pi / 24), sin(i * pi / 24)) * (62 + 3.4 * sin(i * pi / 24 * 5) + 2.2 * cos(i * pi / 24 * 3))], [for (var i = 0; i < 48; i++) _p(ile + Offset(cos(i * pi / 24), sin(i * pi / 24)) * (62 + 3.4 * sin(i * pi / 24 * 5) + 2.2 * cos(i * pi / 24 * 3)), -1)]),
  ];
  const n = 26, rangs = 4;
  for (var i = 0; i < n; i++) {
    for (var j = 0; j < rangs; j++) {
      final a = -da / 2 + da * i / n, b = -da / 2 + da * (i + 1) / n, r0 = petit + (grand - petit) * j / rangs, r1 = petit + (grand - petit) * (j + 1) / rangs;
      final q = [(r0, a), (r0, b), (r1, b), (r1, a)];
      m.add(Morceau(0, [for (final (r, x) in q) o + Offset(-sin(x), cos(x)) * r], [for (final (r, x) in q) place(r, x)]));
    }
  }
  return (morceaux: m, vue: (centre: P3(105, _m(148.5, ile.dy, _k(t, .3, .8)), _k(t, .4, .8) * 26), x: _m(0, 1.12, _k(t, .12, .6)), y: 0, z: _k(t, .6, 1) * 1.4, rayon: _m(165, 74, _k(t, .3, .85))), chutes: 1 - _k(t, .03, .15));
}

List<Morceau> _anneau(int page, Offset o, double r0, double r1, double a0, double a1, P3 Function(Offset) place, [int n = 24, double ordre = 0]) => [
      for (var i = 0; i < n; i++)
        () {
          Offset q(double r, double a) => o + Offset(cos(a), sin(a)) * r;
          final a = _m(a0, a1, i / n), b = _m(a0, a1, (i + 1) / n);
          final f = [q(r0, a), q(r1, a), q(r1, b), if (r0 > 0) q(r0, b)];
          return Morceau(page, f, [for (final p in f) place(p)], ordre: ordre);
        }(),
    ];

Scene3 _tournerSaisons(double t) {
  const o = Offset(105, 152), r = 88.0;
  final pose = _k(t, .18, .5);
  // la roue s'arrête sur chaque saison
  var tour = 0.0;
  for (var i = 0; i < 4; i++) {
    tour += _k(t, .5 + i * .115, .5 + i * .115 + .09, Curves.easeInOutBack) * pi / 2;
  }
  P3 dessous(Offset p) => _p(p - o).tourZ(pi / 4 - tour) + _p(o + const Offset(111, 0) * pose);
  P3 dessus(Offset p) => _p(p - o, 1.5 + 60 * sin(pose * pi)) + _p(Offset.lerp(o + _pageDroite, o + const Offset(111, 0), pose)!);
  return (
    morceaux: [
      ..._anneau(0, o, 0, r, 0, 2 * pi, dessous, 40),
      ..._anneau(1, o, 0, r, -pi / 2 + .74, 1.5 * pi - .74, dessus, 32, 1),
      ..._anneau(1, o, 0, 11, -pi / 2 - .74, -pi / 2 + .74, dessus, 8, 1),
      ..._anneau(1, o, 80, r, -pi / 2 - .74, -pi / 2 + .74, dessus, 12, 1),
    ],
    vue: (centre: const P3(216, 152, 0), x: .35 * _k(t, .1, .4), y: _m(0, -.3, _k(t, .15, .5)) + .3 * _k(t, .85, 1), z: 0, rayon: _m(262, 98, _k(t, .15, .55))),
    chutes: 1 - _k(t, .03, .16),
  );
}

Scene3 _monterHorloge(double t) {
  const o = Offset(105, 146), r = 90.0;
  final m = _anneau(0, o, 0, r, 0, 2 * pi, _p, 48);
  void aiguille(Offset axe, double l, double e, double depart, double heure, double z) {
    final f = [axe + Offset(0, -e), axe + Offset(l - 14, -e * .7), axe + Offset(l - 14, -e * 1.5), axe + Offset(l, 0), axe + Offset(l - 14, e * 1.5), axe + Offset(l - 14, e * .7), axe + Offset(0, e), axe + Offset(-e * .7, e * .7), axe + Offset(-e, 0), axe + Offset(-e * .7, -e * .7)];
    final v = _k(t, depart, depart + .24);
    m.add(Morceau(1, f, [for (final p in f) _p(p - axe).tourZ(-pi / 2 * v + heure) + P3.entre(_p(axe + _pageDroite), _p(o), v) + P3(0, 0, z + 50 * sin(v * pi))], ordre: z));
  }

  // l'heure avance de midi jusqu'à dix heures dix
  final h = _k(t, .62, .96) * 10.1667;
  aiguille(const Offset(26, 46), 78, 7, .2, h % 1 * 2 * pi, 1.5);
  aiguille(const Offset(126, 46), 52, 8, .32, h / 12 * 2 * pi, 3);
  return (morceaux: m, vue: (centre: P3(_m(216, 105, _k(t, .2, .6)), _m(148.5, 146, _k(t, .2, .6)), 0), x: .4 * _k(t, .1, .4), y: _m(0, .35, _k(t, .2, .55)) - .35 * _k(t, .85, 1), z: 0, rayon: _m(262, 100, _k(t, .2, .62))), chutes: 1 - _k(t, .03, .16));
}

// ===================================================================================== Les jeux à découper

/// Fait glisser un rectangle de la feuille vers sa place sur la table ; [face] : 0 recto, 1 verso.
Morceau _carton(int page, Rect r, Offset but, double angle, double v, {double saut = 40, double retourne = 0, int? dos, double z = .5}) {
  final q = _rectangle(r);
  return Morceau(page, q, [for (final p in q) _p(p - r.center).tourY(retourne * pi).tourZ(angle * v) + P3.entre(_p(r.center + _sur(page)), _p(but), v) + P3(0, 0, z + saut * sin(v * pi) + (retourne > 0 && retourne < 1 ? 24 * sin(retourne * pi) : 0))], dos: dos);
}

Scene3 _etalerMemory(double t) {
  const c = 47.0, x0 = 11.0, y0 = 34.0;
  const tas = Offset(105, 150);
  final m = <Morceau>[];
  for (var i = 0; i < 20; i++) {
    final r = Rect.fromLTWH(x0 + (i % 4) * c, y0 + (i ~/ 4) * c, c, c);
    // les cartes se retournent, font un tas, puis se rangent ; deux jumelles se dévoilent
    final dos = _k(t, .16 + i * .008, .34 + i * .008), tasse = _k(t, .36 + i * .006, .52 + i * .006), range = _k(t, .56 + i * .008, .74 + i * .008, Curves.easeOutCubic);
    final paire = i == 0 || i == 11 ? _k(t, .84, .95, Curves.easeInOutBack) : 0.0;
    final place = Offset(105 + (i % 4 - 1.5) * 52, 150 + (i ~/ 4 - 2) * 52);
    final ou = Offset.lerp(Offset.lerp(r.center, tas, tasse), place, range)!;
    final q = _rectangle(r);
    final retourne = (dos - paire) * pi;
    m.add(Morceau(0, q, [for (final p in q) _p(p - r.center).tourY(retourne).tourZ((1 - range) * tasse * (i % 5 - 2) * .12) + _p(ou, 1 + tasse * (1 - range) * i * .9 + 26 * sin(((dos - paire) % 1) * pi))], dos: 1));
  }
  // les deux feuilles (recto et verso) d'abord, puis le jeu de près
  final z = _k(t, .05, .2);
  return (morceaux: m, vue: (centre: P3(_m(216, 105, z), 150, 0), x: .8 * _k(t, .1, .4), y: 0, z: _m(0, -.3, _k(t, .3, 1)), rayon: _m(262, 142, z)), chutes: 1 - _k(t, .03, .14));
}

Scene3 _alignerDominos(double t) {
  const l = 92.0, h = 40.0;
  // la grande boucle : douze dominos bout à bout, le long d'un cadre arrondi
  Offset boucle(double s) {
    const a = 206.0, b = 148.0;
    final x = 2 * pi * s;
    return Offset(105 + a * cos(x) * .98, 150 + b * sin(x) * 1.05);
  }

  final m = <Morceau>[];
  for (var i = 0; i < 12; i++) {
    final r = Rect.fromLTWH(12 + (i % 2) * (l + 2), 32 + (i ~/ 2) * (h + 2.5), l, h);
    final s = (i + .5) / 12, avant = boucle(s - .02), apres = boucle(s + .02);
    m.add(_carton(0, r, boucle(s), (apres - avant).direction, _k(t, .16 + i * .045, .38 + i * .045, Curves.easeInOutCubic), saut: 70, z: 1));
  }
  return (morceaux: m, vue: (centre: const P3(105, 150, 0), x: .75 * _k(t, .1, .5), y: 0, z: -.5 * _k(t, .4, 1), rayon: _m(160, 212, _k(t, .15, .6))), chutes: 1 - _k(t, .03, .14));
}

Scene3 _poserParcours(double t) {
  final m = <Morceau>[];
  const plateau = Rect.fromLTWH(8, 24, 194, 262);
  for (var i = 0; i < 6; i++) {
    for (var j = 0; j < 8; j++) {
      final q = _rectangle(Rect.fromLTWH(plateau.left + plateau.width * i / 6, plateau.top + plateau.height * j / 8, plateau.width / 6, plateau.height / 8));
      m.add(Morceau(0, q, [for (final p in q) _p(p)]));
    }
  }
  // quatre pions : deux faces en toit, debout sur le plateau, qui sautent de case en case
  const arrivees = [Offset(34, 232), Offset(86, 236), Offset(112, 200), Offset(60, 168)];
  for (var i = 0; i < 4; i++) {
    final x = 15.0 + i * 46, v = _k(t, .2 + i * .05, .48 + i * .05), pli = _k(t, .2 + i * .05, .4 + i * .05) * 1.34;
    final saute = 26 * sin(((t - .6 - i * .06) / .3).clamp(0.0, 1.0) * 3 * pi).abs(), pas = _k(t, .6 + i * .06, .9 + i * .06, Curves.linear) * 52;
    final but = arrivees[i] + Offset(i.isEven ? pas : -pas * .5, 0);
    for (final (y, s) in const [(88.0, 1.0), (46.0, -1.0)]) {
      final q = _rectangle(Rect.fromLTWH(x, y, 34, 42));
      m.add(Morceau(1, q, [
        for (final p in q)
          () {
            // la distance à l'arête du haut ; la face devant descend vers nous, l'autre derrière
            final d = (p.dy - 88) * s;
            final debout = P3(p.dx - x - 17, s * d * cos(pli), 42 * sin(pli) - d * sin(pli));
            return P3.entre(P3(x + 17 + _pageDroite.dx, 88, 0), _p(but), v) + debout + P3(0, 0, 50 * sin(v * pi) + saute + .8);
          }(),
      ]));
    }
  }
  final v = _k(t, .4, .66), roule = _k(t, .5, .8, Curves.easeOutCubic);
  m.addAll(_cubeEn(1, const Offset(90, 158), 30, _k(t, .18, .5, Curves.easeInOut), (p) {
    final q = (p - const P3(105, 203, -15)).tourX(roule * 2 * pi).tourZ(roule * 2.6);
    return q + P3.entre(P3(105 + _pageDroite.dx, 203, -15), const P3(150, 262, 16), v) + P3(0, 0, 70 * sin(v * pi));
  }));
  return (morceaux: m, vue: (centre: P3(_m(216, 105, _k(t, .2, .6)), 158, 10), x: _m(0, .98, _k(t, .12, .5)), y: 0, z: -.42 * _k(t, .4, 1), rayon: _m(262, 158, _k(t, .2, .65))), chutes: 1 - _k(t, .03, .16));
}

/// Le bord d'une pièce de puzzle, comme sur la feuille.
List<Offset> _bouton(Offset a, Offset b, double sens) {
  final v = b - a, n = Offset(-v.dy, v.dx) / v.distance * sens;
  Offset q(double t, double d) => a + v * t + n * d;
  final courbes = [
    [a, q(.25, 0), q(.46, -3), q(.41, 5)],
    [q(.41, 5), q(.31, 13), q(.69, 13), q(.59, 5)],
    [q(.59, 5), q(.54, -3), q(.75, 0), b],
  ];
  return [
    for (final c in courbes)
      for (var i = 0; i < 7; i++)
        () {
          final t = i / 7, u = 1 - t;
          return c[0] * (u * u * u) + c[1] * (3 * u * u * t) + c[2] * (3 * u * t * t) + c[3] * (t * t * t);
        }(),
  ];
}

final _pieces = () {
  const x0 = 15.0, y0 = 28.0, l = 60.0, h = 64.0;
  Offset o(int x, int y) => Offset(x0 + x * l, y0 + y * h);
  List<Offset> debout(int x, int y) => x == 0 || x == 3 ? [o(x, y)] : _bouton(o(x, y), o(x, y + 1), (x + y).isEven ? 1 : -1);
  List<Offset> couche(int x, int y) => y == 0 || y == 4 ? [o(x, y)] : _bouton(o(x, y), o(x + 1, y), (x + y).isEven ? -1 : 1);
  List<Offset> envers(List<Offset> p, Offset fin) => [fin, ...p.reversed.take(p.length - 1)];
  return [
    for (var y = 0; y < 4; y++)
      for (var x = 0; x < 3; x++)
        () {
          final c = [...couche(x, y), ...debout(x + 1, y), ...envers(couche(x, y + 1), o(x + 1, y + 1)), ...envers(debout(x, y), o(x, y + 1))];
          return (contour: c, triangles: enTriangles(c), centre: o(x, y) + const Offset(l / 2, h / 2));
        }(),
  ];
}();

Scene3 _assemblerPuzzle(double t) {
  final m = <Morceau>[];
  const milieu = Offset(105, 156);
  for (final (i, p) in _pieces.indexed) {
    final part = _k(t, .16 + i * .008, .36 + i * .008, Curves.easeOutCubic), revient = _k(t, .44 + (i * 5 % 12) * .032, .56 + (i * 5 % 12) * .032, Curves.easeInOutBack), v = part * (1 - revient);
    final d = p.centre - milieu, loin = d * .85 + Offset(18 * sin(i * 2.4), 18 * cos(i * 1.7));
    m.add(Morceau(0, p.contour, [for (final q in p.contour) _p(q - p.centre).tourZ(v * (i.isEven ? .9 : -.8)) + _p(p.centre + loin * v, .6 + 22 * v)], triangles: p.triangles));
  }
  // la carte est couchée sur la feuille : on la remet à l'endroit
  return (morceaux: m, vue: (centre: _p(milieu), x: .62 * _k(t, .1, .4), y: 0, z: -pi / 2 * _k(t, .1, .5), rayon: _m(165, 176, _k(t, .1, .3)) - 40 * _k(t, .6, .95)), chutes: 1 - _k(t, .03, .14));
}

// ===================================================================================== Les modèles

/// Une boîte ouverte : quatre murs qui se relèvent autour du fond.
List<Morceau> _bac(int page, Offset o, double u, Offset but, double v) {
  final f = Rect.fromCenter(center: o, width: boiteL, height: boiteH), h = f.inflate(boiteMur), a = u * pi / 2;
  // les murs montent vers nous : l'intérieur est blanc, l'extérieur est imprimé (la boîte est retournée pendant le pliage)
  P3 place(P3 p) => p + _p(but * v - o * v) + P3(0, 0, .4 + 30 * sin(v * pi));
  return [
    for (final (r, c, d) in [
      (f, null, 0.0),
      (Rect.fromLTRB(f.left, h.top, f.right, f.top), (f.topRight, f.topLeft), 1.0),
      (Rect.fromLTRB(f.left, f.bottom, f.right, h.bottom), (f.bottomLeft, f.bottomRight), 1.0),
      (Rect.fromLTRB(h.left, f.top, f.left, f.bottom), (f.topLeft, f.bottomLeft), 1.0),
      (Rect.fromLTRB(f.right, f.top, h.right, f.bottom), (f.bottomRight, f.topRight), 1.0),
    ])
      Morceau(page, _rectangle(r), [for (final q in _rectangle(r)) place(c == null ? _p(q) : _p(q).autour(c.$1, c.$2, d * a))], dosImprime: true),
  ];
}

Scene3 _trier(Kit k, double t) {
  final b = boites(k), n = b.fold(0, (s, x) => s + x.$2.length), ordre = melange(n), cases = cartesTri(n);
  final range = [for (final (i, x) in b.indexed) for (final _ in x.$2) i];
  final m = <Morceau>[];
  Offset bac(int i) => b.length < 3 ? Offset(58 + i * 94.0, 190) : (b.length == 3 ? Offset(12 + i * 93.0, 190) : Offset(i.isEven ? 58 : 152, 158 + (i ~/ 2) * 84.0));
  final monte = _k(t, .16, .4), va = _k(t, .34, .5);
  for (var i = 0; i < b.length; i++) {
    final o = boiteCentre(i, b.length);
    m.addAll(_bac(1, o, monte, Offset.lerp(o + _pageDroite, bac(i), va)!, 1));
  }
  final compte = List<int>.filled(b.length, 0);
  for (var i = 0; i < n; i++) {
    final r = cases[i], c = range[ordre[i]], rang = compte[c]++;
    final tas = _k(t, .3 + i * .002, .46 + i * .002), v = _k(t, .5 + i * .42 / n, .5 + i * .42 / n + .08, Curves.easeInOut);
    final pile = Offset(105, 60);
    final but = bac(c) + Offset((rang % 3 - 1) * 5.0, (rang % 2) * 4.0 - 2);
    final q = _rectangle(r);
    m.add(Morceau(0, q, [
      for (final p in q)
        _p((p - r.center) * (1 - .12 * v)).tourZ(tas * (1 - v) * ((i % 5) - 2) * .06 + v * (rang % 3 - 1) * .14) + _p(Offset.lerp(Offset.lerp(r.center, pile, tas)!, but, v)!, 1 + tas * (1 - v) * (n - i) * .5 + v * (2 + rang * 1.0) + 58 * sin(v * pi)),
    ]));
  }
  return (morceaux: m, vue: (centre: P3(_m(216, 105, va), _m(148, 142, va), 0), x: _m(0, .82, _k(t, .12, .5)), y: 0, z: _m(0, -.22, _k(t, .4, 1)), rayon: _m(262, b.length == 3 ? 168 : 150, va)), chutes: 1 - _k(t, .03, .14));
}

Scene3 _deplierFrise(Kit k, double t) {
  final n = k.lignes.length, ordre = melange(n, n + k.id.length), cases = cartesFrise(n), panneaux = panneauxFrise(n);
  final m = <Morceau>[];
  final u = _k(t, .2, .42), debout = _k(t, .3, .5), a = .62 * u;
  final large = 46 * cos(a), x0 = 105 - n * large / 2;
  // l'accordéon : un pli devant, un pli derrière
  P3 frise(int i, double x, double y) => P3(x0 + i * large + (x) * cos(a), 0, (i.isEven ? x : 46 - x) * sin(a)) + P3(0, (y - 42) + 175, 0);
  for (var i = 0; i < n; i++) {
    final r = panneaux[i], q = _rectangle(r);
    m.add(Morceau(1, q, [for (final p in q) P3.entre(_p(p + _pageDroite), frise(i, p.dx - r.left, p.dy - r.top), debout)], ordre: i.toDouble()));
  }
  for (var i = 0; i < n; i++) {
    final r = cases[i], place = ordre[i];
    final melee = _k(t, .4 + i * .008, .54 + i * .008), va = _k(t, .56 + place * .036, .68 + place * .036, Curves.easeInOutBack);
    final q = _rectangle(r);
    final flotte = Offset(105 + (i - (n - 1) / 2) * min(46, 300 / n), 62 + (i.isEven ? 0 : 16));
    m.add(Morceau(0, q, [
      for (final p in q)
        P3.entre(
          _p((p - r.center) * (1 - .1 * melee)).tourZ(melee * (i.isEven ? .1 : -.12)) + _p(Offset.lerp(r.center, flotte, melee)!, .8 + 40 * melee),
          // un peu devant le panneau, à sa taille
          frise(place, 3 + (p.dx - r.left) * .85, 20 + (p.dy - r.top) * .88) + const P3(0, 0, 1.6),
          va,
        ),
    ], ordre: va > .97 ? place + .5 : 100.0 + i));
  }
  final z = _k(t, .3, .55);
  return (morceaux: m, vue: (centre: P3(_m(216, 105, z), _m(148, 135, z), 0), x: -.22 * z, y: _m(0, -.35, _k(t, .3, .6)) + .6 * _k(t, .84, 1), z: 0, rayon: _m(262, max(118, n * 21.0), z)), chutes: 1 - _k(t, .03, .14));
}

Scene3 _poserQuestions(double t) {
  final cases = grille(12, 3, 62, 62), m = <Morceau>[];
  for (final (i, r) in cases.indexed) {
    final tas = _k(t, .2 + i * .01, .4 + i * .01), sort = _k(t, .5 + i * .03, .64 + i * .03, Curves.easeOutCubic), voit = i % 3 == 1 ? _k(t, .8 + i * .01, .92 + i * .005, Curves.easeInOutBack) : 0.0;
    final eventail = (i - 5.5) * .15, but = Offset(105 + sin(eventail) * 190, 330 - cos(eventail) * 190 - (voit * 26));
    final q = _rectangle(r);
    m.add(Morceau(0, q, [for (final p in q) _p(p - r.center).tourY(voit * pi).tourZ(eventail * sort) + _p(Offset.lerp(Offset.lerp(r.center, const Offset(105, 160), tas)!, but, sort)!, 1 + tas * (sort > 0 ? 1 : 12 - i) * .8 + i * .7 * sort + 34 * sin(voit * pi))], dos: 1));
  }
  return (morceaux: m, vue: (centre: P3(105, _m(158, 168, _k(t, .4, .7)), 0), x: .42 * _k(t, .1, .5), y: 0, z: 0, rayon: _m(160, 188, _k(t, .4, .7))), chutes: 1 - _k(t, .03, .14));
}

Scene3 _tournerRoue(double t) {
  const o = Offset(105, 152), r = 88.0;
  final pose = _k(t, .18, .5);
  var tour = 0.0;
  for (var i = 0; i < 5; i++) {
    tour += _k(t, .5 + i * .095, .5 + i * .095 + .075, Curves.easeInOutBack) * pi / 4;
  }
  P3 dessous(Offset p) => _p(p - o).tourZ(-tour) + _p(o + const Offset(111, 0) * pose);
  P3 dessus(Offset p) => _p(p - o, 1.5 + 60 * sin(pose * pi)) + _p(Offset.lerp(o + _pageDroite, o + const Offset(111, 0), pose)!);
  const h = -pi / 2, b = pi / 2;
  return (
    morceaux: [
      ..._anneau(0, o, 0, r, 0, 2 * pi, dessous, 48),
      // le disque du dessus, moins ses deux fenêtres
      ..._anneau(1, o, 0, r, h + .36, b - .5, dessus, 20, 1),
      ..._anneau(1, o, 0, r, b + .5, h + 2 * pi - .36, dessus, 20, 1),
      ..._anneau(1, o, 0, 47, h - .36, h + .36, dessus, 6, 1),
      ..._anneau(1, o, 83, r, h - .36, h + .36, dessus, 6, 1),
      ..._anneau(1, o, 0, 19, b - .5, b + .5, dessus, 6, 1),
      ..._anneau(1, o, 42, r, b - .5, b + .5, dessus, 6, 1),
    ],
    vue: (centre: const P3(216, 152, 0), x: .35 * _k(t, .1, .4), y: _m(0, -.3, _k(t, .15, .5)) + .3 * _k(t, .85, 1), z: 0, rayon: _m(262, 98, _k(t, .15, .55))),
    chutes: 1 - _k(t, .03, .16),
  );
}

Scene3 _dresserMarionnettes(double t) {
  final m = <Morceau>[];
  for (var i = 0; i < 6; i++) {
    final r = marionnette(i), u = _k(t, .18 + i * .04, .44 + i * .04), va = _k(t, .4 + i * .035, .64 + i * .035, Curves.easeInOutCubic), a = u * 1.36;
    final saut = 16 * sin(((t - .72 - i * .035) / .1).clamp(0.0, 1.0) * pi);
    final but = Offset(105 + (i % 3 - 1) * 74.0 + (i ~/ 3) * 18 - 9, 118 + (i ~/ 3) * 66.0);
    final arete = r.top + 63;
    for (final (y0, y1, s) in [(63.0, 114.0, 1.0), (12.0, 63.0, -1.0)]) {
      final q = _rectangle(Rect.fromLTRB(r.left, r.top + y0, r.right, r.top + y1));
      m.add(Morceau(0, q, [for (final p in q) () {
        final d = (p.dy - arete) * s;
        return P3(p.dx - r.center.dx, s * d * cos(a), 51 * sin(a) - d * sin(a)) + P3.entre(P3(r.center.dx, arete, 0), _p(but), va) + P3(0, 0, .8 + 40 * sin(va * pi) + saut);
      }()]));
    }
  }
  return (morceaux: m, vue: (centre: P3(105, _m(158, 150, _k(t, .4, .7)), _m(0, 14, _k(t, .4, .7))), x: 1.02 * _k(t, .12, .5), y: 0, z: -.3 * _k(t, .4, .7) + .6 * _k(t, .7, 1), rayon: _m(160, 128, _k(t, .35, .7))), chutes: 1 - _k(t, .03, .14));
}

Scene3 _batirMaison(double t) {
  const c = maisonC, h = maisonH, o = maisonO;
  final u = _k(t, .16, .44), leve = _k(t, .3, .54), pose = _k(t, .56, .86);
  final m = <Morceau>[];
  P3 mur(int i, Offset p) {
    var r = _p(p);
    for (var g = i; g > 0; g--) {
      r = r.autour(Offset(o.dx + g * c, o.dy + h), Offset(o.dx + g * c, o.dy), -u * pi / 2);
    }
    // la maison au centre, le bas en bas
    return r + P3(-(o.dx + c / 2), -(o.dy + h), c / 2) * leve;
  }

  for (var i = 0; i < 4; i++) {
    final r = Rect.fromLTWH(o.dx + i * c, o.dy, c, h);
    final q = i.isEven ? [r.bottomLeft, r.topLeft, Offset(r.center.dx, r.top - maisonP), r.topRight, r.bottomRight] : [r.bottomLeft, r.topLeft, r.topRight, r.bottomRight];
    m.add(Morceau(0, q, [for (final p in q) mur(i, p)]));
  }
  // le toit : le faîte va de l'avant vers l'arrière, une pente de chaque côté
  final toit = toitMaison, pente = atan2(maisonP, c / 2);
  for (final s in const [-1.0, 1.0]) {
    final q = _rectangle(s < 0 ? Rect.fromLTRB(toit.left, toit.top, toit.right, toit.center.dy) : Rect.fromLTRB(toit.left, toit.center.dy, toit.right, toit.bottom));
    m.add(Morceau(0, q, [
      for (final p in q)
        () {
          final d = (p.dy - toit.center.dy).abs(), l = p.dx - toit.center.dx;
          final but = P3(s * d * cos(pente), -h - maisonP - 1 + d * sin(pente), -s * l * s);
          final a = P3(p.dx, p.dy, 0) + const P3(-(11 + 22.5), -122, 22.5) * leve;
          return P3.entre(a, but, pose) + P3(0, -26 * sin(pose * pi), 34 * sin(pose * pi));
        }(),
    ]));
  }
  return (morceaux: m, vue: (centre: P3(_m(105, 0, leve), _m(148, -36, leve), 0), x: -.42 * _k(t, .2, .5), y: _m(0, -.62, _k(t, .2, .5)) + 1.25 * _k(t, .84, 1), z: 0, rayon: _m(160, 66, _k(t, .2, .6))), chutes: 1 - _k(t, .03, .14));
}

List<Morceau> _pyramideEn(int page, double u, P3 Function(P3) place) {
  const b = pyramideBase;
  // l'angle pour que les quatre pointes se touchent
  final a = u * (pi - acos((b.width / 2) / pyramidePente));
  final faces = [
    (b.topLeft, b.topRight, Offset(b.center.dx, b.top - pyramidePente)),
    (b.topRight, b.bottomRight, Offset(b.right + pyramidePente, b.center.dy)),
    (b.bottomRight, b.bottomLeft, Offset(b.center.dx, b.bottom + pyramidePente)),
    (b.bottomLeft, b.topLeft, Offset(b.left - pyramidePente, b.center.dy)),
  ];
  return [
    Morceau(page, _rectangle(b), [for (final p in _rectangle(b)) place(_p(p))]),
    for (final (x, y, z) in faces) Morceau(page, [x, y, z], [place(_p(x)), place(_p(y)), place(_p(z).autour(x, y, a))]),
  ];
}

Scene3 _dresserPyramide(double t) {
  final u = _k(t, .18, .74), r = _k(t, .3, .8);
  // on plie vers l'arrière, puis on retourne : la pointe monte
  P3 place(P3 p) => (p - const P3(105, 157, 0)).tourX(_m(0, -pi / 2, r)).tourY(.55 * r + 1.6 * _k(t, .8, 1)) + const P3(105, 157, 0);
  return (morceaux: _pyramideEn(0, u, place), vue: (centre: P3(105, _m(148, 138, r), 0), x: -.36 * r, y: 0, z: 0, rayon: _m(160, 66, _k(t, .2, .8))), chutes: 1 - _k(t, .03, .15));
}

Scene3 _monterSolides(double t) {
  const haut = Offset(76, 38), c = 58.0;
  final u = _k(t, .16, .62, Curves.easeInOut), v = _k(t, .3, .74), va = _k(t, .4, .8), spin = _k(t, .72, 1) * pi / 2;
  final m = [
    ..._cubeEn(0, haut, c, u, (p) => P3.entre(p, (p - const P3(105, 125, -29)).tourY(.6 * va + spin) + const P3(168, 150, 0), va)),
    ..._pyramideEn(1, v, (p) => P3.entre(p + _p(_pageDroite), (p - const P3(105, 157, 0)).tourX(-pi / 2).tourY(.5 + spin) + const P3(272, 176, 0), va)),
  ];
  return (morceaux: m, vue: (centre: P3(216, _m(148, 150, va), 0), x: -.3 * va, y: 0, z: 0, rayon: _m(262, 122, va)), chutes: 1 - _k(t, .03, .15));
}

Scene3 _monterTour(Kit k, double t) {
  final u = _k(t, .16, .46), v = _k(t, .44, .64), pose = _k(t, .62, .84), leve = _k(t, .3, .6);
  const n = 30;
  final m = <Morceau>[];
  // le rectangle se roule sans s'étirer : sa courbure augmente jusqu'au tour complet
  P3 rouler(double x, double y) {
    final l = x - tube.center.dx;
    if (u < .001) return P3(tube.center.dx + l, y, 0);
    final r = tube.width / (2 * pi * u), a = l / r;
    return P3(tube.center.dx + r * sin(a), y, r * cos(a) - r * (1 - 0) + 0) + P3(0, 0, r * (1 - 1.0));
  }

  const rayon = 180 / (2 * pi);
  P3 place(P3 p) => p + P3(-tube.center.dx, -tube.center.dy, rayon) * leve;
  for (var i = 0; i < n; i++) {
    final a = tube.left + tube.width * i / n, b = tube.left + tube.width * (i + 1) / n;
    final q = [Offset(a, tube.top), Offset(b, tube.top), Offset(b, tube.bottom), Offset(a, tube.bottom)];
    m.add(Morceau(0, q, [for (final p in q) place(rouler(p.dx, p.dy))]));
  }
  // le chapeau : un demi-disque roulé en cône
  final phi = _m(pi / 2, asin(.5), v), s = sin(phi);
  P3 cone(double r, double th) {
    final local = P3(r * s * sin(th / s), r * cos(phi), r * s * cos(th / s));
    final plat = P3(coneO.dx + r * sin(th), coneO.dy + r * cos(th), 0) + P3(-tube.center.dx, -tube.center.dy, rayon) * leve;
    final but = local + const P3(0, -59 - 60 * .866 + 4, 0);
    final libre = P3.entre(plat, local + P3(coneO.dx - tube.center.dx, 60, 40), v);
    return P3.entre(libre, but, pose);
  }

  for (var i = 0; i < 24; i++) {
    final a = -pi / 2 + pi * i / 24, b = -pi / 2 + pi * (i + 1) / 24;
    final f = [coneO, coneO + Offset(sin(a), cos(a)) * coneR, coneO + Offset(sin(b), cos(b)) * coneR];
    m.add(Morceau(0, f, [cone(0, a), cone(coneR, a), cone(coneR, b)]));
  }
  if (k.modele == 'fusee') {
    for (var i = 0; i < 4; i++) {
      final o = Offset(146 + (i % 2) * 26, 172 + (i ~/ 2) * 44), va = _k(t, .66 + i * .03, .84 + i * .03), a = i * pi / 2 + pi / 4;
      final f = [o, o + const Offset(20, 26), o + const Offset(20, 38), o + const Offset(0, 30)];
      m.add(Morceau(0, f, [for (final p in f) P3.entre(_p(p) + P3(-tube.center.dx, -tube.center.dy, rayon) * leve, P3(sin(a) * (rayon + p.dx - o.dx), 30 + p.dy - o.dy, cos(a) * (rayon + p.dx - o.dx)), va)], dosImprime: true));
    }
  } else {
    const o = Offset(166, 204);
    m.addAll(_anneau(0, o, 0, 27, 0, 2 * pi, (p) => P3.entre(_p(p) + P3(-tube.center.dx, -tube.center.dy, rayon) * leve, P3((p.dx - o.dx) * 1.0, 60, (p.dy - o.dy) * 1.0), pose), 24, -1e6));
  }
  final decolle = k.modele == 'fusee' ? _k(t, .9, 1, Curves.easeInQuad) * 14 : 0.0;
  return (morceaux: m, vue: (centre: P3(_m(105, 0, leve), _m(148, -24 + decolle, leve), 0), x: -.2 * leve, y: _k(t, .3, 1) * 2 * pi * _k(t, .6, .62), z: 0, rayon: _m(160, 92, _k(t, .3, .7))), chutes: 1 - _k(t, .03, .14));
}

Scene3 _monterTrain(double t) {
  final m = <Morceau>[], va = _k(t, .5, .72), roule = _k(t, .74, 1, Curves.easeInOut) * 26;
  for (final (i, o) in wagonsO.indexed) {
    final u = _k(t, .16 + i * .05, .56 + i * .05, Curves.easeInOut), centre = P3(o.dx + wagonC / 2, o.dy + 1.5 * wagonC, -wagonC / 2);
    m.addAll(_cubeEn(0, o, wagonC, u, (p) => P3.entre(p, (p - centre).tourY(0) + P3(105 + (i - 1) * 40.0 + roule - 13, 150 + (i == 1 ? 1.5 : 1.5) * sin(t * 60 + i), 0), va)));
  }
  return (morceaux: m, vue: (centre: P3(105, _m(148, 148, va), 0), x: -.42 * _k(t, .2, .5), y: -.5 * _k(t, .2, .6), z: 0, rayon: _m(160, 82, va)), chutes: 1 - _k(t, .03, .15));
}

Scene3 _engrener(double t) {
  final va = _k(t, .22, .5), tour = _k(t, .52, 1, Curves.easeInOut) * 1.5 * pi;
  const a = Offset(70, 150), b = Offset(162, 150);
  List<Morceau> roue(Offset o, int n, double r, Offset but, double angle) {
    P3 place(Offset p) => _p(p - o).tourZ(angle) + _p(Offset.lerp(o, but, va)!, 1);
    final bord = roueDentee(o, n, r);
    return [for (var i = 0; i < bord.length; i++) Morceau(0, [o, bord[i], bord[(i + 1) % bord.length]], [place(o), place(bord[i]), place(bord[(i + 1) % bord.length])], ordre: 0)];
  }

  // dix dents pour vingt : la petite tourne deux fois plus vite, et dans l'autre sens
  return (morceaux: [...roue(grandeRoue, 20, 60, a, tour), ...roue(petiteRoue, 10, 30, b, pi / 10 * va - 2 * tour)], vue: (centre: P3(105, _m(148, 150, va), 0), x: .5 * _k(t, .1, .5), y: 0, z: 0, rayon: _m(160, 104, va)), chutes: 1 - _k(t, .03, .15));
}

Scene3 _jouerTangram(double t) {
  final m = <Morceau>[];
  const milieu = Offset(105, 130);
  for (final (i, f) in piecesTangram.indexed) {
    final q = [for (final x in f) tangramO + x * tangramC], c = q.reduce((a, b) => a + b) / q.length.toDouble();
    final part = _k(t, .16 + i * .01, .4 + i * .01, Curves.easeOutCubic), revient = _k(t, .52 + i * .045, .66 + i * .045, Curves.easeInOutBack), v = part * (1 - revient);
    final d = c - milieu;
    m.add(Morceau(0, q, [for (final p in q) _p(p - c).tourZ(v * (i.isEven ? 1.4 : -1.1)) + _p(c + (d * .9 + Offset(14 * sin(i * 2.1), 12 * cos(i * 1.3))) * v, .8 + 26 * v)]));
  }
  return (morceaux: m, vue: (centre: _p(milieu), x: .55 * _k(t, .1, .4), y: 0, z: -.3 * _k(t, .3, .7) + .3 * _k(t, .86, 1), rayon: _m(160, 150, _k(t, .1, .4)) - 26 * _k(t, .7, 1)), chutes: 1 - _k(t, .03, .14));
}

Scene3 _plierSymetrie(double t) {
  final m = <Morceau>[];
  for (var i = 0; i < 4; i++) {
    final r = casesSymetrie(i), o = r.center, plie = _k(t, .16 + i * .03, .4 + i * .03), coupe = _k(t, .5, .58), ouvre = _k(t, .64 + i * .06, .82 + i * .06, Curves.easeOutBack), a = (plie - ouvre) * (pi - .05) + ouvre * .22;
    if (coupe < 1) {
      for (final s in const [-1.0, 1.0]) {
        final q = _rectangle(s < 0 ? Rect.fromLTRB(r.left, r.top, o.dx, r.bottom) : Rect.fromLTRB(o.dx, r.top, r.right, r.bottom));
        m.add(Morceau(0, q, [for (final p in q) s < 0 ? _p(p, .5).autour(Offset(o.dx, r.top), Offset(o.dx, r.bottom), a * (1 - coupe * .0)) : _p(p)], ordre: s < 0 ? 1 : 0));
      }
    } else {
      final f = [for (final x in _demi(i)) o + x], tri = enTriangles(f);
      m.add(Morceau(0, f, [for (final p in f) _p(p)], triangles: tri, ordre: 0));
      final g = [for (final x in _demi(i)) o + Offset(-x.dx, x.dy)];
      m.add(Morceau(0, g, [for (final p in g) _p(p, .5).autour(Offset(o.dx, r.top), Offset(o.dx, r.bottom), a)], triangles: enTriangles(g), ordre: 1));
    }
  }
  return (morceaux: m, vue: (centre: const P3(105, 152, 0), x: .4 * _k(t, .1, .4), y: _m(0, -.25, _k(t, .1, .4)) + .5 * _k(t, .7, 1), z: 0, rayon: _m(160, 132, _k(t, .1, .5))), chutes: 1 - _k(t, .03, .12));
}

List<Offset> _demi(int i) => contourDemi(i);

Scene3 _ouvrirMagasin(double t) {
  final m = <Morceau>[];
  for (final (i, r) in grille(6, 2, 92, 76, y0: 36).indexed) {
    final v = _k(t, .46 + i * .03, .66 + i * .03), q = _rectangle(r), but = Offset(105 + (i % 3 - 1) * 84.0, 40 + (i ~/ 3) * 70.0);
    m.add(Morceau(1, q, [for (final p in q) _p((p - r.center) * (1 - .14 * v)).tourX(-.9 * v) + P3.entre(_p(r.center + _pageDroite), _p(but, 28), v) + P3(0, 0, 40 * sin(v * pi))]));
  }
  for (final (i, r) in billets().indexed) {
    final v = _k(t, .18 + i * .006, .42 + i * .006), paie = i % 5 == 2 ? _k(t, .74 + i * .006, .9 + i * .003, Curves.easeInOut) : 0.0;
    final but = i < 8 ? Offset(26 + (i % 4) * 26.0 - 20, 212 + (i ~/ 4) * 34.0) : Offset(148 + ((i - 8) % 6) * 17.0, 196 + ((i - 8) ~/ 6) * 19.0), vers = Offset(105 + (i % 3 - 1) * 84.0, 128);
    final ou = Offset.lerp(Offset.lerp(r.center, but, v)!, vers, paie)!, rond = i >= 8;
    P3 place(Offset p) => _p((p - r.center) * (1 - .1 * v)).tourZ(v * ((i % 5) - 2) * .1) + _p(ou, 1 + (i % 4) * .5 + 34 * sin(v * pi) + 34 * sin(paie * pi));
    if (rond) {
      final f = [for (var a = 0; a < 18; a++) r.center + Offset(cos(a * pi / 9), sin(a * pi / 9)) * 10];
      m.add(Morceau(0, f, [for (final p in f) place(p)]));
    } else {
      final q = _rectangle(r);
      m.add(Morceau(0, q, [for (final p in q) place(p)]));
    }
  }
  final z = _k(t, .4, .7);
  return (morceaux: m, vue: (centre: P3(_m(216, 105, z), _m(148, 138, z), 0), x: .74 * _k(t, .1, .5), y: 0, z: -.16 * _k(t, .5, 1), rayon: _m(262, 150, z)), chutes: 1 - _k(t, .03, .14));
}

List<Morceau> _plateau(Rect r) => [
      for (var i = 0; i < 6; i++)
        for (var j = 0; j < 6; j++)
          () {
            final q = _rectangle(Rect.fromLTWH(r.left + r.width * i / 6, r.top + r.height * j / 6, r.width / 6, r.height / 6));
            return Morceau(0, q, [for (final p in q) _p(p)], ordre: -1e6);
          }(),
    ];

Morceau _jeton(Offset o, double r, Offset but, double v, double k) {
  final f = [for (var a = 0; a < 20; a++) o + Offset(cos(a * pi / 10), sin(a * pi / 10)) * r];
  return Morceau(1, f, [for (final p in f) _p((p - o) * k) + _p(Offset.lerp(o + _pageDroite, but, v)!, 1.2 + 46 * sin(v * pi))]);
}

Scene3 _poserJetons(Kit k, double t) {
  final etoiles = k.lignes.first == 'étoile', m = _plateau(const Rect.fromLTWH(8, 30, 194, 200)), z = _k(t, .2, .6);
  final cases = grille(etoiles ? 21 : 16, etoiles ? 6 : 4, etoiles ? 30 : 42, etoiles ? 30 : 42, y0: 40);
  // une grille juste : chaque fruit une fois par ligne, par colonne et par carré
  const grillage = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0];
  final pris = List.filled(4, 0);
  for (final (i, r) in cases.indexed) {
    final Offset but;
    if (etoiles) {
      but = jetonEtoile(i);
    } else {
      final f = i % 4, n = pris[f]++, c = [for (var x = 0; x < 16; x++) if (grillage[x] == f) x][n];
      but = Offset(45 + (c % 4) * 40, 66 + (c ~/ 4) * 40);
    }
    m.add(_jeton(r.center, etoiles ? 11 : 18, but, _k(t, .24 + i * .6 / cases.length, .36 + i * .6 / cases.length, Curves.easeInOut), etoiles ? 1 : .94));
  }
  return (morceaux: m, vue: (centre: P3(_m(216, 105, z), _m(148, 132, z), 0), x: .72 * _k(t, .1, .5), y: 0, z: -.35 * _k(t, .4, 1), rayon: _m(262, 128, z)), chutes: 1 - _k(t, .03, .16));
}

Scene3 _poserEchecs(double t) {
  final m = _plateau(const Rect.fromLTWH(7, 34, 196, 196)), z = _k(t, .2, .6);
  for (final (i, r) in jetons(32).indexed) {
    final blanc = i < 16, x = i % 8, y = blanc ? (i % 16 < 8 ? 7 : 6) : (i % 16 < 8 ? 0 : 1);
    final joue = i == 12 ? _k(t, .88, .96) * 46 : 0.0;
    m.add(_jeton(r.center, 10, Offset(13 + 23 * (x + .5), 40 + 23 * (y + .5) - joue), _k(t, .22 + i * .018, .34 + i * .018, Curves.easeInOut), 1));
  }
  return (morceaux: m, vue: (centre: P3(_m(216, 105, z), _m(148, 134, z), 0), x: .8 * _k(t, .1, .5), y: 0, z: -.4 * _k(t, .4, 1), rayon: _m(262, 126, z)), chutes: 1 - _k(t, .03, .16));
}

/// La scène d'un kit à l'instant [t], de la feuille imprimée (0) à l'objet fini (1).
Scene3 sceneDuKit(Kit k, double t) => switch (k.modele) {
      'tri' => _trier(k, t),
      'ordre' => _deplierFrise(k, t),
      'paires' || 'drapeaux' => _etalerMemory(t),
      'eclair' => _poserQuestions(t),
      'roue' => _tournerRoue(t),
      'boite' || 'coffre' => _plierDe(t),
      'parcours' || 'labyrinthe' => _poserParcours(t),
      'marionnettes' => _dresserMarionnettes(t),
      'maison' || 'temple' => _batirMaison(t),
      'pyramide' => _dresserPyramide(t),
      'solides' => _monterSolides(t),
      'fusee' || 'phare' => _monterTour(k, t),
      'train' => _monterTrain(t),
      'engrenages' => _engrener(t),
      'tangram' => _jouerTangram(t),
      'symetrie' => _plierSymetrie(t),
      'billets' => _ouvrirMagasin(t),
      'sudoku' => _poserJetons(k, t),
      'echiquier' => _poserEchecs(t),
      'cocotte' => _plierCocotte(t),
      'avion' => _plierAvion(t),
      'bateau' => _plierBateau(t),
      'de' => _plierDe(t),
      'chateau' => _construireChateau(t),
      'volcan' => _roulerVolcan(t),
      'saisons' => _tournerSaisons(t),
      'memory' => _etalerMemory(t),
      'dominos' => _alignerDominos(t),
      'oie' => _poserParcours(t),
      'puzzle' => _assemblerPuzzle(t),
      _ => _monterHorloge(t),
    };

/// Les feuilles d'un kit, dessinées une fois pour habiller le papier de l'animation.
Future<List<ui.Image>> papierDuKit(BuildContext context, Kit k) async {
  final r = <ui.Image>[];
  for (final f in feuillesDuKit(k)) {
    if (!context.mounted) break;
    r.add(await rendre(context, f, tailleFeuille, echelle: 1.3, assets: [...f.images, 'assets/renardeau/renardeau-tete.webp']));
  }
  return r;
}

/// La feuille du kit qui se découpe, se plie et devient l'objet fini.
class Montage extends StatelessWidget {
  const Montage({super.key, required this.kit, required this.papier, required this.t});
  final Kit kit;
  final List<ui.Image> papier;
  final double t;
  @override
  Widget build(BuildContext context) => Semantics(label: 'La feuille devient : ${kit.titre}', child: CustomPaint(size: Size.infinite, painter: _Atelier(kit, papier, t)));
}

class _Atelier extends CustomPainter {
  const _Atelier(this.kit, this.papier, this.t);
  final Kit kit;
  final List<ui.Image> papier;
  final double t;

  @override
  void paint(Canvas canvas, Size s) {
    if (papier.isEmpty) return;
    final scene = sceneDuKit(kit, t), vue = scene.vue;
    final echelle = s.shortestSide / 2 / vue.rayon * .94;
    const recul = 760.0;
    P3 camera(P3 p) => (p - vue.centre).tourZ(vue.z).tourY(vue.y).tourX(vue.x);
    Offset ecran(P3 p) => s.center(Offset.zero) + Offset(p.x, p.y) * (echelle * recul / (recul - p.z));
    final pages = [for (final i in papier) ImageShader(i, TileMode.clamp, TileMode.clamp, Matrix4.diagonal3Values(210 / i.width, 297 / i.height, 1).storage)];

    // le reste de la feuille, qui s'efface après la découpe
    if (scene.chutes > 0) {
      for (var i = 0; i < min(2, papier.length); i++) {
        _morceau(canvas, Morceau(i, _page, [for (final q in _page) camera(_p(q + _sur(i), -2))]), ecran, pages, scene.chutes);
      }
    }
    final vus = [for (final m in scene.morceaux) Morceau(m.page, m.feuille, [for (final p in m.espace) camera(p)], triangles: m.triangles, dos: m.dos, ordre: m.ordre, dosImprime: m.dosImprime)];
    double loin(Morceau m) => m.ordre ?? m.espace.fold(0.0, (n, p) => n + p.z) / m.espace.length;
    final ordre = [for (final m in vus) (loin(m), m)]..sort((a, b) => a.$1.compareTo(b.$1));

    // l'ombre, posée sous l'objet
    final ombre = Path();
    for (final m in vus) {
      ombre.addPolygon([for (final p in m.espace) ecran(p)], true);
    }
    canvas.drawPath(ombre.shift(Offset(0, 9 * echelle)), Paint()
      ..color = const Color(0x40000000)
      ..maskFilter = MaskFilter.blur(BlurStyle.normal, 7 * echelle));
    for (final (_, m) in ordre) {
      _morceau(canvas, m, ecran, pages, 1);
    }
  }

  void _morceau(Canvas canvas, Morceau m, Offset Function(P3) ecran, List<ImageShader> pages, double opacite) {
    final pts = [for (final p in m.espace) ecran(p)];
    double aire(List<Offset> p) {
      var a = 0.0;
      for (var i = 0; i < p.length; i++) {
        final q = p[(i + 1) % p.length];
        a += p[i].dx * q.dy - q.dx * p[i].dy;
      }
      return a;
    }

    final face = aire(pts) * aire(m.feuille) >= 0;
    // la lumière vient d'en haut à gauche
    final a = m.espace[0], n = m.espace.length, u = m.espace[n ~/ 3] - a, v = m.espace[2 * n ~/ 3] - a;
    final nx = u.y * v.z - u.z * v.y, ny = u.z * v.x - u.x * v.z, nz = u.x * v.y - u.y * v.x, l = sqrt(nx * nx + ny * ny + nz * nz);
    final eclaire = l == 0 ? 1.0 : (.66 + .36 * ((-.3 * nx - .45 * ny + .84 * nz) / l).abs()).clamp(0.0, 1.0);
    final gris = Color.from(alpha: opacite, red: eclaire, green: eclaire, blue: eclaire);
    final t = m.triangles ?? [for (var i = 1; i < pts.length - 1; i++) ...[0, i, i + 1]];
    final xy = Float32List.fromList([for (final p in pts) ...[p.dx, p.dy]]), idx = Uint16List.fromList(t);
    final page = face || m.dosImprime ? m.page : m.dos;
    final couleurs = Int32List(pts.length)..fillRange(0, pts.length, (page == null ? Color.lerp(gris, const Color(0xFFFFFDF6).withValues(alpha: opacite), .25)! : gris).toARGB32());
    if (page == null || page >= pages.length) {
      canvas.drawVertices(ui.Vertices.raw(VertexMode.triangles, xy, colors: couleurs, indices: idx), BlendMode.modulate, Paint()..color = Colors.white);
    } else {
      // le dos se lit en miroir : la feuille est imprimée recto verso
      final tex = Float32List.fromList([for (final p in m.feuille) ...[face || m.dosImprime ? p.dx : 210 - p.dx, p.dy]]);
      canvas.drawVertices(ui.Vertices.raw(VertexMode.triangles, xy, textureCoordinates: tex, colors: couleurs, indices: idx), BlendMode.modulate, Paint()
        ..shader = pages[page]
        ..filterQuality = FilterQuality.medium);
    }
    // un trait fin adoucit le bord du papier (sauf sur les surfaces courbes, faites de petits morceaux)
    if (n > 4 || m.triangles != null || !const {'volcan', 'saisons', 'horloge', 'oie', 'roue', 'fusee', 'phare', 'parcours', 'labyrinthe', 'engrenages'}.contains(kit.modele)) {
      canvas.drawPath(Path()..addPolygon(pts, true), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = .8
        ..strokeJoin = StrokeJoin.round
        ..color = Color.fromRGBO(40, 45, 60, .35 * opacite));
    }
  }

  @override
  bool shouldRepaint(_Atelier old) => old.t != t || old.kit != kit || old.papier != papier;
}
