import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/permis.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../widgets/permis_riko.dart';
import '../widgets/voix.dart';
import 'activite.dart';
import 'aventure.dart';
import 'fiche_jeu.dart';
import 'livre_code.dart';
import 'permis_riko.dart';
import 'musique.dart' show TuileJeu;

const _route = Color(0xFF1C2B44), _carte = Color(0xFF2B3F61), _gris = Color(0xFFD5DEEE), _rose = Color(0xFFF7B9CB);
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);
const _texte = TextStyle(fontWeight: FontWeight.w700, color: _gris, height: 1.3, fontSize: 16);
const _ombre = [Shadow(blurRadius: 12, color: Color(0xE6000000))];

/// Les quatre jeux de l'auto-école, dans l'ordre où l'on apprend.
const jeuxPermis = ['panneaux-route', 'conduite-riko', 'marques-voitures', 'permis-riko'];

ButtonStyle _gros(Color fond, {double largeur = 230}) =>
    FilledButton.styleFrom(backgroundColor: fond, foregroundColor: Colors.white, minimumSize: Size(largeur, 60), shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3)));

/// « L'auto-école de Riko » : le permis, les jeux, tous les panneaux, les marques, les leçons, la salle en 3D et le jeu en voiture.
class EcranAutoEcole extends StatefulWidget {
  const EcranAutoEcole({super.key, required this.contenu, required this.progres, required this.allerA, this.code});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  /// Données dans les tests ; sinon lues dans l'application.
  final CodeDeLaRoute? code;
  @override
  State<EcranAutoEcole> createState() => _EcranAutoEcoleState();
}

class _EcranAutoEcoleState extends State<EcranAutoEcole> {
  late CodeDeLaRoute? _code = widget.code;
  String _famille = 'danger';

  @override
  void initState() {
    super.initState();
    if (_code == null) unawaited(CodeDeLaRoute.charger().then((c) => mounted ? setState(() => _code = c) : null));
  }

  bool _fete = false;

