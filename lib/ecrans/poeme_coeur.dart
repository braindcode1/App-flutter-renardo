import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/bibliotheque.dart';
import '../data/lecture.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/livre_riko.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'bibliotheque.dart' show barreVerte;

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.15, color: Couleurs.encre);

/// « Un poème par cœur » : les poèmes à redire aujourd'hui, ceux qu'on sait, et tous les autres.
class EcranPoemes extends StatelessWidget {
  const EcranPoemes({super.key, required this.biblio, required this.progres});
  final Bibliotheque biblio;
  final Progres progres;
  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: barreVerte('Un poème par cœur', actions: const [EcouterClips(['coeur-astuce', 'coeur-semaine'], taille: 42)]),
        body: ListenableBuilder(
          listenable: progres,
          builder: (context, _) {
            final sus = progres.poemes, revoir = progres.poemesARevoir;
            final groupes = [
              ('À redire aujourd\'hui', [for (final p in biblio.poemes) if (revoir.contains(p.livre)) p]),
              ('Je les sais par cœur', [for (final p in biblio.poemes) if (sus.containsKey(p.livre) && !revoir.contains(p.livre)) p]),
              ('À apprendre', [for (final p in biblio.poemes) if (!sus.containsKey(p.livre)) p]),
            ];
            return Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 820),
                child: ListView(padding: EdgeInsets.fromLTRB(16, 14, 16, 24 + MediaQuery.paddingOf(context).bottom), children: [
                  Carte(
                    child: Row(children: [
                      const Renardeau('reflechit', hauteur: 96, perso: 'riko'),
                      const SizedBox(width: 12),
                      Expanded(child: Text('«\u00a0Mais où est donc Ornicar\u00a0?\u00a0» Une phrase drôle, et on n\'oublie plus. Chaque poème a la sienne.', style: Theme.of(context).textTheme.bodyLarge)),
                    ]),
                  ),
                  for (final (nom, liste) in groupes)
                    if (liste.isNotEmpty) ...[
                      Padding(padding: const EdgeInsets.fromLTRB(2, 20, 2, 10), child: Text(nom, style: Theme.of(context).textTheme.headlineSmall)),
                      for (final p in liste)
                        if (biblio.parId(p.livre) case final l?)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Carte(
                              key: Key('poeme-${p.livre}'),
                              padding: const EdgeInsets.all(10),
                              onTap: () => unawaited(Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPoeme(poeme: p, biblio: biblio, progres: progres)))),
                              child: Row(children: [
                                CouvertureLivre(l, largeur: 58),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                    Text(l.titre, style: Theme.of(context).textTheme.titleLarge),
                                    Text('${p.auteur ?? 'Un poème de Riko'} · ${p.vers.length} vers · ${l.ages}', style: const TextStyle(fontWeight: FontWeight.w700)),
                                  ]),
                                ),
                                if (sus.containsKey(p.livre)) const Icon(Icons.favorite_rounded, color: Color(0xFFE0245E), size: 30) else const Icon(Icons.chevron_right_rounded, color: Couleurs.orange, size: 32),
                              ]),
                            ),
                          ),
                    ],
                ]),
              ),
            );
          },
        ),
      );
}

/// Apprendre un poème en cinq pas : j'écoute, l'astuce, un vers à la fois, les mots s'envolent, je récite.
class EcranPoeme extends StatefulWidget {
  const EcranPoeme({super.key, required this.poeme, required this.biblio, required this.progres});
  final Poeme poeme;
  final Bibliotheque biblio;
  final Progres progres;
  @override
  State<EcranPoeme> createState() => _EcranPoemeState();
}

class _EcranPoemeState extends State<EcranPoeme> {
  Poeme get p => widget.poeme;
  late final LivreRiko? livre = widget.biblio.parId(p.livre);

  /// Déjà su : on commence par le redire, sans regarder.
  late int pas = widget.progres.poemesARevoir.contains(p.livre) ? 4 : 0;
  int montres = 1, envoles = 0;
  bool regarde = false, fini = false;
  static const _noms = ['J\'écoute', 'L\'astuce', 'Un vers à la fois', 'Les mots s\'envolent', 'Je récite'];

