import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'app/tablette.dart';
import 'app/theme.dart';
import 'app/version.dart';
import 'widgets/controle_overlay.dart';
import 'data/boutique.dart';
import 'data/cartes.dart';
import 'data/contenu.dart';
import 'data/fetes.dart';
import 'data/kits.dart';
import 'data/monde.dart';
import 'data/controle_parental.dart';
import 'data/profils.dart';
import 'data/progres.dart';
import 'data/noel.dart';
import 'data/scolarite.dart';
import 'ecrans/accueil.dart';
import 'ecrans/classes.dart';
import 'ecrans/ecole.dart';
import 'ecrans/jeux.dart';
import 'ecrans/noel.dart';
import 'ecrans/onboarding.dart';
import 'ecrans/parents.dart';
import 'ecrans/scolarite.dart';
import 'ecrans/visite.dart';
import 'widgets/decor_fete.dart';
import 'widgets/sons.dart';
import 'ecrans/saison.dart';
import 'ecrans/theme_fete.dart';
import 'widgets/voix.dart';
import 'app/rappels.dart';
import 'data/devoirs.dart';
import 'data/personnages.dart';
import 'data/saisons.dart';

/// Navigation de l'application (partagée avec le contrôle parental, qui s'affiche au-dessus des écrans).
final clefNavigation = GlobalKey<NavigatorState>();

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await orientationNormale(); // le téléphone reste debout, la tablette tourne
  final (contenu, _) = await (Contenu.charger(), Voix.instance.preparer()).wait;
  final progres = await Progres.charger();
  Sons.permis = () => progres.sonsCircuit;
  Equipe.lire(progres);
  progres.addListener(() => Equipe.lire(progres)); // un autre enfant : son guide
  await progres.preparerAcces(); // une application déjà utilisée garde toutes ses classes
  await progres.preparerScolarite();
  await Album.charger();
  await chargerKits();
  await CarteDevoir.charger();
  await Monde.charger();
  Rappels.suivre(contenu, progres); // rappel du défi à 17 h, s'il est activé
  runApp(RenardeauApp(contenu: contenu, progres: progres));
  unawaited(Boutique.demarrer(progres)); // retrouve les achats faits avec ce compte Google
}

class RenardeauApp extends StatelessWidget {
  const RenardeauApp({super.key, required this.contenu, required this.progres, this.ongletInitial = 0});
  final Contenu contenu;
  final Progres progres;
  final int ongletInitial;

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'L\'école de Riko',
        debugShowCheckedModeBanner: false,
        theme: themeRenardeau(),
        // Contrôle parental : limite de temps au-dessus de tout l'écran (lib/widgets/controle_overlay.dart).
        navigatorKey: clefNavigation,
        builder: (context, child) => TexteTablette(child: ControleOverlay(progres: progres, navigatorKey: clefNavigation, child: child!)),
        home: Demarrage(contenu: contenu, progres: progres, ongletInitial: ongletInitial),
      );
}

/// Première ouverture : Renardeau se présente, puis explique l'application.
class Demarrage extends StatefulWidget {
  const Demarrage({super.key, required this.contenu, required this.progres, this.ongletInitial = 0});
  final Contenu contenu;
  final Progres progres;
  final int ongletInitial;
  @override
  State<Demarrage> createState() => _DemarrageState();
}

class _DemarrageState extends State<Demarrage> with WidgetsBindingObserver {
  late bool presentation = !widget.progres.accueilVu;

  /// L'animation d'ouverture (coupée dans les tests, comme la voix).
  bool ouverture = Voix.disponible;

  /// Plusieurs enfants : chacun choisit son portrait, et arrive dans sa classe.
  late bool quiJoue = widget.progres.profils.length > 1;

  /// En décembre, le spectacle de Riko accueille l'enfant, une fois ; le jour J, sa carte de Noël l'attend.
  bool noelVu = false;
  bool get noel => !noelVu && Voix.disponible && (widget.progres.spectacleNoelAVoir || widget.progres.carteNoelAOuvrir);

  /// Le bilan de la saison finie, ou l'ouverture du thème du jour : un seul à chaque ouverture, une fois par an et par enfant.
  /// Pas avant la visite guidée d'un nouvel enfant.
  bool themeVu = false;
  bool get _peutOuvrir => !themeVu && !noelVu && Voix.disponible && !widget.progres.visite;

  @override
  void initState() {
    super.initState();
    Fetes.apercu.addListener(_deguiser);
    WidgetsBinding.instance.addObserver(this);
    _habit.addListener(_habiller);
    _habiller();
    if (widget.progres.musique) Musique.instance.jouer();
  }

  /// L'aperçu de l'anniversaire, ou un nouveau jour : le personnage de l'enfant prend la place de Riko, ou la rend.
  void _deguiser() => Equipe.lire(widget.progres);

