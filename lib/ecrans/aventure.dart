import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/aventure.dart';
import '../data/avatar.dart' show motsRecre;
import '../data/cantine.dart';
import '../data/contenu.dart';
import '../data/gourmand.dart';
import '../data/histoires.dart';
import '../data/kits.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../data/profils.dart';
import '../jeux/catalogue.dart';
import '../jeux/partie_monde.dart';
import '../widgets/communs.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/scene_web.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'album.dart';
import 'bibliotheque.dart';
import 'amis.dart';
import 'cantine.dart';
import 'chaine.dart';
import 'cooperation.dart';
import 'courses.dart';
import 'cuisiner.dart';
import 'histoires.dart';
import 'jeux.dart';
import 'kits.dart';
import 'mini_jeux.dart';
import 'personnages.dart';
import 'recettes.dart';

/// Pilote du grand monde 3D (jeux-src/scene-aventure.js).
class ControleurAventure extends ControleurScene {
  ControleurAventure() : super('aventure');
  /// [ouverture] : la chanson du début ; [mission] : celle choisie sur la page des histoires.
  void maj(Contenu contenu, Progres progres, {bool ouverture = false, String? mission, String? lieu}) => envoyer('maj', [donneesAventure(contenu, progres, ouverture: ouverture, mission: mission, lieu: lieu, gourmand: Gourmand.donnees(progres, jeux: [for (final j in miniJeux) (id: j.id, nom: j.nom)]))]);

  /// La phrase affichée a cet enregistrement.
  void voix(String clip, String texte) => envoyer('voix', [clip, texte]);

  /// Ce que font les amis reliés (jeux-src/aventure-amis.js).
  void amis(Map<String, Object?> m) => envoyer('amis', [m]);
  void pause(bool oui) => envoyer('pause', [oui]);
}

/// « Riko et les six éléments » : l'enfant dirige Renardeau dans la forêt et les cinq mondes. Une pierre ouvre sa
/// leçon, une porte ouvre son jeu, l'arbre ouvre la maison (cartes, atelier, diplômes) : tout le reste de l'application
/// est derrière ce monde. Sans 3D, la liste des mondes donne les mêmes leçons.
class EcranAventure extends StatefulWidget {
  const EcranAventure({super.key, required this.contenu, required this.progres, required this.allerA, this.controleur, this.mission, this.lieu});
  final Contenu contenu;
  final Progres progres;

  /// Change d'onglet dans l'application (la porte des parents, « Mes cours »).
  final ValueChanged<int> allerA;

  /// La mission à montrer en premier (l'épisode choisi dans « Les histoires de Riko »).
  final String? mission;

  /// La maison du Grand Monde où commencer (« ia » : la salle IA) ; sinon là où l'enfant s'était arrêté.
  final String? lieu;

  /// Remplacé dans les tests, pour lire les commandes envoyées.
  final ControleurAventure? controleur;

  @override
  State<EcranAventure> createState() => EcranAventureState();
}

@visibleForTesting
class EcranAventureState extends State<EcranAventure> {
  late final scene = widget.controleur ?? ControleurAventure();
  Progres get p => widget.progres;
  bool _ailleurs = false;
  late final String _profil;
  late String? _mission = widget.mission;

  /// La chanson d'ouverture se joue une fois par lancement de l'application (et on peut la passer).
  static bool _chantee = false;

  @override
  void initState() {
    super.initState();
    _profil = p.profilActif;
    unawaited(Voix.instance.preparer());
    scene.maj(widget.contenu, p, ouverture: !_chantee && widget.lieu == null, mission: _mission, lieu: widget.lieu);
    if (widget.lieu == null) _chantee = true;
    // les films déjà publiés (le livre des histoires) arrivent juste après, sans faire attendre le jeu
    Histoires.livre.addListener(_films);
    if (Histoires.livre.value == null) unawaited(Histoires.charger());
  }

  void _films() {
    if (mounted && !_ailleurs && p.profilActif == _profil) scene.maj(widget.contenu, p, mission: _mission);
  }

