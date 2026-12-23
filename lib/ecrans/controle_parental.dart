import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import '../widgets/saisie_code.dart';

/// Réglages du contrôle parental. Ouvert seulement après le code parent (créé ici la première fois).
class ControleParentalEcran extends StatefulWidget {
  const ControleParentalEcran({super.key, required this.progres});
  final Progres progres;
  @override
  State<ControleParentalEcran> createState() => _ControleParentalEcranState();
}

class _ControleParentalEcranState extends State<ControleParentalEcran> {
  bool _ouvert = false;
  String? _erreur;

  ControleParental get _c => ControleParental(widget.progres);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _porte());
  }

  /// Première fois : on crée le code. Ensuite : on demande le code avant d'afficher les réglages.
  Future<void> _porte() async {
    if (!_c.codeDefini) {
      final premier = await saisirCode(Navigator.of(context), titre: 'Choisis un code parent', sousTitre: 'Quatre chiffres. Ne le donne pas à l\'enfant.');
      if (premier == null || !mounted) return _quitter();
      final confirme = await saisirCode(Navigator.of(context), titre: 'Confirme le code', sousTitre: 'Tape le même code une seconde fois.');
      if (confirme == null || !mounted) return _quitter();
      if (confirme != premier) {
        setState(() => _erreur = 'Les deux codes ne correspondent pas. Recommence.');
        return _porte();
      }
      await _c.definirCode(premier);
      if (mounted) setState(() => _ouvert = true);
      return;
    }
    String? erreur;
    while (mounted) {
      final attente = _c.attenteRestante;
      if (attente > Duration.zero) {
        setState(() => _erreur = 'Trop d\'erreurs. Reviens dans ${attente.inMinutes + 1} minute(s).');
        await Future<void>.delayed(const Duration(seconds: 2));
        return _quitter();
      }
      if (!mounted) return;
      final code = await saisirCode(Navigator.of(context), titre: 'Code parent', sousTitre: 'Pour ouvrir les réglages', erreur: erreur);
      if (code == null || !mounted) return _quitter();
      if (await _c.verifier(code)) {
        setState(() => _ouvert = true);
        return;
      }
      erreur = 'Code incorrect.';
    }
  }

  void _quitter() {
    if (mounted) Navigator.of(context).pop();
  }

  Future<void> _changerCode() async {
    final nouveau = await saisirCode(Navigator.of(context), titre: 'Nouveau code parent', sousTitre: 'Quatre chiffres.');
    if (nouveau == null || !mounted) return;
    final confirme = await saisirCode(Navigator.of(context), titre: 'Confirme le nouveau code');
    if (confirme == null || !mounted) return;
    if (confirme != nouveau) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Les codes ne correspondent pas.')));
      return;
    }
    await _c.definirCode(nouveau);
    if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Code parent changé.')));
  }

  @override
  Widget build(BuildContext context) {
    if (!_ouvert) {
      return Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Contrôle parental')),
        body: Center(child: Text(_erreur ?? '', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800))),
      );
    }
    return ListenableBuilder(listenable: widget.progres, builder: (context, _) => _page(context));
  }

  Widget _page(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final c = _c;
    final limite = c.limiteMinutes;
    final aujourdhui = c.tempsAujourdhuiSec ~/ 60;
    final progression = limite == 0 ? 0.0 : (c.tempsAujourdhuiSec / (limite * 60)).clamp(0.0, 1.0);
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Contrôle parental')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(18, 8, 18, 28),
        children: [
          Carte(
            couleur: Couleurs.sapin,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Temps par jour', style: t.headlineSmall!.copyWith(color: Colors.white)),
                const SizedBox(height: 6),
                Text(
                  limite == 0 ? 'Pas de limite. Renardeau reste ouvert.' : 'Aujourd\'hui : $aujourdhui min sur $limite min',
                  style: const TextStyle(color: Color(0xFFDDF3E6), fontWeight: FontWeight.w700),
                ),
                if (limite > 0) ...[
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: LinearProgressIndicator(value: progression, minHeight: 10, backgroundColor: Colors.white24, color: Couleurs.or),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          Carte(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Limite quotidienne', style: t.titleMedium),
                const SizedBox(height: 4),
                Text('Le temps compte seulement quand Renardeau est ouvert. Il repart à zéro chaque jour.', style: t.bodyMedium),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final m in ControleParental.limitesMinutes)
                      ChoiceChip(
                        key: Key('limite-$m'),
                        label: Text(m == 0 ? 'Libre' : '$m min', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16)),
                        selected: limite == m,
                        selectedColor: Couleurs.orange,
                        labelStyle: TextStyle(color: limite == m ? Colors.white : Couleurs.encre),
                        onSelected: (_) => c.changerLimite(m),
                      ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Carte(
            padding: EdgeInsets.zero,
            child: ListTile(
              key: const Key('changer-code'),
              leading: const Icon(Icons.password_rounded, color: Couleurs.orange),
              title: const Text('Changer le code parent', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: const Text('Quatre chiffres, à retaper pour confirmer.'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: _changerCode,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Ce contrôle bloque le bouton retour dans Renardeau. Il ne bloque pas le bouton Accueil du téléphone : '
            'pour cela, il faudra épingler l\'écran dans les réglages Android, avec ton accord.',
            style: t.bodyMedium,
          ),
        ],
      ),
    );
  }
}
