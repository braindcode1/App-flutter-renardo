import 'package:flutter/material.dart';

import '../app/rappels.dart';
import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/passage.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/voix.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/saisie_code.dart';
import 'cahier.dart';
import 'enfants.dart';
import 'fete_classe.dart';
import 'boutique.dart';

/// La couleur de chaque classe, la même partout.
Color couleurDeClasse(NiveauScolaire n) => const [Couleurs.orange, Couleurs.vert, Couleurs.bleu, Couleurs.rouge, Couleurs.sapin, Couleurs.violet][n.index];

/// Les six classes, en grand : à la première ouverture, pour un nouvel enfant, et dans l'espace Parents.
class ChoixClasse extends StatelessWidget {
  const ChoixClasse({super.key, required this.choisie, required this.onChoix});
  final NiveauScolaire? choisie;
  final ValueChanged<NiveauScolaire> onChoix;

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final largeur = (c.maxWidth.clamp(0, 520) - 20) / 3;
        return Center(
          child: Wrap(spacing: 10, runSpacing: 10, alignment: WrapAlignment.center, children: [
            for (final n in NiveauScolaire.values)
              Semantics(
                button: true,
                selected: n == choisie,
                label: '${n.classe.libelle}, ${n.age} ans',
                excludeSemantics: true,
                child: Material(
                  color: n == choisie ? couleurDeClasse(n) : Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: couleurDeClasse(n), width: 3)),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    key: Key('choix-${n.name}'),
                    onTap: () => onChoix(n),
                    child: SizedBox(
                      width: largeur,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        child: Column(mainAxisSize: MainAxisSize.min, children: [
                          FittedBox(child: Text(n.libelle, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 27, height: 1.1, color: n == choisie ? Colors.white : couleurDeClasse(n)))),
                          Text('${n.age} ans', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: n == choisie ? Colors.white : Couleurs.encre)),
                        ]),
                      ),
                    ),
                  ),
                ),
              ),
          ]),
        );
      });
}

/// « Prévenir en juin » : un adulte l'allume, et le téléphone demande son accord pour les notifications.
class RappelDeJuin extends StatelessWidget {
  const RappelDeJuin({super.key, required this.progres, this.porte = false});
  final Progres progres;

  /// À la première ouverture, un calcul protège le réglage ; dans l'espace Parents, l'adulte est déjà entré.
  final bool porte;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) => SwitchListTile(
          key: const Key('rappel-passage'),
          dense: porte,
          contentPadding: EdgeInsets.symmetric(horizontal: porte ? 6 : 16),
          secondary: const Icon(Icons.notifications_active_rounded, color: Couleurs.orange, size: 30),
          title: Text(porte ? 'Prévenir en juin pour la classe suivante' : 'Prévenir en juin', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
          subtitle: porte ? null : const Text('Une notification le 15 juin pour choisir la classe suivante, puis à la rentrée si rien n\'est décidé.'),
          value: progres.rappelPassage,
          activeThumbColor: Couleurs.orange,
          onChanged: (v) async {
            if (v && ((porte && !await porteParentale(context)) || !await Rappels.autoriser())) return;
            await progres.changerRappelPassage(v);
          },
        ),
      );
}

/// « Quelle est la classe de Zoé ? », en feuille du bas. Null : l'adulte a fermé sans choisir.
Future<NiveauScolaire?> demanderClasse(BuildContext context, {required String titre, NiveauScolaire? actuelle}) => showModalBottomSheet<NiveauScolaire>(
      context: context,
      backgroundColor: Couleurs.creme,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text(titre, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 4),
            const Text('Ses leçons et ses jeux passeront devant.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w600)),
            const SizedBox(height: 16),
            ChoixClasse(choisie: actuelle, onChoix: (n) => Navigator.of(context).pop(n)),
          ]),
        ),
      ),
    );

