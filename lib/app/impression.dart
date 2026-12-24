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
import 'theme.dart';

/// Une image brute à compresser hors du fil de l'interface.
typedef _Brute = ({Uint8List octets, int largeur, int hauteur});

Uint8List _jpeg(_Brute b) => img.encodeJpg(
      img.Image.fromBytes(width: b.largeur, height: b.hauteur, bytes: b.octets.buffer, numChannels: 4),
      quality: 90,
    );

/// Dessine un écran hors de l'écran, en haute définition : le papier montre exactement la même carte que l'application.
/// Les images de [assets] sont chargées avant.
Future<Uint8List> dessiner(BuildContext context, Widget dessin, Size taille, {required double echelle, List<String> assets = const []}) async {
  final image = await rendre(context, dessin, taille, echelle: echelle, assets: assets);
  final octets = (await image.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
  final brute = (octets: octets, largeur: image.width, hauteur: image.height);
  image.dispose();
  return compute(_jpeg, brute);
}

/// La même chose, gardée comme image de l'écran (le papier des animations).
Future<ui.Image> rendre(BuildContext context, Widget dessin, Size taille, {required double echelle, List<String> assets = const []}) async {
  final ecran = View.of(context);
  for (final a in assets) {
    if (context.mounted) await precacheImage(AssetImage(a), context, onError: (_, _) {});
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

CarteAImprimer carteDeLecon(CarteAlbum c, Metal m) => (recto: RectoCarte(c, m), verso: VersoFiche(c), images: [c.image, 'assets/renardeau/renardeau-tete.webp']);
CarteAImprimer carteDePays(Pays p) => (recto: RectoPays(p), verso: VersoPays(p), images: [p.paysage, p.ville, p.drapeau]);

CarteAImprimer carteDeKit(Kit k) => (recto: RectoKit(k), verso: VersoKit(k), images: [k.image, 'assets/renardeau/renardeau-tete.webp']);

/// Les cartes sur des feuilles A4, neuf par page (63 × 88 mm), chaque page suivie de son verso. Le verso est en miroir :
/// imprimé en recto verso « bord long », chaque dos tombe derrière sa carte. [avance] : de 0 à 1.
Future<Uint8List> pdfCartes(BuildContext context, List<CarteAImprimer> cartes, {void Function(double)? avance}) async {
  final doc = pw.Document(title: 'Les cartes de Renardeau');
  for (var i = 0; i < cartes.length; i += _parFeuille) {
    final rectos = <pw.ImageProvider>[], versos = <pw.ImageProvider>[];
    for (final (k, c) in cartes.skip(i).take(_parFeuille).indexed) {
      if (!context.mounted) return Uint8List(0);
      rectos.add(pw.MemoryImage(await dessiner(context, c.recto, tailleCarte, echelle: 2.2, assets: c.images)));
      if (!context.mounted) return Uint8List(0);
      versos.add(pw.MemoryImage(await dessiner(context, c.verso, tailleCarte, echelle: 2.6)));
      avance?.call((i + k + 1) / cartes.length);
    }
    doc
      ..addPage(_feuille(rectos, miroir: false))
      ..addPage(_feuille(versos, miroir: true));
  }
  return doc.save();
}

/// La carte du monde en affiche, sur une feuille A4 couchée.
Future<Uint8List> pdfPlanisphere(BuildContext context, AfficheMonde affiche) async {
  final image = pw.MemoryImage(await dessiner(context, affiche, tailleDiplome, echelle: 2.6, assets: const ['assets/renardeau/renardeau-eleve-trophee.webp']));
  final doc = pw.Document(title: 'Le monde de Renardeau')
    ..addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
  return doc.save();
}

pw.Page _feuille(List<pw.ImageProvider> images, {required bool miroir}) {
  const l = 63.0, h = 88.0, gauche = (210 - 3 * l) / 2, haut = (297 - 3 * h) / 2;
  return pw.Page(
    pageFormat: PdfPageFormat.a4,
    margin: pw.EdgeInsets.zero,
    build: (_) => pw.Stack(children: [
      for (final (i, image) in images.indexed)
        pw.Positioned(
          left: (gauche + l * (miroir ? 2 - i % 3 : i % 3)) * _mm,
          top: (haut + h * (i ~/ 3)) * _mm,
          child: pw.Image(image, width: l * _mm, height: h * _mm, fit: pw.BoxFit.fill),
        ),
      // traits de coupe, dans la marge
      if (!miroir) ...[
        for (var x = 0; x <= 3; x++)
          for (final y in [haut - 6, haut + 3 * h + 1]) pw.Positioned(left: (gauche + l * x) * _mm, top: y * _mm, child: pw.Container(width: .3, height: 5 * _mm, color: PdfColors.grey600)),
        for (var y = 0; y <= 3; y++)
          for (final x in [gauche - 6, gauche + 3 * l + 1]) pw.Positioned(left: x * _mm, top: (haut + h * y) * _mm, child: pw.Container(width: 5 * _mm, height: .3, color: PdfColors.grey600)),
      ],
    ]),
  );
}

/// L'album en papier : la couverture, puis les pages de chaque équipe.
Future<Uint8List> pdfAlbum(BuildContext context, Album album, List<Salle> salles, {bool couverture = true, void Function(double)? avance}) async {
  final doc = pw.Document(title: 'L\'album de Renardeau');
  final pages = [for (final s in salles) for (var i = 0; i < PageEquipe.pages(album, s); i++) PageEquipe(salle: s, album: album, page: i)];
  Future<void> ajouter(Widget w, List<String> assets) async {
    final image = pw.MemoryImage(await dessiner(context, w, taillePage, echelle: 2, assets: assets));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
  }

  if (couverture) await ajouter(CouvertureAlbum(album: album), const ['assets/renardeau/renardeau-eleve-trophee.webp']);
  for (final (i, p) in pages.indexed) {
    if (!context.mounted) return Uint8List(0);
    await ajouter(p, ['assets/renardeau/renardeau-${p.salle.matiere.pose}.webp', for (final (c, m) in p.places) if (m != null) c.image]);
    avance?.call((i + 1) / pages.length);
  }
  return doc.save();
}

/// Un ou plusieurs diplômes, un par feuille A4 couchée.
Future<Uint8List> pdfDiplomes(BuildContext context, List<FeuilleDiplome> diplomes) async {
  final doc = pw.Document(title: 'Diplômes de Renardeau');
  for (final d in diplomes) {
    if (!context.mounted) return Uint8List(0);
    final image = pw.MemoryImage(await dessiner(context, d, tailleDiplome, echelle: 2, assets: ['assets/renardeau/renardeau-${d.pose}.webp', ...d.joueurs]));
    doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
  }
  return doc.save();
}

/// Les jeux en papier : le mode d'emploi, puis les patrons à taille réelle.
Future<Uint8List> pdfKits(BuildContext context, List<Kit> liste, {void Function(double)? avance}) async {
  final doc = pw.Document(title: 'Les jeux en papier de Renardeau');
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
  final doc = pw.Document(title: 'L\'album des jeux de Renardeau');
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
}
