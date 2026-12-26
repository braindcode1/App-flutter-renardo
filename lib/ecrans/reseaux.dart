import 'dart:async';
import 'dart:math' show max, pi;

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app/theme.dart';
import '../app/version.dart';
import '../data/progres.dart';
import '../data/reseaux.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/voix.dart';
import 'histoires.dart' show EcranFilm;
import 'visite.dart';

const _gras = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1, color: Couleurs.encre);
const _nuit = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF1B2A63), Color(0xFF4B2C8A)]);
const _nom = 'L\'école de Riko';

/// Ouvre la page d'un réseau, hors de l'application : un adulte répond d'abord à la porte parentale.
Future<void> ouvrirReseau(BuildContext context, Reseau r, Uri lien) async {
  final message = ScaffoldMessenger.of(context);
  if (!await porteParentale(context, raison: '${r.nom} s\'ouvre en dehors de l\'application.')) return;
  var ouvert = false;
  try {
    ouvert = await launchUrl(lien, mode: LaunchMode.externalApplication);
  } catch (_) {
    // aucune application pour ouvrir le lien
  }
  if (!ouvert) message.showSnackBar(SnackBar(content: Text('Impossible d\'ouvrir ${r.nom} sur cet appareil.')));
}

/// La vidéo de présentation, au choix : debout pour le téléphone, ou couchée comme la brochure.
Future<void> choisirPresentation(BuildContext context) async {
  final p = (await Reseaux.charger(actualiser: false)).presentation;
  if (!context.mounted) return;
  final choix = await showModalBottomSheet<String>(
    context: context,
    backgroundColor: Couleurs.creme,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (context) => SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text('La vidéo de Riko', style: _gras.copyWith(fontSize: 26)),
          const Text('Choisis ton format :', textAlign: TextAlign.center),
          const SizedBox(height: 14),
          IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final (id, nom, detail, icone, l, h) in const [('telephone', 'Téléphone', 'Debout, comme sur TikTok', Icons.smartphone_rounded, 96.0, 170.0), ('brochure', 'Brochure', 'Couchée, en grand', Icons.menu_book_rounded, 150.0, 84.0)])
                if (p[id] case final v?)
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                      child: Material(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(24),
                        elevation: 3,
                        clipBehavior: Clip.antiAlias,
                        child: InkWell(
                          key: Key('presentation-$id'),
                          onTap: () => Navigator.of(context).pop(id),
                          child: Padding(
                            padding: const EdgeInsets.fromLTRB(8, 14, 8, 12),
                            child: Column(children: [
                              SizedBox(height: 170, child: Center(child: SizedBox(width: l, height: h, child: _Image(v.affiche, rayon: 12, jouer: true)))),
                              const SizedBox(height: 10),
                              Icon(icone, color: Couleurs.orange),
                              FittedBox(child: Text(nom, style: _gras.copyWith(fontSize: 20))),
                              Text(detail, textAlign: TextAlign.center, style: const TextStyle(fontSize: 13.5, height: 1.2, fontWeight: FontWeight.w700)),
                            ]),
                          ),
                        ),
                      ),
                    ),
                  ),
            ]),
          ),
          if (p['tutoriel'] case final v?) ...[
            const SizedBox(height: 16),
            Text('Les vidéos tutoriels', style: _gras.copyWith(fontSize: 20)),
            const SizedBox(height: 8),
            Material(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              elevation: 3,
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                key: const Key('presentation-tutoriel'),
                onTap: () => Navigator.of(context).pop('tutoriel'),
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Row(children: [
                    SizedBox(width: 62, height: 110, child: _Image(v.affiche, rayon: 12, jouer: true)),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text('Riko chaque jour', style: _gras.copyWith(fontSize: 20)),
                        const Text('Comment ouvrir le sujet du jour, en 37 secondes', style: TextStyle(fontSize: 14.5, height: 1.2, fontWeight: FontWeight.w700)),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
          ],
        ]),
      ),
    ),
  );
  if (choix != null && context.mounted) await EcranFilm.ouvrir(context, p[choix]!.video, titre: choix == 'tutoriel' ? 'Riko chaque jour' : 'La vidéo de Riko');
}

/// Le bouton de la vidéo de présentation. Absent de la version sans Internet.
class BoutonVideoPresentation extends StatelessWidget {
  const BoutonVideoPresentation({super.key});
  @override
  Widget build(BuildContext context) => Version.horsLigne
      ? const SizedBox.shrink()
      : Padding(
          padding: const EdgeInsets.only(top: 10),
          child: Material(
            color: Colors.white,
            borderRadius: BorderRadius.circular(22),
            elevation: 4,
            child: InkWell(
              key: const Key('video-presentation'),
              borderRadius: BorderRadius.circular(22),
              onTap: () => unawaited(choisirPresentation(context)),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  const Icon(Icons.play_circle_fill_rounded, color: Couleurs.rouge, size: 28),
                  const SizedBox(width: 8),
                  Flexible(child: Text('Regarde la vidéo de Riko', style: _gras.copyWith(fontSize: 18))),
                ]),
              ),
            ),
          ),
        );
}

