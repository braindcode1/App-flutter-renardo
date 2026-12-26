import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/matieres.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../widgets/cartes_a_gagner.dart';
import '../widgets/anim.dart' show GrosBouton;
import '../widgets/communs.dart';
import '../widgets/defi_du_jour.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import 'activite.dart';
import 'livre.dart' show EcranMatiere;
import 'scolarite.dart';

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
    if (progres.niveauScolaire case final niveau?) return _maClasse(context, niveau, ouvertes);
    final toutes = [for (final c in ouvertes) ...c.lecons(contenu)];
    return Colonne(child: ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
      children: [
        Row(children: [Expanded(child: Text('Ma classe', style: t.headlineLarge)), const EcouterClips(['visite-classe', 'visite-defi'])]),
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
    ));
  }

  /// La classe de l'enfant d'abord, matière par matière ; puis celles d'avant, et celles d'après.
  Widget _maClasse(BuildContext context, NiveauScolaire niveau, List<Classe> ouvertes) {
    final t = Theme.of(context).textTheme, couleur = couleurDeClasse(niveau), lecons = niveau.lecons(contenu), suivante = progres.prochaineLecon(contenu);
    final siennes = [
      for (final m in matieres)
        if ([for (final a in m.activites(contenu)) if (a.ageMin == niveau.age) a] case final l when l.isNotEmpty) (m, l),
    ];
    List<Widget> autres(String titre, String texte, List<NiveauScolaire> liste) => [
      if (liste.isNotEmpty) ...[
        const SizedBox(height: 22),
        Text(titre, style: t.titleLarge),
        Text(texte, style: const TextStyle(fontWeight: FontWeight.w600)),
        const SizedBox(height: 8),
        for (final n in liste) ...[
          _TuileClasse(classe: n.classe, lecons: n.lecons(contenu), couleur: couleurDeClasse(n), clair: Color.lerp(couleurDeClasse(n), Colors.white, .85)!, progres: progres, ouvrir: () => _ouvrir(context, n.classe)),
          const SizedBox(height: 10),
        ],
      ],
    ];
    return Colonne(child: ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
      children: [
        Row(children: [Expanded(child: Text('Ma classe : ${niveau.classe.libelle}', style: t.headlineLarge!.copyWith(color: couleur))), const EcouterClips(['visite-defi'])]),
        CartePassage(contenu: contenu, progres: progres, versClasse: () {}),
        const SizedBox(height: 14),
        Score(titre: 'Mes devoirs de ${niveau.nom}', lecons: lecons, progres: progres, pose: 'eleve-livre', couleur: couleur),
        const SizedBox(height: 14),
        CarteDefi(contenu: contenu, progres: progres),
        const SizedBox(height: 14),
        GrosBouton(
          key: const Key('continuer-classe'),
          texte: lecons.any((a) => progres.faite(a.num)) ? 'Continuer' : 'Commencer',
          sousTexte: suivante.titre,
          icone: Icons.play_circle_fill_rounded,
          hauteur: 86,
          couleur: couleur,
          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: suivante))),
        ),
        const SizedBox(height: 22),
        Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Expanded(child: Text('Mes matières', style: t.titleLarge)),
          TextButton(key: Key('classe-${niveau.classe.court}'), onPressed: () => _ouvrir(context, niveau.classe), child: Text('Les ${lecons.length} cours', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16))),
        ]),
        const SizedBox(height: 4),
        for (final (m, l) in siennes) ...[
          _TuileMatiere(matiere: m, lecons: l, progres: progres, ouvrir: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranClasse(contenu: contenu, progres: progres, classe: niveau.classe, matiere: m)))),
          const SizedBox(height: 8),
        ],
        ...autres('Mes classes d\'avant', 'Pour réviser quand tu veux.', progres.classesAvant.reversed.toList()),
        ...autres('Les classes d\'après', 'Trop facile ? Va voir plus loin.', progres.classesApres),
      ],
    ));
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