  /// La musique suit la fête du jour, les réglages des parents et leur « Aperçu ».
  late final _habit = Listenable.merge([widget.progres, Fetes.apercu]);
  void _habiller() {
    final m = widget.progres.feteDuJour?.musique;
    if (m != Musique.instance.theme) unawaited(Musique.instance.habiller(m));
  }

  @override
  void dispose() {
    _habit.removeListener(_habiller);
    Fetes.apercu.removeListener(_deguiser);
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  /// Plus de son quand l'application n'est plus à l'écran.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _deguiser();
      _habiller(); // le jour a peut-être changé
      if (widget.progres.musique && !ControleParental(widget.progres).limiteAtteinte) Musique.instance.jouer();
    } else {
      Musique.instance.arreter();
      Voix.instance.arreter();
    }
  }


  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
        duration: const Duration(milliseconds: 350),
        child: ouverture
            ? Ouverture(
                key: const ValueKey('ouverture'),
                onFini: () {
                  setState(() => ouverture = false);
                  if (!presentation && quiJoue && widget.progres.lectureAuto) Voix.instance.direClip('qui-joue');
                },
              )
            : presentation
                ? Parcours(
                    key: const ValueKey('presentation'),
                    pages: pagesAccueil,
                    progres: widget.progres,
                    demanderSurnom: true,
                    demanderClasse: true,
                    creerAvatar: true,
                    // la visite des boutons suit, sur la vraie application (et reprend si l'enfant quitte avant la fin)
                    onFini: () async {
                      await widget.progres.demanderVisite();
                      await widget.progres.marquerAccueilVu();
                      if (mounted) setState(() => presentation = false);
                    },
                  )
                : quiJoue
                ? EcranQuiJoue(key: const ValueKey('qui-joue'), progres: widget.progres, onChoisi: () => setState(() => quiJoue = false))
                : noel
                ? EcranNoel(
                    key: const ValueKey('noel'),
                    progres: widget.progres,
                    depart: widget.progres.spectacleNoelAVoir ? ActeNoel.bonjour : ActeNoel.carte,
                    onFini: () async {
                      await widget.progres.voirSpectacleNoel();
                      if (mounted) setState(() => noelVu = true);
                    },
                  )
                : _peutOuvrir && widget.progres.bilanAVoir != null
                ? EcranSaison(
                    key: const ValueKey('bilan'),
                    progres: widget.progres,
                    finie: widget.progres.bilanAVoir,
                    onFini: () async {
                      if (widget.progres.bilanAVoir case final s?) await widget.progres.voirBilan(s);
                      if (mounted) setState(() {});
                    },
                  )
                : _peutOuvrir && widget.progres.themeAVoir != null
                ? EcranTheme.pour(widget.progres.themeAVoir!, widget.progres, () async {
                    if (widget.progres.feteDuJour case final f?) await widget.progres.voirTheme(f);
                    if (mounted) setState(() => themeVu = true);
                  }, key: const ValueKey('theme'))
                : Coquille(key: const ValueKey('app'), contenu: widget.contenu, progres: widget.progres, ongletInitial: widget.ongletInitial),
      );
}

class Coquille extends StatefulWidget {
  const Coquille({super.key, required this.contenu, required this.progres, this.ongletInitial = 0});
  final Contenu contenu;
  final Progres progres;
  final int ongletInitial;
  @override
  State<Coquille> createState() => _CoquilleState();
}

class _CoquilleState extends State<Coquille> {
  final _pages = GlobalKey();
  late int onglet = widget.progres.visite ? 0 : widget.ongletInitial;
  late bool visite = widget.progres.visite;

  @override
  void initState() {
    super.initState();
    widget.progres.addListener(_visiteDemandee);
  }

  @override
  void dispose() {
    widget.progres.removeListener(_visiteDemandee);
    super.dispose();
  }

