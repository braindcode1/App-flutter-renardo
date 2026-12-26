import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/cantine.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart' show BoutonEcouter, EcouterClips;
import 'chaine.dart';
import 'courses.dart';
import 'cuisiner.dart';
import 'livre_recettes.dart';
import 'mini_jeux.dart';
import 'recettes.dart';

const _jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const moisDeLAnnee = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
String dateEnLettres(DateTime d) => '${_jours[d.weekday - 1]} ${d.day == 1 ? '1er' : d.day} ${moisDeLAnnee[d.month - 1]}';
String _majuscule(String s) => s[0].toUpperCase() + s.substring(1);

/// Ouvre une page de la cantine quand ses données sont lues.
class PageCantine extends StatelessWidget {
  const PageCantine({super.key, required this.page});
  final Widget Function(Cantine c) page;
  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: Cantine.charger(),
        builder: (context, s) => s.hasData
            ? page(s.data!)
            : Scaffold(
                body: s.hasError
                    ? const Center(child: Padding(padding: EdgeInsets.all(30), child: Text('La cantine n\'a pas pu ouvrir. Ferme l\'application, puis recommence.', textAlign: TextAlign.center)))
                    : Stack(fit: StackFit.expand, children: [
                        Image.asset('assets/cantine/decor-cantine.webp', fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.orangeClair)),
                        Center(child: Container(padding: const EdgeInsets.all(26), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(30)), child: Column(mainAxisSize: MainAxisSize.min, children: [Text('La cantine ouvre…', style: Theme.of(context).textTheme.titleLarge), const SizedBox(height: 14), const CircularProgressIndicator()]))),
                      ]),
              ),
      );
}

/// « La cantine FoodEatUp » : le menu du jour, les recettes, les aliments, les repas et le grand jeu.
class EcranCantine extends StatelessWidget {
  const EcranCantine({super.key, required this.cantine, required this.progres, this.onLecon, this.date});
  final Cantine cantine;
  final Progres progres;

  /// Ouvre une leçon par son numéro.
  final void Function(BuildContext context, int lecon)? onLecon;
  final DateTime? date;

  static const phrase = 'Bienvenue à la cantine ! Regarde le menu du jour, puis viens cuisiner.';

