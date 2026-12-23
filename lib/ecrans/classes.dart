import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import '../widgets/defi_du_jour.dart';
import 'activite.dart';

/// Ma classe : les cours de chaque classe, et le total des devoirs faits, compté en étoiles.
class Classes extends StatelessWidget {
  const Classes({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static const cycles = [
    ('Primaire', Couleurs.vert, Color(0xFFDDF3E6), 'cartable'),
    ('Collège', Couleurs.violet, Color(0xFFEDE4FA), 'eleve-livre'),
    ('Lycée', Couleurs.encre, Color(0xFFE3E8F1), 'eleve-tablette'),
  ];

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: progres, builder: _contenu);

  Widget _contenu(BuildContext context, Widget? _) {
    final t = Theme.of(context).textTheme;
    // Seules les classes qui ont des leçons sont proposées (aujourd'hui du CP à la sixième).
    final ouvertes = [
      for (final c in classes)
        if (c.lecons(contenu).isNotEmpty) c,
    ];
    final toutes = [for (final c in ouvertes) ...c.lecons(contenu)];
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
      children: [
        Text('Ma classe', style: t.headlineLarge),
        const Text(
          'Le défi du jour, les cours de chaque classe et tes étoiles',
          style: TextStyle(fontWeight: FontWeight.w700, color: Couleurs.orange),
        ),
        const SizedBox(height: 14),
        CarteDefi(contenu: contenu, progres: progres),
        const SizedBox(height: 14),
        Score(titre: 'Total de mes devoirs', lecons: toutes, progres: progres, pose: 'eleve-trophee'),
        for (final (cycle, couleur, clair, pose) in cycles)
          if (ouvertes.any((c) => c.cycle == cycle)) ...[
            const SizedBox(height: 18),
            Row(
              children: [
                Renardeau(pose, hauteur: 56),
                const SizedBox(width: 10),
                Text(cycle, style: t.headlineSmall!.copyWith(color: couleur)),
              ],
            ),
            const SizedBox(height: 8),
            for (final c in ouvertes.where((c) => c.cycle == cycle)) ...[
              _TuileClasse(classe: c, lecons: c.lecons(contenu), couleur: couleur, clair: clair, progres: progres, ouvrir: () => _ouvrir(context, c)),
              const SizedBox(height: 10),
            ],
          ],
      ],
    );
  }

  void _ouvrir(BuildContext context, Classe c) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => EcranClasse(contenu: contenu, progres: progres, classe: c),
    ),
  );
}

/// Couleurs d'une classe, selon son cycle.
(Color, Color) couleursDe(Classe c) {
  final cycle = Classes.cycles.firstWhere((x) => x.$1 == c.cycle);
  return (cycle.$2, cycle.$3);
}

class _TuileClasse extends StatelessWidget {
  const _TuileClasse({required this.classe, required this.lecons, required this.couleur, required this.clair, required this.progres, required this.ouvrir});
  final Classe classe;
  final List<Activite> lecons;
  final Color couleur, clair;
  final Progres progres;
  final VoidCallback ouvrir;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final vide = lecons.isEmpty;
    final etoiles = lecons.fold(0, (s, a) => s + progres.etoiles(a.num));
    final faites = lecons.where((a) => progres.faite(a.num)).length;
    return Opacity(
      opacity: vide ? 0.6 : 1,
      child: Carte(
        key: Key('classe-${classe.court}'),
        couleur: clair,
        padding: const EdgeInsets.fromLTRB(14, 12, 12, 12),
        onTap: vide ? null : ouvrir,
        child: Row(
          children: [
            Container(
              width: 58,
              height: 58,
              alignment: Alignment.center,
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
              child: Text(
                classe.court,
                style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, color: couleur),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(classe.libelle, style: t.titleMedium),
                  if (vide)
                    const Text('Cours en préparation', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600))
                  else ...[
                    Text('${lecons.length} cours · $faites faits', style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 6),
                    Jauge(valeur: etoiles / (lecons.length * 3), couleur: couleur),
                  ],
                ],
              ),
            ),
            const SizedBox(width: 10),
            if (vide)
              Icon(Icons.hourglass_empty_rounded, color: couleur)
            else
              Column(
                children: [
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.star_rounded, color: Couleurs.or, size: 22),
                      Text(
                        '$etoiles',
                        style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20),
                      ),
                    ],
                  ),
                  Text('sur ${lecons.length * 3}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                ],
              ),
            if (!vide) Icon(Icons.chevron_right_rounded, color: couleur, size: 28),
          ],
        ),
      ),
    );
  }
}

/// Barre de progression arrondie.
class Jauge extends StatelessWidget {
  const Jauge({super.key, required this.valeur, required this.couleur, this.hauteur = 10});
  final double valeur;
  final Color couleur;
  final double hauteur;
  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(hauteur),
    child: LinearProgressIndicator(value: valeur.clamp(0, 1), minHeight: hauteur, color: couleur, backgroundColor: Colors.white),
  );
}

/// Le total des devoirs d'un groupe de leçons : étoiles gagnées sur le maximum (3 par leçon), cours faits.
class Score extends StatelessWidget {
  const Score({super.key, required this.titre, required this.lecons, required this.progres, required this.pose, this.couleur = Couleurs.orange});
  final String titre, pose;
  final List<Activite> lecons;
  final Progres progres;
  final Color couleur;

