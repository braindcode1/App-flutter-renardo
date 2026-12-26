import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/bibliotheque.dart';
import '../data/cartes_lecteur.dart';
import '../data/contenu.dart';
import '../data/lecture.dart';
import '../data/progres.dart';
import '../data/profils.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/livre_riko.dart';
import 'atelier_mots.dart';
import 'codes_secrets.dart';
import 'fiche_livre.dart';
import 'poeme_coeur.dart';
import 'pouvoirs_lecteur.dart';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);
const boisClair = Color(0xFFA5521B);

/// L'entrée de la bibliothèque, sur l'accueil.
class BoutonBibliotheque extends StatelessWidget {
  const BoutonBibliotheque({super.key, required this.progres, required this.onTap});
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'La bibliothèque de Riko',
        excludeSemantics: true,
        child: GestureDetector(
          key: const Key('bibliotheque'),
          onTap: onTap,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(30),
            child: SizedBox(
              height: 250 + MediaQuery.textScalerOf(context).scale(40),
              child: Stack(children: [
                Positioned.fill(child: Image.asset('assets/images/histoires/decor-bibliotheque.webp', fit: BoxFit.cover)),
                const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: [0, .55, 1], colors: [Color(0xE6431D0A), Color(0x55431D0A), Color(0x99431D0A)])))),
                FutureBuilder(
                  future: Bibliotheque.charger(),
                  builder: (context, s) => Stack(children: [
                    Positioned(
                      left: 18,
                      right: 18,
                      top: 16,
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text('La bibliothèque de Riko', style: _titre.copyWith(fontSize: 27)),
                        const SizedBox(height: 4),
                        if (s.data case final b?)
                          Text(progres.livresLus.isEmpty ? '${b.livres.length} livres à découvrir' : '${progres.livresLus.length} livre${progres.livresLus.length > 1 ? 's' : ''} lu${progres.livresLus.length > 1 ? 's' : ''} sur ${b.livres.length}', style: _titre.copyWith(fontSize: 16.5, color: const Color(0xFFFFD98A))),
                      ]),
                    ),
                    if (s.data case final b?)
                      for (final (i, l) in _devant(b).indexed) Positioned(left: 14 + i * 76, bottom: 18 + (i == 1 ? 8 : 0), child: Transform.rotate(angle: const [-.09, 0.0, .08][i], child: CouvertureLivre(l, largeur: 92))),
                    const Positioned(right: 4, bottom: -6, child: Renardeau('eleve-livre', hauteur: 176, perso: 'riko')),
                  ]),
                ),
              ]),
            ),
          ),
        ),
      );

  List<LivreRiko> _devant(Bibliotheque b) => [for (final id in const ['super-heros-10', 'fables-01', 'manga-10']) ?b.parId(id)];
}

/// La tranche d'âge des livres pour la classe de l'enfant.
String? ageDeLecture(Progres p) => switch (p.niveauScolaire?.age) { null => null, final a when a >= 11 => '11+', final a => '$a' };

void _pousser(BuildContext context, Widget ecran) => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ecran)));

/// La bibliothèque : ses étagères, sa recherche, ses âges, et les ateliers de lecture.
class EcranBibliotheque extends StatefulWidget {
  const EcranBibliotheque({super.key, required this.contenu, required this.progres, this.famille});
  final Contenu contenu;
  final Progres progres;

  /// L'univers ouvert au départ (un pupitre du Grand Monde). « mes-livres » : ses livres à lui.
  final String? famille;

  static Future<void> ouvrir(BuildContext context, Contenu contenu, Progres progres, {String? famille}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => famille == 'mes-livres' ? EcranMesLivres(contenu: contenu, progres: progres) : EcranBibliotheque(contenu: contenu, progres: progres, famille: famille)));

  @override
  State<EcranBibliotheque> createState() => _EcranBibliothequeState();
}

class _EcranBibliothequeState extends State<EcranBibliotheque> {
  late String? famille = widget.famille;
  late String? age = widget.famille == null ? ageDeLecture(widget.progres) : null;
  final champ = TextEditingController();
  Bibliotheque? b;
  bool rate = false;
  Progres get p => widget.progres;

  @override
  void initState() {
    super.initState();
    unawaited(_charger());
  }