/// « Qui joue ? » en plein écran, à l'ouverture, quand la famille a plusieurs enfants : chacun arrive dans sa classe.
class EcranQuiJoue extends StatelessWidget {
  const EcranQuiJoue({super.key, required this.progres, required this.onChoisi});
  final Progres progres;
  final VoidCallback onChoisi;

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: Couleurs.creme,
        body: SafeArea(
          child: ListenableBuilder(
            listenable: progres,
            builder: (context, _) => Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 560),
                  child: Column(children: [
                    const Renardeau('applaudit', hauteur: 130),
                    Text('Qui joue ?', style: Theme.of(context).textTheme.headlineLarge),
                    const Text('Touche ton portrait pour aller dans ta classe.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                    const SizedBox(height: 8),
                    const BoutonEcouter('Qui joue aujourd\'hui ? Touche ton portrait pour aller dans ta classe !', clip: 'qui-joue'),
                    const SizedBox(height: 20),
                    LayoutBuilder(
                      builder: (context, c) => Wrap(alignment: WrapAlignment.center, spacing: 14, runSpacing: 14, children: [
                        for (final p in progres.profils)
                          SizedBox(
                            width: (c.maxWidth - 14) / 2,
                            child: Entree(
                              ordre: p.rang,
                              child: Carte(
                                key: Key('joueur-${p.rang}'),
                                bord: p.couleur,
                                padding: const EdgeInsets.fromLTRB(8, 14, 8, 14),
                                onTap: () async {
                                  if (await prendreEnfant(context, progres, p.id)) onChoisi();
                                },
                                child: Column(children: [
                                  Portrait(p, taille: 96),
                                  const SizedBox(height: 8),
                                  Text(p.nom, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 22, height: 1.1, color: p.couleur)),
                                  const SizedBox(height: 6),
                                  if (p.niveau case final n?) Pastille(n.classe.libelle, couleur: couleurDeClasse(n), plein: true) else const Text('Toutes les classes', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                                ]),
                              ),
                            ),
                          ),
                      ]),
                    ),
                  ]),
                ),
              ),
            ),
          ),
        ),
      );
}

/// Trois suites possibles à une année : monter, sauter une classe, ou la refaire.
typedef _Suite = ({String cle, NiveauScolaire niveau, String titre, String texte, IconData icone});

List<_Suite> _suites(NiveauScolaire n) => [
      if (n.suivant case final s?) (cle: 'monter', niveau: s, titre: 'Passer en ${s.nom}', texte: 'La suite normale du programme.', icone: Icons.arrow_upward_rounded),
      if (n.suivant?.suivant case final s?) (cle: 'sauter', niveau: s, titre: 'Sauter une classe : ${s.libelle}', texte: 'Les cours de ${n.suivant!.nom} restent ouverts pour vérifier.', icone: Icons.keyboard_double_arrow_up_rounded),
      if (n.suivant == null) (cle: 'finir', niveau: n, titre: 'Fêter la fin de la sixième', texte: 'Les cours de cinquième arriveront plus tard. Tout reste ouvert.', icone: Icons.celebration_rounded),
      (cle: 'refaire', niveau: n, titre: 'Refaire ${n.avecArticle}', texte: 'Riko repropose les leçons à consolider. Étoiles et cartes gardées.', icone: Icons.replay_rounded),
    ];

class _BoutonSuite extends StatelessWidget {
  const _BoutonSuite({required this.suite, required this.onTap});
  final _Suite suite;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Carte(
          key: Key('suite-${suite.cle}'),
          bord: suite.cle == 'monter' ? couleurDeClasse(suite.niveau) : null,
          padding: const EdgeInsets.fromLTRB(12, 12, 8, 12),
          onTap: onTap,
          child: Row(children: [
            CircleAvatar(radius: 24, backgroundColor: couleurDeClasse(suite.niveau), child: Icon(suite.icone, color: Colors.white, size: 28)),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(suite.titre, style: Theme.of(context).textTheme.titleMedium),
                Text(suite.texte, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14, height: 1.25)),
              ]),
            ),
            const Icon(Icons.chevron_right_rounded, color: Couleurs.encre),
          ]),
        ),
      );
}

/// La scolarité d'un enfant, pour l'adulte : sa classe, son chemin, et la suite. Ouvert après l'accord d'un adulte.
class EcranScolarite extends StatelessWidget {
  const EcranScolarite({super.key, required this.contenu, required this.progres, required this.id});
  final Contenu contenu;
  final Progres progres;
  final String id;

