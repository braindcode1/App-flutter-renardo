part of 'feuilles_kits.dart';

// Les modèles des jeux en papier : une même feuille sert à plusieurs jeux, avec le contenu de chacun
// (tool/kits/kits.txt → assets/data/kits.json). Tout est en millimètres, comme les patrons dessinés un par un.

/// La plus grande écriture qui tient dans [r].
void _ecrire(Patron p, String t, Rect r, {double max = 7, double min = 2.4, Color couleur = Couleurs.encre, double angle = 0, bool titre = true}) {
  final mots = t.split(' ').map((m) => m.length).fold(0, (a, b) => a > b ? a : b);
  for (var s = max; ; s -= .3) {
    final tp = TextPainter(text: TextSpan(text: t, style: TextStyle(fontFamily: titre ? 'Baloo2' : 'Nunito', fontWeight: FontWeight.w800, fontSize: s, height: 1.12)), textAlign: TextAlign.center, textDirection: TextDirection.ltr)..layout(maxWidth: r.width);
    final tient = tp.height <= r.height && (mots * s * .58 <= r.width);
    tp.dispose();
    if (!tient && s > min) continue;
    p.texte(t, r.center, s, largeur: r.width, titre: titre, couleur: couleur, angle: angle);
    return;
  }
}

String _joli(String t) => t.replaceAll(' ?', '\u00a0?').replaceAll(' !', '\u00a0!').replaceAll(' :', '\u00a0:').replaceAll(' €', '\u00a0€').replaceAll('« ', '«\u00a0').replaceAll(' »', '\u00a0»');
const _arcEnCiel = [_bleu, _orange, _vert, _rouge, _violet, _jaune, Color(0xFF12A5A5), Color(0xFFDB3F82)];
Color _pale(Color c, [double k = .8]) => Color.lerp(c, Colors.white, k)!;
String _affiche(Kit k) => 'assets/jeux/affiches/affiche-${k.jeu}.webp';

/// Une carte : un fond pâle, un liseré, un texte.
void _carteTexte(Patron p, Rect r, String t, Color c, {double max = 7.5, IconData? icone}) {
  p.fond(Path()..addRect(r), Colors.white);
  final d = Path()..addRRect(RRect.fromRectAndRadius(r.deflate(1.6), const Radius.circular(3.2)));
  p.fond(d, _pale(c, .86));
  p.c.drawPath(d, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = .8
    ..color = c);
  if (icone != null) p.icone(icone, Offset(r.center.dx, r.top + r.height * .24), r.height * .26, c);
  _ecrire(p, _joli(t), Rect.fromLTRB(r.left + 4, r.top + (icone == null ? 4 : r.height * .4), r.right - 4, r.bottom - 4), max: max);
  p.coupe(Path()..addRect(r));
}

/// Le même dos étoilé pour toutes les cartes d'une page.
FeuilleKit _pageDos(Kit k, List<Rect> cartes, String page) => FeuilleKit(
      titre: '${k.titre} : le dos',
      page: page,
      legende: false,
      dessin: (p) {
        for (final (i, q) in cartes.indexed) {
          p.fond(Path()..addRect(q), i.isEven ? k.couleur : Color.lerp(k.couleur, Colors.black, .1)!);
          for (var a = 0; a < 12; a++) {
            final v = Offset(cos(a * pi / 6), sin(a * pi / 6));
            p.c.drawLine(q.center + v * 11, q.center + v * 18, Paint()..strokeWidth = 1.4..strokeCap = StrokeCap.round..color = const Color(0x40FFFFFF));
          }
          p.icone(Icons.star_rounded, q.center, 20, const Color(0xFFFFC93C));
        }
      },
    );

List<Rect> grille(int n, int colonnes, double l, double h, {double y0 = 34}) => [for (var i = 0; i < n; i++) Rect.fromLTWH(105 - colonnes * l / 2 + (i % colonnes) * l, y0 + (i ~/ colonnes) * h, l, h)];

/// Un ordre fixe mais mélangé : les réponses ne se suivent jamais sur la feuille.
List<int> melange(int n, [int graine = 7]) => [for (var i = 0; i < n; i++) i]..shuffle(Random(graine));

// ------------------------------------------------------------------ Les boîtes de tri
/// Les boîtes d'un jeu de tri et leurs cartes : (nom, cartes).
List<(String, List<String>)> boites(Kit k) => [
      for (final l in k.lignes)
        (l.split(': ').first, l.substring(l.indexOf(': ') + 2).split(', ')),
    ];
const boiteL = 52.0, boiteH = 40.0, boiteMur = 20.0;
Offset boiteCentre(int i, int n) => Offset(i.isEven ? 57 : 153, 74 + (i ~/ 2) * 92.0);
List<Rect> cartesTri(int n) => grille(n, 4, 47, 42);