  Future<void> _charger() async {
    try {
      final x = await Bibliotheque.charger();
      if (mounted) setState(() => b = x);
      unawaited(x.regarderLeTelephone());
    } catch (_) {
      if (mounted) setState(() => rate = true);
    }
  }

  @override
  void dispose() {
    champ.dispose();
    super.dispose();
  }

  void _livre(LivreRiko l) => _pousser(context, EcranFicheLivre(livre: l, biblio: b!, contenu: widget.contenu, progres: p));

  void _tout(String titre, List<LivreRiko> l) => _pousser(context, EcranRayon(titre: titre, livres: l, biblio: b!, contenu: widget.contenu, progres: p, age: age));

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        body: ListenableBuilder(
          listenable: p,
          builder: (context, _) {
            final biblio = b, q = champ.text.trim();
            return CustomScrollView(
              key: const Key('etageres'),
              slivers: [
                SliverToBoxAdapter(child: _Entete(champ: champ, change: () => setState(() {}))),
                if (biblio == null)
                  SliverFillRemaining(hasScrollBody: false, child: Center(child: rate ? const Text('La bibliothèque n\'a pas pu ouvrir.') : const CircularProgressIndicator()))
                else if (q.isNotEmpty)
                  ..._resultats(biblio, q)
                else ...[
                  SliverToBoxAdapter(child: _puces([(null, 'Pour moi'), for (final f in biblio.familles.entries) (f.key, f.value)], famille, 'famille', (v) => setState(() => famille = v))),
                  SliverToBoxAdapter(child: _puces([(null, 'Tous les âges'), for (final a in agesLivres) (a, '${a.replaceAll('-', ' à ').replaceAll('+', '')} ans${a.endsWith('+') ? ' et plus' : ''}')], age, 'age', (v) => setState(() => age = v))),
                  if (famille == null) SliverToBoxAdapter(child: _Ateliers(progres: p, contenu: widget.contenu, biblio: biblio)),
                  _etageres(biblio),
                ],
                SliverToBoxAdapter(child: SizedBox(height: 28 + MediaQuery.paddingOf(context).bottom)),
              ],
            );
          },
        ),
      );

  Widget _etageres(Bibliotheque biblio) {
    List<LivreRiko> de(Iterable<String> ids) => [for (final i in ids) ?biblio.parId(i)];
    final jour = biblio.duJour(Progres.maintenant(), age: age);
    final lignes = <(String, List<LivreRiko>)>[
      if (famille == null) ...[
        if (de(p.livresEnCours.keys.toList().reversed) case final l when l.isNotEmpty) ('Continue ta lecture', l),
        if (de(p.livresPlusTard.reversed) case final l when l.isNotEmpty) ('À lire plus tard', l),
        if (jour.isNotEmpty) ('Le livre du jour', jour),
      ],
      for (final r in biblio.deLaFamille(famille))
        if (biblio.duRayon(r.id, age: age) case final l when l.isNotEmpty) (r.nom, l),
    ];
    return SliverList.builder(
      itemCount: lignes.length,
      itemBuilder: (_, i) => Etagere(key: Key('etagere-${lignes[i].$1}'), titre: lignes[i].$1, livres: lignes[i].$2, progres: p, ouvrir: _livre, tout: () => _tout(lignes[i].$1, lignes[i].$2)),
    );
  }

  List<Widget> _resultats(Bibliotheque biblio, String q) {
    final l = biblio.chercher(q);
    return [
      SliverToBoxAdapter(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
          child: Text(l.isEmpty ? 'Aucun livre ne parle de ça. Essaie un autre mot.' : '${l.length} livre${l.length > 1 ? 's' : ''} trouvé${l.length > 1 ? 's' : ''}', key: const Key('livres-trouves'), style: Theme.of(context).textTheme.titleLarge),
        ),
      ),
      GrilleLivres(livres: l, progres: p, ouvrir: _livre),
    ];
  }
}

Widget _puces(List<(String?, String)> choix, String? pris, String cle, void Function(String?) change) => SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 0),
      child: Row(children: [
        for (final (v, nom) in choix)
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ChoiceChip(
              key: Key('$cle-${v ?? 'tout'}'),
              showCheckmark: false,
              label: Text(nom),
              labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, color: v == pris ? Colors.white : Couleurs.encre),
              selected: v == pris,
              selectedColor: Couleurs.sapin,
              backgroundColor: Colors.white,
              shape: const StadiumBorder(side: BorderSide(color: Color(0xFFEFDFC2), width: 2)),
              onSelected: (_) => change(v),
            ),
          ),
      ]),
    );