  static Future<void> ouvrir(BuildContext context, Progres p, {void Function(BuildContext, int)? onLecon}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => PageCantine(page: (c) => EcranCantine(cantine: c, progres: p, onLecon: onLecon))));

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, d = date ?? Progres.maintenant(), jour = cantine.jour(d);
    void vers(Widget w) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => w));
    return Scaffold(
      body: LayoutBuilder(builder: (context, c) {
        final large = c.maxWidth >= 720, marge = large ? (c.maxWidth - 960).clamp(48, double.infinity) / 2 : 16.0;
        return ListView(key: const Key('cantine'), padding: EdgeInsets.zero, children: [
          _Salle(progres: progres, hauteur: large ? 340 : 292),
          Transform.translate(
            offset: const Offset(0, -30),
            child: Container(
              decoration: const BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.vertical(top: Radius.circular(32))),
              padding: EdgeInsets.fromLTRB(marge, 20, marge, 10),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                _Affiche(
                  key: const Key('cantine-chaine'),
                  image: 'assets/cantine/decor-marche.webp',
                  titre: 'Miamonde, la chaîne de cuisine',
                  texte: 'Les dessins animés des végéfruités, avec leurs recettes.',
                  bouton: 'Regarder',
                  couleur: const Color(0xFFC8372D),
                  persos: const ['tommy-tomate', 'capitaine-carotte', 'brocolina'],
                  onTap: () => vers(EcranChaine(cantine: cantine, progres: progres, onLecon: onLecon)),
                ),
                const SizedBox(height: 22),
                Text('Le menu du jour', style: t.headlineSmall),
                Text(_majuscule(dateEnLettres(d)), style: titreCantine.copyWith(fontSize: 16, color: Couleurs.orange)),
                const SizedBox(height: 10),
                _Ardoise(cantine: cantine, menu: jour.dejeuner, progres: progres),
                const SizedBox(height: 12),
                Row(children: [
                  Expanded(child: _Raccourci(key: const Key('cantine-semaine'), icone: Icons.calendar_month_rounded, nom: 'Menus de la semaine', couleur: Couleurs.bleu, onTap: () => vers(EcranSemaine(cantine: cantine, progres: progres, date: d)))),
                  const SizedBox(width: 12),
                  Expanded(child: _Raccourci(key: const Key('cantine-journee'), icone: Icons.wb_sunny_rounded, nom: 'Ma journée idéale', couleur: const Color(0xFFD98200), onTap: () => vers(EcranJournee(cantine: cantine, progres: progres, date: d, onLecon: onLecon)))),
                ]),
                const SizedBox(height: 12),
                _Raccourci(key: const Key('cantine-courses'), icone: Icons.shopping_basket_rounded, nom: 'Ma liste de courses', detail: 'Avec tes recettes, à cocher en famille', couleur: Couleurs.vert, onTap: () => ouvrirCourses(context, cantine, progres)),
                const SizedBox(height: 22),
                Text('En cuisine, chef !', style: t.headlineSmall),
                const SizedBox(height: 10),
                _Affiche(
                  key: const Key('cantine-jouer'),
                  image: 'assets/cantine/decor-cuisine.webp',
                  titre: 'Le grand jeu de la cantine',
                  texte: 'Trouve les ingrédients, cuisine, puis sers tes copains.',
                  bouton: 'Cuisiner',
                  couleur: Couleurs.orange,
                  persos: const ['capitaine-carotte', 'brocolina', 'tommy-tomate'],
                  onTap: () => EcranCuisiner.ouvrir(context, cantine, progres),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 176,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: miniJeux.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 12),
                    itemBuilder: (context, i) => VignetteMiniJeu(miniJeux[i], progres: progres),
                  ),
                ),
                const SizedBox(height: 22),
                Row(children: [Expanded(child: Text('Les recettes FoodEatUp', style: t.headlineSmall)), TextButton(key: const Key('toutes-recettes'), onPressed: () => vers(EcranRecettes(cantine: cantine, progres: progres)), child: Text('Tout voir', style: titreCantine.copyWith(fontSize: 17, color: Couleurs.orange)))]),
                const Text('1 499 recettes à cuisiner avec tes parents.', style: TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  padding: EdgeInsets.zero,
                  crossAxisCount: 4,
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: large ? 1.7 : .82,
                  children: [for (final r in Repas.values) _TuileRepas(r, onTap: () => vers(EcranRecettes(cantine: cantine, progres: progres, repas: r)))],
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 128,
                  child: ListView(scrollDirection: Axis.horizontal, children: [
                    for (final f in const ['noel', 'nouvel-an', 'paques']) _Fete(cantine: cantine, cle: f, nom: fetesCantine[f]!.$1, onTap: () => vers(EcranRecettes(cantine: cantine, progres: progres, fete: f))),
                    _Fete(cantine: cantine, cle: 'monde', nom: '100 pays', onTap: () => vers(EcranPays(cantine: cantine, progres: progres))),
                  ]),
                ),
                const SizedBox(height: 22),
                Text('Les aliments se présentent', style: t.headlineSmall),
                Text('${cantine.aliments.length} végéfruités et leurs amis te racontent ce qu\'ils apportent.', style: const TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 10),
                _Affiche(
                  key: const Key('cantine-aliments'),
                  image: 'assets/cantine/decor-marche.webp',
                  titre: 'Le marché des aliments',
                  texte: 'Fruits, légumes, poissons, épicerie… et leurs super-pouvoirs.',
                  bouton: 'Visiter',
                  couleur: Couleurs.sapin,
                  persos: const ['kevin-kiwi', 'aurelia-aubergine', 'fraicha'],
                  onTap: () => vers(EcranAliments(cantine: cantine, progres: progres)),
                ),
                const SizedBox(height: 22),
                Text('Les repas de la journée', style: t.headlineSmall),
                const SizedBox(height: 10),
                for (final m in moments) Padding(padding: const EdgeInsets.only(bottom: 10), child: _LigneMoment(m, onTap: () => vers(EcranMoment(moment: m, auto: progres.lectureAuto, onLecon: onLecon)))),
                const SizedBox(height: 14),
                Text('À collectionner et à imprimer', style: t.headlineSmall),
                const SizedBox(height: 10),
                ListenableBuilder(
                  listenable: progres,
                  builder: (context, _) {
                    final g = CartesRecettes.de(progres);
                    return _Raccourci(key: const Key('cantine-cartes'), icone: Icons.style_rounded, nom: 'Mes cartes-recettes', detail: g.isEmpty ? 'Cuisine pour gagner la première' : '${g.length} carte${g.length > 1 ? 's' : ''}, dont ${g.values.where((v) => v == 2).length} en or', couleur: const Color(0xFFB97A00), onTap: () => vers(EcranRecettes(cantine: cantine, progres: progres, mesCartes: true)));
                  },
                ),
                const SizedBox(height: 10),
                _Raccourci(key: const Key('cantine-livre'), icone: Icons.menu_book_rounded, nom: 'Le livre de recettes de l\'école de Riko', detail: 'À télécharger ou à imprimer', couleur: Couleurs.noel, onTap: () => vers(EcranLivreRecettes(cantine: cantine, progres: progres))),
                const SizedBox(height: 20),
              ]),
            ),
          ),
        ]);
      }),
    );
  }
}

/// La salle de la cantine, avec l'enfant et ses copains à table.
class _Salle extends StatelessWidget {
  const _Salle({required this.progres, required this.hauteur});
  final Progres progres;
  final double hauteur;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Equipe.guide,
        builder: (context, _) {
          final moi = Avatar.de(), amis = [for (final e in eleves) if (e.id != moi.id) e];
          Widget debout(Eleve e, double h, int i) => Flotte(amplitude: 3, duree: Duration(milliseconds: 2100 + 260 * i), child: Image.asset(e.image, height: h, cacheHeight: 460, excludeFromSemantics: true));
          return SizedBox(
            height: hauteur,
            child: Stack(alignment: Alignment.bottomCenter, children: [
              Positioned.fill(child: Image.asset('assets/cantine/decor-cantine.webp', fit: BoxFit.cover, alignment: const Alignment(0, -.1), excludeFromSemantics: true, errorBuilder: (_, _, _) => const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xFFFFE3B8), Color(0xFFF5B36A)]))))),
              const Positioned(left: 0, right: 0, top: 0, height: 130, child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xCC5A2A08), Colors.transparent])))),
              Positioned(bottom: 26, child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [debout(amis[2], 130, 1), debout(moi, 152, 0), debout(amis[7], 130, 2)])),
              SafeArea(
                child: Align(
                  alignment: Alignment.topCenter,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(8, 6, 14, 0),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      IconButton.filled(style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(48, 48)), tooltip: 'Retour', onPressed: () => Navigator.of(context).maybePop(), icon: const Icon(Icons.arrow_back_rounded)),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text('La cantine', style: titreCantine.copyWith(fontSize: 32, color: Colors.white, shadows: const [Shadow(blurRadius: 10, color: Colors.black54)])),
                          Text('FoodEatUp', style: titreCantine.copyWith(fontSize: 19, color: const Color(0xFFFFD98A), shadows: const [Shadow(blurRadius: 8, color: Colors.black54)])),
                        ]),
                      ),
                      const BoutonEcouter(EcranCantine.phrase, clip: 'cantine-bienvenue'),
                    ]),
                  ),
                ),
              ),
            ]),
          );
        },
      );
}