  // ---- à plusieurs, sur le même Wi-Fi
  PartieMonde? _partie;
  StreamSubscription<Map<String, Object?>>? _amis;

  /// Reçoit ou quitte une partie (page des codes).
  @visibleForTesting
  void relier(PartieMonde? partie) {
    if (partie == _partie) return;
    unawaited(_amis?.cancel());
    final avant = _partie;
    _partie = partie;
    if (avant != null) {
      scene.amis({'t': 'fin'});
      scheduleMicrotask(avant.dispose);
    }
    if (partie == null) return;
    scene.amis({'t': 'debut', 'mots': [for (final m in motsRecre) {'id': m.id, 'texte': m.texte}]});
    for (final a in partie.amis) {
      scene.amis(a.versScene());
    }
    _amis = partie.nouvelles.listen((m) {
      scene.amis(m);
      if (m['t'] == 'fin') scheduleMicrotask(() => mounted ? relier(null) : null);
    });
  }

  Future<void> _ouvrirAmis() async {
    if (_ailleurs) return;
    if (_partie == null && !await porteParentale(context, raison: 'Jouer à plusieurs relie des téléphones du même Wi-Fi.')) return;
    if (!mounted) return;
    await _partir(() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAmis(partie: _partie, onPartie: relier))));
  }

  @override
  void dispose() {
    unawaited(_amis?.cancel());
    _partie?.dispose();
    Histoires.livre.removeListener(_films);
    super.dispose();
  }

  /// Ouvre une page de l'application ; au retour, le monde montre ce qui a changé.
  Future<void> _partir(Future<void> Function() page) async {
    if (_ailleurs || !mounted) return;
    _ailleurs = true;
    scene.pause(true);
    try {
      await page();
    } finally {
      _ailleurs = false;
      if (mounted && p.profilActif == _profil) {
        scene.pause(false);
        scene.maj(widget.contenu, p, mission: _mission);
      }
    }
  }

  Future<void> _pousser(Widget page) => _partir(() => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page)));

  /// Le pays Gourmand demande la cantine du jour.
  Future<void> _lireCantine() async {
    final enfant = p.profilActif;
    try {
      await Gourmand.charger(p);
    } on Object {
      return; // illisible : le pays s'ouvre sans ses pierres
    }
    if (mounted && p.profilActif == enfant) scene.maj(widget.contenu, p, mission: _mission);
  }

  /// Depuis une page ouverte par le jeu, la WebView est déjà en pause.
  /// Ouvrir la leçon sur la pile de cette page (et non via _partir, qui
  /// refuserait une deuxième navigation) ; le retour ramène à Miamonde.
  void _leconCantine(BuildContext page, int num) {
    if (mounted && p.profilActif == _profil && page.mounted) {
      EcranActivite.numero(page, widget.contenu, p, num);
    }
  }

  /// Une pierre du pays Gourmand : sa page de la cantine.
  void _cantine(Object? ou, Object? id) {
    final d = Progres.maintenant();
    Widget? page(Cantine c) => switch (ou) {
          'recettes' => EcranRecettes(cantine: c, progres: p),
          'recette' => switch (c.parId[id]) { final r? => EcranRecette(cantine: c, recette: r, progres: p), _ => null },
          'cartes' => EcranRecettes(cantine: c, progres: p, mesCartes: true),
          'menus' => EcranSemaine(cantine: c, progres: p, date: d),
          'journee' => EcranJournee(cantine: c, progres: p, date: d, repasInitial: id is int ? id : null, onLecon: _leconCantine),
          'courses' => EcranCourses(cantine: c, progres: p),
          'aliments' => EcranAliments(cantine: c, progres: p),
          'aliment' => switch (c.alimentDe[id]) { final a? => EcranAliment(cantine: c, aliment: a, progres: p), _ => null },
          'cuisiner' => EcranCuisiner(cantine: c, progres: p),
          'pays' => EcranPays(cantine: c, progres: p),
          'chaine' => EcranChaine(cantine: c, progres: p, onLecon: _leconCantine),
          _ => null,
        };
    if (ou == 'donnees') {
      unawaited(_lireCantine());
    } else if (ou == 'minijeu') {
      if (miniJeux.where((j) => j.id == id).firstOrNull case final j?) unawaited(_pousser(EcranMiniJeu(jeu: j, progres: p)));
    } else if (_pagesCantine.contains(ou)) {
      unawaited(_pousser(PageCantine(page: (c) => page(c) ?? EcranCantine(cantine: c, progres: p, onLecon: _leconCantine))));
    }
  }

  static const _pagesCantine = {'recettes', 'recette', 'cartes', 'menus', 'journee', 'courses', 'aliments', 'aliment', 'cuisiner', 'pays', 'chaine'};

  void _onglet(int i) {
    Navigator.of(context).popUntil((r) => r.isFirst);
    widget.allerA(i);
  }

  void _lecon(int num) {
    final a = widget.contenu.activites.where((a) => a.num == num).firstOrNull;
    if (a != null) unawaited(_pousser(EcranActivite(contenu: widget.contenu, progres: p, activite: a)));
  }

  @visibleForTesting
  void recevoir(Map<String, dynamic> m) {
    if (!mounted || p.profilActif != _profil) return; // une ancienne WebView ne modifie pas un autre enfant
    final id = m['id'];
    switch (m['type']) {
      case 'pierre':
        if (m['num'] case final int n) _lecon(n);
      case 'jeu':
        if (jeux.where((j) => j.id == id).firstOrNull case final j?) {
          unawaited(_partir(() => FicheJeu.ouvrir(context, jeu: j, contenu: widget.contenu, progres: p, versActivites: () => _onglet(1))));
        }
      case 'cantine':
        _cantine(m['ou'], id);
      case 'bibliotheque':
        unawaited(_partir(() => EcranBibliotheque.ouvrir(context, widget.contenu, p, famille: m['famille'] is String ? m['famille'] as String : null)));
      case 'album-cartes':
        unawaited(_pousser(EcranAlbum(contenu: widget.contenu, progres: p, vue: Vue.cartes)));
      case 'cooperation':
        unawaited(_partir(() => EcranCooperation.ouvrir(context, p)));
      case 'maison':
        unawaited(_pousser(EcranMaison(contenu: widget.contenu, progres: p, onglet: _onglet)));
      case 'atelier':
        final monde = mondesElements.where((x) => x.id == m['monde']).firstOrNull, k = kits.where((k) => k.id == monde?.kit).firstOrNull;
        if (k != null) unawaited(_pousser(EcranKit(kit: k, contenu: widget.contenu, progres: p)));
      case 'reponse':
        if ((m['lecon'], m['question'], m['juste']) case (final int l, final int q, final bool juste)) unawaited(p.repondreAventure(l, q, juste: juste));
      case 'sac':
        unawaited(p.avancerAventure((e) => e.synchroniserSac(m['sac'])));
      case 'reglages':
        unawaited(p.garderReglagesAventure(m['reglages']));
      case 'toc':
        unawaited(HapticFeedback.selectionClick());
      case 'dit':
        if (m['texte'] case final String t) {
          if (Voix.instance.clipPour(t) case final clip?) scene.voix(clip, t);
        }
      case 'amis':
        unawaited(_ouvrirAmis());
      case 'pos':
        _partie?.place(m['e']);
      case 'mot' when id is String:
        _partie?.dire(id);
      case 'mission' when id is String && EtatAventure.missionValide(id):
        unawaited(p.avancerAventure((e) => e.terminerMission(id)));
        if (id == _mission) _mission = null;
      case 'film':
        if (Histoires.livre.value?.films.where((e) => e.id == id).firstOrNull case final e?) unawaited(_partir(() => voirEpisode(context, p, e, mission: e.n > 0)));
      case 'monde' || 'cristal' || 'eclat' || 'enigme' || 'ami' when id is String:
        unawaited(p.avancerAventure((e) => switch (m['type']) {
              'monde' => e.monde = EtatAventure.mondesConnus.contains(id) ? id : e.monde,
              'cristal' => e.cristaux.add(id),
              'eclat' => e.eclats.add(id),
              'enigme' => e.enigmes.add(id),
              _ => e.amis.add(id),
            }));
    }
  }

  /// Le personnage et la tenue avec lesquels la forêt est chargée.
  String _vu = '';

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF173A5E),
        body: SafeArea(
          bottom: false,
          child: Stack(fit: StackFit.expand, children: [
            ListenableBuilder(
              // un autre personnage ou une autre tenue, choisis dans la maison : la forêt se recharge avec lui, une seule fois, au retour
              listenable: Listenable.merge([Equipe.guide, Equipe.tenues]),
              builder: (context, _) {
              if (ModalRoute.of(context)?.isCurrent ?? true) _vu = Equipe.apparence(Equipe.guide.value);
              return SceneWeb(
              key: ValueKey('aventure-$_vu'),
              controleur: scene,
              adresse: (s) => s.adresseAventure(),
              onMessage: recevoir,
              delai: const Duration(seconds: 40),
              chargement: Image.asset('assets/jeux/aventure/arbre.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox()),
              repli: ListenableBuilder(listenable: p, builder: (_, _) => _ListeMondes(contenu: widget.contenu, progres: p, onLecon: _lecon)),
              );
              },
            ),
            Positioned(
              left: 12,
              top: 90,
              child: IconButton.filled(
                key: const Key('quitter-aventure'),
                tooltip: 'Revenir à l\'accueil',
                iconSize: 28,
                style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(50, 50)),
                onPressed: () => Navigator.of(context).maybePop(),
                icon: const Icon(Icons.arrow_back_rounded),
              ),
            ),
          ]),
        ),
      );
}

