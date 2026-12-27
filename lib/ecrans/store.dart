import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/atelier.dart';
import '../data/contenu.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../jeux/catalogue.dart';
import '../jeux/circuit.dart';
import '../jeux/logiques.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/defi_du_jour.dart';
import '../widgets/jeu_du_cours.dart';
import 'activite.dart';
import 'atelier.dart';
import 'cantine.dart';
import 'cooperation.dart';
import 'fiche_jeu.dart';
import 'recre.dart';
import 'scolarite.dart';

const _gris = Color(0xFF5B6575);
const _trait = Color(0xFFDDE1E8);

/// « L'île de l'histoire » → « L'histoire ».
String nomMatiere(Ile ile) {
  final n = ile.nom.replaceFirst(RegExp(r"^L'île (de |pour )?"), '').replaceFirst(RegExp('^du '), 'le ').replaceFirst(RegExp('^des '), 'les ');
  return n[0].toUpperCase() + n.substring(1);
}

/// La classe conseillée : celle de la leçon qui ouvre le jeu (aucune pour les jeux libres).
Classe? classeDuJeu(Jeu jeu, Contenu contenu) {
  final age = leconDuJeu(jeu, contenu)?.ageMin;
  return age == null ? null : classes.where((c) => c.age == age).firstOrNull;
}

String _simple(String s) {
  const de = 'àâäéèêëîïôöùûüçœ’', vers = 'aaaeeeeiioouuuco\'';
  return s.toLowerCase().split('').map((c) => de.contains(c) ? vers[de.indexOf(c)] : c).join();
}

/// Ce que l'enfant a choisi pour retrouver un jeu : une matière, une logique, une classe, des mots.
class FiltresStore {
  const FiltresStore({this.ile, this.logique, this.classe, this.ouverts = false, this.mots = ''});
  final Ile? ile;
  final Logique? logique;
  final Classe? classe;
  final bool ouverts;
  final String mots;

  bool get vides => ile == null && logique == null && classe == null && !ouverts && mots.trim().isEmpty;

  FiltresStore avec({Ile? Function()? ile, Logique? Function()? logique, Classe? Function()? classe, bool? ouverts, String? mots}) => FiltresStore(
        ile: ile == null ? this.ile : ile(),
        logique: logique == null ? this.logique : logique(),
        classe: classe == null ? this.classe : classe(),
        ouverts: ouverts ?? this.ouverts,
        mots: mots ?? this.mots,
      );

  List<Jeu> appliquer(Contenu contenu, Progres progres, [List<Jeu> liste = jeux]) {
    final cherche = _simple(mots).split(' ').where((m) => m.isNotEmpty).toList();
    return [
      for (final j in liste)
        if ((ile == null || ileDuJeu(j, contenu) == ile) && (logique == null || logiqueDuJeu(j.id) == logique) && (classe == null || classeDuJeu(j, contenu) == classe))
          if (_simple('${j.titre} ${j.accroche} ${nomMatiere(ileDuJeu(j, contenu))} ${logiqueDuJeu(j.id).nom}') case final t when cherche.every(t.contains))
            if (!ouverts || progres.ouvert(j, contenu)) j,
    ];
  }
}

enum _Vue { pourToi, tous, videos, mesJeux }

/// Le store des jeux : la vitrine, tous les jeux avec leurs filtres, les vidéos « Comment jouer ? » et les jeux fabriqués
/// par l'enfant. Tout est gratuit et déjà dans l'application : rien à acheter, aucune note inventée.
class StoreJeux extends StatefulWidget {
  const StoreJeux({super.key, required this.contenu, required this.progres, required this.versCircuit, required this.versActivites});
  final Contenu contenu;
  final Progres progres;
  final VoidCallback versCircuit, versActivites;

  @override
  State<StoreJeux> createState() => _StoreJeuxState();
}

class _StoreJeuxState extends State<StoreJeux> {
  _Vue vue = _Vue.pourToi;
  late NiveauScolaire? niveau = widget.progres.niveauScolaire;
  late FiltresStore f = _sesJeux;

  /// « Tous les jeux » commence par ceux de sa classe ; « Tout afficher » montre les autres.
  FiltresStore get _sesJeux => FiltresStore(classe: niveau?.classe);
  final recherche = TextEditingController();
  final defile = ScrollController();
  MesJeux? mesJeux;

  Contenu get contenu => widget.contenu;
  Progres get progres => widget.progres;

