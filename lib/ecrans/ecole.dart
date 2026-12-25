import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/ecole.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/carte_ecole.dart';
import '../widgets/defi_du_jour.dart';
import '../widgets/communs.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/scene_web.dart';
import '../widgets/voix.dart';
import 'livre.dart';
import 'explorer_ecole.dart';

/// Ce que Renardeau dit en présentant son école (clip → phrase).
const phrasesEcole = {
  'ecole-intro': "Bienvenue à l'école de Riko ! Et ici, chaque maison est une classe. Touche une classe pour y entrer avec moi. Et si tu veux, je te fais la visite : touche le petit drapeau !",
  'ecole-visite': "C'est parti pour la visite ! Suis-moi, je te montre toutes mes classes.",
  'ecole-fin': "Et voilà, tu connais toute mon école ! Alors, par quelle classe on commence ?",
};

/// « Mon école » : la carte 3D du village scolaire, une salle de classe par matière, avec les résultats de
/// chaque classe. Toucher une salle : Renardeau y marche, la présente, et sa feuille s'ouvre en bas. Si la 3D
/// n'est pas disponible (ou pendant son chargement), une grille de cartes 2D donne les mêmes salles : les leçons
/// restent toujours accessibles.
///
/// Renardeau présente son école à la première ouverture ; le petit drapeau lance la visite, classe par classe. Tout ce
/// qu'il dit ici est enregistré ([phrasesEcole], et `salle-<id>` pour chaque classe).
class MonEcole extends StatefulWidget {
  const MonEcole({super.key, required this.contenu, required this.progres, this.visible = false});
  final Contenu contenu;
  final Progres progres;

  /// L'onglet est à l'écran : Renardeau accueille l'enfant la première fois, et se tait quand on s'en va.
  final bool visible;

  @override
  State<MonEcole> createState() => _MonEcoleState();
}

class _MonEcoleState extends State<MonEcole> {
  final carte = ControleurCarte();
  bool liste = false;

  /// La visite guidée : la classe présentée ; -1 : le mot de départ ; null : pas de visite.
  int? etape;

  /// Une phrase suivie d'une attente est en cours ; un nouveau numéro annule ce qui devait suivre.
  int _tour = 0;
  bool _parle = false;
  Timer? _minuteur;
  Completer<void>? _arrivee;

  List<Salle> get salles => widget.contenu.salles;

  @override
  void initState() {
    super.initState();
    widget.progres.addListener(_maj);
    _maj();
    if (widget.visible) _accueillir();
  }

  @override
  void didUpdateWidget(MonEcole ancien) {
    super.didUpdateWidget(ancien);
    if (widget.visible == ancien.visible) return;
    if (widget.visible) {
      _accueillir();
    } else if (_parle || etape != null) {
      _arreter();
    }
  }

  @override
  void dispose() {
    widget.progres.removeListener(_maj);
    _tour++;
    _minuteur?.cancel();
    super.dispose();
  }

  void _maj() => carte.maj(widget.contenu, widget.progres);

  void _message(Map<String, dynamic> m) {
    if (m['type'] == 'arrivee') {
      final a = _arrivee;
      if (a != null && !a.isCompleted) a.complete();
      return;
    }
    if (m['type'] != 'salle') return;
    final salle = salles.where((s) => s.id == m['id']).firstOrNull;
    if (salle != null) _ouvrir(salle, depuisCarte: true);
  }

  /// Attend [secondes] (ou [avant] si c'est plus tôt). Faux si autre chose a commencé entre-temps.
  Future<bool> _attendre(double secondes, int tour, {Completer<void>? avant}) async {
    if (!mounted || tour != _tour) return false;
    final fini = avant ?? Completer<void>();
    _minuteur?.cancel();
    _minuteur = Timer(Duration(milliseconds: (secondes * 1000).round()), () {
      if (!fini.isCompleted) fini.complete();
    });
    await fini.future;
    return mounted && tour == _tour;
  }

  Future<double> _lire(String texte, String clip) => carte.lire(texte, clip: clip);