/// Le rond d'un réseau : son logo sur sa couleur.
class LogoReseau extends StatelessWidget {
  const LogoReseau(this.reseau, {super.key, this.taille = 44});
  final Reseau reseau;
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        width: taille,
        height: taille,
        padding: EdgeInsets.all(taille * .24),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(taille * .28),
          border: Border.all(color: Colors.white, width: 2),
          gradient: LinearGradient(begin: Alignment.bottomLeft, end: Alignment.topRight, colors: reseau.couleurs.length == 1 ? [reseau.couleurs.first, reseau.couleurs.first] : reseau.couleurs),
        ),
        child: Image.asset(reseau.logo, excludeFromSemantics: true),
      );
}

/// Un écran qui suit le jour : il se relit toutes les 30 secondes, va chercher le sujet qui vient de s'ouvrir à 7 h, et regarde
/// de nouveau quand l'enfant revient dans l'application.
mixin _SuitLeJour<T extends StatefulWidget> on State<T> {
  Timer? _horloge;
  AppLifecycleListener? _retour;
  bool get suit => !Version.horsLigne;

  @override
  void initState() {
    super.initState();
    if (!suit) return;
    unawaited(Reseaux.charger());
    _horloge = Timer.periodic(const Duration(seconds: 30), (_) {
      if (Reseaux.fil.value?.aDuNouveau ?? false) unawaited(Reseaux.actualiser());
      if (mounted) setState(() {});
    });
    _retour = AppLifecycleListener(onResume: () {
      unawaited(Reseaux.actualiser());
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _horloge?.cancel();
    _retour?.dispose();
    super.dispose();
  }
}

/// La carte de l'accueil : le sujet du jour, ou le prochain rendez-vous. Absente de la version sans Internet.
class CarteReseaux extends StatefulWidget {
  const CarteReseaux({super.key, this.progres});
  final Progres? progres;
  @override
  State<CarteReseaux> createState() => _CarteReseauxState();
}

class _CarteReseauxState extends State<CarteReseaux> with _SuitLeJour {

  @override
  Widget build(BuildContext context) => Version.horsLigne
      ? const SizedBox.shrink()
      : ValueListenableBuilder(
          valueListenable: Reseaux.fil,
          builder: (context, r, _) {
            final jour = r?.duJour.firstOrNull;
            return Padding(
              padding: const EdgeInsets.only(top: 14),
              child: Material(
                borderRadius: BorderRadius.circular(26),
                elevation: 4,
                clipBehavior: Clip.antiAlias,
                child: Ink(
                  decoration: const BoxDecoration(gradient: _nuit),
                  child: InkWell(
                    key: const Key('riko-chaque-jour'),
                    onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranReseaux(progres: widget.progres))),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(children: [
                        SizedBox(width: 84, height: 112, child: jour == null ? ClipRRect(borderRadius: BorderRadius.circular(16), child: Image.asset('assets/reseaux/avatar.webp', fit: BoxFit.cover)) : _Image(jour.couverture, rayon: 16, jouer: true, carte: CarteRiko.de(jour))),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text('Riko chaque jour', style: _gras.copyWith(fontSize: 22, color: Couleurs.or)),
                            const SizedBox(height: 2),
                            Text(jour?.titre ?? 'Un sujet s\'ouvre tous les matins, à 7 h.', maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16, height: 1.2)),
                            const SizedBox(height: 8),
                            Wrap(spacing: 6, runSpacing: 6, children: [for (final x in Reseau.values) LogoReseau(x, taille: 32)]),
                          ]),
                        ),
                        const Icon(Icons.chevron_right_rounded, color: Colors.white, size: 30),
                      ]),
                    ),
                  ),
                ),
              ),
            );
          },
        );
}

/// « Riko chaque jour » : le sujet du jour, puis les quatre pages de L'école de Riko, rangées comme sur chaque réseau.
/// Ni compte, ni commentaire, ni défilement sans fin ; aucun réseau n'est contacté.
class EcranReseaux extends StatefulWidget {
  const EcranReseaux({super.key, this.reseaux, this.progres});

  /// Pour la visite guidée de la première ouverture ; sans elle, pas de visite.
  final Progres? progres;

  /// Donné dans les tests ; sinon lu dans l'application et sur le site.
  final Reseaux? reseaux;
  @override
  State<EcranReseaux> createState() => _EcranReseauxState();
}

class _EcranReseauxState extends State<EcranReseaux> with _SuitLeJour {
  static const _parPage = 24;
  Reseau _page = Reseau.tiktok;
  String? _liste;
  int _combien = _parPage;
  late bool _visite = widget.progres?.visiteReseaux ?? false;
  final _defile = ScrollController();

  @override
  bool get suit => widget.reseaux == null && super.suit;

  @override
  void dispose() {
    if (_visite) unawaited(Voix.instance.arreter());
    _defile.dispose();
    super.dispose();
  }

  Future<void> _montrerVisite() async {
    await Voix.instance.arreter();
    if (_defile.hasClients) _defile.jumpTo(0);
    if (mounted) setState(() => _visite = true);
  }

  void _finirVisite() {
    unawaited(widget.progres!.terminerVisiteReseaux());
    setState(() => _visite = false);
    if (_defile.hasClients) _defile.jumpTo(0);
  }

  void _choisir(String id) => setState(() {
        _liste = _liste == id ? null : id;
        _combien = _parPage;
      });