  /// L'examen vient d'être réussi : le permis et la carte magique se dévoilent, une seule fois.
  void _feter() {
    if (_fete || !widget.progres.permisObtenu || widget.progres.permisFete || ModalRoute.of(context)?.isCurrent != true) return;
    _fete = true;
    WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? unawaited(EcranPermis.ouvrir(context, widget.progres)) : null);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _feter();
  }

  void _onglet(int i) {
    Navigator.of(context).popUntil((r) => r.isFirst);
    widget.allerA(i);
  }

  void _aller(Widget page) => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page)));
  void _jouer(Jeu j) => widget.progres.ouvert(j, widget.contenu) ? unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: widget.contenu, progres: widget.progres, versActivites: () => _onglet(1))) : _onglet(2);

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _route,
        body: SafeArea(
          bottom: false,
          child: ListenableBuilder(
            listenable: widget.progres,
            builder: (context, _) => LayoutBuilder(builder: (context, l) {
              final large = l.maxWidth >= 720, marge = large ? ((l.maxWidth - 1040) / 2).clamp(24, double.infinity).toDouble() : 16.0, utile = l.maxWidth - 2 * marge;
              double part(int n, [double e = 10]) => (utile - e * (n - 1)) / n - .1;
              final c = _code, p = widget.progres;
              final lecons = [for (final a in widget.contenu.activites) if (a.num >= premiereLeconCode && a.num <= derniereLeconCode) a];
              final famille = c?.familles.firstWhere((f) => f.id == _famille);
              Widget bloc(String titre, String sous, Widget enfant) => Padding(
                    padding: EdgeInsets.fromLTRB(marge, 26, marge, 0),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Semantics(header: true, child: Text(titre, style: _titre.copyWith(fontSize: 26))),
                      Text(sous, style: _texte),
                      const SizedBox(height: 12),
                      enfant,
                    ]),
                  );
              return CustomScrollView(key: const Key('page-auto-ecole'), slivers: [
                SliverToBoxAdapter(child: _Entree(entrer: () => _aller(EcranAventure(contenu: widget.contenu, progres: p, allerA: _onglet, lieu: 'securite')))),
                SliverToBoxAdapter(child: Padding(padding: EdgeInsets.fromLTRB(marge, 14, marge, 0), child: CartePermis(progres: p))),
                SliverToBoxAdapter(
                  child: bloc('Mon livre', 'Lis-le ici, ou imprime-le avec un adulte.', Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    for (final parents in const [false, true]) ...[
                      if (parents) const SizedBox(width: 14),
                      Expanded(
                        child: Center(
                          child: ConstrainedBox(
                            constraints: const BoxConstraints(maxWidth: 230),
                            child: Semantics(
                              button: true,
                              label: LivreCode(parents: parents).nom,
                              child: GestureDetector(
                                key: Key('ouvrir-livre-code${parents ? '-parents' : ''}'),
                                onTap: () => unawaited(EcranLivreCode.ouvrir(context, p, parents: parents)),
                                child: ExcludeSemantics(
                                  child: Column(children: [
                                    DecoratedBox(
                                      decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black45, blurRadius: 13, offset: Offset(4, 8))]),
                                      child: ClipRRect(borderRadius: const BorderRadius.horizontal(left: Radius.circular(5), right: Radius.circular(13)), child: AspectRatio(aspectRatio: 640 / 906, child: Image.asset(LivreCode(parents: parents).couverture, fit: BoxFit.cover))),
                                    ),
                                    const SizedBox(height: 8),
                                    Text(parents ? 'Pour les parents' : 'Pour moi', style: _titre.copyWith(fontSize: 18)),
                                  ]),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ])),
                ),
                SliverToBoxAdapter(
                  child: bloc('Les jeux', 'Apprends, conduis, puis passe ton permis\u00a0!', Wrap(spacing: 12, runSpacing: 12, children: [
                    for (final id in jeuxPermis)
                      if (jeux.where((j) => j.id == id).firstOrNull case final j?) SizedBox(width: part(large ? 4 : 2, 12), child: TuileJeu(page: 'permis', jeu: j, ouvert: p.ouvert(j, widget.contenu), onTap: () => _jouer(j))),
                  ])),
                ),
                if (c != null) SliverToBoxAdapter(child: bloc('En voiture\u00a0!', 'Un vrai jeu, sur la route, avec tes parents.', _EnVoiture(progres: p, ouvrir: () => _aller(EcranEnVoiture(code: c, progres: p))))),
                SliverToBoxAdapter(
                  child: bloc('Les leçons', '${lecons.where((a) => p.faite(a.num)).length} sur ${lecons.length} terminées.', Column(children: [
                    for (final (i, a) in lecons.indexed)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Material(
                          color: _carte,
                          borderRadius: BorderRadius.circular(20),
                          clipBehavior: Clip.antiAlias,
                          child: InkWell(
                            key: Key('lecon-code-${a.num}'),
                            onTap: () => EcranActivite.numero(context, widget.contenu, p, a.num),
                            child: Row(children: [
                              Image.asset('assets/images/securite/cours-${a.num}.webp', width: 96, height: 68, fit: BoxFit.cover, cacheWidth: 300, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox(width: 96, height: 68)),
                              const SizedBox(width: 12),
                              Expanded(child: Padding(padding: const EdgeInsets.symmetric(vertical: 8), child: Text('${i + 1}. ${a.titre}', style: _titre.copyWith(fontSize: 18)))),
                              Padding(padding: const EdgeInsets.all(12), child: Icon(p.faite(a.num) ? Icons.check_circle_rounded : Icons.play_circle_rounded, color: p.faite(a.num) ? const Color(0xFF7FE0A3) : Couleurs.or, size: 32)),
                            ]),
                          ),
                        ),
                      ),
                  ])),
                ),
                if (c != null && famille != null) ...[
                  SliverToBoxAdapter(
                    child: bloc('Tous les panneaux', '${c.panneaux.length} vrais panneaux. Touche un panneau pour le comprendre.', Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Wrap(spacing: 8, runSpacing: 8, children: [
                        for (final f in c.familles)
                          ChoiceChip(
                            key: Key('famille-${f.id}'),
                            label: Text(f.titre),
                            labelStyle: _titre.copyWith(fontSize: 16, color: f.id == _famille ? _route : Colors.white),
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 9),
                            selected: f.id == _famille,
                            showCheckmark: false,
                            backgroundColor: _carte,
                            selectedColor: Couleurs.or,
                            side: BorderSide.none,
                            shape: const StadiumBorder(),
                            onSelected: (_) => setState(() => _famille = f.id),
                          ),
                      ]),
                      const SizedBox(height: 12),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(color: couleurHex(famille.couleur), borderRadius: BorderRadius.circular(20)),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(famille.forme, style: _titre.copyWith(fontSize: 20)), Text(famille.regle, style: _texte.copyWith(color: Colors.white))]),
                      ),
                      const SizedBox(height: 12),
                    ])),
                  ),
                  SliverPadding(
                    padding: EdgeInsets.symmetric(horizontal: marge),
                    sliver: SliverGrid.extent(
                      maxCrossAxisExtent: large ? 150 : 132,
                      mainAxisSpacing: 10,
                      crossAxisSpacing: 10,
                      children: [for (final x in c.panneaux.where((x) => x.famille == _famille)) _Case(cle: 'panneau-${x.id}', nom: x.nom, image: x.image, onTap: () => _fichePanneau(context, x, famille))],
                    ),
                  ),
                  SliverToBoxAdapter(child: bloc('Les marques de voitures', '${c.marques.length} marques à reconnaître dans la rue.', const SizedBox.shrink())),
                  SliverPadding(
                    padding: EdgeInsets.symmetric(horizontal: marge),
                    sliver: SliverGrid.extent(
                      maxCrossAxisExtent: large ? 150 : 132,
                      mainAxisSpacing: 10,
                      crossAxisSpacing: 10,
                      children: [for (final m in c.marques) _Case(cle: 'marque-${m.id}', nom: m.nom, image: m.image, onTap: () => _ficheMarque(context, m))],
                    ),
                  ),
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: EdgeInsets.fromLTRB(marge, 14, marge, 40),
                      child: Text('Les marques et les logos appartiennent à leurs propriétaires. Cette application n\'est pas liée à elles.', style: _texte.copyWith(fontSize: 14)),
                    ),
                  ),
                ],
              ]);
            }),
          ),
        ),
      );
}

