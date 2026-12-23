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
  Morceau(this.page, this.feuille, this.espace, {this.triangles, this.dos, this.ordre});
  final int page;
  final List<Offset> feuille;
  final List<P3> espace;
  final List<int>? triangles;

  /// Au verso : une autre page imprimée (le dos des cartes), sinon du papier blanc.
  final int? dos;

  /// Le rang des feuilles posées à plat l'une sur l'autre (sinon : la distance).
  final double? ordre;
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
  return (morceaux: m, vue: (centre: const P3(105, 150, 0), x: .8 * _k(t, .1, .4), y: 0, z: _m(0, -.3, _k(t, .3, 1)), rayon: _m(160, 142, _k(t, .1, .6))), chutes: 1 - _k(t, .03, .14));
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

/// La scène d'un kit à l'instant [t], de la feuille imprimée (0) à l'objet fini (1).
Scene3 sceneDuKit(String id, double t) => switch (id) {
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
  Widget build(BuildContext context) => Semantics(label: 'La feuille devient : ${kit.titre}', child: CustomPaint(size: Size.infinite, painter: _Atelier(kit.id, papier, t)));
}

class _Atelier extends CustomPainter {
  const _Atelier(this.id, this.papier, this.t);
  final String id;
  final List<ui.Image> papier;
  final double t;

  @override
  void paint(Canvas canvas, Size s) {
    if (papier.isEmpty) return;
    final scene = sceneDuKit(id, t), vue = scene.vue;
    final echelle = s.shortestSide / 2 / vue.rayon * .94;
    const recul = 760.0;
    P3 camera(P3 p) => (p - vue.centre).tourZ(vue.z).tourY(vue.y).tourX(vue.x);
    Offset ecran(P3 p) => s.center(Offset.zero) + Offset(p.x, p.y) * (echelle * recul / (recul - p.z));
    final pages = [for (final i in papier) ImageShader(i, TileMode.clamp, TileMode.clamp, Matrix4.diagonal3Values(210 / i.width, 297 / i.height, 1).storage)];

    // le reste de la feuille, qui s'efface après la découpe
    if (scene.chutes > 0) {
      for (var i = 0; i < papier.length; i++) {
        _morceau(canvas, Morceau(i, _page, [for (final q in _page) camera(_p(q + _sur(i), -2))]), ecran, pages, scene.chutes);
      }
    }
    final vus = [for (final m in scene.morceaux) Morceau(m.page, m.feuille, [for (final p in m.espace) camera(p)], triangles: m.triangles, dos: m.dos, ordre: m.ordre)];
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
    final page = face ? m.page : m.dos;
    final couleurs = Int32List(pts.length)..fillRange(0, pts.length, (page == null ? Color.lerp(gris, const Color(0xFFFFFDF6).withValues(alpha: opacite), .25)! : gris).toARGB32());
    if (page == null || page >= pages.length) {
      canvas.drawVertices(ui.Vertices.raw(VertexMode.triangles, xy, colors: couleurs, indices: idx), BlendMode.modulate, Paint()..color = Colors.white);
    } else {
      // le dos se lit en miroir : la feuille est imprimée recto verso
      final tex = Float32List.fromList([for (final p in m.feuille) ...[face ? p.dx : 210 - p.dx, p.dy]]);
      canvas.drawVertices(ui.Vertices.raw(VertexMode.triangles, xy, textureCoordinates: tex, colors: couleurs, indices: idx), BlendMode.modulate, Paint()
        ..shader = pages[page]
        ..filterQuality = FilterQuality.medium);
    }
    // un trait fin adoucit le bord du papier (sauf sur les surfaces courbes, faites de petits morceaux)
    if (n > 4 || m.triangles != null || !const {'volcan', 'saisons', 'horloge', 'oie'}.contains(id)) {
      canvas.drawPath(Path()..addPolygon(pts, true), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = .8
        ..strokeJoin = StrokeJoin.round
        ..color = Color.fromRGBO(40, 45, 60, .35 * opacite));
    }
  }

  @override
  bool shouldRepaint(_Atelier old) => old.t != t || old.id != id || old.papier != papier;
}
