import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import '../widgets/saisie_code.dart';
import 'enfants.dart';

/// Réglages du contrôle parental. Ouvert seulement après le code parent (créé ici la première fois).
class ControleParentalEcran extends StatefulWidget {
  const ControleParentalEcran({super.key, required this.progres});
  final Progres progres;
  @override
  State<ControleParentalEcran> createState() => _ControleParentalEcranState();
}

class _ControleParentalEcranState extends State<ControleParentalEcran> {
  bool _ouvert = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _porte());
  }

  /// Première fois : un adulte choisit le code. Ensuite : le code est demandé avant d'afficher les réglages.
  Future<void> _porte() async {
    final ok = await demanderCode(context, widget.progres, raison: 'Pour ouvrir les réglages');
    if (!mounted) return;
    if (ok) return setState(() => _ouvert = true);
    // l'écran « temps terminé » a pu passer devant entre-temps : on ne ferme que cet écran-ci
    if (ModalRoute.of(context)?.isCurrent ?? false) Navigator.of(context).pop();
  }

  Future<void> _changerCode() async {
    if (!await choisirCode(context, widget.progres) || !mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Code parent changé.')));
  }

  @override
  Widget build(BuildContext context) {
    if (!_ouvert) {
      return Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Contrôle parental')),
        body: const SizedBox.shrink(),
      );
    }
    return ListenableBuilder(listenable: widget.progres, builder: (context, _) => _page(context));
  }

  Widget _page(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Contrôle parental')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(18, 8, 18, 28),
        children: [
          Text(
            'Le temps compte seulement quand Renardeau est ouvert. Il repart à zéro chaque jour, et l\'enfant est prévenu deux minutes avant la fin.',
            style: t.bodyMedium,
          ),
          const SizedBox(height: 14),
          for (final p in widget.progres.profils) ...[_limite(context, p), const SizedBox(height: 14)],
          Carte(
            padding: EdgeInsets.zero,
            child: ListTile(
              key: const Key('changer-code'),
              leading: const Icon(Icons.password_rounded, color: Couleurs.orange),
              title: const Text('Changer le code parent', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: const Text('Quatre chiffres, à taper deux fois.'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: _changerCode,
            ),
          ),
          const SizedBox(height: 14),
          Carte(
            couleur: Couleurs.papier,
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Icon(Icons.info_rounded, color: Couleurs.orange),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Renardeau s\'arrête à la limite, mais l\'enfant peut encore quitter l\'application avec le bouton Accueil. '
                  'Pour l\'en empêcher, utilisez « Épingler l\'application » dans les réglages de sécurité d\'Android.',
                  style: t.bodyMedium,
                ),
              ),
            ]),
          ),
        ],
      ),
    );
  }

  /// La limite d'un enfant, et son temps du jour.
  Widget _limite(BuildContext context, Profil p) {
    final t = Theme.of(context).textTheme;
    final c = ControleParental(widget.progres, profil: p.id);
    final limite = c.limiteMinutes, minutes = c.tempsAujourdhuiSec ~/ 60;
    return Carte(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Portrait(p, taille: 46),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(widget.progres.profils.length == 1 && p.surnom.isEmpty ? 'Temps par jour' : p.nom, style: t.titleLarge),
              Text(limite == 0 ? 'Aujourd\'hui : $minutes min, sans limite' : 'Aujourd\'hui : $minutes min sur $limite min', style: t.bodyMedium),
            ]),
          ),
        ]),
        const SizedBox(height: 10),
        if (limite > 0) ...[
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(value: (c.tempsAujourdhuiSec / (limite * 60)).clamp(0.0, 1.0), minHeight: 10, backgroundColor: Couleurs.orangeClair, color: p.couleur),
          ),
          const SizedBox(height: 10),
        ],
        Wrap(spacing: 8, runSpacing: 4, children: [
          for (final m in ControleParental.limitesMinutes)
            ChoiceChip(
              key: Key('limite-${p.id}$m'),
              showCheckmark: false,
              label: Text(m == 0 ? 'Libre' : '$m min'),
              labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: limite == m ? Colors.white : Couleurs.encre),
              selected: limite == m,
              selectedColor: Couleurs.orange,
              onSelected: (_) => c.changerLimite(m),
            ),
        ]),
      ]),
    );
  }
}
