import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../data/cantine.dart';
import '../data/progres.dart';
import 'carnets_pdf.dart' show illustrationPapier;

/// Un tome du « Livre de recettes de l'école de Riko » : une recette par page, à cuisiner ensemble.
class TomeRecettes {
  const TomeRecettes(this.id, this.nom, this.texte, this.recettes);
  final String id, nom, texte;
  final List<Recette> recettes;

  static const parSommaire = 56;

  /// La couverture, les règles de la cuisine, le sommaire, une page par recette, et la page de fin.
  int get pages => recettes.isEmpty ? 0 : 3 + (recettes.length / parSommaire).ceil() + recettes.length;

  /// Mesuré sur les tomes, en octets.
  double get poids => 420000.0 + recettes.length * 62000;
  String get fichier => 'Livre-de-recettes-Riko-$id';

  static List<TomeRecettes> tous(Cantine c, Progres? p) {
    List<Recette> de(bool Function(Recette) f) => [for (final r in c.recettes) if (f(r)) r];
    List<Recette> repas(Set<Repas> l) => de((r) => l.contains(r.repas) && r.fete == null && r.pays == null);
    final plats = repas({Repas.plat}), monde = de((r) => r.pays != null && r.fete == null)..sort((a, b) => simple(a.pays!).compareTo(simple(b.pays!)));
    // jamais plus de 260 recettes par tome : le téléphone garde de la mémoire
    List<TomeRecettes> coupe(String id, String nom, String texte, List<Recette> l) {
      final n = (l.length / 260).ceil(), pas = n == 0 ? 0 : (l.length / n).ceil();
      return [for (var i = 0; i < n; i++) TomeRecettes(n == 1 ? id : '$id-${i + 1}', n == 1 ? nom : '$nom, tome ${i + 1}', texte, l.skip(i * pas).take(pas).toList())];
    }

    final miennes = p == null ? <Recette>[] : [for (final id in {...CartesRecettes.aimees(p), ...CartesRecettes.de(p).keys}) ?c.parId[id]];
    return [
      TomeRecettes('100-recettes', 'Cent recettes pour commencer', 'Un choix facile et varié, du petit déjeuner au dîner, avec les fêtes.', centRecettes(c)),
      TomeRecettes('mes-recettes', 'Mes recettes à moi', 'Tes recettes préférées et celles que tu as cuisinées.', miennes.take(260).toList()),
      ...coupe('petits-dejeuners-gouters', 'Matins et goûters', 'Les petits déjeuners, les goûters et les boissons.', repas({Repas.petitDej, Repas.gouter, Repas.boisson})),
      ...coupe('entrees', 'Les entrées', 'Soupes, salades et crudités.', repas({Repas.entree})),
      ...coupe('plats', 'Les plats', 'Légumes, poissons, viandes, et de quoi les accompagner.', [...plats, ...repas({Repas.accompagnement})]),
      ...coupe('desserts', 'Fromages et desserts', 'Pour finir le repas en douceur.', repas({Repas.fromage, Repas.dessert})),
      ...coupe('monde', 'Les recettes du monde', 'Cent pays à table, du plus proche au plus lointain.', monde),
      TomeRecettes('noel', 'Les recettes de Noël', 'Du goûter au réveillon.', de((r) => r.fete == 'noel')),
      TomeRecettes('nouvel-an-paques', 'Jour de l\'an et Pâques', 'Des recettes pour faire la fête.', de((r) => const {'nouvel-an', 'paques', 'halloween'}.contains(r.fete))),
    ];
  }

