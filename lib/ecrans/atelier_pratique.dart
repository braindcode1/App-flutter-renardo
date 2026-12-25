import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/ateliers_pratiques.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/ecouter.dart';
import '../widgets/voix.dart';

const _iconesGeste = {
  GestePratique.ordonner: Icons.format_list_numbered_rounded,
  GestePratique.relier: Icons.link_rounded,
  GestePratique.classer: Icons.category_rounded,
  GestePratique.assembler: Icons.extension_rounded,
  GestePratique.observer: Icons.explore_rounded,
  GestePratique.enqueter: Icons.psychology_rounded,
};
const _nomsCourts = {
  GestePratique.ordonner: 'Ordre',
  GestePratique.relier: 'Paires',
  GestePratique.classer: 'Tri',
  GestePratique.assembler: 'Pièces',
  GestePratique.observer: 'Grille',
  GestePratique.enqueter: 'Enquête',
};
const _couleursGeste = {
  GestePratique.ordonner: Color(0xFF98601F),
  GestePratique.relier: Couleurs.bleu,
  GestePratique.classer: Couleurs.sapin,
  GestePratique.assembler: Couleurs.violet,
  GestePratique.observer: Color(0xFF23666B),
  GestePratique.enqueter: Color(0xFFA33C6A),
};

/// Carte intégrée aux vraies leçons, sans déverrouillage obligatoire.
class BandeauAtelierPratique extends StatelessWidget {
  const BandeauAtelierPratique({
    super.key,
    required this.defi,
    required this.progres,
    required this.ouvrir,
    required this.catalogue,
  });
  final DefiPratique defi;
  final Progres progres;
  final VoidCallback ouvrir, catalogue;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: progres,
    builder: (context, _) {
      final fait = progres.ateliersReussis().contains(defi.id);
      final t = Theme.of(context).textTheme;
      final couleur = _couleursGeste[defi.geste]!;
      return DecoratedBox(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [Colors.white, couleur.withValues(alpha: .07)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(26),
          border: Border.all(color: couleur.withValues(alpha: .35)),
          boxShadow: [
            BoxShadow(
              color: couleur.withValues(alpha: .10),
              offset: const Offset(0, 5),
              blurRadius: 16,
            ),
          ],
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: couleur,
                    foregroundColor: Colors.white,
                    radius: 25,
                    child: Icon(_iconesGeste[defi.geste], size: 28),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'ATELIER PRATIQUE',
                          style: t.titleMedium?.copyWith(
                            color: couleur,
                            fontSize: 13,
                            letterSpacing: 1.2,
                          ),
                        ),
                        Text(defi.titre, style: t.titleLarge),
                        Text(
                          fait ? 'Réussi · tu peux rejouer' : defi.geste.nom,
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                      ],
                    ),
                  ),
                  if (fait)
                    const Icon(
                      Icons.check_circle_rounded,
                      color: Couleurs.sapin,
                      semanticLabel: 'Déjà réussi',
                    ),
                ],
              ),
              const SizedBox(height: 8),
              const Text(
                'Manipule, observe et essaie autrement que dans le quiz !',
              ),
              const SizedBox(height: 12),
              FilledButton.icon(
                key: const Key('atelier-pratique'),
                style: FilledButton.styleFrom(backgroundColor: couleur),
                onPressed: ouvrir,
                icon: const Icon(Icons.play_arrow_rounded),
                label: Text(
                  fait ? 'Rejouer à l’atelier' : 'Commencer l’atelier',
                ),
              ),
              TextButton.icon(
                key: const Key('laboratoire-savoirs'),
                onPressed: catalogue,
                icon: const Icon(Icons.science_rounded),
                label: const Text('Tous les ateliers'),
              ),
            ],
          ),
        ),
      );
    },
  );
}

/// Laboratoire des savoirs : les exercices sont aussi accessibles directement,
/// filtrés par niveau (la classe est une recommandation, pas un verrou).
class EcranLaboratoire extends StatefulWidget {
  const EcranLaboratoire({
    super.key,
    required this.contenu,
    required this.progres,
  });
  final Contenu contenu;
  final Progres progres;
  static Future<void> ouvrir(
    BuildContext context,
    Contenu contenu,
    Progres progres,
  ) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => EcranLaboratoire(contenu: contenu, progres: progres),
    ),
  );
  @override
  State<EcranLaboratoire> createState() => _EcranLaboratoireState();
}

class _EcranLaboratoireState extends State<EcranLaboratoire> {
  int age = 0;
  GestePratique? geste;
  String? matiere;
  final recherche = TextEditingController();
  @override
  void dispose() {
    recherche.dispose();
    super.dispose();
  }

