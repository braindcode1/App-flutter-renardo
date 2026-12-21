import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../widgets/communs.dart';
import '../widgets/porte_parentale.dart';

/// Le programme scolaire sur le site des Ateliers de Renardeau, classe par classe.
class Classes extends StatelessWidget {
  const Classes({super.key});

  static const _cycles = [
    ('Primaire', Couleurs.vert, Color(0xFFDDF3E6), 'cartable'),
    ('Collège', Couleurs.violet, Color(0xFFEDE4FA), 'eleve-livre'),
    ('Lycée', Couleurs.encre, Color(0xFFE3E8F1), 'eleve-tablette'),
  ];

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
      children: [
        Text('Quelle est ta classe ?', style: t.headlineLarge),
        const Text('Le programme scolaire, du CP à la terminale, en jouant', style: TextStyle(fontWeight: FontWeight.w700, color: Couleurs.orange)),
        const SizedBox(height: 14),
        Carte(
          couleur: Couleurs.papier,
          bord: Couleurs.or,
          child: Row(children: [
            const Icon(Icons.card_giftcard_rounded, color: Couleurs.orange, size: 34),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Une première séance offerte sur le site', style: t.titleMedium),
                const Text('Sans inscription et sans carte bancaire. Les séances se font sur le site, avec un adulte.', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
              ]),
            ),
          ]),
        ),
        for (final (cycle, couleur, clair, pose) in _cycles) ...[
          const SizedBox(height: 18),
          Row(children: [
            Renardeau(pose, hauteur: 64),
            const SizedBox(width: 10),
            Text(cycle, style: t.headlineSmall!.copyWith(color: couleur)),
          ]),
          const SizedBox(height: 8),
          Wrap(spacing: 10, runSpacing: 10, children: [
            for (final c in classes.where((c) => c.cycle == cycle))
              SizedBox(
                width: c.titre == null ? 96 : double.infinity,
                child: Carte(
                  couleur: clair,
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                  onTap: () => ouvrirSite(context, '$siteRenardeau${c.chemin}'),
                  child: c.titre == null
                      ? Center(child: Text(c.court, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: couleur)))
                      : Row(children: [
                          SizedBox(width: 48, child: Text(c.court, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: couleur))),
                          Expanded(
                            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                              Text(c.libelle, style: t.titleMedium),
                              Text(c.titre!, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
                            ]),
                          ),
                          Icon(Icons.open_in_new_rounded, color: couleur, size: 20),
                        ]),
                ),
              ),
          ]),
        ],
        const SizedBox(height: 18),
        const Text('Ces liens ouvrent le site internet des Ateliers de Renardeau. Un adulte doit confirmer avant l\'ouverture.', style: TextStyle(fontSize: 12.5, fontStyle: FontStyle.italic)),
      ],
    );
  }
}
