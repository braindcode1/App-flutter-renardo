import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';
import 'package:webview_flutter_wkwebview/webview_flutter_wkwebview.dart';

import '../jeux/serveur.dart';

/// Pilote d'une scène three.js servie par l'application (scène de Renardeau, circuit des jeux) : les commandes
/// `window.<objet>.<commande>(…)` envoyées avant que la scène soit prête sont gardées puis rejouées dans l'ordre.
class ControleurScene {
  ControleurScene(this.objet);

  /// Nom de l'objet JavaScript qui reçoit les commandes (`window.renardeau`, `window.circuit`).
  final String objet;
  WebViewController? _web;
  bool _pret = false, _dort = false;
  final _attente = <String>[];

  /// Toutes les commandes demandées (pour les tests, où la scène n'est pas lancée).
  @visibleForTesting
  final journal = <String>[];

  bool get pret => _pret;

  @protected
  void envoyer(String commande, List<Object?> args) {
    final js = 'window.$objet.$commande(${args.map(jsonEncode).join(',')})';
    journal.add(js);
    if (_pret && _web != null) {
      _web!.runJavaScript(js).catchError((Object _) {});
    } else {
      _attente.add(js);
    }
  }

  /// Une scène qui n'est plus à l'écran (autre onglet, page posée dessus) s'arrête de dessiner : toute la puissance du
  /// téléphone va à celle que l'enfant regarde. `window.dormir` est dans jeux-src/commun.js.
  void _veille(bool dort) {
    if (dort == _dort) return;
    _dort = dort;
    if (_pret) _direVeille();
  }

  void _direVeille() => _web?.runJavaScript('window.dormir && window.dormir($_dort)').catchError((Object _) {});

  void _brancher(WebViewController web) {
    _web = web;
    _pret = true;
    if (_dort) _direVeille();
    for (final js in _attente) {
      web.runJavaScript(js).catchError((Object _) {});
    }
    _attente.clear();
  }

  void _debrancher() {
    _web = null;
    _pret = false;
  }
}

/// Une scène three.js dans une seule WebView persistante, servie par le serveur local de l'application. Tant que la
/// scène charge, [chargement] est affiché ; si WebGL ou la page échouent (ou dans les tests), [repli] la remplace.
/// Messages de la page (canal « Renardeau ») : `pret` et `erreur` sont gérés ici, les autres vont à [onMessage].
class SceneWeb extends StatefulWidget {
  const SceneWeb({super.key, required this.controleur, required this.adresse, required this.repli, this.chargement, this.onMessage, this.delai = const Duration(seconds: 20)});
  final ControleurScene controleur;
  final Uri Function(ServeurJeux serveur) adresse;
  final Widget repli;
  final Widget? chargement;
  final void Function(Map<String, dynamic> message)? onMessage;

  /// Sans réponse de la page passé ce délai, le repli est affiché.
  final Duration delai;

  /// Coupé dans les tests (pas de WebView) : le repli est affiché.
  static bool actif = true;

  /// Captures de la fiche du store (tool/store_test.dart) : l'image de la scène, rendue dans un vrai navigateur, prend
  /// la place de la WebView, absente des tests. Toujours null dans l'application.
  static Widget Function(String scene)? rendu;

  @override
  State<SceneWeb> createState() => _SceneWebState();
}

class _SceneWebState extends State<SceneWeb> {
  WebViewController? web;
  bool pret = false, erreur = !SceneWeb.actif;
  Timer? _delai;

  @override
  void initState() {
    super.initState();
    if (SceneWeb.actif) unawaited(_lancer());
  }

  /// Flutter coupe les animations (TickerMode) d'une page entièrement couverte par une autre et des onglets cachés.
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    widget.controleur._veille(!TickerMode.valuesOf(context).enabled);
  }

  /// Le son des scènes est à nous (assets/voix, assets/musique) : Riko peut parler sans attendre que l'enfant touche l'écran.
  static PlatformWebViewControllerCreationParams parametres() => WebViewPlatform.instance is WebKitWebViewPlatform
      ? WebKitWebViewControllerCreationParams(allowsInlineMediaPlayback: true, mediaTypesRequiringUserAction: const {})
      : const PlatformWebViewControllerCreationParams();

  Future<void> _lancer() async {
    try {
      final serveur = await ServeurJeux.partage();
      final c = WebViewController.fromPlatformCreationParams(parametres())
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(Colors.transparent)
        ..addJavaScriptChannel('Renardeau', onMessageReceived: (m) => _recevoir(m.message))
        // la scène ne quitte jamais l'application : toute autre adresse est refusée
        ..setNavigationDelegate(NavigationDelegate(onNavigationRequest: (r) => r.url.startsWith('http://127.0.0.1:') ? NavigationDecision.navigate : NavigationDecision.prevent));
      if (c.platform case final AndroidWebViewController a) await a.setMediaPlaybackRequiresUserGesture(false);
      await c.loadRequest(widget.adresse(serveur));
      if (!mounted) return;
      setState(() => web = c);
      _delai = Timer(widget.delai, _echec);
    } catch (_) {
      _echec();
    }
  }

  void _echec() {
    if (mounted && !pret) setState(() => erreur = true);
  }

  void _recevoir(String message) {
    final Map<String, dynamic> m;
    try {
      m = jsonDecode(message) as Map<String, dynamic>;
    } catch (_) {
      return;
    }
    if (!mounted) return;
    switch (m['type']) {
      case 'pret':
        _delai?.cancel();
        widget.controleur._brancher(web!);
        setState(() => pret = true);
      case 'erreur':
        _delai?.cancel();
        widget.controleur._debrancher();
        setState(() {
          pret = false;
          erreur = true;
        });
    }
    widget.onMessage?.call(m);
  }

  @override
  void dispose() {
    _delai?.cancel();
    widget.controleur._debrancher();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Stack(fit: StackFit.expand, children: [
        if (web != null && !erreur) WebViewWidget(controller: web!),
        if (erreur) SceneWeb.rendu?.call(widget.controleur.objet) ?? widget.repli else if (!pret) widget.chargement ?? widget.repli,
      ]);
}
