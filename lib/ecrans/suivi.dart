import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/ateliers_pratiques.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/revisions.dart';
import 'livre.dart' show EcranClasse;

/// Une vue de la progression à long terme. Les révisions mesurent seulement les questions
/// déjà suivies : ne pas confondre absence de révisions et acquisition de tous les savoirs.
class SuiviMatiere {
  const SuiviMatiere(
    this.salle,
    this.total,
    this.faites,
    this.etoiles,
    this.revisionsDues,
    this.revisionsConsolidees,
    this.ateliers,
  );
  final Salle salle;
  final int total,
      faites,
      etoiles,
      revisionsDues,
      revisionsConsolidees,
      ateliers;
  double get part => total == 0 ? 0 : faites / total;
}

List<SuiviMatiere> suivreMatieres(Contenu c, Progres p, {bool classe = false}) {
  final niveau = p.niveauScolaire;
  final dues = p.questionsDuJour(c);
  final revisions = p.revisions;
  final badges = p.ateliersReussis();
  final data = <SuiviMatiere>[];
  for (final s in c.salles) {
    final activites = [
      for (final a in s.activites)
        if (!classe || niveau == null || a.ageMin == niveau.age) a,
    ];
    if (activites.isEmpty) continue;
    final nums = {for (final a in activites) a.num};
    data.add(
      SuiviMatiere(
        s,
        activites.length,
        activites.where((a) => p.faite(a.num)).length,
        activites.fold(0, (n, a) => n + p.etoiles(a.num)),
        dues.where((q) => nums.contains(q.lecon.num)).length,
        revisions.where((r) => nums.contains(r.lecon) && r.acquise).length,
        activites
            .where((a) => badges.contains(atelierParLecon[a.num]?.id))
            .length,
      ),
    );
  }
  data.sort((a, b) {
    final d = b.revisionsDues.compareTo(a.revisionsDues);
    if (d != 0) return d;
    return b.faites.compareTo(a.faites);
  });
  return data;
}

