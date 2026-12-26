import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../widgets/anim.dart';
import '../widgets/carte_kit.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/feuilles_kits.dart' show feuillesDuKit;
import '../widgets/montage.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';
import 'album.dart';
import 'avatar.dart' show EcranAvatar;
import 'fabrication.dart';
import 'jeux.dart';
import 'tutoriel_kit.dart';

final _jeux = {for (final j in jeux) j.id: j};

/// « Mes jeux à fabriquer » : les jeux en papier gagnés avec les jeux 3D, à imprimer ou à télécharger.
class EcranKits extends StatefulWidget {
  const EcranKits({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranKits> createState() => _EcranKitsState();
}

class _EcranKitsState extends State<EcranKits> {
  Fabrique? filtre;
  String cherche = '';

  /// Pour chercher sans se soucier des accents ni des majuscules.
  static String _simple(String s) {
    const de = 'àâäéèêëîïôöùûüçœ', vers = 'aaaeeeeiioouuuco';
    return [for (final c in s.toLowerCase().split('')) de.contains(c) ? vers[de.indexOf(c)] : c].join();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFFFF1DC),
        appBar: AppBar(
          backgroundColor: const Color(0xFFFFF1DC),
          title: const Text('Mes jeux à fabriquer'),
          actions: [
            IconButton(
              key: const Key('album-des-jeux'),
              tooltip: 'L\'album de mes jeux',
              iconSize: 32,
              color: Couleurs.violet,
              icon: const Icon(Icons.auto_stories_rounded),
              onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAlbum(contenu: widget.contenu, progres: widget.progres, vue: Vue.jeux))),
            ),
            const SizedBox(width: 8),
          ],
        ),
        body: FondAtelier(child: ListenableBuilder(listenable: widget.progres, builder: _page)),
      );

  Widget _page(BuildContext context, Widget? _) {
    final p = widget.progres, gagnes = p.kitsGagnes, mot = _simple(cherche.trim());
    // un document de douze jeux au plus : au-delà, le téléphone et l'imprimante peinent
    final aFaire = [for (final k in gagnes) if (!p.kitFabrique(k)) k].take(12).toList();
    final choisis = [for (final k in kits) if ((filtre == null || k.fabrique == filtre) && (mot.isEmpty || _simple('${k.titre} ${k.accroche} ${_jeux[k.jeu]?.titre}').contains(mot))) k];
    // le 205e jeu à fabriquer : son avatar, à habiller puis à emporter avec un adulte
    final avatar = filtre == null && _simple('Mon avatar en 3D élève personnage habiller').contains(mot) ? 1 : 0;
    final vus = [...choisis.where(p.kitGagne), ...choisis.where((k) => !p.kitGagne(k))];
    return CustomScrollView(slivers: [
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(18, 8, 18, 14),
        sliver: SliverList.list(children: [
          Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
            const Flotte(amplitude: 4, child: Renardeau('eleve-marche', hauteur: 104)),
            const SizedBox(width: 8),
            Expanded(child: Bulle(gagnes.isEmpty ? 'Termine un de ces jeux, et gagne le même en papier !' : 'Bravo ! Imprime ton jeu avec un adulte, puis fabrique-le.', lu: 'Bienvenue dans mon atelier ! Termine un jeu, et gagne le même en papier. Tu l\'imprimes, tu le fabriques, et tu joues avec tes amis !', clip: 'kits-page', couleur: Couleurs.orange, taille: 16.5)),
          ]),
          const SizedBox(height: 12),
          ClipRRect(borderRadius: BorderRadius.circular(8), child: LinearProgressIndicator(value: gagnes.length / kits.length, minHeight: 14, color: Couleurs.orange, backgroundColor: Couleurs.orangeClair)),
          const SizedBox(height: 4),
          Text('${gagnes.length} jeu${gagnes.length > 1 ? 'x' : ''} gagné${gagnes.length > 1 ? 's' : ''} sur ${kits.length}, et ton avatar en 3D !', key: const Key('kits-compte'), textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800)),
          if (aFaire.length > 1) ...[
            const SizedBox(height: 10),
            Sorties(cle: 'tous-les-kits', onLire: () => fabriquerLivre(context, p, titre: 'Mes jeux en papier', fichier: '', pages: aFaire.fold<int>(0, (n, k) => n + 1 + feuillesDuKit(k).length), couverture: Image.asset(aFaire.first.image, fit: BoxFit.cover), lire: true, fabriquer: (c, av) => pdfKits(c, aFaire, avance: av)), onTap: (i) => sortirPdf(context, p, nom: 'Mes-jeux-en-papier', imprimer: i, fabriquer: (av) => pdfKits(context, aFaire, avance: av))),
            const SizedBox(height: 4),
            Text('Mes ${aFaire.length} prochains jeux à fabriquer, dans un seul document', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
          ],
          const SizedBox(height: 12),
          TextField(
            key: const Key('kits-chercher'),
            onChanged: (v) => setState(() => cherche = v),
            decoration: InputDecoration(hintText: 'Chercher un jeu : château, animaux…', prefixIcon: const Icon(Icons.search_rounded), filled: true, fillColor: Colors.white, isDense: true, border: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide.none)),
          ),
          const SizedBox(height: 10),
          Wrap(spacing: 8, children: [
            for (final f in [null, ...Fabrique.values])
              ChoiceChip(
                key: Key('kits-${f?.name ?? 'tous'}'),
                avatar: f == null ? null : Icon(f.icone, size: 18, color: f.couleur),
                showCheckmark: false,
                label: Text(f?.nom ?? 'Tous', style: const TextStyle(fontWeight: FontWeight.w800)),
                selected: filtre == f,
                selectedColor: Couleurs.orangeClair,
                onSelected: (_) => setState(() => filtre = f),
              ),
          ]),
          if (vus.isEmpty && avatar == 0) const Padding(padding: EdgeInsets.only(top: 24), child: Text('Aucun jeu avec ce mot. Essaie un autre mot !', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16))),
        ]),
      ),
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 28),
        sliver: SliverGrid.builder(
          gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 230, mainAxisSpacing: 16, crossAxisSpacing: 14, childAspectRatio: .69),
          itemCount: vus.length + avatar,
          itemBuilder: (context, i) {
            if (i < avatar) return Entree(ordre: 0, child: GestureDetector(key: const Key('kit-avatar'), onTap: () => EcranAvatar.ouvrir(context, p), child: RectoAvatar(Avatar.de())));
            final k = vus[i - avatar];
            return Entree(
              ordre: i.clamp(0, 6),
              child: GestureDetector(
                key: Key('kit-${k.id}'),
                onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: k, contenu: widget.contenu, progres: p))),
                child: Stack(clipBehavior: Clip.none, children: [
                  RectoKit(k),
                  Positioned(right: -4, bottom: -2, child: TamponKit(k, p)),
                ]),
              ),
            );
          },
        ),
      ),
    ]);
  }
}

