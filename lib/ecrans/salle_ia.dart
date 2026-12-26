import 'dart:async';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/histoires.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import 'aventure.dart';
import 'fiche_jeu.dart';
import 'histoires.dart';
import 'musique.dart' show TuileJeu;

const _nuit = Color(0xFF1B1440), _carte = Color(0xFF2E2466), _gris = Color(0xFFD3CCF2);
const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);
const _texte = TextStyle(fontWeight: FontWeight.w700, color: _gris, height: 1.3, fontSize: 16);
const _ombre = [Shadow(blurRadius: 12, color: Color(0xE6000000))];

/// Les quatre jeux de la salle, dans l'ordre où l'on apprend (jeux-src/salon-ia.js).
const jeuxIa = ['amis-ia', 'chatbot-agent', 'atelier-prompt', 'prise-mcp'];

/// Les sept amis, comme dans jeux-src/salon-ia.js : personnages inventés, non officiels.
const _amis = [
  ('claude', 'Claude', 'd\'Anthropic', Color(0xFFD97757)),
  ('chatgpt', 'ChatGPT', 'd\'OpenAI', Color(0xFF8A8F9C)),
  ('gemini', 'Gemini', 'de Google', Color(0xFF3B7BEA)),
  ('mistral', 'Mistral', 'de Mistral AI', Color(0xFFEE5A12)),
  ('muse', 'Muse', 'de Meta', Color(0xFF0A6BE0)),
  ('grok', 'Grok', 'de xAI', Color(0xFF6B6F7A)),
  ('deepseek', 'DeepSeek', 'de Chine', Color(0xFF4D6BFE)),
];

const _mots = [
  (Icons.edit_note_rounded, 'Le prompt', 'C\'est ta demande. Dis qui tu es, ce que tu veux, et comment.', Couleurs.orange),
  (Icons.chat_bubble_rounded, 'Le chatbot', 'Il répond avec des mots.', Couleurs.bleu),
  (Icons.build_rounded, 'L\'agent', 'Il agit, étape par étape, avec des outils.', Couleurs.vert),
  (Icons.power_rounded, 'Le MCP', 'C\'est la prise entre l\'IA et ses outils. On la branche avec un adulte.', Couleurs.violet),
];

/// « La salle IA » : le film, les sept amis, les quatre jeux, la salle en 3D et les mots à connaître.
class EcranSalleIa extends StatefulWidget {
  const EcranSalleIa({super.key, required this.contenu, required this.progres, required this.allerA, this.histoires});
  final Contenu contenu;
  final Progres progres;
  final ValueChanged<int> allerA;

  /// Données dans les tests ; sinon lues dans l'application.
  final Histoires? histoires;
  @override
  State<EcranSalleIa> createState() => _EcranSalleIaState();
}

class _EcranSalleIaState extends State<EcranSalleIa> {
  @override
  void initState() {
    super.initState();
    if (widget.histoires == null) unawaited(Histoires.charger());
  }

  void _onglet(int i) {
    Navigator.of(context).popUntil((r) => r.isFirst);
    widget.allerA(i);
  }

