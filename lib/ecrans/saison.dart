import 'dart:async';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/anniversaire.dart';
import '../data/cartes.dart';
import '../data/fetes.dart';
import '../data/progres.dart';
import '../data/saisons.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_fete.dart';
import '../widgets/carte_noel.dart';
import '../widgets/carte_ultra.dart';
import '../widgets/communs.dart';
import '../widgets/voix.dart';
import '../data/noel.dart';

const _iconesObjectif = {ObjectifSaison.jours: Icons.wb_sunny_rounded, ObjectifSaison.lecons: Icons.menu_book_rounded, ObjectifSaison.jeux: Icons.sports_esports_rounded};
const _moisCourts = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
String _jour(DateTime d) => '${d.day == 1 ? '1er' : d.day} ${_moisCourts[d.month - 1]}';

/// Un objectif : son dessin, sa barre qui se remplit, et ce qu'il reste à faire.
class LigneObjectif extends StatelessWidget {
  const LigneObjectif({super.key, required this.objectif, required this.bilan});
  final ObjectifSaison objectif;
  final BilanSaison bilan;
  @override
  Widget build(BuildContext context) {
    final n = bilan.compte(objectif), fini = n >= objectif.but, c = fini ? const Color(0xFF2B7A3D) : bilan.saison.fete.couleur;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: MergeSemantics(
        child: Carte(
          padding: const EdgeInsets.fromLTRB(12, 10, 14, 10),
          child: Row(children: [
            Container(width: 52, height: 52, decoration: BoxDecoration(color: c, shape: BoxShape.circle), child: Icon(fini ? Icons.check_rounded : _iconesObjectif[objectif], color: Colors.white, size: 30)),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Expanded(child: Text(objectif.titre, style: Theme.of(context).textTheme.titleLarge)),
                  Text('${n > objectif.but ? objectif.but : n} / ${objectif.but}', style: titreCarte.copyWith(fontSize: 22, color: c)),
                ]),
                const SizedBox(height: 4),
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: TweenAnimationBuilder<double>(
                    tween: Tween(begin: 0, end: (n / objectif.but).clamp(0, 1)),
                    duration: Anim.permises(context) ? const Duration(milliseconds: 1100) : Duration.zero,
                    curve: Curves.easeOutCubic,
                    builder: (_, v, _) => LinearProgressIndicator(value: v, minHeight: 13, color: c, backgroundColor: const Color(0xFFECE7DC)),
                  ),
                ),
                const SizedBox(height: 4),
                Text(fini ? 'Réussi ! Bravo !' : n == 0 ? objectif.texte : objectif.reste(n), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// « Ma saison » : la carte de la saison et son métal, ce que l'enfant a réussi, ses prochains objectifs, et toutes ses
/// cartes de fête. [finie] : le bilan d'une saison qui vient de finir.
class EcranSaison extends StatefulWidget {
  const EcranSaison({super.key, required this.progres, this.finie, this.onFini});
  final Progres progres;
  final Saison? finie;
  final VoidCallback? onFini;

  static Future<void> ouvrir(BuildContext context, Progres p) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranSaison(progres: p)));

  @override
  State<EcranSaison> createState() => _EcranSaisonState();
}

class _EcranSaisonState extends State<EcranSaison> {
  Progres get p => widget.progres;
  late final Saison saison = widget.finie ?? p.saison;
  Fete get f => saison.fete;
  bool get fini => widget.finie != null;
  late bool _aOuvrir = p.carteSaisonAOuvrir(saison);

  @override
  void initState() {
    super.initState();
    if (p.lectureAuto) unawaited(Voix.instance.direClip(fini ? 'saison-bilan' : _aOuvrir ? 'fete-carte' : 'saison-objectifs'));
  }

  @override
  void dispose() {
    unawaited(Voix.instance.arreter());
    super.dispose();
  }

  String _carteTexte(BilanSaison b) => switch (b.metal) {
        null => fini ? 'La prochaine carte t\'attend déjà !' : 'Réussis un objectif, et ta carte s\'ouvre en bronze.',
        Metal.bronze => fini ? 'Ta carte est en bronze.' : 'Ta carte est en bronze. Encore un objectif pour l\'argent !',
        Metal.argent => fini ? 'Ta carte est en argent. Superbe !' : 'Ta carte est en argent. Encore un objectif pour l\'or !',
        Metal.or => 'Ta carte est en or : la plus belle !',
      };

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: p,
        builder: (context, _) {
          final t = Theme.of(context).textTheme, b = p.bilanDe(saison), carte = p.carteDe(f, saison.annee), suite = saison.suivante, reste = saison.fin.difference(DateUtils.dateOnly(Progres.maintenant())).inDays + 1;
          return Scaffold(
            backgroundColor: f.clair,
            appBar: AppBar(backgroundColor: f.clair, automaticallyImplyLeading: !fini, title: Text(fini ? '${f.nom} est fini !' : 'Ma saison : ${f.nom.toLowerCase()}')),
            body: Stack(children: [
              Positioned.fill(child: Opacity(opacity: .55, child: Image.asset(f.fond, fit: BoxFit.fill, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox()))),
              Colonne(
                child: ListView(key: const Key('ma-saison'), padding: const EdgeInsets.fromLTRB(16, 8, 16, 30), children: [
                  Center(
                    child: SizedBox(
                      width: 250,
                      child: AspectRatio(
                        aspectRatio: tailleCarte.aspectRatio,
                        child: _aOuvrir
                            ? CarteAOuvrir(dos: DosFete(f, texte: 'Touche-moi !'), ouvrir: () => p.ouvrirCarteFete(f, saison.annee), apres: (_) => Future<void>.delayed(const Duration(seconds: 4), () => mounted ? setState(() => _aOuvrir = false) : null))
                            : carte != null
                                ? CarteRelief(enfant: (_, _) => CarteFeteVue(carte))
                                : DosFete(f, cadenas: true, texte: fini ? 'La prochaine fois !' : 'À gagner !'),
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(_carteTexte(b), textAlign: TextAlign.center, style: t.titleLarge),
                  if (!fini) Text(reste <= 1 ? 'C\'est le dernier jour de la saison !' : 'Encore $reste jours avant ${suite.fete.nom.toLowerCase()}.', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 18),
                  Text(fini ? 'Tout ce que tu as réussi' : 'Mes objectifs', style: t.headlineSmall),
                  const SizedBox(height: 8),
                  for (final (i, o) in ObjectifSaison.values.indexed) Entree(ordre: i, child: LigneObjectif(objectif: o, bilan: b)),
                  if (!fini)
                    if (b.prochain case final o?) _Encart(icone: Icons.flag_rounded, couleur: f.couleur, titre: 'Ton prochain objectif', texte: '${o.titre} : ${o.reste(b.compte(o)).toLowerCase()}.'),
                  const SizedBox(height: 8),
                  _Encart(icone: suite.fete.icone, couleur: suite.fete.couleur, titre: fini ? 'Maintenant, voici ${suite.fete.nom.toLowerCase()} !' : 'Après : ${suite.fete.nom.toLowerCase()}, le ${_jour(suite.debut)}', texte: 'Trois nouveaux objectifs, et une nouvelle carte : « ${CarteFete(suite.fete, suite.annee).nom} ».'),
                  if (fini) ...[
                    const SizedBox(height: 18),
                    GrosBouton(key: const Key('bilan-fini'), texte: 'On continue !', icone: Icons.arrow_forward_rounded, couleur: f.couleur, hauteur: 70, onTap: widget.onFini!),
                  ] else ...[
                    const SizedBox(height: 22),
                    Text('Mes cartes de fête', style: t.headlineSmall),
                    Text('Une carte s\'ouvre à chaque fête et à chaque saison.', style: const TextStyle(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 10),
                    _Album(progres: p),
                  ],
                ]),
              ),
            ]),
          );
        },
      );
}

class _Encart extends StatelessWidget {
  const _Encart({required this.icone, required this.couleur, required this.titre, required this.texte});
  final IconData icone;
  final Color couleur;
  final String titre, texte;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(22)),
        child: Row(children: [
          Icon(icone, color: Colors.white, size: 38),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(titre, style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Colors.white, height: 1.15)),
              Text(texte, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, height: 1.25)),
            ]),
          ),
        ]),
      );
}