  void _ouvrir(Reseaux r, Publication p) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPublication(reseaux: r, publication: p)));

  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(child: ExcludeSemantics(excluding: _visite, child: Builder(builder: _ecran))),
        if (_visite)
          if (widget.reseaux ?? Reseaux.fil.value case final r?)
            Positioned.fill(child: VisiteGuidee(progres: widget.progres!, racine: context, etapes: etapesVisiteReseaux(ouvert: r.publications.isNotEmpty, fermes: r.fermes.isNotEmpty), page: true, onFini: _finirVisite)),
      ]);

  Widget _ecran(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Riko chaque jour'), actions: [
          if ((widget.reseaux ?? Reseaux.fil.value)?.presentation['tutoriel'] case final v? when !Version.horsLigne)
            IconButton(key: const Key('tutoriel-reseaux'), tooltip: 'La vidéo tutoriel', onPressed: () => unawaited(EcranFilm.ouvrir(context, v.video, titre: 'Riko chaque jour')), icon: const Icon(Icons.play_circle_fill_rounded, size: 30, color: Couleurs.rouge)),
          if (widget.progres != null) IconButton(key: const Key('aide-reseaux'), tooltip: 'Comment ça marche ?', onPressed: _montrerVisite, icon: const Icon(Icons.help_rounded, size: 30)),
          const SizedBox(width: 6),
        ]),
        body: ValueListenableBuilder(
          valueListenable: Reseaux.fil,
          builder: (context, fil, _) {
            final r = widget.reseaux ?? fil;
            if (r == null) return const Center(child: CircularProgressIndicator());
            final liste = r.de(_liste), visibles = liste.take(_combien).toList();
            // sur une tablette, la page reste au centre : large comme un site, ou comme un fil pour Facebook
            final large = MediaQuery.sizeOf(context).width, bord = max(0.0, (large - 960) / 2), marge = max(0.0, (large - (_page == Reseau.facebook ? 640 : 960)) / 2);
            return CustomScrollView(controller: _defile, slivers: [
              SliverPadding(padding: EdgeInsets.symmetric(horizontal: bord), sliver: SliverToBoxAdapter(child: _SujetDuJour(reseaux: r, ouvrir: (p) => _ouvrir(r, p)))),
              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(12 + bord, 18, 12 + bord, 10),
                  child: Row(key: const Key('pages-reseaux'), children: [
                    for (final x in Reseau.values)
                      Expanded(
                        child: Semantics(
                          button: true,
                          selected: x == _page,
                          child: InkWell(
                            key: Key('page-${x.name}'),
                            borderRadius: BorderRadius.circular(18),
                            onTap: () => setState(() => _page = x),
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 200),
                              margin: const EdgeInsets.symmetric(horizontal: 3),
                              padding: const EdgeInsets.symmetric(vertical: 8),
                              decoration: BoxDecoration(color: x == _page ? Colors.white : null, borderRadius: BorderRadius.circular(18), border: Border.all(color: x == _page ? Couleurs.encre : Colors.transparent, width: 2)),
                              child: Column(children: [LogoReseau(x), const SizedBox(height: 4), FittedBox(child: Text(x.nom, style: _gras.copyWith(fontSize: 15)))]),
                            ),
                          ),
                        ),
                      ),
                  ]),
                ),
              ),
              DecoratedSliver(
                decoration: const BoxDecoration(color: Colors.white),
                sliver: SliverPadding(
                  padding: EdgeInsets.symmetric(horizontal: marge),
                  sliver: SliverMainAxisGroup(slivers: [
                  SliverToBoxAdapter(child: _entete(r)),
                  if (_fermees(r) case final f when f.isNotEmpty) _cartesFermees(r, f),
                  if (visibles.isEmpty) SliverToBoxAdapter(child: _Bientot(reseaux: r)) else _contenu(r, visibles),
                  if (liste.length > _combien)
                    SliverToBoxAdapter(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Center(child: FilledButton(key: const Key('voir-plus'), onPressed: () => setState(() => _combien += _parPage), child: const Text('Voir plus'))),
                      ),
                    ),
                  const SliverToBoxAdapter(child: SizedBox(height: 32)),
                ]),
                ),
              ),
            ]);
          },
        ),
      );

  /// Les prochains rendez-vous de la série choisie.
  List<({DateTime date, String liste})> _fermees(Reseaux r) => r.fermes.where((f) => _liste == null || f.liste == _liste).toList();

  /// Ce qui va s'ouvrir : des cartes fermées, avec leur jour. Une par matin s'ouvre à 7 h.
  Widget _cartesFermees(Reseaux r, List<({DateTime date, String liste})> f) => SliverToBoxAdapter(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(0, 10, 0, 10),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(padding: const EdgeInsets.fromLTRB(14, 0, 14, 6), child: Text(f.length > 1 ? 'Bientôt : un cadenas s\'ouvre chaque matin' : _quand(f.first.date), style: _gras.copyWith(fontSize: 18))),
            SizedBox(
              height: 176,
              child: ListView.separated(
                key: const Key('cartes-fermees'),
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 12),
                itemCount: f.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (_, i) => ClipRRect(
                  borderRadius: BorderRadius.circular(16),
                  child: SizedBox(width: 132, child: CarteRiko(liste: f[i].liste, titre: _jour(f[i].date), numero: 0, ferme: 'à 7 h')),
                ),
              ),
            ),
          ]),
        ),
      );
  /// « Demain matin », « Ce matin » avant 7 h, ou le jour en toutes lettres.
  static String _quand(DateTime d) {
    final m = Progres.maintenant().toLocal();
    return switch (DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(m.year, m.month, m.day)).inDays) { 0 => 'Ce matin', 1 => 'Demain matin', _ => 'Le prochain sujet' };
  }

  static String _jour(DateTime d) {
    final t = Publication.enToutesLettres(d).split(' ');
    return '${t[0][0].toUpperCase()}${t[0].substring(1)}\n${t[1]} ${t[2]}';
  }

  /// Le haut de la page, à la façon de chaque réseau : même ordre, mêmes places, avec les images et les mots de Riko.
  Widget _entete(Reseaux r) {
    const gris = TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF5B6478));
    final page = r.liens[_page], n = r.publications.length, couleur = _page.couleurs[_page.couleurs.length ~/ 2];
    // l'adresse courte du compte, quand elle porte son nom
    final compte = page?.lien.pathSegments.lastOrNull ?? '', adresse = compte.contains('riko') ? '@${compte.replaceFirst('@', '')}' : _nom;
    final nom = Text(_nom, style: _gras.copyWith(fontSize: 24)), combien = Text(n == 0 ? 'Ouverture très bientôt' : '$n publications', style: gris);
    final bio = Text(page?.bio ?? '', textAlign: _page == Reseau.tiktok ? TextAlign.center : TextAlign.start);
    final voir = page == null
        ? const SizedBox.shrink()
        : FilledButton.icon(
            key: const Key('voir-sur'),
            style: FilledButton.styleFrom(
              backgroundColor: couleur,
              foregroundColor: Colors.white,
              minimumSize: const Size.fromHeight(48),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(_page == Reseau.youtube ? 24 : 10)),
            ),
            onPressed: () => unawaited(ouvrirReseau(context, _page, page.lien)),
            icon: Image.asset(_page.logo, width: 22, height: 22),
            label: Text('Voir sur ${_page.nom}'),
          );
    Widget avatar(double t, {bool anneau = false}) => Container(
          width: t,
          height: t,
          padding: EdgeInsets.all(anneau ? 4 : 0),
          decoration: BoxDecoration(shape: BoxShape.circle, gradient: anneau ? LinearGradient(begin: Alignment.bottomLeft, end: Alignment.topRight, colors: _page.couleurs) : null),
          child: Container(decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 4), image: const DecorationImage(image: AssetImage('assets/reseaux/avatar.webp'), fit: BoxFit.cover))),
        );
    // la barre du haut du réseau
    final barre = Padding(
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 8),
      child: Row(mainAxisAlignment: _page == Reseau.tiktok ? MainAxisAlignment.center : MainAxisAlignment.start, children: [
        if (_page == Reseau.youtube) ...[LogoReseau(_page, taille: 32), const SizedBox(width: 6)],
        Flexible(child: Text(switch (_page) { Reseau.youtube => 'YouTube', Reseau.facebook => 'facebook', _ => adresse }, maxLines: 1, overflow: TextOverflow.ellipsis, style: _gras.copyWith(fontSize: _page == Reseau.facebook ? 28 : 21, color: _page == Reseau.facebook ? couleur : Couleurs.encre))),
      ]),
    );
    final banniere = AspectRatio(aspectRatio: 1200 / 446, child: Image.asset('assets/reseaux/banniere.webp', fit: BoxFit.cover));
    // l'onglet ouvert : une icône soulignée sur TikTok et Instagram, un mot sur YouTube et Facebook
    final onglet = Center(
      child: Container(
        padding: const EdgeInsets.fromLTRB(22, 8, 22, 6),
        decoration: BoxDecoration(border: Border(bottom: BorderSide(width: 3, color: _page == Reseau.facebook ? couleur : Couleurs.encre))),
        child: switch (_page) {
          Reseau.tiktok => const Icon(Icons.view_column_rounded, semanticLabel: 'Vidéos'),
          Reseau.instagram => const Icon(Icons.grid_on_rounded, semanticLabel: 'Publications'),
          Reseau.youtube => Text('Vidéos', style: _gras.copyWith(fontSize: 17)),
          Reseau.facebook => Text('Publications', style: _gras.copyWith(fontSize: 17, color: couleur)),
        },
      ),
    );
    final texte = Padding(padding: const EdgeInsets.fromLTRB(16, 10, 16, 12), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: _page == Reseau.tiktok ? [voir, const SizedBox(height: 12), bio] : [bio, const SizedBox(height: 12), voir]));
    return Column(children: [
      barre,
      ...switch (_page) {
        Reseau.tiktok => [avatar(104), const SizedBox(height: 6), combien, texte, _series(r), onglet],
        Reseau.youtube => [
            Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: ClipRRect(borderRadius: BorderRadius.circular(14), child: banniere)),
            Padding(padding: const EdgeInsets.fromLTRB(16, 12, 16, 0), child: Row(children: [avatar(80), const SizedBox(width: 12), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [nom, Text(adresse, style: gris.copyWith(color: Couleurs.encre)), combien]))])),
            texte,
            onglet,
            const SizedBox(height: 10),
            _series(r),
          ],
        Reseau.instagram => [
            Padding(padding: const EdgeInsets.fromLTRB(16, 0, 16, 0), child: Row(children: [avatar(96, anneau: true), const SizedBox(width: 16), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [nom, combien]))])),
            texte,
            _bulles(r),
            onglet,
          ],
        Reseau.facebook => [
            Stack(clipBehavior: Clip.none, children: [Padding(padding: const EdgeInsets.only(bottom: 48), child: banniere), Positioned(left: 12, bottom: 0, child: avatar(112))]),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Align(alignment: Alignment.centerLeft, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [nom, combien]))),
            texte,
            onglet,
          ],
      },
      const Divider(height: 1),
    ]);
  }

  /// Les bulles à la une d'Instagram.
  Widget _bulles(Reseaux r) => SizedBox(
        height: 116,
        child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 10), children: [
          for (final l in r.listes)
            InkWell(
              key: Key('liste-${l.id}'),
              borderRadius: BorderRadius.circular(16),
              onTap: () => _choisir(l.id),
              child: SizedBox(
                width: 84,
                child: Column(children: [
                  Container(
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(shape: BoxShape.circle, gradient: LinearGradient(colors: _liste == l.id ? [Couleurs.encre, Couleurs.encre] : Reseau.instagram.couleurs)),
                    child: Container(
                      width: 66,
                      height: 66,
                      decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 3)),
                      clipBehavior: Clip.antiAlias,
                      child: Image.asset('assets/reseaux/rond-${l.id}.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.or)),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(l.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13.5, fontWeight: _liste == l.id ? FontWeight.w900 : FontWeight.w700)),
                ]),
              ),
            ),
        ]),
      );

  /// Les séries de TikTok et de YouTube.
  Widget _series(Reseaux r) => SizedBox(
        height: 60,
        child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.fromLTRB(12, 0, 12, 10), children: [
          for (final l in r.listes)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                key: Key('liste-${l.id}'),
                selected: _liste == l.id,
                showCheckmark: false,
                selectedColor: Couleurs.encre,
                backgroundColor: const Color(0xFFEFEFF3),
                side: BorderSide.none,
                label: Text(l.serie, style: TextStyle(fontWeight: FontWeight.w800, color: _liste == l.id ? Colors.white : Couleurs.encre)),
                onSelected: (_) => _choisir(l.id),
              ),
            ),
        ]),
      );

  Widget _contenu(Reseaux r, List<Publication> l) {
    Widget tuile(Publication p) => Semantics(
          button: true,
          label: p.titre,
          child: GestureDetector(key: Key('publication-${p.id}'), onTap: () => _ouvrir(r, p), child: _Image(p.couverture, jouer: true, carte: CarteRiko.de(p))),
        );
    Widget film(Publication p) => InkWell(
          key: Key('publication-${p.id}'),
          onTap: () => _ouvrir(r, p),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 12, 4),
            child: Column(children: [
              AspectRatio(aspectRatio: 16 / 9, child: _Image(p.large, rayon: 16, jouer: true, carte: CarteRiko.de(p))),
              const SizedBox(height: 8),
              Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const CircleAvatar(radius: 20, backgroundImage: AssetImage('assets/reseaux/avatar.webp')),
                const SizedBox(width: 10),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(p.titre, style: _gras.copyWith(fontSize: 18)), _Date(r, p)])),
              ]),
            ]),
          ),
        );
    final colonnes = MediaQuery.sizeOf(context).width >= 600 ? 2 : 1;
    return switch (_page) {
      Reseau.tiktok || Reseau.instagram => SliverPadding(
          padding: const EdgeInsets.only(top: 2),
          sliver: SliverGrid.builder(
            gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 190, mainAxisSpacing: 2, crossAxisSpacing: 2, childAspectRatio: _page == Reseau.tiktok ? 3 / 4 : 4 / 5),
            itemCount: l.length,
            itemBuilder: (_, i) => tuile(l[i]),
          ),
        ),
      Reseau.youtube => SliverList.builder(
          itemCount: (l.length / colonnes).ceil(),
          itemBuilder: (_, i) => Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            for (var k = i * colonnes; k < (i + 1) * colonnes; k++) Expanded(child: k < l.length ? film(l[k]) : const SizedBox()),
          ]),
        ),
      Reseau.facebook => SliverList.separated(
          itemCount: l.length,
          separatorBuilder: (_, _) => const ColoredBox(color: Color(0xFFE7E9EF), child: SizedBox(height: 10)),
          itemBuilder: (_, i) => InkWell(
            key: Key('publication-${l[i].id}'),
            onTap: () => _ouvrir(r, l[i]),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 14, 14, 8),
                child: Row(children: [
                  const CircleAvatar(radius: 22, backgroundImage: AssetImage('assets/reseaux/avatar.webp')),
                  const SizedBox(width: 10),
                  Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(_nom, style: _gras.copyWith(fontSize: 17)), _Date(r, l[i])])),
                ]),
              ),
              Padding(padding: const EdgeInsets.fromLTRB(14, 0, 14, 10), child: Text('${l[i].titre}\n${l[i].texte.replaceAll('\n\n', '\n')}', maxLines: 4, overflow: TextOverflow.ellipsis)),
              AspectRatio(aspectRatio: 4 / 5, child: _Image(l[i].post, grande: true, carte: CarteRiko.de(l[i]))),
              Padding(
                padding: const EdgeInsets.all(14),
                child: Row(children: [
                  const Icon(Icons.play_circle_fill_rounded, color: Color(0xFF1469DB)),
                  const SizedBox(width: 6),
                  Expanded(child: Text('Lire et regarder la vidéo', style: _gras.copyWith(fontSize: 16, color: const Color(0xFF1469DB)))),
                ]),
              ),
            ]),
          ),
        ),
    };
  }
}