/// Un jeu en papier : l'animation de la feuille qui devient l'objet, les étapes, et le document à imprimer s'il est gagné.
class EcranKit extends StatefulWidget {
  const EcranKit({super.key, required this.kit, required this.contenu, required this.progres});
  final Kit kit;
  final Contenu contenu;
  final Progres progres;
  @override
  State<EcranKit> createState() => _EcranKitState();
}

class _EcranKitState extends State<EcranKit> with SingleTickerProviderStateMixin {
  late final k = widget.kit;
  late final film = AnimationController(vsync: this, duration: const Duration(milliseconds: 8500), value: 1);
  List<ui.Image>? papier;
  late final jeu = jeux.firstWhere((j) => j.id == k.jeu);

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _preparer());
  }

  Future<void> _preparer() async {
    if (!mounted) return;
    final p = await papierDuKit(context, k);
    if (!mounted) {
      for (final i in p) {
        i.dispose();
      }
      return;
    }
    setState(() => papier = p);
    if (Anim.permises(context)) unawaited(film.forward(from: 0));
  }

  @override
  void dispose() {
    film.dispose();
    for (final i in papier ?? const <ui.Image>[]) {
      i.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme, c = k.couleur;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(backgroundColor: c, foregroundColor: Colors.white, title: FittedBox(child: Text(k.titre, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white)))),
      body: ListenableBuilder(
        listenable: widget.progres,
        builder: (context, _) {
          final gagne = widget.progres.kitGagne(k);
          return Colonne(largeur: 760, child: ListView(padding: const EdgeInsets.fromLTRB(18, 14, 18, 28), children: [
            AspectRatio(
              aspectRatio: 1.05,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(26),
                child: Stack(fit: StackFit.expand, children: [
                  DecoratedBox(decoration: BoxDecoration(gradient: RadialGradient(radius: .9, colors: [Color.lerp(c, Colors.white, .55)!, c]))),
                  if (papier case final p?) AnimatedBuilder(animation: film, builder: (_, _) => Montage(kit: k, papier: p, t: film.value)) else Center(child: Icon(k.fabrique.icone, size: 90, color: Colors.white70)),
                  Positioned(right: 10, bottom: 10, child: IconButton.filled(key: const Key('revoir-montage'), tooltip: 'Revoir le montage', style: IconButton.styleFrom(backgroundColor: Colors.white, foregroundColor: c), iconSize: 30, onPressed: papier == null ? null : () => film.forward(from: 0), icon: const Icon(Icons.replay_rounded))),
                  Positioned(
                    left: 10,
                    top: 10,
                    width: 92,
                    child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(14), border: Border.all(color: Colors.white, width: 3)), child: ClipRRect(borderRadius: BorderRadius.circular(11), child: AspectRatio(aspectRatio: 1, child: Image.asset(k.image, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: c))))),
                  ),
                ]),
              ),
            ),
            const SizedBox(height: 14),
            GrosBouton(
              key: const Key('tutoriel-kit'),
              texte: 'Riko te montre',
              sousTexte: 'pas à pas, avec sa voix',
              icone: Icons.play_circle_fill_rounded,
              couleur: c,
              onTap: papier == null ? null : () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => TutorielKit(kit: k, papier: papier!, progres: widget.progres))),
            ),
            const SizedBox(height: 12),
            if (gagne) ...[
              Text('Les feuilles à découper', style: t.titleLarge!.copyWith(color: c)),
              const SizedBox(height: 6),
              Sorties(cle: 'kit', onTap: (i) => sortirPdf(context, widget.progres, nom: k.titre.replaceAll(RegExp(r'[^A-Za-zÀ-ÿ0-9]+'), '-'), imprimer: i, fabriquer: (av) => pdfKits(context, [k], avance: av))),
              const SizedBox(height: 18),
              Text('Ma carte', style: t.titleLarge!.copyWith(color: c)),
              const SizedBox(height: 8),
              Center(
                child: SizedBox(
                  width: 230,
                  child: Stack(clipBehavior: Clip.none, children: [
                    CarteARetourner(recto: RectoKit(k), verso: VersoKit(k), mystere: VersoKit(k), eclat: const Color(0xFFFFF3C4)),
                    Positioned(right: -18, bottom: -6, child: IgnorePointer(child: TamponKit(k, widget.progres, taille: 84))),
                  ]),
                ),
              ),
              const SizedBox(height: 6),
              const Text('Touche la carte pour la retourner', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 10),
              Sorties(cle: 'carte-kit', onTap: (i) => sortirPdf(context, widget.progres, nom: 'Carte-${k.id}', imprimer: i, fabriquer: (av) => pdfCartes(context, [carteDeKit(k)], avance: av))),
              const SizedBox(height: 14),
              GrosBouton(
                key: const Key('kit-fabrique'),
                texte: widget.progres.kitFabrique(k) ? 'Je l\'ai fabriqué !' : 'Je l\'ai fabriqué ?',
                sousTexte: widget.progres.kitFabrique(k) ? 'il est dans ton album' : 'touche quand ton jeu est prêt',
                icone: widget.progres.kitFabrique(k) ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                couleur: widget.progres.kitFabrique(k) ? Couleurs.vert : Couleurs.encre,
                onTap: () {
                  final fait = !widget.progres.kitFabrique(k);
                  widget.progres.fabriquer(k, fait);
                  if (!fait) return;
                  Sons.jouer('son-tampon');
                  if (widget.progres.lectureAuto) Voix.instance.direClip('kits-bravo');
                },
              ),
            ] else ...[
              Carte(
                bord: Couleurs.or,
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Text('Pour le gagner, termine le jeu « ${jeu.titre} ».', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 10),
                  GrosBouton(
                    key: const Key('jouer-pour-gagner'),
                    texte: 'Voir le jeu',
                    icone: Icons.sports_esports_rounded,
                    couleur: jeu.couleur,
                    onTap: () => FicheJeu.ouvrir(context, jeu: jeu, contenu: widget.contenu, progres: widget.progres, versActivites: () => Navigator.of(context).popUntil((r) => r.isFirst)),
                  ),
                ]),
              ),
            ],
            const SizedBox(height: 14),
            Wrap(alignment: WrapAlignment.center, spacing: 8, runSpacing: 6, children: [Pastille('Dès ${k.age} ans', couleur: c), Pastille('${k.minutes} minutes', couleur: c), Pastille('avec un adulte', couleur: c)]),
            const SizedBox(height: 12),
            Text('Il te faut', style: t.titleLarge!.copyWith(color: c)),
            for (final m in ['la feuille imprimée', ...k.materiel]) Text('•  $m', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.4)),
            const SizedBox(height: 14),
            Text('Je fabrique', style: t.titleLarge!.copyWith(color: c)),
            const SizedBox(height: 6),
            for (final (i, e) in k.etapes.indexed)
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Carte(
                  padding: const EdgeInsets.all(12),
                  child: Row(children: [
                    CircleAvatar(radius: 20, backgroundColor: c, child: Text('${i + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: Colors.white))),
                    const SizedBox(width: 12),
                    Expanded(child: Text(e, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.3))),
                    const SizedBox(width: 10),
                    BoutonEcouter(e, clip: 'kit-${k.voix}-${i + 1}', couleur: c, taille: 40),
                  ]),
                ),
              ),
            const SizedBox(height: 8),
            Carte(
              couleur: Couleurs.papier,
              bord: Couleurs.or,
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [Expanded(child: Text('Je joue', style: t.titleLarge)), BoutonEcouter(k.regle, clip: 'kit-${k.voix}-regle', couleur: Couleurs.orange, taille: 44)]),
                Text(k.regle, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.35)),
              ]),
            ),
          ]));
        },
      ),
    );
  }
}