/// Le menu, écrit sur l'ardoise de la cantine ; on touche un plat pour ouvrir sa recette.
class _Ardoise extends StatelessWidget {
  const _Ardoise({required this.cantine, required this.menu, required this.progres, this.compact = false});
  final Cantine cantine;
  final Menu menu;
  final Progres progres;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    Widget ligne(Widget image, String quoi, String nom, VoidCallback? onTap, {Key? key}) => InkWell(
          key: key,
          onTap: onTap,
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 5),
            child: Row(children: [
              ClipRRect(borderRadius: BorderRadius.circular(14), child: SizedBox(width: compact ? 60 : 78, height: compact ? 48 : 60, child: image)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(quoi, style: titreCantine.copyWith(fontSize: 14, color: const Color(0xFFFFD98A))),
                  Text(nom, maxLines: 2, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: compact ? 16 : 17.5, color: Colors.white)),
                ]),
              ),
              if (onTap != null) const Icon(Icons.chevron_right_rounded, color: Colors.white70),
            ]),
          ),
        );
    Widget aliment(Aliment a, String quoi) => ligne(ColoredBox(color: Colors.white, child: PersoAliment(a.id)), quoi, a.nom, () => ouvrirAliment(context, cantine, a, progres));
    return Container(
      decoration: BoxDecoration(color: const Color(0xFF26463B), borderRadius: BorderRadius.circular(26), border: Border.all(color: const Color(0xFFB9824A), width: 7)),
      padding: const EdgeInsets.fromLTRB(14, 10, 10, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        if (menu.theme != null) Padding(padding: const EdgeInsets.only(bottom: 4), child: Align(alignment: Alignment.centerLeft, child: Etiquette(menu.theme!, icone: Icons.auto_awesome_rounded, couleur: const Color(0xFF5A3A00), fond: const Color(0xFFFFD98A)))),
        for (final r in menu.plats) ligne(PhotoRecette(r, largeur: 240), r.repas.nom, r.nom, () => ouvrirRecette(context, cantine, r, progres), key: Key('menu-${r.repas.id}')),
        if (menu.laitage != null) aliment(menu.laitage!, 'Produit laitier'),
        if (menu.fruit != null) aliment(menu.fruit!, 'Fruit de saison'),
        Padding(padding: const EdgeInsets.only(top: 6), child: Text('${menu.pain ? 'Avec du pain, et de' : 'Avec de'} l\'eau à volonté.', style: titreCantine.copyWith(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white70))),
      ]),
    );
  }
}

class _Raccourci extends StatelessWidget {
  const _Raccourci({super.key, required this.icone, required this.nom, required this.couleur, required this.onTap, this.detail});
  final IconData icone;
  final String nom;
  final String? detail;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Carte(
        padding: const EdgeInsets.fromLTRB(12, 12, 10, 12),
        onTap: onTap,
        child: Row(children: [
          Container(width: 46, height: 46, decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(15)), child: Icon(icone, color: Colors.white, size: 28)),
          const SizedBox(width: 10),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(nom, style: titreCantine.copyWith(fontSize: 16.5)), if (detail != null) Text(detail!, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14))])),
        ]),
      );
}

/// Une grande affiche illustrée, avec ses végéfruités et un bouton.
class _Affiche extends StatelessWidget {
  const _Affiche({super.key, required this.image, required this.titre, required this.texte, required this.bouton, required this.couleur, required this.persos, required this.onTap});
  final String image, titre, texte, bouton;
  final Color couleur;
  final List<String> persos;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: couleur,
        elevation: 3,
        borderRadius: BorderRadius.circular(28),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            SizedBox(
              height: 172,
              child: Stack(alignment: Alignment.bottomCenter, children: [
                Positioned.fill(child: Image.asset(image, fit: BoxFit.cover, alignment: const Alignment(0, .3), excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: couleur.withValues(alpha: .35)))),
                Row(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.end, children: [
                  for (final (i, p) in persos.indexed) Flotte(amplitude: 4, duree: Duration(milliseconds: 1900 + 300 * i), child: Image.asset('assets/cantine/persos/$p.webp', height: i == 1 ? 142 : 122, cacheHeight: 420, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox.shrink())),
                ]),
              ]),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 12, 14, 14),
              child: Row(children: [
                Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(titre, style: titreCantine.copyWith(fontSize: 21, color: Colors.white)), const SizedBox(height: 2), Text(texte, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, height: 1.25))])),
                const SizedBox(width: 10),
                Container(padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 11), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)), child: Text(bouton, style: titreCantine.copyWith(fontSize: 17, color: couleur))),
              ]),
            ),
          ]),
        ),
      );
}