class _Date extends StatelessWidget {
  const _Date(this.reseaux, this.publication);
  final Reseaux reseaux;
  final Publication publication;
  @override
  Widget build(BuildContext context) => Text('${reseaux.nomDe(publication.liste)} · ${Publication.enToutesLettres(publication.date)}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: Color(0xFF5B6478)));
}

/// Avant le premier jour, ou dans une série encore vide.
class _Bientot extends StatelessWidget {
  const _Bientot({required this.reseaux});
  final Reseaux reseaux;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 28, 20, 12),
        child: Column(children: [
          Image.asset('assets/renardeau/renardeau-eleve-marche.webp', height: 150),
          const SizedBox(height: 10),
          Text(reseaux.publications.isEmpty ? 'Tout s\'ouvre ${reseaux.prochain == null ? 'bientôt' : Publication.enToutesLettres(reseaux.prochain!.date)}, à 7 h !' : 'Pas encore de vidéo ici. Reviens bientôt !', textAlign: TextAlign.center, style: _gras.copyWith(fontSize: 21)),
          if (reseaux.publications.isEmpty) const BoutonVideoPresentation(),
        ]),
      );
}

/// Le haut de l'écran : ce qui s'est ouvert ce matin à 7 h, et le temps avant le prochain.
class _SujetDuJour extends StatelessWidget {
  const _SujetDuJour({required this.reseaux, required this.ouvrir});
  final Reseaux reseaux;
  final void Function(Publication) ouvrir;