List<FeuilleKit> _tri(Kit k) {
  final b = boites(k), cartes = [for (final (i, c) in b.indexed) for (final t in c.$2) (i, t)], ordre = melange(cartes.length), cases = cartesTri(cartes.length);
  return [
    FeuilleKit(
      titre: '${k.titre} : les cartes',
      page: '1 / 2',
      dessin: (p) {
        for (final (i, r) in cases.indexed) {
          _carteTexte(p, r, cartes[ordre[i]].$2, k.couleur, max: 7);
        }
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : les boîtes',
      page: '2 / 2',
      dessin: (p) {
        for (final (i, (nom, _)) in b.indexed) {
          final o = boiteCentre(i, b.length), c = _arcEnCiel[i], fond = Rect.fromCenter(center: o, width: boiteL, height: boiteH);
          final h = fond.inflate(boiteMur);
          p.fond(Path()..addRect(fond), _pale(c, .55));
          for (final r in [Rect.fromLTRB(fond.left, h.top, fond.right, fond.top), Rect.fromLTRB(fond.left, fond.bottom, fond.right, h.bottom), Rect.fromLTRB(h.left, fond.top, fond.left, fond.bottom), Rect.fromLTRB(fond.right, fond.top, h.right, fond.bottom)]) {
            p.fond(Path()..addRect(r), c);
          }
          for (final (x, s) in [(fond.left, -1.0), (fond.right, 1.0)]) {
            for (final (y, d) in [(fond.top, -1.0), (fond.bottom, 1.0)]) {
              p.colle([Offset(x, y), Offset(x, y + d * boiteMur), Offset(x + s * 9, y + d * (boiteMur - 3)), Offset(x + s * 9, y + d * 3)]);
              p.pli(Offset(x, y), Offset(x, y + d * boiteMur));
            }
          }
          p.coupe(_poly([Offset(fond.left, h.top), Offset(fond.right, h.top), fond.topRight, Offset(h.right, fond.top), Offset(h.right, fond.bottom), fond.bottomRight, Offset(fond.right, h.bottom), Offset(fond.left, h.bottom), fond.bottomLeft, Offset(h.left, fond.bottom), Offset(h.left, fond.top), fond.topLeft]));
          p.pli(fond.topLeft, fond.topRight);
          p.pli(fond.bottomLeft, fond.bottomRight);
          p.pli(fond.topLeft, fond.bottomLeft);
          p.pli(fond.topRight, fond.bottomRight);
          _ecrire(p, _joli(nom), fond.deflate(4), max: 8);
          final blanc = i == 5 ? Couleurs.encre : Colors.white;
          _ecrire(p, _joli(nom), Rect.fromLTRB(fond.left + 2, fond.bottom + 2, fond.right - 2, h.bottom - 2), max: 7.5, couleur: blanc);
          _ecrire(p, _joli(nom), Rect.fromLTRB(fond.left + 2, h.top + 2, fond.right - 2, fond.top - 2), max: 7.5, couleur: blanc, angle: pi);
        }
        p.texte('Relève les quatre murs et colle les coins : tes boîtes sont prêtes.', const Offset(105, 280), 4.4, largeur: 190);
      },
    ),
  ];
}

Color? _teinte(String mot) => const {'rouge': _rouge, 'bleu': _bleu, 'vert': _vert, 'jaune': _jaune, 'orange': _orange, 'violet': _violet, 'rose': Color(0xFFF48FB8), 'blanc': Color(0xFFFFFFFF), 'marron': Color(0xFF8A5A33), 'turquoise': Color(0xFF20B8B8)}[mot];

// ------------------------------------------------------------------ La frise en accordéon
List<Rect> cartesFrise(int n) => grille(n, 4, 47, 66, y0: 34);
List<Rect> panneauxFrise(int n) => grille(n, 4, 46, 84, y0: 36);
List<FeuilleKit> _ordre(Kit k) {
  final l = k.lignes, ordre = melange(l.length, l.length + k.id.length), cases = cartesFrise(l.length), panneaux = panneauxFrise(l.length);
  return [
    FeuilleKit(
      titre: '${k.titre} : les cartes',
      page: '1 / 2',
      images: [_affiche(k)],
      dessous: [Positioned(left: 15 * _u, top: 175 * _u, width: 180 * _u, height: 104 * _u, child: ClipRRect(borderRadius: BorderRadius.circular(20), child: Image.asset(_affiche(k), fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: _pale(k.couleur)))))],
      dessin: (p) {
        for (final (i, r) in cases.indexed) {
          // la même couleur partout : elle ne doit pas donner la réponse
          final c = _teinte(l[ordre[i]]);
          _carteTexte(p, r, c == null ? l[ordre[i]] : '', k.couleur, max: 7.5);
          if (c != null) {
            p.c.drawCircle(r.center + const Offset(0, -5), 14, Paint()..color = c);
            p.texte(l[ordre[i]], Offset(r.center.dx, r.bottom - 12), 7, titre: true);
          }
        }
        p.texte('L\'image de couverture : colle-la derrière ta frise.', const Offset(105, 171.5), 4, largeur: 180);
        p.coupe(_rect(15, 175, 180, 104));
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : l\'accordéon',
      page: '2 / 2',
      dessin: (p) {
        for (final (i, r) in panneaux.indexed) {
          final c = _arcEnCiel[i % 5];
          p.fond(Path()..addRect(r), _pale(c, .6));
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(r.left + 3, r.top + 15, r.width - 6, r.height - 19), const Radius.circular(3))), Colors.white);
          p.c.drawCircle(Offset(r.center.dx, r.top + 7.5), 6, Paint()..color = c);
          p.texte('${i + 1}', Offset(r.center.dx, r.top + 7.7), 8, titre: true, couleur: Colors.white);
          p.texte('colle ici', Offset(r.center.dx, r.center.dy + 6), 3.6, couleur: const Color(0xFF9AA5B1));
          if (i % 4 > 0) p.pli(r.topLeft, r.bottomLeft);
          final bout = i == l.length - 1 || i % 4 == 3;
          if (bout) {
            p.coupe(Path()..addRect(Rect.fromLTRB(105 - 92, r.top, r.right, r.bottom)));
            if (i < l.length - 1) {
              p.colle([r.topRight, r.bottomRight, r.bottomRight + const Offset(8, -5), r.topRight + const Offset(8, 5)]);
              p.pli(r.topRight, r.bottomRight);
            }
          }
        }
        p.texte('Plie en accordéon : un pli devant, un pli derrière. Ta frise tient debout !', const Offset(105, 222), 4.6, largeur: 185);
      },
    ),
  ];
}

// ------------------------------------------------------------------ Les cartes par deux, et les cartes-questions
List<FeuilleKit> _paires(Kit k) {
  final l = k.paires, cases = grille(20, 4, 47, 47), ordre = melange(20, 11 + k.id.length), pays = k.modele == 'drapeaux', dessins = l.isNotEmpty && l.first.$1.startsWith('@');
  String dessin(String m) => 'assets/jeux/images/${m.substring(1)}.webp';
  final voiture = dessins ? _voiture[k.id] ?? const <String>[] : const <String>[], loto = grille(voiture.length, 4, 45, 45, y0: 62);
  // couleurs, drapeaux : une image d'un côté, le mot de l'autre
  Color? teinte(String m) => _teinte(m);
  return [
    FeuilleKit(
      titre: k.titre,
      page: '1 / 2',
      images: [if (pays) for (final c in k.lignes) 'assets/drapeaux/$c.webp', if (dessins) for (final x in l) dessin(x.$1)],
      dessous: [
        if (pays)
          for (final (i, r) in cases.indexed)
            if (ordre[i] < 10) _image('assets/drapeaux/${k.lignes[ordre[i]]}.webp', Rect.fromCenter(center: r.center, width: 38, height: 28.5), fit: BoxFit.fill),
        if (dessins)
          for (final (i, r) in cases.indexed)
            if (ordre[i] < 10) _image(dessin(l[ordre[i]].$1), Rect.fromCenter(center: r.center, width: 36, height: 36), fit: BoxFit.contain),
      ],
      dessin: (p) {
        for (final (i, r) in cases.indexed) {
          final n = ordre[i] % 10, a = ordre[i] < 10;
          if (pays) {
            if (a) {
              p.c.drawRect(Rect.fromCenter(center: r.center, width: 38, height: 28.5), Paint()..style = PaintingStyle.stroke..strokeWidth = .5..color = const Color(0xFF9AA5B1));
              p.coupe(Path()..addRect(r));
            } else {
              _carteTexte(p, r, Monde.de(k.lignes[n]).nom, k.couleur, max: 8);
            }
          } else if (dessins && a) {
            p.coupe(Path()..addRect(r));
          } else if (teinte(l[n].$1) case final c? when l[n].$1 == l[n].$2) {
            // les lampions
            _carteTexte(p, r, '', k.couleur);
            p.fond(Path()..addOval(Rect.fromCenter(center: r.center + const Offset(0, -2), width: 24, height: 26)), c);
            p.c.drawOval(Rect.fromCenter(center: r.center + const Offset(0, -2), width: 24, height: 26), Paint()..style = PaintingStyle.stroke..strokeWidth = .8..color = Couleurs.encre);
            p.fond(_rect(r.center.dx - 5, r.center.dy - 18, 10, 4), Couleurs.encre);
            p.texte(l[n].$1, Offset(r.center.dx, r.bottom - 6), 4.6, titre: true);
          } else {
            _carteTexte(p, r, a ? l[n].$1 : l[n].$2, a ? _bleu : _orange, max: 7.5);
          }
        }
      },
    ),
    _pageDos(k, cases, '2 / 2'),
    // en plus : la feuille à emporter, à cocher depuis le siège du passager
    if (voiture.isNotEmpty)
      FeuilleKit(
        titre: '${k.titre} : dans la voiture',
        page: 'en plus',
        legende: false,
        images: [for (final v in voiture) dessin(v)],
        dessous: [for (final (i, r) in loto.indexed) _image(dessin(voiture[i]), Rect.fromCenter(center: r.center + const Offset(0, -3), width: 29, height: 29), fit: BoxFit.contain)],
        dessin: (p) {
          p.texte('Tu le vois dehors ? Dis son nom et coche la case. Le conducteur, lui, regarde la route.', const Offset(105, 47), 5.2, largeur: 178);
          for (final r in loto) {
            p.c.drawRRect(RRect.fromRectAndRadius(r.deflate(1.5), const Radius.circular(4)), Paint()..style = PaintingStyle.stroke..strokeWidth = .8..color = k.couleur);
            p.c.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(r.right - 12, r.bottom - 12, 8, 8), const Radius.circular(1.6)), Paint()..style = PaintingStyle.stroke..strokeWidth = .7..color = Couleurs.encre);
          }
        },
      ),
  ];
}

