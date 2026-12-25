import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/cantine.dart';
import '../data/eleves.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'recettes.dart';

/// Les familles d'aliments d'une assiette équilibrée.
enum Famille {
  vegetaux('Fruits et légumes', Icons.eco_rounded, Couleurs.sapin, {Rayon.legumes, Rayon.fruits, Rayon.algues}),
  energie('Féculents', Icons.bakery_dining_rounded, Color(0xFFB97A00), {Rayon.feculents}),
  proteines('Protéines', Icons.egg_alt_rounded, Color(0xFFA83232), {Rayon.legumineuses, Rayon.poissons, Rayon.crustaces, Rayon.viandes, Rayon.laitiers, Rayon.noix});

  const Famille(this.nom, this.icone, this.couleur, this.rayons);
  final String nom;
  final IconData icone;
  final Color couleur;
  final Set<Rayon> rayons;
}

/// Le grand jeu de la cantine : au marché, en cuisine, puis au service. Avec une [recette], ou en création libre.
class EcranCuisiner extends StatefulWidget {
  const EcranCuisiner({super.key, required this.cantine, required this.progres, this.recette, this.hasard});
  final Cantine cantine;
  final Progres progres;
  final Recette? recette;
  final Random? hasard;

  static const idJeu = 'cantine-cuisiner', idCreation = 'cantine-creation';
  static Future<void> ouvrir(BuildContext context, Cantine c, Progres p, {Recette? recette}) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranCuisiner(cantine: c, progres: p, recette: recette)));
  @override
  State<EcranCuisiner> createState() => _EcranCuisinerState();
}

enum _Phase { choix, marche, casserole, etapes, service, bravo }

class _EcranCuisinerState extends State<EcranCuisiner> {
  late final alea = widget.hasard ?? Random();
  late _Phase phase = widget.recette == null ? _Phase.choix : _Phase.marche;
  Recette? recette;
  bool libre = false;
  Famille famille = Famille.vegetaux;

  /// Ce qu'il faut trouver, l'étal, et le panier.
  List<String> cherches = [], etal = [], panier = [];
  final marmite = <String>{}, servis = <int>{};
  String? refuse, parole;
  double melange = 0;
  int etape = 0, erreurs = 0;
  List<int> choixEtapes = [];
  int? mauvaise;
  late List<Eleve> table;
  Timer? _t;

  Aliment _a(String id) => widget.cantine.alimentDe[id]!;

  @override
  void initState() {
    super.initState();
    final l = [for (final e in eleves) if (e.id != Avatar.de().id) e]..shuffle(alea);
    table = l.take(4).toList();
    if (widget.recette != null) _commencer(widget.recette!);
  }

