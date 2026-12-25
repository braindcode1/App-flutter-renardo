import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cantine.dart';
import '../data/ateliers_pratiques.dart';
import '../data/contenu.dart';
import '../data/familles.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import '../data/passeport.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import 'activite.dart';
import 'atelier_pratique.dart';
import 'album.dart';
import 'aventure.dart';
import 'cantine.dart';
import 'classes.dart';
import 'devoir.dart';
import 'ecole.dart';
import 'jeu_cartes.dart';
import 'jeux.dart';
import 'kits.dart';
import 'parents.dart';
import 'recettes.dart';

/// Une porte commune vers les vraies récompenses de l'application. Aucun bouton
/// ne crée de carte ou de crédit : chacun ouvre la fonctionnalité existante.
class EcranPasseport extends StatefulWidget {
  const EcranPasseport({
    super.key,
    required this.contenu,
    required this.progres,
    this.allerA,
  });
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int>? allerA;

  @override
  State<EcranPasseport> createState() => _EcranPasseportState();
}

class _EcranPasseportState extends State<EcranPasseport> {
  late final _cantine = Cantine.charger();
  Progres get p => widget.progres;
  Contenu get contenu => widget.contenu;

  Widget _ecole() => Scaffold(
    appBar: AppBar(title: const Text('Mon école')),
    body: MonEcole(contenu: contenu, progres: p, visible: true),
  );