class _TuileRepas extends StatelessWidget {
  const _TuileRepas(this.r, {required this.onTap});
  final Repas r;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: r.couleur,
        borderRadius: BorderRadius.circular(20),
        child: InkWell(
          key: Key('tuile-${r.id}'),
          borderRadius: BorderRadius.circular(20),
          onTap: onTap,
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(r.icone, color: Colors.white, size: 36),
            const SizedBox(height: 4),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: FittedBox(fit: BoxFit.scaleDown, child: Text(r == Repas.petitDej ? 'Petits\ndéjeuners' : r == Repas.accompagnement ? 'Avec\nle plat' : r.pluriel, textAlign: TextAlign.center, style: titreCantine.copyWith(fontSize: 15, color: Colors.white)))),
          ]),
        ),
      );
}

class _Fete extends StatelessWidget {
  const _Fete({required this.cantine, required this.cle, required this.nom, required this.onTap});
  final Cantine cantine;
  final String cle, nom;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final l = [for (final r in cantine.recettes) if (cle == 'monde' ? r.pays != null : r.fete == cle) r], photo = l.isEmpty ? null : l.firstWhere((r) => r.repas == Repas.dessert && r.n % 3 == 0, orElse: () => l.first);
    return Padding(
      padding: const EdgeInsets.only(right: 12),
      child: SizedBox(
        width: 168,
        child: Material(
          borderRadius: BorderRadius.circular(22),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: Key('fete-$cle'),
            onTap: onTap,
            child: Stack(fit: StackFit.expand, children: [
              if (photo != null) PhotoRecette(photo, largeur: 340),
              const DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Colors.transparent, Color(0xD9000000)], stops: [.25, 1]))),
              Positioned(left: 12, right: 10, bottom: 8, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text('${cle == 'monde' ? '🌍' : fetesCantine[cle]!.$2} $nom', maxLines: 1, style: titreCantine.copyWith(fontSize: 19, color: Colors.white)), Text('${l.length} recettes', style: titreCantine.copyWith(fontSize: 14, color: const Color(0xFFFFD98A)))])),
            ]),
          ),
        ),
      ),
    );
  }
}

class _LigneMoment extends StatelessWidget {
  const _LigneMoment(this.m, {required this.onTap});
  final Moment m;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Carte(
        key: Key('moment-${m.lecon}'),
        padding: const EdgeInsets.all(12),
        onTap: onTap,
        child: Row(children: [
          Container(width: 56, height: 56, decoration: BoxDecoration(color: m.couleur, shape: BoxShape.circle), child: Icon(m.icone, color: Colors.white, size: 32)),
          const SizedBox(width: 12),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(m.nom, style: titreCantine.copyWith(fontSize: 19)), Text(m.assiette.first, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700))])),
          Icon(Icons.chevron_right_rounded, color: m.couleur, size: 32),
        ]),
      );
}

/// Un repas expliqué : pourquoi, quoi mettre dans l'assiette, une astuce, et sa leçon.
class EcranMoment extends StatelessWidget {
  const EcranMoment({super.key, required this.moment, this.auto = false, this.onLecon});
  final bool auto;
  final Moment moment;
  final void Function(BuildContext context, int lecon)? onLecon;
  @override
  Widget build(BuildContext context) {
    final m = moment, t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: Text(m.nom), actions: [EcouterClips([clipVoix('repas', m.nom.substring(3)), '${clipVoix('repas', m.nom.substring(3))}-astuce'], auto: auto, couleur: m.couleur)]),
      body: ListView(padding: const EdgeInsets.fromLTRB(16, 4, 16, 28), children: [
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(color: m.couleur, borderRadius: BorderRadius.circular(28)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [Icon(m.icone, color: Colors.white, size: 44), const SizedBox(width: 12), Expanded(child: Text('À quoi sert ${m.nom.toLowerCase()} ?', style: titreCantine.copyWith(fontSize: 24, color: Colors.white)))]),
            const SizedBox(height: 10),
            Text(m.pourquoi, style: titreCantine.copyWith(fontSize: 18, fontWeight: FontWeight.w700, height: 1.35, color: Colors.white)),
          ]),
        ),
        const SizedBox(height: 14),
        Carte(
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Dans ton assiette', style: t.titleLarge),
            const SizedBox(height: 10),
            Center(child: ClipRRect(borderRadius: BorderRadius.circular(24), child: Image.asset(m.lecon == 728 || m.lecon == 730 ? 'assets/cantine/decor-assiette.webp' : 'assets/cantine/decor-plateau.webp', height: 190, width: double.infinity, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox.shrink()))),
            const SizedBox(height: 10),
            for (final a in m.assiette) Padding(padding: const EdgeInsets.symmetric(vertical: 6), child: Row(children: [Icon(Icons.check_circle_rounded, color: m.couleur, size: 28), const SizedBox(width: 10), Expanded(child: Text(a, style: t.bodyLarge))])),
          ]),
        ),
        const SizedBox(height: 14),
        Carte(couleur: Couleurs.papier, child: Row(children: [const Icon(Icons.lightbulb_rounded, color: Color(0xFFB97A00), size: 36), const SizedBox(width: 12), Expanded(child: Text(m.astuce, style: t.bodyLarge))])),
        const SizedBox(height: 18),
        if (onLecon != null) FilledButton.icon(key: const Key('lecon-du-repas'), onPressed: () => onLecon!(context, m.lecon), icon: const Icon(Icons.school_rounded), label: const Text('Voir la leçon')),
      ]),
    );
  }
}