/// Toutes les cartes de l'année, de la prochaine à la plus lointaine ; celles qui manquent disent leur date.
class _Album extends StatelessWidget {
  const _Album({required this.progres});
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    final d = Progres.maintenant();
    final l = [for (final f in Fete.values) if (f != Fete.anniversaire || progres.naissance != null) f]..sort((a, b) => a.prochaine(d).compareTo(b.prochaine(d)));
    Widget carte(Fete f) {
      if (f == Fete.noel) return progres.carteNoel == null ? DosFete(f, cadenas: true, texte: 'Le 25 décembre') : CarteNoel(progres.carteNoel!);
      if (progres.carteDe(f) case final c?) return CarteFeteVue(c);
      return DosFete(f, cadenas: true, texte: f.contient(d) ? 'À ouvrir !' : 'Le ${_jour(f.prochaine(d))}');
    }

    return LayoutBuilder(builder: (context, c) {
      final n = c.maxWidth > 700 ? 5 : c.maxWidth > 420 ? 4 : 3, l1 = (c.maxWidth - 10 * (n - 1)) / n;
      return Wrap(spacing: 10, runSpacing: 10, children: [
        for (final f in l)
          SizedBox(
            width: l1,
            child: AspectRatio(
              aspectRatio: tailleCarte.aspectRatio,
              child: GestureDetector(
                key: Key('carte-de-${f.name}'),
                onTap: () => showDialog<void>(context: context, builder: (_) => Dialog(backgroundColor: Colors.transparent, child: AspectRatio(aspectRatio: tailleCarte.aspectRatio, child: carte(f)))),
                child: carte(f),
              ),
            ),
          ),
      ]);
    });
  }
}

