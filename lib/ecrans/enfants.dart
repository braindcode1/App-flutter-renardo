import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import '../widgets/saisie_code.dart';

/// Le portrait d'un enfant : une image officielle de Renardeau dans sa couleur.
class Portrait extends StatelessWidget {
  const Portrait(this.profil, {super.key, this.taille = 56});
  final Profil profil;
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        width: taille,
        height: taille,
        padding: EdgeInsets.all(taille * .06),
        decoration: BoxDecoration(color: Colors.white, shape: BoxShape.circle, border: Border.all(color: profil.couleur, width: 3)),
        child: ClipOval(child: Renardeau(profil.pose, hauteur: taille)),
      );
}

/// « Qui joue ? » : changer d'enfant. Quand une limite de temps existe, un adulte donne son accord (sinon, il suffirait
/// de prendre le temps de son frère ou de sa sœur).
Future<void> changerEnfant(BuildContext context, Progres progres) async {
  final id = await showModalBottomSheet<String>(
    context: context,
    backgroundColor: Couleurs.creme,
    isScrollControlled: true,
    builder: (context) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text('Qui joue ?', style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 16),
          Wrap(alignment: WrapAlignment.center, spacing: 16, runSpacing: 16, children: [
            for (final p in progres.profils)
              Carte(
                key: Key('joueur-${p.rang}'),
                bord: p.id == progres.profilActif ? p.couleur : null,
                onTap: () => Navigator.of(context).pop(p.id),
                child: SizedBox(
                  width: 110,
                  child: Column(children: [
                    Portrait(p, taille: 88),
                    const SizedBox(height: 8),
                    Text(p.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: p.couleur)),
                  ]),
                ),
              ),
          ]),
        ]),
      ),
    ),
  );
  if (id == null || id == progres.profilActif || !context.mounted) return;
  final limite = progres.profils.any((p) => ControleParental(progres, profil: p.id).limiteMinutes > 0);
  if (limite && !await demanderCode(context, progres, raison: 'Pour changer d\'enfant')) return;
  await progres.choisirProfil(id);
}

/// Les enfants de la famille : ajouter, renommer, retirer. Ouvert depuis l'espace Parents, avec l'accord d'un adulte.
class EcranEnfants extends StatelessWidget {
  const EcranEnfants({super.key, required this.progres});
  final Progres progres;

  Future<String?> _surnom(BuildContext context, String titre, String avant) {
    final champ = TextEditingController(text: avant);
    return showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: Text(titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Un surnom, pas le vrai nom de l\'enfant. Il reste sur cet appareil.'),
          TextField(key: const Key('surnom-enfant'), controller: champ, maxLength: 16, autofocus: true, textCapitalization: TextCapitalization.words),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Annuler')),
          FilledButton(onPressed: () => Navigator.of(context).pop(champ.text), child: const Text('Enregistrer')),
        ],
      ),
    );
  }

  Future<void> _retirer(BuildContext context, Profil p) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: Text('Retirer ${p.nom} ?', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: const Text('Ses étoiles, ses jeux, ses défis et ses révisions seront supprimés de cet appareil.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Annuler')),
          FilledButton(style: FilledButton.styleFrom(backgroundColor: Couleurs.rouge), onPressed: () => Navigator.of(context).pop(true), child: const Text('Retirer')),
        ],
      ),
    );
    if (ok ?? false) await progres.retirerProfil(p.id);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Mes enfants')),
        body: ListenableBuilder(
          listenable: progres,
          builder: (context, _) => Colonne(child: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 28), children: [
            Text('Chaque enfant a ses étoiles, ses jeux, ses défis, ses révisions et sa limite de temps. La classe choisie adapte les conseils de Riko, sans fermer les autres cours.', style: Theme.of(context).textTheme.bodyMedium),
            const SizedBox(height: 14),
            for (final p in progres.profils) ...[
              Carte(
                bord: p.id == progres.profilActif ? p.couleur : null,
                padding: const EdgeInsets.fromLTRB(14, 10, 4, 10),
                child: Row(children: [
                  Portrait(p, taille: 60),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(p.nom, style: Theme.of(context).textTheme.titleLarge),
                      Text(p.id == progres.profilActif ? 'Joue en ce moment' : 'En attente de son tour', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                      DropdownButton<String>(
                        key: Key('niveau-${p.rang}'),
                        value: p.niveau?.name ?? 'libre',
                        isExpanded: true,
                        items: [
                          const DropdownMenuItem(value: 'libre', child: Text('Tous les niveaux')),
                          for (final n in NiveauScolaire.values)
                            DropdownMenuItem(value: n.name, child: Text('Classe : ${n.libelle}')),
                        ],
                        onChanged: (id) {
                          if (id == null) return;
                          final niveau = NiveauScolaire.values.where((n) => n.name == id).firstOrNull;
                          progres.changerNiveauScolaire(p.id, niveau);
                        },
                      ),
                    ]),
                  ),
                  IconButton(
                    key: Key('renommer-${p.rang}'),
                    tooltip: 'Changer le surnom',
                    icon: const Icon(Icons.edit_rounded),
                    onPressed: () async {
                      final s = await _surnom(context, 'Changer le surnom', p.surnom);
                      if (s != null) await progres.renommerProfil(p.id, s);
                    },
                  ),
                  if (p.id.isNotEmpty)
                    IconButton(key: Key('retirer-${p.rang}'), tooltip: 'Retirer', icon: const Icon(Icons.delete_outline_rounded, color: Couleurs.rouge), onPressed: () => _retirer(context, p)),
                ]),
              ),
              const SizedBox(height: 10),
            ],
            if (progres.profils.length < Profils.maximum)
              FilledButton.icon(
                key: const Key('ajouter-enfant'),
                style: FilledButton.styleFrom(backgroundColor: Couleurs.sapin, padding: const EdgeInsets.symmetric(vertical: 14)),
                icon: const Icon(Icons.person_add_rounded),
                label: const Text('Ajouter un enfant'),
                onPressed: () async {
                  final s = await _surnom(context, 'Surnom de l\'enfant', '');
                  if (s != null) await progres.ajouterProfil(s);
                },
              ),
            if (progres.profils.length == 1) ...[
              const SizedBox(height: 18),
              const Invitation(pose: 'famille', titre: 'Un frère, une sœur ?', texte: 'Ajoutez jusqu\'à ${Profils.maximum} enfants sur cet appareil. Chacun garde sa progression et ses cartes.', couleur: Couleurs.sapin),
            ],
          ])),
        ),
      );
}
