import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/bilan.dart';
import '../data/contenu.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import 'enfants.dart';
import 'suivi.dart';

/// Le bilan de la semaine, pour les parents : ce qui a été fait, ce qui est retenu, et une idée à faire ensemble.
class EcranBilan extends StatelessWidget {
  const EcranBilan({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static const _initiales = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final b = Bilan(contenu, progres);
    final forts = b.pointsForts, memoire = b.memoire, idee = b.idee;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Bilan de la semaine')),
      body: Colonne(child: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 28), children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Couleurs.sapin, Color(0xFF2E7D5B)], begin: Alignment.topLeft, end: Alignment.bottomRight),
            borderRadius: BorderRadius.circular(26),
          ),
          child: Column(children: [
            Row(children: [
              Portrait(progres.profil, taille: 64),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(progres.profil.nom, style: t.headlineSmall!.copyWith(color: Colors.white)),
                  Text(
                    b.vide ? 'Rien cette semaine : une leçon ce soir ?' : '${b.joursActifs} jour${b.joursActifs > 1 ? 's' : ''} avec Riko sur 7',
                    style: const TextStyle(color: Color(0xFFDDF3E6), fontWeight: FontWeight.w700),
                  ),
                ]),
              ),
            ]),
            const SizedBox(height: 14),
            Row(children: [
              _Chiffre('${b.lecons.length}', 'leçon${b.lecons.length > 1 ? 's' : ''}', Icons.menu_book_rounded, Couleurs.bleu),
              const SizedBox(width: 8),
              _Chiffre('${b.jeux}', b.jeux > 1 ? 'jeux' : 'jeu', Icons.sports_esports_rounded, Couleurs.violet),
              const SizedBox(width: 8),
              _Chiffre('${b.minutes}', 'minutes', Icons.timer_rounded, Couleurs.orange),
            ]),
            const SizedBox(height: 14),
            _jours(b),
          ]),
        ),
        const SizedBox(height: 12),
        OutlinedButton.icon(key: const Key('ouvrir-suivi'), icon: const Icon(Icons.insights_rounded), label: const Text('Suivre les matières et les révisions'), onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranSuivi(contenu: contenu, progres: progres)))),
        if (b.vide) ...[
          const SizedBox(height: 16),
          const Invitation(pose: 'lecture', titre: 'On commence ce soir ?', texte: 'Une leçon dure dix à quinze minutes. Regardez la vidéo ensemble, puis laissez votre enfant vous l\'expliquer.', couleur: Couleurs.sapin),
        ],
        _titre(context, Icons.emoji_events_rounded, 'Ses points forts'),
        Carte(
          child: forts.isEmpty
              ? Text('Ils apparaîtront après une leçon à trois étoiles.', style: t.bodyMedium)
              : Column(children: [
                  for (final m in forts)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Row(children: [
                        const Etoiles(3, taille: 20),
                        const SizedBox(width: 10),
                        Expanded(child: Text(m.titre, style: t.titleMedium!.copyWith(color: couleurHex(m.couleur)))),
                      ]),
                    ),
                ]),
        ),
        _titre(context, Icons.psychology_rounded, 'Ce qui est retenu'),
        Carte(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(
              memoire.isEmpty
                  ? 'Les questions ratées reviendront ici, jusqu\'à ce qu\'elles soient acquises.'
                  : 'Cette semaine : ${b.questionsRevues} question${b.questionsRevues > 1 ? 's' : ''} revue${b.questionsRevues > 1 ? 's' : ''}, ${b.questionsAcquises} acquise${b.questionsAcquises > 1 ? 's' : ''}.',
              style: t.bodyMedium,
            ),
            for (final m in memoire.take(6)) _Memoire(m),
          ]),
        ),
        if (idee != null) ...[
          _titre(context, Icons.lightbulb_rounded, 'À faire ensemble, sans écran'),
          Carte(
            couleur: Couleurs.papier,
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Renardeau('lecture', hauteur: 84),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('Après la leçon « ${idee.titre} »', style: t.titleMedium),
                  const SizedBox(height: 4),
                  Text(idee.conseil, style: t.bodyMedium),
                ]),
              ),
            ]),
          ),
        ],
        const SizedBox(height: 14),
        Text('Les sept derniers jours. Ce bilan est calculé sur ce téléphone et n\'est envoyé nulle part.', textAlign: TextAlign.center, style: t.bodySmall),
      ])),
    );
  }

  /// Une colonne par jour, d'autant plus haute que l'enfant a fait de leçons.
  Widget _jours(Bilan b) {
    final n = [for (final j in b.jours) b.leconsDu(j)];
    final haut = n.fold(1, (a, x) => x > a ? x : a);
    return SizedBox(
      height: 96,
      child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
        for (final (i, j) in b.jours.indexed)
          Expanded(
            child: Semantics(
              label: '$j : ${n[i]} leçons',
              child: Column(mainAxisAlignment: MainAxisAlignment.end, children: [
                if (n[i] > 0) Text('${n[i]}', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 13)),
                Container(
                  height: 6 + 46 * n[i] / haut,
                  margin: const EdgeInsets.symmetric(horizontal: 7),
                  decoration: BoxDecoration(color: n[i] > 0 ? Couleurs.or : Colors.white24, borderRadius: BorderRadius.circular(6)),
                ),
                const SizedBox(height: 4),
                Text(_initiales[DateTime.parse(j).weekday - 1], style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 12)),
              ]),
            ),
          ),
      ]),
    );
  }

  Widget _titre(BuildContext context, IconData icone, String texte) => Padding(
        padding: const EdgeInsets.fromLTRB(4, 20, 4, 8),
        child: Row(children: [
          Icon(icone, color: Couleurs.orange),
          const SizedBox(width: 8),
          Flexible(child: Text(texte, style: Theme.of(context).textTheme.headlineSmall)),
        ]),
      );
}

class _Chiffre extends StatelessWidget {
  const _Chiffre(this.valeur, this.libelle, this.icone, this.couleur);
  final String valeur, libelle;
  final IconData icone;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Expanded(
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
          child: Column(children: [
            Icon(icone, color: couleur, size: 22),
            Text(valeur, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 24, height: 1.1)),
            Text(libelle, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
          ]),
        ),
      );
}

class _Memoire extends StatelessWidget {
  const _Memoire(this.m);
  final Memoire m;
  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(m.matiere.couleur);
    final total = m.acquises + m.enCours;
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(m.matiere.titre, style: TextStyle(fontWeight: FontWeight.w800, color: couleur))),
          Text('${m.acquises} acquise${m.acquises > 1 ? 's' : ''} · ${m.enCours} à revoir', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
        ]),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(6),
          child: LinearProgressIndicator(value: m.acquises / total, minHeight: 9, color: couleur, backgroundColor: couleur.withValues(alpha: .18)),
        ),
      ]),
    );
  }
}