  @override
  void dispose() {
    _t?.cancel();
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  void _commencer(Recette r) {
    recette = r;
    libre = false;
    cherches = [for (final x in r.aliments.toSet()) if (widget.cantine.alimentDe.containsKey(x)) x].take(6).toList();
    final rayons = {for (final x in cherches) _a(x).rayon};
    // des voisins de rayon, puis d'autres : jamais un aliment de la recette
    final autres = [for (final a in widget.cantine.aliments) if (!r.aliments.contains(a.id) && !cherche(r, a)) a]..shuffle(alea);
    final proches = [for (final a in autres) if (rayons.contains(a.rayon)) a];
    etal = [...cherches, ...{for (final a in proches.take(3)) a.id, for (final a in autres) a.id}.take(12 - cherches.length)]..shuffle(alea);
    panier = [];
    marmite.clear();
    servis.clear();
    melange = 0;
    etape = erreurs = 0;
    phase = _Phase.marche;
    parole = null;
  }

  /// Vrai si la liste de la recette parle déjà de cet aliment : il ne sert pas de piège.
  bool cherche(Recette r, Aliment a) => r.cherche.contains(simple(a.nom).split(' ').first);

  void _commencerLibre() => setState(() {
        libre = true;
        recette = null;
        panier = [];
        marmite.clear();
        servis.clear();
        melange = 0;
        erreurs = 0;
        phase = _Phase.marche;
      });

  void _prendre(String id) {
    if (widget.progres.lectureAuto && !(libre && panier.contains(id))) unawaited(Voix.instance.direSuite(libre && panier.length >= 8 ? const ['cuisine-plein'] : ['aliment-$id', if (!libre && !cherches.contains(id)) 'cuisine-cherche']));
    if (panier.contains(id)) {
      if (libre) setState(() => panier.remove(id));
      return;
    }
    if (libre) {
      if (panier.length >= 8) {
        setState(() => parole = 'Ton panier est plein : huit ingrédients, c\'est déjà un festin !');
        return;
      }
      setState(() {
        parole = null;
        panier = [...panier, id];
      });
      unawaited(Sons.jouer('son-vegefruit'));
      return;
    }
    if (cherches.contains(id)) {
      setState(() {
        parole = '${_a(id).nom} : bien trouvé !';
        panier = [...panier, id];
      });
      unawaited(Sons.jouer('son-vegefruit'));
      if (panier.length == cherches.length) _apres(const Duration(milliseconds: 900), () => phase = _Phase.casserole);
    } else {
      erreurs++;
      setState(() {
        parole = '${_a(id).nom} : pas dans cette recette. Cherche encore !';
        refuse = id;
      });
      _apres(const Duration(milliseconds: 700), () => refuse = null);
    }
  }

  void _apres(Duration d, VoidCallback f) {
    _t?.cancel();
    _t = Timer(d, () => mounted ? setState(f) : null);
  }

  void _verser(String id) {
    if (!marmite.add(id)) return;
    unawaited(Sons.jouer('son-papier'));
    setState(() {});
  }

  void _melanger(double d) {
    if (marmite.length < panier.length || melange >= 1) return;
    setState(() => melange = min(1, melange + d));
    if (melange < 1) return;
    unawaited(Sons.jouer('son-construit'));
    _apres(const Duration(milliseconds: 700), () {
      if (libre || recette!.etapes.length < 2) {
        phase = _Phase.service;
      } else {
        phase = _Phase.etapes;
        _tirerEtapes();
      }
    });
  }

  /// L'étape suivante, mêlée à une ou deux étapes d'après.
  void _tirerEtapes() => choixEtapes = ([etape, ...([for (var i = etape + 1; i < recette!.etapes.length; i++) i]..shuffle(alea)).take(2)])..shuffle(alea);

  void _choisirEtape(int i) {
    if (i != etape) {
      erreurs++;
      setState(() {
        mauvaise = i;
        parole = 'Pas encore : que fait-on avant ?';
      });
      _apres(const Duration(milliseconds: 700), () => mauvaise = null);
      return;
    }
    unawaited(Sons.jouer('son-etoile-1'));
    setState(() {
      parole = null;
      etape++;
      if (etape >= recette!.etapes.length) {
        phase = _Phase.service;
      } else {
        _tirerEtapes();
      }
    });
  }

  void _servir(int i) {
    if (!servis.add(i)) return;
    unawaited(Sons.jouer('son-etoile-${min(3, servis.length)}'));
    setState(() {});
    if (servis.length == table.length) unawaited(_fin());
  }

  int get etoiles => erreurs <= 1 ? 3 : erreurs <= 4 ? 2 : 1;

  Future<void> _fin() async {
    await widget.progres.noterJeu(libre ? EcranCuisiner.idCreation : EcranCuisiner.idJeu, etoiles: libre ? 3 : etoiles, score: libre ? panier.length : max(1, 10 - erreurs));
    if (!libre) await CartesRecettes.gagner(widget.progres, recette!, enVrai: false);
    unawaited(Sons.jouer('son-argent'));
    _apres(const Duration(milliseconds: 1100), () => phase = _Phase.bravo);
  }

  @override
  Widget build(BuildContext context) {
    final fond = switch (phase) { _Phase.marche => 'marche', _Phase.casserole || _Phase.etapes => 'cuisine', _ => 'cantine' };
    return Scaffold(
      body: Stack(fit: StackFit.expand, children: [
        AnimatedSwitcher(
          duration: Anim.permises(context) ? const Duration(milliseconds: 500) : Duration.zero,
          child: SizedBox.expand(key: ValueKey(fond), child: Image.asset('assets/cantine/decor-$fond.webp', fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.orangeClair))),
        ),
        SafeArea(
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 760),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                _barre(),
                Expanded(child: switch (phase) { _Phase.choix => _choix(), _Phase.marche => _marche(), _Phase.casserole => _casserole(), _Phase.etapes => _etapes(), _Phase.service => _service(), _Phase.bravo => _bravo() }),
              ]),
            ),
          ),
        ),
      ]),
    );
  }

  Widget _barre() {
    final fait = switch (phase) { _Phase.choix => 0, _Phase.marche => 1, _Phase.casserole => 2, _Phase.etapes => 3, _ => 4 };
    return Padding(
      padding: const EdgeInsets.fromLTRB(10, 6, 14, 6),
      child: Row(children: [
        IconButton.filled(style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(50, 50)), tooltip: 'Quitter la cuisine', onPressed: () => Navigator.of(context).maybePop(), icon: const Icon(Icons.close_rounded)),
        const SizedBox(width: 10),
        Expanded(
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(color: Colors.white.withValues(alpha: .95), borderRadius: BorderRadius.circular(18)),
            child: Row(children: [
              Expanded(child: Text(switch (phase) { _Phase.choix => 'Que cuisine-t-on ?', _Phase.marche => 'Au marché', _Phase.casserole => 'En cuisine', _Phase.etapes => 'Dans l\'ordre !', _Phase.service => 'À table !', _Phase.bravo => 'Bravo, chef !' }, style: titreCantine.copyWith(fontSize: 21))),
              for (var i = 1; i <= 4; i++) Container(width: 13, height: 13, margin: const EdgeInsets.only(left: 5), decoration: BoxDecoration(color: i <= fait ? Couleurs.orange : Couleurs.encre.withValues(alpha: .3), shape: BoxShape.circle)),
            ]),
          ),
        ),
      ]),
    );
  }

  Widget _panneau(List<Widget> l) => Container(
        margin: const EdgeInsets.fromLTRB(12, 4, 12, 12),
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
        decoration: BoxDecoration(color: Colors.white.withValues(alpha: .96), borderRadius: BorderRadius.circular(28), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 16, offset: Offset(0, 6))]),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: l),
      );

  String _dernier = '';

  /// La consigne, écrite et dite une fois par une voix enregistrée.
  Widget _dit(String texte, {String? perso}) {
    if (texte != _dernier) {
      _dernier = texte;
      if (widget.progres.lectureAuto && Voix.instance.existe(texte)) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? Voix.instance.dire(texte) : null);
    }
    return _bulle(texte, perso);
  }

  /// Une consigne écrite autrement à l'écran : dite une fois.
  void _direClip(String clip) {
    if (_dernier == clip) return;
    _dernier = clip;
    if (widget.progres.lectureAuto) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? Voix.instance.direSuite([clip]) : null);
  }

  Widget _bulle(String texte, String? perso) => Row(children: [
        Image.asset(perso ?? Avatar.de().image, height: 74, cacheHeight: 260, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox.shrink()),
        const SizedBox(width: 10),
        Expanded(child: Semantics(liveRegion: true, child: Text(texte, key: const Key('parole'), style: titreCantine.copyWith(fontSize: 18, height: 1.2)))),
      ]);

  // ---- Choisir ----

  Widget _choix() {
    final c = widget.cantine, jour = c.jour(Progres.maintenant()).dejeuner.plats.where((r) => r.aliments.length >= 3).toList();
    final jouables = [for (final r in c.recettes) if (r.aliments.length >= 4 && r.etapes.length >= 3) r];
    return ListView(children: [
      _panneau([
        _dit('Choisis ta commande. Tes copains ont faim !'),
        const SizedBox(height: 12),
        for (final r in jour)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Carte(
              key: Key('commande-${r.id}'),
              couleur: Couleurs.papier,
              padding: const EdgeInsets.all(10),
              onTap: () => setState(() => _commencer(r)),
              child: Row(children: [
                ClipRRect(borderRadius: BorderRadius.circular(16), child: SizedBox(width: 92, height: 72, child: PhotoRecette(r, largeur: 280))),
                const SizedBox(width: 12),
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('Menu du jour', style: titreCantine.copyWith(fontSize: 14, color: Couleurs.orange)), Text(r.nom, maxLines: 2, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 17))])),
              ]),
            ),
          ),
        GrosBouton(key: const Key('recette-surprise'), texte: 'Recette surprise', icone: Icons.casino_rounded, couleur: Couleurs.bleu, onTap: () => setState(() => _commencer(jouables[alea.nextInt(jouables.length)]))),
        const SizedBox(height: 8),
        GrosBouton(key: const Key('creer-recette'), texte: 'J\'invente ma recette', icone: Icons.auto_awesome_rounded, couleur: Couleurs.violet, onTap: _commencerLibre),
      ]),
    ]);
  }

  // ---- Au marché ----

  Widget _marche() {
    _direClip(libre ? 'cuisine-invente' : 'cuisine-marche');
    final r = recette;
    final l = libre ? [for (final a in widget.cantine.aliments) if (famille.rayons.contains(a.rayon)) a.id] : etal;
    return Column(children: [
      _panneau([
        if (r != null)
          Row(children: [
            ClipRRect(borderRadius: BorderRadius.circular(16), child: SizedBox(width: 88, height: 68, child: PhotoRecette(r, largeur: 280))),
            const SizedBox(width: 12),
            Expanded(child: Text(r.nom, maxLines: 3, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 18))),
          ]),
        if (r != null) const SizedBox(height: 8),
        Semantics(liveRegion: true, child: Text(parole ?? (libre ? 'Choisis de 3 à 8 ingrédients.' : 'Trouve les ${cherches.length} ingrédients de cette recette.'), key: const Key('parole'), style: titreCantine.copyWith(fontSize: 17))),
        const SizedBox(height: 8),
        SizedBox(
          height: 56,
          child: Row(children: [
            const Icon(Icons.shopping_basket_rounded, color: Couleurs.orange, size: 34),
            const SizedBox(width: 6),
            for (var i = 0; i < (libre ? 8 : cherches.length); i++)
              Expanded(
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 250),
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  height: 50,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(color: i < panier.length ? Couleurs.orangeClair : Couleurs.creme, borderRadius: BorderRadius.circular(14), border: Border.all(color: i < panier.length ? Couleurs.orange : Couleurs.encre.withValues(alpha: .35), width: 2)),
                  child: i < panier.length ? Entree(key: ValueKey(panier[i]), echelle: .2, child: PersoAliment(panier[i], taille: 44)) : null,
                ),
              ),
          ]),
        ),
        if (libre) ...[
          const SizedBox(height: 10),
          Row(children: [
            for (final f in Famille.values)
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 3),
                  child: Material(
                    color: f == famille ? f.couleur : f.couleur.withValues(alpha: .13),
                    borderRadius: BorderRadius.circular(16),
                    child: InkWell(key: Key('famille-${f.name}'), borderRadius: BorderRadius.circular(16), onTap: () => setState(() => famille = f), child: Padding(padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 4), child: Column(children: [Icon(f.icone, color: f == famille ? Colors.white : f.couleur), FittedBox(fit: BoxFit.scaleDown, child: Text(f.nom, style: titreCantine.copyWith(fontSize: 14.5, color: f == famille ? Colors.white : Couleurs.encre)))]))),
                  ),
                ),
              ),
          ]),
        ],
      ]),
      Expanded(
        child: GridView.builder(
          key: const Key('etal'),
          padding: const EdgeInsets.fromLTRB(12, 2, 12, 12),
          gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 130, mainAxisExtent: 132, crossAxisSpacing: 9, mainAxisSpacing: 9),
          itemCount: l.length,
          itemBuilder: (context, i) {
            final a = _a(l[i]), pris = panier.contains(a.id);
            return Entree(
              key: ValueKey('e-${a.id}'),
              ordre: min(i, 8),
              child: AnimatedSlide(
                offset: refuse == a.id ? const Offset(.07, 0) : Offset.zero,
                duration: const Duration(milliseconds: 160),
                curve: Curves.elasticIn,
                child: Semantics(
                  button: true,
                  selected: pris,
                  label: a.nom,
                  child: ExcludeSemantics(
                    child: Material(
                      color: pris ? const Color(0xFFE2F3EA) : refuse == a.id ? const Color(0xFFFFE0D6) : Colors.white.withValues(alpha: .96),
                      elevation: pris ? 0 : 3,
                      borderRadius: BorderRadius.circular(20),
                      child: InkWell(
                        key: Key('prendre-${a.id}'),
                        borderRadius: BorderRadius.circular(20),
                        onTap: () => _prendre(a.id),
                        child: Stack(children: [
                          Center(child: Padding(padding: const EdgeInsets.all(6), child: Column(children: [Expanded(child: Opacity(opacity: pris ? .45 : 1, child: PersoAliment(a.id, taille: 92))), FittedBox(fit: BoxFit.scaleDown, child: Text(a.nom, style: titreCantine.copyWith(fontSize: 15.5)))]))),
                          if (pris) const Positioned(right: 6, top: 6, child: Icon(Icons.check_circle_rounded, color: Couleurs.vert, size: 30)),
                        ]),
                      ),
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ),
      if (libre) Padding(padding: const EdgeInsets.fromLTRB(14, 0, 14, 12), child: SizedBox(width: double.infinity, child: GrosBouton(key: const Key('en-cuisine'), texte: panier.length < 3 ? 'Encore ${3 - panier.length}' : 'En cuisine !', icone: Icons.soup_kitchen_rounded, onTap: panier.length < 3 ? null : () => setState(() => phase = _Phase.casserole)))),
    ]);
  }

  // ---- En cuisine ----

  Widget _casserole() {
    final reste = [for (final x in panier) if (!marmite.contains(x)) x], tout = reste.isEmpty;
    return LayoutBuilder(
      builder: (context, c) {
        final t = min(c.maxWidth * .82, c.maxHeight * .5).clamp(170.0, 380.0);
        return Column(children: [
          _panneau([
            _dit(tout ? (melange >= 1 ? 'Ça sent bon !' : 'Mélange bien : fais tourner la cuillère avec ton doigt.') : 'Mets tes ingrédients dans la marmite.'),
            if (tout) Padding(padding: const EdgeInsets.only(top: 10), child: ClipRRect(borderRadius: BorderRadius.circular(10), child: LinearProgressIndicator(value: melange, minHeight: 16, color: Couleurs.orange, backgroundColor: Couleurs.orangeClair))),
          ]),
          Expanded(
            child: Center(
              child: DragTarget<String>(
                onAcceptWithDetails: (d) => _verser(d.data),
                builder: (context, survol, _) => Semantics(
                  label: tout ? 'Marmite : touche pour mélanger' : 'Marmite',
                  button: tout,
                  child: GestureDetector(
                    key: const Key('marmite'),
                    onTap: () => _melanger(.17),
                    onPanUpdate: (d) => _melanger(d.delta.distance / 1500),
                    child: AnimatedScale(
                      scale: survol.isEmpty ? 1 : 1.06,
                      duration: const Duration(milliseconds: 150),
                      child: SizedBox.square(dimension: t, child: _Marmite([for (final x in panier) if (marmite.contains(x)) x], melange, tout)),
                    ),
                  ),
                ),
              ),
            ),
          ),
          SizedBox(
            height: 124,
            child: Center(
              child: ListView(shrinkWrap: true, scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 12), children: [
                for (final x in reste)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 5),
                    child: Draggable<String>(
                      data: x,
                      affinity: Axis.vertical,
                      feedback: PersoAliment(x, taille: 120),
                      childWhenDragging: Opacity(opacity: .25, child: _jeton(x)),
                      child: Semantics(button: true, label: 'Verser ${_a(x).nom}', child: GestureDetector(key: Key('verser-$x'), onTap: () => _verser(x), child: _jeton(x))),
                    ),
                  ),
              ]),
            ),
          ),
        ]);
      },
    );
  }

  Widget _jeton(String x) => Container(
        width: 100,
        padding: const EdgeInsets.all(6),
        decoration: BoxDecoration(color: Colors.white.withValues(alpha: .95), borderRadius: BorderRadius.circular(20)),
        child: Column(mainAxisSize: MainAxisSize.min, children: [PersoAliment(x, taille: 74), FittedBox(fit: BoxFit.scaleDown, child: Text(_a(x).nom, style: titreCantine.copyWith(fontSize: 14.5)))]),
      );

  // ---- Les étapes dans l'ordre ----

  Widget _etapes() {
    final e = recette!.etapes;
    return ListView(children: [
      _panneau([
        _dit(parole ?? (etape == 0 ? 'Par quoi commence-t-on ?' : 'Et ensuite ?')),
        const SizedBox(height: 8),
        for (var i = 0; i < etape; i++)
          Padding(padding: const EdgeInsets.symmetric(vertical: 3), child: Row(children: [const Icon(Icons.check_circle_rounded, color: Couleurs.vert), const SizedBox(width: 8), Expanded(child: Text(e[i].titre, style: titreCantine.copyWith(fontSize: 16)))])),
        const SizedBox(height: 8),
        for (final i in choixEtapes)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Material(
              color: mauvaise == i ? const Color(0xFFFFE0D6) : Couleurs.orangeClair,
              borderRadius: BorderRadius.circular(20),
              child: InkWell(
                key: Key('choix-etape-$i'),
                borderRadius: BorderRadius.circular(20),
                onTap: () => _choisirEtape(i),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Row(children: [
                    Icon(e[i].adulte ? Icons.supervisor_account_rounded : Icons.child_care_rounded, size: 34, color: e[i].adulte ? const Color(0xFFA34700) : Couleurs.sapin),
                    const SizedBox(width: 12),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(e[i].titre, style: titreCantine.copyWith(fontSize: 19)), Text(e[i].adulte ? 'Avec un adulte' : 'À toi', style: const TextStyle(fontWeight: FontWeight.w700))])),
                  ]),
                ),
              ),
            ),
          ),
      ]),
    ]);
  }

  // ---- Au service ----

  Widget _plat(double t) => Container(
        width: t,
        height: t,
        padding: EdgeInsets.all(t * .09),
        decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle, boxShadow: [BoxShadow(color: Colors.black38, blurRadius: 10, offset: Offset(0, 5))]),
        child: ClipOval(child: recette != null ? PhotoRecette(recette!, largeur: 300) : ColoredBox(color: Couleurs.orangeClair, child: Stack(children: [for (final (i, x) in panier.take(5).indexed) Align(alignment: Alignment(cos(i * 2 * pi / min(5, panier.length)) * .62, sin(i * 2 * pi / min(5, panier.length)) * .62), child: PersoAliment(x, taille: t * .36))]))),
      );

  Widget _service() => LayoutBuilder(
        builder: (context, c) => Column(children: [
          _panneau([_dit(servis.length == table.length ? 'Tout le monde se régale !' : 'Sers une assiette à chaque copain.')]),
          Expanded(
            child: GridView.count(
              crossAxisCount: c.maxWidth > 600 ? 4 : 2,
              childAspectRatio: c.maxWidth > 600 ? .62 : (c.maxWidth / 2) / ((c.maxHeight - 250) / 2).clamp(120, 340),
              physics: const NeverScrollableScrollPhysics(),
              padding: const EdgeInsets.symmetric(horizontal: 12),
              children: [
                for (final (i, e) in table.indexed)
                  DragTarget<int>(
                    onAcceptWithDetails: (_) => _servir(i),
                    builder: (context, survol, _) => Semantics(
                      button: true,
                      label: servis.contains(i) ? '${e.nom} est servi' : 'Servir ${e.nom}',
                      child: GestureDetector(
                        key: Key('servir-$i'),
                        behavior: HitTestBehavior.opaque,
                        onTap: () => _servir(i),
                        child: LayoutBuilder(
                          builder: (context, d) => Stack(alignment: Alignment.bottomCenter, children: [
                            Positioned(left: 0, right: 0, bottom: d.maxHeight * .16, top: 0, child: _Mangeur(eleve: e, servi: servis.contains(i), survol: survol.isNotEmpty)),
                            // la table, devant l'élève
                            Container(height: d.maxHeight * .22, margin: const EdgeInsets.symmetric(horizontal: 6), decoration: BoxDecoration(color: const Color(0xFFE9B676), borderRadius: BorderRadius.circular(14), border: const Border(bottom: BorderSide(color: Color(0xFFB9824A), width: 8)))),
                            Positioned(bottom: d.maxHeight * .08, child: servis.contains(i) ? Entree(echelle: .3, dy: 40, child: _plat(d.maxHeight * .34)) : Container(width: d.maxHeight * .3, height: d.maxHeight * .14, decoration: BoxDecoration(color: Colors.white70, borderRadius: BorderRadius.circular(60)))),
                            Positioned(top: 0, right: 4, child: Etiquette(e.nom)),
                          ]),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          SizedBox(
            height: 126,
            child: Center(
              child: servis.length == table.length
                  ? const Icon(Icons.favorite_rounded, color: Couleurs.rouge, size: 70)
                  : Draggable<int>(key: const Key('plat'), data: 0, feedback: _plat(110), childWhenDragging: Opacity(opacity: .3, child: _plat(110)), child: Flotte(amplitude: 3, child: _plat(110))),
            ),
          ),
        ]),
      );

  // ---- Bravo ----

  Widget _bravo() {
    _direClip(recette != null ? 'cuisine-carte' : 'cuisine-creation');
    final r = recette;
    final (proche, communs) = r == null ? widget.cantine.proche(panier.toSet()) : (r, 0);
    return Stack(children: [
      const Positioned.fill(child: IgnorePointer(child: Confettis())),
      ListView(children: [
        _panneau([
          if (r != null) ...[
            Center(child: Etoiles(etoiles, taille: 48)),
            Text('Tes copains se sont régalés.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Center(child: Entree(echelle: .5, child: CarteRetournee(r, sorte: CartesRecettes.de(widget.progres)[r.id] ?? 1, hauteur: 330))),
            const SizedBox(height: 10),
            Text('Tu gagnes la carte-recette ! Cuisine-la en vrai avec un adulte pour avoir la carte d\'or.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium),
          ] else ...[
            Text('Ta création est servie !', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 10),
            Center(child: _plat(170)),
            const SizedBox(height: 12),
            for (final f in Famille.values)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Row(children: [
                  Icon(f.icone, color: f.couleur, size: 30),
                  const SizedBox(width: 10),
                  Expanded(child: Text(f.nom, style: titreCantine.copyWith(fontSize: 17))),
                  if (panier.any((x) => f.rayons.contains(_a(x).rayon))) const Icon(Icons.check_circle_rounded, color: Couleurs.vert, size: 28) else Text('à ajouter', style: titreCantine.copyWith(fontSize: 15, color: const Color(0xFFA34700))),
                ]),
              ),
            const SizedBox(height: 6),
            Text(
              Famille.values.every((f) => panier.any((x) => f.rayons.contains(_a(x).rayon))) ? 'Bravo : ton assiette est équilibrée, les trois familles sont là !' : 'Une assiette équilibrée réunit les trois familles. Tu peux compléter au repas suivant !',
              key: const Key('equilibre'),
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            if (communs > 1) ...[
              const SizedBox(height: 14),
              Text('Une vraie recette lui ressemble :', style: titreCantine.copyWith(fontSize: 17)),
              const SizedBox(height: 8),
              SizedBox(height: 220, child: TuileRecette(proche, onTap: () => ouvrirRecette(context, widget.cantine, proche, widget.progres))),
            ],
          ],
          const SizedBox(height: 14),
          GrosBouton(key: const Key('rejouer'), texte: 'Encore une recette !', icone: Icons.replay_rounded, onTap: () => setState(() => phase = _Phase.choix)),
          if (r != null && widget.recette == null) TextButton(onPressed: () => ouvrirRecette(context, widget.cantine, r, widget.progres), child: Text('Voir la vraie recette', style: titreCantine.copyWith(fontSize: 17, color: Couleurs.sapin))),
          TextButton(key: const Key('finir'), onPressed: () => Navigator.of(context).maybePop(), child: Text('Terminer', style: titreCantine.copyWith(fontSize: 17, color: Couleurs.encre))),
        ]),
      ]),
    ]);
  }
}

/// Un élève à table : il attend, puis il saute de joie quand il est servi.
class _Mangeur extends StatelessWidget {
  const _Mangeur({required this.eleve, required this.servi, required this.survol});
  final Eleve eleve;
  final bool servi, survol;
  @override
  Widget build(BuildContext context) {
    final image = Image.asset(eleve.image, fit: BoxFit.contain, cacheHeight: 460, excludeFromSemantics: true);
    return AnimatedScale(
      scale: survol ? 1.08 : 1,
      duration: const Duration(milliseconds: 150),
      child: Stack(alignment: Alignment.topCenter, children: [
        Positioned.fill(child: servi ? Flotte(amplitude: 9, duree: const Duration(milliseconds: 520), child: image) : image),
        if (servi) const Positioned(left: 0, top: 20, child: Entree(echelle: .1, dy: 30, child: Icon(Icons.favorite_rounded, color: Couleurs.rouge, size: 38))),
      ]),
    );
  }
}

/// La marmite vue de dessus : les ingrédients tournent avec la cuillère, et la vapeur monte.
class _Marmite extends StatelessWidget {
  const _Marmite(this.dedans, this.melange, this.cuillere);
  final List<String> dedans;
  final double melange;
  final bool cuillere;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
        builder: (context, c) {
          final t = c.maxWidth;
          return Stack(alignment: Alignment.center, children: [
            Positioned.fill(child: CustomPaint(painter: _DessinMarmite(melange))),
            for (final (i, x) in dedans.indexed)
              if (i * 2 * pi / dedans.length + melange * 6 * pi case final a)
                Align(alignment: Alignment(cos(a) * .42, sin(a) * .42), child: Entree(key: ValueKey(x), dy: -120, echelle: .4, child: Opacity(opacity: 1 - melange * .55, child: PersoAliment(x, taille: t * (dedans.length > 5 ? .25 : .31))))),
            if (cuillere)
              Transform.rotate(
                angle: melange * 6 * pi,
                child: Align(alignment: const Alignment(.5, -.5), child: Transform.rotate(angle: pi / 4, child: Container(width: t * .09, height: t * .56, decoration: BoxDecoration(gradient: const LinearGradient(colors: [Color(0xFFC98B4B), Color(0xFFE9B676)]), borderRadius: BorderRadius.circular(40), boxShadow: const [BoxShadow(color: Colors.black38, blurRadius: 8, offset: Offset(3, 5))])))),
              ),
          ]);
        },
      );
}

class _DessinMarmite extends CustomPainter {
  const _DessinMarmite(this.melange);
  final double melange;
  @override
  void paint(Canvas canvas, Size s) {
    final c = s.center(Offset.zero), r = s.width / 2 * .86;
    final anse = Paint()..color = const Color(0xFF8E2F12);
    for (final x in [-1, 1]) {
      canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromCenter(center: c + Offset(x * r * 1.06, 0), width: r * .28, height: r * .5), Radius.circular(r * .12)), anse);
    }
    canvas.drawCircle(c + Offset(0, r * .08), r, Paint()..color = Colors.black38..maskFilter = const MaskFilter.blur(BlurStyle.normal, 14));
    canvas.drawCircle(c, r, Paint()..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFF08A4B), Color(0xFFB4431A)]).createShader(Rect.fromCircle(center: c, radius: r)));
    canvas.drawCircle(c, r * .9, Paint()..color = const Color(0xFF7A2C10));
    final soupe = Color.lerp(const Color(0xFFFCE3B4), const Color(0xFFF0A045), melange)!;
    canvas.drawCircle(c, r * .85, Paint()..shader = RadialGradient(colors: [Color.lerp(soupe, Colors.white, .35)!, soupe]).createShader(Rect.fromCircle(center: c, radius: r * .85)));
    final onde = Paint()..style = PaintingStyle.stroke..strokeWidth = r * .03..strokeCap = StrokeCap.round..color = Colors.white54;
    for (var i = 1; i <= 3; i++) {
      canvas.drawArc(Rect.fromCircle(center: c, radius: r * .22 * i), melange * 6 * pi + i, 1.7, false, onde);
    }
  }

  @override
  bool shouldRepaint(_DessinMarmite o) => o.melange != melange;
}