  /// Un choix fixe et varié : des recettes faciles et courtes de chaque repas, quelques pays et les fêtes.
  static List<Recette> centRecettes(Cantine c) {
    final pris = <Recette>[];
    void prendre(int n, bool Function(Recette) f) {
      final l = [for (final r in c.recettes) if (f(r) && r.minutes <= 60 && !pris.contains(r)) r]..sort((a, b) => a.niveau != b.niveau ? a.niveau - b.niveau : a.n - b.n);
      // réparties sur toute la liste, pour ne pas prendre dix fois la même idée
      final faciles = l.where((r) => r.niveau == 1).length >= n ? l.where((r) => r.niveau == 1).toList() : l;
      for (var i = 0; i < n && i < faciles.length; i++) {
        pris.add(faciles[i * faciles.length ~/ n]);
      }
    }

    bool simpleDe(Recette r, Repas x) => r.repas == x && r.fete == null && r.pays == null;
    prendre(11, (r) => simpleDe(r, Repas.petitDej));
    prendre(13, (r) => simpleDe(r, Repas.entree));
    prendre(9, (r) => simpleDe(r, Repas.plat) && r.vegetarienne);
    prendre(7, (r) => simpleDe(r, Repas.plat) && r.sorte == 'poisson');
    prendre(7, (r) => simpleDe(r, Repas.plat) && r.sorte == 'viande');
    prendre(6, (r) => simpleDe(r, Repas.accompagnement));
    prendre(12, (r) => r.pays != null && r.fete == null && r.repas == Repas.plat);
    prendre(13, (r) => simpleDe(r, Repas.dessert));
    prendre(9, (r) => simpleDe(r, Repas.gouter));
    prendre(4, (r) => simpleDe(r, Repas.boisson));
    prendre(4, (r) => r.fete == 'noel');
    prendre(2, (r) => r.fete == 'nouvel-an');
    prendre(3, (r) => r.fete == 'paques');
    return pris;
  }
}

typedef _Travail = ({TomeRecettes tome, Map<String, Uint8List> images, List<Uint8List> polices, FeuilleCourses? courses, int? personnes});

/// Ce que la feuille de courses imprime : une ligne par produit, déjà rangée par rayon.
typedef FeuilleCourses = ({List<({String rayon, int couleur, List<({String nom, String combien, String? image, bool pris})> lignes})> rayons, List<String> placard, List<({String nom, int personnes, int kcal})> recettes});

/// Une seule recette, prête à poser sur le plan de travail, pour [personnes].
Future<Uint8List> pdfUneRecette(Recette r, int personnes, {void Function(double)? avance}) => _fabriquer((tome: TomeRecettes(r.id, r.nom, '', [r]), courses: null, personnes: personnes), avance);

/// La liste de courses à cocher, suivie des recettes choisies si [recettes] n'est pas vide.
Future<Uint8List> pdfCourses(FeuilleCourses f, List<Recette> recettes, {void Function(double)? avance}) => _fabriquer((tome: TomeRecettes('courses', 'Ma liste de courses', '', recettes), courses: f, personnes: null), avance);

Future<Uint8List> _fabriquer(({TomeRecettes tome, FeuilleCourses? courses, int? personnes}) t, void Function(double)? avance) async {
  final aFaire = <String, int>{
    if (t.courses != null) 'assets/profs/riko.webp': 240,
    for (final r in t.tome.recettes) ...{r.image: 700, ?r.imageHote: 220, ?r.drapeau: 60},
    if (t.courses case final f?) for (final x in f.rayons) for (final l in x.lignes) if (l.image case final i?) i: 90,
  };
  final images = <String, Uint8List>{};
  for (final (n, MapEntry(key: chemin, value: largeur)) in aFaire.entries.indexed) {
    if (await illustrationPapier(chemin, largeur) case final o?) images[chemin] = o;
    avance?.call(.9 * (n + 1) / aFaire.length);
  }
  final pdf = await compute(_miseEnPage, (tome: t.tome, images: images, polices: await _polices(), courses: t.courses, personnes: t.personnes));
  avance?.call(1);
  return pdf;
}

Future<List<Uint8List>> _polices() async => [
      for (final f in const ['Nunito-600', 'Nunito-800', 'Baloo2-800', 'Baloo2-600'])
        if (await rootBundle.load('assets/fonts/$f.ttf') case final o) Uint8List.fromList(o.buffer.asUint8List(o.offsetInBytes, o.lengthInBytes)),
    ];

/// Fabrique un tome, dans le téléphone et sans connexion.
Future<Uint8List> pdfRecettes(TomeRecettes t, {void Function(double)? avance, bool Function()? arrete}) async {
  final aFaire = <String, int>{
    'assets/cantine/decor-couverture.webp': 1000,
    'assets/cantine/decor-assiette.webp': 420,
    'assets/profs/riko.webp': 300,
    for (final r in t.recettes) ...{r.image: 460, ?r.imageHote: 150, ?r.drapeau: 60},
  };
  final images = <String, Uint8List>{};
  var n = 0;
  for (final MapEntry(key: chemin, value: largeur) in aFaire.entries) {
    if (arrete?.call() ?? false) return Uint8List(0);
    if (await illustrationPapier(chemin, largeur) case final o?) images[chemin] = o;
    avance?.call(.92 * ++n / aFaire.length);
  }
  final pdf = await compute(_miseEnPage, (tome: t, images: images, polices: await _polices(), courses: null, personnes: null));
  avance?.call(1);
  return pdf;
}

