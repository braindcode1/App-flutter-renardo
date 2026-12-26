import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/bibliotheque.dart';
import '../data/cartes_lecteur.dart';
import '../data/perfection.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_lecteur.dart';
import '../widgets/carte_ultra.dart';
import '../widgets/voix.dart';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.1, color: Colors.white);
const _nuit = Color(0xFF141A3A);

/// « Mes super-pouvoirs » : les trente-cinq cartes du grand lecteur, en sept niveaux.
class EcranPouvoirsLecteur extends StatelessWidget {
  const EcranPouvoirsLecteur({super.key, required this.progres});
  final Progres progres;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        appBar: AppBar(backgroundColor: _nuit, foregroundColor: Colors.white, title: const Text('Mes super-pouvoirs', style: _titre)),
        body: ListenableBuilder(
          listenable: progres,
          builder: (context, _) {
            final eleve = Perfection.eleveChoisi, lus = progres.livresLus.length, cartes = progres.cartesLecteur, attend = progres.carteLecteurAOuvrir, suite = progres.prochaineCarteLecteur, niveau = progres.niveauLecteur;
            return ListView(padding: EdgeInsets.fromLTRB(16, 6, 16, 24 + MediaQuery.paddingOf(context).bottom), children: [
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 820),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(gradient: LinearGradient(colors: [(niveau ?? NiveauLecteur.apprenti).flamme.sombre, const Color(0xFF26306A)]), borderRadius: BorderRadius.circular(24), border: Border.all(color: Colors.white24, width: 2)),
                    child: Row(children: [
                      Container(
                        width: 92,
                        height: 112,
                        clipBehavior: Clip.antiAlias,
                        decoration: BoxDecoration(color: Colors.white12, borderRadius: BorderRadius.circular(18), border: Border.all(color: const Color(0xFFFFD23F), width: 3)),
                        child: Image.asset(progres.formeLecteur?.flamme.image(eleve.id) ?? eleve.image, fit: progres.formeLecteur == null ? BoxFit.contain : BoxFit.cover, excludeFromSemantics: true),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(niveau?.nom(eleve) ?? 'Futur grand lecteur', key: const Key('niveau-lecteur'), style: _titre.copyWith(fontSize: 23, color: const Color(0xFFFFE9A0))),
                          const SizedBox(height: 4),
                          Text('${cartes.length} carte${cartes.length > 1 ? 's' : ''} sur ${CarteLecteur.values.length} · $lus livre${lus > 1 ? 's' : ''} lu${lus > 1 ? 's' : ''}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
                          const SizedBox(height: 8),
                          ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: suite == null ? 1 : (lus % CarteLecteur.pas) / CarteLecteur.pas, minHeight: 12, color: Couleurs.or, backgroundColor: Colors.black38)),
                          const SizedBox(height: 5),
                          Text(suite == null ? 'Tu as toutes les cartes !' : 'Encore ${suite.livres - lus} livre${suite.livres - lus > 1 ? 's' : ''} pour la prochaine carte', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                        ]),
                      ),
                    ]),
                  ),
                ),
              ),
              if (attend != null) ...[
                const SizedBox(height: 18),
                Center(
                  child: GestureDetector(
                    key: const Key('ouvrir-carte-lecteur'),
                    onTap: () => unawaited(FetePalier.feter(context, progres)),
                    child: Flotte(child: SizedBox(width: 190, child: CarteRelief(aura: attend.niveau.element, enfant: (_, _) => DosLecteur(attend, prete: true)))),
                  ),
                ),
              ],
              for (final n in NiveauLecteur.values) ...[
                Padding(
                  padding: const EdgeInsets.fromLTRB(2, 22, 2, 10),
                  child: Row(children: [
                    for (var i = 0; i <= n.index; i++) const Icon(Icons.star_rounded, size: 18, color: Color(0xFFFFD23F)),
                    const SizedBox(width: 6),
                    Expanded(child: Text(n.nom(eleve), style: _titre.copyWith(fontSize: 21))),
                  ]),
                ),
                LayoutBuilder(builder: (context, place) {
                  final col = place.maxWidth >= 640 ? 5 : 3, l = (place.maxWidth - 10 * (col - 1)) / col - .1;
                  return Wrap(alignment: WrapAlignment.center, spacing: 10, runSpacing: 10, children: [
                    for (final c in n.cartes)
                      SizedBox(
                        width: l,
                        child: GestureDetector(
                          key: Key('lecteur-${c.numero}'),
                          onTap: cartes.contains(c) ? () => unawaited(voirCarteLecteur(context, c, progres)) : null,
                          child: cartes.contains(c)
                              ? Stack(children: [
                                  CarteLecteurVue(c, eleve: eleve),
                                  if (progres.carteLecteurDuel == c) const Positioned(right: 6, bottom: 6, child: CircleAvatar(radius: 14, backgroundColor: Couleurs.vert, child: Icon(Icons.sports_kabaddi_rounded, size: 18, color: Colors.white))),
                                ])
                              : DosLecteur(c),
                        ),
                      ),
                  ]);
                }),
              ],
            ]);
          },
        ),
      );
}

/// Une carte en grand : son pouvoir raconté, et le bouton pour l'emporter dans les duels.
Future<void> voirCarteLecteur(BuildContext context, CarteLecteur c, Progres progres) async {
  unawaited(Voix.instance.direClip(c.clip));
  await showDialog<void>(
    context: context,
    barrierColor: const Color(0xF20A1030),
    builder: (context) => Dialog(
      backgroundColor: Colors.transparent,
      elevation: 0,
      insetPadding: const EdgeInsets.symmetric(horizontal: 34, vertical: 24),
      child: ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final emportee = progres.carteLecteurDuel == c;
          return Column(mainAxisSize: MainAxisSize.min, children: [
            Flexible(child: ConstrainedBox(constraints: BoxConstraints(maxWidth: 420, maxHeight: 420 / tailleCarte.aspectRatio), child: CarteRelief(aura: c.niveau.element, enfant: (_, t) => CarteLecteurVue(c, eleve: Perfection.eleveChoisi, t: t)))),
            const SizedBox(height: 26),
            ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: GrosBouton(key: const Key('emporter-carte'), texte: emportee ? 'Elle vient en duel !' : 'Je l\'emporte en duel', icone: emportee ? Icons.check_circle_rounded : Icons.sports_kabaddi_rounded, couleur: emportee ? Couleurs.vert : Couleurs.orange, onTap: () => unawaited(progres.emporterCarteLecteur(emportee ? null : c))),
            ),
          ]);
        },
      ),
    ),
  );
  await Voix.instance.arreter();
}