/// Sans 3D : les cinq mondes, et la prochaine leçon de chaque village.
class _ListeMondes extends StatelessWidget {
  const _ListeMondes({required this.contenu, required this.progres, required this.onLecon});
  final Contenu contenu;
  final Progres progres;
  final void Function(int num) onLecon;

  @override
  Widget build(BuildContext context) {
    final mondes = donneesAventure(contenu, progres)['mondes']! as Map<String, Object?>;
    return ColoredBox(
      color: Couleurs.creme,
      child: ListView(padding: const EdgeInsets.fromLTRB(16, 20, 16, 28), children: [
        Text('Les cinq mondes', textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium),
        if (progres.niveauScolaire case final niveau?)
          Text('Leçons conseillées pour la classe ${niveau.libelle}', textAlign: TextAlign.center),
        const SizedBox(height: 90),
        for (final m in mondesElements)
          if (mondes[m.id] case {'faites': final int faites, 'total': final int total, 'villages': final List<Object?> villages})
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Carte(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(m.nom, style: Theme.of(context).textTheme.titleLarge),
                  Text('$faites sur $total pierres rallumées', style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  for (final v in villages.cast<Map<String, Object?>>())
                    for (final q in (v['pierres']! as List).cast<Map<String, Object?>>().where((q) => q['guide'] == true))
                      ListTile(
                        key: Key('pierre-${q['num']}'),
                        contentPadding: EdgeInsets.zero,
                        leading: CircleAvatar(backgroundColor: couleurHex(v['couleur']! as String), child: const Icon(Icons.menu_book_rounded, color: Colors.white)),
                        title: Text('${v['nom']}', style: const TextStyle(fontWeight: FontWeight.w800)),
                        subtitle: Text('${q['titre']}'),
                        onTap: () => onLecon(q['num']! as int),
                      ),
                ]),
              ),
            ),
      ]),
    );
  }
}

