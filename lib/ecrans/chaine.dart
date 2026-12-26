import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../app/version.dart';
import '../data/cantine.dart';
import '../data/chaine.dart';
import '../data/histoires.dart';
import '../data/progres.dart';
import '../widgets/cantine.dart';
import 'cantine.dart';
import 'courses.dart';
import 'cuisiner.dart';
import 'histoires.dart';
import 'recettes.dart';

const _rouge = Color(0xFFC8372D), _four = Color(0xFF4A1F17);
const _decors = ['marche', 'cuisine', 'cantine'];

/// « Miamonde », la chaîne de cuisine de la cantine : l'émission à l'antenne, sa recette, ses courses, son aliment et sa leçon,
/// puis tout le programme de la saison.
class EcranChaine extends StatefulWidget {
  const EcranChaine({super.key, required this.cantine, required this.progres, this.onLecon, this.chaine});
  final Cantine cantine;
  final Progres progres;
  final void Function(BuildContext context, int lecon)? onLecon;

  /// Donnée dans les tests ; sinon lue dans l'application.
  final Chaine? chaine;
  @override
  State<EcranChaine> createState() => _EcranChaineState();
}

class _EcranChaineState extends State<EcranChaine> {
  final _haut = ScrollController();

  /// L'émission choisie dans le programme ; null : celle qui est à l'antenne.
  String? _choix;

  @override
  void initState() {
    super.initState();
    if (widget.chaine == null) unawaited(Chaine.charger());
  }

  @override
  void dispose() {
    _haut.dispose();
    super.dispose();
  }

  void _choisir(Emission e) {
    setState(() => _choix = e.id);
    unawaited(_haut.animateTo(0, duration: const Duration(milliseconds: 450), curve: Curves.easeOut));
  }

  Future<void> _regarder(Emission e) async {
    final vu = await EcranFilm.ouvrir(context, e.film!, titre: e.titre);
    if (vu == true) await widget.progres.marquerHistoire(e.id);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        body: Column(children: [
          const _Auvent(),
          Expanded(
            child: widget.chaine != null
                ? _page(widget.chaine!)
                : ValueListenableBuilder(valueListenable: Chaine.programme, builder: (_, c, _) => c == null ? const Center(child: CircularProgressIndicator(color: _rouge)) : _page(c)),
          ),
        ]),
      );

  Widget _page(Chaine ch) => ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final p = widget.progres, antenne = ch.antenne(p), suivante = ch.suivante(p);
          final e = ch.emissions.where((x) => x.id == _choix).firstOrNull ?? antenne, ouverte = ch.ouverte(e, p);
          final t = Theme.of(context).textTheme;
          return LayoutBuilder(builder: (context, c) {
            final large = c.maxWidth >= 760, marge = large ? ((c.maxWidth - 980) / 2).clamp(24, double.infinity).toDouble() : 16.0;
            final tele = _Tele(chaine: ch, emission: e, ouverte: ouverte, vue: p.histoiresVues.contains(e.id), antenne: e == antenne, regarder: () => unawaited(_regarder(e)));
            final fiche = _Fiche(cantine: widget.cantine, progres: p, emission: e, onLecon: widget.onLecon);
            return ListView(key: const Key('chaine'), controller: _haut, padding: EdgeInsets.fromLTRB(marge, 14, marge, 34), children: [
              if (large) Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(child: tele), const SizedBox(width: 20), Expanded(child: fiche)]) else ...[tele, const SizedBox(height: 18), fiche],
              if (suivante != null) ...[const SizedBox(height: 18), _Bientot(chaine: ch, emission: suivante, avant: ch.emissions.where((x) => x.n == suivante.n - 1).firstOrNull, voir: () => _choisir(suivante))],
              for (final s in ch.saisons)
                if (ch.emissions.any((x) => (x.n - 1) ~/ Histoires.episodesParSaison + 1 == s.n)) ...[
                  const SizedBox(height: 26),
                  Text('Le programme · Saison ${s.n}', style: t.headlineSmall),
                  Text('${s.titre}. ${s.sujet}', style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 10),
                  GridView.extent(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    padding: EdgeInsets.zero,
                    maxCrossAxisExtent: 200,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: .68,
                    children: [for (final x in ch.emissions) if ((x.n - 1) ~/ Histoires.episodesParSaison + 1 == s.n) _Vignette(emission: x, ouverte: ch.ouverte(x, p), choisie: x == e, vue: p.histoiresVues.contains(x.id), onTap: () => _choisir(x))],
                  ),
                ],
              const SizedBox(height: 26),
              Text('Les saisons à venir', style: t.headlineSmall),
              const SizedBox(height: 8),
              for (final s in ch.saisons.where((s) => !ch.emissions.any((x) => (x.n - 1) ~/ Histoires.episodesParSaison + 1 == s.n)))
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    CircleAvatar(radius: 17, backgroundColor: _rouge, child: Text('${s.n}', style: titreCantine.copyWith(fontSize: 17, color: Colors.white))),
                    const SizedBox(width: 12),
                    Expanded(child: Text.rich(TextSpan(children: [TextSpan(text: '${s.titre}\n', style: titreCantine.copyWith(fontSize: 18)), TextSpan(text: s.sujet, style: const TextStyle(fontWeight: FontWeight.w700))]))),
                  ]),
                ),
            ]);
          });
        },
      );
}