  void _jouer(Jeu j) => widget.progres.ouvert(j, widget.contenu) ? unawaited(FicheJeu.ouvrir(context, jeu: j, contenu: widget.contenu, progres: widget.progres, versActivites: () => _onglet(1))) : _onglet(2);
  void _entrer() => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAventure(contenu: widget.contenu, progres: widget.progres, allerA: _onglet, lieu: 'ia'))));

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: _nuit,
        body: SafeArea(
          bottom: false,
          child: ListenableBuilder(
            listenable: Listenable.merge([widget.progres, Histoires.livre]),
            builder: (context, _) {
              final film = (widget.histoires ?? Histoires.livre.value)?.films.where((e) => e.id == 'ia01').firstOrNull;
              return LayoutBuilder(builder: (context, l) {
                final large = l.maxWidth >= 720, marge = large ? ((l.maxWidth - 1040) / 2).clamp(24, double.infinity).toDouble() : 16.0, utile = l.maxWidth - 2 * marge;
                final n = large ? 4 : 2;
                Widget bloc(String titre, String sous, Widget enfant) => Padding(
                      padding: EdgeInsets.fromLTRB(marge, 26, marge, 0),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Semantics(header: true, child: Text(titre, style: _titre.copyWith(fontSize: 26))),
                        Text(sous, style: _texte),
                        const SizedBox(height: 12),
                        enfant,
                      ]),
                    );
                return ListView(key: const Key('page-ia'), padding: const EdgeInsets.only(bottom: 36), children: [
                  _Film(film: film, regarder: film == null ? null : () => unawaited(voirEpisode(context, widget.progres, film))),
                  bloc('Les sept amis IA', 'Personnages inventés, non officiels.', Wrap(spacing: 8, runSpacing: 14, children: [
                    for (final (id, nom, maison, couleur) in _amis)
                      SizedBox(
                        width: (utile - 8 * (large ? 6 : 3)) / (large ? 7 : 4) - .1,
                        child: MergeSemantics(
                          child: Column(children: [
                            AspectRatio(
                              aspectRatio: .82,
                              child: DecoratedBox(
                                decoration: BoxDecoration(color: Color.alphaBlend(couleur.withValues(alpha: .38), Colors.white), borderRadius: BorderRadius.circular(22), border: Border.all(color: couleur, width: 3)),
                                child: Padding(padding: const EdgeInsets.all(5), child: Image.asset('assets/jeux/images/ia-$id-coucou.webp', fit: BoxFit.contain, cacheHeight: 340, excludeFromSemantics: true)),
                              ),
                            ),
                            const SizedBox(height: 4),
                            FittedBox(fit: BoxFit.scaleDown, child: Text(nom, maxLines: 1, style: _titre.copyWith(fontSize: 17))),
                            FittedBox(fit: BoxFit.scaleDown, child: Text(maison, maxLines: 1, style: _texte.copyWith(fontSize: 13.5, height: 1.15))),
                          ]),
                        ),
                      ),
                  ])),
                  bloc('Les jeux', 'Choisis, construis et branche\u00a0!', Wrap(spacing: 12, runSpacing: 12, children: [
                    for (final id in jeuxIa)
                      if (jeux.where((j) => j.id == id).firstOrNull case final j?) SizedBox(width: (utile - 12 * (n - 1)) / n - .1, child: TuileJeu(page: 'ia', jeu: j, ouvert: widget.progres.ouvert(j, widget.contenu), onTap: () => _jouer(j))),
                  ])),
                  bloc('La salle en 3D', 'Elle est dans le Grand Monde. Entre et parle aux sept amis\u00a0!', _Salle(entrer: _entrer)),
                  bloc('Les mots de l\'IA', 'Quatre mots à connaître.', Wrap(spacing: 12, runSpacing: 10, children: [
                    for (final (icone, mot, sens, couleur) in _mots)
                      SizedBox(
                        width: large ? (utile - 12) / 2 - .1 : utile,
                        child: Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(color: _carte, borderRadius: BorderRadius.circular(22)),
                          child: Row(children: [
                            CircleAvatar(radius: 27, backgroundColor: couleur, child: Icon(icone, color: Colors.white, size: 31)),
                            const SizedBox(width: 12),
                            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(mot, style: _titre.copyWith(fontSize: 21)), Text(sens, style: _texte)])),
                          ]),
                        ),
                      ),
                  ])),
                ]);
              });
            },
          ),
        ),
      );
}

