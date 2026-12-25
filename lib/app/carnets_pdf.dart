import 'dart:math';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/devoirs.dart';
import '../data/familles.dart';
import '../data/livre_cartes.dart';
import '../widgets/carte_devoir.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_ultra.dart';
import '../widgets/equipe.dart';
import '../widgets/pages_livre.dart';
import '../widgets/perfect.dart';
import 'impression.dart';
import 'theme.dart';

/// Les deux carnets d'une classe : les mêmes pages, à remplir pour l'élève, corrigées pour le parent.
enum VersionCarnet {
  eleve('Carnet de l\'élève', 'eleve'),
  parent('Carnet du parent', 'parent');

  const VersionCarnet(this.nom, this.id);
  final String nom, id;
}

/// Tout ce qu'il faut pour dessiner la page d'une leçon. Du texte et des nombres seulement : la mise en page se fait
/// hors du fil de l'interface. Côté élève, [reponses] et [conseil] sont vides : rien à cacher, rien à deviner.
class FicheLecon {
  FicheLecon(Activite a, FamilleCartes f, VersionCarnet v)
      : num = a.num,
        titre = a.titre,
        matiere = f.matiere.titre,
        salle = f.matiere.id,
        metier = f.animal!.prof.role,
        couleur = f.matiere.couleur,
        clair = f.matiere.clair,
        image = a.image,
        apprendre = a.apprendre,
        explication = a.explication,
        savais = a.savais,
        etapes = a.etapes,
        type = a.type,
        items = a.items,
        lignes = a.lignes,
        colonnes = a.colonnes,
        legende = a.legende,
        mots = [for (final p in a.anglais.take(6)) (p.en, p.fr)],
        reponses = v == VersionCarnet.parent ? a.reponses : const [],
        conseil = v == VersionCarnet.parent ? a.conseil : '',
        carte = f.animal?.nom ?? '',
        carteNature = f.nature?.nom ?? '',
        prof = f.animal!.prof.nom,
        imageProf = f.animal!.prof.image,
        imageCarte = v == VersionCarnet.parent ? f.animal?.image : null;
  final int num;
  final String titre, matiere, salle, metier, couleur, clair, apprendre, explication, savais, type, legende, conseil, carte, carteNature, prof, imageProf;
  final String? image, imageCarte;
  final List<String> etapes, items, lignes, colonnes;
  final List<(String, String)> mots;
  final List<bool> reponses;

  /// Tout ce qui s'imprime.
  Iterable<String> get textes => [titre, apprendre, explication, savais, legende, conseil, ...etapes, ...items, ...lignes, ...colonnes, for (final (a, b) in mots) ...[a, b]];
}

/// Une carte du carnet : sa place sur les pages à coller, et ses deux faces pour la planche à découper.
class CarteCarnet {
  const CarteCarnet(this.genre, this.nom, this.lecon, this.faces);
  final String genre, nom;

  /// La leçon qui la fait gagner ; null pour un pays ou un élément, partagés par plusieurs leçons.
  final int? lecon;
  final CarteAImprimer Function() faces;
}

/// Une page du carnet : une seule des rubriques est remplie.
class PageCarnet {
  const PageCarnet.couverture() : lecon = null, places = null, genre = 'couverture';
  const PageCarnet.emploi() : lecon = null, places = null, genre = 'emploi';
  const PageCarnet.diplome() : lecon = null, places = null, genre = 'diplome';

  /// Les règles des cartes, et comment les découper : des images toutes prêtes.
  const PageCarnet.regles() : lecon = null, places = null, genre = 'regles';
  const PageCarnet.decouper() : lecon = null, places = null, genre = 'decouper';

  /// Un vrai diplôme de l'application, couché, à la fin du carnet du parent.
  const PageCarnet.vraiDiplome() : lecon = null, places = null, genre = 'vrai-diplome';

  /// L'ouverture d'une matière, annoncée par sa première leçon.
  const PageCarnet.ouverture(FicheLecon this.lecon) : places = null, genre = 'ouverture';
  const PageCarnet.lecon(FicheLecon this.lecon) : places = null, genre = 'lecon';
  const PageCarnet.exercice(FicheLecon this.lecon) : places = null, genre = 'exercice';
  const PageCarnet.cartes(List<(String, String, int?)> this.places) : lecon = null, genre = 'cartes';
  final String genre;
  final FicheLecon? lecon;

  /// Les cases vides d'une page de cartes : le genre, le nom, la leçon.
  final List<(String, String, int?)>? places;
}

/// Un carnet : une classe, une matière ou toutes, dans une des deux versions. Deux pages par leçon : la leçon, puis
/// l'exercice.
class Carnet {
  Carnet._(this.classe, this.salle, this.matiere, this.version, this.surnom, this.pages);

  /// [salle] : une seule matière ; null : toutes. [avecCartes] : les pages où coller les autres cartes.
  factory Carnet(Album album, Classe classe, VersionCarnet version, {Salle? salle, bool avecCartes = true}) {
    final cartes = [for (final c in cartesDuCarnet(album, classe, salle: salle)) if (c.genre != 'Animal') (c.genre, c.nom, c.lecon)];
    final lecons = [for (final a in leconsDuCarnet(album.contenu, classe, salle: salle)) FicheLecon(a, FamilleCartes(a, album), version)];
    return Carnet._(classe.court, salle?.id, salle?.matiere.titre, version, album.progres.surnom, [
      const PageCarnet.couverture(),
      const PageCarnet.emploi(),
      const PageCarnet.regles(),
      const PageCarnet.decouper(),
      for (final (i, f) in lecons.indexed) ...[if (i == 0 || lecons[i - 1].salle != f.salle) PageCarnet.ouverture(f), PageCarnet.lecon(f), PageCarnet.exercice(f)],
      if (avecCartes) for (var i = 0; i < cartes.length; i += 9) PageCarnet.cartes(cartes.skip(i).take(9).toList()),
      const PageCarnet.diplome(),
      if (version == VersionCarnet.parent) for (final _ in diplomesDuCarnet(album, classe, salle: salle)) const PageCarnet.vraiDiplome(),
    ]);
  }
  final String classe, surnom;
  final String? salle, matiere;
  final VersionCarnet version;
  final List<PageCarnet> pages;
  int get lecons => pages.where((p) => p.genre == 'lecon').length;
  /// Le poids attendu du PDF, en octets : mesuré sur les douze carnets.
  double get poids => 900000 + lecons * (version == VersionCarnet.parent ? 85000 : 62000) + pages.where((p) => p.genre == 'ouverture').length * 170000 + pages.where((p) => p.genre == 'vrai-diplome').length * Leger.poidsDiplome;
  String get nom => 'Carnet-$classe${matiere == null ? '' : '-${simple(matiere!)}'}-${version.id}';
  static String simple(String s) => s.replaceAll(RegExp(r'[^A-Za-zÀ-ÿ0-9]+'), '-');
}