  static String attente(Duration d) => d.inHours >= 48
      ? 'dans ${(d.inHours / 24).round()} jours'
      : d.inMinutes < 1
          ? 'tout de suite'
          : 'dans ${d.inHours > 0 ? '${d.inHours}\u00a0h ' : ''}${d.inMinutes % 60 > 0 || d.inHours == 0 ? '${d.inMinutes % 60}\u00a0min' : ''}'.trim();

  @override
  Widget build(BuildContext context) {
    final jour = reseaux.duJour, p = reseaux.prochain;
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 4, 12, 0),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(gradient: _nuit, borderRadius: BorderRadius.circular(28)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(jour.isEmpty ? 'Un sujet tous les matins' : reseaux.aJour ? 'Le sujet du jour' : 'Le dernier sujet reçu', style: _gras.copyWith(fontSize: 26, color: Couleurs.or)),
        if (jour.isNotEmpty) Text(Publication.enToutesLettres(jour.first.date), key: const Key('date-du-jour'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16)),
        if (jour.isEmpty)
          const Text('Des jeux, des quiz, des astuces : reviens chaque jour !', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700))
        else ...[
          const SizedBox(height: 8),
          InkWell(
            key: const Key('sujet-du-jour'),
            borderRadius: BorderRadius.circular(18),
            onTap: () => ouvrir(jour.first),
            child: Row(children: [
              SizedBox(width: 120, height: 160, child: _Image(jour.first.couverture, rayon: 18, jouer: true, carte: CarteRiko.de(jour.first))),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(reseaux.nomDe(jour.first.liste), style: const TextStyle(color: Couleurs.or, fontWeight: FontWeight.w800)),
                  Text(jour.first.titre, maxLines: 4, overflow: TextOverflow.ellipsis, style: _gras.copyWith(fontSize: 21, color: Colors.white)),
                  const SizedBox(height: 6),
                  Text(jour.first.accroche, maxLines: 3, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Colors.white, height: 1.25, fontWeight: FontWeight.w600)),
                ]),
              ),
            ]),
          ),
          for (final x in jour.skip(1))
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Material(
                color: Colors.white24,
                borderRadius: BorderRadius.circular(16),
                child: InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () => ouvrir(x),
                  child: Padding(
                    padding: const EdgeInsets.all(8),
                    child: Row(children: [
                      ClipOval(child: Image.asset('assets/reseaux/rond-${x.liste}.webp', width: 42, height: 42, errorBuilder: (_, _, _) => const SizedBox(width: 42))),
                      const SizedBox(width: 10),
                      Expanded(child: Text('${reseaux.nomDe(x.liste)} : ${x.titre}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, height: 1.2))),
                      const Icon(Icons.play_arrow_rounded, color: Colors.white),
                    ]),
                  ),
                ),
              ),
            ),
        ],
        if (p != null) ...[
          const SizedBox(height: 12),
          Container(
            key: const Key('prochain-sujet'),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
            decoration: BoxDecoration(border: Border.all(color: Colors.white54, width: 2), borderRadius: BorderRadius.circular(18)),
            child: Row(children: [
              const Icon(Icons.alarm_rounded, color: Couleurs.or),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  reseaux.aDuNouveau ? 'Le nouveau sujet arrive ! Il faut Internet pour le recevoir.' : '${Publication.enToutesLettres(p.date)} à 7 h, ${attente(p.ouvre.difference(Progres.maintenant()))}'.replaceFirstMapped(RegExp('^.'), (m) => m[0]!.toUpperCase()),
                  style: const TextStyle(fontWeight: FontWeight.w800, height: 1.2, color: Colors.white),
                ),
              ),
            ]),
          ),
        ],
      ]),
    );
  }
}