/// Les menus de la semaine : un onglet par jour.
class EcranSemaine extends StatefulWidget {
  const EcranSemaine({super.key, required this.cantine, required this.progres, required this.date});
  final Cantine cantine;
  final Progres progres;
  final DateTime date;
  @override
  State<EcranSemaine> createState() => _EcranSemaineState();
}

class _EcranSemaineState extends State<EcranSemaine> {
  int semaine = 0;
  DateTime get _lundi => DateTime(widget.date.year, widget.date.month, widget.date.day - widget.date.weekday + 1 + 7 * semaine);
  @override
  Widget build(BuildContext context) {
    final l = _lundi;
    return Scaffold(
      appBar: AppBar(title: const Text('Menus de la semaine'), actions: [EcouterClips(const ['cantine-semaine'], auto: widget.progres.lectureAuto)]),
      body: ListView(key: const Key('semaine'), padding: const EdgeInsets.fromLTRB(16, 4, 16, 28), children: [
        Row(children: [
          IconButton.filled(key: const Key('semaine-avant'), tooltip: 'Semaine d\'avant', onPressed: () => setState(() => semaine--), icon: const Icon(Icons.chevron_left_rounded)),
          Expanded(child: Text('Semaine du ${l.day == 1 ? '1er' : l.day} ${moisDeLAnnee[l.month - 1]}', textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleLarge)),
          IconButton.filled(key: const Key('semaine-apres'), tooltip: 'Semaine d\'après', onPressed: () => setState(() => semaine++), icon: const Icon(Icons.chevron_right_rounded)),
        ]),
        const SizedBox(height: 6),
        for (var i = 0; i < 7; i++)
          if (DateTime(l.year, l.month, l.day + i) case final d)
            Padding(
              padding: const EdgeInsets.only(top: 14),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Text('${_majuscule(dateEnLettres(d))}${DateUtils.isSameDay(d, widget.date) ? ' · aujourd\'hui' : i >= 5 ? ' · à la maison' : ''}', style: titreCantine.copyWith(fontSize: 19, color: DateUtils.isSameDay(d, widget.date) ? Couleurs.orange : Couleurs.encre)),
                const SizedBox(height: 6),
                _Ardoise(cantine: widget.cantine, menu: widget.cantine.jour(d).dejeuner, progres: widget.progres, compact: true),
                Align(alignment: Alignment.centerRight, child: TextButton.icon(key: Key('courses-jour-$i'), onPressed: () => mettreDansLaListe(context, widget.cantine, widget.progres, widget.cantine.jour(d).dejeuner.plats, 4), icon: const Icon(Icons.add_shopping_cart_rounded), label: Text('Faire les courses de ce menu', style: titreCantine.copyWith(fontSize: 15.5, color: Couleurs.sapin)))),
              ]),
            ),
        const SizedBox(height: 16),
        const Text('Des idées de menus : chaque semaine, au moins deux repas végétariens et du poisson. Les recettes sont données pour une famille ; en cas d\'allergie, vérifiez les ingrédients.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5)),
      ]),
    );
  }
}

/// La journée idéale : une pour chaque jour de l'année.
class EcranJournee extends StatefulWidget {
  const EcranJournee({super.key, required this.cantine, required this.progres, required this.date, this.repasInitial, this.onLecon});
  final Cantine cantine;
  final Progres progres;
  final DateTime date;
  /// La pierre d'un repas ouvre directement ce repas, sans faire défiler.
  final int? repasInitial;
  final void Function(BuildContext, int)? onLecon;
  @override
  State<EcranJournee> createState() => _EcranJourneeState();
}

class _EcranJourneeState extends State<EcranJournee> {
  late DateTime d = widget.date;
  late int? _repas = (widget.repasInitial ?? -1) >= 0 && (widget.repasInitial ?? -1) < moments.length ? widget.repasInitial : null;
  void _bouge(int n) => setState(() => d = DateTime(d.year, d.month, d.day + n));