  void _vers(Widget page) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => page));
  void _ecoles() => _vers(_ecole());
  void _cartes() => _vers(EcranJeuCartes(contenu: contenu, progres: p));
  void _jeux() => _vers(
    Scaffold(
      appBar: AppBar(title: const Text('Mes jeux')),
      body: SalleDeJeux(contenu: contenu, progres: p, versActivites: _ecoles),
    ),
  );
  void _atlas() =>
      _vers(EcranAlbum(contenu: contenu, progres: p, vue: Vue.monde));
  void _recettes({required bool cartes}) => _vers(
    PageCantine(
      page: (c) => EcranRecettes(cantine: c, progres: p, mesCartes: cartes),
    ),
  );

  void _aventure() {
    // Depuis l'accueil, garder les vrais onglets. Depuis l'album, utiliser le
    // navigateur capturé avant que l'aventure ne ferme ses routes imbriquées.
    final n = Navigator.of(context), c = contenu, progres = p;
    final allerA = widget.allerA;
    void onglet(int i) {
      if (allerA case final aller?) {
        aller(i);
        return;
      }
      if (!n.mounted || i == 0) return;
      final page = switch (i) {
        1 => Scaffold(
          appBar: AppBar(title: const Text('Mon école')),
          body: MonEcole(contenu: c, progres: progres, visible: true),
        ),
        2 => Scaffold(
          appBar: AppBar(title: const Text('Mes jeux')),
          body: SalleDeJeux(
            contenu: c,
            progres: progres,
            versActivites: () => onglet(1),
          ),
        ),
        3 => Scaffold(
          appBar: AppBar(title: const Text('Ma classe')),
          body: Classes(contenu: c, progres: progres),
        ),
        _ => Scaffold(
          appBar: AppBar(title: const Text('Parents')),
          body: Parents(contenu: c, progres: progres),
        ),
      };
      n.push(MaterialPageRoute<void>(builder: (_) => page));
    }

    _vers(EcranAventure(contenu: contenu, progres: p, allerA: onglet));
  }

  void _objectif(ObjectifPasseport o, BuildContext page) {
    final lecon = o.lecon;
    switch (o.action) {
      case SuitePasseport.cours:
        if (lecon != null) EcranActivite.numero(page, contenu, p, lecon.num);
      case SuitePasseport.devoir:
        if (lecon != null)
          Navigator.of(page).push(
            MaterialPageRoute<void>(
              builder: (_) =>
                  EcranDevoir(activite: lecon, contenu: contenu, progres: p),
            ),
          );
      case SuitePasseport.jeu:
        if (o.jeu case final j?)
          FicheJeu.ouvrir(
            page,
            jeu: j,
            contenu: contenu,
            progres: p,
            versActivites: () {
              if (lecon != null && page.mounted)
                EcranActivite.numero(page, contenu, p, lecon.num);
            },
          );
      case SuitePasseport.aventure:
        _aventure();
    }
  }

  void _element(String id) => _vers(
    _EcranElementPasseport(
      contenu: contenu,
      progres: p,
      id: id,
      onObjectif: _objectif,
      onCartes: _cartes,
      onAventure: _aventure,
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Couleurs.creme,
    appBar: AppBar(title: const Text('Mon passeport')),
    body: FutureBuilder<Cantine>(
      future: _cantine,
      builder: (context, cuisine) => ListenableBuilder(
        listenable: p,
        builder: (context, _) {
          final d = PasseportProgression(contenu, p, cantine: cuisine.data);
          return ListView(
            key: const Key('passeport-liste'),
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 30),
            children: [
              _HeroPasseport(d, p.surnom, p.niveauScolaire?.libelle),
              const SizedBox(height: 18),
              _Titre(
                'Mes six éléments',
                sous: 'Tes familles renforcent tes pouvoirs.',
              ),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, c) {
                  final grandTexte =
                      MediaQuery.textScalerOf(context).scale(16) > 20;
                  final colonnes = grandTexte && c.maxWidth < 660
                      ? 1
                      : c.maxWidth >= 660
                      ? 3
                      : c.maxWidth < 310
                      ? 1
                      : 2;
                  final largeur = (c.maxWidth - 10 * (colonnes - 1)) / colonnes;
                  return Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: [
                      for (final e in d.elements)
                        SizedBox(
                          width: largeur,
                          child: _TuileElement(e, () => _element(e.monde.id)),
                        ),
                    ],
                  );
                },
              ),
              const SizedBox(height: 20),
              _Titre(
                'Toutes mes découvertes',
                sous: 'Retrouve tes vraies récompenses au même endroit.',
              ),
              const SizedBox(height: 12),
              _LienPasseport(
                key: const Key('passeport-ecole'),
                titre: 'Mon école',
                nombre: '${d.leconsFaites}/${contenu.activites.length} leçons',
                sous: 'Les cours et leurs étoiles',
                icone: Icons.school_rounded,
                couleur: Couleurs.bleu,
                onTap: _ecoles,
              ),
              _LienPasseport(
                key: const Key('passeport-cartes'),
                titre: 'Mes familles de cartes',
                nombre:
                    '${d.familles} ${d.familles == 1 ? 'réunie' : 'réunies'}',
                sous: '${d.cartes} cartes de famille · ${d.magies} magiques',
                icone: Icons.style_rounded,
                couleur: Couleurs.violet,
                onTap: _cartes,
              ),
              _LienPasseport(
                key: const Key('passeport-jeux'),
                titre: 'Mes jeux',
                nombre: '${d.jeuxReussis}/${jeux.length} réussis',
                sous: '${d.jeuxOuverts} jeux ouverts',
                icone: Icons.sports_esports_rounded,
                couleur: Couleurs.orange,
                onTap: _jeux,
              ),
              _LienPasseport(
                key: const Key('passeport-laboratoire'),
                titre: 'Mon laboratoire',
                nombre:
                    '${p.ateliersReussis().length}/${ateliersPratiques.length} réussis',
                sous: 'Un atelier pratique par leçon',
                icone: Icons.science_rounded,
                couleur: Couleurs.violet,
                onTap: () => EcranLaboratoire.ouvrir(context, contenu, p),
              ),
              _LienPasseport(
                key: const Key('passeport-kits'),
                titre: 'Mon atelier papier',
                nombre: '${d.kitsGagnes}/${kits.length} gagnés',
                sous: '${d.kitsFabriques} fabriqués à la maison',
                icone: Icons.content_cut_rounded,
                couleur: Couleurs.vert,
                onTap: () => _vers(EcranKits(contenu: contenu, progres: p)),
              ),
              _LienPasseport(
                key: const Key('passeport-devoirs'),
                titre: 'Mes devoirs',
                nombre:
                    '${d.cartesDevoirs} carte${d.cartesDevoirs == 1 ? '' : 's'}',
                sous: 'La nature et les objets de Riko',
                icone: Icons.park_rounded,
                couleur: Couleurs.sapin,
                onTap: () => _vers(
                  EcranAlbum(contenu: contenu, progres: p, vue: Vue.devoirs),
                ),
              ),
              const SizedBox(height: 16),
              _Titre(
                'Le monde à découvrir',
                sous:
                    'Les cartes de pays et les recettes du monde se complètent.',
              ),
              const SizedBox(height: 12),
              _LienPasseport(
                key: const Key('passeport-atlas'),
                titre: 'Mon atlas',
                nombre: '${d.pays.length}/${Monde.pays.length} pays',
                sous: d.paysADecouvrir > 0
                    ? '${d.paysADecouvrir} pays à choisir avec tes étoiles'
                    : 'Les leçons en or ouvrent des pays',
                icone: Icons.public_rounded,
                couleur: const Color(0xFF0E8F96),
                onTap: _atlas,
              ),
              _LienPasseport(
                key: const Key('passeport-recettes'),
                titre: 'Mes cartes-recettes',
                nombre:
                    '${d.totalRecettes} carte${d.totalRecettes == 1 ? '' : 's'}',
                sous:
                    '${d.recettesArgent} jouée${d.recettesArgent == 1 ? '' : 's'} (argent) · ${d.recettesOr} cuisinée${d.recettesOr == 1 ? '' : 's'} avec un adulte (or)',
                icone: Icons.restaurant_rounded,
                couleur: const Color(0xFFB3266E),
                onTap: () => _recettes(cartes: d.totalRecettes > 0),
              ),
              if (cuisine.hasData)
                _CuisineAtlas(
                  d,
                  onTap: () => _recettes(cartes: d.recettesOr > 0),
                ),
              const SizedBox(height: 16),
              _LienPasseport(
                key: const Key('passeport-aventure'),
                titre: 'Mon aventure',
                nombre: '${d.cristaux}/6 lumières',
                sous:
                    '${d.missions} mission${d.missions == 1 ? ' réussie' : 's réussies'} dans les mondes',
                icone: Icons.explore_rounded,
                couleur: Couleurs.violet,
                onTap: _aventure,
              ),
              const SizedBox(height: 10),
              const Text(
                'C’est ton voyage. Choisis ce qui te plaît, sans te presser !',
                textAlign: TextAlign.center,
                style: TextStyle(fontWeight: FontWeight.w700),
              ),
            ],
          );
        },
      ),
    ),
  );
}

