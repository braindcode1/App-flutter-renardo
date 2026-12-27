import 'dart:async';

import 'package:flutter/material.dart';

import '../app/tablette.dart';
import '../app/theme.dart';
import '../app/version.dart';
import '../data/boutique.dart';
import '../data/contenu.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../data/scolarite.dart';
import '../data/videos_site.dart';
import '../jeux/catalogue.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/saisie_code.dart';
import '../widgets/sons.dart';
import '../widgets/video_cours.dart';
import '../widgets/voix.dart';
import 'scolarite.dart';

/// La leçon d'une autre classe. L'enfant n'y voit ni prix ni invitation à acheter (règles « Familles » de Google Play) :
/// Riko le ramène dans sa classe ; un adulte peut ouvrir la page des classes après la porte parentale.
class ClasseFermee extends StatefulWidget {
  const ClasseFermee({super.key, required this.contenu, required this.progres, required this.activite});
  final Contenu contenu;
  final Progres progres;
  final Activite activite;

  @override
  State<ClasseFermee> createState() => _ClasseFermeeState();
}

class _ClasseFermeeState extends State<ClasseFermee> {
  /// Aucune classe choisie encore : un adulte choisit la première, offerte.
  bool get _aChoisir => widget.progres.classesOuvertesPour(widget.progres.profilActif).isEmpty;
  NiveauScolaire? get _niveau => NiveauScolaire.values.where((n) => n.age == widget.activite.ageMin).firstOrNull;

  @override
  void initState() {
    super.initState();
    if (widget.progres.lectureAuto && !_aChoisir) WidgetsBinding.instance.addPostFrameCallback((_) => unawaited(Voix.instance.direClip('classe-ailleurs')));
  }

  Future<void> _adulte() async {
    final p = widget.progres;
    if (!await accordAdulte(context, p, raison: 'Les classes sont choisies par un adulte.') || !mounted) return;
    if (_aChoisir) {
      final n = await demanderClasse(context, titre: 'Sa première classe, offerte');
      if (n != null) await p.changerNiveauScolaire(p.profilActif, n);
      return;
    }
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranBoutique(contenu: widget.contenu, progres: p)));
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, n = _niveau, couleur = n == null ? Couleurs.orange : couleurDeClasse(n);
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(backgroundColor: Couleurs.creme, title: Text(n == null ? 'Une autre classe' : 'La classe de ${n.classe.libelle}')),
      body: SafeArea(
        child: Colonne(
          largeur: 560,
          child: ListView(padding: const EdgeInsets.fromLTRB(22, 8, 22, 24), children: [
            const Center(child: Renardeau('eleve-marche', hauteur: 190)),
            const SizedBox(height: 14),
            Center(child: _Medaillon(texte: n?.libelle ?? '?', couleur: couleur, ferme: true)),
            const SizedBox(height: 14),
            Text(_aChoisir ? 'Choisis ta classe avec un adulte' : 'Cette leçon est dans une autre classe', key: const Key('classe-fermee'), textAlign: TextAlign.center, style: t.headlineSmall),
            const SizedBox(height: 18),
            if (!_aChoisir) GrosBouton(key: const Key('ma-classe'), texte: 'Retour à ma classe', icone: Icons.school_rounded, couleur: Couleurs.sapin, onTap: () => Navigator.of(context).pop()),
            const SizedBox(height: 10),
            Center(
              child: TextButton.icon(key: const Key('je-suis-adulte'), icon: const Icon(Icons.lock_rounded, size: 18), label: const Text('Espace adulte'), onPressed: _adulte),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Un adulte vient de choisir une classe qui n'est pas encore ouverte : la page des classes le dit tout de suite.
Future<void> ouvrirSiFermee(BuildContext context, Contenu contenu, Progres p, String id, NiveauScolaire n) async {
  if (p.classeOuvertePour(id, n)) return;
  await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranBoutique(contenu: contenu, progres: p, voulue: n)));
}

/// Le rond d'une classe, avec son cadenas ouvert ou fermé.
class _Medaillon extends StatelessWidget {
  const _Medaillon({required this.texte, required this.couleur, required this.ferme, this.taille = 92});
  final String texte;
  final Color couleur;
  final bool ferme;
  final double taille;

  @override
  Widget build(BuildContext context) => SizedBox(
        width: taille * 1.2,
        height: taille * 1.1,
        child: Stack(alignment: Alignment.center, children: [
          Container(
            width: taille,
            height: taille,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: couleur, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: taille * .05), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 10, offset: Offset(0, 4))]),
            child: Text(texte, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille * .32, color: Colors.white)),
          ),
          Positioned(
            right: 0,
            bottom: 0,
            child: CircleAvatar(radius: taille * .2, backgroundColor: ferme ? Couleurs.encre : Couleurs.or, child: Icon(ferme ? Icons.lock_rounded : Icons.lock_open_rounded, color: Colors.white, size: taille * .24)),
          ),
        ]),
      );
}