  Future<void> _appliquer(BuildContext context, Profil p, _Suite s) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: Text('${s.titre} ?', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: Text('L\'accueil, les cours et les jeux de ${p.nom} suivront ${s.niveau.avecArticle}. Rien n\'est effacé, et vous pouvez revenir en arrière.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Annuler')),
          FilledButton(key: const Key('confirmer-suite'), onPressed: () => Navigator.of(context).pop(true), child: const Text('Valider')),
        ],
      ),
    );
    if (!(ok ?? false)) return;
    await progres.passerEn(p.id, s.niveau);
    if (context.mounted) await ouvrirSiFermee(context, contenu, progres, p.id, s.niveau);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final p = progres.profils.where((p) => p.id == id).firstOrNull;
          if (p == null) return const Scaffold(backgroundColor: Couleurs.creme);
          final t = Theme.of(context).textTheme, n = p.niveau, annees = progres.scolaritePour(id);
          return Scaffold(
            backgroundColor: Couleurs.creme,
            appBar: AppBar(backgroundColor: Couleurs.creme, title: Text('La classe de ${p.nom}')),
            body: Colonne(
              child: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 28), children: [
                Carte(
                  bord: n == null ? p.couleur : couleurDeClasse(n),
                  child: Row(children: [
                    Portrait(p, taille: 76),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(n == null ? 'Aucune classe choisie' : n.classe.libelle, style: t.headlineSmall!.copyWith(color: n == null ? null : couleurDeClasse(n))),
                        Text(n == null ? 'Riko propose toutes les classes mélangées.' : '${n.lecons(contenu).length} cours et ses jeux passent devant${annees.isEmpty ? '' : ' · ${Scolarite.nomAnnee(annees.last.annee)}'}', style: const TextStyle(fontWeight: FontWeight.w600)),
                        const SizedBox(height: 8),
                        FilledButton.icon(
                          key: const Key('changer-classe'),
                          style: FilledButton.styleFrom(backgroundColor: Couleurs.sapin),
                          icon: const Icon(Icons.school_rounded),
                          label: Text(n == null ? 'Choisir la classe' : 'Corriger la classe'),
                          onPressed: () async {
                            final c = await demanderClasse(context, titre: 'En quelle classe est ${p.nom} ?', actuelle: n);
                            if (c == null) return;
                            await progres.changerNiveauScolaire(id, c);
                            if (context.mounted) await ouvrirSiFermee(context, contenu, progres, id, c);
                          },
                        ),
                      ]),
                    ),
                  ]),
                ),
                if (n != null) ...[
                  const SizedBox(height: 18),
                  if (progres.passagePour(id) != null) ...[
                    Carte(couleur: Couleurs.papier, bord: Couleurs.or, child: Row(children: [const Text('🎓', style: TextStyle(fontSize: 30)), const SizedBox(width: 10), Expanded(child: Text('L\'année est finie : choisissez la suite.', style: t.titleMedium))])),
                    const SizedBox(height: 12),
                  ],
                  Text('Changer de classe', style: t.titleLarge),
                  const SizedBox(height: 8),
                  for (final s in _suites(n))
                    if (s.cle != 'finir') _BoutonSuite(suite: s, onTap: () => _appliquer(context, p, s)),
                  if (n.suivant == null) const Text('La sixième est la dernière classe pour le moment. Les cours de cinquième arriveront plus tard.', style: TextStyle(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 14),
                  Text('Son chemin', style: t.titleLarge),
                  const SizedBox(height: 8),
                  Carte(
                    child: Column(children: [
                      for (final (i, a) in annees.indexed)
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 5),
                          child: Row(children: [
                            Icon(i == annees.length - 1 ? Icons.radio_button_checked_rounded : Icons.check_circle_rounded, color: couleurDeClasse(a.niveau)),
                            const SizedBox(width: 10),
                            Expanded(child: Text(a.niveau.classe.libelle + (i > 0 && annees[i - 1].niveau == a.niveau ? ' (refaite)' : ''), style: t.titleMedium)),
                            Text(Scolarite.nomAnnee(a.annee), style: const TextStyle(fontWeight: FontWeight.w700)),
                          ]),
                        ),
                      _Avancee(contenu: contenu, progres: progres, id: id, niveau: n),
                    ]),
                  ),
                  if (n.suivant != null) ...[
                    const SizedBox(height: 14),
                    Carte(
                      padding: EdgeInsets.zero,
                      child: RappelDeJuin(progres: progres),
                    ),
                  ],
                  if (progres.profilActif == id)
                    for (final f in progres.fetesVecues) ...[
                      const SizedBox(height: 12),
                      Carte(
                        padding: EdgeInsets.zero,
                        child: ListTile(
                          key: Key('revoir-fete-${f.niveau.name}'),
                          leading: Icon(Icons.celebration_rounded, color: couleurDeClasse(f.niveau), size: 32),
                          title: Text('Revoir la fête de ${f.niveau.nom}', style: t.titleMedium),
                          trailing: const Icon(Icons.play_circle_fill_rounded, color: Couleurs.orange, size: 34),
                          onTap: () => FeteDeClasse.montrer(context, AnneeFinie(Album(contenu, progres), f.niveau), f.vers),
                        ),
                      ),
                    ],
                ],
              ]),
            ),
          );
        },
      );
}