  /// L'ordre où les mots s'en vont, toujours le même pour un poème.
  late final List<int> _ordre = [for (var i = 0; i < _mots; i++) i]..shuffle(Random(p.clip.length * 7 + 3));
  late final int _mots = [for (final v in p.vers) ...Syllabes.mots(v)].length;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => unawaited(Voix.instance.direSuite(pas == 4 ? ['coeur-revoir'] : ['coeur-methode'])));
  }

  @override
  void dispose() {
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  List<String> get _tout => ['${p.clip}-0', for (var i = 1; i <= p.strophes.length; i++) '${p.clip}-$i'];

  /// La strophe d'un vers.
  int _strophe(int vers) {
    var n = 0;
    for (final (i, s) in p.strophes.indexed) {
      n += s.length;
      if (vers < n) return i + 1;
    }
    return p.strophes.length;
  }

  void _aller(int n) {
    setState(() {
      pas = n;
      regarde = false;
      if (n == 2) montres = 1;
      if (n == 3) envoles = 0;
    });
    unawaited(switch (n) { 0 => Voix.instance.direSuite(_tout), 1 => Voix.instance.direClip('${p.clip}-a'), 2 => Voix.instance.direClip('${p.clip}-1'), _ => Voix.instance.arreter() });
  }

  Future<void> _su() async {
    await widget.progres.poemeSu(p.livre);
    if (!mounted) return;
    unawaited(Sons.jouer('son-or'));
    unawaited(Voix.instance.direClip('coeur-bravo'));
    setState(() => fini = true);
  }

  Widget _vers(int combien, {int caches = 0}) {
    final absents = _ordre.take(caches).toSet();
    var k = 0, n = 0;
    final style = _titre.copyWith(fontSize: 21, height: 1.45);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      for (final (i, s) in p.strophes.indexed) ...[
        if (i > 0 && n < combien) const SizedBox(height: 14),
        for (final v in s)
          if (n++ < combien)
            Text.rich(
              TextSpan(children: [
                for (final (t, mot) in Syllabes.decouper(v))
                  if (mot && absents.contains(k++)) TextSpan(text: ' ${'_' * t.length.clamp(3, 9)} ', style: const TextStyle(color: Color(0xFFBFA46F))) else TextSpan(text: t),
              ]),
              style: style.copyWith(color: pas == 2 && n == combien ? const Color(0xFFB4540B) : null),
            ),
      ],
    ]);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: barreVerte(livre?.titre ?? 'Un poème', actions: const [EcouterClips(['coeur-methode'], taille: 42)]),
        body: SafeArea(child: fini ? _bravo() : _apprendre()),
      );

  Widget _apprendre() {
    final total = p.vers.length, sac = (_mots / 4).ceil();
    final (Widget corps, String consigne, List<Widget> boutons) = switch (pas) {
      0 => (_vers(total), 'Écoute le poème. Ferme les yeux, et regarde les images dans ta tête.', [_b('ecouter-poeme', 'Écouter', Icons.volume_up_rounded, Couleurs.orange, () => unawaited(Voix.instance.direSuite(_tout)))]),
      1 => (
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(color: const Color(0xFFFFF0C2), borderRadius: BorderRadius.circular(24), border: Border.all(color: Couleurs.or, width: 3)),
            child: Text(p.astuce, key: const Key('astuce'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 28, height: 1.3)),
          ),
          'La phrase-astuce, comme «\u00a0Mais où est donc Ornicar\u00a0?\u00a0». Dis-la trois fois.',
          [_b('ecouter-astuce', 'Écouter', Icons.volume_up_rounded, Couleurs.orange, () => unawaited(Voix.instance.direClip('${p.clip}-a')))],
        ),
      2 => (
          _vers(montres),
          'Lis, cache avec ta main, redis. Puis ajoute un vers.',
          [
            _b('ecouter-vers', 'Écouter', Icons.volume_up_rounded, Couleurs.orange, () => unawaited(Voix.instance.direClip('${p.clip}-${_strophe(montres - 1)}'))),
            if (montres < total)
              _b('ajouter-vers', 'Encore un vers', Icons.add_rounded, Couleurs.bleu, () {
                final avant = _strophe(montres - 1);
                setState(() => montres++);
                if (_strophe(montres - 1) != avant) unawaited(Voix.instance.direClip('${p.clip}-${_strophe(montres - 1)}'));
              }),
          ],
        ),
      3 => (
          _vers(total, caches: envoles),
          envoles == 0 ? 'Lis le poème. Ensuite, touche le bouton\u00a0: des mots s\'envolent.' : (envoles >= _mots ? 'Tous les mots sont partis… mais ils sont dans ta tête\u00a0!' : 'Redis le poème, avec les mots qui manquent.'),
          [
            if (envoles < _mots) _b('envoler', 'Pfuit\u00a0!', Icons.air_rounded, Couleurs.bleu, () => setState(() => envoles = min(_mots, envoles + sac))),
            if (envoles > 0) _b('revenir', 'Revenez\u00a0!', Icons.undo_rounded, Couleurs.sapin, () => setState(() => envoles = max(0, envoles - sac))),
          ],
        ),
      _ => (
          regarde ? _vers(total) : Center(child: Column(children: [const Renardeau('lecture', hauteur: 180, perso: 'riko'), const SizedBox(height: 8), Text(livre?.titre ?? '', textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall)])),
          'À toi\u00a0! Récite-le tout haut à quelqu\'un que tu aimes. C\'est vous deux qui décidez si c\'est réussi.',
          [
            _b('regarder', regarde ? 'Cacher' : 'Un petit coup d\'œil', regarde ? Icons.visibility_off_rounded : Icons.visibility_rounded, Couleurs.bleu, () => setState(() => regarde = !regarde)),
            _b('je-le-sais', 'Je le sais\u00a0!', Icons.favorite_rounded, Couleurs.vert, () => unawaited(_su())),
          ],
        ),
    };
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 720),
        child: Column(children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 0),
            child: Row(children: [
              for (final (i, _) in _noms.indexed)
                Expanded(
                  child: Semantics(
                    button: true,
                    label: _noms[i],
                    child: GestureDetector(
                      key: Key('pas-$i'),
                      onTap: () => _aller(i),
                      child: Container(
                        height: 46,
                        margin: const EdgeInsets.symmetric(horizontal: 3),
                        alignment: Alignment.center,
                        decoration: BoxDecoration(color: i == pas ? Couleurs.sapin : (i < pas ? const Color(0xFFBFE3CC) : Colors.white), borderRadius: BorderRadius.circular(14)),
                        child: ExcludeSemantics(child: Text('${i + 1}', style: _titre.copyWith(fontSize: 20, color: i == pas ? Colors.white : Couleurs.encre))),
                      ),
                    ),
                  ),
                ),
            ]),
          ),
          const SizedBox(height: 10),
          Text(_noms[pas], key: const Key('nom-du-pas'), style: Theme.of(context).textTheme.headlineSmall),
          Padding(padding: const EdgeInsets.fromLTRB(18, 4, 18, 8), child: Text(consigne, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium)),
          Expanded(child: SingleChildScrollView(padding: const EdgeInsets.fromLTRB(18, 6, 18, 12), child: Carte(padding: const EdgeInsets.all(18), child: SizedBox(width: double.infinity, child: corps)))),
          Padding(padding: const EdgeInsets.fromLTRB(14, 0, 14, 4), child: Wrap(alignment: WrapAlignment.center, spacing: 10, runSpacing: 8, children: boutons)),
          if (pas < 4) Padding(padding: const EdgeInsets.fromLTRB(18, 4, 18, 10), child: GrosBouton(key: const Key('pas-suivant'), texte: _noms[pas + 1], icone: Icons.arrow_forward_rounded, onTap: () => _aller(pas + 1))) else const SizedBox(height: 14),
        ]),
      ),
    );
  }

  Widget _b(String cle, String texte, IconData icone, Color couleur, VoidCallback onTap) => FilledButton.icon(key: Key(cle), style: FilledButton.styleFrom(backgroundColor: couleur, foregroundColor: Colors.white), icon: Icon(icone), label: Text(texte), onPressed: onTap);

  Widget _bravo() => Stack(children: [
        const Positioned.fill(child: IgnorePointer(child: Confettis())),
        Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(22),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: Column(children: [
                const Renardeau('applaudit', hauteur: 200, perso: 'riko'),
                const SizedBox(height: 10),
                Text('Tu le sais par cœur\u00a0!', key: const Key('par-coeur'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineLarge),
                const SizedBox(height: 8),
                Text('Pour qu\'il reste dans ta tête, on le redira ensemble dans quelques jours.', textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyLarge),
                const SizedBox(height: 18),
                GrosBouton(texte: 'Un autre poème', icone: Icons.auto_stories_rounded, onTap: () => Navigator.of(context).pop()),
              ]),
            ),
          ),
        ),
      ]);
}