class _Entete extends StatelessWidget {
  const _Entete({required this.champ, required this.change});
  final TextEditingController champ;
  final VoidCallback change;
  @override
  Widget build(BuildContext context) => Container(
        decoration: const BoxDecoration(color: Couleurs.sapin, borderRadius: BorderRadius.vertical(bottom: Radius.circular(30))),
        padding: EdgeInsets.only(top: MediaQuery.paddingOf(context).top),
        child: Stack(children: [
          const Positioned(right: 0, bottom: -4, child: Renardeau('eleve-livre', hauteur: 136, perso: 'riko')),
          Padding(
            padding: const EdgeInsets.fromLTRB(6, 6, 118, 16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                IconButton(tooltip: 'Retour', icon: const Icon(Icons.arrow_back_rounded, color: Colors.white, size: 28), onPressed: () => Navigator.of(context).maybePop()),
                Expanded(child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Text('La bibliothèque', style: _titre.copyWith(fontSize: 27)))),
                const EcouterClips(['livres-bienvenue'], taille: 42),
              ]),
              Padding(
                padding: const EdgeInsets.fromLTRB(10, 2, 0, 10),
                child: Text('Touche un livre. Je te le présente\u00a0!', style: _titre.copyWith(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 15.5)),
              ),
              Padding(
                padding: const EdgeInsets.only(left: 10),
                child: TextField(
                  key: const Key('chercher-livre'),
                  controller: champ,
                  onChanged: (_) => change(),
                  textInputAction: TextInputAction.search,
                  cursorColor: Colors.white,
                  style: _titre.copyWith(fontSize: 16.5),
                  decoration: InputDecoration(
                    isDense: true,
                    filled: true,
                    fillColor: Colors.white24,
                    hintText: 'Cherche un livre',
                    hintStyle: _titre.copyWith(fontSize: 16.5),
                    prefixIcon: const Icon(Icons.search_rounded, color: Colors.white),
                    suffixIcon: champ.text.isEmpty
                        ? null
                        : IconButton(
                            tooltip: 'Effacer',
                            icon: const Icon(Icons.close_rounded, color: Colors.white),
                            onPressed: () {
                              champ.clear();
                              change();
                            },
                          ),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: BorderSide.none),
                  ),
                ),
              ),
            ]),
          ),
        ]),
      );
}

