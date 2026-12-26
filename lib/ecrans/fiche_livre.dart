import 'dart:async';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/bibliotheque.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/livre_riko.dart';
import '../widgets/voix.dart';
import 'fabrication.dart';
import 'liseuse.dart';

/// La page d'un livre : sa couverture, ce qu'il raconte, le lire, le garder dans le téléphone, l'imprimer.
class EcranFicheLivre extends StatefulWidget {
  const EcranFicheLivre({super.key, required this.livre, required this.biblio, required this.contenu, required this.progres});
  final LivreRiko livre;
  final Bibliotheque biblio;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranFicheLivre> createState() => _EcranFicheLivreState();
}

class _EcranFicheLivreState extends State<EcranFicheLivre> {
  LivreRiko get l => widget.livre;
  Progres get p => widget.progres;
  late final Rayon rayon = widget.biblio.rayon(l);
  double? avance;
  bool rate = false;

  /// Les livres du même univers : le même rayon, à son âge d'abord, puis ceux qui partagent un héros.
  late final voisins = [
    for (final v in {
      ...widget.biblio.duRayon(l.rayon, age: l.age),
      ...widget.biblio.livres.where((x) => x.persos.any(l.persos.contains)).take(6),
      ...widget.biblio.duRayon(l.rayon),
    })
      if (v != l) v,
  ].take(12).toList();

  @override
  void dispose() {
    scheduleMicrotask(Voix.instance.arreter);
    super.dispose();
  }

  Future<void> _lire() async {
    await Voix.instance.arreter();
    if (!mounted) return;
    await EcranLiseuse.ouvrir(context, livre: l, biblio: widget.biblio, contenu: widget.contenu, progres: p);
  }

  Future<void> _garder(bool present) async {
    if (avance != null) return;
    final messager = ScaffoldMessenger.of(context);
    if (present) {
      final oui = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          backgroundColor: Colors.white,
          title: const Text('Ce livre est dans ton téléphone', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
          content: const Text('Il se lit sans Internet. Tu veux l\'enlever pour faire de la place ? Tu pourras le reprendre.'),
          actions: [
            TextButton(key: const Key('enlever-livre'), onPressed: () => Navigator.of(context).pop(true), child: const Text('L\'enlever')),
            FilledButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Le garder')),
          ],
        ),
      );
      if (oui == true) await widget.biblio.retirer(l);
      return;
    }
    setState(() => avance = 0);
    try {
      await widget.biblio.telecharger(l, avance: (v) => mounted ? setState(() => avance = v) : null, annule: () => !mounted);
      messager.showSnackBar(const SnackBar(content: Text('C\'est fait ! Ce livre se lit maintenant sans Internet.')));
    } catch (_) {
      messager.showSnackBar(const SnackBar(content: Text('Il faut Internet pour télécharger un livre. Demande à un adulte.')));
    }
    if (mounted) setState(() => avance = null);
  }

  /// Le livre en PDF, à imprimer ou à enregistrer, avec un adulte.
  Future<void> _imprimer() => fabriquerLivre(
        context,
        p,
        titre: l.titre,
        fichier: 'Riko-${l.id}',
        pages: l.pages,
        couverture: Image.asset(l.couverture, fit: BoxFit.cover),
        imprimer: true,
        fabriquer: (context, avance) async {
          final o = await widget.biblio.ouvrir(l, avance: (v) => avance(v * .3));
          if (!context.mounted) throw const FormatException('Écran fermé');
          return pdfDePages(context, l.titre, o.pages.length, (n) => (ColoredBox(color: Colors.white, child: Image.memory(o.pages[n].image, fit: BoxFit.contain)), const [], [o.pages[n].image]), avance: (v) => avance(.3 + v * .7));
        },
      );

  @override
  Widget build(BuildContext context) {
    final fond = couleurHex(rayon.couleur), sombre = Color.lerp(fond, Colors.black, .45)!, haut = MediaQuery.paddingOf(context).top, large = (MediaQuery.sizeOf(context).width * .55).clamp(170.0, 300.0);
    return Scaffold(
      backgroundColor: Couleurs.creme,
      body: ListenableBuilder(
        listenable: Listenable.merge([p, widget.biblio.dansLeTelephone]),
        builder: (context, _) {
          final present = widget.biblio.dansLeTelephone.value.contains(l.id), aime = p.livresAimes.contains(l.id), garde = p.livresPlusTard.contains(l.id), page = p.livresEnCours[l.id] ?? 0;
          Widget rond(String cle, String mot, IconData icone, VoidCallback onTap, {Color fond = Colors.white, Color encre = Couleurs.bleu}) => IconButton.filled(
                key: Key(cle),
                tooltip: mot,
                style: IconButton.styleFrom(backgroundColor: fond, foregroundColor: encre, minimumSize: const Size(50, 50)),
                icon: Icon(icone, size: 28),
                onPressed: onTap,
              );
          return ListView(padding: EdgeInsets.only(bottom: 24 + MediaQuery.paddingOf(context).bottom), children: [
            DecoratedBox(
              decoration: BoxDecoration(gradient: RadialGradient(center: const Alignment(0, -.1), radius: .9, colors: [Color.lerp(fond, Colors.white, .12)!, sombre])),
              child: Column(children: [
                Padding(
                  padding: EdgeInsets.fromLTRB(12, haut + 8, 12, 0),
                  child: Row(children: [
                    rond('retour', 'Retour', Icons.arrow_back_rounded, () => Navigator.of(context).maybePop(), fond: Colors.black38, encre: Colors.white),
                    const Spacer(),
                    rond('aimer', aime ? 'Enlever de mes favoris' : 'Mettre dans mes favoris', aime ? Icons.favorite_rounded : Icons.favorite_border_rounded, () => unawaited(p.aimerLivre(l.id)), encre: const Color(0xFFE0245E)),
                    const SizedBox(width: 8),
                    rond('plus-tard', garde ? 'Enlever de ma pile à lire' : 'Garder pour plus tard', garde ? Icons.bookmark_rounded : Icons.bookmark_border_rounded, () => unawaited(p.garderPourPlusTard(l.id))),
                  ]),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 26),
                  child: GestureDetector(
                    key: const Key('couverture'),
                    onTap: _lire,
                    child: Entree(
                      echelle: .7,
                      child: Flotte(
                        amplitude: 4,
                        bascule: .05,
                        child: Transform(
                          alignment: Alignment.center,
                          transform: Matrix4.identity()
                            ..setEntry(3, 2, .0009)
                            ..rotateY(-.16),
                          child: CouvertureLivre(l, largeur: large, lu: p.livresLus.contains(l.id)),
                        ),
                      ),
                    ),
                  ),
                ),
                Container(height: 26, decoration: const BoxDecoration(color: Couleurs.creme, borderRadius: BorderRadius.vertical(top: Radius.circular(28)))),
              ]),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 18),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Text(l.titre, style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 10),
                Wrap(spacing: 8, runSpacing: 8, children: [
                  for (final t in [l.ages, '${l.pages} pages', rayon.sorte, if (l.voix > 0) l.voix >= l.pages - 2 ? 'Lu à voix haute' : '${l.voix} page${l.voix > 1 ? 's' : ''} à écouter'])
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                      decoration: BoxDecoration(color: Couleurs.orangeClair, borderRadius: BorderRadius.circular(18)),
                      child: Text(t, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 15)),
                    ),
                ]),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
                  child: Row(children: [
                    _Presenter(livre: l),
                    Expanded(child: Text(l.resume, style: Theme.of(context).textTheme.bodyLarge)),
                  ]),
                ),
                const SizedBox(height: 14),
                GrosBouton(key: const Key('lire-le-livre'), texte: page > 0 ? 'Continuer à la page ${page + 1}' : 'Lire le livre', icone: Icons.menu_book_rounded, couleur: Couleurs.orange, onTap: _lire),
                const SizedBox(height: 8),
                Row(children: [
                  Expanded(child: _Petit(cle: 'telecharger-livre', icone: present ? Icons.check_circle_rounded : Icons.download_rounded, texte: avance != null ? '${(avance! * 100).round()} %' : (present ? 'Dans le téléphone' : 'Télécharger'), couleur: present ? Couleurs.vert : Couleurs.orange, onTap: () => unawaited(_garder(present)))),
                  const SizedBox(width: 10),
                  Expanded(child: _Petit(cle: 'imprimer-livre', icone: Icons.print_rounded, texte: 'Imprimer', couleur: Couleurs.orange, onTap: () => unawaited(_imprimer()))),
                ]),
                const SizedBox(height: 18),
                if (voisins.isNotEmpty) Text('Dans le même univers', style: Theme.of(context).textTheme.titleLarge),
              ]),
            ),
            if (voisins.isNotEmpty)
              SizedBox(
                height: 84 * 4 / 3 + 26,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.fromLTRB(18, 10, 18, 14),
                  itemCount: voisins.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 13),
                  itemBuilder: (context, i) => LivreATouche(
                    voisins[i],
                    largeur: 84,
                    progres: p,
                    onTap: () => unawaited(Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranFicheLivre(livre: voisins[i], biblio: widget.biblio, contenu: widget.contenu, progres: p)))),
                  ),
                ),
              ),
          ]);
        },
      ),
    );
  }
}