/// Les feuilles à cocher pendant un trajet.
const _voiture = {
  'panneaux-route': ['@panneau-ab4', '@panneau-ab3a', '@panneau-b1', '@panneau-c20a', '@panneau-c1a', '@panneau-b14', '@panneau-b30', '@panneau-ab6', '@panneau-ab25', '@panneau-a13a', '@panneau-c12', '@panneau-b6a', '@panneau-b22a', '@panneau-c6', '@panneau-a2b', '@panneau-a14', '@panneau-c13a', '@panneau-ce15g', '@panneau-a17', '@panneau-c207'],
  'marques-voitures': ['@marque-renault', '@marque-peugeot', '@marque-citroen', '@marque-dacia', '@marque-volkswagen', '@marque-toyota', '@marque-nissan', '@marque-fiat', '@marque-ford', '@marque-bmw', '@marque-audi', '@marque-mercedes', '@marque-opel', '@marque-kia', '@marque-hyundai', '@marque-seat', '@marque-skoda', '@marque-mini', '@marque-volvo', '@marque-tesla'],
};

List<FeuilleKit> _eclair(Kit k) {
  final l = k.paires, cases = grille(12, 3, 62, 62);
  return [
    FeuilleKit(titre: '${k.titre} : les questions', page: '1 / 2', dessin: (p) {
      for (final (i, r) in cases.indexed) {
        _carteTexte(p, r, l[i].$1, _arcEnCiel[i % 5], max: 7.5, icone: Icons.help_rounded);
      }
    }),
    FeuilleKit(titre: '${k.titre} : les réponses, au verso', page: '2 / 2', dessin: (p) {
      for (var i = 0; i < 12; i++) {
        // en miroir : chaque réponse tombe derrière sa question
        final j = i ~/ 3 * 3 + 2 - i % 3;
        _carteTexte(p, cases[j], l[i].$2, _arcEnCiel[i % 5], max: 7.5, icone: Icons.check_circle_rounded);
      }
    }),
  ];
}

// ------------------------------------------------------------------ La roue des questions
List<FeuilleKit> _roue(Kit k) {
  const o = Offset(105, 152), r = 88.0;
  final l = k.paires;
  void trou(Patron p) {
    p.c.drawCircle(o, 5, Paint()..color = Colors.white);
    p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: 1.6)));
  }

  Path arc(double r0, double r1, double demi, double milieu) => Path()
    ..addArc(Rect.fromCircle(center: o, radius: r1), milieu - demi, 2 * demi)
    ..arcTo(Rect.fromCircle(center: o, radius: r0), milieu + demi, -2 * demi, false)
    ..close();
  return [
    FeuilleKit(
      titre: '${k.titre} : le disque du dessous',
      page: '1 / 2',
      dessin: (p) {
        for (final (i, (q, rep)) in l.indexed) {
          final a = i * pi / 4, c = _arcEnCiel[i];
          p.fond(arc(44, r, pi / 8, a - pi / 2), _pale(c, .68));
          p.fond(arc(0, 44, pi / 8, a + pi / 2), _pale(c, .84));
          p.c
            ..save()
            ..translate(o.dx, o.dy)
            ..rotate(a);
          _ecrire(p, _joli(q), const Rect.fromLTWH(-20, -80, 40, 28), max: 7);
          // la réponse, de l'autre côté du centre : elle passe dans la petite fenêtre en même temps
          _ecrire(p, _joli(rep), const Rect.fromLTWH(-11.5, 22, 23, 19), max: 4.6, couleur: Color.lerp(c, Colors.black, .5)!);
          p.c.restore();
        }
        trou(p);
        p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: r)));
      },
    ),
    FeuilleKit(
      titre: '${k.titre} : le disque du dessus',
      page: '2 / 2',
      images: [_affiche(k)],
      dessous: [_image(_affiche(k), Rect.fromCircle(center: o, radius: r), forme: Path()..addOval(Rect.fromCircle(center: o, radius: r)), voile: .55)],
      dessin: (p) {
        for (final (f, t, y) in [(arc(47, 83, .36, -pi / 2), 'Découpe', -66.0), (arc(19, 42, .5, pi / 2), 'Découpe', 31.0)]) {
          p.fond(f, Colors.white);
          p.texte(t, o + Offset(0, y), 3.6, couleur: const Color(0xFF9AA5B1));
          p.coupe(f);
        }
        // le volet qui cache la réponse
        p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: o + const Offset(0, 58), width: 122, height: 19), const Radius.circular(9))), const Color(0xF2FFFFFF));
        _ecrire(p, k.titre, Rect.fromCenter(center: o + const Offset(0, 58), width: 112, height: 14), max: 10);
        for (final (s, t) in const [(-1.0, 'Question en haut'), (1.0, 'Réponse en bas')]) {
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: o + Offset(s * 54, 2), width: 44, height: 14), const Radius.circular(7))), const Color(0xF2FFFFFF));
          p.texte(t, o + Offset(s * 54, 2), 3.8, titre: true, largeur: 40);
        }
        trou(p);
        p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: r)));
        p.texte('Cache la petite fenêtre avec ton doigt, réponds, puis regarde !', const Offset(105, 254), 4.6, largeur: 180);
      },
    ),
  ];
}

// ------------------------------------------------------------------ Les cubes : dé, boîte, coffre
FeuilleKit _cubeTexte(Kit k, {required bool fente}) {
  const c = 58.0, haut = Offset(76, 38);
  final cases = [haut, haut + const Offset(0, c), haut + const Offset(-c, c), haut + const Offset(c, c), haut + const Offset(0, 2 * c), haut + const Offset(0, 3 * c)];
  const zones = [Alignment.topLeft, Alignment.topRight, Alignment.center, Alignment.bottomLeft, Alignment.bottomRight, Alignment.topCenter];
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    images: [_affiche(k)],
    dessous: [
      for (final (i, o) in cases.indexed) Positioned(left: o.dx * _u, top: o.dy * _u, width: c * _u, height: c * _u, child: ColoredBox(color: _arcEnCiel[i])),
      // un bout de l'affiche du jeu sur chaque face
      for (final (i, o) in cases.indexed)
        Positioned(left: (o.dx + 12) * _u, top: (o.dy + 5) * _u, width: 34 * _u, height: 30 * _u, child: ClipRRect(borderRadius: BorderRadius.circular(18), child: FittedBox(fit: BoxFit.cover, alignment: zones[i], clipBehavior: Clip.hardEdge, child: SizedBox(width: 260, height: 260, child: Image.asset(_affiche(k), fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Colors.white54)))))),
    ],
    dessin: (p) => _cube(p, haut, c, (i, o) {
      _ecrire(p, _joli(k.lignes[i]), Rect.fromCenter(center: o + const Offset(0, 16.5), width: 52, height: 19), max: 7.5, couleur: i == 5 ? Couleurs.encre : Colors.white);
      if (fente && i == 0) {
        final f = Rect.fromCenter(center: o + const Offset(0, -10), width: 42, height: 4);
        p.fond(Path()..addRect(f), Colors.white);
        p.coupe(Path()..addRect(f));
      }
    }),
  );
}

