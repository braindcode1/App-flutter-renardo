import 'dart:async';

import 'package:flutter/material.dart';

import '../data/controle_parental.dart';
import '../data/progres.dart';
import 'limite_temps.dart';
import 'voix.dart';

/// Compte le temps d'usage réel (application au premier plan) et pose l'écran « temps terminé » par-dessus les
/// écrans quand la limite est atteinte. Cet écran est une route à part entière : il bloque le retour arrière, et le
/// clavier parent s'ouvre au-dessus de lui. Quand un adulte lève la limite, la route est retirée.
class ControleOverlay extends StatefulWidget {
  const ControleOverlay({super.key, required this.progres, required this.navigatorKey, required this.child});
  final Progres progres;
  final GlobalKey<NavigatorState> navigatorKey;
  final Widget child;
  @override
  State<ControleOverlay> createState() => _ControleOverlayState();
}

class _ControleOverlayState extends State<ControleOverlay> with WidgetsBindingObserver {
  DateTime? _debut;
  Timer? _minuteur;
  Route<void>? _verrou;
  bool _prevenu = false;

  ControleParental get _c => ControleParental(widget.progres);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    widget.progres.addListener(_verifier);
    _debut = DateTime.now();
    _minuteur = Timer.periodic(const Duration(seconds: 15), (_) => _battre());
    WidgetsBinding.instance.addPostFrameCallback((_) => _verifier());
  }

  @override
  void dispose() {
    _minuteur?.cancel();
    widget.progres.removeListener(_verifier);
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  /// Ajoute le temps écoulé depuis le dernier passage, puis vérifie la limite.
  Future<void> _battre() async {
    final d = _debut;
    if (d != null) {
      final maintenant = DateTime.now();
      _debut = maintenant; // avant l'attente : si l'application passe en arrière-plan ici, _debut doit rester nul
      await _c.ajouterTemps(maintenant.difference(d).inSeconds);
    }
    if (!mounted) return;
    _verifier();
    _prevenir();
  }

  /// Deux minutes avant la fin, l'enfant est prévenu, une fois : il peut finir ce qu'il fait.
  void _prevenir() {
    final reste = _c.resteSec;
    if (reste == null || reste > 120) {
      _prevenu = false;
      return;
    }
    final ecran = widget.navigatorKey.currentContext;
    if (_prevenu || reste <= 0 || ecran == null) return;
    _prevenu = true;
    ScaffoldMessenger.maybeOf(ecran)?.showSnackBar(
      const SnackBar(duration: Duration(seconds: 8), content: Text('Encore deux minutes avec Renardeau : finis ce que tu fais !')),
    );
  }

  /// Pose ou retire l'écran « temps terminé » selon la limite.
  void _verifier() {
    final navigateur = widget.navigatorKey.currentState;
    if (navigateur == null) return;
    final bloque = _c.limiteAtteinte;
    if (bloque && _verrou == null) {
      final route = PageRouteBuilder<void>(
        opaque: true,
        pageBuilder: (context, animation, secondaire) => PopScope(
          canPop: false,
          child: EcranLimite(progres: widget.progres),
        ),
      );
      _verrou = route;
      // la vidéo, le jeu ou la leçon en cours se ferment : rien ne continue à parler derrière l'écran
      navigateur.popUntil((r) => r.isFirst);
      Voix.instance.arreter();
      Musique.instance.arreter();
      navigateur.push(route);
    } else if (!bloque && _verrou != null) {
      final route = _verrou!;
      _verrou = null;
      navigateur.removeRoute(route);
      if (widget.progres.musique) Musique.instance.jouer();
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _debut ??= DateTime.now();
      _verifier(); // le lendemain, l'écran « temps terminé » part tout de suite
    } else if (_debut != null) {
      final d = _debut!;
      _debut = null;
      _c.ajouterTemps(DateTime.now().difference(d).inSeconds);
    }
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