class _Titre extends StatelessWidget {
  const _Titre(this.titre, {this.sous});
  final String titre;
  final String? sous;
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(titre, style: Theme.of(context).textTheme.headlineSmall),
      if (sous != null)
        Text(sous!, style: Theme.of(context).textTheme.bodyMedium),
    ],
  );
}

class _HeroPasseport extends StatelessWidget {
  const _HeroPasseport(this.d, this.prenom, this.niveau);
  final PasseportProgression d;
  final String prenom;
  final String? niveau;
  @override
  Widget build(BuildContext context) => Container(
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(26),
      gradient: const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xFF1F5B45), Color(0xFF153C56)],
      ),
      boxShadow: [
        BoxShadow(
          color: Couleurs.sapin.withValues(alpha: .18),
          blurRadius: 16,
          offset: const Offset(0, 5),
        ),
      ],
    ),
    padding: const EdgeInsets.all(15),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'PASSEPORT DE RIKO',
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: .8),
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 1.7,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    prenom.isEmpty ? 'Mon voyage' : 'Bravo, $prenom !',
                    style: Theme.of(
                      context,
                    ).textTheme.headlineMedium!.copyWith(color: Colors.white),
                  ),
                  Text(
                    niveau == null
                        ? 'Apprends, joue et explore'
                        : 'Ton parcours • $niveau',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Container(
              width: 65,
              height: 65,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white.withValues(alpha: .15),
                border: Border.all(color: Couleurs.or, width: 2),
              ),
              child: ClipOval(
                child: Image.asset(
                  'assets/renardeau/renardeau-tete.webp',
                  fit: BoxFit.contain,
                  errorBuilder: (_, _, _) => const Icon(
                    Icons.explore_rounded,
                    color: Couleurs.or,
                    size: 44,
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _StatHero(
                Icons.auto_awesome_rounded,
                '${d.cartes}',
                'Cartes de famille',
              ),
            ),
            const SizedBox(width: 6),
            Expanded(
              child: _StatHero(
                Icons.diamond_rounded,
                '${d.cristaux}/6',
                'Lumières',
              ),
            ),
            const SizedBox(width: 6),
            Expanded(
              child: _StatHero(
                Icons.public_rounded,
                '${d.pays.length}',
                'Pays',
              ),
            ),
          ],
        ),
      ],
    ),
  );
}

