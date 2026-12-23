import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/progres.dart';
import 'communs.dart';
import 'saisie_code.dart';

/// Écran plein « temps terminé » : Renardeau s'arrête à la limite choisie par les parents.
/// Ne se ferme que si un adulte saisit le code parent.
class EcranLimite extends StatefulWidget {
  const EcranLimite({super.key, required this.progres});
  final Progres progres;
  @override
  State<EcranLimite> createState() => _EcranLimiteState();
}

class _EcranLimiteState extends State<EcranLimite> {
  String? _erreur;

  Future<void> _adulte() async {
    final c = ControleParental(widget.progres);
    if (c.attenteRestante > Duration.zero) {
      setState(() => _erreur = 'Patiente ${c.attenteRestante.inMinutes + 1} minute(s) avant un nouvel essai.');
      return;
    }
    final code = await saisirCode(Navigator.of(context), titre: 'Code parent', sousTitre: 'Pour continuer aujourd\'hui');
    if (code == null || !mounted) return;
    if (await c.verifier(code)) {
      await c.leverAujourdhui();
    } else {
      setState(() => _erreur = c.attenteRestante > Duration.zero
          ? 'Trop d\'erreurs : attends cinq minutes.'
          : 'Code incorrect.');
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final minutes = ControleParental(widget.progres).limiteMinutes;
    return Material(
      color: Couleurs.creme,
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Renardeau('famille', hauteur: 170),
              const SizedBox(height: 18),
              Text('C\'est assez pour aujourd\'hui !', textAlign: TextAlign.center, style: t.headlineMedium),
              const SizedBox(height: 10),
              Text(
                'Renardeau a joué avec toi pendant $minutes minutes. On se retrouve demain pour un nouveau défi.',
                textAlign: TextAlign.center,
                style: t.bodyLarge,
              ),
              const SizedBox(height: 26),
              Carte(
                couleur: Couleurs.orangeClair,
                child: Row(
                  children: [
                    const Icon(Icons.local_hospital_rounded, color: Couleurs.rouge),
                    const SizedBox(width: 10),
                    Expanded(child: Text('En cas d\'urgence, appelle le 112.', style: t.bodyMedium)),
                  ],
                ),
              ),
              const Spacer(),
              if (_erreur != null) ...[
                Text(_erreur!, textAlign: TextAlign.center, style: const TextStyle(color: Couleurs.rouge, fontWeight: FontWeight.w800)),
                const SizedBox(height: 10),
              ],
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  key: const Key('limite-adulte'),
                  style: FilledButton.styleFrom(backgroundColor: Couleurs.sapin, padding: const EdgeInsets.symmetric(vertical: 16)),
                  onPressed: _adulte,
                  icon: const Icon(Icons.lock_rounded),
                  label: const Text('Demander à un adulte'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
