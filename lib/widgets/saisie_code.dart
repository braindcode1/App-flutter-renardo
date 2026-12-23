import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/controle_parental.dart';
import '../data/progres.dart';
import 'communs.dart';
import 'porte_parentale.dart';

/// Ce que renvoie [saisirCode] quand l'adulte touche « Code oublié ? ».
const codeOublie = 'oublie';

/// Clavier à 4 chiffres réservé aux adultes. Renvoie le code saisi, [codeOublie], ou null si l'adulte renonce.
Future<String?> saisirCode(NavigatorState navigateur, {required String titre, String? sousTitre, String? erreur, bool oubli = false}) =>
    navigateur.push<String>(
      MaterialPageRoute<String>(
        fullscreenDialog: true,
        builder: (_) => _SaisieCode(titre: titre, sousTitre: sousTitre, erreur: erreur, oubli: oubli),
      ),
    );

Future<void> _message(BuildContext context, String titre, String texte) => showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: Text(titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: Text(texte),
        actions: [FilledButton(onPressed: () => Navigator.of(context).pop(), child: const Text('D\'accord'))],
      ),
    );

/// Choisir le code parent, tapé deux fois. Vrai s'il est enregistré.
Future<bool> choisirCode(BuildContext context, Progres progres) async {
  final navigateur = Navigator.of(context);
  String? erreur;
  while (navigateur.mounted) {
    final premier = await saisirCode(navigateur, titre: 'Choisissez un code parent', sousTitre: 'Quatre chiffres, que l\'enfant ne connaît pas.', erreur: erreur);
    if (premier == null) return false;
    final second = await saisirCode(navigateur, titre: 'Confirmez le code', sousTitre: 'Tapez le même code une seconde fois.');
    if (second == null) return false;
    if (second == premier) {
      await ControleParental(progres).definirCode(premier);
      return true;
    }
    erreur = 'Les deux codes sont différents.';
  }
  return false;
}

/// Demande le code parent. S'il n'existe pas encore (ou s'il a été oublié il y a plus de 24 heures), un adulte le
/// choisit, après la porte parentale : un enfant ne peut pas le créer à sa place.
Future<bool> demanderCode(BuildContext context, Progres progres, {required String raison}) async {
  final c = ControleParental(progres);
  if (!c.codeDefini || c.reinitialisationPrete) {
    if (!await porteParentale(context, raison: 'Le code parent est choisi par un adulte.') || !context.mounted) return false;
    return choisirCode(context, progres);
  }
  String? erreur;
  while (true) {
    if (!context.mounted) return false;
    if (c.attenteRestante > Duration.zero) {
      await _message(context, 'Trop d\'erreurs', 'Réessayez dans ${c.attenteRestante.inMinutes + 1} minutes.');
      return false;
    }
    final code = await saisirCode(Navigator.of(context), titre: 'Code parent', sousTitre: raison, erreur: erreur, oubli: true);
    if (code == null || !context.mounted) return false;
    if (code == codeOublie) {
      await _oubli(context, c);
      return false;
    }
    if (await c.verifier(code)) return true;
    erreur = 'Ce n\'est pas le bon code.';
  }
}

Future<void> _oubli(BuildContext context, ControleParental c) async {
  if (c.reinitialisation == null) {
    if (!await porteParentale(context, raison: 'Le code parent est réservé aux adultes.')) return;
    await c.demanderReinitialisation();
  }
  if (!context.mounted) return;
  final reste = c.reinitialisation!.difference(Progres.maintenant());
  await _message(
    context,
    'Code oublié',
    'Vous pourrez choisir un nouveau code dans ${(reste.inMinutes / 60).ceil()} h. La progression est gardée. '
        'Si l\'ancien code vous revient avant, tapez-le : la demande sera annulée.',
  );
}

/// L'accord d'un adulte : le code parent s'il existe, sinon la porte parentale.
Future<bool> accordAdulte(BuildContext context, Progres progres, {required String raison}) =>
    ControleParental(progres).codeDefini ? demanderCode(context, progres, raison: raison) : porteParentale(context, raison: raison);

class _SaisieCode extends StatefulWidget {
  const _SaisieCode({required this.titre, this.sousTitre, this.erreur, this.oubli = false});
  final bool oubli;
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
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(22, 8, 22, 18),
          child: Column(
            children: [
              const ClipOval(child: Renardeau('tete', hauteur: 96)),
              const SizedBox(height: 10),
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
              const SizedBox(height: 8),
              for (final ligne in const [
                ['1', '2', '3'],
                ['4', '5', '6'],
                ['7', '8', '9'],
              ])
                Row(children: [for (final c in ligne) Expanded(child: _Touche(libelle: c, onTap: () => _touche(c)))]),
              Row(
                children: [
                  Expanded(
                    child: widget.oubli
                        ? TextButton(
                            key: const Key('code-oublie'),
                            onPressed: () => Navigator.of(context).pop(codeOublie),
                            child: const Text('Code oublié ?', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800)),
                          )
                        : const SizedBox(height: 64),
                  ),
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