/// Riko présente le livre ; sans enregistrement pour lui, il présente son étagère.
class _Presenter extends StatelessWidget {
  const _Presenter({required this.livre});
  final LivreRiko livre;
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Voix.instance,
        builder: (context, _) {
          final v = Voix.instance, clip = [for (final c in ['livre-${livre.id}', 'rayon-${livre.rayon}']) if (v.existe('', clip: c)) c].firstOrNull;
          if (clip == null) return const SizedBox.shrink();
          final lit = v.enCours != null && v.enCours == v.phrase(clip);
          return Padding(
            padding: const EdgeInsets.only(right: 12),
            child: IconButton.filled(
              key: const Key('presenter-livre'),
              tooltip: lit ? 'Arrêter' : 'Riko te présente ce livre',
              style: IconButton.styleFrom(backgroundColor: lit ? Couleurs.encre : Couleurs.orange, foregroundColor: Colors.white, minimumSize: const Size(54, 54)),
              icon: Icon(lit ? Icons.stop_rounded : Icons.volume_up_rounded, size: 30),
              onPressed: () => lit ? v.arreter() : v.direClip(clip),
            ),
          );
        },
      );
}

class _Petit extends StatelessWidget {
  const _Petit({required this.cle, required this.icone, required this.texte, required this.couleur, required this.onTap});
  final String cle, texte;
  final IconData icone;
  final Color couleur;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => OutlinedButton(
        key: Key(cle),
        style: OutlinedButton.styleFrom(
          backgroundColor: Colors.white,
          foregroundColor: Couleurs.encre,
          minimumSize: const Size(48, 56),
          padding: const EdgeInsets.symmetric(horizontal: 8),
          side: const BorderSide(color: Color(0xFFEFDFC2), width: 2.5),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        ),
        onPressed: onTap,
        child: FittedBox(
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(icone, color: couleur, size: 25),
            const SizedBox(width: 9),
            Text(texte, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17)),
          ]),
        ),
      );
}
