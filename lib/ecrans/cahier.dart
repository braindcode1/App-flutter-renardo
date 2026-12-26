import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../app/impression.dart';
import '../app/theme.dart';
import '../app/version.dart';
import '../data/cahiers.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/paquets.dart';
import '../data/passage.dart';
import '../data/perfection.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_perfect.dart';
import '../widgets/ecouter.dart';
import '../widgets/mini_jeu_attente.dart';
import '../widgets/voix.dart';
import 'album.dart' show Sorties;
import 'fabrication.dart';
import 'scolarite.dart' show couleurDeClasse;

const _a4 = Size(595, 842);

/// Le cahier de vacances d'une classe, ou celui de ses [parents] : on le feuillette, et un adulte l'imprime ou le télécharge.
class EcranCahier extends StatefulWidget {
  const EcranCahier({super.key, required this.progres, required this.niveau, this.contenu, this.parents = false});
  final Progres progres;
  final NiveauScolaire niveau;
  final Contenu? contenu;
  final bool parents;

  static Future<void> ouvrir(BuildContext context, Progres p, NiveauScolaire n, {bool parents = false}) async {
    final contenu = await Contenu.charger();
    if (!context.mounted) return;
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCahier(progres: p, niveau: n, contenu: contenu, parents: parents)));
  }

  @override
  State<EcranCahier> createState() => _EcranCahierState();
}

class _EcranCahierState extends State<EcranCahier> with AttenteJouee {
  late final cahier = CahierVacances(widget.niveau, parents: widget.parents);
  late final annee = AnneeFinie(Album(widget.contenu!, widget.progres), widget.niveau);
  final _pages = PageController(viewportFraction: .86);
  List<Uint8List> images = const [];
  double recu = 0;
  bool rate = false;
  int i = 0;

  @override
  void initState() {
    super.initState();
    unawaited(_chercher());
    if (widget.progres.lectureAuto && !widget.parents) unawaited(Voix.instance.direClip('cahier-vacances'));
  }