  @override
  Widget build(BuildContext context) {
    final j = widget.cantine.jour(d), t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Ma journée idéale'), actions: [EcouterClips(const ['cantine-journee'], auto: widget.progres.lectureAuto)]),
      body: ListView(key: const Key('journee'), padding: const EdgeInsets.fromLTRB(16, 4, 16, 28), children: [
        Row(children: [
          IconButton.filled(tooltip: 'Jour d\'avant', onPressed: () => _bouge(-1), icon: const Icon(Icons.chevron_left_rounded)),
          Expanded(child: Text(_majuscule(dateEnLettres(d)), textAlign: TextAlign.center, style: t.titleLarge)),
          IconButton.filled(key: const Key('jour-apres'), tooltip: 'Jour d\'après', onPressed: () => _bouge(1), icon: const Icon(Icons.chevron_right_rounded)),
        ]),
        const SizedBox(height: 12),
        if (_repas != null)
          OutlinedButton.icon(
            key: const Key('journee-tous-repas'),
            onPressed: () => setState(() => _repas = null),
            icon: const Icon(Icons.restaurant_menu_rounded),
            label: const Text('Voir les quatre repas'),
          ),
        for (final (i, m) in moments.indexed)
          if (_repas == null || _repas == i)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Row(children: [Container(width: 42, height: 42, decoration: BoxDecoration(color: m.couleur, shape: BoxShape.circle), child: Icon(m.icone, color: Colors.white)), const SizedBox(width: 10), Expanded(child: Text(m.nom, style: t.titleLarge))]),
              const SizedBox(height: 8),
              _Ardoise(cantine: widget.cantine, menu: j.repas[i], progres: widget.progres, compact: true),
              if (_repas == i && widget.onLecon != null)
                FilledButton.icon(
                  key: Key('journee-lecon-$i'),
                  onPressed: () => widget.onLecon!(context, m.lecon),
                  icon: const Icon(Icons.school_rounded),
                  label: const Text('Découvrir la leçon du repas'),
                ),
            ]),
          ),
        Carte(
          couleur: const Color(0xFFDDF1FF),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Et toute la journée', style: t.titleLarge),
            for (final (icone, texte) in const [
              (Icons.water_drop_rounded, 'De l\'eau dès que tu as soif : c\'est la seule boisson indispensable.'),
              (Icons.eco_rounded, 'Au moins cinq fruits et légumes : frais, surgelés ou en conserve.'),
              (Icons.directions_run_rounded, 'Une heure pour bouger : marcher, courir, danser, jouer dehors.'),
              (Icons.bedtime_rounded, 'Une bonne nuit de sommeil, sans écran avant de dormir.'),
            ])
              Padding(padding: const EdgeInsets.only(top: 10), child: Row(children: [Icon(icone, color: Couleurs.bleu, size: 30), const SizedBox(width: 10), Expanded(child: Text(texte, style: t.bodyMedium))])),
          ]),
        ),
        const SizedBox(height: 12),
        const Text('C\'est un exemple, pas une obligation. Chaque enfant mange selon sa faim. Pour une allergie ou un régime, demandez à votre médecin.', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5)),
      ]),
    );
  }
}

/// Les recettes des 100 pays, rangées sous leur drapeau.
class EcranPays extends StatelessWidget {
  const EcranPays({super.key, required this.cantine, required this.progres});
  final Cantine cantine;
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    final par = <String, List<Recette>>{for (final p in cantine.pays) p: [for (final r in cantine.recettes) if (r.pays == p) r]};
    return Scaffold(
      appBar: AppBar(title: const Text('Les recettes du monde'), actions: [EcouterClips(const ['cantine-pays'], auto: progres.lectureAuto)]),
      body: GridView.builder(
        key: const Key('grille-pays'),
        padding: const EdgeInsets.fromLTRB(16, 6, 16, 28),
        gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 220, mainAxisExtent: 168, crossAxisSpacing: 12, mainAxisSpacing: 12),
        itemCount: cantine.pays.length,
        itemBuilder: (context, i) {
          final p = cantine.pays[i], l = par[p]!;
          return Carte(
            padding: EdgeInsets.zero,
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranRecettes(cantine: cantine, progres: progres, pays: p))),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(22),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Expanded(child: PhotoRecette(l.first, largeur: 360)),
                Padding(
                  padding: const EdgeInsets.fromLTRB(10, 8, 8, 9),
                  child: Row(children: [
                    PetitDrapeau(l.first, hauteur: 24),
                    const SizedBox(width: 8),
                    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(p, maxLines: 1, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 16)), Text('${l.length} recette${l.length > 1 ? 's' : ''}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5))])),
                  ]),
                ),
              ]),
            ),
          );
        },
      ),
    );
  }
}

/// Le marché : les aliments par rayon, et les nutriments.
class EcranAliments extends StatefulWidget {
  const EcranAliments({super.key, required this.cantine, required this.progres});
  final Cantine cantine;
  final Progres progres;
  @override
  State<EcranAliments> createState() => _EcranAlimentsState();
}

class _EcranAlimentsState extends State<EcranAliments> {
  /// null : les super-pouvoirs (nutriments).
  Rayon? rayon = Rayon.legumes;
  bool saison = false;

