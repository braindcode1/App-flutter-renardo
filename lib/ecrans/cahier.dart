import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/cahiers.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/passage.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../widgets/carte_collection.dart';
import '../widgets/ecouter.dart';
import '../widgets/voix.dart';
import 'album.dart' show Sorties;
import 'fabrication.dart';
import 'scolarite.dart' show couleurDeClasse;

const _a4 = Size(595, 842);

/// Le cahier de vacances d'une classe : on le feuillette, et un adulte l'imprime ou le télécharge.
class EcranCahier extends StatefulWidget {
  const EcranCahier({super.key, required this.progres, required this.niveau, this.contenu});
  final Progres progres;
  final NiveauScolaire niveau;
  final Contenu? contenu;

  static Future<void> ouvrir(BuildContext context, Progres p, NiveauScolaire n) async {
    final contenu = await Contenu.charger();
    if (!context.mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCahier(progres: p, niveau: n, contenu: contenu)));
  }

  @override
  State<EcranCahier> createState() => _EcranCahierState();
}

class _EcranCahierState extends State<EcranCahier> {
  late final cahier = CahierVacances(widget.niveau);
  late final annee = AnneeFinie(Album(widget.contenu!, widget.progres), widget.niveau);
  final _pages = PageController(viewportFraction: .86);
  List<String> images = const [];
  int i = 0;