  /// Oublie ce qui devait suivre (la voix en cours continue).
  int _nouveauTour() {
    _minuteur?.cancel();
    _parle = false;
    if (etape != null) setState(() => etape = null);
    return ++_tour;
  }

  /// Fin de la visite ou de l'accueil : silence, et toutes les classes à l'écran.
  void _arreter() {
    _tour++;
    _minuteur?.cancel();
    _parle = false;
    etape = null;
    unawaited(Voix.instance.arreter());
    carte.presenter(null);
    carte.parler(0);
    carte.ensemble();
  }

  /// La première fois : Renardeau, en gros plan, souhaite la bienvenue, puis montre toutes ses classes.
  Future<void> _accueillir() async {
    if (widget.progres.ecoleVue || !widget.progres.lectureAuto) return;
    unawaited(widget.progres.marquerEcoleVue());
    final tour = ++_tour;
    _parle = true;
    carte.gros();
    carte.presenter(Animations3D.montrerEnHaut);
    final duree = await _lire(phrasesEcole['ecole-intro']!, 'ecole-intro');
    if (!await _attendre(3.4, tour)) return; // « … chaque maison est une classe »
    carte.ensemble();
    if (!await _attendre(duree - 3.4, tour)) return;
    carte.presenter(null);
    _parle = false;
  }

  /// La visite guidée : il marche de classe en classe et les présente toutes, à partir de la [depuis]-ième.
  Future<void> _visiter({int depuis = -1}) async {
    const gestes = [Animations3D.presenterAGauche, Animations3D.montrerEnHaut, Animations3D.presenterADroite, Animations3D.leverLaMain, Animations3D.idee];
    final tour = ++_tour;
    _minuteur?.cancel();
    _parle = true;
    setState(() {
      liste = false;
      etape = depuis;
    });
    await Voix.instance.arreter();
    if (depuis < 0) {
      carte.gros();
      final duree = await _lire(phrasesEcole['ecole-visite']!, 'ecole-visite');
      if (!await _attendre(duree + .3, tour)) return;
    }
    for (var i = depuis < 0 ? 0 : depuis; i < salles.length; i++) {
      if (!mounted || tour != _tour) return;
      setState(() => etape = i);
      final m = salles[i].matiere;
      carte.presenter(gestes[i % gestes.length]);
      final arrivee = _arrivee = Completer<void>();
      carte.choisir(salles[i].id);
      if (!await _attendre(6, tour, avant: arrivee)) return; // au plus 6 s, même sans carte 3D
      final duree = m.presentation.isEmpty ? 1.5 : await _lire(m.presentation, 'salle-${m.id}');
      if (!await _attendre(duree + .7, tour)) return;
    }
    carte.presenter(null);
    carte.ensemble();
    setState(() => etape = null);
    final duree = await _lire(phrasesEcole['ecole-fin']!, 'ecole-fin');
    if (!await _attendre(duree, tour)) return;
    _parle = false;
  }

  /// Renardeau présente la salle (enregistrement `salle-<id>`), et sa feuille s'ouvre.
  Future<void> _ouvrir(Salle salle, {bool depuisCarte = false}) async {
    final tour = _nouveauTour();
    carte.presenter(null);
    if (!depuisCarte) carte.choisir(salle.id);
    final m = salle.matiere;
    if (m.presentation.isNotEmpty && Voix.instance.enCours != m.presentation) unawaited(_lire(m.presentation, 'salle-${m.id}'));
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: Colors.black12,
      builder: (_) => FeuilleSalle(salle: salle, contenu: widget.contenu, progres: widget.progres),
    );
    if (mounted && tour == _tour) carte.ensemble(); // la feuille fermée : de nouveau toutes les classes
  }

  @override
  Widget build(BuildContext context) {
    final grille = GrilleSalles(contenu: widget.contenu, progres: widget.progres, ouvrir: _ouvrir);
    final e = etape;
    return Stack(fit: StackFit.expand, children: [
      SceneWeb(controleur: carte, adresse: (s) => s.adresseCarte(), repli: grille, onMessage: _message),
      if (liste) grille,
      Positioned(
        top: 10,
        left: 12,
        right: 12,
        child: _Entete(
          contenu: widget.contenu,
          progres: widget.progres,
          liste: liste,
          explorer: () { setState(_arreter); Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranExplorerEcole(contenu: widget.contenu, progres: widget.progres))); },
          visiter: e == null ? _visiter : null,
          basculer: SceneWeb.actif || SceneWeb.rendu != null ? () => setState(() => liste = !liste) : null,
        ),
      ),
      if (e == null)
        Positioned(left: 0, right: 0, bottom: 14, child: Center(child: BoutonDefi(contenu: widget.contenu, progres: widget.progres))),
      if (e != null)
        Positioned(
          left: 12,
          right: 12,
          bottom: 12,
          child: _BandeauVisite(
            salle: e < 0 ? null : salles[e],
            numero: e + 1,
            total: salles.length,
            arreter: () => setState(_arreter),
            entrer: e < 0 ? null : () => _ouvrir(salles[e], depuisCarte: true), // il y est déjà
            suivante: () => _visiter(depuis: e + 1 < salles.length ? e + 1 : 0),
            derniere: e + 1 >= salles.length,
          ),
        ),
    ]);
  }
}

