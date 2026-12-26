import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/ecole.dart';
import '../data/personnages.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import 'activite.dart';
import 'atelier_pratique.dart';
import 'livre.dart' show EcranClasse;

/// Une deuxième porte vers les mêmes classes que la carte 3D. Aucune leçon n'est masquée par défaut.
enum FiltreEcole { toutes, nouvelles, enCours, terminees }

String _simple(String s) => s.toLowerCase().replaceAllMapped(
  RegExp('[àâäéèêëîïôöùûüç]'),
  (m) => {
    'à': 'a',
    'â': 'a',
    'ä': 'a',
    'é': 'e',
    'è': 'e',
    'ê': 'e',
    'ë': 'e',
    'î': 'i',
    'ï': 'i',
    'ô': 'o',
    'ö': 'o',
    'ù': 'u',
    'û': 'u',
    'ü': 'u',
    'ç': 'c',
  }[m[0]]!,
);

List<Salle> sallesExplorer(
  Contenu contenu,
  Progres p, {
  String recherche = '',
  FiltreEcole filtre = FiltreEcole.toutes,
  bool maClasse = false,
}) {
  final q = _simple(recherche.trim());
  final niveau = p.niveauScolaire;
  return [
    for (final s in contenu.salles)
      if ((!maClasse ||
              niveau == null ||
              s.activites.any((a) => a.ageMin == niveau.age)) &&
          (q.isEmpty ||
              _simple(
                '${s.matiere.titre} ${s.matiere.embleme} ${s.matiere.id} ${s.chapitres.map((c) => c.titre).join(' ')}',
              ).contains(q)))
        if (switch (filtre) {
          FiltreEcole.toutes => true,
          FiltreEcole.nouvelles => s.activites.every((a) => !p.faite(a.num)),
          FiltreEcole.enCours =>
            s.activites.any((a) => p.faite(a.num)) &&
                s.activites.any((a) => !p.faite(a.num)),
          FiltreEcole.terminees => s.activites.every((a) => p.faite(a.num)),
        })
          s,
  ];
}

class EcranExplorerEcole extends StatefulWidget {
  const EcranExplorerEcole({
    super.key,
    required this.contenu,
    required this.progres,
  });
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranExplorerEcole> createState() => _EcranExplorerEcoleState();
}