  /// Les pages arrivent d'Internet la première fois ; ensuite, le cahier s'ouvre sans connexion.
  Future<void> _chercher() async {
    setState(() => rate = false);
    if (!Version.horsLigne) commencerAttente();
    try {
      if (!widget.parents) unawaited(DessinPerfect.preparer(Perfection.eleveChoisi.id));
      final l = await Paquets.ouvrir(cahier.paquet, annule: () => !mounted, avance: (x) => mounted ? setState(() => recu = x) : null);
      await finirAttente();
      if (mounted) setState(() => images = l);
    } on Object {
      await finirAttente(rate: true);
      if (mounted) setState(() => rate = true);
    }
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  /// La couverture, les pages faites pour cet enfant, puis les autres pages.
  late final List<(Widget, List<String>)> perso = widget.parents
      ? [(PageResultats(annee: annee), const <String>[])]
      : [(PageBilan(annee: annee), PageBilan.assets), (PageCartes(annee: annee), PageCartes.assets(annee))];
  int get total => images.isEmpty ? 0 : images.length + perso.length;
  Uint8List? _image(int n) => n == 0 ? images[0] : (n > perso.length ? images[n - perso.length] : null);
  Widget _page(int n) => switch (_image(n)) { final i? => Image.memory(i, fit: BoxFit.fill, gaplessPlayback: true, semanticLabel: 'Page ${n + 1}'), null => perso[n - 1].$1 };

  /// Les élèves des cartes secrètes de cet enfant.
  Set<String> get _eleves => {Perfection.eleveChoisi.id, for (final c in widget.progres.cartesCachees) c.eleve.id};

  Future<Uint8List> _pdf(BuildContext context, void Function(double) avance) async {
    final doc = pw.Document(title: cahier.nom, author: 'L\'école de Riko');
    for (var n = 0; n < total; n++) {
      if (!context.mounted) break;
      final octets = await dessiner(context, SizedBox.fromSize(size: _a4, child: _page(n)), _a4, echelle: 2, qualite: 82, assets: _image(n) == null ? perso[n - 1].$2 : const [], memoire: _image(n) == null ? [for (final e in _eleves) ...?Paquets.prets(FlammePerfect.paquet(e))] : [_image(n)!]);
      final image = pw.MemoryImage(octets);
      doc.addPage(pw.Page(pageFormat: PdfPageFormat.a4, margin: pw.EdgeInsets.zero, build: (_) => pw.Image(image, fit: pw.BoxFit.fill, width: PdfPageFormat.a4.width, height: PdfPageFormat.a4.height)));
      avance((n + 1) / total);
    }
    return doc.save();
  }

  Widget _attente(TextTheme t) => Center(
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Flexible(child: Image.asset(cahier.couverture, excludeFromSemantics: true)),
          const SizedBox(height: 14),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 26),
            child: Text(
              Version.horsLigne
                  ? 'Ce cahier est dans la version avec Internet.'
                  : rate
                      ? 'Il faut Internet pour la première ouverture. Ensuite, le cahier reste dans le téléphone.'
                      : 'Ton cahier arrive…',
              textAlign: TextAlign.center,
              style: t.titleMedium,
            ),
          ),
          const SizedBox(height: 10),
          if (rate && !Version.horsLigne)
            FilledButton.icon(key: const Key('cahier-reessayer'), onPressed: _chercher, icon: const Icon(Icons.refresh_rounded), label: const Text('Réessayer'))
          else if (!rate)
            SizedBox(width: 220, child: LinearProgressIndicator(value: recu == 0 ? null : recu, minHeight: 10, borderRadius: BorderRadius.circular(9))),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    final couleur = couleurDeClasse(widget.niveau), t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Color.lerp(couleur, Colors.white, .8),
      appBar: AppBar(backgroundColor: couleur, foregroundColor: Colors.white, title: FittedBox(child: Text(cahier.nom, style: t.titleLarge!.copyWith(color: Colors.white)))),
      body: jeu ? vueDuJeu(recu, nom: 'Ton cahier') : SafeArea(
        child: Column(children: [
          const SizedBox(height: 12),
          Expanded(
            child: total == 0
                ? _attente(t)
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
              Row(children: [
                Expanded(child: Text(widget.parents ? 'Les résultats de votre enfant, le programme et toutes les réponses.' : '10 minutes par jour. Les réponses sont dans le cahier des parents.', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5))),
                if (!widget.parents) const BoutonEcouter('Voici ton cahier de vacances. Dix minutes par jour, et le reste du temps, on joue !', clip: 'cahier-vacances', taille: 48),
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

/// Le fond et le titre des pages faites par l'application, au même style que les pages dessinées dans Figma.
class _PagePerso extends StatelessWidget {
  const _PagePerso({required this.sur, required this.titre, required this.couleur, required this.numero, required this.child});
  final String sur, titre;
  final Color couleur;
  final int numero;
  final Widget child;

  @override
  Widget build(BuildContext context) => MediaQuery(
        data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
        child: DefaultTextStyle(
          style: texteCarte,
          child: ColoredBox(
            color: Color.lerp(Colors.white, couleur, .07)!,
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Container(
                height: 70,
                color: couleur,
                padding: const EdgeInsets.fromLTRB(34, 9, 34, 0),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(sur, style: titreCarte.copyWith(fontSize: 12.5, color: Colors.white)), Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.topLeft, child: Text(titre, style: titreCarte.copyWith(fontSize: 25, color: Colors.white, height: 1.25))))]),
              ),
              Expanded(child: Padding(padding: const EdgeInsets.fromLTRB(34, 16, 34, 8), child: child)),
              Padding(padding: const EdgeInsets.only(bottom: 9), child: CircleAvatar(radius: 13.5, backgroundColor: couleur, child: Text('$numero', style: titreCarte.copyWith(fontSize: 15, color: Colors.white)))),
            ]),
          ),
        ),
      );
}

/// « Mes cartes secrètes » : la carte Perfect de l'année, en couleurs si elle est gagnée ; celles des classes d'avant ; et
/// la dernière, la flamme blanche de la sixième, en gris tant qu'elle reste à gagner.
class PageCartes extends StatelessWidget {
  const PageCartes({super.key, required this.annee});
  final AnneeFinie annee;

  static CarteSecrete _carte(AnneeFinie a, FlammePerfect f) => _gagnee(a, f) ?? (flamme: f, eleve: Perfection.eleveChoisi);
  static CarteSecrete? _gagnee(AnneeFinie a, FlammePerfect f) => a.progres.cartesCachees.where((c) => c.flamme == f).firstOrNull ?? (f.niveau == a.niveau && a.parfaite ? (flamme: f, eleve: Perfection.eleveChoisi) : null);
  static List<String> assets(AnneeFinie a) => [for (final f in {FlammePerfect.de(a.niveau), ...FlammePerfect.values.take(a.niveau.index), FlammePerfect.sixieme}) f.image(_carte(a, f).eleve.id)];

