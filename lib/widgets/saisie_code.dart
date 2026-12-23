import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'communs.dart';

/// Clavier à 4 chiffres réservé aux adultes. Renvoie le code saisi, ou null si l'adulte renonce.
Future<String?> saisirCode(NavigatorState navigateur, {required String titre, String? sousTitre, String? erreur}) =>
    navigateur.push<String>(
      MaterialPageRoute<String>(
        fullscreenDialog: true,
        builder: (_) => _SaisieCode(titre: titre, sousTitre: sousTitre, erreur: erreur),
      ),
    );

class _SaisieCode extends StatefulWidget {
  const _SaisieCode({required this.titre, this.sousTitre, this.erreur});
  final String titre;
  final String? sousTitre;
  final String? erreur;
  @override
  State<_SaisieCode> createState() => _SaisieCodeState();
}

class _SaisieCodeState extends State<_SaisieCode> {
  String _code = '';

  void _touche(String c) {
    if (_code.length >= 4) return;
    setState(() => _code += c);
    if (_code.length == 4) Navigator.of(context).pop(_code);
  }

  void _effacer() {
    if (_code.isEmpty) return;
    setState(() => _code = _code.substring(0, _code.length - 1));
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(
        backgroundColor: Couleurs.creme,
        title: const Text('Pour les adultes'),
        leading: IconButton(icon: const Icon(Icons.close_rounded), onPressed: () => Navigator.of(context).pop()),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(22, 8, 22, 18),
          child: Column(
            children: [
              Text(widget.titre, textAlign: TextAlign.center, style: t.headlineSmall),
              if (widget.sousTitre != null) ...[
                const SizedBox(height: 6),
                Text(widget.sousTitre!, textAlign: TextAlign.center, style: t.bodyMedium),
              ],
              const SizedBox(height: 22),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  for (var i = 0; i < 4; i++)
                    Container(
                      key: Key('code-point-$i'),
                      width: 18,
                      height: 18,
                      margin: const EdgeInsets.symmetric(horizontal: 8),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: i < _code.length ? Couleurs.orange : Colors.white,
                        border: Border.all(color: Couleurs.orange, width: 2),
                      ),
                    ),
                ],
              ),
              SizedBox(
                height: 44,
                child: Center(
                  child: widget.erreur == null
                      ? null
                      : Text(widget.erreur!, textAlign: TextAlign.center, style: const TextStyle(color: Couleurs.rouge, fontWeight: FontWeight.w800)),
                ),
              ),
              const Spacer(),
              for (final ligne in const [
                ['1', '2', '3'],
                ['4', '5', '6'],
                ['7', '8', '9'],
              ])
                Row(children: [for (final c in ligne) Expanded(child: _Touche(libelle: c, onTap: () => _touche(c)))]),
              Row(
                children: [
                  const Expanded(child: SizedBox(height: 64)),
                  Expanded(child: _Touche(libelle: '0', onTap: () => _touche('0'))),
                  Expanded(
                    child: _Touche(icone: Icons.backspace_rounded, onTap: _effacer, cle: const Key('code-effacer')),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Touche extends StatelessWidget {
  const _Touche({this.libelle, this.icone, required this.onTap, this.cle});
  final String? libelle;
  final IconData? icone;
  final VoidCallback onTap;
  final Key? cle;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.all(5),
        child: Carte(
          key: cle,
          onTap: onTap,
          padding: const EdgeInsets.symmetric(vertical: 14),
          child: Center(
            child: icone != null
                ? Icon(icone, color: Couleurs.encre, size: 26)
                : Text(libelle!, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, color: Couleurs.encre)),
          ),
        ),
      );
}