/// Le haut de la page : le retour, le titre et le film.
class _Film extends StatelessWidget {
  const _Film({required this.film, required this.regarder});
  final Episode? film;
  final VoidCallback? regarder;
  @override
  Widget build(BuildContext context) => Stack(children: [
        Positioned.fill(child: Image.asset('assets/images/ia/page-film.webp', fit: BoxFit.cover, alignment: const Alignment(0, .5), excludeFromSemantics: true)),
        const Positioned.fill(child: DecoratedBox(decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xD91B1440), Color(0x001B1440), Color(0x001B1440), _nuit], stops: [0, .36, .66, 1])))),
        ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 600),
          child: Column(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            Column(children: [
              Align(
                alignment: Alignment.centerLeft,
                child: Padding(
                  padding: const EdgeInsets.all(8),
                  child: IconButton.filled(key: const Key('quitter-ia'), tooltip: 'Retour', style: IconButton.styleFrom(backgroundColor: const Color(0x99000000), minimumSize: const Size(50, 50)), icon: const Icon(Icons.arrow_back_rounded, size: 28, color: Colors.white), onPressed: () => Navigator.of(context).maybePop()),
                ),
              ),
              Text('La salle IA', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 42, color: Couleurs.or, shadows: _ombre)),
            ]),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 366, 16, 6),
              child: Column(children: [
                Text('C\'est quoi, une IA\u00a0?', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 28, shadows: _ombre)),
                const SizedBox(height: 10),
                FilledButton.icon(
                  key: const Key('film-ia'),
                  style: FilledButton.styleFrom(backgroundColor: Couleurs.orange, foregroundColor: Colors.white, disabledBackgroundColor: _carte, disabledForegroundColor: Colors.white, minimumSize: const Size(230, 60), shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3))),
                  onPressed: regarder,
                  icon: Icon(regarder == null ? Icons.wifi_rounded : Icons.play_arrow_rounded, size: 32),
                  label: FittedBox(fit: BoxFit.scaleDown, child: Text(regarder == null ? 'Le film arrive avec Internet' : 'Regarder le film', style: _titre.copyWith(fontSize: 21))),
                ),
              ]),
            ),
          ]),
        ),
      ]);
}

/// La salle du Grand Monde : une vraie vue du jeu, et la porte.
class _Salle extends StatelessWidget {
  const _Salle({required this.entrer});
  final VoidCallback entrer;
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(26),
        child: Stack(alignment: Alignment.bottomCenter, children: [
          AspectRatio(aspectRatio: 1.32, child: Image.asset('assets/images/ia/page-salle.webp', fit: BoxFit.cover, excludeFromSemantics: true)),
          Padding(
            padding: const EdgeInsets.all(14),
            child: FilledButton.icon(
              key: const Key('entrer-salle-ia'),
              style: FilledButton.styleFrom(backgroundColor: Couleurs.vert, foregroundColor: Colors.white, minimumSize: const Size(230, 60), shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3))),
              onPressed: entrer,
              icon: const Icon(Icons.door_front_door_rounded, size: 30),
              label: FittedBox(fit: BoxFit.scaleDown, child: Text('Entrer dans la salle', style: _titre.copyWith(fontSize: 21))),
            ),
          ),
        ]),
      );
}

/// L'entrée de la salle IA, sur l'accueil.
class BoutonSalleIa extends StatelessWidget {
  const BoutonSalleIa({super.key, required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'La salle IA : le film, les sept amis et les jeux',
        excludeSemantics: true,
        child: GestureDetector(
          key: const Key('salle-ia'),
          onTap: onTap,
          child: Container(
            padding: const EdgeInsets.fromLTRB(18, 14, 10, 14),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), gradient: const LinearGradient(colors: [_nuit, Color(0xFF5B3FB5)])),
            child: Row(children: [
              Expanded(
                flex: 6,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('La salle IA', style: _titre.copyWith(fontSize: 27)),
                  const SizedBox(height: 4),
                  Text('Un film, sept amis et quatre jeux.', style: _texte.copyWith(height: 1.2)),
                  const SizedBox(height: 9),
                  Container(
                    padding: const EdgeInsets.fromLTRB(9, 5, 15, 5),
                    decoration: BoxDecoration(color: Couleurs.orange, borderRadius: BorderRadius.circular(30)),
                    child: Row(mainAxisSize: MainAxisSize.min, children: [const Icon(Icons.play_arrow_rounded, color: Colors.white, size: 27), Text('Entrer', style: _titre.copyWith(fontSize: 18))]),
                  ),
                ]),
              ),
              Expanded(flex: 5, child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [for (final id in const ['gemini', 'claude', 'mistral']) Expanded(child: Image.asset('assets/jeux/images/ia-$id-coucou.webp', height: 112, fit: BoxFit.contain, cacheHeight: 330))])),
            ]),
          ),
        ),
      );
}