/// Une publication ouverte : son image, son texte, sa vidéo, et les quatre pages.
class EcranPublication extends StatelessWidget {
  const EcranPublication({super.key, required this.reseaux, required this.publication});
  final Reseaux reseaux;
  final Publication publication;
  @override
  Widget build(BuildContext context) {
    final p = publication;
    return Scaffold(
      appBar: AppBar(title: Text(reseaux.nomDe(p.liste))),
      body: LayoutBuilder(builder: (context, c) {
        final couchee = c.maxWidth >= 840 && c.maxWidth > c.maxHeight;
        final image = Center(child: ConstrainedBox(constraints: BoxConstraints(maxHeight: couchee ? c.maxHeight - 40 : 460), child: AspectRatio(aspectRatio: 4 / 5, child: _Image(p.post, grande: true, rayon: 22, carte: CarteRiko.de(p)))));
        final mots = [
        Text(p.titre, style: _gras.copyWith(fontSize: 26)),
        Text(Publication.enToutesLettres(p.date), style: const TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF5B6478))),
        if (p.video case final v?) ...[
          const SizedBox(height: 12),
          FilledButton.icon(key: const Key('regarder'), style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(56)), onPressed: () => unawaited(EcranFilm.ouvrir(context, v, titre: p.titre)), icon: const Icon(Icons.play_arrow_rounded, size: 30), label: const Text('Regarder la vidéo')),
        ],
        const SizedBox(height: 14),
        Text(p.texte),
        const SizedBox(height: 20),
        Text('Retrouve Riko ici, avec un adulte :', style: _gras.copyWith(fontSize: 18)),
        const SizedBox(height: 8),
        Wrap(spacing: 14, runSpacing: 10, children: [
          for (final MapEntry(key: r, :value) in reseaux.liens.entries)
            Semantics(
              button: true,
              label: r.nom,
              child: InkWell(key: Key('lien-${r.name}'), borderRadius: BorderRadius.circular(18), onTap: () => unawaited(ouvrirReseau(context, r, p.liens[r] ?? value.lien)), child: LogoReseau(r, taille: 60)),
            ),
        ]),
        ];
        // une tablette couchée : l'image à gauche, l'histoire à droite
        if (couchee) {
          return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Expanded(flex: 5, child: Padding(padding: const EdgeInsets.fromLTRB(20, 8, 12, 24), child: image)),
            Expanded(flex: 6, child: ListView(padding: const EdgeInsets.fromLTRB(12, 8, 28, 28), children: mots)),
          ]);
        }
        final bord = max(16.0, (c.maxWidth - 680) / 2);
        return ListView(padding: EdgeInsets.fromLTRB(bord, 4, bord, 28), children: [image, const SizedBox(height: 14), ...mots]);
      }),
    );
  }
}