Future<Uint8List> _miseEnPage(_Travail t) => _Livre(t).faire();

const _encre = PdfColor.fromInt(0xFF3A2A1C), _orange = PdfColor.fromInt(0xFFC9560C), _vert = PdfColor.fromInt(0xFF1F6B45), _creme = PdfColor.fromInt(0xFFFFF8EC), _pale = PdfColor.fromInt(0xFFFFEBD6), _jaune = PdfColor.fromInt(0xFFFFF0C2);
final _l = PdfPageFormat.a4.width, _h = PdfPageFormat.a4.height;

class _Livre {
  _Livre(this.t) : texte = pw.Font.ttf(ByteData.sublistView(t.polices[0])), gras = pw.Font.ttf(ByteData.sublistView(t.polices[1])), titre = pw.Font.ttf(ByteData.sublistView(t.polices[2])), secours = pw.Font.ttf(ByteData.sublistView(t.polices[3]));
  final _Travail t;
  final pw.Font texte, gras, titre, secours;
  late final _images = {for (final e in t.images.entries) e.key: pw.MemoryImage(e.value)};
  List<Recette> get recettes => t.tome.recettes;
  int get _sommaires => (recettes.length / TomeRecettes.parSommaire).ceil();

  /// Les signes absents des polices des livres.
  static String _net(String s) => s.replaceAll('½', '1/2').replaceAll('¼', '1/4').replaceAll('¾', '3/4').replaceAll('\u202f', '\u00a0').replaceAll('’', '\'').replaceAllMapped(RegExp(' ([?!:;»%])'), (m) => '\u00a0${m[1]}');
  pw.Widget _t(String s, double taille, {PdfColor couleur = _encre, bool fort = false, bool grand = false, pw.TextAlign? a, int? lignes}) =>
      pw.Text(_net(s), textAlign: a, maxLines: lignes, overflow: pw.TextOverflow.clip, style: pw.TextStyle(font: grand ? titre : fort ? gras : texte, fontFallback: [secours, texte], fontSize: taille, color: couleur, height: grand ? .95 : 1.1));
  pw.Widget _image(String? chemin, {double? l, double? h, pw.BoxFit fit = pw.BoxFit.cover}) => _images[chemin] == null ? pw.SizedBox(width: l, height: h) : pw.Image(_images[chemin]!, width: l, height: h, fit: fit);

  Future<Uint8List> faire() {
    final doc = pw.Document(title: 'Le livre de recettes de l\'école de Riko : ${t.tome.nom}', author: 'L\'école de Riko');
    void page(pw.Widget w, {bool fond = true}) => doc.addPage(pw.Page(
          pageTheme: pw.PageTheme(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, buildBackground: (_) => pw.FullPage(ignoreMargins: true, child: pw.Container(color: fond ? _creme : PdfColors.white))),
          build: (_) => w,
        ));
    if (t.courses != null || t.personnes != null) {
      if (t.courses case final f?) {
        for (final w in _courses(f)) {
          page(w, fond: false);
        }
      }
      for (final r in recettes) {
        page(_recette(r, null), fond: false);
      }
      return doc.save();
    }
    page(_couverture());
    page(_regles());
    for (var i = 0; i < _sommaires; i++) {
      page(_sommaire(i));
    }
    for (final (i, r) in recettes.indexed) {
      page(_recette(r, 3 + _sommaires + i), fond: false);
    }
    page(_fin());
    return doc.save();
  }