/// Une matière de sa classe : son icône, ses cours faits, ses étoiles.
class _TuileMatiere extends StatelessWidget {
  const _TuileMatiere({required this.matiere, required this.lecons, required this.progres, required this.ouvrir});
  final Matiere matiere;
  final List<Activite> lecons;
  final Progres progres;
  final VoidCallback ouvrir;

  @override
  Widget build(BuildContext context) {
    final faites = lecons.where((a) => progres.faite(a.num)).length;
    return Carte(
      key: Key('ma-matiere-${matiere.id}'),
      padding: const EdgeInsets.fromLTRB(12, 10, 8, 10),
      onTap: ouvrir,
      child: Row(children: [
        CircleAvatar(radius: 24, backgroundColor: matiere.couleur, child: Icon(matiere.icone, color: Colors.white, size: 26)),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(matiere.titre, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 4),
            ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: faites / lecons.length, minHeight: 9, color: matiere.couleur, backgroundColor: matiere.clair)),
          ]),
        ),
        const SizedBox(width: 12),
        if (faites == lecons.length) const Icon(Icons.check_circle_rounded, color: Couleurs.vert) else Text('$faites / ${lecons.length}', style: TextStyle(fontWeight: FontWeight.w800, color: matiere.couleur)),
        Icon(Icons.chevron_right_rounded, color: matiere.couleur, size: 28),
      ]),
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
  const EcranClasse({super.key, required this.contenu, required this.progres, required this.classe, this.matiere});

  /// Seulement cette matière de la classe.
  final Matiere? matiere;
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
    final m = widget.matiere, deMatiere = m == null ? null : {for (final a in m.activites(widget.contenu)) a.num};
    final (couleur, clair) = m == null ? couleursDe(widget.classe) : (m.couleur, m.clair);
    final lecons = [for (final a in widget.classe.lecons(widget.contenu)) if (deMatiere?.contains(a.num) ?? true) a];
    final p = widget.progres;
    final album = Album(widget.contenu, p);
    final visibles = lecons.where((a) => filtre == 0 || (filtre == 1) != p.faite(a.num)).toList();
    final chapitres = {for (final c in widget.contenu.chapitres) c.n: c};
    final salles = {for (final m in widget.contenu.matieres) m.id: m};
    final groupes = <String, List<Activite>>{};
    for (final a in visibles) {
      groupes.putIfAbsent(chapitres[a.chap]?.matiere ?? 'autre', () => []).add(a);
    }
    return Scaffold(
      appBar: AppBar(
        backgroundColor: couleur,
        foregroundColor: Colors.white,
        title: Text(
          m == null ? 'Ma classe : ${widget.classe.libelle}' : '${m.titre} · ${widget.classe.court}',
          style: const TextStyle(color: Colors.white, fontFamily: 'Baloo2', fontWeight: FontWeight.w800),
        ),
      ),
      body: Colonne(child: ListView(
        padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
        children: [
          Score(titre: m == null ? 'Mes devoirs de ${widget.classe.libelle}' : 'Mes étoiles de ${widget.classe.libelle}', lecons: lecons, progres: p, pose: 'eleve-livre', couleur: couleur),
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
            _EnTete(salles[e.key], e.value, p),
            const SizedBox(height: 8),
            for (final a in e.value) ...[
              LigneLecon(
                key: Key('cours-${a.num}'),
                lecon: a,
                album: album,
                couleur: couleur,
                ouvrir: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => EcranActivite(contenu: widget.contenu, progres: p, activite: a),
                  ),
                ),
              ),
              const SizedBox(height: 8),
            ],
          ],
          if (m != null && m.activites(widget.contenu).length > lecons.length) ...[
            const SizedBox(height: 8),
            OutlinedButton.icon(
              key: const Key('matiere-toutes-classes'),
              icon: const Icon(Icons.travel_explore_rounded),
              label: const Text('Cette matière dans toutes les classes'),
              onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranMatiere(contenu: widget.contenu, progres: p, matiere: m))),
            ),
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
      )),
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