  @override
  Widget build(BuildContext context) {
    final c = widget.cantine, r = rayon, d = Progres.maintenant();
    final l = [for (final a in c.aliments) if (a.rayon == r && (!saison || a.deSaison(d))) a];
    final desSaisons = r != null && c.aliments.any((a) => a.rayon == r && a.mois.isNotEmpty);
    Widget onglet(Rayon? x) => Padding(
          padding: const EdgeInsets.only(right: 8),
          child: ChoiceChip(
            key: Key('rayon-${x?.name ?? 'pouvoirs'}'),
            showCheckmark: false,
            label: Text(x?.nom ?? '⚡ Super-pouvoirs'),
            labelStyle: titreCantine.copyWith(fontSize: 16.5, color: x == r ? Colors.white : Couleurs.encre),
            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
            selected: x == r,
            selectedColor: x?.couleur ?? Couleurs.violet,
            backgroundColor: Colors.white,
            side: BorderSide(color: x?.couleur ?? Couleurs.violet, width: 1.5),
            onSelected: (_) => setState(() {
              rayon = x;
              saison = false;
            }),
          ),
        );
    return Scaffold(
      appBar: AppBar(title: const Text('Le marché des aliments'), actions: [EcouterClips(const ['cantine-marche'], auto: widget.progres.lectureAuto)]),
      body: CustomScrollView(key: const Key('aliments'), slivers: [
        SliverToBoxAdapter(child: SizedBox(height: 54, child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 16), children: [onglet(Rayon.legumes), onglet(Rayon.fruits), onglet(null), for (final x in Rayon.values.skip(2)) onglet(x)]))),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 8, 18, 8),
            child: Row(children: [
              Expanded(child: Text(r?.texte ?? 'Les nutriments : ce que les aliments apportent à ton corps.', style: titreCantine.copyWith(fontSize: 17, fontWeight: FontWeight.w700))),
              if (desSaisons) FilterChip(key: const Key('de-saison'), label: Text('En ${moisDeLAnnee[d.month - 1]}'), labelStyle: titreCantine.copyWith(fontSize: 15), selected: saison, onSelected: (v) => setState(() => saison = v)),
            ]),
          ),
        ),
        if (r == null)
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 28),
            sliver: SliverList.separated(
              itemCount: c.nutriments.length,
              separatorBuilder: (_, _) => const SizedBox(height: 10),
              itemBuilder: (context, i) {
                final n = c.nutriments[i];
                return Carte(
                  child: Row(children: [
                    PersoAliment(n.id, taille: 104),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(n.nom, style: titreCantine.copyWith(fontSize: 20, color: Couleurs.violet)),
                        const SizedBox(height: 3),
                        Text('${n.force}.', style: Theme.of(context).textTheme.bodyMedium),
                        const SizedBox(height: 3),
                        Text('Où ? ${n.ou}.', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5)),
                      ]),
                    ),
                    EcouterClips(['nutriment-${n.id}'], couleur: Couleurs.violet),
                  ]),
                );
              },
            ),
          )
        else
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 28),
            sliver: SliverGrid.builder(
              gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 180, mainAxisExtent: 176, crossAxisSpacing: 12, mainAxisSpacing: 12),
              itemCount: l.length,
              itemBuilder: (context, i) => Carte(
                key: Key('aliment-${l[i].id}'),
                padding: const EdgeInsets.fromLTRB(8, 10, 8, 8),
                onTap: () => ouvrirAliment(context, c, l[i], widget.progres),
                child: Column(children: [Expanded(child: PersoAliment(l[i].id, taille: 130)), const SizedBox(height: 6), FittedBox(fit: BoxFit.scaleDown, child: Text(l[i].nom, style: titreCantine.copyWith(fontSize: 17, color: r.couleur)))]),
              ),
            ),
          ),
      ]),
    );
  }
}

Future<void> ouvrirAliment(BuildContext context, Cantine c, Aliment a, Progres p) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAliment(cantine: c, aliment: a, progres: p)));

/// Ce que dit un aliment : son nom, ce qu'il apporte (deux pouvoirs au plus), et quand en manger.
List<String> voixAliment(Aliment a) => ['aliment-${a.id}', for (final x in [...a.riche, ...a.source].take(2)) clipVoix('apporte', x), clipVoix('souvent', a.souvent)];

/// Un aliment se présente : ses pouvoirs, ses valeurs pour 100 g, sa saison, et les recettes qui l'invitent.
class EcranAliment extends StatelessWidget {
  const EcranAliment({super.key, required this.cantine, required this.aliment, required this.progres});
  final Cantine cantine;
  final Aliment aliment;
  final Progres progres;

