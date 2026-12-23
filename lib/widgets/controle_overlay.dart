import 'dart:async';

import 'package:flutter/material.dart';

import '../data/controle_parental.dart';
import '../data/progres.dart';
import 'limite_temps.dart';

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
      await _c.ajouterTemps(maintenant.difference(d).inSeconds);
      _debut = maintenant;
    }
    _verifier();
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
      navigateur.push(route);
    } else if (!bloque && _verrou != null) {
      final route = _verrou!;
      _verrou = null;
      navigateur.removeRoute(route);
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _debut ??= DateTime.now();
    } else if (_debut != null) {
      final d = _debut!;
      _debut = null;
      _c.ajouterTemps(DateTime.now().difference(d).inSeconds);
    }
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