class _StatHero extends StatelessWidget {
  const _StatHero(this.icone, this.nombre, this.texte);
  final IconData icone;
  final String nombre, texte;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 3),
    decoration: BoxDecoration(
      color: Colors.white.withValues(alpha: .12),
      borderRadius: BorderRadius.circular(16),
    ),
    child: Column(
      children: [
        Icon(icone, color: Couleurs.or, size: 21),
        Text(
          nombre,
          style: const TextStyle(
            fontFamily: 'Baloo2',
            color: Colors.white,
            fontSize: 22,
            height: 1.15,
            fontWeight: FontWeight.w800,
          ),
        ),
        Text(
          texte,
          textAlign: TextAlign.center,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 11,
            height: 1.2,
            fontWeight: FontWeight.w700,
          ),
        ),
      ],
    ),
  );
}

Color _couleur(ElementPasseport e) =>
    e.monde.id == 'harmonie' ? amour.couleur : e.monde.element.couleur;
IconData _icone(ElementPasseport e) =>
    e.monde.id == 'harmonie' ? amour.icone : e.monde.element.icone;
Widget _medaille(ElementPasseport e, double taille) => e.monde.id == 'harmonie'
    ? Icon(_icone(e), color: Colors.white, size: taille * .58)
    : ClipOval(
        child: Image.asset(
          e.monde.element.embleme,
          width: taille,
          height: taille,
          fit: BoxFit.cover,
          errorBuilder: (_, _, _) =>
              Icon(_icone(e), color: Colors.white, size: taille * .58),
        ),
      );

class _TuileElement extends StatelessWidget {
  const _TuileElement(this.e, this.onTap);
  final ElementPasseport e;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final c = _couleur(e);
    return Material(
      color: Colors.white,
      elevation: 1.5,
      shadowColor: c.withValues(alpha: .20),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: c.withValues(alpha: .18)),
      ),
      child: InkWell(
        key: Key('passeport-element-${e.monde.id}'),
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: c,
                    radius: 19,
                    child: _medaille(e, 38),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      e.titre,
                      style: const TextStyle(
                        fontFamily: 'Baloo2',
                        fontWeight: FontWeight.w800,
                        fontSize: 20,
                        height: 1.15,
                      ),
                    ),
                  ),
                  if (e.cristal)
                    Icon(Icons.diamond_rounded, size: 17, color: c),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                e.palier,
                style: TextStyle(
                  color: c,
                  fontWeight: FontWeight.w800,
                  fontSize: 15,
                ),
              ),
              const SizedBox(height: 5),
              Row(
                children: [
                  for (var i = 1; i <= 3; i++)
                    Expanded(
                      child: Container(
                        height: 5,
                        margin: EdgeInsets.only(right: i == 3 ? 0 : 4),
                        decoration: BoxDecoration(
                          color: i <= e.rang ? c : c.withValues(alpha: .13),
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 5),
              Text(
                '${e.familles}/${e.totalFamilles} familles',
                style: const TextStyle(
                  fontWeight: FontWeight.w700,
                  fontSize: 13,
                ),
              ),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      '${e.cartes} cartes',
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                      ),
                    ),
                  ),
                  Icon(Icons.chevron_right_rounded, color: c, size: 20),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _LienPasseport extends StatelessWidget {
  const _LienPasseport({
    super.key,
    required this.titre,
    required this.nombre,
    required this.sous,
    required this.icone,
    required this.couleur,
    required this.onTap,
  });
  final String titre, nombre, sous;
  final IconData icone;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Material(
      color: Colors.white,
      elevation: 1,
      shadowColor: Couleurs.encre.withValues(alpha: .08),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(20),
        side: BorderSide(color: couleur.withValues(alpha: .12)),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              CircleAvatar(
                backgroundColor: couleur,
                radius: 25,
                child: Icon(icone, size: 28, color: Colors.white),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(titre, style: Theme.of(context).textTheme.titleLarge),
                    Text(
                      nombre,
                      style: TextStyle(
                        color: couleur,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    Text(
                      sous,
                      style: Theme.of(
                        context,
                      ).textTheme.bodyMedium!.copyWith(fontSize: 13),
                    ),
                  ],
                ),
              ),
              Icon(Icons.chevron_right_rounded, color: couleur, size: 26),
            ],
          ),
        ),
      ),
    ),
  );
}