  @override
  Widget build(BuildContext context) {
    final a = aliment, t = Theme.of(context).textTheme, couleur = a.rayon.couleur, recettes = cantine.avec(a), v = a.valeurs, d = Progres.maintenant();
    final presente = a.perso == a.nom ? 'Bonjour, c\'est moi : ${a.nom.toLowerCase()} !' : 'Bonjour, je suis ${a.perso} !';
    return Scaffold(
      appBar: AppBar(title: Text(a.nom), actions: [EcouterClips(voixAliment(a), auto: progres.lectureAuto, couleur: couleur)]),
      body: LayoutBuilder(
        builder: (context, b) => ListView(key: const Key('fiche-aliment'), padding: EdgeInsets.symmetric(horizontal: b.maxWidth > 760 ? (b.maxWidth - 720) / 2 : 16, vertical: 4), children: [
          Container(
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), border: Border.all(color: couleur, width: 4), color: Colors.white),
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
            child: Column(children: [
              Entree(echelle: .7, child: PersoAliment(a.id, taille: 200)),
              Text(presente, textAlign: TextAlign.center, style: t.titleLarge),
              const SizedBox(height: 8),
              Wrap(alignment: WrapAlignment.center, spacing: 8, runSpacing: 6, children: [
                Etiquette(a.rayon.nom, couleur: Colors.white, fond: couleur),
                if (a.deSaison(d)) const Etiquette('De saison en ce moment', icone: Icons.wb_sunny_rounded, couleur: Couleurs.sapin, fond: Color(0xFFE2F3EA)),
              ]),
            ]),
          ),
          const SizedBox(height: 14),
          Carte(
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text('Mes super-pouvoirs', style: t.titleLarge),
              const SizedBox(height: 6),
              if (a.riche.isNotEmpty) Text.rich(TextSpan(children: [const TextSpan(text: 'Riche en : '), TextSpan(text: '${a.riche.join(', ')}.', style: const TextStyle(fontWeight: FontWeight.w800))]), style: t.bodyLarge),
              if (a.source.isNotEmpty) Text.rich(TextSpan(children: [const TextSpan(text: 'J\'apporte aussi : '), TextSpan(text: '${a.source.join(', ')}.', style: const TextStyle(fontWeight: FontWeight.w800))]), style: t.bodyLarge),
              if (a.riche.isEmpty && a.source.isEmpty) Text(a.rayon == Rayon.sucres ? 'Je donne surtout du plaisir et de l\'énergie rapide.' : a.rayon == Rayon.gras ? 'J\'apporte de bonnes graisses, en petite quantité.' : 'J\'apporte du goût, de la couleur et de la variété.', style: t.bodyLarge),
              const SizedBox(height: 8),
              Row(children: [Icon(Icons.event_repeat_rounded, color: couleur), const SizedBox(width: 8), Expanded(child: Text('${a.souvent}.', style: titreCantine.copyWith(fontSize: 16.5)))]),
            ]),
          ),
          const SizedBox(height: 14),
          Carte(
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text('Dans 100 grammes', style: t.titleLarge),
              const SizedBox(height: 4),
              BarreNutriment('Énergie (calories)', v[0], 'kcal', (v[0] ?? 0) / 900, Couleurs.orange),
              BarreNutriment('Protéines', v[1], 'g', (v[1] ?? 0) / 30, Couleurs.rouge),
              BarreNutriment('Glucides', v[2], 'g', (v[2] ?? 0) / 100, const Color(0xFFB97A00), explique: v[3] == null ? null : 'dont sucres : ${BarreNutriment.nombre(v[3]!)} g'),
              BarreNutriment('Lipides (graisses)', v[4], 'g', (v[4] ?? 0) / 100, const Color(0xFF8A7400)),
              BarreNutriment('Fibres', v[5], 'g', (v[5] ?? 0) / 15, Couleurs.sapin),
              BarreNutriment('Sel', v[6], 'g', (v[6] ?? 0) / 5, Couleurs.bleu),
              const SizedBox(height: 6),
              Text('« ${a.ciqual} », table Ciqual 2025 de l\'ANSES.', style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
            ]),
          ),
          if (a.mois.isNotEmpty) ...[
            const SizedBox(height: 14),
            Carte(
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Text('Ma saison en France', style: t.titleLarge),
                const SizedBox(height: 10),
                Semantics(
                  label: 'De saison en ${[for (final m in a.mois) moisDeLAnnee[m - 1]].join(', ')}',
                  child: ExcludeSemantics(child: Row(children: [for (var m = 1; m <= 12; m++) Expanded(child: Container(height: 42, margin: const EdgeInsets.symmetric(horizontal: 1.5), alignment: Alignment.center, decoration: BoxDecoration(color: a.mois.contains(m) ? couleur : couleur.withValues(alpha: .12), borderRadius: BorderRadius.circular(9), border: m == d.month ? Border.all(color: Couleurs.encre, width: 2.5) : null), child: Text(moisDeLAnnee[m - 1][0].toUpperCase(), style: titreCantine.copyWith(fontSize: 16, color: a.mois.contains(m) ? Colors.white : Couleurs.encre))))])),
                ),
              ]),
            ),
          ],
          if (a.allergenes.isNotEmpty) ...[
            const SizedBox(height: 14),
            Carte(couleur: const Color(0xFFFFF0C2), child: Row(children: [const Icon(Icons.warning_amber_rounded, color: Color(0xFF9A5B00), size: 30), const SizedBox(width: 10), Expanded(child: Text('Allergène : ${a.allergenes.map(nomAllergene).join(', ')}.', style: t.bodyMedium))])),
          ],
          if (recettes.isNotEmpty) ...[
            const SizedBox(height: 18),
            Text('${recettes.length} recette${recettes.length > 1 ? 's' : ''} avec moi', style: t.titleLarge),
            const SizedBox(height: 10),
            SizedBox(
              height: 220,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: recettes.length.clamp(0, 24),
                separatorBuilder: (_, _) => const SizedBox(width: 12),
                itemBuilder: (context, i) => SizedBox(width: 178, child: TuileRecette(recettes[i], onTap: () => ouvrirRecette(context, cantine, recettes[i], progres))),
              ),
            ),
          ],
          const SizedBox(height: 28),
        ]),
      ),
    );
  }
}

/// L'entrée de la cantine, sur l'accueil.
class CarteCantine extends StatelessWidget {
  const CarteCantine({super.key, required this.progres, this.onLecon});
  final Progres progres;
  final void Function(BuildContext context, int lecon)? onLecon;
  @override
  Widget build(BuildContext context) => _Affiche(
        key: const Key('ouvrir-cantine'),
        image: 'assets/cantine/decor-cantine.webp',
        titre: 'La cantine FoodEatUp',
        texte: 'Le menu du jour, 1 499 recettes et des jeux de cuisine.',
        bouton: 'À table !',
        couleur: const Color(0xFFC9560C),
        persos: const ['capitaine-carotte', 'brocolina', 'tommy-tomate'],
        onTap: () => EcranCantine.ouvrir(context, progres, onLecon: onLecon),
      );
}
