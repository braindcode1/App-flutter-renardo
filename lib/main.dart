import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'app/theme.dart';
import 'data/contenu.dart';
import 'data/progres.dart';
import 'ecrans/accueil.dart';
import 'ecrans/classes.dart';
import 'ecrans/jeux.dart';
import 'ecrans/livre.dart';
import 'ecrans/onboarding.dart';
import 'ecrans/parents.dart';
import 'widgets/voix.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // tenu debout : une seule mise en page, plus simple pour un enfant
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  final contenu = await Contenu.charger();
  final progres = await Progres.charger();
  runApp(RenardeauApp(contenu: contenu, progres: progres));
}

class RenardeauApp extends StatelessWidget {
  const RenardeauApp({super.key, required this.contenu, required this.progres, this.ongletInitial = 0});
  final Contenu contenu;
  final Progres progres;
  final int ongletInitial;

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Renardeau',
        debugShowCheckedModeBanner: false,
        theme: themeRenardeau(),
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
  late int etape = widget.progres.accueilVu ? 2 : 0;

  /// L'animation d'ouverture (coupée dans les tests, comme la voix).
  bool ouverture = Voix.disponible;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    if (widget.progres.musique) Musique.instance.jouer();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  /// Plus de son quand l'application n'est plus à l'écran.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (widget.progres.musique) Musique.instance.jouer();
    } else {
      Musique.instance.arreter();
      Voix.instance.arreter();
    }
  }


  @override
  Widget build(BuildContext context) => AnimatedSwitcher(
        duration: const Duration(milliseconds: 350),
        child: ouverture
            ? Ouverture(key: const ValueKey('ouverture'), onFini: () => setState(() => ouverture = false))
            : switch (etape) {
          0 => Parcours(key: const ValueKey('presentation'), pages: pagesPresentation, progres: widget.progres, demanderSurnom: true, onFini: () => setState(() => etape = 1)),
          1 => Parcours(
              key: const ValueKey('tutoriel'),
              pages: pagesTutoriel,
              progres: widget.progres,
              onFini: () async {
                await widget.progres.marquerAccueilVu();
                if (mounted) setState(() => etape = 2);
              },
            ),
          _ => Coquille(key: const ValueKey('app'), contenu: widget.contenu, progres: widget.progres, ongletInitial: widget.ongletInitial),
        },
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
  late int onglet = widget.ongletInitial;

  @override
  Widget build(BuildContext context) {
    final pages = [
      Accueil(contenu: widget.contenu, progres: widget.progres, allerA: (i) => setState(() => onglet = i)),
      Livre(contenu: widget.contenu, progres: widget.progres),
      SalleDeJeux(contenu: widget.contenu, progres: widget.progres, versActivites: () => setState(() => onglet = 1)),
      const Classes(),
      Parents(contenu: widget.contenu, progres: widget.progres),
    ];
    return Scaffold(
      body: SafeArea(bottom: false, child: IndexedStack(index: onglet, children: pages)),
      bottomNavigationBar: NavigationBar(
        selectedIndex: onglet,
        onDestinationSelected: (i) => setState(() => onglet = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home_rounded, color: Couleurs.orange), label: 'Accueil'),
          NavigationDestination(icon: Icon(Icons.auto_stories_outlined), selectedIcon: Icon(Icons.auto_stories_rounded, color: Couleurs.orange), label: "L'IA"),
          NavigationDestination(icon: Icon(Icons.sports_esports_outlined), selectedIcon: Icon(Icons.sports_esports_rounded, color: Couleurs.orange), label: 'Jeux'),
          NavigationDestination(icon: Icon(Icons.school_outlined), selectedIcon: Icon(Icons.school_rounded, color: Couleurs.orange), label: 'Ma classe'),
          NavigationDestination(icon: Icon(Icons.family_restroom_outlined), selectedIcon: Icon(Icons.family_restroom_rounded, color: Couleurs.orange), label: 'Parents'),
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
    Voix.instance.direClip('intro', secours: "Coucou ! C'est moi, Renardeau. On y va ?");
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
                  child: const Text('Renardeau', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 46, color: Couleurs.orange)),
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