// ------------------------------------------------------------------ Les dominos de mots
FeuilleKit _dominosTexte(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        final f = k.paires;
        const l = 92.0, h = 40.0;
        for (var i = 0; i < 12; i++) {
          final o = Offset(12 + (i % 2) * (l + 2), 32 + (i ~/ 2) * (h + 2.5)), c = _arcEnCiel[i % 6];
          p.fond(Path()..addRect(Rect.fromLTWH(o.dx, o.dy, l, h)), _pale(c, .84));
          p.fond(Path()..addRect(Rect.fromLTWH(o.dx + l / 2, o.dy, l / 2, h)), _pale(c, .62));
          _ecrire(p, _joli(f[i].$1), Rect.fromLTWH(o.dx + 3, o.dy + 4, l / 2 - 6, h - 8), max: 11);
          _ecrire(p, _joli(f[(i + 1) % 12].$2), Rect.fromLTWH(o.dx + l / 2 + 3, o.dy + 4, l / 2 - 6, h - 8), max: 9);
          p.c.drawLine(o + const Offset(l / 2, 3), o + const Offset(l / 2, h - 3), Paint()..strokeWidth = .7..color = Colors.white);
          p.coupe(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(o.dx, o.dy, l, h), const Radius.circular(3))));
        }
      },
    );

// ------------------------------------------------------------------ Les personnages debout
Rect marionnette(int i) => Rect.fromLTWH(12 + (i % 3) * 63.0, 30 + (i ~/ 3) * 128.0, 60, 126);
FeuilleKit _marionnettes(Kit k) {
  final l = [for (final x in k.lignes) (x.split('@').first, x.split('@').last)];
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    images: [for (final x in l) x.$2],
    dessous: [for (final (i, x) in l.indexed) _image(x.$2, Rect.fromLTWH(marionnette(i).left, marionnette(i).top + 63, 60, 51))],
    dessin: (p) {
      for (final (i, x) in l.indexed) {
        final r = marionnette(i), c = _arcEnCiel[i];
        // le dos (à l'envers), la face, et deux pieds
        p.fond(Path()..addRect(Rect.fromLTWH(r.left, r.top + 12, 60, 51)), c);
        _ecrire(p, _joli(x.$1), Rect.fromLTWH(r.left + 4, r.top + 16, 52, 42), max: 10, couleur: i == 5 ? Couleurs.encre : Colors.white, angle: pi);
        for (final y in [r.top, r.bottom - 12]) {
          p.fond(Path()..addRect(Rect.fromLTWH(r.left, y, 60, 12)), Color.lerp(c, Colors.black, .18)!);
        }
        _ecrire(p, _joli(x.$1), Rect.fromLTWH(r.left + 3, r.bottom - 11, 54, 10), max: 6.5, couleur: Colors.white);
        for (final y in const [12.0, 63.0, 114.0]) {
          p.pli(Offset(r.left, r.top + y), Offset(r.right, r.top + y));
        }
        p.coupe(Path()..addRect(r));
      }
    },
  );
}

// ------------------------------------------------------------------ Les plateaux
/// Les pions d'un plateau : des ronds de couleur, avec une lettre ou une image dessinée.
List<Rect> jetons(int n) => grille(n, 8, 22, 22, y0: 40);

List<FeuilleKit> _echiquier(Kit k) {
  const lettres = ['T', 'C', 'F', 'D', 'R', 'F', 'C', 'T'];
  return [
    FeuilleKit(titre: '${k.titre} : le plateau', page: '1 / 2', legende: false, dessin: (p) {
      const x0 = 13.0, y0 = 40.0, c = 23.0;
      p.fond(Path()..addRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(x0 - 6, y0 - 6, 8 * c + 12, 8 * c + 12), const Radius.circular(5))), const Color(0xFF6B4220));
      for (var i = 0; i < 64; i++) {
        p.fond(_rect(x0 + (i % 8) * c, y0 + (i ~/ 8) * c, c, c), (i % 8 + i ~/ 8).isEven ? const Color(0xFFFBE9C8) : const Color(0xFFB9804A));
      }
      const regles = ['Roi : une case, partout', 'Dame : toutes les lignes', 'Tour : tout droit', 'Fou : en diagonale', 'Cavalier : en L', 'Pion : une case devant'];
      for (final (i, t) in regles.indexed) {
        p.texte(t, Offset(40 + (i % 3) * 65, 243 + (i ~/ 3) * 12), 4.6, titre: true, largeur: 64);
      }
    }),
    FeuilleKit(titre: '${k.titre} : les pièces', page: '2 / 2', dessin: (p) {
      for (final (i, r) in jetons(32).indexed) {
        final clair = i < 16, l = i % 16 < 8 ? lettres[i % 16] : 'P';
        p.c.drawCircle(r.center, 10, Paint()..color = clair ? const Color(0xFFFFF7E6) : const Color(0xFF3B2A4A));
        p.c.drawCircle(r.center, 8.2, Paint()..style = PaintingStyle.stroke..strokeWidth = .9..color = clair ? _orange : _jaune);
        p.texte(l, r.center, 11, titre: true, couleur: clair ? Couleurs.encre : Colors.white);
        p.coupe(Path()..addOval(Rect.fromCircle(center: r.center, radius: 10)));
      }
      p.texte('R : roi · D : dame · T : tour · F : fou · C : cavalier · P : pion', const Offset(105, 142), 5, largeur: 185, titre: true);
    }),
  ];
}

List<FeuilleKit> _sudoku(Kit k) {
  final etoiles = k.lignes.first == 'étoile';
  return [
    FeuilleKit(titre: '${k.titre} : le plateau', page: '1 / 2', legende: false, dessin: (p) {
      if (etoiles) {
        // vingt et une places : chacun prend une, deux ou trois étoiles
        p.fond(Path()..addRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(12, 36, 186, 186), const Radius.circular(10))), const Color(0xFF1B3F86));
        for (var i = 0; i < 21; i++) {
          p.c.drawCircle(jetonEtoile(i), 11, Paint()..color = const Color(0x40FFFFFF));
        }
        p.texte('À ton tour, prends 1, 2 ou 3 étoiles. Celui qui prend la dernière a perdu !', const Offset(105, 240), 6, titre: true, largeur: 180);
        return;
      }
      for (var i = 0; i < 16; i++) {
        p.fond(_rect(25 + (i % 4) * 40, 46 + (i ~/ 4) * 40, 40, 40), _pale(((i % 4) ~/ 2 + (i ~/ 4) ~/ 2).isEven ? _bleu : _orange, .78));
        p.c.drawRect(Rect.fromLTWH(25 + (i % 4) * 40, 46 + (i ~/ 4) * 40, 40, 40), Paint()..style = PaintingStyle.stroke..strokeWidth = .5..color = Couleurs.encre);
      }
      for (var i = 0; i < 4; i++) {
        p.c.drawRect(Rect.fromLTWH(25 + (i % 2) * 80, 46 + (i ~/ 2) * 80, 80, 80), Paint()..style = PaintingStyle.stroke..strokeWidth = 1.8..color = Couleurs.encre);
      }
      p.texte('Chaque fruit : une seule fois par ligne, par colonne et par carré.', const Offset(105, 224), 6, titre: true, largeur: 170);
    }),
    FeuilleKit(titre: '${k.titre} : les jetons', page: '2 / 2', dessin: (p) {
      final n = etoiles ? 21 : 16;
      for (final (i, r) in grille(n, etoiles ? 6 : 4, etoiles ? 30 : 42, etoiles ? 30 : 42, y0: 40).indexed) {
        final c = etoiles ? _jaune : const [_rouge, Color(0xFFE64C7A), _jaune, _violet][i % 4], rayon = etoiles ? 11.0 : 18.0;
        p.c.drawCircle(r.center, rayon, Paint()..color = etoiles ? const Color(0xFFFFF3C4) : _pale(c, .7));
        if (etoiles) {
          p.icone(Icons.star_rounded, r.center, 19, const Color(0xFFF5A800));
        } else {
          _fruit(p, i % 4, r.center + const Offset(0, -3));
          p.texte(k.lignes[i % 4], r.center + const Offset(0, 12), 4.4, titre: true);
        }
        p.coupe(Path()..addOval(Rect.fromCircle(center: r.center, radius: rayon)));
      }
    }),
  ];
}