  @override
  void initState() {
    super.initState();
    progres.addListener(_changement);
    MesJeux.charger().then((m) {
      if (mounted) setState(() => mesJeux = m);
    });
  }

  /// Un autre enfant, ou une autre classe : le magasin se range pour elle.
  void _changement() {
    if (progres.niveauScolaire == niveau) return;
    setState(() {
      niveau = progres.niveauScolaire;
      f = _sesJeux;
      recherche.clear();
    });
  }

  @override
  void dispose() {
    progres.removeListener(_changement);
    recherche.dispose();
    defile.dispose();
    super.dispose();
  }

  void _montrer(_Vue v, [FiltresStore? filtres]) {
    if (defile.hasClients) defile.jumpTo(0);
    setState(() {
      vue = v;
      if (filtres != null) {
        f = filtres;
        recherche.text = filtres.mots;
      }
    });
  }

  void _ouvrir(Jeu j, {bool video = false}) => unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: contenu, progres: progres, versActivites: widget.versActivites, video: video));

  @override
  Widget build(BuildContext context) => ColoredBox(
        color: Colors.white,
        child: Stack(children: [
          Positioned.fill(
            child: Column(children: [
              _haut(),
              Expanded(
                child: ListenableBuilder(
                  listenable: progres,
                  builder: (context, _) => CustomScrollView(
                    key: const Key('store'),
                    controller: defile,
                    slivers: [
                      ...switch (vue) {
                        _Vue.pourToi => _vitrine(),
                        _Vue.tous => _liste(),
                        _Vue.videos => _videos(),
                        _Vue.mesJeux => _creations(),
                      },
                      const SliverToBoxAdapter(child: SizedBox(height: 92)),
                    ],
                  ),
                ),
              ),
            ]),
          ),
          Positioned(
            left: 12,
            right: 12,
            bottom: 12,
            child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Flexible(flex: 3, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: BoutonDefi(contenu: contenu, progres: progres))),
              const SizedBox(width: 8),
              Flexible(flex: 2, child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerRight, child: _BoutonCreer(onTap: () => unawaited(creerUnJeu(context, progres))))),
            ]),
          ),
        ]),
      );

  // ---- le haut : la recherche, le circuit 3D et les onglets

  Widget _haut() => DecoratedBox(
        decoration: const BoxDecoration(color: Colors.white, border: Border(bottom: BorderSide(color: _trait))),
        child: Column(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
            child: Row(children: [
              Expanded(
                child: TextField(
                  key: const Key('recherche-jeu'),
                  controller: recherche,
                  textInputAction: TextInputAction.search,
                  onChanged: (t) => setState(() {
                    f = f.avec(mots: t);
                    if (t.trim().isNotEmpty && vue != _Vue.videos) vue = _Vue.tous;
                  }),
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17, color: Couleurs.encre),
                  decoration: InputDecoration(
                    hintText: 'Cherche un jeu',
                    hintStyle: const TextStyle(fontWeight: FontWeight.w700, color: _gris),
                    filled: true,
                    fillColor: const Color(0xFFF1F3F7),
                    contentPadding: const EdgeInsets.symmetric(vertical: 13),
                    prefixIcon: const Padding(padding: EdgeInsets.fromLTRB(10, 5, 6, 5), child: Renardeau('tete', hauteur: 36)),
                    suffixIcon: f.mots.isEmpty
                        ? const Icon(Icons.search_rounded, color: _gris)
                        : IconButton(
                            tooltip: 'Effacer',
                            icon: const Icon(Icons.close_rounded, color: _gris),
                            onPressed: () => setState(() {
                              recherche.clear();
                              f = f.avec(mots: '');
                            }),
                          ),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(30), borderSide: BorderSide.none),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Material(
                color: const Color(0xFF69C3EE),
                shape: const StadiumBorder(),
                child: InkWell(
                  key: const Key('vers-circuit'),
                  customBorder: const StadiumBorder(),
                  onTap: widget.versCircuit,
                  child: const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                    child: Row(children: [
                      Icon(Icons.sports_motorsports_rounded, color: Couleurs.encre, size: 26),
                      SizedBox(width: 6),
                      Text('Circuit', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: Couleurs.encre)),
                    ]),
                  ),
                ),
              ),
            ]),
          ),
          SizedBox(
            height: 50,
            child: _Defile(marge: const EdgeInsets.symmetric(horizontal: 6), children: [
              for (final (v, nom) in const [(_Vue.pourToi, 'Pour toi'), (_Vue.tous, 'Tous les jeux'), (_Vue.videos, 'Vidéos'), (_Vue.mesJeux, 'Mes jeux')])
                InkWell(
                  key: Key('store-${v.name}'),
                  onTap: () => _montrer(v),
                  child: Semantics(
                    selected: vue == v,
                    child: Container(
                      alignment: Alignment.center,
                      margin: const EdgeInsets.symmetric(horizontal: 10),
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: vue == v ? Couleurs.orange : Colors.transparent, width: 4))),
                      child: Text(nom, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: vue == v ? const Color(0xFFB4530B) : _gris)),
                    ),
                  ),
                ),
            ]),
          ),
        ]),
      );

  // ---- « Pour toi » : la vitrine

  List<Widget> _vitrine() {
    // les jeux de sa classe, et ceux qui ne suivent aucune leçon ; sans classe choisie, tous
    final classe = niveau?.classe, siens = [for (final j in jeux) if (classe == null || (classeDuJeu(j, contenu) ?? classe) == classe) j];
    final rayons = [for (final (ile, liste) in jeuxParIle(contenu)) if ([for (final j in liste) if (siens.contains(j)) j] case final l when l.isNotEmpty) (ile, l)];
    final ouverts = [for (final j in siens) if (progres.ouvert(j, contenu)) j];
    final joues = [for (final j in ouverts) if (progres.etoilesJeu(j.id) > 0) j];
    final prets = [for (final j in ouverts) if (progres.etoilesJeu(j.id) == 0) j];
    final fermes = [for (final j in siens) if (!ouverts.contains(j)) j];
    // à la une : des jeux prêts, puis un jeu de quelques matières différentes
    final une = <Jeu>[...prets.take(2), for (final (_, l) in rayons) ?l.where((j) => !prets.take(2).contains(j) && j.activite != null).firstOrNull].take(6).toList();
    final videos = [for (final j in [...prets, ...fermes, ...joues]) if (contenu.tutos.containsKey(j.id)) j];
    Widget b(Widget w) => SliverToBoxAdapter(child: w);
    return [
      if (classe != null) b(_BandeauClasse(niveau: niveau!, nombre: jeux.where((j) => classeDuJeu(j, contenu) == classe).length, onTap: () => _montrer(_Vue.tous, _sesJeux))),
      b(Padding(padding: const EdgeInsets.fromLTRB(14, 14, 14, 0), child: BandeauCreer(progres: progres))),
      b(Padding(padding: const EdgeInsets.fromLTRB(14, 14, 14, 0), child: CarteRecre(progres: progres))),
      b(Padding(padding: const EdgeInsets.fromLTRB(14, 14, 14, 0), child: CarteCantine(progres: progres, onLecon: (context, n) => EcranActivite.numero(context, contenu, progres, n)))),
      b(Padding(padding: const EdgeInsets.fromLTRB(14, 14, 14, 0), child: CarteCooperation(progres: progres))),
      b(const TitreRang('À la une')),
      b(SizedBox(
        height: 180 + MediaQuery.textScalerOf(context).scale(66),
        child: ListView.builder(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 14), itemCount: une.length, itemBuilder: (_, i) => _ALaUne(jeu: une[i], contenu: contenu, ouvert: ouverts.contains(une[i]), onTap: () => _ouvrir(une[i]))),
      )),
      if (prets.isNotEmpty) ...[b(TitreRang('Prêts à jouer', plus: () => _montrer(_Vue.tous, const FiltresStore(ouverts: true)))), b(RangJeux(jeux: prets.take(20).toList(), contenu: contenu, progres: progres, onJeu: _ouvrir))],
      b(const TitreRang('Quelle logique te plaît ?')),
      b(Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14),
        child: GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          primary: false,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: 2.55,
          children: [for (final l in Logique.values) _TuileLogique(logique: l, onTap: () => _montrer(_Vue.tous, FiltresStore(logique: l)))],
        ),
      )),
      if (joues.isNotEmpty) ...[b(const TitreRang('Rejouer')), b(RangJeux(jeux: joues.take(20).toList(), contenu: contenu, progres: progres, onJeu: _ouvrir))],
      if (videos.isNotEmpty) ...[
        b(TitreRang('Comment jouer ? En vidéo', plus: () => _montrer(_Vue.videos))),
        b(SizedBox(
          height: 152 + MediaQuery.textScalerOf(context).scale(58),
          child: ListView.builder(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 14), itemCount: videos.length.clamp(0, 12), itemBuilder: (_, i) => Padding(padding: const EdgeInsets.only(right: 12), child: SizedBox(width: 262, child: CarteVideo(jeu: videos[i], contenu: contenu, petite: true, onTap: () => _ouvrir(videos[i], video: true))))),
        )),
      ],
      for (final (ile, liste) in rayons) ...[
        b(TitreRang(nomMatiere(ile), icone: ile.icone, couleur: ile.couleur, plus: liste.length > 3 || classe != null ? () => _montrer(_Vue.tous, FiltresStore(ile: ile)) : null)),
        b(RangJeux(jeux: liste, contenu: contenu, progres: progres, onJeu: _ouvrir)),
      ],
      if (classe != null) b(Padding(padding: const EdgeInsets.fromLTRB(14, 20, 14, 0), child: OutlinedButton.icon(key: const Key('jeux-toutes-classes'), icon: const Icon(Icons.apps_rounded), label: Text('Voir les ${jeux.length} jeux de toutes les classes'), onPressed: () => _montrer(_Vue.tous, const FiltresStore())))),
    ];
  }

  // ---- les filtres, communs aux jeux et aux vidéos

  Widget _filtres(int nombre, String mot) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SizedBox(
          height: 58,
          child: _Defile(marge: const EdgeInsets.fromLTRB(12, 10, 12, 4), children: [
            _Filtre(key: const Key('filtre-matiere'), texte: f.ile == null ? 'Matière' : nomMatiere(f.ile!), actif: f.ile != null, onTap: () => _choisir('Quelle matière ?', [for (final (i, _) in jeuxParIle(contenu)) (i, nomMatiere(i), i.icone, i.couleur)], f.ile, (i) => f = f.avec(ile: () => i))),
            _Filtre(key: const Key('filtre-classe'), texte: f.classe == null ? 'Classe' : f.classe!.court, actif: f.classe != null, onTap: () => _choisir('Quelle classe ?', [for (final c in classes) if (c.age != null) (c, c.libelle, Icons.school_rounded, Couleurs.sapin)], f.classe, (c) => f = f.avec(classe: () => c))),
            _Filtre(key: const Key('filtre-ouverts'), texte: 'Déjà ouverts', actif: f.ouverts, liste: false, onTap: () => setState(() => f = f.avec(ouverts: !f.ouverts))),
          ]),
        ),
        const Padding(padding: EdgeInsets.fromLTRB(16, 4, 16, 0), child: Text('Trouver par logique', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: Couleurs.encre))),
        SizedBox(
          height: 60,
          child: _Defile(key: const Key('filtres-logique'), marge: const EdgeInsets.fromLTRB(12, 6, 12, 8), children: [
            for (final l in Logique.values) _Filtre(key: Key('logique-${l.name}'), texte: l.nom, icone: l.icone, couleur: l.couleur, actif: f.logique == l, liste: false, onTap: () => setState(() => f = f.avec(logique: () => f.logique == l ? null : l))),
          ]),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 8, 0),
          child: SizedBox(
            height: 44,
            child: Row(children: [
              Expanded(child: Text('$nombre $mot${nombre > 1 ? (mot == 'jeu' ? 'x' : 's') : ''}', key: const Key('store-nombre'), style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15, color: _gris))),
              if (!f.vides) TextButton.icon(key: const Key('filtres-effacer'), onPressed: () => _montrer(vue, const FiltresStore()), icon: const Icon(Icons.close_rounded), label: const Text('Tout afficher', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15))),
            ]),
          ),
        ),
      ]);

  Future<void> _choisir<T>(String titre, List<(T, String, IconData, Color)> choix, T? actuel, void Function(T?) garder) async {
    final r = await showModalBottomSheet<(T?,)>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(26))),
      builder: (context) => ConstrainedBox(
        constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * .8),
        child: ListView(shrinkWrap: true, padding: const EdgeInsets.fromLTRB(12, 18, 12, 24), children: [
          Padding(padding: const EdgeInsets.only(left: 12, bottom: 8), child: Text(titre, style: Theme.of(context).textTheme.headlineSmall)),
          for (final (v, nom, icone, couleur) in <(T?, String, IconData, Color)>[(null, 'Toutes', Icons.apps_rounded, Couleurs.encre), ...choix])
            ListTile(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
              selected: v == actuel,
              selectedTileColor: Couleurs.orangeClair,
              leading: CircleAvatar(backgroundColor: couleur, child: Icon(icone, color: Colors.white)),
              title: Text(nom, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.encre)),
              trailing: v == actuel ? const Icon(Icons.check_rounded, color: Couleurs.orange) : null,
              onTap: () => Navigator.of(context).pop((v,)),
            ),
        ]),
      ),
    );
    if (r != null && mounted) setState(() => garder(r.$1));
  }

  // ---- « Tous les jeux »

  List<Widget> _liste() {
    final l = f.appliquer(contenu, progres);
    return [
      SliverToBoxAdapter(child: _filtres(l.length, 'jeu')),
      if (l.isEmpty) SliverToBoxAdapter(child: _rien()) else SliverList.builder(itemCount: l.length, itemBuilder: (_, i) => LigneJeu(key: Key('store-jeu-${l[i].id}'), jeu: l[i], contenu: contenu, progres: progres, onTap: () => _ouvrir(l[i]))),
    ];
  }

  Widget _rien() => const Padding(
        padding: EdgeInsets.all(28),
        child: Column(children: [
          Renardeau('reflechit', hauteur: 150),
          SizedBox(height: 10),
          Text('Je ne trouve rien. Enlève un filtre pour voir plus de jeux.', textAlign: TextAlign.center, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.encre)),
        ]),
      );

  // ---- « Vidéos »

  List<Widget> _videos() {
    final l = [for (final j in f.appliquer(contenu, progres)) if (contenu.tutos.containsKey(j.id)) j];
    return [
      SliverToBoxAdapter(child: _filtres(l.length, 'vidéo')),
      if (l.isEmpty) SliverToBoxAdapter(child: _rien()) else SliverList.builder(itemCount: l.length, itemBuilder: (_, i) => Padding(padding: const EdgeInsets.only(bottom: 18), child: CarteVideo(key: Key('video-${l[i].id}'), jeu: l[i], contenu: contenu, onTap: () => _ouvrir(l[i], video: true)))),
    ];
  }

  // ---- « Mes jeux »

  List<Widget> _creations() => [
        SliverToBoxAdapter(child: Padding(padding: const EdgeInsets.fromLTRB(14, 14, 14, 0), child: BandeauCreer(progres: progres))),
        SliverToBoxAdapter(
          child: mesJeux == null
              ? const SizedBox.shrink()
              : ListenableBuilder(
                  listenable: mesJeux!,
                  builder: (context, _) {
                    final l = mesJeux!.jeux.reversed.toList();
                    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                      TitreRang('Les jeux que j\'ai créés', plus: l.isEmpty ? null : () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => Atelier(progres: progres))), motPlus: 'Gérer'),
                      if (l.isEmpty)
                        const Padding(padding: EdgeInsets.symmetric(horizontal: 18), child: Text('Tu n\'as pas encore de jeu. Choisis un modèle, écris tes questions, et donne ton jeu à quelqu\'un !', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)))
                      else
                        for (final j in l)
                          _Ligne(
                            key: Key('mon-jeu-${j.id}'),
                            icone: ClipRRect(borderRadius: BorderRadius.circular(18), child: Image.asset(couvertureDe(j.image).chemin, width: 70, height: 70, fit: BoxFit.cover)),
                            titre: j.titre,
                            sousTitre: j.modele.nom,
                            bas: const Text('Fabriqué par toi', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5, color: Couleurs.violet)),
                            bouton: 'Jouer',
                            couleur: Couleurs.violet,
                            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranJeuAtelier(jeu: j, progres: progres))),
                          ),
                    ]);
                  },
                ),
        ),
      ];
}