class EcranSuivi extends StatefulWidget {
  const EcranSuivi({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranSuivi> createState() => _EcranSuiviState();
}

class _EcranSuiviState extends State<EcranSuivi> {
  bool classe = true;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: widget.progres,
    builder: (context, _) {
      final t = Theme.of(context).textTheme,
          p = widget.progres,
          c = widget.contenu;
      final data = suivreMatieres(c, p, classe: classe),
          total = data.fold(0, (n, m) => n + m.total),
          faites = data.fold(0, (n, m) => n + m.faites),
          revisions = data.fold(0, (n, m) => n + m.revisionsDues),
          consolidees = data.fold(0, (n, m) => n + m.revisionsConsolidees),
          ateliers = data.fold(0, (n, m) => n + m.ateliers);
      return Scaffold(
        backgroundColor: Couleurs.creme,
        appBar: AppBar(
          backgroundColor: Couleurs.creme,
          title: const Text('Suivi des apprentissages'),
        ),
        body: SafeArea(
          top: false,
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
            children: [
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF174E3B), Color(0xFF2C895D)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(26),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x22245B45),
                      blurRadius: 12,
                      offset: Offset(0, 5),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(
                          Icons.lock_outline_rounded,
                          color: Color(0xFFFFDB8F),
                          size: 14,
                        ),
                        SizedBox(width: 5),
                        Text(
                          'TABLEAU DE BORD PRIVÉ',
                          style: TextStyle(
                            color: Color(0xFFFFDB8F),
                            letterSpacing: 1.1,
                            fontSize: 10,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      p.profil.nom,
                      style: t.headlineSmall!.copyWith(color: Colors.white),
                    ),
                    Text(
                      classe && p.niveauScolaire != null
                          ? 'Parcours ${p.niveauScolaire!.libelle}'
                          : 'Toutes les classes',
                      style: const TextStyle(
                        color: Color(0xFFD8F4DE),
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: _Indicateur(
                            '$faites/$total',
                            'Leçons faites',
                            Icons.menu_book_rounded,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _Indicateur(
                            '$revisions',
                            'À revoir',
                            Icons.psychology_rounded,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _Indicateur(
                            '$consolidees',
                            'Consolidées',
                            Icons.check_circle_outline_rounded,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        const Icon(
                          Icons.science_rounded,
                          color: Colors.white,
                          size: 20,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            '$ateliers/$total ateliers pratiques réussis',
                            key: const Key('suivi-ateliers'),
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              if (p.niveauScolaire case final niveau?)
                Wrap(
                  spacing: 8,
                  children: [
                    ChoiceChip(
                      key: const Key('suivi-classe'),
                      label: Text('Classe ${niveau.libelle}'),
                      selected: classe,
                      onSelected: (_) => setState(() => classe = true),
                    ),
                    ChoiceChip(
                      key: const Key('suivi-toutes'),
                      label: const Text('Toutes les classes'),
                      selected: !classe,
                      onSelected: (_) => setState(() => classe = false),
                    ),
                  ],
                ),
              const SizedBox(height: 8),
              if (revisions > 0)
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Couleurs.orangeClair,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.lightbulb_outline_rounded,
                        color: Couleurs.orange,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          '$revisions question${revisions > 1 ? 's' : ''} à revoir aujourd’hui, à son rythme.',
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 13,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              TextButton.icon(
                onPressed: () => showDialog<void>(
                  context: context,
                  builder: (_) => AlertDialog(
                    title: const Text('Comprendre le suivi'),
                    content: const Text(
                      'Les leçons faites montrent ce qui a été travaillé. « Consolidées » compte uniquement les questions réussies après les révisions espacées, pas une évaluation scolaire.',
                    ),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(context),
                        child: const Text('Compris'),
                      ),
                    ],
                  ),
                ),
                icon: const Icon(Icons.info_outline_rounded),
                label: const Text('Comprendre les indicateurs'),
                style: TextButton.styleFrom(
                  foregroundColor: Couleurs.sapin,
                  alignment: Alignment.centerLeft,
                ),
              ),
              const SizedBox(height: 5),
              for (final m in data) ...[
                Material(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(22),
                  child: InkWell(
                    key: Key('suivi-${m.salle.id}'),
                    borderRadius: BorderRadius.circular(22),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) =>
                            EcranClasse(salle: m.salle, contenu: c, progres: p),
                      ),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                width: 8,
                                height: 23,
                                decoration: BoxDecoration(
                                  color: couleurHex(m.salle.matiere.couleur),
                                  borderRadius: BorderRadius.circular(5),
                                ),
                              ),
                              const SizedBox(width: 9),
                              Expanded(
                                child: Text(
                                  m.salle.matiere.titre,
                                  style: t.titleMedium!.copyWith(
                                    color: couleurHex(m.salle.matiere.couleur),
                                  ),
                                ),
                              ),
                              Text(
                                '${(m.part * 100).round()} %',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 12,
                                ),
                              ),
                              const Icon(Icons.chevron_right_rounded),
                            ],
                          ),
                          const SizedBox(height: 7),
                          LinearProgressIndicator(
                            value: m.part,
                            color: couleurHex(m.salle.matiere.couleur),
                            minHeight: 8,
                            borderRadius: BorderRadius.circular(7),
                            semanticsLabel: 'Leçons faites',
                          ),
                          const SizedBox(height: 7),
                          Text(
                            '${m.faites} sur ${m.total} leçons · ${m.etoiles} étoiles',
                            style: const TextStyle(
                              fontWeight: FontWeight.w800,
                              fontSize: 13,
                            ),
                          ),
                          Text(
                            '${m.ateliers}/${m.total} ateliers pratiques',
                            style: const TextStyle(
                              color: Couleurs.violet,
                              fontWeight: FontWeight.w700,
                              fontSize: 13,
                            ),
                          ),
                          if (m.revisionsDues > 0)
                            Padding(
                              padding: const EdgeInsets.only(top: 5),
                              child: Text(
                                '${m.revisionsDues} question${m.revisionsDues > 1 ? 's' : ''} à revoir aujourd’hui',
                                style: const TextStyle(
                                  color: Couleurs.orange,
                                  fontWeight: FontWeight.w800,
                                  fontSize: 13,
                                ),
                              ),
                            ),
                          if (m.revisionsConsolidees > 0)
                            Text(
                              '${m.revisionsConsolidees} question${m.revisionsConsolidees > 1 ? 's' : ''} consolidée${m.revisionsConsolidees > 1 ? 's' : ''}',
                              style: const TextStyle(
                                color: Couleurs.sapin,
                                fontWeight: FontWeight.w700,
                                fontSize: 13,
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
              ],
              Text(
                'Données locales, réservées à ce profil.',
                textAlign: TextAlign.center,
                style: t.bodySmall,
              ),
            ],
          ),
        ),
      );
    },
  );
}

class _Indicateur extends StatelessWidget {
  const _Indicateur(this.n, this.libelle, this.icone);
  final String n, libelle;
  final IconData icone;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 4),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(14),
    ),
    child: Column(
      children: [
        Icon(icone, color: Couleurs.sapin, size: 25),
        FittedBox(
          fit: BoxFit.scaleDown,
          child: Text(
            n,
            style: const TextStyle(
              fontFamily: 'Baloo2',
              fontSize: 21,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        Text(
          libelle,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800),
        ),
      ],
    ),
  );
}
