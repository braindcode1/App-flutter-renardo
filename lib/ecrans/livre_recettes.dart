import 'package:flutter/material.dart';

import '../app/livre_recettes_pdf.dart';
import '../app/theme.dart';
import '../data/cantine.dart';
import '../data/progres.dart';
import '../widgets/cantine.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import '../widgets/pages_livre.dart' show nuitLivre;
import 'fabrication.dart';

/// La couverture d'un tome.
class CouvertureRecettes extends StatelessWidget {
  const CouvertureRecettes(this.t, {super.key});
  final TomeRecettes t;
  @override
  Widget build(BuildContext context) => MediaQuery.withNoTextScaling(child: _dessin());

  Widget _dessin() => FittedBox(
        fit: BoxFit.cover,
        child: SizedBox(
          width: 420,
          height: 594,
          child: Stack(alignment: Alignment.bottomCenter, children: [
            Positioned.fill(child: Image.asset('assets/cantine/decor-couverture.webp', fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.orangeClair))),
            Positioned(
              left: 22,
              right: 22,
              top: 24,
              child: Container(
                padding: const EdgeInsets.fromLTRB(10, 12, 10, 12),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(22), border: Border.all(color: Couleurs.orange, width: 5)),
                child: Column(children: [
                  Text('Le livre de recettes', textAlign: TextAlign.center, style: titreCantine.copyWith(fontSize: 34, color: Couleurs.orange)),
                  Text('de l\'école de Riko', textAlign: TextAlign.center, style: titreCantine.copyWith(fontSize: 26)),
                ]),
              ),
            ),
            Positioned(bottom: 84, child: Image.asset('assets/profs/riko.webp', height: 230, excludeFromSemantics: true)),
            Container(margin: const EdgeInsets.all(20), padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10), width: double.infinity, decoration: BoxDecoration(color: Couleurs.sapin, borderRadius: BorderRadius.circular(18)), child: Text(t.nom, textAlign: TextAlign.center, style: titreCantine.copyWith(fontSize: 25, color: Colors.white))),
          ]),
        ),
      );
}

/// « Le livre de recettes de l'école de Riko » : ses tomes, à imprimer ou à télécharger.
class EcranLivreRecettes extends StatelessWidget {
  const EcranLivreRecettes({super.key, required this.cantine, required this.progres});
  final Cantine cantine;
  final Progres progres;

  Future<void> _faire(BuildContext context, TomeRecettes t, {bool imprimer = false, bool lire = false}) => fabriquerLivre(
        context,
        progres,
        titre: t.nom,
        fichier: t.fichier,
        pages: t.pages,
        couverture: CouvertureRecettes(t),
        imprimer: imprimer,
        lire: lire,
        fabriquer: (c, avance) => pdfRecettes(t, avance: avance, arrete: () => !c.mounted),
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: nuitLivre,
        appBar: AppBar(title: const Text('Le livre de recettes'), actions: [EcouterClips(const ['cantine-livre'], auto: progres.lectureAuto)], backgroundColor: nuitLivre, foregroundColor: Colors.white, titleTextStyle: titreCantine.copyWith(fontSize: 22, color: Colors.white)),
        body: ListenableBuilder(
          listenable: progres,
          builder: (context, _) => ListView(key: const Key('livre-recettes'), padding: const EdgeInsets.fromLTRB(16, 4, 16, 28), children: [
            for (final t in TomeRecettes.tous(cantine, progres))
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 720),
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 14),
                    child: Carte(
                      padding: const EdgeInsets.all(12),
                      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        ClipRRect(borderRadius: BorderRadius.circular(12), child: SizedBox(width: 104, height: 147, child: CouvertureRecettes(t))),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(t.nom, style: titreCantine.copyWith(fontSize: 20)),
                            const SizedBox(height: 2),
                            Text(t.recettes.isEmpty ? 'Ajoute des recettes avec le cœur, ou gagne des cartes : elles viendront ici.' : t.texte, style: const TextStyle(fontWeight: FontWeight.w700, height: 1.25)),
                            if (t.recettes.isNotEmpty) ...[
                              const SizedBox(height: 4),
                              Text('${t.recettes.length} recette${t.recettes.length > 1 ? 's' : ''}, ${t.pages} pages, environ ${enMo(t.poids)}', style: titreCantine.copyWith(fontSize: 14, color: Couleurs.sapin)),
                              const SizedBox(height: 8),
                              Wrap(spacing: 8, runSpacing: 8, children: [
                                FilledButton.icon(key: Key('lire-${t.id}'), style: FilledButton.styleFrom(backgroundColor: const Color(0xFF3E5BB8), minimumSize: const Size(48, 48), padding: const EdgeInsets.symmetric(horizontal: 14)), onPressed: () => _faire(context, t, lire: true), icon: const Icon(Icons.auto_stories_rounded), label: const Text('Lire')),
                                FilledButton.icon(key: Key('telecharger-${t.id}'), style: FilledButton.styleFrom(minimumSize: const Size(48, 48), padding: const EdgeInsets.symmetric(horizontal: 14)), onPressed: () => _faire(context, t), icon: const Icon(Icons.download_rounded), label: const Text('Télécharger')),
                                OutlinedButton.icon(key: Key('imprimer-${t.id}'), style: OutlinedButton.styleFrom(minimumSize: const Size(48, 48), foregroundColor: Couleurs.encre, textStyle: titreCantine.copyWith(fontSize: 16)), onPressed: () => _faire(context, t, imprimer: true), icon: const Icon(Icons.print_rounded), label: const Text('Imprimer')),
                              ]),
                            ],
                          ]),
                        ),
                      ]),
                    ),
                  ),
                ),
              ),
          ]),
        ),
      );
}