/// Pendant la visite : la classe présentée, ce que Renardeau en dit, et les boutons arrêter, entrer et suivante.
class _BandeauVisite extends StatelessWidget {
  const _BandeauVisite({required this.salle, required this.numero, required this.total, required this.arreter, required this.entrer, required this.suivante, required this.derniere});
  final Salle? salle;
  final int numero, total;
  final VoidCallback arreter, suivante;
  final VoidCallback? entrer;
  final bool derniere;

  @override
  Widget build(BuildContext context) {
    final m = salle?.matiere;
    final couleur = m == null ? Couleurs.orange : couleurHex(m.couleur);
    return Container(
      key: const Key('bandeau-visite'),
      padding: const EdgeInsets.fromLTRB(16, 12, 12, 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: couleur, width: 3),
        boxShadow: const [BoxShadow(color: Color(0x3323324A), blurRadius: 12, offset: Offset(0, 4))],
      ),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(m?.titre ?? 'Suis-moi !', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: couleur))),
          if (salle != null) Text('$numero / $total', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: couleur)),
        ]),
        Text(m?.presentation ?? phrasesEcole['ecole-visite']!, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.3)),
        const SizedBox(height: 8),
        Row(children: [
          _Rond(cle: 'arreter-visite', icone: Icons.stop_rounded, couleur: Couleurs.rouge, aide: 'Arrêter la visite', onTap: arreter),
          const Spacer(),
          if (entrer != null) _Rond(cle: 'entrer-visite', icone: Icons.door_front_door_rounded, couleur: couleur, aide: 'Voir cette classe', onTap: entrer!),
          const Spacer(),
          _Rond(cle: 'classe-suivante', icone: derniere ? Icons.replay_rounded : Icons.arrow_forward_rounded, couleur: Couleurs.vert, aide: derniere ? 'Recommencer la visite' : 'Classe suivante', onTap: suivante),
        ]),
      ]),
    );
  }
}