class _EcranExplorerEcoleState extends State<EcranExplorerEcole> {
  final champ = TextEditingController();
  FiltreEcole filtre = FiltreEcole.toutes;
  late bool maClasse = widget.progres.niveauScolaire != null;
  @override
  void dispose() {
    champ.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: widget.progres,
    builder: (context, _) {
      final p = widget.progres,
          c = widget.contenu,
          t = Theme.of(context).textTheme;
      final salles = sallesExplorer(
        c,
        p,
        recherche: champ.text,
        filtre: filtre,
        maClasse: maClasse,
      );
      return Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(
          backgroundColor: Couleurs.creme,
          title: const Text('Explorer mon école'),
        ),
        body: SafeArea(
          top: false,
          child: CustomScrollView(
            slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
                sliver: SliverToBoxAdapter(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Container(
                        padding: const EdgeInsets.fromLTRB(17, 15, 14, 15),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(26),
                          gradient: const LinearGradient(
                            colors: [Color(0xFF174E3B), Color(0xFF2C895D)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                          boxShadow: const [
                            BoxShadow(
                              color: Color(0x22245B45),
                              blurRadius: 12,
                              offset: Offset(0, 5),
                            ),
                          ],
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'TON CAMPUS',
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w900,
                                      letterSpacing: 1.4,
                                      color: Color(0xFFFFDB8F),
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Toutes tes classes',
                                    style: t.headlineSmall!.copyWith(
                                      color: Colors.white,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    '${c.salles.length} matières · ${c.activites.length} leçons',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      color: Color(0xFFD8F4DE),
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  const Text(
                                    'À toi de choisir la prochaine aventure.',
                                    style: TextStyle(
                                      fontSize: 13,
                                      color: Colors.white,
                                      height: 1.25,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Image.asset(
                              Equipe.de('riko').image,
                              width: 78,
                              height: 96,
                              fit: BoxFit.contain,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      TextField(
                        key: const Key('ecole-recherche'),
                        controller: champ,
                        onChanged: (_) => setState(() {}),
                        decoration: InputDecoration(
                          filled: true,
                          fillColor: Colors.white,
                          hintText: 'Matière, thème, chapitre',
                          contentPadding: const EdgeInsets.symmetric(
                            vertical: 11,
                            horizontal: 12,
                          ),
                          prefixIcon: const Icon(Icons.search_rounded),
                          suffixIcon: champ.text.isNotEmpty
                              ? IconButton(
                                  tooltip: 'Effacer la recherche',
                                  onPressed: () {
                                    champ.clear();
                                    setState(() {});
                                  },
                                  icon: const Icon(Icons.close_rounded),
                                )
                              : null,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(20),
                            borderSide: BorderSide.none,
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: [
                            if (p.niveauScolaire case final niveau?) ...[
                              FilterChip(
                                key: const Key('ecole-ma-classe'),
                                avatar: const Icon(
                                  Icons.school_rounded,
                                  size: 17,
                                ),
                                label: Text(niveau.libelle),
                                selected: maClasse,
                                onSelected: (v) => setState(() => maClasse = v),
                              ),
                              const SizedBox(width: 8),
                            ],
                            for (final (f, label) in const [
                              (FiltreEcole.toutes, 'Toutes'),
                              (FiltreEcole.nouvelles, 'À découvrir'),
                              (FiltreEcole.enCours, 'En cours'),
                              (FiltreEcole.terminees, 'Terminées'),
                            ]) ...[
                              ChoiceChip(
                                key: Key('ecole-filtre-${f.name}'),
                                label: Text(label),
                                selected: filtre == f,
                                onSelected: (_) => setState(() => filtre = f),
                              ),
                              const SizedBox(width: 7),
                            ],
                          ],
                        ),
                      ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        key: const Key('explorer-laboratoire'),
                        onPressed: () => EcranLaboratoire.ouvrir(context, c, p),
                        icon: const Icon(Icons.science_rounded),
                        label: const Text(
                          'Laboratoire : manipuler et expérimenter',
                        ),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Couleurs.violet,
                          side: const BorderSide(color: Couleurs.violet),
                          minimumSize: const Size(0, 46),
                          textStyle: const TextStyle(
                            fontFamily: 'Nunito',
                            fontWeight: FontWeight.w800,
                            fontSize: 13,
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '${salles.length} classe${salles.length > 1 ? 's' : ''} à explorer',
                        style: t.titleMedium,
                      ),
                    ],
                  ),
                ),
              ),
              if (salles.isEmpty)
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Center(
                      child: Text(
                        'Aucune classe trouvée. Essaie un autre mot ou change le filtre.',
                        style: t.bodyLarge,
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ),
                ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
                sliver: SliverList.builder(
                  itemCount: salles.length,
                  itemBuilder: (context, i) {
                    final s = salles[i],
                        stats = StatsSalle.de(s, p, c),
                        m = s.matiere,
                        couleur = couleurHex(m.couleur),
                        prof = Equipe.de(
                          Equipe.presentateur(s.id, toujours: true),
                        );
                    final niveau = p.niveauScolaire;
                    final suivante =
                        s.activites
                            .where(
                              (a) =>
                                  !p.faite(a.num) &&
                                  (niveau == null || a.ageMin == niveau.age),
                            )
                            .firstOrNull ??
                        s.activites.where((a) => !p.faite(a.num)).firstOrNull;
                    void entrer() => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) =>
                            EcranClasse(salle: s, contenu: c, progres: p),
                      ),
                    );
                    void apprendre(Activite a) => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) =>
                            EcranActivite(contenu: c, progres: p, activite: a),
                      ),
                    );
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Material(
                        color: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(23),
                          side: BorderSide(
                            color: stats.finie
                                ? Couleurs.or
                                : couleur.withAlpha(100),
                          ),
                        ),
                        clipBehavior: Clip.antiAlias,
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              InkWell(
                                key: Key('explorer-salle-${s.id}'),
                                onTap: entrer,
                                borderRadius: BorderRadius.circular(14),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 70,
                                      height: 82,
                                      padding: const EdgeInsets.all(4),
                                      decoration: BoxDecoration(
                                        color: couleurHex(m.clair),
                                        borderRadius: BorderRadius.circular(16),
                                      ),
                                      child: Image.asset(
                                        prof.image,
                                        fit: BoxFit.contain,
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            m.titre,
                                            style: t.titleMedium!.copyWith(
                                              color: couleur,
                                            ),
                                          ),
                                          Text(
                                            prof.nom,
                                            style: const TextStyle(
                                              fontSize: 13,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                          const SizedBox(height: 5),
                                          LinearProgressIndicator(
                                            value: stats.avancement,
                                            color: couleur,
                                            backgroundColor: couleurHex(
                                              m.clair,
                                            ),
                                            minHeight: 7,
                                            borderRadius: BorderRadius.circular(
                                              5,
                                            ),
                                            semanticsLabel: 'Leçons terminées',
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            '${stats.faites}/${stats.total} leçons · ${stats.etoiles} étoiles',
                                            style: const TextStyle(
                                              fontWeight: FontWeight.w700,
                                              fontSize: 12,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    const Icon(Icons.chevron_right_rounded),
                                  ],
                                ),
                              ),
                              if (suivante != null) ...[
                                const SizedBox(height: 8),
                                FilledButton.tonalIcon(
                                  key: Key('explorer-suivante-${s.id}'),
                                  style: FilledButton.styleFrom(
                                    backgroundColor: couleurHex(m.clair),
                                    foregroundColor: couleur,
                                    alignment: Alignment.centerLeft,
                                    minimumSize: const Size(0, 44),
                                    textStyle: const TextStyle(
                                      fontFamily: 'Nunito',
                                      fontWeight: FontWeight.w800,
                                      fontSize: 14,
                                    ),
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 10,
                                      vertical: 8,
                                    ),
                                  ),
                                  onPressed: () => apprendre(suivante),
                                  icon: const Icon(
                                    Icons.play_circle_outline_rounded,
                                  ),
                                  label: Text(
                                    suivante.titre,
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ] else
                                const Padding(
                                  padding: EdgeInsets.only(top: 8),
                                  child: Row(
                                    children: [
                                      Icon(
                                        Icons.workspace_premium_rounded,
                                        color: Couleurs.or,
                                        size: 20,
                                      ),
                                      SizedBox(width: 5),
                                      Expanded(
                                        child: Text(
                                          'Bravo, classe terminée !',
                                          style: TextStyle(
                                            fontSize: 14,
                                            fontWeight: FontWeight.w800,
                                            color: Couleurs.sapin,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      );
    },
  );
}
