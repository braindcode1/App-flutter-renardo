import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../jeux/partie_en_ligne.dart';
import '../jeux/partie_monde.dart';

/// Jouer à plusieurs dans le monde des éléments : donner un code, ou en écrire un. La partie continue quand on ferme cette page.
class EcranAmis extends StatefulWidget {
  const EcranAmis({super.key, required this.partie, required this.onPartie});

  /// La partie en cours, s'il y en a une.
  final PartieMonde? partie;

  /// Une partie commence ; null : on se quitte.
  final ValueChanged<PartieMonde?> onPartie;

  @override
  State<EcranAmis> createState() => _EcranAmisState();
}

class _EcranAmisState extends State<EcranAmis> {
  final _champ = TextEditingController();
  late PartieMonde? partie = widget.partie;
  String? _souci;
  bool _cherche = false;

  @override
  void initState() {
    super.initState();
    partie?.addListener(_maj);
  }

  void _maj() {
    if (!mounted) return;
    if (partie?.finie ?? false) {
      partie!.removeListener(_maj);
      partie = null;
      _souci = 'Vous n\'êtes plus reliés. Donne un nouveau code pour recommencer.';
    }
    setState(() {});
  }

  @override
  void dispose() {
    partie?.removeListener(_maj);
    _champ.dispose();
    super.dispose();
  }

  Future<void> _ouvrir(Future<PartieMonde> Function(Personnage moi, String tenue) f, String souci) async {
    setState(() {
      _cherche = true;
      _souci = null;
    });
    final moi = Equipe.de(Equipe.guide.value);
    try {
      final p = await f(moi, moi is Eleve ? Equipe.tenue(moi).code : '');
      if (!mounted) return p.dispose();
      partie = p..addListener(_maj);
      widget.onPartie(p);
    } on FormatException {
      _souci = 'Ce code n\'est pas complet. Il a 5 lettres ou chiffres.';
    } on SocketException {
      _souci = souci;
    }
    if (mounted) setState(() => _cherche = false);
  }

  void _quitter() {
    partie?.removeListener(_maj);
    partie = null;
    widget.onPartie(null);
    setState(() {});
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(title: const Text('Jouer à plusieurs'), backgroundColor: Couleurs.creme),
        body: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 620),
            child: ListView(padding: const EdgeInsets.fromLTRB(20, 8, 20, 28), children: partie == null ? _choix() : _reliee(partie!)),
          ),
        ),
      );

  List<Widget> _choix() {
    final t = Theme.of(context).textTheme;
    return [
      if (_souci != null) Container(padding: const EdgeInsets.all(14), margin: const EdgeInsets.only(bottom: 16), decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(18)), child: Text(_souci!, key: const Key('amis-souci'), style: const TextStyle(fontWeight: FontWeight.w800))),
      Text('J\'invite mes amis', style: t.titleLarge),
      const Text('Jusqu\'à six, chacun sur son téléphone, tous sur le même Wi-Fi.', style: TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 10),
      FilledButton.icon(key: const Key('amis-creer'), onPressed: _cherche ? null : () => _ouvrir(PartieMonde.creer, 'Je ne trouve pas de Wi-Fi. Allume le Wi-Fi, puis essaie encore.'), icon: const Icon(Icons.add_rounded), label: const Text('Créer un code')),
      const SizedBox(height: 30),
      Text('J\'ai un code', style: t.titleLarge),
      const SizedBox(height: 10),
      TextField(
        key: const Key('amis-champ'),
        controller: _champ,
        maxLength: 5,
        textAlign: TextAlign.center,
        textCapitalization: TextCapitalization.characters,
        autocorrect: false,
        enableSuggestions: false,
        style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 34, letterSpacing: 10, color: Couleurs.encre),
        inputFormatters: [TextInputFormatter.withFunction((_, n) => n.copyWith(text: n.text.toUpperCase())), FilteringTextInputFormatter.allow(RegExp('[${PartieEnLigne.signes}]'))],
        decoration: InputDecoration(filled: true, fillColor: Colors.white, counterText: '', border: OutlineInputBorder(borderRadius: BorderRadius.circular(20))),
      ),
      const SizedBox(height: 10),
      FilledButton.icon(
        key: const Key('amis-rejoindre'),
        onPressed: _cherche ? null : () => _ouvrir((moi, tenue) => PartieMonde.rejoindre(_champ.text, moi, tenue), 'Personne ne répond. Vérifie le code, et que vous êtes sur le même Wi-Fi.'),
        icon: const Icon(Icons.login_rounded),
        label: Text(_cherche ? 'Je cherche…' : 'Rejoindre'),
      ),
      const SizedBox(height: 28),
      const Text(
        'Pour les parents : les téléphones se parlent directement, sans passer par Internet. Ils échangent seulement le personnage choisi, ses vêtements, sa place dans le jeu et des mots tout faits. Pas de message libre, pas de prénom, pas de micro. '
        'À l\'école ou dehors, le Wi-Fi empêche parfois les téléphones de se voir : un partage de connexion marche aussi, même sans Internet.',
        style: TextStyle(fontSize: 14),
      ),
    ];
  }

  List<Widget> _reliee(PartieMonde p) {
    final t = Theme.of(context).textTheme;
    return [
      Text(p.hote ? 'Donne ce code à tes amis :' : 'Vous êtes reliés !', textAlign: TextAlign.center, style: t.titleLarge),
      if (p.hote) ...[
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.symmetric(vertical: 18),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(26), border: Border.all(color: Couleurs.orange, width: 3)),
          child: FittedBox(fit: BoxFit.scaleDown, child: Text(p.code, key: const Key('amis-code'), semanticsLabel: p.code.split('').join(' '), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 64, letterSpacing: 12, height: 1.1, color: Couleurs.encre))),
        ),
      ],
      const SizedBox(height: 20),
      Text(p.amis.isEmpty ? 'J\'attends tes amis…' : 'Avec toi :', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800)),
      const SizedBox(height: 10),
      Wrap(alignment: WrapAlignment.center, spacing: 14, runSpacing: 10, children: [
        for (final a in p.amis)
          SizedBox(
            key: Key('ami-${a.n}'),
            width: 92,
            child: Column(children: [
              Image.asset(a.perso.image, height: 110, cacheHeight: 330, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox(height: 110)),
              Text(a.perso.nom, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17)),
            ]),
          ),
      ]),
      const SizedBox(height: 22),
      FilledButton.icon(key: const Key('amis-jouer'), onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.park_rounded), label: const Text('On va dans le monde !')),
      const SizedBox(height: 10),
      Center(child: TextButton(key: const Key('amis-quitter'), onPressed: _quitter, child: const Text('Se quitter'))),
    ];
  }
}