  pw.Widget _couverture() => pw.Stack(children: [
        pw.Positioned.fill(child: _image('assets/cantine/decor-couverture.webp', l: _l, h: _h)),
        pw.Positioned(
          left: 46,
          right: 46,
          top: 52,
          child: pw.Container(
            padding: const pw.EdgeInsets.fromLTRB(24, 20, 24, 20),
            decoration: pw.BoxDecoration(color: PdfColors.white, borderRadius: pw.BorderRadius.circular(26), border: pw.Border.all(color: _orange, width: 5)),
            child: pw.Column(children: [
              _t('Le livre de recettes', 42, grand: true, couleur: _orange, a: pw.TextAlign.center),
              _t('de l\'école de Riko', 32, grand: true, a: pw.TextAlign.center),
              pw.SizedBox(height: 6),
              _t(t.tome.nom, 20, grand: true, couleur: _vert, a: pw.TextAlign.center),
            ]),
          ),
        ),
        pw.Positioned(left: 0, right: 0, bottom: 120, child: pw.Center(child: _image('assets/profs/riko.webp', h: 250, fit: pw.BoxFit.contain))),
        pw.Positioned(
          left: 60,
          right: 60,
          bottom: 40,
          child: pw.Container(
            padding: const pw.EdgeInsets.all(14),
            decoration: pw.BoxDecoration(color: _orange, borderRadius: pw.BorderRadius.circular(18)),
            child: pw.Column(children: [_t('${recettes.length} recette${recettes.length > 1 ? 's' : ''} à cuisiner ensemble', 22, grand: true, couleur: PdfColors.white, a: pw.TextAlign.center), _t('Les recettes FoodEatUp', 13, fort: true, couleur: PdfColors.white)]),
          ),
        ),
      ]);