class _Entete extends StatelessWidget {
  const _Entete({required this.contenu, required this.progres, required this.liste, required this.explorer, this.visiter, this.basculer});
  final Contenu contenu;
  final Progres progres;
  final bool liste;
  final VoidCallback explorer;
  final VoidCallback? visiter, basculer;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final faites = contenu.activites.where((a) => progres.faite(a.num)).length;
          final etoiles = contenu.activites.fold(0, (n, a) => n + progres.etoiles(a.num));
          return Row(children: [
            Expanded(
              child: Semantics(button: true, label: 'Explorer les matières', child: Material(
                color: Colors.white, borderRadius: BorderRadius.circular(22), elevation: 3,
                child: InkWell(key: const Key('explorer-ecole'), borderRadius: BorderRadius.circular(22), onTap: explorer,
                  child: Padding(padding: const EdgeInsets.fromLTRB(12, 6, 8, 8), child: Row(children: [
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                      Text('Mon école', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Couleurs.orange)),
                      Text('$faites leçons faites · $etoiles étoiles', maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                    ])),
                    const Icon(Icons.search_rounded, color: Couleurs.orange, size: 23),
                  ])),
                ),
              )),
            ),
            if (progres.diplome) ...[
              const SizedBox(width: 8),
              _Rond(
                cle: 'diplome',
                icone: Icons.workspace_premium_rounded,
                couleur: Couleurs.or,
                aide: 'Mon diplôme',
                onTap: () => showDialog<void>(context: context, builder: (_) => Dialog(backgroundColor: Colors.transparent, child: Diplome(surnom: progres.surnom))),
              ),
            ],
            if (visiter != null) ...[
              const SizedBox(width: 8),
              _Rond(cle: 'visiter', icone: Icons.flag_rounded, couleur: Couleurs.orange, aide: 'Visiter mon école avec Riko', onTap: visiter!),
            ],
            if (basculer != null) ...[
              const SizedBox(width: 8),
              _Rond(cle: 'basculer', icone: liste ? Icons.map_rounded : Icons.view_list_rounded, couleur: Couleurs.bleu, aide: liste ? 'Voir la carte' : 'Voir la liste des classes', onTap: basculer!),
            ],
          ]);
        },
      );
}

class _Rond extends StatelessWidget {
  const _Rond({required this.cle, required this.icone, required this.couleur, required this.aide, required this.onTap});
  final String cle, aide;
  final IconData icone;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: couleur,
        shape: const CircleBorder(),
        elevation: 3,
        child: IconButton(key: Key(cle), tooltip: aide, icon: Icon(icone, color: Colors.white), iconSize: 30, onPressed: onTap),
      );
}

/// Les salles en 2D : repli de la carte 3D (et vue « liste »), avec les mêmes résultats.
class GrilleSalles extends StatelessWidget {
  const GrilleSalles({super.key, required this.contenu, required this.progres, required this.ouvrir});
  final Contenu contenu;
  final Progres progres;
  final void Function(Salle salle) ouvrir;

  @override
  Widget build(BuildContext context) => ColoredBox(
        color: Couleurs.creme,
        child: ListenableBuilder(
          listenable: progres,
          builder: (context, _) => LayoutBuilder(
            builder: (context, c) => GridView.count(
              padding: const EdgeInsets.fromLTRB(14, 86, 14, 24),
              crossAxisCount: c.maxWidth > 700 ? 4 : 2,
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: .72,
              children: [
                for (final s in contenu.salles) _CarteSalle(salle: s, stats: StatsSalle.de(s, progres, contenu), onTap: () => ouvrir(s)),
              ],
            ),
          ),
        ),
      );
}

class _CarteSalle extends StatelessWidget {
  const _CarteSalle({required this.salle, required this.stats, required this.onTap});
  final Salle salle;
  final StatsSalle stats;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(salle.matiere.couleur);
    return Carte(
      key: Key('salle-${salle.id}'),
      bord: stats.finie ? Couleurs.or : couleur,
      padding: const EdgeInsets.all(10),
      onTap: onTap,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Expanded(
          child: Container(
            decoration: BoxDecoration(color: couleurHex(salle.matiere.clair), borderRadius: BorderRadius.circular(16)),
            child: Image.asset(Equipe.de(Equipe.presentateur(salle.id, toujours: true)).image, fit: BoxFit.contain, errorBuilder: (_, __, ___) => Renardeau(salle.matiere.pose, hauteur: 90)),
          ),
        ),
        const SizedBox(height: 6),
        Text(salle.matiere.titre, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, height: 1.1, color: couleur)),
        Text(stats.niveauTexte, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
        const SizedBox(height: 4),
        _Barre(valeur: stats.avancement, couleur: stats.finie ? Couleurs.or : Couleurs.vert),
        const SizedBox(height: 4),
        Row(children: [
          const Icon(Icons.star_rounded, color: Couleurs.or, size: 18),
          Text(' ${stats.etoiles}', style: const TextStyle(fontWeight: FontWeight.w800)),
          const SizedBox(width: 6),
          Expanded(child: Text(stats.noteTexte, textAlign: TextAlign.end, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: stats.commencee ? Couleurs.sapin : Couleurs.violet))),
        ]),
      ]),
    );
  }
}