class _Avancee extends StatelessWidget {
  const _Avancee({required this.contenu, required this.progres, required this.id, required this.niveau});
  final Contenu contenu;
  final Progres progres;
  final String id;
  final NiveauScolaire niveau;
  @override
  Widget build(BuildContext context) {
    final lecons = niveau.lecons(contenu), etoiles = progres.etoilesPour(id), faites = lecons.where((a) => (etoiles[a.num] ?? 0) > 0).length;
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: lecons.isEmpty ? 0 : faites / lecons.length, minHeight: 12, color: couleurDeClasse(niveau), backgroundColor: Couleurs.creme)),
        const SizedBox(height: 4),
        Text('$faites cours faits sur ${lecons.length} en ${niveau.nom}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
      ]),
    );
  }
}

/// Sur l'accueil et dans « Ma classe », en juin : l'année est finie. Absente le reste du temps.
class CartePassage extends StatelessWidget {
  const CartePassage({super.key, required this.contenu, required this.progres, required this.versClasse});
  final Contenu contenu;
  final Progres progres;
  final VoidCallback versClasse;
  @override
  Widget build(BuildContext context) {
    final n = progres.niveauScolaire, s = progres.passagePour(progres.profilActif);
    if (n == null || (s == null && !progres.finDeSixieme(progres.profilActif))) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 14),
      child: Carte(
        key: const Key('passage'),
        couleur: Couleurs.papier,
        bord: Couleurs.or,
        padding: const EdgeInsets.fromLTRB(12, 10, 8, 10),
        onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranPassage(contenu: contenu, progres: progres, versClasse: versClasse))),
        child: Row(children: [
          const Renardeau('eleve-trophee', hauteur: 92),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Tu as fini ${n.avecArticle} !', style: Theme.of(context).textTheme.titleLarge),
              Text('Viens voir la grande fête qui t\'attend !', style: const TextStyle(fontWeight: FontWeight.w700)),
            ]),
          ),
          const BoutonEcouter('Tu as fini ton année ! Viens voir la grande fête qui t\'attend.', clip: 'classe-finie', taille: 46),
        ]),
      ),
    );
  }
}

/// La fête de fin d'année : ce que l'enfant a réussi, puis un adulte choisit la suite, et la nouvelle classe s'ouvre.
class EcranPassage extends StatefulWidget {
  const EcranPassage({super.key, required this.contenu, required this.progres, required this.versClasse});
  final Contenu contenu;
  final Progres progres;
  final VoidCallback versClasse;
  @override
  State<EcranPassage> createState() => _EcranPassageState();
}

class _EcranPassageState extends State<EcranPassage> {
  late final ancien = widget.progres.niveauScolaire!;
  NiveauScolaire? nouveau;
  bool fini = false;

  @override
  void initState() {
    super.initState();
    if (widget.progres.lectureAuto) Voix.instance.direClip('classe-suite');
  }