  /// « Revoir le tutoriel » (espace Parents) relance la visite, qui part de l'accueil.
  void _visiteDemandee() {
    if (widget.progres.visite == visite) return;
    setState(() {
      visite = widget.progres.visite;
      if (visite) onglet = 0;
    });
  }

  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(child: ExcludeSemantics(excluding: visite, child: HabillageFete(progres: widget.progres, enfant: Builder(builder: _application)))),
        if (visite) Positioned.fill(child: VisiteGuidee(progres: widget.progres, racine: context, etapes: [for (final e in etapesVisite) if (!Version.horsLigne || e.cible != 'riko-chaque-jour') e], onFini: widget.progres.terminerVisite)),
      ]);

  Widget _application(BuildContext context) {
    final pages = [
      Accueil(contenu: widget.contenu, progres: widget.progres, allerA: (i) => setState(() => onglet = i)),
      MonEcole(contenu: widget.contenu, progres: widget.progres, visible: onglet == 1 && !visite),
      SalleDeJeux(contenu: widget.contenu, progres: widget.progres, versActivites: () => setState(() => onglet = 1)),
      Classes(contenu: widget.contenu, progres: widget.progres),
      Parents(contenu: widget.contenu, progres: widget.progres),
    ];
    const onglets = [
      ('Accueil', Icons.home_outlined, Icons.home_rounded),
      ('Mon école', Icons.map_outlined, Icons.map_rounded),
      ('Jeux', Icons.sports_esports_outlined, Icons.sports_esports_rounded),
      ('Ma classe', Icons.school_outlined, Icons.school_rounded),
      ('Parents', Icons.family_restroom_outlined, Icons.family_restroom_rounded),
    ];
    final couche = tabletteCouchee(context);
    void aller(int i) => setState(() => onglet = i);
    final ecran = SafeArea(
      key: _pages, // tourner la tablette ne recharge pas les pages
      bottom: false,
      child: IndexedStack(index: onglet, children: [for (final (i, page) in pages.indexed) TickerMode(enabled: i == onglet, child: i == 0 || i == 3 ? FondFete(progres: widget.progres, child: page) : page)]),
    );
    return Scaffold(
      // tablette couchée : le menu est à gauche, pour garder toute la hauteur
      body: couche
          ? Row(children: [
              NavigationRail(
                backgroundColor: Colors.white,
                indicatorColor: Theme.of(context).navigationBarTheme.indicatorColor,
                minWidth: 104,
                groupAlignment: 0,
                labelType: NavigationRailLabelType.all,
                selectedLabelTextStyle: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 13, color: Couleurs.orange),
                unselectedLabelTextStyle: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 13, color: Couleurs.encre),
                selectedIndex: onglet,
                onDestinationSelected: aller,
                destinations: [
                  for (final (i, (nom, icone, choisie)) in onglets.indexed)
                    NavigationRailDestination(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      icon: Icon(icone, key: Key('onglet-$i'), size: 30),
                      selectedIcon: Icon(choisie, key: Key('onglet-$i'), size: 30, color: Couleurs.orange),
                      label: Text(nom),
                    ),
                ],
              ),
              Expanded(child: ecran),
            ])
          : ecran,
      bottomNavigationBar: couche
          ? null
          : NavigationBar(
              selectedIndex: onglet,
              onDestinationSelected: aller,
              destinations: [
                for (final (i, (nom, icone, choisie)) in onglets.indexed)
                  NavigationDestination(key: Key('onglet-$i'), icon: Icon(icone), selectedIcon: Icon(choisie, color: Couleurs.orange), label: nom),
              ],
            ),
    );
  }
}

/// L'animation de début : Renardeau arrive en sautant, dit bonjour, et
/// l'application s'ouvre. Un appui passe tout de suite à la suite.
class Ouverture extends StatefulWidget {
  const Ouverture({super.key, required this.onFini});
  final VoidCallback onFini;
  @override
  State<Ouverture> createState() => _OuvertureState();
}

class _OuvertureState extends State<Ouverture> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 3200));
  bool _fini = false;

  @override
  void initState() {
    super.initState();
    Voix.instance.direClip('intro');
    _c.forward().whenComplete(_finir);
  }

  void _finir() {
    if (_fini || !mounted) return;
    _fini = true;
    widget.onFini();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final saut = CurvedAnimation(parent: _c, curve: const Interval(0, .38, curve: Curves.elasticOut));
    final titre = CurvedAnimation(parent: _c, curve: const Interval(.25, .5, curve: Curves.easeOutBack));
    final bascule = CurvedAnimation(parent: _c, curve: const Interval(.4, .75, curve: Curves.easeInOut));
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: _finir,
      child: Scaffold(
        backgroundColor: Couleurs.creme,
        body: Center(
          child: AnimatedBuilder(
            animation: _c,
            builder: (context, _) => Column(mainAxisSize: MainAxisSize.min, children: [
              Transform.translate(
                offset: Offset(0, 260 * (1 - saut.value)),
                child: Transform.rotate(
                  angle: .12 * (bascule.value < .5 ? bascule.value : 1 - bascule.value) * 2,
                  child: Transform.scale(scale: .4 + .6 * saut.value.clamp(0, 1.2), child: Image.asset('assets/renardeau/renardeau-eleve-marche.webp', height: 260)),
                ),
              ),
              const SizedBox(height: 18),
              Opacity(
                opacity: titre.value.clamp(0, 1),
                child: Transform.scale(
                  scale: .6 + .4 * titre.value,
                  child: const Text("L'école de Riko", style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 40, color: Couleurs.orange)),
                ),
              ),
              Opacity(
                opacity: titre.value.clamp(0, 1),
                child: const Text("J'apprends en jouant !", style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.encre)),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