/// Mes livres, l'atelier des mots, le poème par cœur, les codes secrets.
class _Ateliers extends StatelessWidget {
  const _Ateliers({required this.progres, required this.contenu, required this.biblio});
  final Progres progres;
  final Contenu contenu;
  final Bibliotheque biblio;
  @override
  Widget build(BuildContext context) {
    final revoir = progres.poemesARevoir.length;
    final tuiles = [
      ('mes-livres', 'Mes livres', progres.livresLus.isEmpty ? 'Mes favoris, mes trésors' : '${progres.livresLus.length} lu${progres.livresLus.length > 1 ? 's' : ''}', Icons.collections_bookmark_rounded, Couleurs.sapin, () => EcranMesLivres(contenu: contenu, progres: progres)),
      ('atelier-mots', 'L\'atelier des mots', 'Des jeux pour apprendre à lire', Icons.extension_rounded, Couleurs.orange, () => EcranAtelierMots(biblio: biblio, contenu: contenu, progres: progres)),
      ('poeme-coeur', 'Un poème par cœur', revoir > 0 ? '$revoir à redire aujourd\'hui' : 'Avec une phrase-astuce', Icons.auto_stories_rounded, Couleurs.violet, () => EcranPoemes(biblio: biblio, progres: progres)),
      ('codes-secrets', 'Codes secrets', 'Cachés dans les livres', Icons.key_rounded, Couleurs.bleu, () => EcranCodesSecrets(progres: progres)),
    ];
    return SizedBox(
      height: 76 + MediaQuery.textScalerOf(context).scale(38),
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 2),
        children: [
          for (final (cle, nom, detail, icone, couleur, ecran) in tuiles)
            Padding(
              padding: const EdgeInsets.only(right: 10),
              child: SizedBox(
                width: max(212, (MediaQuery.sizeOf(context).width - 32 - 30.5) / 4),
                child: Carte(
                  key: Key(cle),
                  couleur: couleur,
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  onTap: () => _pousser(context, ecran()),
                  child: Row(children: [
                    Icon(icone, color: Colors.white, size: 36),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: _titre.copyWith(fontSize: 17)),
                        Text(detail, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13, height: 1.15, color: Colors.white)),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Des livres en grille, avec leur titre dessous.
class GrilleLivres extends StatelessWidget {
  const GrilleLivres({super.key, required this.livres, required this.progres, required this.ouvrir});
  final List<LivreRiko> livres;
  final Progres progres;
  final void Function(LivreRiko) ouvrir;
  @override
  Widget build(BuildContext context) => SliverPadding(
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 8),
        sliver: SliverLayoutBuilder(builder: (context, c) {
          final n = (c.crossAxisExtent / 125).floor().clamp(3, 7), l = (c.crossAxisExtent - 18 * (n - 1)) / n;
          return SliverGrid.builder(
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: n, crossAxisSpacing: 18, mainAxisSpacing: 16, mainAxisExtent: l * 4 / 3 + 12 + MediaQuery.textScalerOf(context).scale(50)),
            itemCount: livres.length,
            itemBuilder: (_, i) => LivreATouche(livres[i], largeur: l, progres: progres, titre: true, onTap: () => ouvrir(livres[i])),
          );
        }),
      );
}

AppBar barreVerte(String titre, {List<Widget> actions = const []}) => AppBar(
      backgroundColor: Couleurs.sapin,
      foregroundColor: Colors.white,
      title: FittedBox(fit: BoxFit.scaleDown, child: Text(titre, style: _titre.copyWith(fontSize: 23))),
      actions: actions,
    );

/// Toute une étagère, et ses âges.
class EcranRayon extends StatefulWidget {
  const EcranRayon({super.key, required this.titre, required this.livres, required this.biblio, required this.contenu, required this.progres, this.age});
  final String titre;
  final List<LivreRiko> livres;
  final Bibliotheque biblio;
  final Contenu contenu;
  final Progres progres;
  final String? age;
  @override
  State<EcranRayon> createState() => _EcranRayonState();
}

class _EcranRayonState extends State<EcranRayon> {
  /// Le rayon entier : on peut y changer d'âge.
  late final Rayon? rayon = widget.biblio.rayons.where((r) => r.nom == widget.titre).firstOrNull;
  late String? age = rayon == null ? null : widget.age;

  @override
  Widget build(BuildContext context) {
    final r = rayon, tous = r == null ? widget.livres : widget.biblio.duRayon(r.id), vus = [for (final l in tous) if (age == null || l.age == age) l];
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: barreVerte(widget.titre, actions: [if (r != null) EcouterClips(['rayon-${r.id}'], taille: 42)]),
      body: ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) => CustomScrollView(slivers: [
          if (r != null) ...[
            SliverToBoxAdapter(child: Padding(padding: const EdgeInsets.fromLTRB(18, 14, 18, 0), child: Text('${r.accroche}.', style: Theme.of(context).textTheme.titleMedium))),
            SliverToBoxAdapter(child: _puces([(null, 'Tous'), for (final a in agesLivres) if (tous.any((l) => l.age == a)) (a, '${a.replaceAll('-', ' à ').replaceAll('+', '')} ans${a.endsWith('+') ? ' et plus' : ''}')], age, 'age', (v) => setState(() => age = v))),
          ],
          GrilleLivres(livres: vus, progres: widget.progres, ouvrir: (l) => _pousser(context, EcranFicheLivre(livre: l, biblio: widget.biblio, contenu: widget.contenu, progres: widget.progres))),
          SliverToBoxAdapter(child: SizedBox(height: 24 + MediaQuery.paddingOf(context).bottom)),
        ]),
      ),
    );
  }
}

/// « Mes livres » : ceux que l'enfant a lus, aimés, ou gardés pour plus tard.
class EcranMesLivres extends StatefulWidget {
  const EcranMesLivres({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranMesLivres> createState() => _EcranMesLivresState();
}

class _EcranMesLivresState extends State<EcranMesLivres> {
  int onglet = 0;
  Progres get p => widget.progres;

  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: Bibliotheque.charger(),
        builder: (context, s) => ListenableBuilder(
          listenable: p,
          builder: (context, _) {
            final b = s.data;
            if (b == null) return Scaffold(backgroundColor: Couleurs.creme, appBar: barreVerte('Mes livres'));
            final lus = p.livresLus.length, but = p.prochainPalierLecteur, avant = LecteurDeRiko.paliersLecteur.lastWhere((x) => x <= lus, orElse: () => 0);
            final listes = [p.livresLus, p.livresAimes, p.livresPlusTard], livres = [for (final i in listes[onglet].reversed) ?b.parId(i)];
            return Scaffold(
              backgroundColor: Couleurs.creme,
              appBar: barreVerte('Mes livres'),
              body: CustomScrollView(slivers: [
                SliverToBoxAdapter(
                  child: Container(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 18),
                    decoration: const BoxDecoration(color: Couleurs.sapin, borderRadius: BorderRadius.vertical(bottom: Radius.circular(30))),
                    child: Container(
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 14),
                      decoration: BoxDecoration(color: Colors.white12, borderRadius: BorderRadius.circular(20)),
                      child: Column(children: [
                        Row(children: [
                          Expanded(child: Text('$lus livre${lus > 1 ? 's' : ''} lu${lus > 1 ? 's' : ''}', key: const Key('livres-lus'), style: _titre.copyWith(fontSize: 18))),
                          Flexible(child: FittedBox(fit: BoxFit.scaleDown, child: Text(lus >= but ? 'Toutes les cartes !' : 'Encore ${but - lus} pour ${but < 50 ? 'la médaille' : 'la carte'}', style: _titre.copyWith(fontSize: 16)))),
                        ]),
                        const SizedBox(height: 10),
                        ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: lus >= but ? 1 : (lus - avant) / (but - avant), minHeight: 11, color: Couleurs.or, backgroundColor: Colors.black26)),
                        const SizedBox(height: 12),
                        GrosBouton(
                          key: const Key('super-pouvoirs'),
                          texte: p.carteLecteurAOuvrir == null ? 'Mes super-pouvoirs' : 'Une carte t\'attend !',
                          sousTexte: p.carteLecteurAOuvrir == null ? (p.niveauLecteur == null ? 'Une carte tous les 50 livres' : '${p.cartesLecteur.length} carte${p.cartesLecteur.length > 1 ? 's' : ''} sur ${CarteLecteur.values.length}') : 'Ouvre-la vite',
                          icone: Icons.auto_awesome_rounded,
                          couleur: Couleurs.violet,
                          onTap: () => _pousser(context, EcranPouvoirsLecteur(progres: p)),
                        ),
                      ]),
                    ),
                  ),
                ),
                SliverToBoxAdapter(child: _puces([for (final (i, n) in const ['Déjà lus', 'Mes favoris', 'À lire'].indexed) ('$i', '$n · ${listes[i].length}')], '$onglet', 'mes', (v) => setState(() => onglet = int.parse(v!)))),
                if (livres.isEmpty)
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Invitation(
                        pose: 'lecture',
                        titre: const ['Ton premier livre t\'attend', 'Pas encore de favori', 'Rien à lire plus tard'][onglet],
                        texte: const ['À la fin d\'un livre, touche le bouton doré : sa couverture devient dorée.', 'Un livre te plaît ? Touche le cœur.', 'Pas le temps ? Touche le marque-page : le livre t\'attend ici.'][onglet],
                        couleur: Couleurs.sapin,
                      ),
                    ),
                  )
                else
                  GrilleLivres(livres: livres, progres: p, ouvrir: (l) => _pousser(context, EcranFicheLivre(livre: l, biblio: b, contenu: widget.contenu, progres: p))),
                SliverToBoxAdapter(child: Padding(padding: EdgeInsets.fromLTRB(18, 8, 18, 24 + MediaQuery.paddingOf(context).bottom), child: GrosBouton(texte: 'Voir toute la bibliothèque', icone: Icons.auto_stories_rounded, couleur: Couleurs.orange, onTap: () => Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranBibliotheque(contenu: widget.contenu, progres: p)))))),
              ]),
            );
          },
        ),
      );
}