  Future<void> _choisir() async {
    if (!await accordAdulte(context, widget.progres, raison: 'La classe est choisie par un adulte.') || !mounted) return;
    final s = await showModalBottomSheet<_Suite>(
      context: context,
      backgroundColor: Couleurs.creme,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(18, 20, 18, 14),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text('Quelle classe à la rentrée ?', textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 14),
            for (final s in _suites(ancien)) _BoutonSuite(suite: s, onTap: () => Navigator.of(context).pop(s)),
          ]),
        ),
      ),
    );
    if (s == null) return;
    final p = widget.progres, annee = AnneeFinie(Album(widget.contenu, p), ancien), vers = s.cle == 'finir' ? null : s.niveau;
    await p.feterClasse(ancien, vers, parfaite: annee.parfaite);
    await p.passerEn(p.profilActif, s.niveau);
    if (mounted) await ouvrirSiFermee(context, widget.contenu, p, p.profilActif, s.niveau);
    if (!mounted) return;
    setState(() {
      nouveau = s.niveau;
      fini = vers == null;
    });
    final suite = await FeteDeClasse.montrer(context, annee, vers);
    if (!mounted || suite == null) return;
    if (suite == 'livre') return EcranCahier.ouvrir(context, p, ancien);
    Navigator.of(context).pop();
    widget.versClasse();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, p = widget.progres, n = nouveau, couleur = couleurDeClasse(n ?? ancien);
    final lecons = ancien.lecons(widget.contenu), faites = lecons.where((a) => p.faite(a.num)).length, etoiles = lecons.fold(0, (s, a) => s + p.etoiles(a.num));
    final prenom = p.surnom.isEmpty ? '' : ' ${p.surnom}';
    final refait = n == ancien;
    return Scaffold(
      backgroundColor: Color.lerp(couleur, Colors.white, .82),
      appBar: AppBar(backgroundColor: Colors.transparent, title: const Text('')),
      body: Stack(children: [
        SafeArea(
          top: false,
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 520),
                child: Column(key: ValueKey(n), children: [
                  Entree(child: Renardeau(n == null ? 'eleve-trophee' : 'applaudit', hauteur: 210)),
                  const SizedBox(height: 10),
                  Entree(
                    ordre: 1,
                    child: Text(
                      n == null ? 'Bravo$prenom !' : fini ? 'Bravo, la sixième est finie !' : refait ? 'On continue ensemble !' : 'Bienvenue en ${n.nom} !',
                      textAlign: TextAlign.center,
                      style: t.headlineLarge!.copyWith(color: couleur),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Entree(
                    ordre: 2,
                    child: Text(
                      n == null ? 'Ton année de ${ancien.nom} est finie. Regarde tout ce que tu as fait :' : refait ? 'Riko t\'aide à gagner toutes tes étoiles de ${n.nom}.' : 'Riko a préparé ${n.lecons(widget.contenu).length} leçons pour toi. Tu gardes toutes tes étoiles et tes cartes.',
                      textAlign: TextAlign.center,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17, height: 1.3),
                    ),
                  ),
                  const SizedBox(height: 18),
                  if (n == null) ...[
                    Entree(
                      ordre: 3,
                      child: Carte(
                        bord: Couleurs.or,
                        child: Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
                          _Nombre(Icons.menu_book_rounded, '$faites', 'leçons', couleur),
                          _Nombre(Icons.star_rounded, '$etoiles', 'étoiles', Couleurs.or),
                          _Nombre(Icons.school_rounded, ancien.libelle, 'classe finie', couleur),
                        ]),
                      ),
                    ),
                    const SizedBox(height: 20),
                    GrosBouton(key: const Key('choisir-suite'), texte: 'Ma grande fête !', sousTexte: 'Un adulte choisit d\'abord ta classe', icone: Icons.celebration_rounded, couleur: Couleurs.orange, hauteur: 86, onTap: _choisir),
                  ] else
                    GrosBouton(
                      key: const Key('voir-classe'),
                      texte: 'Voir ma classe',
                      icone: Icons.rocket_launch_rounded,
                      couleur: couleur,
                      onTap: () {
                        Navigator.of(context).pop();
                        widget.versClasse();
                      },
                    ),
                ]),
              ),
            ),
          ),
        ),
        if (n != null) const Positioned.fill(child: Confettis()),
      ]),
    );
  }
}

class _Nombre extends StatelessWidget {
  const _Nombre(this.icone, this.valeur, this.nom, this.couleur);
  final IconData icone;
  final String valeur, nom;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Column(children: [
        Icon(icone, color: couleur, size: 34),
        Text(valeur, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, height: 1.1)),
        Text(nom, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
      ]);
}

/// Sur l'accueil, tant que la classe n'est pas choisie : un adulte la donne, et l'école s'adapte.
class CarteChoisirClasse extends StatelessWidget {
  const CarteChoisirClasse({super.key, required this.progres});
  final Progres progres;

  Future<void> _choisir(BuildContext context) async {
    if (!await accordAdulte(context, progres, raison: 'La classe est choisie par un adulte.') || !context.mounted) return;
    final n = await demanderClasse(context, titre: 'Quelle est ta classe ?');
    if (n != null) await progres.changerNiveauScolaire(progres.profilActif, n);
  }

  @override
  Widget build(BuildContext context) => Carte(
        key: const Key('choisir-classe'),
        couleur: Couleurs.orangeClair,
        onTap: () => _choisir(context),
        child: Row(children: [
          const Renardeau('cartable', hauteur: 84),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Quelle est ta classe ?', style: Theme.of(context).textTheme.titleLarge),
              const Text('Avec un adulte, choisis-la : tes leçons et tes jeux passent devant.', style: TextStyle(fontWeight: FontWeight.w700)),
            ]),
          ),
          const BoutonEcouter('Quelle est ta classe ? Choisis-la avec un adulte : tes leçons et tes jeux passeront devant.', clip: 'classe-choisir', taille: 46),
        ]),
      );
}