class _Barre extends StatelessWidget {
  const _Barre({required this.valeur, required this.couleur});
  final double valeur;
  final Color couleur;
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(8),
        child: LinearProgressIndicator(value: valeur, minHeight: 10, color: couleur, backgroundColor: const Color(0xFFF1E9DC)),
      );
}

/// Feuille du bas d'une salle : Renardeau, niveau atteint, leçons, étoiles, jeux, note, et « Entrer dans la classe ».
class FeuilleSalle extends StatelessWidget {
  const FeuilleSalle({super.key, required this.salle, required this.contenu, required this.progres});
  final Salle salle;
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) {
    final m = salle.matiere;
    final couleur = couleurHex(m.couleur);
    final s = StatsSalle.de(salle, progres, contenu);
    final t = Theme.of(context).textTheme;
    return Container(
      decoration: const BoxDecoration(color: Colors.white, borderRadius: BorderRadius.vertical(top: Radius.circular(28))),
      padding: EdgeInsets.fromLTRB(18, 10, 18, 18 + MediaQuery.paddingOf(context).bottom),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Center(child: Container(width: 44, height: 5, decoration: BoxDecoration(color: const Color(0x3323324A), borderRadius: BorderRadius.circular(3)))),
        const SizedBox(height: 8),
        Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('LA CLASSE', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, letterSpacing: 1, fontSize: 13, color: couleur)),
              Text(m.titre, style: t.headlineSmall!.copyWith(color: couleur)),
              const SizedBox(height: 4),
              Text(s.encouragement, style: const TextStyle(fontWeight: FontWeight.w700)),
            ]),
          ),
          Renardeau(m.pose, hauteur: 96),
        ]),
        const SizedBox(height: 10),
        Wrap(spacing: 8, runSpacing: 8, children: [
          _Info(icone: Icons.flag_rounded, texte: s.niveauTexte, couleur: couleur),
          _Info(icone: Icons.menu_book_rounded, texte: s.leconsTexte, couleur: Couleurs.vert),
          _Info(icone: Icons.star_rounded, texte: '${s.etoiles} étoiles sur ${s.etoilesMax}', couleur: Couleurs.or),
          if (s.jeuxTotal > 0) _Info(icone: Icons.sports_esports_rounded, texte: '${s.jeuxOuverts} jeu${s.jeuxOuverts > 1 ? 'x' : ''} ouvert${s.jeuxOuverts > 1 ? 's' : ''} sur ${s.jeuxTotal}', couleur: Couleurs.violet),
          _Info(icone: Icons.emoji_events_rounded, texte: s.note == null ? 'Note : à découvrir' : 'Note de la classe : ${s.noteTexte}', couleur: Couleurs.sapin),
        ]),
        const SizedBox(height: 8),
        _Barre(valeur: s.avancement, couleur: s.finie ? Couleurs.or : Couleurs.vert),
        const SizedBox(height: 14),
        FilledButton.icon(
          key: const Key('entrer'),
          style: FilledButton.styleFrom(backgroundColor: couleur, minimumSize: const Size.fromHeight(58), textStyle: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20)),
          icon: const Icon(Icons.door_front_door_rounded, size: 28),
          label: const Text('Entrer dans la classe'),
          onPressed: () {
            final nav = Navigator.of(context);
            nav.pop();
            nav.push(MaterialPageRoute<void>(builder: (_) => EcranClasse(salle: salle, contenu: contenu, progres: progres)));
          },
        ),
      ]),
    );
  }
}

class _Info extends StatelessWidget {
  const _Info({required this.icone, required this.texte, required this.couleur});
  final IconData icone;
  final String texte;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(color: couleur.withValues(alpha: .1), borderRadius: BorderRadius.circular(14)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(icone, color: couleur, size: 20),
          const SizedBox(width: 6),
          Flexible(child: Text(texte, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13.5))),
        ]),
      );
}