/// La page des classes et des enfants de la famille, pour l'adulte. Les prix viennent de Google Play, qui encaisse.
class EcranBoutique extends StatefulWidget {
  const EcranBoutique({super.key, required this.contenu, required this.progres, this.voulue});

  /// La classe que l'adulte vient de choisir, encore fermée.
  final NiveauScolaire? voulue;
  final Contenu contenu;
  final Progres progres;

  @override
  State<EcranBoutique> createState() => _EcranBoutiqueState();
}

class _EcranBoutiqueState extends State<EcranBoutique> {
  Progres get p => widget.progres;
  final b = Boutique.instance;

  @override
  void initState() {
    super.initState();
    unawaited(b?.chargerPrix());
  }

  void _dire(String m) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));

  /// Vrai si le produit est maintenant à la famille.
  Future<bool> _acheter(String id) async {
    final etat = await b!.acheter(id);
    if (!mounted) return false;
    switch (etat) {
      case Etat.achete:
        return true;
      case Etat.attente:
        _dire('Paiement en attente : tout s\'ouvrira dès que Google Play l\'aura confirmé.');
      case Etat.erreur:
        _dire('Google Play n\'a pas terminé l\'achat. Rien n\'est débloqué.');
      case Etat.annule:
        break;
    }
    return false;
  }

  Future<void> _classe(NiveauScolaire n) async {
    if (await _acheter(Produits.classe(n)) && mounted) await FeteDeblocage.ouvrir(context, progres: p, classe: n);
  }

  Future<void> _enfant(String place) async {
    if (await _acheter(place) && mounted) await ajouterEnfant(context, p);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([p, ?b]),
        builder: (context, _) {
          final t = Theme.of(context).textTheme, place = p.placeAAcheter, libre = p.profils.length < p.placesEnfants;
          return Scaffold(
            backgroundColor: Couleurs.creme,
            appBar: AppBar(backgroundColor: Couleurs.creme, title: const Text('Classes et enfants')),
            body: Colonne(
              child: ListView(padding: const EdgeInsets.fromLTRB(18, 8, 18, 28), children: [
                Carte(
                  child: Text(
                    p.accesComplet
                        ? 'Votre application est complète : toutes les classes sont ouvertes, et vous pouvez ajouter jusqu\'à ${Profils.maximum} enfants.'
                        : 'La première classe de chaque enfant est comprise. Une classe en plus se paie une seule fois et sert à toute la famille. Les livres, les histoires et l\'aventure restent ouverts dans toutes les classes.',
                    style: const TextStyle(fontWeight: FontWeight.w700, height: 1.35),
                  ),
                ),
                if (widget.voulue case final v? when !p.classeOuverte(v) && !p.accesComplet) ...[
                  const SizedBox(height: 12),
                  Text('${v.classe.libelle} n\'est pas encore ouverte.${v == NiveauScolaire.sixieme ? ' Elle s\'ouvre avec le CM2.' : ''} Les classes déjà ouvertes continuent.', key: const Key('classe-voulue'), style: const TextStyle(fontWeight: FontWeight.w800, color: Couleurs.rouge)),
                ],
                if (!p.accesComplet) ...[
                  const SizedBox(height: 18),
                  Text('Les classes', style: t.titleLarge),
                  const SizedBox(height: 8),
                  for (final n in NiveauScolaire.values) _ligneClasse(n),
                  const SizedBox(height: 18),
                  Text('Les enfants', style: t.titleLarge),
                  const SizedBox(height: 8),
                  Carte(
                    child: Row(children: [
                      const Renardeau('famille', hauteur: 64),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(libre || place != null ? 'Un enfant de plus' : 'La famille est au complet', style: t.titleMedium),
                          if (libre || place != null) const Text('Avec sa progression et sa première classe, offerte.', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                        ]),
                      ),
                      if (libre)
                        FilledButton(key: const Key('enfant-libre'), onPressed: () => ajouterEnfant(context, p), child: const Text('Ajouter'))
                      else if (place != null)
                        _prix(place, () => _enfant(place)),
                    ]),
                  ),
                  if (b?.charge ?? true)
                    if (b?.articles.isEmpty ?? true)
                      const Padding(
                        padding: EdgeInsets.only(top: 12),
                        child: Text('Google Play ne répond pas. Vérifiez Internet et le compte Google de l\'appareil, puis revenez ici.', key: Key('sans-magasin'), style: TextStyle(fontWeight: FontWeight.w700, color: Couleurs.rouge)),
                      ),
                  const SizedBox(height: 12),
                  TextButton.icon(
                    key: const Key('restaurer'),
                    icon: const Icon(Icons.restore_rounded),
                    label: const Text('Retrouver mes achats'),
                    onPressed: () async {
                      final ok = await b?.restaurer() ?? false;
                      if (mounted) _dire(ok ? 'C\'est à jour : ${p.achats.length} achat${p.achats.length > 1 ? 's' : ''} retrouvé${p.achats.length > 1 ? 's' : ''}.' : 'Google Play ne répond pas. Réessayez plus tard.');
                    },
                  ),
                  const Text('Paiement unique, par Google Play. Aucun abonnement. L\'application ne voit aucune donnée bancaire.', textAlign: TextAlign.center, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                ],
              ]),
            ),
          );
        },
      );

  Widget _ligneClasse(NiveauScolaire n) {
    // chaque enfant l'a déjà (achetée, ou sa classe comprise) : rien à payer
    final ouverte = p.profils.every((x) => p.classeOuvertePour(x.id, n)), achetee = p.achats.any((a) => Produits.ouvre(a).contains(n));
    final offerteA = [for (final x in p.profils) if (p.classeOffertePour(x.id) case final o? when Produits.avec(o).contains(n)) x.nom];
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Carte(
        bord: ouverte || offerteA.isNotEmpty ? couleurDeClasse(n) : null,
        padding: const EdgeInsets.fromLTRB(10, 8, 12, 8),
        child: Row(children: [
          _Medaillon(texte: n.libelle, couleur: couleurDeClasse(n), ferme: !achetee && offerteA.isEmpty, taille: 54),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(n.classe.libelle, style: Theme.of(context).textTheme.titleMedium),
              Text('${n.classe.lecons(widget.contenu).length} leçons · ${jeuxDeLaClasse(n.age, widget.contenu).length} jeux', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
              if (!achetee && offerteA.isNotEmpty) Text('Comprise pour ${offerteA.join(' et ')}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
              if (!ouverte && n == NiveauScolaire.cm2)
                Container(
                  key: const Key('badge-sixieme'),
                  margin: const EdgeInsets.only(top: 4),
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                  decoration: BoxDecoration(color: Couleurs.or, borderRadius: BorderRadius.circular(20)),
                  child: const Text('+ la 6e offerte', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: Couleurs.encre)),
                ),
              if (!ouverte && n == NiveauScolaire.sixieme)
                const Text('Offerte avec le CM2', key: Key('sixieme-avec-cm2'), style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13, color: Couleurs.violet)),
            ]),
          ),
          if (ouverte) const Icon(Icons.check_circle_rounded, color: Couleurs.sapin, size: 30)
          // la sixième n'a pas de prix : elle s'ouvre avec le CM2
          else if (n != NiveauScolaire.sixieme) _prix(Produits.classe(n), () => _classe(n)),
        ]),
      ),
    );
  }

  Widget _prix(String id, VoidCallback acheter) {
    final a = b?.articles[id];
    if (b?.enAttente.contains(id) ?? false) return const Text('En attente', style: TextStyle(fontWeight: FontWeight.w800));
    if (b?.enCours == id || (b != null && !b!.charge)) return const SizedBox.square(dimension: 28, child: CircularProgressIndicator(strokeWidth: 3));
    if (a == null) return const Icon(Icons.lock_rounded, color: Colors.black38);
    return FilledButton(key: Key('acheter-$id'), onPressed: b!.enCours == null ? acheter : null, child: Text(a.prix));
  }
}