/// Le formulaire de création, directement. Si l'enfant a déjà tous ses jeux, l'atelier s'ouvre pour en supprimer un.
Future<void> creerUnJeu(BuildContext context, Progres progres) async {
  final m = await MesJeux.charger();
  if (!context.mounted) return;
  await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => m.plein ? Atelier(progres: progres) : CreerJeu(progres: progres, mesJeux: m)));
}

/// « Crée ton propre jeu ! » : ce que le store met le plus en avant.
class BandeauCreer extends StatelessWidget {
  const BandeauCreer({super.key, required this.progres, this.petit = false});
  final Progres progres;
  final bool petit;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'Crée ton propre jeu',
        child: GestureDetector(
          key: Key(petit ? 'creer-mon-jeu-bas' : 'creer-mon-jeu'),
          onTap: () => unawaited(creerUnJeu(context, progres)),
          child: Container(
            padding: const EdgeInsets.fromLTRB(16, 14, 8, 0),
            decoration: BoxDecoration(
              gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF8E5BD6), Color(0xFF5B3FA8)]),
              borderRadius: BorderRadius.circular(26),
              boxShadow: const [BoxShadow(color: Color(0x555B3FA8), offset: Offset(0, 6), blurRadius: 12)],
            ),
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(petit ? 'Et si tu créais le tien\u00a0?' : 'Crée ton propre jeu\u00a0!', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: petit ? 21 : 27, height: 1.05, color: Colors.white)),
                    const SizedBox(height: 6),
                    const Text('Vrai ou faux, quiz ou remets dans l\'ordre : tu écris, tes copains jouent.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.3, color: Colors.white)),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.fromLTRB(12, 8, 18, 8),
                      decoration: BoxDecoration(color: Couleurs.or, borderRadius: BorderRadius.circular(30), boxShadow: const [BoxShadow(color: Color(0xFFB97F10), offset: Offset(0, 4))]),
                      child: const Row(mainAxisSize: MainAxisSize.min, children: [
                        Icon(Icons.add_circle_rounded, color: Couleurs.encre, size: 28),
                        SizedBox(width: 8),
                        Flexible(child: Text('Créer mon jeu', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19, color: Couleurs.encre))),
                      ]),
                    ),
                  ]),
                ),
              ),
              Renardeau('eleve-tablette', hauteur: petit ? 122 : 168),
            ]),
          ),
        ),
      );
}