  static String _derniere(AnneeFinie a) => FlammePerfect.sixieme.titre(_carte(a, FlammePerfect.sixieme).eleve);

  /// Une carte pas encore gagnée : la même, en gris, avec un cadenas.
  Widget _vue(FlammePerfect f, double l) {
    final gagnee = _gagnee(annee, f) != null, carte = SizedBox(width: l, height: l / tailleCarte.aspectRatio, child: CartePerfect(_carte(annee, f)));
    if (gagnee) return carte;
    return Stack(alignment: Alignment.center, children: [
      ColorFiltered(colorFilter: const ColorFilter.matrix([.24, .5, .1, 0, 34, .24, .5, .1, 0, 34, .24, .5, .1, 0, 38, 0, 0, 0, 1, 0]), child: carte),
      Container(padding: EdgeInsets.all(l * .06), decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle), child: Icon(Icons.lock_rounded, size: l * .2, color: const Color(0xFF4A5672))),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final f = FlammePerfect.de(annee.niveau), finale = f == FlammePerfect.sixieme, avant = FlammePerfect.values.take(annee.niveau.index).toList(), gagnee = _gagnee(annee, f) != null;
    final manque = annee.lecons.length * 3 - annee.etoiles;
    Widget bloc(Widget enfant, Color bord) => Container(width: double.infinity, padding: const EdgeInsets.all(14), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: bord, width: 2)), child: enfant);
    final titre = titreCarte.copyWith(fontSize: 19);
    return _PagePerso(
      sur: 'Mon année de ${annee.niveau.nom}',
      titre: 'Mes cartes secrètes',
      couleur: const Color(0xFF3B3A86),
      numero: 3,
      child: Column(children: [
        bloc(
          Row(children: [
            _vue(f, finale ? 250 : 196),
            const SizedBox(width: 18),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(gagnee ? 'Gagnée cette année !' : 'La carte de cette année', style: titreCarte.copyWith(fontSize: 23)),
                const SizedBox(height: 6),
                Text(gagnee ? 'De l\'or à toutes tes leçons : la ${f.titre(_carte(annee, f).eleve)} est à toi. Quelle énergie !' : 'Elle attend de l\'or à toutes les leçons de ${annee.niveau.nom}. Il te manque $manque étoile${manque > 1 ? 's' : ''} : tu peux encore les gagner dans l\'application.', style: texteCarte.copyWith(fontSize: 17)),
                if (finale) ...[const SizedBox(height: 10), Text('C\'est la dernière carte, la plus puissante de toutes.', style: texteCarte.copyWith(fontSize: 17))],
              ]),
            ),
          ]),
          f.couleur,
        ),
        const SizedBox(height: 12),
        if (avant.isNotEmpty) ...[
          bloc(
            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Mes années d\'avant', style: titre),
              const SizedBox(height: 8),
              Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [for (final x in avant) Column(children: [_vue(x, finale ? 82 : 88), const SizedBox(height: 4), Text(x.niveau.nom, style: titreCarte.copyWith(fontSize: 14))])]),
            ]),
            const Color(0xFFC4CBE0),
          ),
          const SizedBox(height: 12),
        ],
        if (!finale)
          Expanded(
            child: bloc(
              Row(children: [
                Expanded(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(_gagnee(annee, FlammePerfect.sixieme) == null ? 'La carte finale, à gagner' : 'La carte finale, gagnée !', style: titreCarte.copyWith(fontSize: 22)),
                    const SizedBox(height: 6),
                    Text('La ${_derniere(annee)} est la toute dernière carte secrète. Elle se réveille avec de l\'or partout en sixième.', style: texteCarte.copyWith(fontSize: 16.5)),
                  ]),
                ),
                const SizedBox(width: 14),
                FittedBox(child: _vue(FlammePerfect.sixieme, 160)),
              ]),
              const Color(0xFF9AA6BF),
            ),
          )
        else
          Expanded(child: bloc(Center(child: Text(gagnee ? 'Tu as tout gagné, du CP à la 6e. Riko et tous les profs sont fiers de toi !' : 'Encore un effort : la ${_derniere(annee)} n\'attend plus que toi !', textAlign: TextAlign.center, style: titreCarte.copyWith(fontSize: 21))), const Color(0xFF9AA6BF))),
      ]),
    );
  }
}

