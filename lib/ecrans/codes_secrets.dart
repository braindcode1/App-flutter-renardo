import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/codes_secrets.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'bibliotheque.dart' show barreVerte;

/// « Codes secrets » : l'enfant écrit un mot caché dans un livre, et reçoit un objet pour son île ou un marque-page d'or.
class EcranCodesSecrets extends StatefulWidget {
  const EcranCodesSecrets({super.key, required this.progres});
  final Progres progres;
  @override
  State<EcranCodesSecrets> createState() => _EcranCodesSecretsState();
}

class _EcranCodesSecretsState extends State<EcranCodesSecrets> {
  final champ = TextEditingController();
  String? message;
  bool juste = false;
  int fete = 0;

  @override
  void dispose() {
    champ.dispose();
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  Future<void> _essayer() async {
    if (champ.text.trim().isEmpty) return;
    final c = CodesSecrets.lire(champ.text), neuf = c != null && await widget.progres.ouvrirCode(c);
    if (!mounted) return;
    FocusScope.of(context).unfocus();
    unawaited(Voix.instance.direClip(c == null ? 'codes-non' : (neuf ? (c.tome == null ? 'codes-oui' : 'reaction-juste') : 'codes-deja')));
    if (neuf) unawaited(Sons.jouer('son-or'));
    setState(() {
      juste = neuf;
      if (neuf) {
        fete++;
        champ.clear();
      }
      message = c == null
          ? 'Hum… Ce code ne marche pas. Retourne voir dans le livre, et cherche encore\u00a0!'
          : neuf
              ? '${c.gain} est à toi\u00a0!${c.tome == null ? ' Retrouve ton cadeau dans le Grand Monde.' : ''}'
              : 'Celui-là, tu l\'as déjà trouvé. Quel détective\u00a0!';
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: barreVerte('Codes secrets', actions: const [EcouterClips(['codes-bienvenue'], taille: 42)]),
        body: ListenableBuilder(
          listenable: widget.progres,
          builder: (context, _) {
            final trouves = widget.progres.codesTrouves;
            return Stack(children: [
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 820),
                  child: ListView(padding: EdgeInsets.fromLTRB(16, 14, 16, 24 + MediaQuery.paddingOf(context).bottom), children: [
                    Carte(
                      padding: const EdgeInsets.all(16),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                        Row(children: [
                          const Renardeau('reflechit', hauteur: 92, perso: 'riko'),
                          const SizedBox(width: 12),
                          Expanded(child: Text('Tu as trouvé un code secret dans un livre\u00a0? Écris-le ici\u00a0!', style: Theme.of(context).textTheme.titleLarge)),
                        ]),
                        const SizedBox(height: 12),
                        TextField(
                          key: const Key('code-secret'),
                          controller: champ,
                          maxLength: 20,
                          textAlign: TextAlign.center,
                          textCapitalization: TextCapitalization.characters,
                          autocorrect: false,
                          enableSuggestions: false,
                          onSubmitted: (_) => unawaited(_essayer()),
                          style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 28, letterSpacing: 5, color: Couleurs.encre),
                          decoration: InputDecoration(counterText: '', hintText: 'MON CODE', filled: true, fillColor: const Color(0xFFFFF0C2), border: OutlineInputBorder(borderRadius: BorderRadius.circular(20), borderSide: BorderSide.none)),
                        ),
                        const SizedBox(height: 10),
                        GrosBouton(key: const Key('ouvrir-code'), texte: 'Ouvrir', icone: Icons.key_rounded, onTap: () => unawaited(_essayer())),
                        if (message case final m?) Padding(padding: const EdgeInsets.only(top: 8), child: Text(m, key: const Key('code-message'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium!.copyWith(color: juste ? const Color(0xFF1F7A45) : const Color(0xFF96500B)))),
                      ]),
                    ),
                    for (final (titre, sous, tome) in const [('Pour ton île', 'Huit codes sont cachés dans « L\'école de Riko ».', false), ('Les marque-pages d\'or', 'Un code dans chacun des six méga livres.', true)]) ...[
                      Padding(padding: const EdgeInsets.fromLTRB(2, 20, 2, 0), child: Text('$titre · ${codesSecrets.where((c) => (c.tome != null) == tome && trouves.contains(c.mot)).length}/${codesSecrets.where((c) => (c.tome != null) == tome).length}', style: Theme.of(context).textTheme.headlineSmall)),
                      Padding(padding: const EdgeInsets.fromLTRB(2, 0, 2, 10), child: Text(sous, style: const TextStyle(fontWeight: FontWeight.w700))),
                      LayoutBuilder(builder: (context, c) {
                        final n = (c.maxWidth / 150).floor().clamp(2, 6), l = (c.maxWidth - 12 * (n - 1)) / n - .1;
                        return Wrap(spacing: 12, runSpacing: 12, children: [
                          for (final x in codesSecrets)
                            if ((x.tome != null) == tome) SizedBox(width: l, child: _Cadeau(x, trouve: trouves.contains(x.mot))),
                        ]);
                      }),
                    ],
                  ]),
                ),
              ),
              if (juste) Positioned.fill(child: IgnorePointer(child: Confettis(key: ValueKey(fete)))),
            ]);
          },
        ),
      );
}

class _Cadeau extends StatelessWidget {
  const _Cadeau(this.c, {required this.trouve});
  final CodeSecret c;
  final bool trouve;
  @override
  Widget build(BuildContext context) => Container(
        key: Key('cadeau-${c.cadeau}'),
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(color: trouve ? Colors.white : const Color(0xFFF1E6D0), borderRadius: BorderRadius.circular(20), border: Border.all(color: trouve ? Couleurs.or : const Color(0xFFE3D3B4), width: 3)),
        child: Column(children: [
          SizedBox(
            height: 92,
            child: !trouve
                ? const Center(child: Icon(Icons.lock_rounded, size: 46, color: Color(0xFFA08F70)))
                : c.tome == null
                    ? Image.asset('assets/cartes/devoirs/jeu-${c.cadeau}.webp', fit: BoxFit.contain, excludeFromSemantics: true, errorBuilder: (_, _, _) => const Icon(Icons.redeem_rounded, size: 60, color: Couleurs.orange))
                    : Stack(alignment: Alignment.center, children: [const Icon(Icons.bookmark_rounded, size: 88, color: Couleurs.or), Text('${c.tome}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 30, color: Couleurs.encre))]),
          ),
          const SizedBox(height: 6),
          Text(trouve ? c.gain : 'Encore caché', textAlign: TextAlign.center, maxLines: 2, overflow: TextOverflow.ellipsis, style: Theme.of(context).textTheme.titleMedium),
        ]),
      );
}