class _BoutonCreer extends StatelessWidget {
  const _BoutonCreer({required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        key: const Key('creer-flottant'),
        color: Couleurs.violet,
        shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3)),
        elevation: 6,
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onTap,
          child: const Padding(
            padding: EdgeInsets.fromLTRB(12, 11, 20, 11),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Icon(Icons.add_circle_rounded, color: Colors.white, size: 32),
              SizedBox(width: 8),
              Text('Créer', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: Colors.white)),
            ]),
          ),
        ),
      );
}

/// Une petite rangée qui défile (onglets, filtres) : tout est construit, donc lu par le lecteur d'écran.
class _Defile extends StatelessWidget {
  const _Defile({super.key, required this.marge, required this.children});
  final EdgeInsets marge;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(scrollDirection: Axis.horizontal, padding: marge, child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: children));
}

class TitreRang extends StatelessWidget {
  const TitreRang(this.texte, {super.key, this.icone, this.couleur, this.plus, this.motPlus = 'Tout voir'});
  final String texte, motPlus;
  final IconData? icone;
  final Color? couleur;
  final VoidCallback? plus;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(18, 20, 8, 8),
        child: SizedBox(
          height: 40,
          child: Row(children: [
            if (icone != null) ...[Icon(icone, color: couleur, size: 25), const SizedBox(width: 8)],
            Expanded(child: Text(texte, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, color: Couleurs.encre))),
            if (plus != null) TextButton(onPressed: plus, child: Row(children: [Text(motPlus, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15, color: Color(0xFFB4530B))), const Icon(Icons.chevron_right_rounded, color: Color(0xFFB4530B))])),
          ]),
        ),
      );
}