/// Un enfant arrive : son surnom, sa première classe, puis la fête. Une place doit être libre.
Future<void> ajouterEnfant(BuildContext context, Progres p) async {
  final champ = TextEditingController();
  final surnom = await showDialog<String>(
    context: context,
    builder: (context) => AlertDialog(
      backgroundColor: Colors.white,
      title: const Text('Surnom de l\'enfant', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
      content: TextField(key: const Key('surnom-enfant'), controller: champ, autofocus: true, maxLength: 20, decoration: const InputDecoration(hintText: 'Un surnom, pas son vrai nom')),
      actions: [
        TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Annuler')),
        FilledButton(key: const Key('valider-surnom'), onPressed: () => Navigator.of(context).pop(champ.text), child: const Text('Enregistrer')),
      ],
    ),
  );
  if (surnom == null) return;
  final id = await p.ajouterProfil(surnom);
  if (id == null || !context.mounted) return;
  final n = await demanderClasse(context, titre: surnom.trim().isEmpty ? 'Quelle est sa classe ?' : 'En quelle classe est ${surnom.trim()} ?');
  if (n != null) await p.changerNiveauScolaire(id, n);
  if (context.mounted) await FeteDeblocage.ouvrir(context, progres: p, classe: n, enfant: p.profils.firstWhere((x) => x.id == id).nom);
}

/// Les films des déblocages, sur le site : un par classe, et un pour l'arrivée d'un enfant (tool/serie/deblocages.mjs).
abstract final class FilmsDeblocage {
  static const tailles = <String, (int, String)>{
    'cp': (1324771, '11966227a3c6d9dd7290c0c695c0257a9461cc18cbd507262dc050d28c37fecf'),
    'ce1': (1471599, 'c755bdd0592fb10f7f80c9ca014bc479cde1be301dc892fe6987601b839e9341'),
    'ce2': (1505763, 'c1f0cd45464c4c9631302c1269e263559ef0b227c0579995d9a6684e83028a76'),
    'cm1': (1235156, '14544105b1ecedfed7ec0730cb485c0a0bfe8d300949821588bcab4f3c55d940'),
    'cm2': (2047984, '699ee8fd3e8ee446fe513ec47f8b9ec90cb3c6305b670c1ccd7dde136ef8c842'),
    'sixieme': (1378415, 'df767f92f19c84fd85f16da677c74d125421db59ad7fb01fb6d8943e853ebaff'),
    'enfant': (1537954, '7c6b089ba2dd79a8c0dbfd2a90102c40ca60aa98b2540a6aba499f99ae4aed99'),
  };

  static VideoSite? de(String nom) => switch (tailles[nom]) {
        final (int, String) t => VideoSite(nom: 'debloque-$nom', adresse: Uri.https(VideoSite.siteActuel, '/deblocages-riko/$nom.mp4'), taille: t.$1, sha256: t.$2),
        null => null,
      };
}

/// L'animation d'un déblocage : le cadenas saute, Riko danse, les confettis tombent, puis le film se lance.
class FeteDeblocage extends StatefulWidget {
  const FeteDeblocage({super.key, required this.progres, this.classe, this.enfant});
  final Progres progres;
  final NiveauScolaire? classe;

  /// Le surnom de l'enfant qui arrive ; null pour une classe.
  final String? enfant;

  /// Le temps de l'animation avant le film.
  static const avantFilm = Duration(milliseconds: 5200);

  static Future<void> ouvrir(BuildContext context, {required Progres progres, NiveauScolaire? classe, String? enfant}) => Navigator.of(context).push(PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 400),
        pageBuilder: (_, _, _) => FeteDeblocage(progres: progres, classe: classe, enfant: enfant),
        transitionsBuilder: (_, a, _, w) => FadeTransition(opacity: a, child: w),
      ));

  @override
  State<FeteDeblocage> createState() => _FeteDeblocageState();
}