/// Le haut de la page : l'auvent rayé d'un marché, et le nom de la chaîne.
class _Auvent extends StatelessWidget {
  const _Auvent();
  @override
  Widget build(BuildContext context) => CustomPaint(
        painter: const _Rayures(),
        child: SafeArea(
          bottom: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(8, 6, 14, 26),
            child: Row(children: [
              IconButton.filled(key: const Key('quitter-chaine'), style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Couleurs.encre, minimumSize: const Size(48, 48)), tooltip: 'Retour', onPressed: () => Navigator.of(context).maybePop(), icon: const Icon(Icons.arrow_back_rounded)),
              const SizedBox(width: 10),
              Flexible(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 5),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18), border: Border.all(color: _four, width: 3)),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                    FittedBox(child: Text('Miamonde', style: titreCantine.copyWith(fontSize: 29, height: 1, color: _rouge))),
                    const Text('La chaîne de la cantine', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14, color: _four)),
                  ]),
                ),
              ),
            ]),
          ),
        ),
      );
}

class _Rayures extends CustomPainter {
  const _Rayures();
  @override
  void paint(Canvas canvas, Size t) {
    final n = (t.width / 44).round().clamp(6, 40), l = t.width / n, h = t.height - 6;
    for (var i = 0; i < n; i++) {
      final r = RRect.fromRectAndCorners(Rect.fromLTWH(i * l, 0, l + .5, h), bottomLeft: Radius.circular(l / 2), bottomRight: Radius.circular(l / 2));
      canvas
        ..drawRRect(r.shift(const Offset(0, 4)), Paint()..color = const Color(0x33000000))
        ..drawRRect(r, Paint()..color = i.isEven ? _rouge : const Color(0xFFFFF3E2));
    }
  }

  @override
  bool shouldRepaint(_Rayures oldDelegate) => false;
}

/// L'image d'une émission : celle du site, sinon son aliment devant un décor de la cantine.
class _Image extends StatelessWidget {
  const _Image(this.e, {required this.grande});
  final Emission e;
  final bool grande;
  @override
  Widget build(BuildContext context) {
    final dessin = Stack(fit: StackFit.expand, children: [
      Image.asset('assets/cantine/decor-${_decors[e.n % 3]}.webp', fit: BoxFit.cover, cacheHeight: grande ? 900 : 420, excludeFromSemantics: true, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.orangeClair)),
      const ColoredBox(color: Color(0x55FFF3E2)),
      Align(alignment: Alignment(0, grande ? 0 : -.25), child: PersoAliment(e.aliment, taille: grande ? 210 : 112)),
    ]);
    final u = grande ? e.scene : e.affiche;
    return u == null || Version.horsLigne ? dessin : Image.network('$u', fit: BoxFit.cover, alignment: const Alignment(0, .45), errorBuilder: (_, _, _) => dessin, loadingBuilder: (_, w, p) => p == null ? w : dessin);
  }
}