/// Une rangée d'icônes de jeux à faire glisser.
class RangJeux extends StatelessWidget {
  const RangJeux({super.key, required this.jeux, required this.contenu, required this.progres, required this.onJeu});
  final List<Jeu> jeux;
  final Contenu contenu;
  final Progres progres;
  final void Function(Jeu) onJeu;

  @override
  Widget build(BuildContext context) => SizedBox(
        height: 114 + MediaQuery.textScalerOf(context).scale(44),
        child: ListView.builder(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          itemCount: jeux.length,
          itemBuilder: (_, i) {
            final j = jeux[i], ouvert = progres.ouvert(j, contenu);
            return Semantics(
              button: true,
              child: InkWell(
                key: Key('rang-${j.id}'),
                borderRadius: BorderRadius.circular(22),
                onTap: () => onJeu(j),
                child: SizedBox(
                  width: 118,
                  child: Column(children: [
                    const SizedBox(height: 4),
                    IconeJeu(jeu: j, ouvert: ouvert, taille: 96),
                    const SizedBox(height: 12),
                    Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: Text(j.titre, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5, height: 1.2, color: Couleurs.encre))),
                  ]),
                ),
              ),
            );
          },
        ),
      );
}

/// L'affiche du jeu en bandeau 16:9.
class AfficheLarge extends StatelessWidget {
  const AfficheLarge({super.key, required this.jeu, this.renardeau = false, this.rayon = 20});
  final Jeu jeu;
  final bool renardeau;
  final double rayon;
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(rayon),
        child: AspectRatio(
          aspectRatio: 16 / 9,
          child: LayoutBuilder(
            builder: (context, c) => Stack(fit: StackFit.expand, children: [
              DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(colors: [Color.lerp(jeu.couleur, Colors.white, .5)!, jeu.couleur]))),
              Image.asset(jeu.affiche, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => Align(alignment: const Alignment(.6, 0), child: Icon(jeu.icone, color: Colors.white, size: c.maxHeight * .55))),
              if (renardeau) Positioned(left: c.maxWidth * .03, bottom: 0, child: Flotte(amplitude: 4, child: Renardeau(jeu.pose, hauteur: c.maxHeight * .72))),
            ]),
          ),
        ),
      );
}

