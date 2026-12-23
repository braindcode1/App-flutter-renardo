import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import 'communs.dart';
import 'saisie_code.dart';

/// Écran plein « temps terminé » : Renardeau s'arrête à la limite choisie par les parents.
/// Seul un adulte, avec le code parent, peut donner du temps ou passer à un autre enfant.
class EcranLimite extends StatelessWidget {
  const EcranLimite({super.key, required this.progres});
  final Progres progres;

  Future<void> _adulte(BuildContext context) async {
    if (!await demanderCode(context, progres, raison: 'Pour donner plus de temps') || !context.mounted) return;
    final choix = await showDialog<Future<void> Function()>(
      context: context,
      builder: (context) {
        final c = ControleParental(progres);
        Widget option(String cle, IconData icone, String texte, Future<void> Function() action) => ListTile(
              key: Key(cle),
              leading: Icon(icone, color: Couleurs.orange),
              title: Text(texte, style: const TextStyle(fontWeight: FontWeight.w800)),
              onTap: () => Navigator.of(context).pop(action),
            );
        return AlertDialog(
          backgroundColor: Colors.white,
          contentPadding: const EdgeInsets.fromLTRB(8, 12, 8, 16),
          title: const Text('Que voulez-vous faire ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
          content: SingleChildScrollView(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              option('donner-15', Icons.more_time_rounded, '15 minutes de plus', () => c.prolonger(15)),
              option('donner-jour', Icons.today_rounded, 'Sans limite jusqu\'à ce soir', c.leverAujourdhui),
              for (final p in progres.profils)
                if (p.id != progres.profilActif)
                  option('tour-${p.rang}', Icons.switch_account_rounded, 'C\'est le tour de ${p.nom}', () => progres.choisirProfil(p.id)),
            ]),
          ),
        );
      },
    );
    await choix?.call();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final prenom = progres.surnom;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, c) => SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: c.maxHeight - 48),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Renardeau('famille', hauteur: 230),
                  const SizedBox(height: 22),
                  Text('C\'est fini pour aujourd\'hui !', textAlign: TextAlign.center, style: t.headlineMedium),
                  const SizedBox(height: 10),
                  Text(
                    'Bravo${prenom.isEmpty ? '' : ' $prenom'}, tu as bien travaillé. Va jouer, lire ou bouger : Renardeau t\'attend demain.',
                    textAlign: TextAlign.center,
                    style: t.bodyLarge,
                  ),
                  const SizedBox(height: 30),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      key: const Key('limite-adulte'),
                      style: FilledButton.styleFrom(backgroundColor: Couleurs.sapin, padding: const EdgeInsets.symmetric(vertical: 16)),
                      onPressed: () => _adulte(context),
                      icon: const Icon(Icons.lock_rounded),
                      label: const Text('Demander à un adulte'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