/// Une case du catalogue : le dessin sur fond clair, et son nom pour les lecteurs d'écran.
class _Case extends StatelessWidget {
  const _Case({required this.cle, required this.nom, required this.image, required this.onTap, this.vu = false});
  final String cle, nom, image;
  final VoidCallback onTap;
  final bool vu;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: vu ? '$nom, trouvé' : nom,
        excludeSemantics: true,
        child: Material(
          color: vu ? const Color(0xFFCFF3DB) : const Color(0xFFF3F6FB),
          borderRadius: BorderRadius.circular(20),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: Key(cle),
            onTap: onTap,
            child: Stack(fit: StackFit.expand, children: [
              Padding(padding: const EdgeInsets.all(12), child: Image.asset(image, fit: BoxFit.contain, cacheWidth: 330, excludeFromSemantics: true)),
              if (vu) const Positioned(right: 5, bottom: 5, child: CircleAvatar(radius: 19, backgroundColor: Couleurs.vert, child: Icon(Icons.check_rounded, color: Colors.white, size: 28))),
            ]),
          ),
        ),
      );
}

void _fiche(BuildContext context, {required String image, required String titre, required String haut, required Color couleur, required List<(String, String)> lignes}) => unawaited(showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      backgroundColor: Couleurs.creme,
      constraints: const BoxConstraints(maxWidth: 620),
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(22, 0, 22, 24),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Image.asset(image, height: 210, fit: BoxFit.contain, excludeFromSemantics: true),
            const SizedBox(height: 14),
            Container(padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5), decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(20)), child: Text(haut, style: _titre.copyWith(fontSize: 16))),
            const SizedBox(height: 8),
            Text(titre, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 29, color: Couleurs.encre)),
            for (final (mot, sens) in lignes)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: Column(children: [
                  if (mot.isNotEmpty) Text(mot, style: _titre.copyWith(fontSize: 17, color: couleur)),
                  Text(sens, textAlign: TextAlign.center, style: _texte.copyWith(fontSize: 19, color: Couleurs.encre)),
                ]),
              ),
            const SizedBox(height: 20),
            FilledButton(key: const Key('fermer-fiche'), style: _gros(Couleurs.vert), onPressed: () => Navigator.of(context).pop(), child: Text('J\'ai compris', style: _titre.copyWith(fontSize: 21))),
          ]),
        ),
      ),
    ));

void _fichePanneau(BuildContext context, Panneau x, FamillePanneaux f) {
  unawaited(Voix.instance.direClip('panneau-${x.id}'));
  _fiche(context, image: x.image, titre: x.nom, haut: f.titre, couleur: couleurHex(f.couleur), lignes: [('', x.sens), ('Sa forme', '${f.forme}. ${f.regle}')]);
}