  pw.Widget _regles() {
    const l = [
      ('Un adulte cuisine toujours avec toi.', 'Dans chaque recette, les étapes orange sont pour lui : le feu, le four, les couteaux et les appareils.'),
      ('Lave-toi les mains.', 'Avec du savon, avant de commencer, et après avoir touché de la viande, du poisson ou des œufs crus.'),
      ('Attache tes cheveux, remonte tes manches.', 'Et mets un tablier !'),
      ('Lis la recette en entier.', 'Puis pose tous les ingrédients sur la table.'),
      ('Regardez les allergènes ensemble.', 'La liste de la page aide, mais un adulte vérifie toujours l\'étiquette de chaque produit.'),
      ('Goûte quand c\'est cuit.', 'Pas de viande, de poisson, d\'œuf ni de pâte crus.'),
      ('Range et nettoie.', 'Un bon chef laisse une cuisine propre.'),
    ];
    return pw.Padding(
      padding: const pw.EdgeInsets.fromLTRB(46, 44, 46, 30),
      child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
        _t('Les règles du chef', 34, grand: true, couleur: _orange),
        pw.SizedBox(height: 14),
        for (final (i, (a, b)) in l.indexed)
          pw.Padding(
            padding: const pw.EdgeInsets.only(bottom: 13),
            child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
              _numero('${i + 1}', _vert, 30),
              pw.SizedBox(width: 12),
              pw.Expanded(child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t(a, 16.5, grand: true), _t(b, 13)])),
            ]),
          ),
        pw.Spacer(),
        pw.Container(
          padding: const pw.EdgeInsets.all(16),
          decoration: pw.BoxDecoration(color: PdfColors.white, borderRadius: pw.BorderRadius.circular(20)),
          child: pw.Row(children: [
            _image('assets/cantine/decor-assiette.webp', l: 165, h: 165),
            pw.SizedBox(width: 16),
            pw.Expanded(
              child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                _t('Une assiette équilibrée', 19, grand: true),
                pw.SizedBox(height: 4),
                _t('Une moitié de légumes. Un quart de féculents. Un quart de protéines : légumes secs, œufs, poisson ou viande. Un fruit pour finir, et de l\'eau à volonté.', 13),
                pw.SizedBox(height: 6),
                _t('Aucun aliment n\'est interdit : on varie, on goûte, et on écoute sa faim.', 13, fort: true, couleur: _vert),
              ]),
            ),
          ]),
        ),
      ]),
    );
  }

  pw.Widget _numero(String n, PdfColor c, double d) => pw.Container(width: d, height: d, alignment: pw.Alignment.center, decoration: pw.BoxDecoration(color: c, shape: pw.BoxShape.circle), child: _t(n, d * .5, grand: true, couleur: PdfColors.white));

  pw.Widget _sommaire(int k) {
    final debut = k * TomeRecettes.parSommaire, l = recettes.skip(debut).take(TomeRecettes.parSommaire).toList(), moitie = TomeRecettes.parSommaire ~/ 2;
    pw.Widget colonne(int de) => pw.Column(children: [
          for (final (i, r) in l.skip(de).take(moitie).indexed)
            pw.SizedBox(
              height: 24.6,
              child: pw.Row(children: [
                pw.Container(width: 7, height: 7, decoration: pw.BoxDecoration(color: PdfColor.fromInt(r.repas.couleur.toARGB32()), shape: pw.BoxShape.circle)),
                pw.SizedBox(width: 5),
                pw.Expanded(child: _t(r.nom, r.nom.length > 78 ? 8 : 9.5, fort: true, lignes: 2)),
                pw.SizedBox(width: 6),
                _t('${3 + _sommaires + debut + de + i}', 11, grand: true, couleur: _orange),
              ]),
            ),
        ]);
    return pw.Padding(
      padding: const pw.EdgeInsets.fromLTRB(36, 36, 36, 24),
      child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
        _t(k == 0 ? 'Au menu' : 'Au menu (suite)', 30, grand: true, couleur: _orange),
        pw.SizedBox(height: 8),
        pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [pw.Expanded(child: colonne(0)), pw.SizedBox(width: 22), pw.Expanded(child: colonne(moitie))]),
      ]),
    );
  }

  /// La liste : deux colonnes de cases à cocher, qui passent à la feuille suivante quand elles sont pleines.
  List<pw.Widget> _courses(FeuilleCourses f) {
    const hauteurLigne = 25.0, hauteurTitre = 31.0;
    final blocs = <(double, pw.Widget)>[];
    void rayon(String nom, PdfColor c, List<({String nom, String combien, String? image, bool pris})> l) {
      pw.Widget titre(String x) => pw.Container(height: hauteurTitre - 7, margin: const pw.EdgeInsets.only(top: 5, bottom: 2), padding: const pw.EdgeInsets.symmetric(horizontal: 10), alignment: pw.Alignment.centerLeft, decoration: pw.BoxDecoration(color: c, borderRadius: pw.BorderRadius.circular(8)), child: _t(x, 13.5, grand: true, couleur: PdfColors.white));
      for (final (i, x) in l.indexed) {
        final ligne = pw.SizedBox(
          height: hauteurLigne,
          child: pw.Row(children: [
            pw.Container(width: 13, height: 13, alignment: pw.Alignment.center, decoration: pw.BoxDecoration(color: x.pris ? _vert : PdfColors.white, border: pw.Border.all(color: x.pris ? _vert : c, width: 1.6), borderRadius: pw.BorderRadius.circular(3.5))),
            pw.SizedBox(width: 6),
            pw.Container(width: 22, height: 23, alignment: pw.Alignment.center, child: _images[x.image] == null ? null : pw.Image(_images[x.image]!, fit: pw.BoxFit.contain)),
            pw.SizedBox(width: 6),
            pw.Expanded(child: _t(x.nom, 11, fort: true, lignes: 2)),
            pw.SizedBox(width: 5),
            pw.ConstrainedBox(constraints: const pw.BoxConstraints(maxWidth: 104), child: _t(x.combien, 10, couleur: c, fort: true, a: pw.TextAlign.right, lignes: 2)),
          ]),
        );
        // le titre d'un rayon ne reste jamais seul en bas d'une colonne
        blocs.add(i == 0 ? (hauteurLigne + hauteurTitre, pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [titre(nom), ligne])) : (hauteurLigne, ligne));
      }
    }

    for (final x in f.rayons) {
      rayon(x.rayon, PdfColor.fromInt(x.couleur), x.lignes);
    }
    final pages = <pw.Widget>[];
    var reste = blocs;
    do {
      final premiere = pages.isEmpty, place = premiere ? 520.0 : 700.0, colonnes = [<pw.Widget>[], <pw.Widget>[]];
      for (final c in colonnes) {
        var h = 0.0;
        while (reste.isNotEmpty && h + reste.first.$1 <= place) {
          h += reste.first.$1;
          c.add(reste.first.$2);
          reste = reste.sublist(1);
        }
      }
      pages.add(pw.Padding(
        padding: const pw.EdgeInsets.fromLTRB(32, 26, 32, 20),
        child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
          if (premiere)
            pw.SizedBox(
              height: 104,
              child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                _image('assets/profs/riko.webp', h: 100, l: 62, fit: pw.BoxFit.contain),
                pw.SizedBox(width: 12),
                pw.Expanded(
                  child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                    _t('Notre liste de courses', 29, grand: true, couleur: _orange),
                    if (f.recettes.isNotEmpty) _t('Pour cuisiner : ${f.recettes.take(4).map((r) => '${r.nom} (${r.personnes})').join(', ')}${f.recettes.length > 4 ? ' et ${f.recettes.length - 4} autres' : ''}.', 10.5, lignes: 3),
                    pw.Spacer(),
                    _t('Qui fait les courses ?  ______________________________', 11.5, fort: true, couleur: _vert),
                  ]),
                ),
              ]),
            )
          else
            _t('Notre liste de courses (suite)', 20, grand: true, couleur: _orange),
          pw.SizedBox(height: 8),
          pw.Expanded(
            child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
              pw.Expanded(child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: colonnes[0])),
              pw.SizedBox(width: 22),
              pw.Expanded(child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: colonnes[1])),
            ]),
          ),
          if (reste.isEmpty && f.placard.isNotEmpty)
            pw.Container(
              padding: const pw.EdgeInsets.all(10),
              decoration: pw.BoxDecoration(color: _jaune, borderRadius: pw.BorderRadius.circular(12)),
              child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t('À vérifier dans le placard', 12.5, grand: true), _t(f.placard.join(', '), f.placard.length > 25 ? 8.5 : 10, lignes: 5)]),
            ),
          pw.SizedBox(height: 6),
          pw.Row(mainAxisAlignment: pw.MainAxisAlignment.spaceBetween, children: [_t('L\'école de Riko · Les recettes FoodEatUp', 8.5), _t('Allergie ? Un adulte lit toujours les étiquettes.', 8.5)]),
        ]),
      ));
    } while (reste.isNotEmpty);
    return pages;
  }

  String _combien(Ingredient i, Recette r) {
    final q = quantite(i, r.pour, t.personnes ?? r.pour);
    return q.isEmpty ? '' : ' : $q';
  }

  pw.Widget _recette(Recette r, int? page) {
    final couleur = PdfColor.fromInt(r.repas.couleur.toARGB32());
    final longueur = r.etapes.fold(0, (n, e) => n + e.texte.length + 45), corps = longueur > 1700 ? 9.2 : longueur > 1250 ? 10.2 : longueur > 850 ? 11.2 : 12.2;
    pw.Widget bloc(PdfColor fond, pw.Widget w) => pw.Container(padding: const pw.EdgeInsets.fromLTRB(10, 8, 10, 8), decoration: pw.BoxDecoration(color: fond, borderRadius: pw.BorderRadius.circular(12)), child: w);
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
      pw.Container(
        color: couleur,
        height: 40,
        padding: const pw.EdgeInsets.symmetric(horizontal: 30),
        child: pw.Row(children: [
          pw.Expanded(child: _t([r.repas.nom, ?r.pays, if (r.fete != null) fetesCantine[r.fete]!.$1].join('  ·  '), 16, grand: true, couleur: PdfColors.white)),
          if (r.drapeau != null) _image(r.drapeau, h: 20, fit: pw.BoxFit.contain),
        ]),
      ),
      pw.Expanded(
        child: pw.Padding(
          padding: const pw.EdgeInsets.fromLTRB(30, 16, 30, 8),
          child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
            pw.SizedBox(
              height: 172,
              child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
                pw.ClipRRect(horizontalRadius: 18, verticalRadius: 18, child: _image(r.image, l: 229, h: 172)),
                pw.SizedBox(width: 16),
                pw.Expanded(
                  child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                    _t(r.nom, r.nom.length > 70 ? 17 : r.nom.length > 38 ? 20 : 25, grand: true, couleur: couleur, lignes: 4),
                    pw.SizedBox(height: 5),
                    pw.Expanded(child: _t(r.texte, r.texte.length > 170 ? 10 : 11.5, lignes: 5)),
                    _t(['Pour ${t.personnes ?? r.pour}', 'Préparer ${r.preparation} min', if (r.cuisson > 0) 'Cuire ${r.cuisson} min', if (r.repos > 0) 'Attendre ${r.repos >= 60 ? '${r.repos ~/ 60} h${r.repos % 60 == 0 ? '' : ' ${r.repos % 60}'}' : '${r.repos} min'}'].join('  ·  '), 11, fort: true, couleur: couleur),
                  ]),
                ),
              ]),
            ),
            pw.SizedBox(height: 12),
            pw.Expanded(
              child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                pw.SizedBox(
                  width: 178,
                  child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
                    bloc(
                      _pale,
                      pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
                        _t('Il te faut', 16, grand: true, couleur: _orange),
                        for (final i in r.ingredients)
                          pw.Padding(
                            padding: const pw.EdgeInsets.only(top: 3.5),
                            child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                              pw.Container(width: 8, height: 8, margin: const pw.EdgeInsets.only(top: 2.5, right: 5), decoration: pw.BoxDecoration(border: pw.Border.all(color: _orange, width: 1.2), borderRadius: pw.BorderRadius.circular(2))),
                              pw.Expanded(child: _t('${i.nom}${_combien(i, r)}', r.ingredients.length > 10 ? 9.4 : 10.6)),
                            ]),
                          ),
                      ]),
                    ),
                    pw.SizedBox(height: 8),
                    if (r.imageHote != null && r.mot != null && corps > 10) pw.Row(children: [_image(r.imageHote, h: 78, l: 62, fit: pw.BoxFit.contain), pw.SizedBox(width: 6), pw.Expanded(child: _t(r.mot!, 9.4, fort: true, lignes: 7))]),
                  ]),
                ),
                pw.SizedBox(width: 16),
                pw.Expanded(
                  child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
                    for (final (i, e) in r.etapes.indexed)
                      pw.Padding(
                        padding: pw.EdgeInsets.only(bottom: corps > 11 ? 8 : 5),
                        child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                          _numero('${i + 1}', e.adulte ? _orange : _vert, 21),
                          pw.SizedBox(width: 8),
                          pw.Expanded(
                            child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                              pw.Row(children: [pw.Flexible(child: _t(e.titre, corps + 2, grand: true)), pw.SizedBox(width: 6), _t(e.adulte ? 'avec un adulte' : 'à toi', corps - 1.5, fort: true, couleur: e.adulte ? _orange : _vert)]),
                              _t(e.texte, corps),
                            ]),
                          ),
                        ]),
                      ),
                    if (r.four != null && r.cuisson > 0) _t('Température : ${r.four} °C. C\'est l\'adulte qui règle.', corps, fort: true, couleur: _orange),
                  ]),
                ),
              ]),
            ),
            if (r.astuce != null && corps > 9.5) bloc(PdfColors.green50, _t('Astuce : ${r.astuce}', 10, lignes: 3)),
            pw.SizedBox(height: 5),
            bloc(_jaune, _t('${r.allergenes.isEmpty ? 'Pas d\'allergène connu dans la liste' : 'Allergènes : ${{for (final a in r.allergenes) nomAllergene(a)}.join(', ')}'}. Un adulte vérifie toujours les étiquettes.', 10, fort: true)),
            pw.SizedBox(height: 5),
            pw.Row(children: [
              pw.Expanded(child: _t('Pour une portion (estimation) : ${r.kcal} kcal, protéines ${r.proteines} g, glucides ${r.glucides} g, lipides ${r.lipides} g.', 8.5)),
              _t('Cuisinée le ____ / ____ / ____', 10, fort: true, couleur: couleur),
            ]),
          ]),
        ),
      ),
      pw.Container(height: 22, padding: const pw.EdgeInsets.symmetric(horizontal: 30), child: pw.Row(mainAxisAlignment: pw.MainAxisAlignment.spaceBetween, children: [_t('L\'école de Riko · Les recettes FoodEatUp · carte n° ${r.n}', 8.5), _t(page == null ? '' : '$page', 12, grand: true, couleur: couleur)])),
    ]);
  }

  pw.Widget _fin() => pw.Padding(
        padding: const pw.EdgeInsets.fromLTRB(46, 44, 46, 30),
        child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
          _t('Ma recette à moi', 34, grand: true, couleur: _orange),
          _t('Invente une recette avec un adulte, et dessine-la !', 14),
          pw.SizedBox(height: 14),
          pw.Container(height: 230, decoration: pw.BoxDecoration(color: PdfColors.white, border: pw.Border.all(color: _orange, width: 2.5), borderRadius: pw.BorderRadius.circular(20))),
          for (final x in const ['Son nom :', 'Il faut :', '', '', 'On fait :', '', '', '', '', ''])
            pw.Container(height: 34, alignment: pw.Alignment.bottomLeft, decoration: const pw.BoxDecoration(border: pw.Border(bottom: pw.BorderSide(color: _encre, width: .7))), child: x.isEmpty ? pw.SizedBox() : _t(x, 14, grand: true, couleur: _vert)),
          pw.Spacer(),
          _t('Valeurs des recettes : estimations. Valeurs des aliments dans l\'application : table Ciqual 2025, ANSES.', 8.5),
        ]),
      );
}