  String _simple(String texte) => texte.toLowerCase().replaceAllMapped(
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
  static const _classes = {
    6: 'CP',
    7: 'CE1',
    8: 'CE2',
    9: 'CM1',
    10: 'CM2',
    11: '6e',
  };

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Laboratoire des savoirs')),
    body: SafeArea(
      child: ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final t = Theme.of(context).textTheme;
          final lecons = {for (final a in widget.contenu.activites) a.num: a};
          final q = _simple(recherche.text.trim());
          final liste = [
            for (final a in ateliersPratiques)
              if (lecons[a.lecon] case final lecon?)
                if ((age == 0 || lecon.ageMin == age) &&
                    (geste == null || a.geste == geste) &&
                    (matiere == null ||
                        widget.contenu.chapitre(lecon.chap).matiere ==
                            matiere) &&
                    (q.isEmpty ||
                        _simple(
                          '${a.titre} ${lecon.titre} ${widget.contenu.chapitre(lecon.chap).titre}',
                        ).contains(q)))
                  a,
          ];
          final badges = widget.progres.ateliersReussis();
          final faits = ateliersPratiques
              .where((a) => badges.contains(a.id))
              .length;
          final entete = Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF1F5B45), Color(0xFF233F50)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(28),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x281F5B45),
                      offset: Offset(0, 7),
                      blurRadius: 16,
                    ),
                  ],
                ),
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'LE LABO DE RIKO',
                            style: TextStyle(
                              color: Color(0xFFEACD9C),
                              letterSpacing: 1.3,
                              fontWeight: FontWeight.w800,
                              fontSize: 12,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Apprendre en faisant',
                            style: t.headlineMedium?.copyWith(
                              color: Colors.white,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '${ateliersPratiques.length} défis, un par leçon. Explore les ${widget.contenu.salles.length} matières à ton rythme.',
                            style: const TextStyle(color: Colors.white),
                          ),
                          const SizedBox(height: 10),
                          Text(
                            '$faits / ${ateliersPratiques.length} ateliers réussis',
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const SizedBox(height: 5),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(9),
                            child: LinearProgressIndicator(
                              value: faits / ateliersPratiques.length,
                              minHeight: 7,
                              color: Couleurs.or,
                              backgroundColor: Colors.white24,
                              semanticsLabel: 'Ateliers réussis',
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 6),
                    Image.asset(
                      'assets/renardeau/renardeau-eleve-tablette.webp',
                      height: 110,
                      width: 86,
                      fit: BoxFit.contain,
                      excludeFromSemantics: true,
                      errorBuilder: (_, _, _) => const Icon(
                        Icons.science_rounded,
                        size: 55,
                        color: Colors.white,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                key: const Key('laboratoire-recherche'),
                controller: recherche,
                onChanged: (_) => setState(() {}),
                decoration: InputDecoration(
                  filled: true,
                  fillColor: Colors.white,
                  hintText: 'Cherche une leçon ou un thème',
                  prefixIcon: const Icon(Icons.search_rounded),
                  suffixIcon: recherche.text.isEmpty
                      ? null
                      : IconButton(
                          tooltip: 'Effacer',
                          onPressed: () {
                            recherche.clear();
                            setState(() {});
                          },
                          icon: const Icon(Icons.close_rounded),
                        ),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(20),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
              const SizedBox(height: 10),
              Text('01 · Choisis ton niveau', style: t.titleMedium),
              const SizedBox(height: 4),
              Wrap(
                spacing: 6,
                runSpacing: 4,
                children: [
                  ChoiceChip(
                    key: const Key('laboratoire-age-0'),
                    label: const Text('Tous'),
                    selected: age == 0,
                    onSelected: (_) => setState(() => age = 0),
                  ),
                  for (final (n, nom) in _classes.entries.map(
                    (e) => (e.key, e.value),
                  ))
                    ChoiceChip(
                      key: Key('laboratoire-age-$n'),
                      label: Text(nom),
                      selected: age == n,
                      onSelected: (_) => setState(() => age = n),
                    ),
                ],
              ),
              const SizedBox(height: 8),
              Text('02 · Choisis ta matière', style: t.titleMedium),
              const SizedBox(height: 6),
              DropdownButtonFormField<String>(
                key: const Key('laboratoire-matiere'),
                initialValue: matiere ?? '',
                isExpanded: true,
                decoration: InputDecoration(
                  filled: true,
                  fillColor: Colors.white,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide.none,
                  ),
                  prefixIcon: const Icon(Icons.school_rounded),
                ),
                items: [
                  const DropdownMenuItem(
                    value: '',
                    child: Text('Toutes les matières'),
                  ),
                  for (final salle in widget.contenu.salles)
                    DropdownMenuItem(
                      value: salle.id,
                      child: Text(
                        salle.matiere.titre,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                ],
                onChanged: (v) =>
                    setState(() => matiere = v == null || v.isEmpty ? null : v),
              ),
              const SizedBox(height: 12),
              Text('03 · Choisis ta façon de jouer', style: t.titleMedium),
              const SizedBox(height: 4),
              Wrap(
                spacing: 6,
                runSpacing: 4,
                children: [
                  ChoiceChip(
                    label: const Text('Toutes'),
                    selected: geste == null,
                    onSelected: (_) => setState(() => geste = null),
                  ),
                  for (final g in GestePratique.values)
                    ChoiceChip(
                      key: Key('laboratoire-geste-${g.name}'),
                      avatar: Icon(_iconesGeste[g], size: 18),
                      label: Tooltip(
                        message: g.nom,
                        child: Text(_nomsCourts[g]!),
                      ),
                      selected: geste == g,
                      onSelected: (_) => setState(() => geste = g),
                    ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                '${liste.length} atelier${liste.length == 1 ? '' : 's'}',
                style: t.titleMedium,
              ),
              if (liste.isEmpty)
                const Padding(
                  padding: EdgeInsets.symmetric(vertical: 18),
                  child: Text(
                    'Aucun atelier pour ces choix. Tu peux changer le niveau ou la façon de jouer.',
                  ),
                ),
            ],
          );
          // 750 illustrations : ne construire que les cartes visibles à l'écran.
          return ListView.builder(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
            itemCount: liste.length + 1,
            itemBuilder: (context, i) {
              if (i == 0) return entete;
              final defi = liste[i - 1];
              return Padding(
                padding: const EdgeInsets.only(top: 8),
                child: _ligne(
                  defi,
                  lecons[defi.lecon]!,
                  badges.contains(defi.id),
                ),
              );
            },
          );
        },
      ),
    ),
  );

  Widget _ligne(DefiPratique defi, Activite lecon, bool fait) {
    final couleur = _couleursGeste[defi.geste]!;
    final matiere = widget.contenu.chapitre(lecon.chap);
    final t = Theme.of(context).textTheme;
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(20),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        key: Key('atelier-liste-${defi.lecon}'),
        onTap: () => EcranExercicePratique.ouvrir(
          context,
          defi,
          widget.progres,
          lecon.titre,
          imageLecon: lecon.image,
          couleurMatiere: couleurHex(matiere.couleur),
          paires: lecon.anglais,
        ),
        child: Padding(
          padding: const EdgeInsets.all(9),
          child: Row(
            children: [
              SizedBox(
                width: 76,
                height: 76,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(15),
                  child: ColoredBox(
                    color: couleur.withValues(alpha: .12),
                    child: lecon.image == null
                        ? Icon(
                            _iconesGeste[defi.geste],
                            color: couleur,
                            size: 34,
                          )
                        : Image.asset(
                            lecon.image!,
                            fit: BoxFit.cover,
                            excludeFromSemantics: true,
                            errorBuilder: (_, _, _) => Icon(
                              _iconesGeste[defi.geste],
                              color: couleur,
                              size: 34,
                            ),
                          ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          _iconesGeste[defi.geste],
                          size: 16,
                          color: couleur,
                        ),
                        const SizedBox(width: 5),
                        Expanded(
                          child: Text(
                            '${_classes[lecon.ageMin] ?? lecon.age} · ${defi.geste.nom}',
                            style: TextStyle(
                              color: couleur,
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(defi.titre, style: t.titleMedium),
                    Text(
                      fait ? 'Réussi · ${lecon.titre}' : lecon.titre,
                      style: t.bodyMedium?.copyWith(fontSize: 13),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
              Icon(
                fait ? Icons.check_circle_rounded : Icons.chevron_right_rounded,
                color: couleur,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class EcranExercicePratique extends StatefulWidget {
  const EcranExercicePratique({
    super.key,
    required this.defi,
    required this.progres,
    required this.lecon,
    this.imageLecon,
    this.couleurMatiere,
    this.paires = const [],
  });
  final DefiPratique defi;
  final Progres progres;
  final String lecon;
  final String? imageLecon;
  final Color? couleurMatiere;
  final List<PaireAnglaise> paires;
  static Future<void> ouvrir(
    BuildContext context,
    DefiPratique defi,
    Progres progres,
    String lecon, {
    String? imageLecon,
    Color? couleurMatiere,
    List<PaireAnglaise> paires = const [],
  }) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => EcranExercicePratique(
        defi: defi,
        progres: progres,
        lecon: lecon,
        imageLecon: imageLecon,
        couleurMatiere: couleurMatiere,
        paires: paires,
      ),
    ),
  );
  @override
  State<EcranExercicePratique> createState() => _EcranExercicePratiqueState();
}

class _EcranExercicePratiqueState extends State<EcranExercicePratique> {
  late PartiePratique partie = PartiePratique(widget.defi);
  late final String _profil;
  bool _sauvegarde = false, _garde = false;
  final _defile = ScrollController();
  DefiPratique get d => widget.defi;
  Color get couleur => _couleursGeste[d.geste]!;

  @override
  void initState() {
    super.initState();
    _profil = widget.progres.profilActif;
  }

  @override
  void dispose() {
    _defile.dispose();
    if (widget.paires.isNotEmpty) Voix.instance.arreter();
    super.dispose();
  }

  void _voirRetour() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _defile.hasClients) _defile.jumpTo(0);
    });
  }

  void _verifier() {
    setState(() => partie.verifier());
    _voirRetour();
    if (partie.reussie) _enregistrer();
  }

  Future<void> _enregistrer() async {
    if (_sauvegarde || _garde) return;
    setState(() => _sauvegarde = true);
    var ok = false;
    try {
      ok = await widget.progres.noterAtelier(d, profil: _profil);
    } catch (_) {
      /* Réessayer reste possible. */
    }
    if (mounted)
      setState(() {
        _sauvegarde = false;
        _garde = ok;
      });
  }

  void _rejouer() {
    setState(() {
      partie = PartiePratique(d);
      _sauvegarde = false;
      _garde = false;
    });
    _voirRetour();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('Atelier pratique')),
      bottomNavigationBar: partie.reussie
          ? null
          : SafeArea(
              top: false,
              child: Container(
                padding: const EdgeInsets.fromLTRB(16, 9, 16, 10),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  boxShadow: [
                    BoxShadow(
                      color: Color(0x18000000),
                      offset: Offset(0, -4),
                      blurRadius: 14,
                    ),
                  ],
                ),
                child: FilledButton.icon(
                  key: const Key('atelier-verifier'),
                  style: FilledButton.styleFrom(backgroundColor: couleur),
                  onPressed: partie.complete ? _verifier : null,
                  icon: const Icon(Icons.check_rounded),
                  label: const Text('Vérifier ma solution'),
                ),
              ),
            ),
      body: SafeArea(
        child: ListView(
          key: const Key('atelier-page'),
          controller: _defile,
          padding: const EdgeInsets.fromLTRB(16, 6, 16, 28),
          children: [
            _entete(t),
            const SizedBox(height: 14),
            if (partie.reussie)
              _bravo(t)
            else ...[
              Text(d.consigne, style: t.titleLarge),
              const SizedBox(height: 8),
              if (partie.erreur) ...[
                Semantics(
                  liveRegion: true,
                  child: _panneau(
                    partie.reponses.length > 1
                        ? '${partie.correctes} sur ${partie.reponses.length} sont bien placés. Tu peux modifier tes choix ou recommencer.'
                        : 'Pas encore. Relis les indices et essaie une autre réponse.',
                    titre: 'On peut réessayer !',
                    icone: Icons.favorite_border_rounded,
                  ),
                ),
                const SizedBox(height: 10),
              ],
              if (partie.aide) ...[
                _panneau(
                  d.aide,
                  titre: 'Coup de pouce',
                  icone: Icons.lightbulb_rounded,
                ),
                const SizedBox(height: 10),
              ],
              if (d.situation.isNotEmpty) ...[
                const SizedBox(height: 10),
                _panneau(
                  d.situation,
                  titre: 'Observe le défi',
                  icone: Icons.info_outline_rounded,
                ),
              ],
              const SizedBox(height: 14),
              if (d.geste == GestePratique.observer)
                _grille(t)
              else if (d.geste == GestePratique.enqueter)
                _options(t)
              else ...[
                if (d.origine == OrigineAtelier.notions ||
                    d.origine == OrigineAtelier.langue)
                  _constructionGuidee(t)
                else
                  _emplacements(t),
                const SizedBox(height: 12),
                _options(t),
              ],
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  TextButton.icon(
                    key: const Key('atelier-aide'),
                    onPressed: () {
                      setState(() => partie.aide = true);
                      _voirRetour();
                    },
                    icon: const Icon(Icons.lightbulb_outline_rounded),
                    label: const Text('Un indice'),
                  ),
                  TextButton.icon(
                    key: const Key('atelier-effacer'),
                    onPressed: partie.reponses.every((i) => i == null)
                        ? null
                        : () => setState(partie.recommencer),
                    icon: const Icon(Icons.refresh_rounded),
                    label: const Text('Recommencer'),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              const Text(
                'Prends ton temps. Tu peux faire autant d’essais que tu veux.',
                textAlign: TextAlign.center,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _entete(TextTheme t) => Container(
    decoration: BoxDecoration(
      gradient: LinearGradient(
        colors: [
          couleur,
          Color.alphaBlend(
            const Color(0xAA23324A),
            widget.couleurMatiere ?? couleur,
          ),
        ],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ),
      borderRadius: BorderRadius.circular(26),
      boxShadow: [
        BoxShadow(
          color: couleur.withValues(alpha: .18),
          offset: const Offset(0, 5),
          blurRadius: 12,
        ),
      ],
    ),
    padding: const EdgeInsets.fromLTRB(14, 14, 12, 14),
    child: Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Icon(_iconesGeste[d.geste], color: Colors.white, size: 22),
                  const SizedBox(width: 7),
                  Expanded(
                    child: Text(
                      d.geste.nom.toUpperCase(),
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                d.titre,
                style: t.headlineMedium?.copyWith(color: Colors.white),
              ),
              const SizedBox(height: 6),
              Text(
                'Leçon ${d.lecon} · ${widget.lecon}',
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(width: 6),
        SizedBox(
          width: 86,
          height: 99,
          child: Stack(
            clipBehavior: Clip.none,
            children: [
              if (widget.imageLecon != null)
                Positioned.fill(
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: Image.asset(
                      widget.imageLecon!,
                      fit: BoxFit.cover,
                      excludeFromSemantics: true,
                      errorBuilder: (_, _, _) => const SizedBox(),
                    ),
                  ),
                ),
              Positioned(
                right: widget.imageLecon == null ? 0 : -5,
                bottom: 0,
                child: Image.asset(
                  'assets/renardeau/renardeau-reflechit.webp',
                  width: widget.imageLecon == null ? 80 : 49,
                  height: widget.imageLecon == null ? 95 : 60,
                  fit: BoxFit.contain,
                  excludeFromSemantics: true,
                  errorBuilder: (_, _, _) => const Icon(
                    Icons.science_rounded,
                    color: Colors.white,
                    size: 48,
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    ),
  );

  Widget _panneau(
    String texte, {
    required String titre,
    required IconData icone,
  }) => Container(
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(18),
      border: Border.all(color: couleur),
    ),
    padding: const EdgeInsets.all(12),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icone, color: couleur, size: 26),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                titre,
                style: TextStyle(color: couleur, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 3),
              Text(texte),
            ],
          ),
        ),
      ],
    ),
  );

  /// Les phrases longues et les traductions se manipulent une par une :
  /// à 750 leçons, aucun écran n'oblige à faire des allers-retours entre deux listes.
  Widget _constructionGuidee(TextTheme t) {
    final i = partie.emplacement;
    final rep = partie.reponses[i];
    final rempli = partie.reponses.where((e) => e != null).length;
    final phrase = d.cibles[i];
    final morceaux = phrase.split('___');
    final estLangue = d.origine == OrigineAtelier.langue;
    final paire = widget.paires
        .where((p) => p.en.split(' · ').first.trim() == phrase)
        .firstOrNull;
    final texte = rep == null ? '________' : d.choix[rep];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                estLangue ? 'Ton défi de langue' : 'Les indices du professeur',
                style: t.titleLarge,
              ),
            ),
            Text('$rempli/${d.cibles.length}', style: t.titleMedium),
          ],
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 4,
          children: [
            for (var j = 0; j < d.cibles.length; j++)
              ChoiceChip(
                key: Key('atelier-cible-$j'),
                label: Text('Indice ${j + 1}'),
                avatar: Icon(
                  partie.reponses[j] == null
                      ? Icons.circle_outlined
                      : Icons.check_circle_rounded,
                  size: 18,
                ),
                selected: i == j,
                onSelected: (_) {
                  if (estLangue) Voix.instance.arreter();
                  setState(() => partie.choisirEmplacement(j));
                },
              ),
          ],
        ),
        const SizedBox(height: 8),
        Container(
          key: const Key('atelier-indice-actif'),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: couleur, width: 1.5),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                estLangue ? 'EXPRESSION ${i + 1}' : 'PHRASE ${i + 1}',
                style: TextStyle(
                  color: couleur,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1.3,
                  fontSize: 11,
                ),
              ),
              const SizedBox(height: 8),
              if (morceaux.length == 2)
                Text.rich(
                  TextSpan(
                    children: [
                      TextSpan(text: morceaux[0]),
                      TextSpan(
                        text: texte,
                        style: TextStyle(
                          color: couleur,
                          decoration: rep == null
                              ? null
                              : TextDecoration.underline,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                      TextSpan(text: morceaux[1]),
                    ],
                  ),
                  style: t.titleMedium?.copyWith(height: 1.4),
                )
              else ...[
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        phrase,
                        style: t.titleLarge?.copyWith(height: 1.3),
                      ),
                    ),
                    if (paire != null)
                      BoutonEcouter(
                        paire.en,
                        key: const Key('atelier-ecouter-langue'),
                        clip: paire.clip,
                        couleur: couleur,
                        taille: 48,
                      ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  rep == null ? 'Choisis sa traduction' : texte,
                  style: t.titleMedium?.copyWith(color: couleur),
                ),
              ],
              if (rep != null)
                Align(
                  alignment: Alignment.centerRight,
                  child: TextButton.icon(
                    key: Key('atelier-retirer-$i'),
                    onPressed: () => setState(() => partie.retirer(i)),
                    icon: const Icon(Icons.edit_rounded, size: 17),
                    label: const Text('Modifier'),
                  ),
                ),
            ],
          ),
        ),
        if (partie.complete)
          const Padding(
            padding: EdgeInsets.only(top: 10),
            child: Text(
              'Tout est rempli ! Tu peux vérifier ou revenir sur un indice.',
              style: TextStyle(fontWeight: FontWeight.w700),
            ),
          ),
      ],
    );
  }

  Widget _emplacements(TextTheme t) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Row(
        children: [
          Expanded(child: Text('Ta construction', style: t.titleLarge)),
          Text(
            '${partie.reponses.where((i) => i != null).length}/${partie.reponses.length}',
            style: t.titleMedium,
          ),
        ],
      ),
      Text(
        d.geste == GestePratique.classer
            ? 'Sélectionne un élément puis sa famille.'
            : 'Sélectionne un emplacement, puis une pièce.',
      ),
      const SizedBox(height: 8),
      LayoutBuilder(
        builder: (context, c) {
          final compacte =
              d.geste == GestePratique.ordonner &&
              c.maxWidth >= 300 &&
              MediaQuery.textScalerOf(context).scale(16) <= 21 &&
              d.choix.every((x) => x.length <= 9);
          if (!compacte)
            return Column(
              children: [
                for (final (i, rep) in partie.reponses.indexed)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 7),
                    child: _emplacement(i, rep, t),
                  ),
              ],
            );
          return Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final (i, rep) in partie.reponses.indexed)
                SizedBox(
                  width: (c.maxWidth - 8) / 2,
                  child: _emplacement(i, rep, t),
                ),
            ],
          );
        },
      ),
    ],
  );

  Widget _emplacement(int i, int? rep, TextTheme t) {
    final selectionne = partie.emplacement == i,
        titre = d.ciblesNommees ? d.cibles[i] : 'Étape ${i + 1}';
    return Material(
      color: selectionne ? couleur.withValues(alpha: .10) : Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: selectionne ? couleur : const Color(0xFFD8DBDE),
          width: selectionne ? 2 : 1,
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: Semantics(
              selected: selectionne,
              label: titre,
              child: InkWell(
                key: Key('atelier-cible-$i'),
                borderRadius: BorderRadius.circular(16),
                onTap: () => setState(() => partie.choisirEmplacement(i)),
                child: Padding(
                  padding: const EdgeInsets.all(11),
                  child: Row(
                    children: [
                      CircleAvatar(
                        radius: 17,
                        backgroundColor: couleur,
                        foregroundColor: Colors.white,
                        child: Text(
                          '${i + 1}',
                          style: const TextStyle(fontWeight: FontWeight.w800),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            if (d.ciblesNommees)
                              Text(titre, style: t.titleMedium),
                            Text(
                              rep == null
                                  ? (d.ciblesNommees
                                        ? 'Choisis une pièce'
                                        : 'À compléter')
                                  : d.choix[rep],
                              style: TextStyle(
                                fontWeight: rep == null
                                    ? FontWeight.w500
                                    : FontWeight.w800,
                                color: rep == null ? Couleurs.encre : couleur,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
          if (rep != null)
            IconButton(
              key: Key('atelier-retirer-$i'),
              onPressed: () => setState(() => partie.retirer(i)),
              tooltip: 'Retirer ${d.choix[rep]}',
              icon: const Icon(Icons.close_rounded),
            ),
        ],
      ),
    );
  }

  Widget _options(TextTheme t) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Text(
        d.geste == GestePratique.enqueter
            ? 'Choisis une réponse'
            : d.geste == GestePratique.classer
            ? 'Les familles'
            : 'Les pièces disponibles',
        style: t.titleLarge,
      ),
      const SizedBox(height: 8),
      LayoutBuilder(
        builder: (context, c) {
          final compacte =
              c.maxWidth >= 280 &&
              MediaQuery.textScalerOf(context).scale(16) <= 21 &&
              d.choix.every((x) => x.length <= 20);
          if (!compacte)
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (final (i, choix) in d.choix.indexed)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 7),
                    child: _piece(i, choix, t),
                  ),
              ],
            );
          final largeur = (c.maxWidth - 8) / 2;
          return Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final (i, choix) in d.choix.indexed)
                SizedBox(width: largeur, child: _piece(i, choix, t)),
            ],
          );
        },
      ),
    ],
  );

  Widget _piece(int i, String choix, TextTheme t) {
    final place = partie.reponses.indexOf(i),
        active = partie.reponses[partie.emplacement] == i;
    // Une pièce déjà utilisée peut être déplacée vers l'emplacement actif.
    return Semantics(
      selected: d.choixUnique || d.libre ? active : place != -1,
      child: OutlinedButton(
        key: Key('atelier-choix-$i'),
        style: OutlinedButton.styleFrom(
          alignment: Alignment.centerLeft,
          minimumSize: const Size(48, 54),
          foregroundColor: Couleurs.encre,
          backgroundColor: active
              ? couleur.withValues(alpha: .10)
              : Colors.white,
          side: BorderSide(
            color: active ? couleur : const Color(0xFFD6D9DD),
            width: active ? 2.5 : 1,
          ),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
        ),
        onPressed: () {
          if (d.origine == OrigineAtelier.langue) Voix.instance.arreter();
          setState(() => partie.placer(i));
        },
        child: Row(
          children: [
            if (const {
                  'rouge',
                  'jaune',
                  'bleu',
                  'vert',
                  'orange',
                  'violet',
                }.contains(choix.toLowerCase()) &&
                d.lecon >= 257 &&
                d.lecon <= 259)
              Container(
                width: 26,
                height: 26,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: const {
                    'rouge': Color(0xFFD84343),
                    'jaune': Color(0xFFFFC400),
                    'bleu': Color(0xFF2456BE),
                    'vert': Color(0xFF24934B),
                    'orange': Color(0xFFF08320),
                    'violet': Color(0xFF794FC2),
                  }[choix.toLowerCase()],
                  border: Border.all(color: couleur, width: active ? 3 : 1),
                ),
                child: active
                    ? const Icon(
                        Icons.check_rounded,
                        color: Colors.white,
                        size: 18,
                      )
                    : null,
              )
            else
              Icon(
                active
                    ? Icons.check_circle_rounded
                    : place >= 0 && !d.libre
                    ? Icons.swap_horiz_rounded
                    : Icons.add_circle_outline_rounded,
                color: couleur,
              ),
            const SizedBox(width: 9),
            Expanded(
              child: Text(
                choix,
                style: t.bodyLarge?.copyWith(fontWeight: FontWeight.w800),
              ),
            ),
            if (place != -1 && !d.libre && !d.choixUnique && !active)
              Text(
                '${place + 1}',
                style: TextStyle(color: couleur, fontWeight: FontWeight.w800),
              ),
          ],
        ),
      ),
    );
  }

  static const _symboles = <String, IconData>{
    'Lune': Icons.dark_mode_rounded,
    'Étoile': Icons.star_rounded,
    'Soleil': Icons.wb_sunny_rounded,
    'Cœur': Icons.favorite_rounded,
    'École': Icons.school_rounded,
    'Tableau': Icons.dashboard_rounded,
    'Fenêtre': Icons.window_rounded,
    'Armoire': Icons.inventory_2_rounded,
    'Porte': Icons.door_front_door_rounded,
    'Tapis': Icons.crop_square_rounded,
    'Bois': Icons.forest_rounded,
    'Maison': Icons.home_rounded,
    'Mairie': Icons.account_balance_rounded,
    'Fontaine': Icons.water_drop_rounded,
    'Boulangerie': Icons.bakery_dining_rounded,
    'Parc': Icons.park_rounded,
    'Gare': Icons.train_rounded,
    'Stade': Icons.sports_soccer_rounded,
    'Arbre': Icons.park_rounded,
    'Vélo': Icons.pedal_bike_rounded,
    'Fleur': Icons.local_florist_rounded,
    'Banc': Icons.chair_alt_rounded,
    'Poubelle': Icons.delete_outline_rounded,
    'Chat': Icons.pets_rounded,
    'Ballon': Icons.sports_basketball_rounded,
    'Library': Icons.local_library_rounded,
    'Shop': Icons.storefront_rounded,
    'School': Icons.school_rounded,
    'Park': Icons.park_rounded,
    'Museum': Icons.museum_rounded,
    'Café': Icons.local_cafe_rounded,
    'Station': Icons.train_rounded,
    'Hospital': Icons.local_hospital_rounded,
    'Pool': Icons.pool_rounded,
  };

  Widget _grille(TextTheme t) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Text('Touche une case de la grille', style: t.titleLarge),
      const SizedBox(height: 8),
      LayoutBuilder(
        builder: (context, c) {
          final largeur = (c.maxWidth - 6 * (d.colonnes - 1)) / d.colonnes;
          return Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final (i, choix) in d.choix.indexed)
                SizedBox(
                  width: largeur,
                  child: Semantics(
                    selected: partie.reponses.first == i,
                    label:
                        'Ligne ${i ~/ d.colonnes + 1}, colonne ${i % d.colonnes + 1}',
                    child: OutlinedButton(
                      key: Key('atelier-choix-$i'),
                      onPressed: () => setState(() => partie.placer(i)),
                      style: OutlinedButton.styleFrom(
                        backgroundColor: partie.reponses.first == i
                            ? couleur.withValues(alpha: .14)
                            : Colors.white,
                        foregroundColor: Couleurs.encre,
                        side: BorderSide(
                          color: partie.reponses.first == i
                              ? couleur
                              : const Color(0xFFD8DBDE),
                          width: partie.reponses.first == i ? 3 : 1,
                        ),
                        padding: const EdgeInsets.symmetric(
                          vertical: 10,
                          horizontal: 3,
                        ),
                        minimumSize: const Size(0, 86),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            _symboles[choix] ?? Icons.table_restaurant_rounded,
                            size: 28,
                            color: couleur,
                          ),
                          const SizedBox(height: 6),
                          Text(
                            choix,
                            textAlign: TextAlign.center,
                            style: t.bodyMedium?.copyWith(
                              fontWeight: FontWeight.w800,
                              fontSize: 13,
                            ),
                          ),
                          SizedBox(
                            height: 16,
                            child: partie.reponses.first == i
                                ? Icon(
                                    Icons.check_circle_rounded,
                                    size: 16,
                                    color: couleur,
                                  )
                                : null,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          );
        },
      ),
    ],
  );

  Widget _bravo(TextTheme t) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      Image.asset(
        'assets/renardeau/renardeau-applaudit.webp',
        height: 146,
        fit: BoxFit.contain,
        excludeFromSemantics: true,
        errorBuilder: (_, _, _) =>
            Icon(Icons.workspace_premium_rounded, size: 80, color: couleur),
      ),
      Text(
        'Bravo, atelier réussi !',
        textAlign: TextAlign.center,
        style: t.headlineMedium,
      ),
      const SizedBox(height: 12),
      _panneau(
        d.explication,
        titre: 'Ce que tu as compris',
        icone: Icons.lightbulb_rounded,
      ),
      if (d.prolongement.isNotEmpty) ...[
        const SizedBox(height: 12),
        _panneau(
          d.prolongement,
          titre: 'À toi de pratiquer, avec un adulte si besoin',
          icone: Icons.edit_note_rounded,
        ),
      ],
      const SizedBox(height: 16),
      if (_sauvegarde)
        const Center(child: CircularProgressIndicator())
      else if (_garde)
        const Text(
          'Réussite enregistrée dans ton laboratoire, sans changer les étoiles du quiz.',
          textAlign: TextAlign.center,
        )
      else
        TextButton.icon(
          key: const Key('atelier-reessayer'),
          onPressed: _enregistrer,
          icon: const Icon(Icons.save_outlined),
          label: const Text('Réessayer l’enregistrement'),
        ),
      const SizedBox(height: 16),
      FilledButton.icon(
        key: const Key('atelier-retour'),
        style: FilledButton.styleFrom(backgroundColor: couleur),
        onPressed: _sauvegarde ? null : () => Navigator.of(context).pop(),
        icon: const Icon(Icons.arrow_back_rounded),
        label: const Text('Retour'),
      ),
      TextButton.icon(
        key: const Key('atelier-rejouer'),
        onPressed: _sauvegarde ? null : _rejouer,
        icon: const Icon(Icons.refresh_rounded),
        label: const Text('Rejouer'),
      ),
    ],
  );
}