void _ficheMarque(BuildContext context, Marque m) {
  unawaited(Voix.instance.direClip('marque-${m.id}'));
  _fiche(context, image: m.image, titre: m.nom, haut: m.terre, couleur: Couleurs.bleu, lignes: [
      ('Son signe', m.signe),
      if (m.modeles.isNotEmpty) ('Ses voitures', m.modeles.join(', ')),
      if (m.an != null) ('Née en', '${m.an}'),
      if (m.savais.isNotEmpty) ('Le savais-tu\u00a0?', m.savais),
    ]);
}

/// Le haut de la page : le retour, le titre et la porte de la salle en 3D.
class _Entree extends StatelessWidget {
  const _Entree({required this.entrer});
  final VoidCallback entrer;
  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(child: Image.asset('assets/images/securite/page-auto-ecole.webp', fit: BoxFit.cover, alignment: const Alignment(0, -.35), excludeFromSemantics: true)),
        const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xCC1C2B44), Color(0x001C2B44), Color(0x001C2B44), _route], stops: [0, .32, .62, 1])))),
        ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 560),
          child: Column(children: [
            Align(
              alignment: Alignment.centerLeft,
              child: Padding(
                padding: const EdgeInsets.all(8),
                child: IconButton.filled(key: const Key('quitter-auto-ecole'), tooltip: 'Retour', style: IconButton.styleFrom(backgroundColor: const Color(0x99000000), minimumSize: const Size(50, 50)), icon: const Icon(Icons.arrow_back_rounded, size: 28, color: Colors.white), onPressed: () => Navigator.of(context).maybePop()),
              ),
            ),
            Text('L\'auto-école', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 42, color: Couleurs.or, shadows: _ombre)),
            const SizedBox(height: 330),
            Text('Apprends la route avec Riko', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 25, shadows: _ombre)),
            const SizedBox(height: 10),
            FilledButton.icon(key: const Key('entrer-auto-ecole'), style: _gros(Couleurs.vert), onPressed: entrer, icon: const Icon(Icons.door_front_door_rounded, size: 30), label: Text('Entrer dans la salle', style: _titre.copyWith(fontSize: 21))),
            const SizedBox(height: 8),
          ]),
        ),
      ]);
}

/// Le permis rose : à gagner, puis à montrer.
class CartePermis extends StatelessWidget {
  const CartePermis({super.key, required this.progres});
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    if (progres.permisObtenu) {
      return Semantics(
        button: true,
        label: 'Mon permis de Riko et ma carte magique',
        child: GestureDetector(
          key: const Key('carte-permis'),
          onTap: () => unawaited(EcranPermis.ouvrir(context, progres)),
          child: ExcludeSemantics(
            child: Column(children: [
              ConstrainedBox(constraints: const BoxConstraints(maxWidth: 560), child: LicenceRiko(titulaireDe(progres))),
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                decoration: BoxDecoration(color: Couleurs.orange, borderRadius: BorderRadius.circular(30), border: Border.all(color: Colors.white, width: 3)),
                child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.auto_awesome_rounded, color: Colors.white), const SizedBox(width: 8), Text('Ma carte magique', style: _titre.copyWith(fontSize: 20))]),
              ),
            ]),
          ),
        ),
      );
    }
    final score = progres.meilleurExamen, missions = progres.missionsRoute, panneaux = progres.panneauxCroises;
    return Container(
      key: const Key('carte-permis'),
      padding: const EdgeInsets.fromLTRB(14, 14, 18, 14),
      decoration: BoxDecoration(color: _rose, borderRadius: BorderRadius.circular(26), border: Border.all(color: Colors.white, width: 3)),
      child: Row(children: [
        Stack(alignment: Alignment.center, children: [
          Opacity(opacity: .45, child: Image.asset('assets/jeux/icones/icone-permis-riko.webp', width: 104, cacheWidth: 320, excludeFromSemantics: true)),
          const CircleAvatar(radius: 24, backgroundColor: Color(0xFF4A1626), child: Icon(Icons.lock_rounded, color: Colors.white, size: 28)),
        ]),
        const SizedBox(width: 14),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Mon permis de Riko', style: _titre.copyWith(fontSize: 24, color: const Color(0xFF4A1626))),
            const SizedBox(height: 4),
            Text(
              score > 0 ? 'Ton meilleur examen\u00a0: $score sur 20. Il faut $seuilPermis bonnes réponses.' : 'Réussis l\'examen\u00a0: $seuilPermis bonnes réponses sur 20.',
              style: _texte.copyWith(color: const Color(0xFF4A1626)),
            ),
            if (missions + panneaux > 0) Text('Grand Monde\u00a0: $missions mission${missions > 1 ? 's' : ''}, $panneaux panneau${panneaux > 1 ? 'x' : ''}.', style: _texte.copyWith(color: const Color(0xFF4A1626))),
          ]),
        ),
      ]),
    );
  }
}