Offset jetonEtoile(int i) => i < 20 ? Offset(35 + (i % 5) * 35.0, 58 + (i ~/ 5) * 34.0) : const Offset(105, 200);

void _fruit(Patron p, int n, Offset o) {
  switch (n) {
    case 0:
      p.c.drawCircle(o + const Offset(-3, 1), 7, Paint()..color = _rouge);
      p.c.drawCircle(o + const Offset(3, 1), 7, Paint()..color = _rouge);
      p.fond(Path()..addOval(Rect.fromCenter(center: o + const Offset(4, -8), width: 7, height: 3.4)), _vert);
    case 1:
      p.fond(
          Path()
            ..moveTo(o.dx, o.dy + 10)
            ..cubicTo(o.dx - 14, o.dy, o.dx - 8, o.dy - 8, o.dx, o.dy - 5)
            ..cubicTo(o.dx + 8, o.dy - 8, o.dx + 14, o.dy, o.dx, o.dy + 10),
          _rouge);
      for (final v in const [Offset(-4, -1), Offset(3, -2), Offset(0, 3), Offset(-3, 4), Offset(4, 3)]) {
        p.c.drawCircle(o + v, .7, Paint()..color = _jaune);
      }
      p.fond(_poly([o + const Offset(-6, -6), o + const Offset(6, -6), o + const Offset(0, -2)]), _vert);
    case 2:
      p.c.drawArc(Rect.fromCenter(center: o + const Offset(0, -6), width: 20, height: 22), .35, 2.4, false, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFFF5C518));
    default:
      for (final v in const [Offset(-5, -4), Offset(0, -4), Offset(5, -4), Offset(-2.5, .5), Offset(2.5, .5), Offset(0, 5)]) {
        p.c.drawCircle(o + v, 3, Paint()..color = _violet);
      }
      p.fond(Path()..addOval(Rect.fromCenter(center: o + const Offset(3, -9), width: 7, height: 3.4)), _vert);
  }
}

/// Un labyrinthe toujours résoluble : un seul chemin entre deux points, creusé case par case.
FeuilleKit _labyrinthe(Kit k) => FeuilleKit(
      titre: '${k.titre} : le plateau',
      page: '1 / 2',
      legende: false,
      dessin: (p) {
        const n = 13, c = 14.0, x0 = 105 - n * c / 2, y0 = 48.0;
        final h = Random(5), vues = {(6, 6)}, ouverts = <((int, int), (int, int))>{}, pile = [(6, 6)];
        while (pile.isNotEmpty) {
          final (x, y) = pile.last;
          final v = [for (final (dx, dy) in const [(1, 0), (-1, 0), (0, 1), (0, -1)]) if (x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n && !vues.contains((x + dx, y + dy))) (x + dx, y + dy)];
          if (v.isEmpty) {
            pile.removeLast();
            continue;
          }
          final s = v[h.nextInt(v.length)];
          ouverts
            ..add(((x, y), s))
            ..add((s, (x, y)));
          vues.add(s);
          pile.add(s);
        }
        p.fond(_rect(x0, y0, n * c, n * c), const Color(0xFFFBF0D9));
        p.fond(_rect(x0 + 6 * c, y0 + 6 * c, c, c), const Color(0xFFFFE08A));
        p.icone(Icons.star_rounded, const Offset(x0 + 6.5 * c, y0 + 6.5 * c), 11, _orange);
        final mur = Paint()
          ..strokeWidth = 2.2
          ..strokeCap = StrokeCap.round
          ..color = const Color(0xFF8A5A33);
        for (var x = 0; x < n; x++) {
          for (var y = 0; y < n; y++) {
            final o = Offset(x0 + x * c, y0 + y * c);
            if (!ouverts.contains(((x, y), (x, y - 1)))) p.c.drawLine(o, o + const Offset(c, 0), mur);
            if (!(y == n - 1 && x == 0) && !ouverts.contains(((x, y), (x - 1, y)))) p.c.drawLine(o, o + const Offset(0, c), mur);
          }
        }
        p.c.drawLine(const Offset(x0 + n * c, y0), const Offset(x0 + n * c, y0 + n * c), mur);
        p.c.drawLine(const Offset(x0, y0 + n * c), const Offset(x0 + n * c, y0 + n * c), mur);
        p.texte('Départ', const Offset(x0 + 8, y0 + n * c + 7), 5.4, titre: true, couleur: _vert);
        p.texte('Trace le fil d\'Ariane au crayon jusqu\'à l\'étoile, puis reviens en le suivant.', const Offset(105, 254), 5.6, titre: true, largeur: 170);
      },
    );

FeuilleKit _questions(Kit k, String page) => FeuilleKit(
      titre: '${k.titre} : les questions',
      page: page,
      dessin: (p) {
        // question en haut, réponse en bas : on plie, et la réponse est au dos
        for (final (i, r) in grille(8, 4, 47, 122, y0: 34).indexed) {
          final (q, rep) = k.paires[i];
          final c = _arcEnCiel[i];
          p.fond(Path()..addRect(r), _pale(c, .84));
          p.fond(Path()..addRect(Rect.fromLTRB(r.left, r.center.dy, r.right, r.bottom)), _pale(c, .6));
          p.icone(Icons.help_rounded, Offset(r.center.dx, r.top + 11), 11, c);
          _ecrire(p, _joli(q), Rect.fromLTRB(r.left + 3, r.top + 18, r.right - 3, r.center.dy - 3), max: 7);
          _ecrire(p, _joli(rep), Rect.fromLTRB(r.left + 3, r.center.dy + 6, r.right - 3, r.bottom - 6), max: 7, angle: pi);
          p.pli(r.centerLeft, r.centerRight);
          p.coupe(Path()..addRect(r));
        }
      },
    );