/// Le poste de télévision, avec l'émission dedans.
class _Tele extends StatelessWidget {
  const _Tele({required this.chaine, required this.emission, required this.ouverte, required this.vue, required this.antenne, required this.regarder});
  final Chaine chaine;
  final Emission emission;
  final bool ouverte, vue, antenne;
  final VoidCallback regarder;
  @override
  Widget build(BuildContext context) {
    final e = emission, minutes = ((e.film?.duree ?? 0) / 60).round();
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Container(
        decoration: BoxDecoration(color: _four, borderRadius: BorderRadius.circular(34), boxShadow: const [BoxShadow(blurRadius: 14, color: Color(0x40000000), offset: Offset(0, 6))]),
        padding: const EdgeInsets.all(12),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(24),
          child: AspectRatio(
            aspectRatio: .94,
            child: Semantics(
              button: ouverte,
              label: ouverte ? 'Regarder ${e.titre}' : e.titre,
              child: GestureDetector(
                key: const Key('tele'),
                onTap: ouverte ? regarder : null,
                child: Stack(fit: StackFit.expand, children: [
                  _Image(e, grande: true),
                  Positioned(left: 12, top: 12, child: Etiquette(!ouverte ? (e.film == null ? 'En cuisine' : 'Bientôt') : vue ? 'Déjà vue, encore !' : antenne ? 'À l\'antenne' : 'À revoir', icone: ouverte ? Icons.live_tv_rounded : Icons.soup_kitchen_rounded, couleur: Colors.white, fond: ouverte ? _rouge : _four)),
                  if (ouverte) const Align(alignment: Alignment(0, .72), child: CircleAvatar(radius: 40, backgroundColor: Color(0xE6C8372D), child: Icon(Icons.play_arrow_rounded, size: 66, color: Colors.white))),
                ]),
              ),
            ),
          ),
        ),
      ),
      const SizedBox(height: 14),
      Text('Émission ${e.n} · avec ${e.hote}${minutes > 0 ? ' · $minutes min' : ''}', style: titreCantine.copyWith(fontSize: 16, color: _rouge)),
      Text(e.titre, key: const Key('titre-emission'), style: titreCantine.copyWith(fontSize: 29)),
      const SizedBox(height: 4),
      Text(e.probleme, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16.5, height: 1.3)),
      if (ouverte) ...[
        const SizedBox(height: 12),
        _Bouton(cle: const Key('regarder-emission'), icone: Icons.play_arrow_rounded, texte: 'Regarder l\'émission', couleur: _rouge, onTap: regarder),
      ],
    ]);
  }
}

class _Bouton extends StatelessWidget {
  const _Bouton({required this.cle, required this.icone, required this.texte, required this.couleur, required this.onTap});
  final Key cle;
  final IconData icone;
  final String texte;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => FilledButton.icon(
        key: cle,
        style: FilledButton.styleFrom(backgroundColor: couleur, foregroundColor: Colors.white, minimumSize: const Size(64, 56), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20))),
        onPressed: onTap,
        icon: Icon(icone, size: 26),
        label: Text(texte, textAlign: TextAlign.center, style: titreCantine.copyWith(fontSize: 18, color: Colors.white)),
      );
}

/// La recette de l'émission : cuisiner, faire les courses, rencontrer l'aliment, apprendre.
class _Fiche extends StatelessWidget {
  const _Fiche({required this.cantine, required this.progres, required this.emission, required this.onLecon});
  final Cantine cantine;
  final Progres progres;
  final Emission emission;
  final void Function(BuildContext, int)? onLecon;
  @override
  Widget build(BuildContext context) {
    final e = emission, r = cantine.parId[e.recette], a = cantine.alimentDe[e.aliment];
    // le panier écrit pour l'émission, sinon les aliments de la vraie recette
    final panier = e.liste.isNotEmpty ? e.liste : [for (final x in r?.aliments ?? const <String>{}) ?cantine.alimentDe[x]?.nom];
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(28), border: Border.all(color: const Color(0xFFF0D9B8), width: 2)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('La recette de l\'émission', style: titreCantine.copyWith(fontSize: 21)),
        const SizedBox(height: 10),
        if (r != null)
          InkWell(
            key: const Key('emission-recette'),
            borderRadius: BorderRadius.circular(18),
            onTap: () => ouvrirRecette(context, cantine, r, progres),
            child: Row(children: [
              ClipRRect(borderRadius: BorderRadius.circular(18), child: SizedBox(width: 112, height: 88, child: PhotoRecette(r, largeur: 360))),
              const SizedBox(width: 12),
              Expanded(child: Text(e.plat, style: titreCantine.copyWith(fontSize: 18.5))),
              const Icon(Icons.chevron_right_rounded, color: _rouge),
            ]),
          ),
        const SizedBox(height: 14),
        Text('Dans ton panier', style: titreCantine.copyWith(fontSize: 17)),
        const SizedBox(height: 6),
        Wrap(spacing: 8, runSpacing: 8, children: [for (final x in panier) Etiquette(x, icone: Icons.shopping_basket_rounded, fond: Couleurs.orangeClair)]),
        if (r != null) ...[
          const SizedBox(height: 14),
          _Bouton(cle: const Key('emission-courses'), icone: Icons.add_shopping_cart_rounded, texte: 'Mettre dans ma liste de courses', couleur: Couleurs.sapin, onTap: () => unawaited(mettreDansLaListe(context, cantine, progres, [r], r.pour))),
          const SizedBox(height: 10),
          _Bouton(cle: const Key('emission-cuisiner'), icone: Icons.soup_kitchen_rounded, texte: 'Jouer à la cuisiner', couleur: Couleurs.orange, onTap: () => unawaited(EcranCuisiner.ouvrir(context, cantine, progres, recette: r))),
        ],
        const SizedBox(height: 16),
        if (a != null)
          InkWell(
            key: const Key('emission-aliment'),
            borderRadius: BorderRadius.circular(18),
            onTap: () => ouvrirAliment(context, cantine, a, progres),
            child: Row(children: [
              PersoAliment(a.id, taille: 76),
              const SizedBox(width: 12),
              Expanded(child: Text.rich(TextSpan(children: [TextSpan(text: 'L\'invité : ${a.nom}\n', style: titreCantine.copyWith(fontSize: 18)), TextSpan(text: e.decouverte, style: const TextStyle(fontWeight: FontWeight.w700, height: 1.3))]))),
              const Icon(Icons.chevron_right_rounded, color: _rouge),
            ]),
          ),
        if (onLecon != null) ...[
          const SizedBox(height: 12),
          _Bouton(cle: const Key('emission-lecon'), icone: Icons.school_rounded, texte: 'La leçon de l\'émission', couleur: Couleurs.bleu, onTap: () => onLecon!(context, e.cours)),
        ],
      ]),
    );
  }
}