class _CuisineAtlas extends StatelessWidget {
  const _CuisineAtlas(this.d, {required this.onTap});
  final PasseportProgression d;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(14),
    decoration: BoxDecoration(
      color: const Color(0xFFE0F3E9),
      borderRadius: BorderRadius.circular(22),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Mes cuisines du monde',
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 6),
        Text(
          d.paysCuisines.isEmpty
              ? 'Cuisine avec un adulte pour gagner une carte-recette or. Tu découvriras aussi son pays !'
              : '${d.paysCuisines.length} pays cuisiné${d.paysCuisines.length == 1 ? '' : 's'} en vrai, dont ${d.paysEtCuisines} déjà dans ton atlas. Les deux collections restent à toi.',
        ),
        if (d.paysCuisines.isNotEmpty)
          Wrap(
            spacing: 8,
            runSpacing: 5,
            children: [
              for (final code in d.paysCuisines.take(4))
                Chip(
                  avatar: Image.asset(
                    Monde.de(code).drapeau,
                    width: 23,
                    height: 16,
                    fit: BoxFit.cover,
                    errorBuilder: (_, _, _) =>
                        const Icon(Icons.flag_rounded, size: 20),
                  ),
                  label: Text(Monde.de(code).nom),
                ),
            ],
          ),
        TextButton.icon(
          onPressed: onTap,
          icon: const Icon(Icons.restaurant_menu_rounded),
          label: const Text('Explorer les recettes'),
        ),
      ],
    ),
  );
}