class _ALaUne extends StatelessWidget {
  const _ALaUne({required this.jeu, required this.contenu, required this.ouvert, required this.onTap});
  final Jeu jeu;
  final Contenu contenu;
  final bool ouvert;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(right: 12),
        child: SizedBox(
          width: 312,
          child: InkWell(
            key: Key('une-${jeu.id}'),
            borderRadius: BorderRadius.circular(20),
            onTap: onTap,
            child: Column(children: [
              AfficheLarge(jeu: jeu, renardeau: true),
              const SizedBox(height: 10),
              Row(children: [
                const SizedBox(width: 4),
                IconeJeu(jeu: jeu, ouvert: ouvert, taille: 58),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(jeu.titre, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17.5, height: 1.15, color: Couleurs.encre)),
                    Text(nomMatiere(ileDuJeu(jeu, contenu)), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: _gris)),
                  ]),
                ),
                _Pilule(texte: 'Voir', couleur: jeu.couleur),
              ]),
            ]),
          ),
        ),
      );
}

class _Pilule extends StatelessWidget {
  const _Pilule({required this.texte, required this.couleur});
  final String texte;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 7),
        decoration: BoxDecoration(color: Color.lerp(couleur, Colors.white, .86), borderRadius: BorderRadius.circular(22)),
        child: Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: Color.lerp(couleur, Colors.black, .25))),
      );
}