/// Dimanche prochain, et comment l'ouvrir plus tôt.
class _Bientot extends StatelessWidget {
  const _Bientot({required this.chaine, required this.emission, required this.avant, required this.voir});
  final Chaine chaine;
  final Emission emission;
  final Emission? avant;
  final VoidCallback voir;
  @override
  Widget build(BuildContext context) {
    final e = emission, d = chaine.dimanche(e), n = chaine.dodos(e), pret = e.film != null;
    final quand = !pret && n == 0 ? 'Elle est encore en cuisine.' : '${n == 0 ? 'Aujourd\'hui' : '${dateEnLettres(d)[0].toUpperCase()}${dateEnLettres(d).substring(1)}'}${n > 0 ? ', dans $n dodo${n > 1 ? 's' : ''}' : ''}.';
    return Material(
      color: _four,
      borderRadius: BorderRadius.circular(28),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        key: const Key('emission-suivante'),
        onTap: voir,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(children: [
            PersoAliment(e.aliment, taille: 92),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Prochaine émission', style: titreCantine.copyWith(fontSize: 15, color: const Color(0xFFFFD98A))),
                Text(e.titre, style: titreCantine.copyWith(fontSize: 21, color: Colors.white)),
                const SizedBox(height: 4),
                Text('$quand${pret && avant != null ? ' Ou tout de suite, si tu cuisines « ${avant!.plat} ».' : ''}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, height: 1.3)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

class _Vignette extends StatelessWidget {
  const _Vignette({required this.emission, required this.ouverte, required this.choisie, required this.vue, required this.onTap});
  final Emission emission;
  final bool ouverte, choisie, vue;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'Émission ${emission.n}, ${emission.titre}${ouverte ? '' : ', bientôt'}',
        excludeSemantics: true,
        child: Material(
          color: Colors.white,
          clipBehavior: Clip.antiAlias,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: choisie ? _rouge : const Color(0xFFF0D9B8), width: choisie ? 4 : 2)),
          child: InkWell(
            key: Key('emission-${emission.id}'),
            onTap: onTap,
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Expanded(
                child: Stack(fit: StackFit.expand, children: [
                  _Image(emission, grande: false),
                  Positioned(left: 8, top: 8, child: CircleAvatar(radius: 16, backgroundColor: ouverte ? _rouge : _four, child: Text('${emission.n}', style: titreCantine.copyWith(fontSize: 16, color: Colors.white)))),
                  if (ouverte) Positioned(right: 8, bottom: 8, child: CircleAvatar(radius: 19, backgroundColor: _rouge, child: Icon(vue ? Icons.check_rounded : Icons.play_arrow_rounded, color: Colors.white, size: 28))),
                ]),
              ),
              Padding(padding: const EdgeInsets.fromLTRB(10, 7, 8, 9), child: Text(emission.titre, maxLines: 3, overflow: TextOverflow.ellipsis, style: titreCantine.copyWith(fontSize: 15.5))),
            ]),
          ),
        ),
      );
}