/// L'entrée du jeu à faire dans la voiture des parents.
class _EnVoiture extends StatelessWidget {
  const _EnVoiture({required this.progres, required this.ouvrir});
  final Progres progres;
  final VoidCallback ouvrir;
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(26),
        child: Stack(alignment: Alignment.bottomCenter, children: [
          AspectRatio(aspectRatio: 1.25, child: Image.asset('assets/images/securite/cours-764.webp', fit: BoxFit.cover, excludeFromSemantics: true)),
          Padding(
            padding: const EdgeInsets.all(14),
            child: FilledButton.icon(
              key: const Key('jouer-en-voiture'),
              style: _gros(Couleurs.orange),
              onPressed: ouvrir,
              icon: const Icon(Icons.airline_seat_recline_normal_rounded, size: 30),
              label: Text(progres.vusEnRoute.isEmpty ? 'Jouer en voiture' : 'Jouer · ${progres.vusEnRoute.length} trouvés', style: _titre.copyWith(fontSize: 21)),
            ),
          ),
        ]),
      );
}

/// « En voiture ! » : l'enfant assis à l'arrière touche chaque panneau ou chaque marque qu'il voit en vrai par la fenêtre.
class EcranEnVoiture extends StatefulWidget {
  const EcranEnVoiture({super.key, required this.code, required this.progres, this.hasard});
  final CodeDeLaRoute code;
  final Progres progres;
  final Random? hasard;
  @override
  State<EcranEnVoiture> createState() => _EcranEnVoitureState();
}

class _EcranEnVoitureState extends State<EcranEnVoiture> {
  late final _hasard = widget.hasard ?? Random();
  bool _marques = false, _pret = false;
  late List<(String, String, String)> _grille = _tirer();

  /// Neuf cases, d'abord celles que l'enfant n'a pas encore trouvées.
  List<(String, String, String)> _tirer() {
    final vus = widget.progres.vusEnRoute;
    final tout = _marques
        ? [for (final m in widget.code.marques.take(30)) ('marque-${m.id}', m.nom, m.image)]
        : [for (final p in widget.code.panneaux.where((p) => p.route && p.famille != 'plaque')) ('panneau-${p.id}', p.nom, p.image)];
    tout.shuffle(_hasard);
    return [...tout.where((x) => !vus.contains(x.$1)), ...tout.where((x) => vus.contains(x.$1))].take(9).toList();
  }