/// Une ligne de la liste : icône, titre, repères, bouton.
class _Ligne extends StatelessWidget {
  const _Ligne({super.key, required this.icone, required this.titre, required this.sousTitre, required this.bas, required this.bouton, required this.couleur, required this.onTap});
  final Widget icone, bas;
  final String titre, sousTitre, bouton;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 9, 14, 9),
          child: Row(children: [
            icone,
            const SizedBox(width: 18),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(titre, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17.5, height: 1.1, color: Couleurs.encre)),
                Text(sousTitre, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: _gris)),
                bas,
              ]),
            ),
            const SizedBox(width: 8),
            _Pilule(texte: bouton, couleur: couleur),
          ]),
        ),
      );
}

class LigneJeu extends StatelessWidget {
  const LigneJeu({super.key, required this.jeu, required this.contenu, required this.progres, required this.onTap});
  final Jeu jeu;
  final Contenu contenu;
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final ouvert = progres.ouvert(jeu, contenu);
    final classe = classeDuJeu(jeu, contenu);
    return _Ligne(
      icone: IconeJeu(jeu: jeu, ouvert: ouvert, taille: 70),
      titre: jeu.titre,
      sousTitre: [nomMatiere(ileDuJeu(jeu, contenu)), logiqueDuJeu(jeu.id).nom, ?classe?.court].join(' · '),
      bas: ouvert ? Etoiles(progres.etoilesJeu(jeu.id), taille: 18) : Text(progres.jeuDeSesClasses(jeu, contenu) ? 'À débloquer' : 'Autre classe', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5, color: Couleurs.rouge)),
      bouton: ouvert ? 'Jouer' : 'Voir',
      couleur: ouvert ? jeu.couleur : _gris,
      onTap: onTap,
    );
  }
}

