import 'package:flutter/material.dart';

import '../data/accessoires.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../jeux/serveur.dart';
import 'anim.dart';
import 'communs.dart';
import 'scene_web.dart';
import 'voix.dart';

/// Une scène où Renardeau parle : ses gestes et ses lèvres suivent la voix de l'application.
mixin RenardeauQuiParle on ControleurScene {
  /// Renardeau parle pendant [secondes] (gestes de parole au hasard), puis revient au repos. Ses lèvres suivent la
  /// piste [bouche] d'un enregistrement (voir [Voix.bouche]) dont [depuis] secondes sont déjà passées ; sans
  /// piste, elles font des syllabes.
  void parler(double secondes, {String? bouche, double depuis = 0}) => envoyer('parler', [
        double.parse(secondes.toStringAsFixed(2)),
        {'bouche': ?bouche, 'debut': DateTime.now().millisecondsSinceEpoch - (depuis * 1000).round()},
      ]);

  /// Piste d'une seule image, bouche fermée.
  static const _fermee = 'D';

  /// Lit [texte] avec la voix de l'application pendant que Renardeau parle. Renvoie la durée de la lecture en
  /// secondes : celle de l'enregistrement si elle est connue, sinon une estimation.
  Future<double> lire(String texte, {String? clip}) async {
    final duree = Voix.estimation(texte);
    parler(duree, bouche: _fermee); // les gestes partent tout de suite, les lèvres attendent la voix
    await Voix.instance.dire(texte, clip: clip);
    final reelle = await _suivreLaVoix();
    if (reelle == null) parler(duree);
    return reelle ?? duree;
  }

  /// Après une pause : Renardeau reprend la parole où la voix en est ; [reste] secondes si elle ne le dit pas.
  Future<void> reprendre(double reste) async {
    if (await _suivreLaVoix() == null) parler(reste);
  }

  /// Cale les gestes et les lèvres sur l'enregistrement en cours. Renvoie sa durée, ou null (silence).
  Future<double?> _suivreLaVoix() async {
    final d = await Voix.instance.duree();
    if (d == null || d <= Duration.zero) return null;
    final depuis = (await Voix.instance.position() ?? Duration.zero).inMilliseconds / 1000, duree = d.inMilliseconds / 1000;
    parler(duree - depuis, bouche: Voix.instance.bouche, depuis: depuis);
    return duree;
  }

  /// Le geste par lequel il montre ce dont il parle, un geste de parole sur deux ; null : aucun.
  void presenter(String? geste) => envoyer('presenter', [geste]);
}

/// Pilote de la scène 3D de Renardeau (jeux-src/scene-renardeau.js). Les commandes envoyées avant que la scène
/// soit prête sont gardées puis rejouées dans l'ordre : on peut appeler [jouer] ou [parler] tout de suite.
class ControleurRenardeau extends ControleurScene with RenardeauQuiParle {
  ControleurRenardeau() : super('renardeau');

  /// Joue une animation d'origine du modèle ou un geste ajouté ; [boucle] null : la scène choisit (repos et parole en boucle).
  void jouer(String animation, {bool? boucle}) => envoyer('jouer', [animation, {'boucle': ?boucle}]);

  bool _raconte = false;

  /// Renardeau dit tout ce que la voix de l'application lit, d'où que vienne la lecture (voir [Renardeau3D.suitVoix]).
  Future<void> suivre() async {
    final v = Voix.instance, texte = v.enCours;
    if (texte == null || v.enPause) {
      if (_raconte) jouer('Idle_11');
      _raconte = false;
      return;
    }
    _raconte = true;
    if (!v.sonne) return parler(Voix.estimation(texte), bouche: RenardeauQuiParle._fermee);
    if (await _suivreLaVoix() == null && v.enCours == texte) parler(Voix.estimation(texte));
  }

  /// Bravo (réponse juste) ou encouragement, joué une seule fois.
  void reagir(bool juste) => envoyer('reagir', [juste]);

  /// Renardeau tourne la tête vers le doigt : [x] et [y] de -1 à 1 depuis le centre (droite et haut positifs).
  /// Sans effet tant que la scène n'est pas prête (un ancien geste n'est jamais rejoué).
  void regarder(double x, double y) {
    if (pret) envoyer('regarder', [double.parse(x.toStringAsFixed(2)), double.parse(y.toStringAsFixed(2))]);
  }

  /// L'enfant touche Renardeau : sa queue remue et, au repos, il répond par un geste.
  void toucher() {
    if (pret) envoyer('toucher', []);
  }

  /// Change la tenue de l'élève [e] sans recharger la scène.
  void habiller(Eleve e, Tenue t) => envoyer('habiller', [
        {'cheveux': _hex(t.teinte(e)), 'pull': _hex(pulls[t.pull].couleur), 'tenue': '/3d/tenue/pull-${t.pull}.webp', 'lunettes': t.lunettes, 'porte': {for (final a in t.accessoires.entries) '${a.key}_${a.value.id}': _hex(encres[a.value.encre].couleur)}},
      ]);