  void _changer(bool marques) => setState(() {
        _marques = marques;
        _grille = _tirer();
      });

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _route,
        body: SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 640),
              child: ListenableBuilder(listenable: widget.progres, builder: (context, _) => _pret ? _jeu(context) : _regles(context)),
            ),
          ),
        ),
      );

  Widget _haut(String titre) => Row(children: [
        IconButton.filled(key: const Key('quitter-voiture'), tooltip: 'Retour', style: IconButton.styleFrom(backgroundColor: _carte, minimumSize: const Size(50, 50)), icon: const Icon(Icons.arrow_back_rounded, size: 28, color: Colors.white), onPressed: () => Navigator.of(context).maybePop()),
        const SizedBox(width: 12),
        Expanded(child: Text(titre, style: _titre.copyWith(fontSize: 27))),
      ]);

  Widget _regles(BuildContext context) => ListView(padding: const EdgeInsets.all(16), children: [
        _haut('En voiture\u00a0!'),
        const SizedBox(height: 14),
        ClipRRect(borderRadius: BorderRadius.circular(26), child: AspectRatio(aspectRatio: 1.1, child: Image.asset('assets/images/securite/voiture-jouet.webp', fit: BoxFit.cover, alignment: const Alignment(0, -.5), excludeFromSemantics: true))),
        const SizedBox(height: 14),
        for (final (icone, titre, texte) in const [
          (Icons.airline_seat_recline_normal_rounded, 'Tu es le copilote', 'Tu joues assis à l\'arrière, ceinture attachée.'),
          (Icons.visibility_rounded, 'Regarde dehors', 'Tu vois un panneau de ta grille\u00a0? Dis son nom, puis touche sa case.'),
          (Icons.do_not_touch_rounded, 'Le conducteur ne joue pas', 'Il regarde la route. On ne lui montre jamais l\'écran.'),
        ])
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(children: [
              CircleAvatar(radius: 27, backgroundColor: Couleurs.orange, child: Icon(icone, color: Colors.white, size: 30)),
              const SizedBox(width: 12),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(titre, style: _titre.copyWith(fontSize: 21)), Text(texte, style: _texte)])),
            ]),
          ),
        const SizedBox(height: 8),
        Center(child: FilledButton.icon(key: const Key('je-suis-copilote'), style: _gros(Couleurs.vert), onPressed: () => setState(() => _pret = true), icon: const Icon(Icons.check_rounded, size: 30), label: Text('Ceinture attachée\u00a0!', style: _titre.copyWith(fontSize: 21)))),
      ]);

  Widget _jeu(BuildContext context) {
    final vus = widget.progres.vusEnRoute, trouves = _grille.where((x) => vus.contains(x.$1)).length, fini = trouves == _grille.length;
    return ListView(padding: const EdgeInsets.all(16), children: [
      _haut(fini ? 'Bravo, copilote\u00a0!' : 'Trouvés\u00a0: $trouves sur ${_grille.length}'),
      const SizedBox(height: 12),
      SegmentedButton<bool>(
        key: const Key('panneaux-ou-marques'),
        style: SegmentedButton.styleFrom(backgroundColor: _carte, foregroundColor: Colors.white, selectedBackgroundColor: Couleurs.or, selectedForegroundColor: _route, side: BorderSide.none, minimumSize: const Size(0, 54), textStyle: _titre.copyWith(fontSize: 18)),
        showSelectedIcon: false,
        segments: const [ButtonSegment(value: false, icon: Icon(Icons.signpost_rounded), label: Text('Panneaux')), ButtonSegment(value: true, icon: Icon(Icons.directions_car_rounded), label: Text('Marques'))],
        selected: {_marques},
        onSelectionChanged: (s) => _changer(s.first),
      ),
      const SizedBox(height: 14),
      GridView.count(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        crossAxisCount: 3,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: .74,
        children: [
          for (final (id, nom, image) in _grille)
            Column(children: [
              Expanded(child: _Case(cle: 'route-$id', nom: nom, image: image, vu: vus.contains(id), onTap: () => unawaited(widget.progres.cocherEnRoute(id)))),
              const SizedBox(height: 4),
              SizedBox(height: 36, child: ExcludeSemantics(child: Text(nom, textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, textScaler: MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.1), style: _texte.copyWith(color: Colors.white, fontSize: 14, height: 1.15)))),
            ]),
        ],
      ),
      const SizedBox(height: 14),
      Center(child: FilledButton.icon(key: const Key('nouvelle-grille'), style: _gros(fini ? Couleurs.vert : Couleurs.orange), onPressed: () => setState(() => _grille = _tirer()), icon: const Icon(Icons.refresh_rounded, size: 30), label: Text('Nouvelle grille', style: _titre.copyWith(fontSize: 21)))),
    ]);
  }
}

/// L'entrée de l'auto-école, sur l'accueil.
class BoutonAutoEcole extends StatelessWidget {
  const BoutonAutoEcole({super.key, required this.progres, required this.onTap});
  final Progres progres;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'L\'auto-école : les panneaux, les marques de voitures et le permis de Riko',
        excludeSemantics: true,
        child: GestureDetector(
          key: const Key('auto-ecole'),
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.fromLTRB(18, 14, 10, 14),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), gradient: const LinearGradient(colors: [_route, Color(0xFF2F66B0)])),
            child: Row(children: [
              Expanded(
                flex: 6,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('L\'auto-école', style: _titre.copyWith(fontSize: 27)),
                  const SizedBox(height: 4),
                  Text('Les panneaux, les voitures et ton permis.', style: _texte.copyWith(height: 1.2)),
                  const SizedBox(height: 9),
                  Container(
                    padding: const EdgeInsets.fromLTRB(9, 5, 15, 5),
                    decoration: BoxDecoration(color: Couleurs.orange, borderRadius: BorderRadius.circular(30)),
                    child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.play_arrow_rounded, color: Colors.white, size: 27), Text('Entrer', style: _titre.copyWith(fontSize: 18))]),
                  ),
                ]),
              ),
              Expanded(flex: 5, child: Image.asset('assets/jeux/icones/icone-${progres.permisObtenu ? 'permis-riko' : 'panneaux-route'}.webp', height: 124, fit: BoxFit.contain, cacheHeight: 330)),
            ]),
          ),
        ),
      );
}
