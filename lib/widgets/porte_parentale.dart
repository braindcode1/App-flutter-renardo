import 'dart:math';

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../app/theme.dart';

/// Porte parentale : une multiplication à résoudre avant de quitter l'application.
/// Les liens vers le site ne s'ouvrent jamais directement pour un enfant.
Future<bool> porteParentale(BuildContext context, {Random? hasard}) async {
  final r = hasard ?? Random();
  final a = 6 + r.nextInt(4), b = 6 + r.nextInt(4);
  final champ = TextEditingController();
  final ok = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      backgroundColor: Colors.white,
      title: const Text('Pour les parents', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
      content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text("Ce lien ouvre le site internet. Demande à un adulte de répondre :"),
        const SizedBox(height: 12),
        Text('Combien font $a × $b ?', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: Couleurs.orange)),
        TextField(
          key: const Key('porte-reponse'),
          controller: champ,
          keyboardType: TextInputType.number,
          autofocus: true,
          decoration: const InputDecoration(hintText: 'Réponse'),
          onSubmitted: (v) => Navigator.of(context).pop(int.tryParse(v.trim()) == a * b),
        ),
      ]),
      actions: [
        TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Annuler')),
        FilledButton(onPressed: () => Navigator.of(context).pop(int.tryParse(champ.text.trim()) == a * b), child: const Text('Valider')),
      ],
    ),
  );
  return ok ?? false;
}

Future<void> ouvrirSite(BuildContext context, String url) async {
  final messager = ScaffoldMessenger.of(context);
  if (!await porteParentale(context)) {
    messager.showSnackBar(const SnackBar(content: Text('Demande à un adulte pour ouvrir ce lien.')));
    return;
  }
  final ouvert = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  if (!ouvert) messager.showSnackBar(const SnackBar(content: Text("Impossible d'ouvrir le site.")));
}