/// La page des parents : les résultats de l'année, matière par matière. Rien n'est envoyé : tout vient du téléphone.
class PageResultats extends StatelessWidget {
  const PageResultats({super.key, required this.annee});
  final AnneeFinie annee;

  static String _avis(ResultatMatiere r) {
    if (r.faites == 0) return 'À découvrir';
    final part = r.etoiles / (r.faites * 3);
    if (part < .5) return 'À revoir';
    return part >= .75 && r.faites == r.total ? 'Acquis' : 'En bonne voie';
  }

  @override
  Widget build(BuildContext context) {
    const encre = Color(0xFF3E4C6B);
    final l = resultatsDe(annee), prenom = annee.progres.surnom, b = bilanDe(annee), h = (520 / (l.length + 1)).clamp(18.0, 30.0), petit = texteCarte.copyWith(fontSize: (h * .52).clamp(10.5, 14.5));
    Widget chiffre(String n, String mot) => Expanded(child: Column(children: [Text(n, style: titreCarte.copyWith(fontSize: 25, color: encre)), Text(mot, style: texteCarte.copyWith(fontSize: 13))]));
    Widget rang(List<Widget> c, {Color? fond}) => Container(height: h, color: fond, padding: const EdgeInsets.symmetric(horizontal: 10), child: Row(children: [Expanded(flex: 36, child: c[0]), Expanded(flex: 15, child: c[1]), Expanded(flex: 30, child: c[2]), Expanded(flex: 19, child: Align(alignment: Alignment.centerRight, child: c[3]))]));
    final tete = petit.copyWith(fontWeight: FontWeight.w800, color: Colors.white);
    return _PagePerso(
      sur: 'Pour vous, les parents',
      titre: prenom.isEmpty ? 'Les résultats de votre enfant' : 'Les résultats de $prenom',
      couleur: encre,
      numero: 2,
      child: Column(children: [
        Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: const Color(0xFFC4CBE0), width: 2)),
          child: Row(children: [chiffre('${b.lecons} sur ${b.total}', 'leçons'), chiffre('${b.etoiles} sur ${b.total * 3}', 'étoiles'), chiffre('${b.diplomes}', 'diplômes'), chiffre('${b.cartes}', 'cartes')]),
        ),
        const SizedBox(height: 10),
        ClipRRect(
          borderRadius: BorderRadius.circular(14),
          child: Column(children: [
            rang([Text('Classe de ${annee.niveau.nom}', style: tete), Text('Leçons', style: tete), Text('Étoiles gagnées', style: tete), Text('Notre avis', style: tete)], fond: encre),
            for (final (i, r) in l.indexed)
              rang([
                Text(r.matiere.titre, maxLines: 1, overflow: TextOverflow.ellipsis, style: petit),
                Text('${r.faites} / ${r.total}', style: petit),
                Row(children: [
                  Expanded(child: ClipRRect(borderRadius: BorderRadius.circular(9), child: LinearProgressIndicator(value: r.etoiles / (r.total * 3), minHeight: 8, color: const Color(0xFF23804A), backgroundColor: const Color(0xFFDDE2EC)))),
                  SizedBox(width: 52, child: Text('${r.etoiles}/${r.total * 3}', textAlign: TextAlign.right, style: petit)),
                ]),
                Text(_avis(r), style: petit.copyWith(fontWeight: FontWeight.w800, color: switch (_avis(r)) { 'Acquis' => const Color(0xFF23804A), 'En bonne voie' => const Color(0xFF9A5B00), 'À revoir' => const Color(0xFFB03318), _ => const Color(0xFF56627C) })),
              ], fond: i.isEven ? Colors.white : const Color(0xFFEEF1F7)),
          ]),
        ),
        const SizedBox(height: 8),
        Expanded(child: Align(alignment: Alignment.topLeft, child: Text('« Acquis » : toutes les leçons sont faites, avec au moins les trois quarts des étoiles. Une matière « à revoir » se reprend dans l\'application, dix minutes à la fois, pendant l\'été.', style: texteCarte.copyWith(fontSize: 13)))),
      ]),
    );
  }
}