/// La maison dans l'arbre : chaque pièce est une page de l'application.
class EcranMaison extends StatelessWidget {
  const EcranMaison({super.key, required this.contenu, required this.progres, required this.onglet});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> onglet;

  @override
  Widget build(BuildContext context) {
    void ouvrir(Widget page) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page));
    Widget album(Vue v) => EcranAlbum(contenu: contenu, progres: progres, vue: v);
    // (à gauche, en haut : de -1 à 1), nom, icône, couleur, page
    final pieces = <(double, double, String, IconData, Color, VoidCallback)>[
      (.0, -.62, 'Mes cartes', Icons.style_rounded, Couleurs.violet, () => ouvrir(album(Vue.cartes))),
      (-.86, -.3, 'Mes cours', Icons.menu_book_rounded, Couleurs.bleu, () => onglet(1)),
      (.86, -.24, 'Le globe', Icons.public_rounded, const Color(0xFF0E8F96), () => ouvrir(album(Vue.monde))),
      (-.86, .1, 'L\'atelier papier', Icons.content_cut_rounded, Couleurs.orange, () => ouvrir(EcranKits(contenu: contenu, progres: progres))),
      (.86, .14, 'Mes diplômes', Icons.workspace_premium_rounded, const Color(0xFFB97A00), () => ouvrir(album(Vue.diplomes))),
      (.7, .5, 'Porte des parents', Icons.lock_rounded, Couleurs.encre, () => onglet(4)),
    ];
    return Scaffold(
      backgroundColor: const Color(0xFF4A2B12),
      body: Stack(fit: StackFit.expand, children: [
        Image.asset('assets/jeux/aventure/maison.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox()),
        SafeArea(
          child: Stack(children: [
            const Align(alignment: Alignment(0, -.94), child: Text('Ma maison', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 38, color: Colors.white, shadows: [Shadow(blurRadius: 10, color: Colors.black87)]))),
            for (final (x, y, nom, icone, couleur, onTap) in pieces)
              Align(
                alignment: Alignment(x, y),
                child: ElevatedButton.icon(
                  key: Key('piece-$nom'),
                  style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFFFFFDF6), foregroundColor: Couleurs.encre, padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12), elevation: 5, shape: const StadiumBorder(), textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18)),
                  onPressed: onTap,
                  icon: Icon(icone, color: couleur, size: 27),
                  label: Text(nom),
                ),
              ),
            const Align(alignment: Alignment(-.75, .97), child: Renardeau('eleve-marche', hauteur: 210)),
            Align(alignment: const Alignment(-.5, .4), child: BoutonPersonnage(key: const Key('choisir-perso-aventure'), progres: progres)),
            Align(
              alignment: const Alignment(.8, .95),
              child: FilledButton.icon(key: const Key('sortir-maison'), style: FilledButton.styleFrom(backgroundColor: Couleurs.vert, padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 15)), onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.park_rounded), label: const Text('Dans la forêt')),
            ),
          ]),
        ),
      ]),
    );
  }
}

