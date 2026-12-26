import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:image/image.dart' as img;
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import '../data/progres.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_kit.dart';
import '../widgets/carte_pays.dart';
import '../widgets/equipe.dart';
import '../widgets/feuilles_kits.dart';
import '../widgets/permis_riko.dart';
import 'theme.dart';

/// Une image brute à compresser hors du fil de l'interface.
typedef _Brute = ({Uint8List octets, int largeur, int hauteur, int qualite});

Uint8List _jpeg(_Brute b) => img.encodeJpg(
      img.Image.fromBytes(width: b.largeur, height: b.hauteur, bytes: b.octets.buffer, numChannels: 4),
      quality: b.qualite,
    );

/// Dessine un écran hors de l'écran, en haute définition : le papier montre exactement la même carte que l'application.
/// Les images de [assets] sont chargées avant.
Future<Uint8List> dessiner(BuildContext context, Widget dessin, Size taille, {required double echelle, List<String> assets = const [], List<Uint8List> memoire = const [], int qualite = 90}) async {
  final image = await rendre(context, dessin, taille, echelle: echelle, assets: assets, memoire: memoire);
  final octets = (await image.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
  final brute = (octets: octets, largeur: image.width, hauteur: image.height, qualite: qualite);
  image.dispose();
  return compute(_jpeg, brute);
}

/// La même chose, gardée comme image de l'écran (le papier des animations).
Future<ui.Image> rendre(BuildContext context, Widget dessin, Size taille, {required double echelle, List<String> assets = const [], List<Uint8List> memoire = const []}) async {
  final ecran = View.of(context);
  for (final a in assets) {
    if (context.mounted) await precacheImage(AssetImage(a), context, onError: (_, _) {});
  }
  for (final o in memoire) {
    if (context.mounted) await precacheImage(MemoryImage(o), context, onError: (_, _) {});
  }
  final limite = RenderRepaintBoundary();
  final vue = RenderView(
    view: ecran,
    configuration: ViewConfiguration(logicalConstraints: BoxConstraints.tight(taille), physicalConstraints: BoxConstraints.tight(taille * echelle), devicePixelRatio: echelle),
    child: RenderPositionedBox(child: limite),
  );
  final rendu = PipelineOwner()..rootNode = vue;
  vue.prepareInitialFrame();
  final fabrique = BuildOwner(focusManager: FocusManager());
  final arbre = RenderObjectToWidgetAdapter<RenderBox>(
    container: limite,
    child: MediaQuery(
      data: MediaQueryData(size: taille, devicePixelRatio: echelle),
      child: Directionality(textDirection: TextDirection.ltr, child: Theme(data: themeRenardeau(), child: ColoredBox(color: Colors.white, child: SizedBox.fromSize(size: taille, child: dessin)))),
    ),
  ).attachToRenderTree(fabrique);
  fabrique
    ..buildScope(arbre)
    ..finalizeTree();
  rendu
    ..flushLayout()
    ..flushCompositingBits()
    ..flushPaint();
  return limite.toImage(pixelRatio: echelle);
}

const _mm = PdfPageFormat.mm;
const _parFeuille = 9;

/// Une carte prête à imprimer : ses deux faces et les images à charger avant.
typedef CarteAImprimer = ({Widget recto, Widget verso, List<String> images});

CarteAImprimer carteDeLecon(CarteAlbum c, Metal m) => (recto: RectoCarte(c, m), verso: VersoFiche(c), images: c.images);
CarteAImprimer carteDePays(Pays p) => (recto: RectoPays(p), verso: VersoPays(p), images: [p.paysage, p.ville, p.drapeau]);

CarteAImprimer carteDeKit(Kit k) => (recto: RectoKit(k), verso: VersoKit(k), images: [k.image, 'assets/renardeau/renardeau-tete.webp']);

/// Des coins de 3 mm, comme les vraies cartes : le bord de la carte, un peu agrandi dessous, remplit ses coins très ronds.
Widget _coins(Widget carte) => ClipRRect(
      borderRadius: BorderRadius.circular(3 * tailleCarte.width / 63),
      child: Stack(fit: StackFit.expand, children: [Transform.scale(scale: 1.05, child: carte), carte]),
    );

/// Les cartes sur des feuilles A4, neuf par page (63 × 88 mm), chaque page suivie de son verso. Le verso est en miroir :
/// imprimé en recto verso « bord long », chaque dos tombe derrière sa carte. [avance] : de 0 à 1.
/// [echelle] : la finesse des cartes (moins, pour les grandes planches des carnets). [titre] : écrit en haut des feuilles.
/// [dans] : un document déjà commencé, où ajouter les feuilles ; [avantLaFin] : pour y ajouter les dernières pages.
/// Un dos qui revient (celui d'un élément) n'est qu'une fois dans le fichier.
Future<Uint8List> pdfCartes(BuildContext context, List<CarteAImprimer> cartes, {void Function(double)? avance, double? echelle, String? titre, pw.Document? dans, Future<void> Function()? avantLaFin, int qualite = 90}) async {
  final doc = dans ?? pw.Document(title: 'Les cartes de Riko');
  final vues = <int, pw.MemoryImage>{};
  Future<pw.MemoryImage> face(Widget w, double fin, List<String> assets) async {
    final o = await dessiner(context, _coins(w), tailleCarte, echelle: echelle ?? fin, assets: assets, qualite: qualite);
    return vues.putIfAbsent(Object.hashAll(o), () => pw.MemoryImage(o));
  }

  for (var i = 0; i < cartes.length; i += _parFeuille) {
    final rectos = <pw.ImageProvider>[], versos = <pw.ImageProvider>[];
    for (final (k, c) in cartes.skip(i).take(_parFeuille).indexed) {
      if (!context.mounted) return Uint8List(0);
      rectos.add(await face(c.recto, 2.2, c.images));
      if (!context.mounted) return Uint8List(0);
      versos.add(await face(c.verso, 2.6, const []));
      avance?.call((i + k + 1) / cartes.length);
    }
    doc
      ..addPage(_feuille(rectos, miroir: false, titre: titre == null ? null : '$titre - feuille ${i ~/ _parFeuille + 1}, recto'))
      ..addPage(_feuille(versos, miroir: true, titre: titre == null ? null : '$titre - feuille ${i ~/ _parFeuille + 1}, verso'));
  }
  await avantLaFin?.call();
  return doc.save();
}

/// La carte du monde en affiche, sur une feuille A4 couchée.
Future<Uint8List> pdfPlanisphere(BuildContext context, AfficheMonde affiche) async {
  final image = pw.MemoryImage(await dessiner(context, affiche, tailleDiplome, echelle: 2.6, assets: const ['assets/renardeau/renardeau-eleve-trophee.webp']));
  final doc = pw.Document(title: 'Le monde de Riko')
    ..addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
  return doc.save();
}

const _gauche = (210 - 3 * 63.0) / 2;

/// Où se pose la carte [i] d'une feuille, en millimètres depuis la gauche. Au verso, les colonnes sont en miroir.
double gaucheCarte(int i, {required bool miroir}) => _gauche + 63.0 * (miroir ? 2 - i % 3 : i % 3);

pw.Page _feuille(List<pw.ImageProvider> images, {required bool miroir, String? titre}) {
  const l = 63.0, h = 88.0, gauche = _gauche, haut = (297 - 3 * h) / 2;
  return pw.Page(
    pageFormat: PdfPageFormat.a4,
    margin: pw.EdgeInsets.zero,
    build: (_) => pw.Stack(children: [
      for (final (i, image) in images.indexed)
        pw.Positioned(
          left: gaucheCarte(i, miroir: miroir) * _mm,
          top: (haut + h * (i ~/ 3)) * _mm,
          child: pw.Image(image, width: l * _mm, height: h * _mm, fit: pw.BoxFit.fill),
        ),
      if (titre != null) pw.Positioned(left: 0, right: 0, top: 5 * _mm, child: pw.Center(child: pw.Text(titre, style: const pw.TextStyle(fontSize: 8, color: PdfColors.grey700)))),
      // le tour de chaque carte, à découper : un trait blanc dessous, des pointillés dessus, et des ciseaux dans la marge
      if (!miroir) ...[
        for (var x = 0; x <= 3; x++) ...[
          _coupe((gauche + l * x) * _mm, (haut - 5) * _mm, longueur: (3 * h + 10) * _mm, debout: true),
          pw.Positioned(left: (gauche + l * x - 2.4) * _mm, top: (haut - 10) * _mm, child: pw.Transform.rotateBox(angle: -pi / 2, child: _ciseaux())),
        ],
        for (var y = 0; y <= 3; y++) ...[
          _coupe((gauche - 4) * _mm, (haut + h * y) * _mm, longueur: (3 * l + 8) * _mm),
          pw.Positioned(left: (gauche - 8.8) * _mm, top: (haut + h * y - 2.4) * _mm, child: _ciseaux()),
        ],
      ],
    ]),
  );
}

const _encre = PdfColor.fromInt(0xFF101A3C);

/// Une ligne à couper, en pointillés.
pw.Widget _coupe(double x, double y, {required double longueur, bool debout = false}) => pw.Positioned(
      left: x,
      top: y,
      child: pw.CustomPaint(
        size: debout ? PdfPoint(1, longueur) : PdfPoint(longueur, 1),
        painter: (c, t) {
          void trait(double largeur, PdfColor couleur, List<num> tirets) => c
            ..setLineWidth(largeur)
            ..setStrokeColor(couleur)
            ..setLineDashPattern(tirets)
            ..drawLine(0, debout ? 0 : t.y, debout ? 0 : longueur, t.y)
            ..strokePath();
          trait(2.6, PdfColors.white, const []);
          trait(1.2, _encre, const [5, 3.5]);
        },
      ),
    );

pw.Widget _ciseaux() => pw.SvgImage(
      width: 4.8 * _mm,
      height: 4.8 * _mm,
      svg: '<svg viewBox="0 0 24 24"><path fill="#101A3C" fill-rule="evenodd" d="M9.64 7.64c.23-.5.36-1.05.36-1.64 0-2.21-1.79-4-4-4S2 3.790 2 6s1.790 4 4 4c.590 0 1.140-.13 1.640-.36L10 12l-2.360 2.360C7.140 14.130 6.590 14 6 14c-2.210 0-4 1.790-4 4s1.790 4 4 4 4-1.790 4-4c0-.590-.13-1.140-.36-1.640L12 14l7 7h3v-1L9.640 7.640zM6 8c-1.100 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zm0 12c-1.100 0-2-.89-2-2s.9-2 2-2 2 .89 2 2-.9 2-2 2zM19 3l-6 6 2 2 7-7V3z"/></svg>',
    );

/// L'album en papier : la couverture, puis les pages de chaque équipe.
Future<Uint8List> pdfAlbum(BuildContext context, Album album, List<Salle> salles, {bool couverture = true, void Function(double)? avance}) async {
  final doc = pw.Document(title: 'L\'album de Riko');
  final pages = [for (final s in salles) for (var i = 0; i < PageEquipe.pages(album, s); i++) PageEquipe(salle: s, album: album, page: i)];
  Future<void> ajouter(Widget w, List<String> assets) async {
    final image = pw.MemoryImage(await dessiner(context, w, taillePage, echelle: 2, assets: assets));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
  }

  if (couverture) await ajouter(CouvertureAlbum(album: album), const ['assets/renardeau/renardeau-eleve-trophee.webp']);
  for (final (i, p) in pages.indexed) {
    if (!context.mounted) return Uint8List(0);
    await ajouter(p, {'assets/renardeau/renardeau-tete.webp', for (final (c, m) in p.places) ...[c.prof.image, if (m != null) c.image]}.toList());
    avance?.call((i + 1) / pages.length);
  }
  return doc.save();
}

/// Le permis de Riko et sa carte magique, à découper : une feuille A4 couchée.
Future<Uint8List> pdfPermis(BuildContext context, FeuillePermis feuille, {double echelle = 2.4, void Function(double)? avance}) async {
  final doc = pw.Document(title: 'Le permis de Riko');
  final image = pw.MemoryImage(await dessiner(context, feuille, tailleDiplome, echelle: echelle, assets: feuille.images));
  doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
  avance?.call(1);
  return doc.save();
}

/// Un livre dont chaque page A4 est un dessin de l'application : [page] donne ce dessin, ses images et ses octets.
Future<Uint8List> pdfDePages(BuildContext context, String titre, int total, (Widget, List<String>, List<Uint8List>) Function(int n) page, {void Function(double)? avance}) async {
  const a4 = Size(595, 842);
  final doc = pw.Document(title: titre, author: 'L\'école de Riko');
  for (var n = 0; n < total; n++) {
    if (!context.mounted) return Uint8List(0);
    final (w, assets, memoire) = page(n);
    final image = pw.MemoryImage(await dessiner(context, SizedBox.fromSize(size: a4, child: w), a4, echelle: 2, qualite: 82, assets: assets, memoire: memoire));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
    avance?.call((n + 1) / total);
  }
  return doc.save();
}

/// Un ou plusieurs diplômes, un par feuille A4 couchée.
Future<Uint8List> dessinerDiplome(BuildContext context, FeuilleDiplome d, {double echelle = 2, int qualite = 90}) => dessiner(context, d, tailleDiplome, echelle: echelle, qualite: qualite, assets: ['assets/renardeau/renardeau-${d.pose}.webp', ...d.joueurs]);

Future<Uint8List> pdfDiplomes(BuildContext context, List<FeuilleDiplome> diplomes, {double echelle = 2, int qualite = 90, void Function(double)? avance}) async {
  final doc = pw.Document(title: 'Diplômes de Riko');
  for (final (i, d) in diplomes.indexed) {
    if (!context.mounted) return Uint8List(0);
    final image = pw.MemoryImage(await dessinerDiplome(context, d, echelle: echelle, qualite: qualite));
    avance?.call((i + 1) / diplomes.length);
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
  }
  return doc.save();
}

/// Les jeux en papier : le mode d'emploi, puis les patrons à taille réelle.
Future<Uint8List> pdfKits(BuildContext context, List<Kit> liste, {void Function(double)? avance}) async {
  final doc = pw.Document(title: 'Les jeux en papier de Riko');
  final pages = [
    for (final k in liste) ...[
      (ModeEmploi(k) as Widget, [k.image, 'assets/renardeau/renardeau-eleve-marche.webp']),
      for (final f in feuillesDuKit(k)) (f as Widget, [...f.images, 'assets/renardeau/renardeau-tete.webp']),
    ],
  ];
  for (final (i, (page, assets)) in pages.indexed) {
    if (!context.mounted) return Uint8List(0);
    final image = pw.MemoryImage(await dessiner(context, page, tailleFeuille, echelle: 2.4, assets: assets));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
    avance?.call((i + 1) / pages.length);
  }
  return doc.save();
}

/// L'album des jeux en papier : six cartes par page, à coller ou déjà gagnées.
Future<Uint8List> pdfAlbumKits(BuildContext context, Progres progres, {void Function(double)? avance}) async {
  final doc = pw.Document(title: 'L\'album des jeux de Riko');
  final pages = PageAlbumKits.pages(progres);
  for (var i = 0; i < pages; i++) {
    if (!context.mounted) return Uint8List(0);
    final p = PageAlbumKits(progres: progres, page: i);
    final image = pw.MemoryImage(await dessiner(context, p, tailleFeuille, echelle: 2.2, assets: [for (final k in p.liste) k.image, 'assets/renardeau/renardeau-tete.webp', 'assets/renardeau/renardeau-eleve-trophee.webp']));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
    avance?.call((i + 1) / pages);
  }
  return doc.save();
}

/// L'imprimante et le partage du téléphone (remplacés dans les tests).
abstract final class Sortie {
  static Future<void> Function(Uint8List pdf, String nom, {required bool couche}) imprimer =
      (pdf, nom, {required couche}) async => Printing.layoutPdf(name: nom, format: couche ? PdfPageFormat.a4.landscape : PdfPageFormat.a4, onLayout: (_) => pdf);
  static Future<void> Function(Uint8List pdf, String nom) telecharger = (pdf, nom) async => Printing.sharePdf(bytes: pdf, filename: '$nom.pdf');

  /// Une page d'un PDF, en image, pour la lire à l'écran.
  static Future<Uint8List> Function(Uint8List pdf, int n) page = (pdf, n) async => (await Printing.raster(pdf, pages: [n], dpi: 130).first).toPng();
}
