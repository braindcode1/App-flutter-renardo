import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/controle_parental.dart';
import '../data/anniversaire.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../widgets/communs.dart';
import '../widgets/saisie_code.dart';
import 'anniversaire.dart';
import 'scolarite.dart';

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
                    if (p.niveau case final n?) Text(n.classe.libelle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                  ]),
                ),
              ),
          ]),
        ]),
      ),
    ),
  );
  if (id != null && context.mounted) await prendreEnfant(context, progres, id);
}

/// Donne l'appareil à cet enfant. Faux : l'adulte n'a pas donné son accord.
Future<bool> prendreEnfant(BuildContext context, Progres progres, String id) async {
  if (id == progres.profilActif) return true;
  final limite = progres.profils.any((p) => ControleParental(progres, profil: p.id).limiteMinutes > 0);
  if (limite && !await demanderCode(context, progres, raison: 'Pour changer d\'enfant')) return false;
  await progres.choisirProfil(id);
  return true;
}

/// Les enfants de la famille : ajouter, renommer, retirer, et choisir la classe de chacun. Ouvert depuis l'espace Parents, avec l'accord d'un adulte.
class EcranEnfants extends StatelessWidget {
  const EcranEnfants({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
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
            Text('Chaque enfant a ses étoiles, ses jeux, ses défis, ses révisions et sa limite de temps. Sa classe choisit ses cours et ses jeux, sans fermer les autres.', style: Theme.of(context).textTheme.bodyMedium),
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
                      const SizedBox(height: 6),
                      FilledButton.icon(
                        key: Key('niveau-${p.rang}'),
                        style: FilledButton.styleFrom(backgroundColor: p.niveau == null ? Couleurs.orange : couleurDeClasse(p.niveau!), padding: const EdgeInsets.symmetric(horizontal: 14)),
                        icon: Icon(progres.passagePour(p.id) != null ? Icons.celebration_rounded : Icons.school_rounded, size: 20),
                        label: Text(switch ((p.niveau, progres.passagePour(p.id))) {
                          (null, _) => 'Choisir sa classe',
                          (final n?, null) => 'Classe : ${n.libelle}',
                          (final n?, final s?) => '${n.libelle} fini : passer en ${s.nom} ?',
                        }),
                        onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranScolarite(contenu: contenu, progres: progres, id: p.id))),
                      ),
                      TextButton.icon(
                        key: Key('anniversaire-${p.rang}'),
                        style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 6)),
                        icon: const Icon(Icons.cake_rounded, size: 20),
                        label: Text(switch (progres.naissanceDe(p.id)) { final n? => 'Anniversaire : ${dateAnniversaire(n)}', null => 'Ajouter son anniversaire' }),
                        onPressed: () => demanderAnniversaire(context, progres, profil: p.id),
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
                  if (s == null) return;
                  final id = await progres.ajouterProfil(s);
                  if (id == null || !context.mounted) return;
                  final n = await demanderClasse(context, titre: s.trim().isEmpty ? 'Quelle est sa classe ?' : 'En quelle classe est ${s.trim()} ?');
                  if (n != null) await progres.changerNiveauScolaire(id, n);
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