class _EcranElementPasseport extends StatelessWidget {
  const _EcranElementPasseport({
    required this.contenu,
    required this.progres,
    required this.id,
    required this.onObjectif,
    required this.onCartes,
    required this.onAventure,
  });
  final Contenu contenu;
  final Progres progres;
  final String id;
  final void Function(ObjectifPasseport, BuildContext) onObjectif;
  final VoidCallback onCartes, onAventure;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: progres,
    builder: (context, _) {
      final e = PasseportProgression(
            contenu,
            progres,
          ).elements.firstWhere((e) => e.monde.id == id),
          c = _couleur(e),
          t = Theme.of(context).textTheme;
      return Scaffold(
        appBar: AppBar(title: Text('Mon élément · ${e.titre}')),
        body: ListView(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 24),
          children: [
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [c, Color.lerp(c, Couleurs.encre, .55)!],
                ),
                borderRadius: BorderRadius.circular(26),
                boxShadow: [
                  BoxShadow(
                    color: c.withValues(alpha: .20),
                    blurRadius: 14,
                    offset: const Offset(0, 5),
                  ),
                ],
              ),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 70,
                        height: 70,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white.withValues(alpha: .2),
                        ),
                        child: _medaille(e, 70),
                      ),
                      const SizedBox(width: 15),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              e.palier,
                              style: t.headlineMedium!.copyWith(
                                color: Colors.white,
                              ),
                            ),
                            Text(
                              'Affinité ${e.rang}/3',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      for (var i = 1; i <= 3; i++)
                        Expanded(
                          child: Padding(
                            padding: const EdgeInsets.only(right: 4),
                            child: Icon(
                              i <= e.rang
                                  ? Icons.star_rounded
                                  : Icons.star_border_rounded,
                              size: 33,
                              color: Couleurs.or,
                            ),
                          ),
                        ),
                      const SizedBox(width: 10),
                      Expanded(
                        flex: 3,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              e.cristal
                                  ? 'Cristal allumé'
                                  : 'Cristal à rallumer',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            Text(
                              e.cristal
                                  ? 'Ton pouvoir est prêt !'
                                  : 'Les cartes renforcent le pouvoir après le cristal.',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),
            _Titre(
              'Mon prochain pas',
              sous: 'Une idée pour avancer à ton rythme.',
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(22),
                border: Border.all(color: c.withValues(alpha: .5), width: 2),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(e.objectif.titre, style: t.titleLarge),
                  const SizedBox(height: 6),
                  Text(e.objectif.detail, style: t.bodyLarge),
                  const SizedBox(height: 12),
                  FilledButton.icon(
                    key: const Key('passeport-objectifs-action'),
                    icon: const Icon(Icons.arrow_forward_rounded),
                    label: const Text('C’est parti !'),
                    style: FilledButton.styleFrom(backgroundColor: c),
                    onPressed: () => onObjectif(e.objectif, context),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),
            _Titre('Mes progrès'),
            const SizedBox(height: 10),
            _ProgresElement(
              icone: Icons.school_rounded,
              label: 'Leçons',
              nombre: '${e.faites}/${e.totalLecons}',
              valeur: e.totalLecons == 0 ? 0 : e.faites / e.totalLecons,
              c: c,
            ),
            _ProgresElement(
              icone: Icons.style_rounded,
              label: 'Familles réunies',
              nombre: '${e.familles}/${e.totalFamilles}',
              valeur: e.totalFamilles == 0 ? 0 : e.familles / e.totalFamilles,
              c: c,
            ),
            _ProgresElement(
              icone: Icons.auto_awesome_rounded,
              label: 'Cartes de famille',
              nombre: '${e.cartes}',
              c: c,
            ),
            _ProgresElement(
              icone: Icons.diamond_rounded,
              label: 'Cartes magiques',
              nombre: '${e.magies}',
              c: c,
            ),
            const SizedBox(height: 10),
            OutlinedButton.icon(
              onPressed: onCartes,
              style: OutlinedButton.styleFrom(
                foregroundColor: c,
                minimumSize: const Size.fromHeight(48),
                textStyle: const TextStyle(
                  fontFamily: 'Baloo2',
                  fontWeight: FontWeight.w800,
                  fontSize: 16,
                ),
                side: BorderSide(color: c.withValues(alpha: .55)),
              ),
              icon: const Icon(Icons.style_rounded),
              label: const Text('Ouvrir mon jeu de cartes'),
            ),
            OutlinedButton.icon(
              onPressed: onAventure,
              style: OutlinedButton.styleFrom(
                foregroundColor: c,
                minimumSize: const Size.fromHeight(48),
                textStyle: const TextStyle(
                  fontFamily: 'Baloo2',
                  fontWeight: FontWeight.w800,
                  fontSize: 16,
                ),
                side: BorderSide(color: c.withValues(alpha: .55)),
              ),
              icon: const Icon(Icons.explore_rounded),
              label: const Text('Ouvrir l’aventure'),
            ),
          ],
        ),
      );
    },
  );
}

class _ProgresElement extends StatelessWidget {
  const _ProgresElement({
    required this.icone,
    required this.label,
    required this.nombre,
    required this.c,
    this.valeur,
  });
  final IconData icone;
  final String label, nombre;
  final Color c;
  final double? valeur;
  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(bottom: 8),
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(16),
    ),
    child: Column(
      children: [
        Row(
          children: [
            Icon(icone, color: c),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                label,
                style: const TextStyle(fontWeight: FontWeight.w800),
              ),
            ),
            Text(
              nombre,
              style: TextStyle(
                color: c,
                fontWeight: FontWeight.w900,
                fontSize: 16,
              ),
            ),
          ],
        ),
        if (valeur case final v?)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: LinearProgressIndicator(
              value: v.clamp(0, 1),
              color: c,
              backgroundColor: c.withValues(alpha: .12),
              borderRadius: BorderRadius.circular(12),
              minHeight: 8,
            ),
          ),
      ],
    ),
  );
}