  @override
  void initState() {
    super.initState();
    unawaited(cahier.pages().then((l) => mounted ? setState(() => images = l) : null));
    if (widget.progres.lectureAuto) unawaited(Voix.instance.direClip('cahier-vacances'));
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  /// La couverture, « Mon année », puis les autres pages.
  int get total => images.isEmpty ? 0 : images.length + 1;
  Widget _page(int n) => n == 1 ? PageBilan(annee: annee) : Image.asset(images[n == 0 ? 0 : n - 1], fit: BoxFit.fill, semanticLabel: 'Page ${n + 1}');

  Future<Uint8List> _pdf(BuildContext context, void Function(double) avance) async {
    final doc = pw.Document(title: cahier.nom, author: 'L\'école de Riko');
    for (var n = 0; n < total; n++) {
      if (!context.mounted) break;
      final octets = await dessiner(context, SizedBox.fromSize(size: _a4, child: _page(n)), _a4, echelle: 2, qualite: 82, assets: n == 1 ? PageBilan.assets : [images[n == 0 ? 0 : n - 1]]);
      final image = pw.MemoryImage(octets);
      doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
      avance((n + 1) / total);
    }
    return doc.save();
  }

  @override
  Widget build(BuildContext context) {
    final couleur = couleurDeClasse(widget.niveau), t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Color.lerp(couleur, Colors.white, .8),
      appBar: AppBar(backgroundColor: couleur, foregroundColor: Colors.white, title: FittedBox(child: Text(cahier.nom, style: t.titleLarge!.copyWith(color: Colors.white)))),
      body: SafeArea(
        child: Column(children: [
          const SizedBox(height: 12),
          Expanded(
            child: total == 0
                ? const Center(child: CircularProgressIndicator())
                : PageView.builder(
                    key: const Key('cahier-pages'),
                    controller: _pages,
                    itemCount: total,
                    onPageChanged: (n) => setState(() => i = n),
                    itemBuilder: (_, n) => Center(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 7),
                        child: AspectRatio(
                          aspectRatio: _a4.aspectRatio,
                          child: DecoratedBox(
                            decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 14, offset: Offset(3, 7))]),
                            child: InteractiveViewer(maxScale: 4, child: FittedBox(child: SizedBox.fromSize(size: _a4, child: _page(n)))),
                          ),
                        ),
                      ),
                    ),
                  ),
          ),
          Padding(padding: const EdgeInsets.all(6), child: Text(total == 0 ? '' : 'Page ${i + 1} sur $total', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
            child: Column(children: [
              const Row(children: [
                Expanded(child: Text('10 minutes par jour. Les réponses sont à la fin, pour les parents.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5))),
                BoutonEcouter('Voici ton cahier de vacances. Dix minutes par jour, et le reste du temps, on joue !', clip: 'cahier-vacances', taille: 48),
              ]),
              const SizedBox(height: 8),
              Sorties(
                cle: 'cahier',
                onTap: total == 0
                    ? null
                    : (imprimer) => fabriquerLivre(
                          context,
                          widget.progres,
                          titre: cahier.nom,
                          fichier: cahier.fichier,
                          pages: total,
                          couverture: Image.asset(cahier.couverture, fit: BoxFit.cover),
                          imprimer: imprimer,
                          accord: true,
                          fabriquer: _pdf,
                        ),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}

/// « Mon année » : la page du cahier faite pour chaque enfant, avec ce qu'il a réussi. Au format A4.
class PageBilan extends StatelessWidget {
  const PageBilan({super.key, required this.annee});
  final AnneeFinie annee;
  static const assets = ['assets/fetes/fond-annee.webp', 'assets/fetes/riko-diplome.webp'];

  @override
  Widget build(BuildContext context) {
    final b = bilanDe(annee), couleur = couleurDeClasse(annee.niveau), prenom = annee.progres.surnom, lecons = souvenirs(annee);
    Widget case_(IconData i, String n, String mot, Color c) => Expanded(
          child: Container(
            margin: const EdgeInsets.all(5),
            padding: const EdgeInsets.symmetric(vertical: 9),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: c, width: 2.5)),
            child: Column(children: [Icon(i, color: c, size: 26), Text(n, style: titreCarte.copyWith(fontSize: 27, height: 1.1)), Text(mot, style: texteCarte.copyWith(fontSize: 13.5))]),
          ),
        );
    return MediaQuery(
      data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
      child: DefaultTextStyle(
        style: texteCarte,
        child: Stack(fit: StackFit.expand, children: [
          const ColoredBox(color: Color(0xFFFFF3C4)),
          Image.asset(assets[0], fit: BoxFit.fill),
          Padding(
            padding: const EdgeInsets.fromLTRB(62, 84, 62, 96),
            child: Column(children: [
              Text('Mon année de ${annee.niveau.nom}', style: titreCarte.copyWith(fontSize: 31, color: couleur)),
              const SizedBox(height: 4),
              Text(prenom.isEmpty ? 'Mon surnom : ____________________' : 'Bravo $prenom !', style: titreCarte.copyWith(fontSize: 22)),
              Row(children: [
                Image.asset(assets[1], height: 196),
                Expanded(
                  child: Column(children: [
                    Row(children: [case_(Icons.menu_book_rounded, '${b.lecons}', 'leçons', Couleurs.orange), case_(Icons.star_rounded, '${b.etoiles}', 'étoiles', const Color(0xFFD99A1B))]),
                    Row(children: [case_(Icons.style_rounded, '${b.cartes}', 'cartes', Couleurs.violet), case_(Icons.workspace_premium_rounded, '${b.diplomes}', 'diplômes', Couleurs.vert)]),
                  ]),
                ),
              ]),
              const SizedBox(height: 6),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(18, 12, 18, 12),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: couleur, width: 2.5)),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(lecons.isEmpty ? 'Ce que j\'ai aimé apprendre' : 'Je sais maintenant…', style: titreCarte.copyWith(fontSize: 20, color: couleur)),
                  const SizedBox(height: 4),
                  if (lecons.isEmpty)
                    for (var i = 0; i < 4; i++) Container(height: 30, decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Color(0xFFB9C1CE)))))
                  else
                    for (final l in lecons)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 3.5),
                        child: Row(children: [const Icon(Icons.check_circle_rounded, color: Couleurs.vert, size: 20), const SizedBox(width: 8), Expanded(child: Text(l.titre, maxLines: 1, overflow: TextOverflow.ellipsis, style: texteCarte.copyWith(fontSize: 16.5)))]),
                      ),
                ]),
              ),
              const SizedBox(height: 10),
              Expanded(
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.fromLTRB(18, 10, 18, 10),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: Couleurs.or, width: 2.5)),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Je dessine mon meilleur souvenir', style: titreCarte.copyWith(fontSize: 19, color: const Color(0xFF8A5E00)))]),
                ),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}