/// Sur l'accueil : la saison en un coup d'œil, avec ses trois objectifs.
class CarteMaSaison extends StatelessWidget {
  const CarteMaSaison({super.key, required this.progres});
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    final s = progres.saison, f = s.fete, b = progres.bilanDe(s), pret = progres.carteSaisonAOuvrir(s);
    return Semantics(
      button: true,
      child: Material(
        color: f.couleur,
        borderRadius: BorderRadius.circular(24),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          key: const Key('ma-saison-accueil'),
          onTap: () => EcranSaison.ouvrir(context, progres),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 8, 8),
            child: Row(children: [
              Image.asset(f.riko, height: 84, width: 52, fit: BoxFit.contain, excludeFromSemantics: true),
              const SizedBox(width: 10),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(pret ? 'Ouvre ta carte de saison !' : 'Ma saison : ${f.nom.toLowerCase()}', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: Colors.white, height: 1.1)),
                  const SizedBox(height: 6),
                  Wrap(spacing: 6, runSpacing: 6, children: [
                    for (final o in ObjectifSaison.values)
                      Container(
                        padding: const EdgeInsets.fromLTRB(7, 3, 9, 3),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
                        child: Row(mainAxisSize: MainAxisSize.min, children: [
                          Icon(b.compte(o) >= o.but ? Icons.check_circle_rounded : _iconesObjectif[o], size: 18, color: f.couleur, semanticLabel: o.titre),
                          const SizedBox(width: 4),
                          Text('${b.compte(o).clamp(0, o.but)}/${o.but}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: Couleurs.encre)),
                        ]),
                      ),
                  ]),
                ]),
              ),
              Icon(pret ? Icons.card_giftcard_rounded : Icons.chevron_right_rounded, color: Colors.white, size: 36),
            ]),
          ),
        ),
      ),
    );
  }
}