// ------------------------------------------------------------------ Les volumes
const maisonC = 45.0, maisonH = 52.0, maisonP = 24.0;
const maisonO = Offset(11, 70);
FeuilleKit _maison(Kit k) {
  final temple = k.modele == 'temple';
  final mur = temple ? const Color(0xFFF3E7CF) : _pale(k.couleur, .72);
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    dessin: (p) {
      const o = maisonO, c = maisonC, h = maisonH;
      for (var i = 0; i < 4; i++) {
        final r = Rect.fromLTWH(o.dx + i * c, o.dy, c, h);
        p.fond(Path()..addRect(r), i.isEven ? mur : Color.lerp(mur, Colors.black, .05)!);
        if (i.isEven) {
          final t = _poly([r.topLeft, Offset(r.center.dx, r.top - maisonP), r.topRight]);
          p.fond(t, mur);
          p.coupe(Path()
            ..moveTo(r.left, r.top)
            ..lineTo(r.center.dx, r.top - maisonP)
            ..lineTo(r.right, r.top));
          p.icone(temple ? Icons.star_rounded : Icons.favorite_rounded, Offset(r.center.dx, r.top - 7), 10, k.couleur);
        }
        if (temple) {
          for (var x = 0; x < 5; x++) {
            p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(r.left + 3 + x * 8.3, r.top + 6, 5.6, h - 10), const Radius.circular(1))), Colors.white);
            p.c.drawRect(Rect.fromLTWH(r.left + 3 + x * 8.3, r.top + 6, 5.6, h - 10), Paint()..style = PaintingStyle.stroke..strokeWidth = .4..color = const Color(0xFFB09A74));
          }
          p.fond(_rect(r.left, r.top, c, 5), const Color(0xFFD9B97A));
          p.fond(_rect(r.left, r.bottom - 4, c, 4), const Color(0xFFD9B97A));
        } else {
          if (i == 0) p.fond(Path()..addRRect(RRect.fromRectAndCorners(Rect.fromLTWH(r.center.dx - 7, r.bottom - 25, 14, 25), topLeft: const Radius.circular(7), topRight: const Radius.circular(7))), const Color(0xFF8A5A33));
          for (final x in i == 0 ? const <double>[] : const [-10.0, 10.0]) {
            final f = Rect.fromCenter(center: Offset(r.center.dx + x, r.top + 12), width: 11, height: 11);
            p.fond(Path()..addRect(f), const Color(0xFFBFE6FF));
            p.c.drawRect(f, Paint()..style = PaintingStyle.stroke..strokeWidth = 1..color = Colors.white);
          }
        }
        if (k.lignes.length > i) {
          final e = Rect.fromLTWH(r.left + 3, r.top + (i == 0 && !temple ? 7 : 27), c - 6, 13);
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(e, const Radius.circular(4))), const Color(0xF2FFFFFF));
          _ecrire(p, k.lignes[i], e.deflate(1.5), max: 6);
        }
        if (i > 0) p.pli(r.topLeft, r.bottomLeft);
      }
      p.colle([const Offset(11 + 4 * c, 72), const Offset(11 + 4 * c, 120), const Offset(11 + 4 * c + 7, 116), const Offset(11 + 4 * c + 7, 76)]);
      p.pli(const Offset(11 + 4 * c, 72), const Offset(11 + 4 * c, 120));
      p.coupe(Path()
        ..moveTo(o.dx + c, o.dy)
        ..lineTo(o.dx + 2 * c, o.dy)
        ..moveTo(o.dx + 3 * c, o.dy)
        ..lineTo(o.dx + 4 * c, o.dy)
        ..moveTo(o.dx, o.dy)
        ..lineTo(o.dx, o.dy + h)
        ..lineTo(o.dx + 4 * c, o.dy + h));
      // le toit : deux pentes
      final toit = toitMaison;
      p.fond(Path()..addRect(toit), temple ? const Color(0xFFD98A5A) : _rouge);
      for (var y = toit.top + 6; y < toit.bottom; y += 6) {
        for (var x = toit.left + ((y ~/ 6).isEven ? 0 : 4); x <= toit.right - 8; x += 8) {
          p.c.drawArc(Rect.fromLTWH(x, y - 6, 8, 6), 0, pi, false, Paint()..style = PaintingStyle.stroke..strokeWidth = .5..color = const Color(0x55000000));
        }
      }
      p.pli(toit.centerLeft, toit.centerRight);
      p.coupe(Path()..addRect(toit));
      p.texte('Le toit : plie-le en deux et colle-le en haut des murs.', const Offset(105, 226), 4.6, largeur: 170);
    },
  );
}

/// Chaque pente du toit couvre un peu plus que le pignon.
final toitPente = sqrt(maisonC * maisonC / 4 + maisonP * maisonP) + 5;
final toitMaison = Rect.fromCenter(center: const Offset(105, 176), width: maisonC + 12, height: toitPente * 2);

const pyramideBase = Rect.fromLTWH(70, 122, 70, 70);
const pyramidePente = 62.0;
FeuilleKit _pyramide(Kit k, [String page = '1 / 1', List<String>? textes]) => FeuilleKit(
      titre: k.titre,
      page: page,
      dessin: (p) {
        const b = pyramideBase;
        final faces = [
          [b.topLeft, b.topRight, Offset(b.center.dx, b.top - pyramidePente)],
          [b.topRight, b.bottomRight, Offset(b.right + pyramidePente, b.center.dy)],
          [b.bottomRight, b.bottomLeft, Offset(b.center.dx, b.bottom + pyramidePente)],
          [b.bottomLeft, b.topLeft, Offset(b.left - pyramidePente, b.center.dy)],
        ];
        p.fond(Path()..addRect(b), const Color(0xFFE5C687));
        for (final (i, f) in faces.indexed) {
          final m = (f[0] + f[1]) / 2, v = f[2] - m;
          p.fond(_poly(f), i.isEven ? const Color(0xFFF3D696) : const Color(0xFFECC97E));
          // les rangées de pierres
          for (var t = .12; t < 1; t += .12) {
            p.c.drawLine(Offset.lerp(f[0], f[2], t)!, Offset.lerp(f[1], f[2], t)!, Paint()..strokeWidth = .5..color = const Color(0xFFB98F4A));
          }
          final n = Offset(v.dy, -v.dx) / v.distance;
          p.colle([f[0], f[2], f[2] - n * 0 + (f[0] - m) / (f[0] - m).distance * 5, f[0] + (f[0] - m) / (f[0] - m).distance * 7 + v / v.distance * 8]);
          p.coupe(Path()
            ..moveTo(f[1].dx, f[1].dy)
            ..lineTo(f[2].dx, f[2].dy)
            ..lineTo(f[0].dx, f[0].dy));
          p.pli(f[0], f[1]);
          p.pli(f[0], f[2]);
          final o = m + v * .24, a = (f[1] - f[0]).direction;
          p.c
            ..save()
            ..translate(o.dx, o.dy)
            ..rotate(a);
          final e = Rect.fromCenter(center: Offset.zero, width: 44, height: 12);
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(e, const Radius.circular(4))), const Color(0xE6FFFFFF));
          _ecrire(p, (textes ?? k.lignes)[i % (textes ?? k.lignes).length], e.deflate(1.5), max: 6);
          p.c.restore();
        }
        p.texte('La base', b.center, 5, titre: true);
      },
    );