/// La grande porte de l'aventure, sur l'accueil.
class BoutonAventure extends StatelessWidget {
  const BoutonAventure({super.key, required this.progres, required this.onTap});
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final n = progres.aventure.cristaux.length;
    return Semantics(
      button: true,
      label: 'L\'aventure des six éléments',
      child: GestureDetector(
        key: const Key('aventure'),
        onTap: onTap,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(30),
          child: SizedBox(
            height: MediaQuery.sizeOf(context).height < 1000 ? 150 : 190, // toutes les matières tiennent dessous
            child: Stack(fit: StackFit.expand, children: [
              Image.asset('assets/jeux/aventure/carte.webp', fit: BoxFit.cover, alignment: const Alignment(0, .36), errorBuilder: (_, _, _) => const ColoredBox(color: Color(0xFF3B9BD8))),
              const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.transparent, Color(0xD9173A5E)], stops: [.35, 1]))),
              Positioned(
                left: 18,
                right: 18,
                bottom: 14,
                child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                      const Text('Les six éléments', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 28, height: 1.05, color: Colors.white)),
                      Text(n == 0 ? 'Pars à l\'aventure avec Riko !' : '$n lumière${n > 1 ? 's' : ''} sur 6 rallumée${n > 1 ? 's' : ''}', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: Colors.white)),
                    ]),
                  ),
                  const CircleAvatar(radius: 28, backgroundColor: Couleurs.orange, child: Icon(Icons.play_arrow_rounded, size: 40, color: Colors.white)),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