  static String medaille(double part) => part >= .75
      ? 'Médaille d\'or'
      : part >= .4
      ? 'Médaille d\'argent'
      : part >= .1
      ? 'Médaille de bronze'
      : 'Première étoile à gagner';

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final etoiles = lecons.fold(0, (s, a) => s + progres.etoiles(a.num));
    final max = lecons.length * 3;
    final faites = lecons.where((a) => progres.faite(a.num)).length;
    final part = max == 0 ? 0.0 : etoiles / max;
    return Carte(
      couleur: Couleurs.papier,
      bord: Couleurs.or,
      child: Row(
        children: [
          Renardeau(pose, hauteur: 92),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(titre, style: t.titleMedium),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    const Icon(Icons.star_rounded, color: Couleurs.or, size: 34),
                    Text(
                      '$etoiles',
                      style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 34, height: 1.1),
                    ),
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6, left: 4),
                      child: Text('/ $max étoiles', style: const TextStyle(fontWeight: FontWeight.w700)),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Jauge(valeur: part, couleur: couleur, hauteur: 12),
                const SizedBox(height: 6),
                Text('$faites cours faits sur ${lecons.length} · ${medaille(part)}', style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Les cours d'une classe, rangés par matière, avec le score de la classe.
class EcranClasse extends StatefulWidget {
  const EcranClasse({super.key, required this.contenu, required this.progres, required this.classe});
  final Contenu contenu;
  final Progres progres;
  final Classe classe;
  @override
  State<EcranClasse> createState() => _EcranClasseState();
}

class _EcranClasseState extends State<EcranClasse> {
  var filtre = 0; // 0 tous, 1 à faire, 2 faits

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: widget.progres, builder: _page);

  Widget _page(BuildContext context, Widget? _) {
    final t = Theme.of(context).textTheme;
    final (couleur, clair) = couleursDe(widget.classe);
    final lecons = widget.classe.lecons(widget.contenu);
    final p = widget.progres;
    final visibles = lecons.where((a) => filtre == 0 || (filtre == 1) != p.faite(a.num)).toList();
    final chapitres = {for (final c in widget.contenu.chapitres) c.n: c};
    final matieres = {for (final m in widget.contenu.matieres) m.id: m};
    final groupes = <String, List<Activite>>{};
    for (final a in visibles) {
      groupes.putIfAbsent(chapitres[a.chap]?.matiere ?? 'autre', () => []).add(a);
    }
    return Scaffold(
      appBar: AppBar(
        backgroundColor: couleur,
        foregroundColor: Colors.white,
        title: Text(
          'Ma classe : ${widget.classe.libelle}',
          style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
        children: [
          Score(titre: 'Mes devoirs de ${widget.classe.libelle}', lecons: lecons, progres: p, pose: 'eleve-livre', couleur: couleur),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            children: [
              for (final (i, nom) in [(0, 'Tous (${lecons.length})'), (1, 'À faire'), (2, 'Faits')])
                ChoiceChip(
                  key: Key('filtre-$i'),
                  label: Text(nom, style: const TextStyle(fontWeight: FontWeight.w700)),
                  selected: filtre == i,
                  selectedColor: clair,
                  onSelected: (_) => setState(() => filtre = i),
                ),
            ],
          ),
          for (final e in groupes.entries) ...[
            const SizedBox(height: 16),
            _EnTete(matieres[e.key], e.value, p),
            const SizedBox(height: 8),
            for (final a in e.value) ...[
              _Lecon(
                a,
                p,
                couleur,
                () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => EcranActivite(contenu: widget.contenu, progres: p, activite: a),
                  ),
                ),
              ),
              const SizedBox(height: 8),
            ],
          ],
          if (visibles.isEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 30),
              child: Column(
                children: [
                  const Renardeau('reflechit', hauteur: 110),
                  Text(
                    filtre == 2 ? 'Pas encore de cours fait ici : à toi de jouer !' : 'Bravo, tous les cours sont faits !',
                    style: t.titleMedium,
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _EnTete extends StatelessWidget {
  const _EnTete(this.matiere, this.lecons, this.progres);
  final MatiereEcole? matiere;
  final List<Activite> lecons;
  final Progres progres;
  @override
  Widget build(BuildContext context) {
    final couleur = matiere == null ? Couleurs.encre : couleurHex(matiere!.couleur);
    final etoiles = lecons.fold(0, (s, a) => s + progres.etoiles(a.num));
    return Row(
      children: [
        Container(
          width: 8,
          height: 26,
          decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(4)),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            matiere?.titre ?? 'Autres cours',
            style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: couleur),
          ),
        ),
        const Icon(Icons.star_rounded, color: Couleurs.or, size: 20),
        Text(' $etoiles / ${lecons.length * 3}', style: const TextStyle(fontWeight: FontWeight.w800)),
      ],
    );
  }
}

class _Lecon extends StatelessWidget {
  const _Lecon(this.a, this.progres, this.couleur, this.ouvrir);
  final Activite a;
  final Progres progres;
  final Color couleur;
  final VoidCallback ouvrir;
  @override
  Widget build(BuildContext context) {
    final n = progres.etoiles(a.num);
    return Carte(
      key: Key('cours-${a.num}'),
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
      bord: n > 0 ? null : const Color(0xFFF1E4D3),
      onTap: ouvrir,
      child: Row(
        children: [
          CircleAvatar(
            radius: 20,
            backgroundColor: n > 0 ? couleur : Couleurs.creme,
            child: n > 0
                ? const Icon(Icons.check_rounded, color: Colors.white)
                : Text(
                    '${a.num}',
                    style: TextStyle(fontWeight: FontWeight.w800, color: couleur, fontSize: 13),
                  ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(a.titre, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5)),
                Text(
                  '${a.duree} · ${a.quiz ? 'quiz' : 'activité'}',
                  style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: Color(0xFF6B7385)),
                ),
              ],
            ),
          ),
          if (n > 0) Etoiles(n, taille: 20) else Pastille('À faire', couleur: couleur),
        ],
      ),
    );
  }
}