/// Une image du site ; en attendant, ou sans connexion, la carte que l'application construit elle-même.
class _Image extends StatelessWidget {
  const _Image(this.adresse, {this.rayon = 0, this.jouer = false, this.grande = false, this.carte});
  final Uri? adresse;
  final double rayon;
  final bool jouer;

  /// Un post entier : il est réduit pour ménager la mémoire du téléphone.
  final bool grande;
  final CarteRiko? carte;
  @override
  Widget build(BuildContext context) {
    final secours = carte ?? const DecoratedBox(decoration: BoxDecoration(gradient: _nuit));
    return ClipRRect(
      borderRadius: BorderRadius.circular(rayon),
      child: Stack(fit: StackFit.expand, children: [
        if (adresse == null || Version.horsLigne) secours else Image.network('$adresse', fit: BoxFit.cover, cacheWidth: grande ? 900 : null, excludeFromSemantics: true, errorBuilder: (_, _, _) => secours, frameBuilder: (_, w, image, deja) => deja || image != null ? w : secours),
        if (jouer) const Positioned(left: 6, bottom: 6, child: DecoratedBox(decoration: BoxDecoration(color: Color(0x99000000), shape: BoxShape.circle), child: Padding(padding: EdgeInsets.all(3), child: Icon(Icons.play_arrow_rounded, color: Colors.white, size: 22)))),
      ]),
    );
  }
}

/// La carte d'un sujet, construite dans l'application : la couleur du jour, son titre et un ami de Riko, comme les couvertures
/// des réseaux. Fermée, elle porte un cadenas et l'heure d'ouverture.
class CarteRiko extends StatelessWidget {
  const CarteRiko({super.key, required this.liste, required this.titre, required this.numero, this.ferme});
  CarteRiko.de(Publication p, {super.key})
      : liste = p.liste,
        titre = p.titre,
        numero = p.date.difference(DateTime(2027)).inDays,
        ferme = null;
  final String liste, titre;

  /// Change le personnage d'un jour à l'autre.
  final int numero;

  /// « demain à 7 h » ; null : la carte est ouverte.
  final String? ferme;

  /// Les couleurs de la communication : une par jour, les livres dorés, les devoirs roses.
  static const _styles = {
    'astuce': ('Astuce', Color(0xFFF36B21), Color(0xFFB83A05)),
    'cours': ('Cours', Color(0xFF6B45D6), Color(0xFF3B1E96)),
    'fait-main': ('Fait main', Color(0xFFE0454D), Color(0xFFA31622)),
    'conseil': ('Conseil', Color(0xFF2F6FE4), Color(0xFF12409C)),
    'quiz': ('Vrai ou faux ?', Color(0xFFF7B21B), Color(0xFFB06C00)),
    'jeu': ('Jeu', Color(0xFF27A35A), Color(0xFF0B6233)),
    'parents': ('Parents', Color(0xFF1A9DAA), Color(0xFF07606C)),
    'livres': ('Livre', Color(0xFFE0A526), Color(0xFF94610A)),
    'devoir': ('Le devoir du jour', Color(0xFFE0489B), Color(0xFF9A1560)),
    'plus': ('Bonus', Color(0xFF7BB929), Color(0xFF3F7A0B)),
  };
  static const _amis = ['citron', 'blaireau', 'fraise', 'mouton', 'champignon', 'raton', 'marmotte', 'pomme', 'castor', 'carotte', 'herisson', 'myrtille', 'faon', 'souris'];