const tube = Rect.fromLTWH(11, 34, 180, 118);
const coneO = Offset(76, 170), coneR = 60.0;
FeuilleKit _tour(Kit k) {
  final fusee = k.modele == 'fusee';
  return FeuilleKit(
    titre: k.titre,
    page: '1 / 1',
    dessin: (p) {
      const t = tube;
      for (var i = 0; i < 5; i++) {
        p.fond(_rect(t.left, t.top + i * t.height / 5, t.width, t.height / 5), fusee ? (i == 0 || i == 4 ? k.couleur : const Color(0xFFF4F7FB)) : (i.isEven ? _rouge : Colors.white));
      }
      for (final (i, s) in k.lignes.indexed) {
        final x = t.left + t.width / 4 * (i + .5);
        if (fusee) {
          p.c.drawCircle(Offset(x, t.top + 42), 10, Paint()..color = const Color(0xFF9ED8F7));
          p.c.drawCircle(Offset(x, t.top + 42), 10, Paint()..style = PaintingStyle.stroke..strokeWidth = 2..color = Couleurs.encre);
        } else {
          p.fond(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: Offset(x, t.top + 12), width: 16, height: 16), const Radius.circular(8))), const Color(0xFFFFE08A));
        }
        final e = Rect.fromCenter(center: Offset(x, t.top + (fusee ? 74 : 60)), width: 40, height: 17);
        p.fond(Path()..addRRect(RRect.fromRectAndRadius(e, const Radius.circular(5))), const Color(0xF5FFFFFF));
        _ecrire(p, _joli(s), e.deflate(2), max: 7.5);
      }
      p.colle([t.topRight + const Offset(0, 3), t.bottomRight + const Offset(0, -3), t.bottomRight + const Offset(8, -8), t.topRight + const Offset(8, 8)]);
      p.pli(t.topRight + const Offset(0, 3), t.bottomRight + const Offset(0, -3));
      p.coupe(Path()..addRect(t));
      final demi = Path()
        ..addArc(Rect.fromCircle(center: coneO, radius: coneR), 0, pi)
        ..close();
      p.fond(demi, fusee ? _orange : _rouge);
      p.colle([coneO + const Offset(3, 0), coneO + const Offset(coneR - 3, 0), coneO + const Offset(coneR - 7, -6), coneO + const Offset(8, -6)]);
      p.coupe(demi);
      p.texte(fusee ? 'la pointe' : 'le toit', coneO + const Offset(0, 34), 6, titre: true, couleur: Colors.white);
      if (fusee) {
        for (var i = 0; i < 4; i++) {
          final o = Offset(146 + (i % 2) * 26, 172 + (i ~/ 2) * 44);
          final a = _poly([o, o + const Offset(20, 26), o + const Offset(20, 38), o + const Offset(0, 30)]);
          p.fond(a, k.couleur);
          p.colle([o, o + const Offset(0, 30), o + const Offset(-5, 28), o + const Offset(-5, 3)]);
          p.coupe(a);
        }
        p.texte('Quatre ailerons', const Offset(166, 262), 4.4, largeur: 60);
      } else {
        const o = Offset(166, 204);
        p.c.drawCircle(o, 27, Paint()..color = const Color(0xFF7FC5EE));
        p.c.drawCircle(o, 22, Paint()..color = const Color(0xFFB7A28A));
        p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: 27)));
        p.texte('le rocher', o, 5, titre: true);
      }
      p.texte('Roule le grand rectangle en tube, puis le demi-disque en chapeau pointu.', const Offset(105, 280), 4.4, largeur: 185);
    },
  );
}

/// Trois wagons : trois petites boîtes et leurs roues.
FeuilleKit _train(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        for (final (i, o) in wagonsO.indexed) {
          final c = const [_rouge, _bleu, _vert][i];
          _cubeFond(p, o, wagonC, (f, m) {
            p.fond(_rect(m.dx - wagonC / 2, m.dy - wagonC / 2, wagonC, wagonC), f == 0 ? Color.lerp(c, Colors.black, .2)! : c);
            if (f == 1 || f == 5) {
              final e = Rect.fromCenter(center: m + const Offset(0, -4), width: wagonC - 6, height: 11);
              p.fond(Path()..addRRect(RRect.fromRectAndRadius(e, const Radius.circular(3))), Colors.white);
              _ecrire(p, k.lignes[i], e.deflate(1), max: 5);
              for (final x in const [-8.0, 8.0]) {
                p.c.drawCircle(m + Offset(x, 11), 4.6, Paint()..color = Couleurs.encre);
                p.c.drawCircle(m + Offset(x, 11), 1.8, Paint()..color = _jaune);
              }
            }
            if (f == 2 || f == 3) p.c.drawCircle(m, 4, Paint()..color = _jaune);
          });
        }
        p.texte('Trois boîtes à plier : la locomotive et ses deux wagons. Accroche-les avec un peu de laine.', const Offset(166, 250), 4.6, largeur: 60);
      },
    );
const wagonC = 30.0;
const wagonsO = [Offset(40, 34), Offset(140, 34), Offset(90, 168)];
void _cubeFond(Patron p, Offset haut, double c, void Function(int, Offset) face) => _cube(p, haut, c, face, l: 6);

const grandeRoue = Offset(78, 118), petiteRoue = Offset(150, 222);
List<Offset> roueDentee(Offset o, int dents, double r) => [
      for (var i = 0; i < dents; i++)
        for (final (d, f) in const [(-.42, 0.0), (-.2, 1.0), (.2, 1.0), (.42, 0.0)]) o + Offset(cos((i + d) * 2 * pi / dents), sin((i + d) * 2 * pi / dents)) * (r - 4 + 8 * f),
    ];
FeuilleKit _engrenages(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        for (final (o, n, r, c) in const [(grandeRoue, 20, 60.0, _bleu), (petiteRoue, 10, 30.0, _orange)]) {
          final f = _poly(roueDentee(o, n, r));
          p.fond(f, c);
          p.c.drawCircle(o, r * .72, Paint()..color = _pale(c, .75));
          for (var i = 0; i < 6; i++) {
            final a = i * pi / 3;
            p.c.drawLine(o, o + Offset(cos(a), sin(a)) * r * .7, Paint()..strokeWidth = 2..color = c);
          }
          p.c.drawCircle(o + Offset(0, -r * .5), 4, Paint()..color = _rouge);
          p.c.drawCircle(o, 11, Paint()..color = Colors.white);
          p.texte('$n', o + const Offset(0, 5), 6, titre: true);
          p.coupe(Path()..addOval(Rect.fromCircle(center: o, radius: 1.6)));
          p.coupe(f);
        }
        p.texte('Colle les roues sur un carton épais. Fixe-les côte à côte avec deux attaches, dents contre dents.', const Offset(62, 226), 4.8, largeur: 95);
        p.texte('Le point rouge t\'aide à compter les tours.', const Offset(62, 252), 4.8, largeur: 95);
      },
    );

const tangramO = Offset(25, 50), tangramC = 160.0;

/// Les sept pièces du tangram, sur un carré de côté 1.
const piecesTangram = <List<Offset>>[
  [Offset(0, 0), Offset(1, 0), Offset(.5, .5)],
  [Offset(0, 0), Offset(.5, .5), Offset(0, 1)],
  [Offset(1, 0), Offset(1, .5), Offset(.75, .25)],
  [Offset(.5, .5), Offset(.75, .25), Offset(1, .5), Offset(.75, .75)],
  [Offset(.25, .75), Offset(.5, .5), Offset(.75, .75)],
  [Offset(1, .5), Offset(1, 1), Offset(.5, 1)],
  [Offset(0, 1), Offset(.25, .75), Offset(.75, .75), Offset(.5, 1)],
];
FeuilleKit _tangram(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        for (final (i, f) in piecesTangram.indexed) {
          final q = _poly([for (final x in f) tangramO + x * tangramC]);
          p.fond(q, _arcEnCiel[i]);
          p.coupe(q);
        }
        p.texte('Sept pièces pour tout inventer :', const Offset(105, 226), 6, titre: true, largeur: 180);
        for (final (i, t) in k.lignes.indexed) {
          p.texte(t.toLowerCase(), Offset(36 + i * 46, 242), 6, titre: true, largeur: 44, couleur: Color.lerp(_arcEnCiel[i], Colors.black, .2)!);
        }
        p.texte('Utilise les sept pièces à chaque fois, sans les superposer.', const Offset(105, 260), 4.6, largeur: 170);
      },
    );