/// La vignette d'une vidéo : l'image large, sa durée, puis l'icône et le titre dessous.
class CarteVideo extends StatelessWidget {
  const CarteVideo({super.key, required this.jeu, required this.contenu, required this.onTap, this.petite = false});
  final Jeu jeu;
  final Contenu contenu;
  final VoidCallback onTap;
  final bool petite;
  @override
  Widget build(BuildContext context) {
    final d = contenu.tutos[jeu.id]?.duree;
    return Semantics(
      button: true,
      label: 'Vidéo : comment jouer à ${jeu.titre}',
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(18),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Stack(children: [
            AfficheLarge(jeu: jeu, renardeau: true, rayon: petite ? 16 : 0),
            Positioned.fill(child: Center(child: Container(width: petite ? 50 : 68, height: petite ? 50 : 68, decoration: BoxDecoration(color: Couleurs.orange, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: 4), boxShadow: const [BoxShadow(blurRadius: 10, color: Colors.black38)]), child: Icon(Icons.play_arrow_rounded, color: Colors.white, size: petite ? 32 : 44)))),
            if (d != null)
              Positioned(
                right: 8,
                bottom: 8,
                child: Container(padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2), decoration: BoxDecoration(color: Colors.black87, borderRadius: BorderRadius.circular(6)), child: Text('${d ~/ 60}:${(d % 60).toString().padLeft(2, '0')}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: Colors.white))),
              ),
          ]),
          Padding(
            padding: EdgeInsets.fromLTRB(petite ? 2 : 14, 10, petite ? 2 : 14, 0),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              IconeJeu(jeu: jeu, ouvert: true, taille: petite ? 40 : 48),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(jeu.titre, maxLines: petite ? 1 : 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: petite ? 16 : 18, height: 1.15, color: Couleurs.encre)),
                  Text('Riko · ${nomMatiere(ileDuJeu(jeu, contenu))}', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: _gris)),
                ]),
              ),
            ]),
          ),
        ]),
      ),
    );
  }
}

class _TuileLogique extends StatelessWidget {
  const _TuileLogique({required this.logique, required this.onTap});
  final Logique logique;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: Color.lerp(logique.couleur, Colors.white, .86),
        borderRadius: BorderRadius.circular(20),
        child: InkWell(
          key: Key('tuile-${logique.name}'),
          borderRadius: BorderRadius.circular(20),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(children: [
              CircleAvatar(radius: 21, backgroundColor: logique.couleur, child: Icon(logique.icone, color: Colors.white, size: 24)),
              const SizedBox(width: 10),
              Expanded(child: Text(logique.nom, maxLines: 2, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.1, color: Couleurs.encre))),
            ]),
          ),
        ),
      );
}

class _Filtre extends StatelessWidget {
  const _Filtre({super.key, required this.texte, required this.actif, required this.onTap, this.icone, this.couleur = Couleurs.encre, this.liste = true});
  final String texte;
  final bool actif, liste;
  final IconData? icone;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(horizontal: 4),
        child: Semantics(
          selected: actif,
          button: true,
          child: Material(
            color: actif ? couleur : Colors.white,
            shape: StadiumBorder(side: BorderSide(color: actif ? couleur : const Color(0xFFC4CAD4), width: 2)),
            child: InkWell(
              customBorder: const StadiumBorder(),
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 14),
                child: Row(children: [
                  if (icone != null) ...[Icon(icone, color: actif ? Colors.white : couleur, size: 22), const SizedBox(width: 7)],
                  Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: actif ? Colors.white : Couleurs.encre)),
                  if (liste) Icon(Icons.arrow_drop_down_rounded, color: actif ? Colors.white : Couleurs.encre),
                ]),
              ),
            ),
          ),
        ),
      );
}

/// Les jeux de sa classe, d'un appui.
class _BandeauClasse extends StatelessWidget {
  const _BandeauClasse({required this.niveau, required this.nombre, required this.onTap});
  final NiveauScolaire niveau;
  final int nombre;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(14, 14, 14, 0),
        child: Material(
          color: couleurDeClasse(niveau),
          borderRadius: BorderRadius.circular(22),
          child: InkWell(
            key: const Key('jeux-de-ma-classe'),
            borderRadius: BorderRadius.circular(22),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 10, 10, 10),
              child: Row(children: [
                const Icon(Icons.school_rounded, color: Colors.white, size: 34),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('Mes jeux de ${niveau.nom}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, height: 1.1, color: Colors.white)),
                    Text('$nombre jeux avec tes leçons', style: const TextStyle(fontWeight: FontWeight.w700, color: Colors.white)),
                  ]),
                ),
                const Icon(Icons.chevron_right_rounded, color: Colors.white, size: 32),
              ]),
            ),
          ),
        ),
      );
}