  @override
  Widget build(BuildContext context) {
    final (etiquette, clair, fonce) = _styles[liste] ?? _styles['jeu']!;
    final ami = ferme != null ? 'assets/renardeau/renardeau-eleve-marche.webp' : 'assets/profs/${_amis[numero.abs() % _amis.length]}.webp';
    final perso = Image.asset(ami, fit: BoxFit.contain, alignment: Alignment.bottomCenter, excludeFromSemantics: true);
    return CustomPaint(
      painter: _Rayons(clair, fonce),
      child: LayoutBuilder(builder: (context, c) {
        final couchee = c.maxWidth > c.maxHeight * 1.2, l = c.maxWidth, h = c.maxHeight, u = couchee ? h / 1.15 : l;
        final texte = Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: couchee ? CrossAxisAlignment.start : CrossAxisAlignment.center, children: [
          Container(
            padding: EdgeInsets.symmetric(horizontal: u * .05, vertical: u * .012),
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(u)),
            child: Text(etiquette, textScaler: TextScaler.noScaling, maxLines: 1, style: _gras.copyWith(fontSize: u * .065, color: fonce)),
          ),
          SizedBox(height: u * .03),
          _Contour(titre, taille: u * (titre.length > 28 ? .1 : .125), aligne: couchee ? TextAlign.left : TextAlign.center),
        ]);
        return Stack(fit: StackFit.expand, children: [
          if (couchee) ...[
            Positioned(right: l * .04, bottom: h * .03, top: h * .08, width: l * .36, child: perso),
            Positioned(left: l * .05, top: 0, bottom: 0, width: l * .54, child: Align(alignment: Alignment.centerLeft, child: texte)),
          ] else ...[
            Positioned(left: 0, right: 0, bottom: h * .03, height: h * .5, child: perso),
            Positioned(left: l * .05, right: l * .05, top: h * .045, child: texte),
          ],
          if (ferme != null)
            Positioned(
              left: l * .05,
              right: l * .05,
              bottom: h * .04,
              child: Container(
                padding: EdgeInsets.symmetric(horizontal: u * .03, vertical: u * .025),
                decoration: BoxDecoration(color: const Color(0xE61B2A63), borderRadius: BorderRadius.circular(u * .08)),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Icon(Icons.lock_rounded, color: Couleurs.or, size: u * .11),
                  SizedBox(width: u * .02),
                  Flexible(child: FittedBox(child: Text(ferme!, textScaler: TextScaler.noScaling, style: _gras.copyWith(fontSize: u * .09, color: Colors.white)))),
                ]),
              ),
            ),
        ]);
      }),
    );
  }
}

/// Un titre blanc au contour bleu nuit, comme sur les couvertures.
class _Contour extends StatelessWidget {
  const _Contour(this.texte, {required this.taille, required this.aligne});
  final String texte;
  final double taille;
  final TextAlign aligne;
  @override
  Widget build(BuildContext context) {
    Text t(TextStyle s) => Text(texte, textAlign: aligne, maxLines: 4, overflow: TextOverflow.ellipsis, textScaler: TextScaler.noScaling, style: s);
    final s = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille, height: 1.08);
    return Stack(children: [
      ExcludeSemantics(child: t(s.copyWith(foreground: Paint()..style = PaintingStyle.stroke..strokeWidth = taille * .24..strokeJoin = StrokeJoin.round..color = const Color(0xFF131C48)))),
      t(s.copyWith(color: Colors.white)),
    ]);
  }
}

/// Le fond en rayons de soleil, avec la colline sous les pieds du personnage.
class _Rayons extends CustomPainter {
  const _Rayons(this.clair, this.fonce);
  final Color clair, fonce;
  @override
  void paint(Canvas canvas, Size t) {
    final centre = Offset(t.width / 2, t.height * .62), r = t.longestSide;
    canvas
      ..clipRect(Offset.zero & t)
      ..drawRect(Offset.zero & t, Paint()..shader = RadialGradient(colors: [Color.lerp(clair, Colors.white, .55)!, clair, Color.lerp(clair, fonce, .6)!], stops: const [0, .45, 1]).createShader(Rect.fromCircle(center: centre, radius: r * .8)));
    for (var i = 0; i < 16; i++) {
      canvas.drawArc(Rect.fromCircle(center: centre, radius: r * 1.3), i * pi / 8, pi / 16, true, Paint()..color = Colors.white.withValues(alpha: .13));
    }
    canvas.drawOval(Rect.fromCenter(center: Offset(t.width / 2, t.height * 1.02), width: t.width * 1.5, height: t.height * .2), Paint()..color = fonce);
  }

  @override
  bool shouldRepaint(_Rayons old) => old.clair != clair || old.fonce != fonce;
}
