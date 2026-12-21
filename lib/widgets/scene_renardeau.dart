import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../jeux/serveur.dart';
import 'anim.dart';
import 'communs.dart';
import 'voix.dart';

/// Pilote commun des scènes three.js pilotées par l'application (`window.<objet>.<commande>(…)` dans la page). Les
/// commandes envoyées avant que la scène soit prête sont gardées puis rejouées dans l'ordre.
class ControleurScene {
  ControleurScene(this.objet);

  /// Objet JavaScript de la page qui reçoit les commandes (`renardeau`, `carte`).
  final String objet;
  WebViewController? _web;
  bool _pret = false;
  final _attente = <String>[];

  /// Toutes les commandes demandées (pour les tests, où la scène n'est pas lancée).
  @visibleForTesting
  final journal = <String>[];

  /// Renardeau parle pendant [secondes] (gestes de parole au hasard), puis revient au repos.
  void parler(double secondes) => envoyer('parler', [double.parse(secondes.toStringAsFixed(2))]);

  /// Lit [texte] avec la voix de l'application pendant que Renardeau parle. Renvoie la durée de la lecture en
  /// secondes : celle de l'enregistrement si elle est connue, sinon une estimation.
  Future<double> lire(String texte, {String? clip}) async {
    var duree = Voix.estimation(texte);
    parler(duree);
    await Voix.instance.dire(texte, clip: clip);
    final reelle = await Voix.instance.duree();
    if (reelle != null && reelle > Duration.zero) {
      duree = reelle.inMilliseconds / 1000;
      parler(duree);
    }
    return duree;
  }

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

  void _brancher(WebViewController web) {
    _web = web;
    _pret = true;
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

/// Pilote de la scène 3D de Renardeau (jeux-src/scene-renardeau.js) : on peut appeler [jouer] ou [parler] tout de suite.
class ControleurRenardeau extends ControleurScene {
  ControleurRenardeau() : super('renardeau');

  /// Joue une animation d'origine du modèle ; [boucle] null : la scène choisit (repos et parole en boucle).
  void jouer(String animation, {bool? boucle}) => envoyer('jouer', [animation, {'boucle': ?boucle}]);

  /// Bravo (réponse juste) ou encouragement, joué une seule fois.
  void reagir(bool juste) => envoyer('reagir', [juste]);

  /// Fond de la scène : une couleur et/ou l'illustration d'une leçon (assets/images/…), floutée.
  void fond({Color? couleur, String? image}) => envoyer('fond', [
        {'couleur': couleur == null ? null : '#${(couleur.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}', 'image': ServeurJeux.adresseFond(image)},
      ]);
}

/// Une scène three.js dans une seule WebView persistante, servie par le serveur local. Tant qu'elle charge, ou si
/// WebGL, la page ou les modèles échouent, [repli] est affiché à sa place. Les messages de la page (canal
/// « Renardeau ») sont passés à [surMessage] ; `pret` branche le contrôleur.
class SceneWeb extends StatefulWidget {
  const SceneWeb({super.key, required this.controleur, required this.adresse, required this.repli, this.surMessage});
  final ControleurScene controleur;
  final Uri Function(ServeurJeux serveur) adresse;
  final Widget repli;
  final void Function(Map<String, dynamic> message)? surMessage;

  /// Coupé dans les tests (pas de WebView) : le repli est affiché.
  static bool actif = true;

  @override
  State<SceneWeb> createState() => _SceneWebState();
}

class _SceneWebState extends State<SceneWeb> {
  WebViewController? web;
  bool pret = false, erreur = false;
  Timer? _delai;

  @override
  void initState() {
    super.initState();
    if (SceneWeb.actif) _lancer();
  }

  Future<void> _lancer() async {
    try {
      final serveur = await ServeurJeux.partage();
      final c = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(Colors.transparent)
        ..addJavaScriptChannel('Renardeau', onMessageReceived: (m) => _recevoir(m.message))
        // la scène ne quitte jamais l'application : toute autre adresse est refusée
        ..setNavigationDelegate(NavigationDelegate(onNavigationRequest: (r) => r.url.startsWith('http://127.0.0.1:') ? NavigationDecision.navigate : NavigationDecision.prevent));
      await c.loadRequest(widget.adresse(serveur));
      if (!mounted) return;
      setState(() => web = c);
      // pas de réponse de la scène : on garde le repli
      _delai = Timer(const Duration(seconds: 25), () => _echec());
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
    widget.surMessage?.call(m);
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
        if (!pret) widget.repli,
      ]);
}

/// Renardeau en 3D dans une seule WebView persistante : le modèle officiel est chargé une fois, puis les
/// animations s'enchaînent en fondu. Tant que la scène charge, ou si WebGL ou le modèle échouent, l'image
/// officielle 2D ([pose2d]) est affichée à sa place.
class SceneRenardeau extends StatelessWidget {
  const SceneRenardeau({super.key, required this.controleur, this.pose2d = 'eleve-marche', this.plein = false, this.entree = false, this.hauteur2d});
  final ControleurRenardeau controleur;
  final String pose2d;

  /// Plein écran (place gardée pour les boutons) plutôt qu'un encadré.
  final bool plein;

  /// Renardeau arrive en marchant puis fait coucou.
  final bool entree;

  /// Hauteur de l'image 2D de repli (par défaut : toute la place disponible).
  final double? hauteur2d;

  /// Coupé dans les tests (pas de WebView) : l'image 2D est affichée.
  static bool get actif => SceneWeb.actif;
  static set actif(bool v) => SceneWeb.actif = v;

  @override
  Widget build(BuildContext context) => SceneWeb(
        controleur: controleur,
        adresse: (serveur) => serveur.adresseScene(cadre: plein ? 'plein' : 'boite', entree: entree),
        repli: LayoutBuilder(
          builder: (context, c) => Center(child: Flotte(child: Renardeau(pose2d, hauteur: hauteur2d ?? c.maxHeight * (plein ? .62 : .95)))),
        ),
      );
}