class _FeteDeblocageState extends State<FeteDeblocage> with SingleTickerProviderStateMixin {
  late final _saut = AnimationController(vsync: this, duration: const Duration(milliseconds: 1500));
  Timer? _suite;
  bool _film = false, _lance = false;
  late final film = Version.horsLigne ? null : FilmsDeblocage.de(widget.enfant != null ? 'enfant' : widget.classe?.name ?? '');
  Color get couleur => widget.classe == null ? Couleurs.orange : couleurDeClasse(widget.classe!);

  @override
  void initState() {
    super.initState();
    unawaited(Sons.jouer('son-rideau'));
    unawaited(Voix.instance.direClip(widget.enfant != null
        ? 'debloque-enfant'
        : widget.classe == NiveauScolaire.cm2
            ? 'debloque-cm2'
            : 'debloque-classe'));
    if (film != null && Voix.disponible) {
      _suite = Timer(FeteDeblocage.avantFilm, () {
        if (mounted) setState(() => _film = true);
      });
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_lance) return;
    _lance = true;
    Anim.permises(context) ? _saut.forward() : _saut.value = 1;
  }

  @override
  void dispose() {
    _suite?.cancel();
    _saut.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, n = widget.classe;
    return Scaffold(
      backgroundColor: Color.lerp(couleur, Colors.white, .82),
      body: Stack(children: [
        SafeArea(
          child: Colonne(
            largeur: 620,
            child: Column(children: [
              Expanded(
                child: _film
                    ? Padding(
                        padding: const EdgeInsets.all(12),
                        child: Center(
                          child: AspectRatio(
                            aspectRatio: 9 / 16,
                            child: VideoCours(key: const Key('film-deblocage'), video: film!, titre: 'C\'est ouvert !', appel: 'Le film', genre: 'film', couleur: couleur, depart: true, format: 9 / 16, secours: () => setState(() => _film = false)),
                          ),
                        ),
                      )
                    : LayoutBuilder(
                        builder: (context, c) => Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                          AnimatedBuilder(
                            animation: _saut,
                            builder: (context, _) {
                              final v = _saut.value, ouvert = v > .55;
                              // le cadenas tremble, puis la classe grandit d'un coup
                              final tremble = ouvert ? 0.0 : .09 * (v * 30 % 2 < 1 ? 1 : -1) * v;
                              final echelle = ouvert ? 1 + .35 * Curves.elasticOut.transform((v - .55) / .45) : 1.0;
                              return Transform.rotate(angle: tremble, child: Transform.scale(scale: echelle, child: _Medaillon(texte: n?.libelle ?? '★', couleur: couleur, ferme: !ouvert, taille: 96)));
                            },
                          ),
                          const SizedBox(height: 26),
                          Renardeau3D(animation: Animations3D.danse, pose2d: 'applaudit', hauteur: c.maxHeight * .5),
                          Text(widget.enfant != null ? 'Bienvenue ${widget.enfant} !' : 'La classe est ouverte !', key: const Key('titre-deblocage'), textAlign: TextAlign.center, style: t.headlineMedium),
                          if (widget.enfant != null && n != null) Text('Première classe : ${n.classe.libelle}, offerte', textAlign: TextAlign.center, style: t.titleMedium),
                          if (widget.enfant == null && n == NiveauScolaire.cm2) Text('Et la sixième est offerte !', key: const Key('sixieme-offerte'), textAlign: TextAlign.center, style: t.titleMedium),
                        ]),
                      ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(22, 4, 22, 14),
                child: GrosBouton(
                  key: const Key('fin-deblocage'),
                  texte: 'Continuer',
                  icone: Icons.arrow_forward_rounded,
                  couleur: couleur,
                  onTap: () {
                    unawaited(Voix.instance.arreter());
                    Navigator.of(context).pop();
                  },
                ),
              ),
            ]),
          ),
        ),
        if (!_film) const Positioned.fill(child: IgnorePointer(child: Confettis())),
      ]),
    );
  }
}