  /// L'école en images animées autour de lui (jeux-src/demo.js) ; null : rien. Sans scène 3D, il ne se passe rien.
  void demo(String? nom) => envoyer('demo', [nom]);

  static String _hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';

  /// Fond de la scène : une couleur et/ou l'illustration d'une leçon (assets/images/…), floutée.
  void fond({Color? couleur, String? image}) => envoyer('fond', [
        {'couleur': couleur == null ? null : _hex(couleur), 'image': ServeurJeux.adresseFond(image)},
      ]);
}

/// Renardeau en 3D dans une seule WebView persistante : le modèle officiel est chargé une fois, puis les
/// animations s'enchaînent en fondu. Tant que la scène charge, ou si WebGL ou le modèle échouent, l'image
/// officielle 2D ([pose2d]) est affichée à sa place.
class SceneRenardeau extends StatelessWidget {
  const SceneRenardeau({super.key, required this.controleur, this.pose2d = 'eleve-marche', this.plein = false, this.entree = false, this.hauteur2d, this.perso});

  /// Le personnage à montrer (prof de la matière) ; null : le guide choisi par l'enfant.
  final String? perso;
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
  Widget build(BuildContext context) => ValueListenableBuilder(valueListenable: Equipe.guide, builder: (context, guide, _) => _SuitLaTenue(perso: perso ?? guide, controleur: controleur, child: ValueListenableBuilder(valueListenable: Equipe.classeAvatar, builder: (context, classe, _) => _scene(guide, classe))));

  Widget _scene(String guide, num classe) => _SuitLeDoigt(
        controleur: controleur,
        child: SceneWeb(
          key: ValueKey(Equipe.de(perso ?? guide) is Eleve ? "${perso ?? guide}-$classe" : perso ?? guide), // un autre personnage : une nouvelle scène
          controleur: controleur,
          adresse: (serveur) => serveur.adresseScene(cadre: plein ? 'plein' : 'boite', entree: entree, perso: perso ?? guide),
          repli: LayoutBuilder(
            builder: (context, c) => Center(child: Flotte(child: Renardeau(pose2d, perso: perso, hauteur: hauteur2d ?? c.maxHeight * (plein ? .62 : .95)))),
          ),
        ),
      );
}

/// Observe le doigt sans prendre le geste (les boutons et le défilement marchent comme avant) : Renardeau le suit
/// du regard, et réagit à une touche brève et immobile.
class _SuitLeDoigt extends StatefulWidget {
  const _SuitLeDoigt({required this.controleur, required this.child});
  final ControleurRenardeau controleur;
  final Widget child;
  @override
  State<_SuitLeDoigt> createState() => _SuitLeDoigtState();
}

class _SuitLeDoigtState extends State<_SuitLeDoigt> {
  Offset? _debut;
  Duration _pose = Duration.zero, _dernier = Duration.zero;

  void _regarder(PointerEvent e) {
    final t = context.size;
    if (t == null || t.isEmpty) return;
    _dernier = e.timeStamp;
    widget.controleur.regarder((e.localPosition.dx / t.width * 2 - 1).clamp(-1.0, 1.0), (1 - e.localPosition.dy / t.height * 2).clamp(-1.0, 1.0));
  }

  @override
  Widget build(BuildContext context) => Listener(
        onPointerDown: (e) {
          _debut = e.position;
          _pose = e.timeStamp;
          _regarder(e);
        },
        // au plus une quinzaine de messages par seconde vers la scène
        onPointerMove: (e) {
          if (e.timeStamp - _dernier > const Duration(milliseconds: 65)) _regarder(e);
        },
        onPointerUp: (e) {
          final d = _debut;
          if (d != null && (e.position - d).distance < 18 && e.timeStamp - _pose < const Duration(milliseconds: 500)) widget.controleur.toucher();
          _debut = null;
        },
        onPointerCancel: (_) => _debut = null,
        child: widget.child,
      );
}

/// Quand l'enfant change la tenue de l'élève montré, la scène le rhabille en direct.
class _SuitLaTenue extends StatefulWidget {
  const _SuitLaTenue({required this.perso, required this.controleur, required this.child});
  final String perso;
  final ControleurRenardeau controleur;
  final Widget child;

  @override
  State<_SuitLaTenue> createState() => _SuitLaTenueState();
}

class _SuitLaTenueState extends State<_SuitLaTenue> {
  late String _vue = Equipe.apparence(widget.perso);

  @override
  void initState() {
    super.initState();
    Equipe.tenues.addListener(_habiller);
  }

  @override
  void didUpdateWidget(_SuitLaTenue ancien) {
    super.didUpdateWidget(ancien);
    if (ancien.perso != widget.perso) _vue = Equipe.apparence(widget.perso);
  }

  @override
  void dispose() {
    Equipe.tenues.removeListener(_habiller);
    super.dispose();
  }

  void _habiller() {
    final p = Equipe.de(widget.perso), vue = Equipe.apparence(widget.perso);
    if (p is! Eleve || vue == _vue) return;
    _vue = vue;
    widget.controleur.habiller(p, Equipe.tenue(p));
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