Rect casesSymetrie(int i) => Rect.fromLTWH(13 + (i % 2) * 94.0, 34 + (i ~/ 2) * 120.0, 90, 116);
/// La moitié droite d'une figure, du haut vers le bas de l'axe.
List<Offset> contourDemi(int i) => switch (i) {
    0 => const [Offset(0, -26), Offset(8, -38), Offset(34, -42), Offset(38, -18), Offset(26, -2), Offset(32, 14), Offset(26, 34), Offset(8, 32), Offset(0, 14)],
    1 => const [Offset(0, -22), Offset(8, -36), Offset(24, -38), Offset(36, -24), Offset(32, -4), Offset(18, 18), Offset(0, 38)],
    2 => const [Offset(0, -44), Offset(16, -20), Offset(9, -20), Offset(26, 2), Offset(15, 2), Offset(34, 26), Offset(6, 26), Offset(6, 40), Offset(0, 40)],
    _ => const [Offset(0, -40), Offset(11, -13), Offset(38, -12), Offset(17, 6), Offset(25, 34), Offset(0, 18)],
  };
Path demiForme(int i, Offset o) => Path()..addPolygon([for (final q in contourDemi(i)) o + q], false);

FeuilleKit _symetrie(Kit k) => FeuilleKit(
      titre: k.titre,
      page: '1 / 1',
      dessin: (p) {
        for (var i = 0; i < 4; i++) {
          final r = casesSymetrie(i), c = _arcEnCiel[[4, 3, 2, 5][i]], o = r.center;
          p.fond(Path()..addRect(r), _pale(c, .82));
          final f = demiForme(i, o);
          p.fond(Path.from(f)..close(), c);
          // l'autre moitié, en gris : c'est le pli qui la fait apparaître
          p.c
            ..save()
            ..translate(2 * o.dx, 0)
            ..scale(-1, 1);
          p.fond(Path.from(f)..close(), _pale(c, .6));
          p.c.restore();
          p.coupe(f);
          p.pli(Offset(o.dx, r.top), Offset(o.dx, r.bottom));
          p.coupe(Path()..addRect(r));
          p.texte(k.lignes[i], Offset(r.center.dx, r.bottom - 5), 5.4, titre: true);
        }
        p.texte('Plie sur l\'axe bleu, coupe le trait plein à travers les deux épaisseurs, puis ouvre !', const Offset(105, 280), 4.6, largeur: 185);
      },
    );

List<Rect> billets() => [...grille(8, 2, 78, 30, y0: 34), for (var i = 0; i < 24; i++) Rect.fromLTWH(12 + (i % 8) * 23.4, 160 + (i ~/ 8) * 24.0, 22, 22)];
List<FeuilleKit> _marchande(Kit k) => [
      FeuilleKit(
        titre: '${k.titre} : l\'argent pour jouer',
        page: '1 / 2',
        dessin: (p) {
          const v = [5, 5, 5, 5, 10, 10, 10, 20];
          for (final (i, r) in billets().indexed) {
            if (i < 8) {
              final c = {5: _vert, 10: _orange, 20: _bleu}[v[i]]!;
              p.fond(Path()..addRect(r), _pale(c, .6));
              p.c.drawRRect(RRect.fromRectAndRadius(r.deflate(2), const Radius.circular(3)), Paint()..style = PaintingStyle.stroke..strokeWidth = 1..color = c);
              p.texte('${v[i]} €', r.center + const Offset(-14, 0), 14, titre: true);
              p.icone(Icons.forest_rounded, r.center + const Offset(22, -2), 15, c);
              p.texte('billet pour jouer', r.center + const Offset(22, 9), 3);
              p.coupe(Path()..addRect(r));
            } else {
              final deux = i >= 20;
              p.c.drawCircle(r.center, 10, Paint()..color = deux ? const Color(0xFFD9DEE6) : const Color(0xFFF5CF62));
              p.c.drawCircle(r.center, 7, Paint()..color = deux ? const Color(0xFFF5CF62) : const Color(0xFFFBE59A));
              p.texte(deux ? '2 €' : '1 €', r.center, 6.4, titre: true);
              p.coupe(Path()..addOval(Rect.fromCircle(center: r.center, radius: 10)));
            }
          }
          p.texte('De la monnaie en papier, seulement pour jouer.', const Offset(105, 242), 5, largeur: 170);
        },
      ),
      FeuilleKit(
        titre: '${k.titre} : les étiquettes',
        page: '2 / 2',
        dessin: (p) {
          for (final (i, r) in grille(6, 2, 92, 76, y0: 36).indexed) {
            final (nom, prix) = (k.lignes[i].split(' : ').first, k.lignes[i].split(' : ').last);
            _carteTexte(p, r, '', _arcEnCiel[i]);
            _ecrire(p, nom, Rect.fromLTRB(r.left + 5, r.top + 6, r.right - 5, r.top + 34), max: 11);
            p.c.drawCircle(Offset(r.center.dx, r.top + 52), 17, Paint()..color = _arcEnCiel[i]);
            _ecrire(p, _joli(prix), Rect.fromCenter(center: Offset(r.center.dx, r.top + 52), width: 28, height: 18), max: 13, couleur: i == 5 ? Couleurs.encre : Colors.white);
          }
        },
      ),
    ];

/// Les pages d'un jeu fait avec un modèle.
List<FeuilleKit> _duModele(Kit k) => switch (k.modele) {
      'tri' => _tri(k),
      'ordre' => _ordre(k),
      'paires' || 'drapeaux' => _paires(k),
      'eclair' => _eclair(k),
      'roue' => _roue(k),
      'de' => [_cubeTexte(k, fente: false)],
      'boite' || 'coffre' => [_cubeTexte(k, fente: true)],
      'dominos' => [_dominosTexte(k)],
      'cocotte' => [_cocotte(k)],
      'parcours' => [..._oie(k), _questions(k, '3 / 3')],
      'marionnettes' => [_marionnettes(k)],
      'puzzle' => [_puzzle(k)],
      'maison' || 'temple' => [_maison(k)],
      'pyramide' => [_pyramide(k)],
      'solides' => [_cubeTexte(k, fente: false), _pyramide(k, '2 / 2', const ['5 faces', '8 arêtes', '5 sommets', '4 triangles'])],
      'fusee' || 'phare' => [_tour(k)],
      'train' => [_train(k)],
      'engrenages' => [_engrenages(k)],
      'tangram' => [_tangram(k)],
      'symetrie' => [_symetrie(k)],
      'billets' => _marchande(k),
      'sudoku' => _sudoku(k),
      'echiquier' => _echiquier(k),
      'labyrinthe' => [_labyrinthe(k), _oie(k)[1]],
      _ => const [],
    };