/// Les vrais diplômes de l'application pour une classe : un par matière, puis le grand diplôme en or, argent et bronze.
/// La note et la date se remplissent au stylo ; le prénom aussi, s'il n'est pas connu.
List<FeuilleDiplome> diplomesDuCarnet(Album album, Classe classe, {Salle? salle}) {
  final surnom = album.progres.surnom, toutes = leconsDuCarnet(album.contenu, classe);
  List<String> joueurs(Iterable<Activite> l) => [for (final f in l.take(6).map((a) => FamilleCartes(a, album))) ...[?f.animal?.image, ?f.vege?.image]].take(6).toList();
  final parSalle = {for (final s in salle == null ? album.contenu.salles : [salle]) if (leconsDuCarnet(album.contenu, classe, salle: s) case final l when l.isNotEmpty) s: l};
  return [
    for (final MapEntry(key: s, value: l) in parSalle.entries)
      FeuilleDiplome(titre: s.matiere.titre, surnom: surnom, texte: 'a terminé ${l.length} leçon${l.length > 1 ? 's' : ''} en classe de ${classe.court}.', metal: Metal.or, date: null, couleur: couleurHex(s.matiere.couleur), mentions: const [('Note', '        / 20')], joueurs: joueurs(l)),
    if (salle == null)
      for (final m in Metal.values.reversed)
        FeuilleDiplome(titre: 'Classe de ${classe.court}', surnom: surnom, texte: 'a terminé les ${toutes.length} leçons de son carnet de ${classe.court}.', metal: m, date: null, mentions: const [('Moyenne', '        / 20')], joueurs: joueurs([for (final l in parSalle.values) l.first])),
  ];
}

/// Le papier léger : 150 points par pouce au plus, en JPEG. Un grand carnet reste petit à garder et à envoyer.
abstract final class Leger {
  static const qualite = 55, carte = 372 / 315, page = 1240 / 794, diplome = 1.15;
  static const poidsDiplome = 125000.0;
}

/// Les leçons d'une classe, rangées par matière.
List<Activite> leconsDuCarnet(Contenu contenu, Classe classe, {Salle? salle}) => [
      for (final s in salle == null ? contenu.salles : [salle])
        for (final a in s.activites) if (a.ageMin == classe.age) a,
    ];

/// Toutes les cartes à découper d'un carnet, en or : les animaux (collés sur la page de leur leçon), puis les autres.
List<CarteCarnet> cartesDuCarnet(Album album, Classe classe, {Salle? salle}) {
  final familles = [for (final a in leconsDuCarnet(album.contenu, classe, salle: salle)) FamilleCartes(a, album)];
  final pays = {for (final f in familles) if (f.pays != null) f.pays!.code: f.pays!}, elements = {for (final f in familles) f.element}.toList()..sort((a, b) => a.index - b.index);
  return [
    for (final f in familles) if (f.animal case final c?) CarteCarnet('Animal', c.nom, f.num, () => carteDeLecon(c, Metal.or)),
    for (final f in familles) if (f.vege case final c?) CarteCarnet('Végéfruité', c.nom, f.num, () => carteDeLecon(c, Metal.or)),
    for (final f in familles) if (f.nature case final c?) CarteCarnet(c.famille.nature ? 'Nature' : 'Matériel', c.nom, f.num, () => carteDeNature(f)),
    for (final p in pays.values) CarteCarnet('Pays', p.nom, null, () => carteDePays(p)),
    for (final e in elements) CarteCarnet('Élément', e.avecArticle, null, () => (recto: RectoElement(e), verso: DosUltra(e), images: [e.embleme, dosUltra])),
    for (final f in familles) CarteCarnet(nomUltra, f.eleve.nom, f.num, () => (recto: CarteUltra(f), verso: DosUltra(f.element), images: imagesFamille(f))),
  ];
}

CarteAImprimer carteDeNature(FamilleCartes f) {
  final CarteDevoir c = f.nature!;
  return (recto: RectoDevoir(f, toujours: true), verso: VersoDevoir(c, element: f.element), images: imagesFamille(f));
}

/// Les planches à découper d'un carnet, par paquets de [parPaquet] cartes : un seul grand fichier userait toute la
/// mémoire du téléphone.
abstract final class Planches {
  static const parPaquet = 90;

  /// Le poids d'une carte, ses deux faces, en octets : mesuré.
  static const poidsCarte = 75000.0;
  static int paquets(int cartes) => (cartes / parPaquet).ceil();
  static int feuilles(int cartes, int paquet) => ((cartes - paquet * parPaquet).clamp(0, parPaquet) / 9).ceil();
  static Future<Uint8List> pdf(BuildContext context, List<CarteCarnet> cartes, int paquet, {required String titre, void Function(double)? avance}) =>
      pdfCartes(context, [for (final c in cartes.skip(paquet * parPaquet).take(parPaquet)) c.faces()], avance: avance, echelle: Leger.carte, qualite: Leger.qualite, titre: '$titre, paquet ${paquet + 1}');
}

// ——— La fabrication ———

typedef _Travail = ({Carnet carnet, Map<String, Uint8List> images, List<Uint8List> polices, Map<String, MotDessine> ecritures});

/// Le chinois, l'arabe et le hindi : les polices des carnets n'ont pas ces lettres, et le PDF ne sait ni les attacher ni
/// les placer. Le téléphone dessine donc ces mots avec ses propres polices, et leur image est posée dans la ligne.
typedef MotDessine = ({Uint8List octets, int l, int h, double base});
const _signes = r'[\u0600-\u06FF\u0900-\u097F\u3000-\u303F\u4E00-\u9FFF\uFF00-\uFFEF]';
// les chiffres arabes restent séparés : ils se lisent dans l'ordre de la phrase française
final ecrituresDuMonde = RegExp('[\\u0660-\\u0669]+|$_signes+(?: +$_signes+)*');
const _tailleMot = 64.0;

Future<MotDessine> dessinerMot(String mot) async {
  final arabe = RegExp(r'[\u0600-\u06FF]').hasMatch(mot);
  final texte = TextPainter(
    textDirection: arabe ? TextDirection.rtl : TextDirection.ltr,
    text: TextSpan(
      text: mot,
      style: TextStyle(
        fontSize: _tailleMot,
        fontWeight: FontWeight.w700,
        color: Colors.black,
        locale: Locale(arabe ? 'ar' : RegExp(r'[\u0900-\u097F]').hasMatch(mot) ? 'hi' : 'zh'),
        fontFamily: 'Noto Sans CJK SC',
        fontFamilyFallback: const ['Noto Naskh Arabic', 'Noto Sans Devanagari'],
      ),
    ),
  )..layout();
  final l = texte.width.ceil() + 4, h = texte.height.ceil(), base = texte.computeDistanceToActualBaseline(TextBaseline.alphabetic);
  final feuille = ui.PictureRecorder();
  texte.paint(Canvas(feuille), const Offset(2, 0));
  final dessin = feuille.endRecording(), image = await dessin.toImage(l, h);
  final octets = (await image.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
  image.dispose();
  dessin.dispose();
  texte.dispose();
  return (octets: octets, l: l, h: h, base: base);
}


Uint8List _petitJpeg(({Uint8List octets, int l, int h}) b) => img.encodeJpg(img.Image.fromBytes(width: b.l, height: b.h, bytes: b.octets.buffer, numChannels: 4), quality: Leger.qualite);

/// Une illustration à la taille du papier, en JPEG sur fond blanc.
/// Un professeur garde son fond transparent, en PNG.
Future<Uint8List?> illustrationPapier(String chemin, int largeur) async {
  try {
    final o = await rootBundle.load(chemin);
    final codec = await ui.instantiateImageCodec(o.buffer.asUint8List(o.offsetInBytes, o.lengthInBytes), targetWidth: largeur);
    final image = (await codec.getNextFrame()).image;
    codec.dispose();
    if (chemin.contains('/profs/') || chemin.contains('/persos/') || chemin.contains('/cantine/a/') || chemin.contains('/cantine/i/')) {
      final png = (await image.toByteData(format: ui.ImageByteFormat.png))!.buffer.asUint8List();
      image.dispose();
      return png;
    }
    final octets = (await image.toByteData(format: ui.ImageByteFormat.rawStraightRgba))!.buffer.asUint8List();
    final brute = (octets: octets, l: image.width, h: image.height);
    image.dispose();
    return await compute(_petitJpeg, brute);
  } catch (_) {
    return null; // image absente : la page garde sa place, en couleur
  }
}

/// Fabrique le carnet. Les images sont préparées une à une ([avance] : de 0 à 1), puis la mise en page se fait dans un
/// fil à part : l'application ne gèle pas.
Future<Uint8List> pdfCarnet(BuildContext context, Album album, Carnet carnet, {void Function(double)? avance}) async {
  final parent = carnet.version == VersionCarnet.parent, classe = classes.firstWhere((c) => c.court == carnet.classe);
  final couverture = CouvertureCarnet(classe: carnet.classe, matiere: carnet.matiere, parent: parent, surnom: carnet.surnom);
  final images = <String, Uint8List>{'couverture': await dessiner(context, couverture, taillePage, echelle: Leger.page, qualite: Leger.qualite, assets: [couverture.image])};
  if (!context.mounted) return Uint8List(0);
  images['fond'] = await dessiner(context, const FondCarnet(), taillePage, echelle: 1, qualite: Leger.qualite, assets: FondCarnet.images);
  final fiches = [for (final p in carnet.pages) ?p.lecon];
  // chaque image une seule fois, à la taille où elle sera imprimée
  final aFaire = <String, int>{
    ImagesLivre.regles: 1000,
    ImagesLivre.decouper: 1000,
    ImagesLivre.couverture('diplome', carnet.classe): 900,
    for (final f in fiches) ...{ImagesLivre.ouverture(f.salle): 900, ImagesLivre.lecon(f.salle): 900, f.imageProf: 230, 'assets/profs/riko.webp': 230, ?f.image: 540, ?f.imageCarte: 200},
  };
  final diplomes = parent ? diplomesDuCarnet(album, classe, salle: album.contenu.salles.where((s) => s.id == carnet.salle).firstOrNull) : const <FeuilleDiplome>[];
  final total = aFaire.length + 4 * diplomes.length;
  var faites = 0;
  for (final MapEntry(key: chemin, value: largeur) in aFaire.entries) {
    if (!context.mounted) return Uint8List(0);
    if (await illustrationPapier(chemin, largeur) case final o?) images[chemin] = o;
    avance?.call(.92 * ++faites / total);
  }
  for (final (i, d) in diplomes.indexed) {
    if (!context.mounted) return Uint8List(0);
    images['vrai-diplome-$i'] = await dessinerDiplome(context, d, echelle: Leger.diplome, qualite: Leger.qualite);
    avance?.call(.92 * (faites += 4) / total);
  }
  final polices = <Uint8List>[];
  for (final f in const ['Nunito-600', 'Nunito-800', 'Baloo2-800', 'Baloo2-600']) {
    final o = await rootBundle.load('assets/fonts/$f.ttf');
    polices.add(Uint8List.fromList(o.buffer.asUint8List(o.offsetInBytes, o.lengthInBytes)));
  }
  final ecritures = <String, MotDessine>{};
  for (final f in fiches) {
    for (final s in f.textes) {
      for (final m in ecrituresDuMonde.allMatches(s)) {
        ecritures[m[0]!] ??= await dessinerMot(m[0]!);
      }
    }
  }
  final pdf = await compute(_mettreEnPage, (carnet: carnet, images: images, polices: polices, ecritures: ecritures));
  avance?.call(1);
  return pdf;
}

Future<Uint8List> _mettreEnPage(_Travail t) => _Papier(t).faire();

/// Le livre des cartes en papier, matière par matière et par parties de [Planches.parPaquet] cartes : la couverture et les
/// règles, puis les familles, à la vraie taille des cartes. En recto verso (bord long), chaque carte a son vrai dos
/// derrière elle : le livre se lit, et il se découpe.
abstract final class LivrePapier {
  /// La carte magique de la matière, puis les cartes de chaque famille.
  static List<CarteAImprimer> cartes(CarteMagique m) {
    final pays = <String>{};
    return [
        (recto: CarteMagie(m), verso: DosUltra(m.element), images: [m.image, dosUltra]),
        (recto: RectoElement(m.element), verso: DosUltra(m.element), images: [m.element.embleme, dosUltra]),
        for (final f in m.familles) ...[
          carteDeLecon(f.animal!, Metal.desEtoiles(f.etoiles) ?? Metal.or),
          carteDeLecon(f.vege!, Metal.desEtoiles(f.etoiles) ?? Metal.or),
          if (f.nature != null) carteDeNature(f),
          if (f.pays case final p? when pays.add(p.code)) carteDePays(p), // un pays partagé ne s'imprime qu'une fois
          (recto: CarteUltra(f), verso: DosUltra(f.element), images: imagesFamille(f)),
        ],
      ];
  }

  static int nombre(CarteMagique m) => cartes(m).length;
  static int pages(CarteMagique m, int partie) => _avant(m, partie).length + 2 * Planches.feuilles(nombre(m), partie) + _apres(m, partie).length;
  static List<String> _avant(CarteMagique m, int partie) => partie == 0 ? ImagesLivre.avant(m) : const [];
  static List<String> _apres(CarteMagique m, int partie) => partie == Planches.paquets(nombre(m)) - 1 ? ImagesLivre.apres : const [];

  static Future<Uint8List> pdf(BuildContext context, CarteMagique m, int partie, {void Function(double)? avance}) async {
    final doc = pw.Document(title: 'Le grand livre des cartes de Riko');
    Future<void> pages(List<String> chemins) async {
      for (final c in chemins) {
        if (await illustrationPapier(c, 1000) case final o?) {
          final image = pw.MemoryImage(o);
          doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
        }
      }
    }

    await pages(_avant(m, partie));
    if (!context.mounted) return Uint8List(0);
    return pdfCartes(context, cartes(m).skip(partie * Planches.parPaquet).take(Planches.parPaquet).toList(), avance: avance, echelle: Leger.carte, qualite: Leger.qualite, titre: m.matiere.titre, dans: doc, avantLaFin: () => pages(_apres(m, partie)));
  }
}

// ——— La mise en page (hors du fil de l'interface) ———

const _mm = PdfPageFormat.mm;
const _nuit = PdfColor.fromInt(0xFF101A3C), _or = PdfColor.fromInt(0xFFE0A21B), _creme = PdfColor.fromInt(0xFFFFF8EC), _vert = PdfColor.fromInt(0xFF2E8B57), _rouge = PdfColor.fromInt(0xFFC0392B), _pale = PdfColor.fromInt(0xFFB9C0CF), _gris = PdfColor.fromInt(0xFF5B6575);
PdfColor _couleur(String hex) => PdfColor.fromInt(couleurHex(hex).toARGB32());

class _Papier {
  _Papier(this.t)
      : texte = pw.Font.ttf(ByteData.sublistView(t.polices[0])),
        gras = pw.Font.ttf(ByteData.sublistView(t.polices[1])),
        titre = pw.Font.ttf(ByteData.sublistView(t.polices[2])),
        fleches = pw.Font.ttf(ByteData.sublistView(t.polices[3]));
  final _Travail t;
  final pw.Font texte, gras, titre, fleches;
  /// Une image revient sur plusieurs pages, mais elle n'est qu'une fois dans le fichier.
  late final _images = {for (final e in t.images.entries) e.key: pw.MemoryImage(e.value)};
  Carnet get c => t.carnet;
  bool get parent => c.version == VersionCarnet.parent;

  Future<Uint8List> faire() {
    final doc = pw.Document(title: '${c.version.nom} ${c.classe}', author: 'L\'école de Riko');
    _document = doc.document;
    var diplome = 0;
    for (final (i, p) in c.pages.indexed) {
      if (p.genre == 'vrai-diplome') {
        final feuille = _images['vrai-diplome-${diplome++}'];
        doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4.landscape, margin: pw.EdgeInsets.zero, build: (_) => feuille == null ? pw.SizedBox() : pw.Image(feuille, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.height, height: PdfPageFormat.a4.width)));
        continue;
      }
      final fond = _images[switch (p.genre) {
        'couverture' => 'couverture',
        'regles' => ImagesLivre.regles,
        'decouper' => ImagesLivre.decouper,
        'diplome' => ImagesLivre.couverture('diplome', c.classe),
        'ouverture' => ImagesLivre.ouverture(p.lecon!.salle),
        'lecon' || 'exercice' => ImagesLivre.lecon(p.lecon!.salle),
        _ => 'fond',
      }];
      doc.addPage(pw.Page(
        pageTheme: pw.PageTheme(
          pageFormat: PdfPageFormat.a4,
          margin: const {'emploi', 'lecon', 'exercice'}.contains(p.genre) ? const pw.EdgeInsets.fromLTRB(32, 28, 32, 23) : pw.EdgeInsets.zero,
          buildBackground: (_) => pw.FullPage(ignoreMargins: true, child: fond == null ? pw.SizedBox() : pw.Image(fond, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)),
        ),
        build: (_) => switch (p.genre) {
          'emploi' => _emploi(),
          'ouverture' => _ouverture(p.lecon!),
          'lecon' => _lecon(p.lecon!, i + 1),
          'exercice' => _suite(p.lecon!, i + 1),
          'cartes' => _cartes(p.places!, i + 1),
          'diplome' => _diplome(),
          _ => pw.SizedBox(),
        },
      ));
    }
    return doc.save();
  }

  // les signes que les polices n'ont pas
  static String _net(String s) => s.replaceAll('☆', '*').replaceAll('☐', '(   )').replaceAll('✓', 'Fait').replaceAll('ᵉ', 'e');
  pw.TextStyle _s(double taille, {PdfColor couleur = _nuit, bool fort = false, bool grand = false}) => pw.TextStyle(font: grand ? titre : (fort ? gras : texte), fontFallback: [fleches], fontSize: taille, color: couleur, lineSpacing: grand ? 0 : 1.4);
  pw.Widget _t(String s, double taille, {PdfColor couleur = _nuit, bool fort = false, bool grand = false, pw.TextAlign? a, int? lignes}) {
    final style = _s(taille, couleur: couleur, fort: fort, grand: grand);
    return pw.RichText(text: pw.TextSpan(style: style, children: _spans(_net(s), taille, couleur)), textAlign: a, maxLines: lignes);
  }

  /// Un texte avec ses mots en gras.
  pw.Widget _riche(String s, double taille, PdfColor vif) => pw.RichText(
        text: pw.TextSpan(style: _s(taille), children: [
          for (final (i, m) in _net(s).split(RegExp(r'</?b>')).indexed)
            pw.TextSpan(style: i.isOdd ? _s(taille, fort: true, couleur: vif) : null, children: _spans(m, taille, i.isOdd ? vif : _nuit)),
        ]),
      );

  /// Le texte, où chaque mot chinois, arabe ou hindi laisse la place à son dessin, à la couleur de la ligne.
  List<pw.InlineSpan> _spans(String s, double taille, PdfColor couleur) {
    final morceaux = <pw.InlineSpan>[];
    var fin = 0;
    for (final m in ecrituresDuMonde.allMatches(s)) {
      final mot = t.ecritures[m[0]!];
      if (mot == null) continue;
      if (m.start > fin) morceaux.add(pw.TextSpan(text: s.substring(fin, m.start)));
      final k = taille / _tailleMot;
      morceaux.add(pw.WidgetSpan(baseline: -(mot.h - mot.base) * k, child: pw.Image(_teinte(m[0]!, mot, couleur), width: mot.l * k, height: mot.h * k)));
      fin = m.end;
    }
    if (fin < s.length) morceaux.add(pw.TextSpan(text: s.substring(fin)));
    return morceaux;
  }

  final _teintes = <(String, int), pw.ImageProvider>{};
  pw.ImageProvider _teinte(String cle, MotDessine mot, PdfColor couleur) => _teintes[(cle, couleur.toInt())] ??= () {
        final o = Uint8List.fromList(mot.octets), r = (couleur.red * 255).round(), v = (couleur.green * 255).round(), b = (couleur.blue * 255).round();
        for (var i = 0; i < o.length; i += 4) {
          o[i] = r;
          o[i + 1] = v;
          o[i + 2] = b;
        }
        return pw.RawImage(bytes: o, width: mot.l, height: mot.h);
      }();

  /// Une image qui remplit toute sa place.
  pw.Widget? _image(String cle) => t.images[cle] == null ? null : pw.Container(decoration: pw.BoxDecoration(image: pw.DecorationImage(image: _images[cle]!, fit: pw.BoxFit.cover)));

  pw.Widget _boite(pw.Widget enfant, {required PdfColor bord, PdfColor fond = PdfColors.white, double marge = 9, double? hauteur}) => pw.Container(
        width: double.infinity,
        height: hauteur,
        padding: pw.EdgeInsets.all(marge),
        decoration: pw.BoxDecoration(color: fond, borderRadius: pw.BorderRadius.circular(11), border: pw.Border.all(color: bord, width: 1.4)),
        child: enfant,
      );

  pw.Widget _pointilles([double haut = 0]) => pw.Container(height: haut, decoration: const pw.BoxDecoration(border: pw.Border(bottom: pw.BorderSide(color: _pale, width: 1.1, style: pw.BorderStyle.dotted))));

  /// Une case à coller, à la taille exacte d'une carte.
  pw.Widget _case(PdfColor bord, List<pw.Widget> dedans, {double marge = 0}) => pw.Container(
        width: 63 * _mm,
        height: 88 * _mm,
        padding: pw.EdgeInsets.all(marge),
        child: pw.Container(
          alignment: pw.Alignment.center,
          padding: const pw.EdgeInsets.all(8),
          decoration: pw.BoxDecoration(color: _creme, borderRadius: pw.BorderRadius.circular(9), border: pw.Border.all(color: bord, width: 1.8, style: pw.BorderStyle.dashed)),
          child: pw.Column(mainAxisSize: pw.MainAxisSize.min, children: dedans),
        ),
      );

  /// La taille du texte à lire : grande au CP et au CE1, un peu moins ensuite.
  late final double k = c.classe == 'CP' || c.classe == 'CE1' ? 15 : 13;
  static const _large = 531.0;

  late final PdfDocument _document;
  late final PdfFont _mesure = gras.getFont(pw.Context(document: _document));
  double _largeur(String s) {
    if (ecrituresDuMonde.hasMatch(s)) return s.length * k * .9; // un mot dessiné
    try {
      return _mesure.stringMetrics(s).advanceWidth * k;
    } catch (_) {
      return s.length * k * .6; // un signe que la police n'a pas
    }
  }

  /// La hauteur d'un texte coupé en lignes, mesurée avec la police grasse : jamais trop petite.
  double _haut(String s, double largeur) {
    final espace = _largeur('n') * .5;
    var lignes = 1, x = 0.0;
    for (final mot in _net(s.replaceAll(RegExp('<[^>]+>'), '')).split(RegExp(r'\s+'))) {
      final l = _largeur(mot);
      if (x > 0 && x + espace + l > largeur) {
        lignes++;
        x = l;
      } else {
        x += (x > 0 ? espace : 0) + l;
      }
    }
    return lignes * (k * 1.364 + 1.4);
  }

  double get _hautTitre => (k + 3) * 1.6;
  double _hautSavais(FicheLecon f, double largeur) => _haut(f.savais, largeur) + (f.mots.isEmpty ? 0 : _haut(_mots(f), largeur)) + _hautTitre + 20;
  static String _mots(FicheLecon f) => f.mots.map((m) => '${m.$1} = ${m.$2}').join('  ·  ');
  static const _bulle = 531.0 - 140 - 21, _hautPage = 842.0 - 51 - 18;

  /// Le bandeau de la matière et le titre de la leçon.
  double _hautEntete(FicheLecon f) => 72 + _hautGrand(f.titre, _large - 4) + 8;
  double _hautGrand(String s, double largeur) => _haut(s, largeur * k / (k + 6) / 1.08) / (k * 1.364 + 1.4) * (k + 6) * 1.6;

  /// Le « savais-tu » est dit par le professeur, en grand sous la leçon ; si la leçon est longue, il passe derrière.
  bool _savaisDevant(FicheLecon f) => _resteDevant(f) > max(125, _hautSavais(f, _bulle));
  double _resteDevant(FicheLecon f) => _hautPage - _hautEntete(f) - 88 * _mm - 22 - 2 * _hautTitre - 40 - _haut(f.apprendre, _large - 19) - _haut(f.explication, _large - 21);

  /// Le bandeau de la matière (dans l'image du fond, avec le professeur), puis le titre en grand.
  pw.Widget _entete(FicheLecon f, String suite) {
    final vif = _couleur(f.couleur);
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
      pw.Container(
        height: 72,
        padding: const pw.EdgeInsets.only(left: 8, bottom: 17),
        child: pw.Row(children: [
          pw.Container(width: 42, height: 42, alignment: pw.Alignment.center, decoration: const pw.BoxDecoration(color: PdfColors.white, shape: pw.BoxShape.circle), child: _t('${f.num}', f.num > 99 ? 17 : 20, grand: true, couleur: vif)),
          pw.SizedBox(width: 10),
          pw.SizedBox(width: 328, child: pw.FittedBox(fit: pw.BoxFit.scaleDown, alignment: pw.Alignment.centerLeft, child: _t('${f.matiere} · $suite', k + 4, grand: true, couleur: PdfColors.white))),
          pw.Spacer(),
          if (parent) _t('Corrigé', k, grand: true, couleur: PdfColors.white),
          pw.SizedBox(width: 12),
        ]),
      ),
      pw.Padding(padding: const pw.EdgeInsets.symmetric(horizontal: 2), child: _t(f.titre, k + 6, grand: true, couleur: vif)),
      pw.SizedBox(height: 4),
    ]);
  }

  pw.Widget _numero(int page) => pw.Padding(padding: const pw.EdgeInsets.only(top: 3), child: _t('L\'école de Riko · ${c.classe} · page $page', 9, a: pw.TextAlign.center, couleur: _gris));

  /// Des mots posés sur une image du carnet, aux mesures de l'image (1240 × 1754).
  pw.Widget _pose(String s, double x, double y, double l, double h, double taille, {PdfColor couleur = PdfColors.white, bool grand = true}) {
    const f = 595.28 / 1240;
    return pw.Positioned(left: x * f, top: y * f, child: pw.SizedBox(width: l * f, height: h * f, child: pw.FittedBox(fit: pw.BoxFit.scaleDown, child: _t(s, taille * f, grand: grand, fort: !grand, couleur: couleur))));
  }

  /// L'ouverture d'une matière : le professeur, la carte magique, et les leçons à cocher.
  pw.Widget _ouverture(FicheLecon f) {
    final vif = _couleur(f.couleur), lecons = [for (final p in c.pages) if (p.genre == 'lecon' && p.lecon!.salle == f.salle) p.lecon!];
    final enTitres = lecons.fold(0.0, (h, x) => h + max(_haut(x.titre, 430), 18) + 7) < 265;
    pw.Widget coche(FicheLecon x) => pw.Row(mainAxisSize: pw.MainAxisSize.min, children: [_carre(vif, cote: 17), pw.SizedBox(width: 6), _t('${x.num}', k + 1, grand: true, couleur: vif)]);
    return pw.Stack(children: [
      pw.SizedBox(width: 595.28, height: 841.89),
      _pose('${f.prof}, ${f.metier.toLowerCase().replaceAll('i.a.', 'I.A.')}', 420, 82, 400, 52, 36),
      _pose('La carte magique', 822, 895, 216, 46, 30),
      pw.Positioned(
        left: 56,
        top: 490,
        child: pw.SizedBox(
          width: 483,
          height: 312,
          child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
            _t(parent ? 'Les leçons, à cocher ensemble' : 'Mes leçons, à cocher', k + 5, grand: true, couleur: vif),
            pw.SizedBox(height: 6),
            if (enTitres)
              for (final x in lecons)
                pw.Padding(padding: const pw.EdgeInsets.only(bottom: 7), child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_carre(vif, cote: 17), pw.SizedBox(width: 9), pw.Expanded(child: _t('${x.num}. ${x.titre}', k, fort: true))]))
            else
              pw.Wrap(spacing: 14, runSpacing: 11, children: [for (final x in lecons) pw.SizedBox(width: 66, child: coche(x))]),
          ]),
        ),
      ),
    ]);
  }

  /// Un professeur en pied, et ce qu'il dit.
  pw.Widget _parole(FicheLecon f, PdfColor bord, List<pw.Widget> mots, {bool droite = false}) {
    final prof = _images[f.imageProf], bulle = pw.Expanded(child: pw.Center(child: _boite(pw.Column(mainAxisSize: pw.MainAxisSize.min, crossAxisAlignment: pw.CrossAxisAlignment.start, children: mots), bord: bord, fond: _creme)));
    final image = pw.SizedBox(width: 128, child: prof == null ? null : pw.Image(prof, fit: pw.BoxFit.contain));
    return pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: droite ? [bulle, pw.SizedBox(width: 12), image] : [image, pw.SizedBox(width: 12), bulle]);
  }

  List<pw.Widget> _savais(FicheLecon f, PdfColor vif) => [
        _t('Le savais-tu ?', k + 3, grand: true, couleur: _or),
        _riche(f.savais, k, vif),
        if (f.mots.isNotEmpty) _t(_mots(f), k, fort: true, couleur: vif),
      ];

  pw.Widget _lecon(FicheLecon f, int page) {
    final vif = _couleur(f.couleur), clair = _couleur(f.clair);
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
      _entete(f, 'La leçon'),
      pw.SizedBox(
        height: 88 * _mm,
        child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
          pw.Expanded(child: pw.ClipRRect(horizontalRadius: 11, verticalRadius: 11, child: f.image == null ? pw.Container(color: clair) : _image(f.image!) ?? pw.Container(color: clair))),
          pw.SizedBox(width: 10),
          _case(vif, [
            if (parent && f.imageCarte != null && t.images[f.imageCarte] != null) ...[
              pw.ClipRRect(horizontalRadius: 9, verticalRadius: 9, child: pw.SizedBox(width: 120, height: 120, child: _image(f.imageCarte!))),
              pw.SizedBox(height: 8),
              _t('La carte à coller', k, grand: true, couleur: vif),
            ] else ...[
              _t('Colle ici', 24, grand: true, couleur: vif),
              _t('ta carte gagnée', 17, grand: true, couleur: vif),
            ],
            pw.SizedBox(height: 4),
            _t(f.carte, k, fort: true, a: pw.TextAlign.center),
          ]),
        ]),
      ),
      pw.SizedBox(height: 8),
      _boite(pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t('Ce que tu apprends', k + 1, grand: true, couleur: vif), _t(f.apprendre, k)]), bord: vif, fond: clair, marge: 8),
      pw.SizedBox(height: 7),
      _boite(pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t('La leçon', k + 3, grand: true, couleur: vif), _riche(f.explication, k, vif)]), bord: vif),
      pw.SizedBox(height: 7),
      pw.Expanded(child: _savaisDevant(f) ? _parole(f, _or, _savais(f, vif)) : (_resteDevant(f) > 90 ? _parole(f, vif, [_t(parent ? 'Les réponses sont à la page suivante.' : 'Page suivante : à toi !', k + 3, grand: true, couleur: vif)]) : pw.SizedBox())),
      _numero(page),
    ]);
  }

  String get _encouragement => parent ? 'Laissez votre enfant chercher, puis comparez ensemble.' : 'Réponds sans regarder la leçon. Tu peux te tromper : c\'est comme ça qu\'on apprend !';

  /// La seconde page : les étapes, l'exercice et le devoir (ou la note).
  pw.Widget _suite(FicheLecon f, int page) {
    final vif = _couleur(f.couleur), clair = _couleur(f.clair), liste = const {'vraifaux', 'cocher', 'pacte', 'tableau'}.contains(f.type);
    final savaisIci = !_savaisDevant(f);
    var reste = _hautPage - _hautEntete(f) - 21 - _hautPied - _hautTitre - 17;
    for (final e in f.etapes) {
      reste -= _haut(e, _large - 19 - k * 1.3);
    }
    if (savaisIci) reste -= _hautSavais(f, _large - 19) + 7;
    if (liste) reste -= _hautTitre + 22 + (f.type == 'tableau' ? 40 : 0);
    for (final x in f.items) {
      if (liste) reste -= max(_haut(x, _large - (f.type == 'tableau' ? 300 : 155)), k + 15) + 8;
    }
    // le professeur prend la place qui reste ; les pages à dessiner ou à écrire la gardent pour l'enfant
    final prof = liste && reste > 92, bulle = reste > max(115, _haut(_encouragement, _bulle) + _hautTitre + 22);
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
      _entete(f, 'À toi !'),
      if (savaisIci) ...[_boite(pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: _savais(f, vif)), bord: _or, fond: _creme, marge: 8), pw.SizedBox(height: 7)],
      _boite(
        pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
          _t('Étape par étape', k + 2, grand: true, couleur: vif),
          for (final (i, e) in f.etapes.indexed)
            pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t('${i + 1}. ', k, fort: true, couleur: vif), pw.Expanded(child: _riche(e, k, vif))]),
        ]),
        bord: vif,
        marge: 8,
      ),
      pw.SizedBox(height: 7),
      if (prof) ...[
        _exercice(f, vif, clair, libre: true),
        pw.SizedBox(height: 7),
        pw.Expanded(
          child: _parole(f, vif, droite: true, [
            _t(f.prof, k + 2, grand: true, couleur: vif),
            _t(bulle ? _encouragement : (parent ? 'Comparez ensemble.' : 'Cherche bien !'), k),
          ]),
        ),
      ] else
        pw.Expanded(child: _exercice(f, vif, clair, aere: liste && reste > 0)),
      pw.SizedBox(height: 7),
      _pied(f, vif),
      _numero(page),
    ]);
  }

  pw.Widget _carre(PdfColor vif, {double cote = 12}) => pw.Container(width: cote, height: cote, decoration: pw.BoxDecoration(color: PdfColors.white, borderRadius: pw.BorderRadius.circular(3), border: pw.Border.all(color: vif, width: 1.3)));

  /// L'exercice de la leçon : juste sa hauteur ([libre]), ou toute la place qui reste, avec de l'air entre
  /// les lignes ([aere]).
  pw.Widget _exercice(FicheLecon f, PdfColor vif, PdfColor clair, {bool libre = false, bool aere = false}) {
    final quiz = f.type == 'vraifaux';
    final (nom, consigne) = switch (f.type) {
      'vraifaux' => ('Le quiz', parent ? 'Les bonnes réponses sont en vert ou en rouge.' : 'Entoure Vrai ou Faux.'),
      'cocher' => ('À cocher', 'Coche les phrases que tu choisis.'),
      'pacte' => ('Mon pacte', 'Coche ce que tu promets.'),
      'tableau' => ('Mon tableau', 'Remplis chaque case.'),
      'dessin' => ('Mon dessin', f.legende),
      'bd' => ('Ma bande dessinée', 'Une case, un moment de l\'histoire.'),
      'carte' => ('Ma carte', 'Écris ton message et décore-le.'),
      _ => ('J\'écris', 'Réponds avec tes mots.'),
    };
    pw.Widget reponse(String mot, bool? juste, PdfColor c) => pw.Container(
          width: 52,
          alignment: pw.Alignment.center,
          margin: const pw.EdgeInsets.only(left: 6),
          padding: const pw.EdgeInsets.symmetric(vertical: 2),
          decoration: pw.BoxDecoration(color: juste ?? false ? c : PdfColors.white, borderRadius: pw.BorderRadius.circular(8), border: pw.Border.all(color: juste == false ? _pale : c, width: 1.2)),
          child: _t(mot, k, grand: true, couleur: juste == null ? c : (juste ? PdfColors.white : _pale)),
        );
    // une liste : elle rapetisse un peu si la place manque
    pw.Widget liste(List<pw.Widget> lignes) {
      final colonne = pw.Column(mainAxisSize: aere ? pw.MainAxisSize.max : pw.MainAxisSize.min, mainAxisAlignment: aere ? pw.MainAxisAlignment.spaceEvenly : pw.MainAxisAlignment.start, children: [for (final l in lignes) pw.Padding(padding: const pw.EdgeInsets.symmetric(vertical: 4), child: l)]);
      return libre || aere ? colonne : pw.LayoutBuilder(builder: (_, b) => pw.FittedBox(fit: pw.BoxFit.scaleDown, alignment: pw.Alignment.topLeft, child: pw.SizedBox(width: b!.maxWidth, child: colonne)));
    }

    pw.Widget cadre() => pw.Expanded(child: pw.Container(margin: const pw.EdgeInsets.all(3), decoration: pw.BoxDecoration(color: PdfColors.white, borderRadius: pw.BorderRadius.circular(8), border: pw.Border.all(color: vif, width: 1))));
    pw.Widget corps() => switch (f.type) {
          'vraifaux' => liste([
              for (final (i, x) in f.items.indexed)
                pw.Row(children: [_t('${i + 1}. ', k, fort: true, couleur: vif), pw.Expanded(child: _t(x, k)), reponse('Vrai', f.reponses.isEmpty ? null : f.reponses[i], _vert), reponse('Faux', f.reponses.isEmpty ? null : !f.reponses[i], _rouge)]),
            ]),
          'cocher' || 'pacte' => liste([for (final x in f.items) pw.Row(children: [_carre(vif, cote: 17), pw.SizedBox(width: 8), pw.Expanded(child: _t(x, k))])]),
          'tableau' => liste([
              pw.Row(children: [pw.Expanded(flex: 3, child: pw.SizedBox()), for (final x in f.colonnes) pw.Expanded(child: _t(x, k, fort: true, couleur: vif, a: pw.TextAlign.center))]),
              for (final x in f.items) pw.Row(children: [pw.Expanded(flex: 3, child: _t(x, k)), for (final _ in f.colonnes) pw.Expanded(child: pw.Container(height: 28, margin: const pw.EdgeInsets.symmetric(horizontal: 2), decoration: pw.BoxDecoration(color: PdfColors.white, border: pw.Border.all(color: vif, width: .8))))]),
            ]),
          'dessin' || 'carte' => pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [cadre()]),
          'bd' => pw.Column(children: [for (var i = 0; i < 2; i++) pw.Expanded(child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [cadre(), cadre()]))]),
          _ => pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
              for (final x in f.lignes.isEmpty ? f.items : f.lignes) pw.Expanded(child: pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [if (x.isNotEmpty) _t(x, k, fort: true), pw.Expanded(child: _pointilles())])),
            ]),
        };
    return _boite(
      pw.Column(mainAxisSize: pw.MainAxisSize.min, crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
        pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.center, children: [
          _t(nom, k + 3, grand: true, couleur: vif),
          pw.SizedBox(width: 8),
          pw.Expanded(child: _t(parent && !quiz ? 'À corriger ensemble : demandez à votre enfant d\'expliquer ses choix.' : consigne, k, fort: true)),
        ]),
        pw.SizedBox(height: 2),
        libre ? corps() : pw.Expanded(child: corps()),
      ]),
      bord: vif,
      fond: clair,
    );
  }

  static const _hautPied = 108.0;

  /// En bas de la page : le devoir de l'élève, ou le conseil, la note et la date du parent.
  pw.Widget _pied(FicheLecon f, PdfColor vif) => _boite(
        parent
            ? pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                pw.SizedBox(height: 3 * (k * 1.364 + 1.4), child: _t('Conseil : ${f.conseil.replaceAll(RegExp('<[^>]+>'), '')}', 13, lignes: 3)),
                pw.Spacer(),
                pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.end, children: [
                  _t('Note :', k, grand: true, couleur: vif),
                  pw.Container(width: 46, margin: const pw.EdgeInsets.symmetric(horizontal: 5), child: _pointilles(16)),
                  _t(f.type == 'vraifaux' ? '/ ${f.items.length}' : '/ 10', k, grand: true, couleur: vif),
                  pw.SizedBox(width: 14),
                  _t('Date :', k, grand: true, couleur: vif),
                  pw.Container(width: 90, margin: const pw.EdgeInsets.symmetric(horizontal: 5), child: _pointilles(16)),
                  pw.SizedBox(width: 12),
                  _t('Mon mot :', k, grand: true, couleur: vif),
                  pw.Expanded(child: pw.Padding(padding: const pw.EdgeInsets.only(left: 5), child: _pointilles(16))),
                ]),
              ])
            : pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.start, children: [
                pw.SizedBox(height: 2 * (k * 1.364 + 1.4), child: _t('Mon devoir : je raconte cette leçon à quelqu\'un, avec mes mots.${f.carteNature.isEmpty ? '' : ' Je gagne la carte « ${f.carteNature} ».'}', k, lignes: 2)),
                pw.Spacer(),
                pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.center, children: [
                  _carre(vif, cote: 16),
                  pw.SizedBox(width: 6),
                  _t('Devoir fait', k, grand: true, couleur: vif),
                  pw.SizedBox(width: 14),
                  _t('Mes étoiles :', k, grand: true, couleur: vif),
                  for (var i = 0; i < 3; i++) pw.Padding(padding: const pw.EdgeInsets.only(left: 5), child: _etoile(22)),
                  pw.SizedBox(width: 14),
                  _t('Date :', k, grand: true, couleur: vif),
                  pw.Expanded(child: pw.Padding(padding: const pw.EdgeInsets.only(left: 5), child: _pointilles(16))),
                ]),
              ]),
        bord: _or,
        fond: _creme,
        marge: 7,
        hauteur: _hautPied,
      );

  /// Une étoile vide, à colorier.
  pw.Widget _etoile(double cote, {PdfColor? fond}) => pw.SizedBox(
        width: cote,
        height: cote,
        child: pw.SvgImage(svg: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7L12 17.6 5.600 21.200l1.600-7L1.800 9.400 9 8.600z" fill="${fond == null ? '#FFFFFF' : fond.toHex()}" stroke="#E0A21B" stroke-width="1.6"/></svg>'),
      );

  pw.Widget _emploi() {
    final etapes = parent
        ? const [
            ('Imprimez les deux carnets', 'Celui de l\'élève pour votre enfant, celui-ci pour vous. Les pages portent les mêmes numéros.'),
            ('Découpez les cartes', 'Imprimez les planches en recto verso, « retournement sur les bords longs », sans mettre à l\'échelle. Suivez les pointillés.'),
            ('Laissez-le chercher', 'Une leçon par jour suffit. Il lit, il répond seul, puis il vous raconte la leçon avec ses mots.'),
            ('Comparez et notez', 'Ouvrez la même page des deux carnets. Écrivez la note, la date et un mot gentil.'),
            ('Offrez la carte', 'La leçon est comprise ? Il colle sa carte. Sinon, on relit ensemble et on réessaie demain : ce n\'est pas grave.'),
          ]
        : const [
            ('Lis la leçon', 'Une leçon par jour, seul ou avec un adulte.'),
            ('Réponds sur ton carnet', 'Cache la leçon, puis réponds. Tu peux te tromper !'),
            ('Fais ton devoir', 'Raconte la leçon à quelqu\'un, avec tes mots à toi.'),
            ('Montre ta page', 'Ton parent compare avec son carnet, puis il met une note et la date.'),
            ('Colle ta carte', 'Bravo ! Découpe ta carte avec un adulte, et colle-la à sa place.'),
          ];
    const couleurs = [PdfColor.fromInt(0xFFEA5B1F), PdfColor.fromInt(0xFF2864B7), _vert, PdfColor.fromInt(0xFF7754BC), _or];
    return pw.Column(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
      pw.SizedBox(height: 8),
      _t(parent ? 'Votre mode d\'emploi' : 'Comment ça marche ?', 34, grand: true, a: pw.TextAlign.center),
      _t(parent ? 'Le même carnet que votre enfant, avec toutes les réponses.' : 'Ton carnet se remplit petit à petit, sans écran.', 16, fort: true, a: pw.TextAlign.center),
      pw.SizedBox(height: 12),
      for (final (i, (nom, dit)) in etapes.indexed)
        pw.Padding(
          padding: const pw.EdgeInsets.only(bottom: 7),
          child: _boite(
            pw.Row(children: [
              pw.Container(width: 52, height: 52, alignment: pw.Alignment.center, decoration: pw.BoxDecoration(color: couleurs[i], shape: pw.BoxShape.circle), child: _t('${i + 1}', 27, grand: true, couleur: PdfColors.white)),
              pw.SizedBox(width: 15),
              pw.Expanded(child: pw.Column(mainAxisSize: pw.MainAxisSize.min, crossAxisAlignment: pw.CrossAxisAlignment.start, children: [_t(nom, 18, grand: true, couleur: couleurs[i]), _t(dit, parent ? 13 : k)])),
            ]),
            bord: couleurs[i],
            fond: _creme,
          ),
        ),
      pw.SizedBox(height: 2),
      pw.Expanded(
        child: pw.Row(crossAxisAlignment: pw.CrossAxisAlignment.stretch, children: [
          if (_images['assets/profs/riko.webp'] case final riko?) pw.SizedBox(width: 150, child: pw.Image(riko, fit: pw.BoxFit.contain)),
          pw.SizedBox(width: 12),
          pw.Expanded(child: pw.Center(child: _boite(_t(parent ? 'Les vrais diplômes de l\'école sont à la fin de ce carnet : écrivez la note et la date, puis signez !' : 'À la fin de ton carnet, un diplôme t\'attend. Bon travail !', k + 2, grand: true, couleur: const PdfColor.fromInt(0xFFEA5B1F)), bord: _or, fond: _creme, marge: 14))),
        ]),
      ),
    ]);
  }

  /// Neuf cases à la taille des cartes, placées comme sur les planches à découper.
  pw.Widget _cartes(List<(String, String, int?)> places, int page) => pw.Stack(children: [
        pw.Positioned(left: 0, right: 0, top: 5 * _mm, child: pw.Center(child: _t('Mes cartes à coller', 16, grand: true))),
        for (final (i, (genre, nom, lecon)) in places.indexed)
          pw.Positioned(
            left: gaucheCarte(i, miroir: false) * _mm,
            top: (14 + 88 * (i ~/ 3)) * _mm,
            child: _case(_or, marge: 1.5, [
              _t(genre, k + 2, grand: true, couleur: _or),
              pw.SizedBox(height: 5),
              _t(nom, k + 1, fort: true, a: pw.TextAlign.center),
              pw.SizedBox(height: 5),
              _t(lecon == null ? 'À gagner avec ses leçons' : 'Leçon $lecon', k, a: pw.TextAlign.center),
            ]),
          ),
        pw.Positioned(left: 0, right: 0, bottom: 5 * _mm, child: pw.Center(child: _t('L\'école de Riko · ${c.classe} · page $page', 9, couleur: _gris))),
      ]);

  /// Le diplôme de la classe : le nom, les leçons, et les signatures à remplir.
  pw.Widget _diplome() => pw.Stack(children: [
        pw.SizedBox(width: 595.28, height: 841.89),
        _pose('Félicitations à', 120, 922, 1000, 62, 48, couleur: _nuit),
        if (c.surnom.isNotEmpty) _pose(c.surnom, 260, 985, 720, 74, 60, couleur: const PdfColor.fromInt(0xFFEA5B1F)),
        _pose('${c.lecons} leçon${c.lecons > 1 ? 's' : ''} terminée${c.lecons > 1 ? 's' : ''}${c.matiere == null ? '' : ' · ${c.matiere}'}', 120, 1090, 1000, 54, 38, couleur: _nuit, grand: false),
        _pose('Bravo, champion ! Bravo, championne !', 120, 1344, 1000, 64, 48, couleur: const PdfColor.fromInt(0xFFD9430F)),
        for (final (i, x) in const ['Date', 'L\'adulte', 'Riko, conseiller', 'Carotin, proviseur'].indexed) _pose(x, 140.0 + 245 * i, 1548, 220, 40, 27, couleur: _nuit, grand: false),
      ]);
}
