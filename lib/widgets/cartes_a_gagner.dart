import 'package:flutter/material.dart';

import '../data/boutique.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import '../data/kits.dart';
import '../data/monde.dart';
import '../data/progres.dart';
import '../ecrans/album.dart';
import '../ecrans/jeux.dart';
import '../ecrans/kits.dart';
import '../ecrans/monde.dart';
import '../jeux/catalogue.dart';
import '../app/theme.dart';
import 'carte_collection.dart';
import 'carte_kit.dart';
import 'carte_pays.dart';
import 'communs.dart';

/// L'aperçu des cartes d'une leçon dans la liste des cours : l'animal et le Végéfruité en éventail, en couleur.
/// La collection choisie par l'enfant est devant.
class EventailLecon extends StatelessWidget {
  const EventailLecon({super.key, required this.album, required this.lecon, this.largeur = 62});
  final Album album;
  final Activite lecon;
  final double largeur;

  @override
  Widget build(BuildContext context) {
    final metal = album.metalLecon(lecon.num) ?? Metal.or;
    final devant = album.deLecon(lecon);
    final derriere = album.deLecon(lecon, dans: album.collection == Collection.foret ? Collection.vege : Collection.foret);
    if (devant == null || derriere == null) return const SizedBox.shrink();
    return ExcludeSemantics(
      child: SizedBox(
        width: largeur * 1.55,
        height: largeur * 1.5,
        child: Stack(alignment: Alignment.center, children: [
          Positioned(right: 2, child: Transform.rotate(angle: .16, child: SizedBox(width: largeur * .9, child: RectoCarte(derriere, metal)))),
          Positioned(left: 2, child: Transform.rotate(angle: -.07, child: SizedBox(width: largeur, child: DecoratedBox(decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 4, offset: Offset(1, 2))]), child: RectoCarte(devant, metal))))),
        ]),
      ),
    );
  }
}

/// Une leçon dans une liste : ses cartes en couleur, son titre, et son tampon.
class LigneLecon extends StatelessWidget {
  const LigneLecon({super.key, required this.lecon, required this.album, required this.couleur, required this.ouvrir});
  final Activite lecon;
  final Album album;
  final Color couleur;
  final VoidCallback ouvrir;
  @override
  Widget build(BuildContext context) {
    final a = lecon;
    final metal = album.metalLecon(a.num);
    final carte = album.deLecon(a);
    return Carte(
      padding: const EdgeInsets.fromLTRB(8, 8, 10, 8),
      bord: metal?.couleur ?? const Color(0xFFF1E4D3),
      onTap: ouvrir,
      child: Row(
        children: [
          EventailLecon(album: album, lecon: a),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  if (!album.progres.leconOuverte(a)) const Padding(padding: EdgeInsets.only(right: 5), child: Icon(Icons.lock_rounded, size: 17, color: Color(0xFF5B6275), semanticLabel: 'Autre classe')),
                  Expanded(child: Text(a.titre, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.2))),
                ]),
                const SizedBox(height: 2),
                Text(
                  'Leçon ${a.num} · ${a.duree} · ${a.quiz ? 'quiz' : 'activité'}',
                  style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: Color(0xFF5B6275)),
                ),
                if (Kit.duCours(a.num) != null)
                  const Row(children: [Icon(Icons.content_cut_rounded, size: 14, color: Couleurs.orange), Flexible(child: Text(' + un jeu à fabriquer', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: Couleurs.orange)))]),
                if (carte != null)
                  Text(
                    metal == null ? 'Gagne ${carte.nom} !' : '${carte.nom} est à toi !',
                    style: TextStyle(fontFamily: 'Baloo2', fontSize: 14, fontWeight: FontWeight.w800, color: metal?.sombre ?? couleur),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          Tampon(metal, taille: 64),
        ],
      ),
    );
  }
}

/// En haut d'une leçon : les cartes qu'elle fait gagner, en couleur, avec leur tampon.
class CartesAGagner extends StatelessWidget {
  const CartesAGagner({super.key, required this.contenu, required this.progres, required this.lecon, required this.couleur});
  final Contenu contenu;
  final Progres progres;
  final Activite lecon;
  final Color couleur;

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: progres, builder: _contenu);

  Widget _contenu(BuildContext context, Widget? _) {
    final a = Album(contenu, progres);
    final metal = a.metalLecon(lecon.num), or = metal == Metal.or;
    final animal = a.deLecon(lecon, dans: Collection.foret), vege = a.deLecon(lecon, dans: Collection.vege);
    if (animal == null || vege == null) return const SizedBox.shrink();
    final code = TourDuMonde.paysDe(lecon.num);
    final pays = code == null ? null : Monde.de(code);

    Widget place({required String cle, required String nom, required String regle, required Widget carte, required Metal? tampon, required VoidCallback ouvrir, String mot = 'GAGNÉE'}) => Expanded(
          child: GestureDetector(
            key: Key('gagner-$cle'),
            onTap: ouvrir,
            child: Column(children: [
              Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: Stack(clipBehavior: Clip.none, alignment: Alignment.bottomCenter, children: [
                  carte,
                  Positioned(bottom: -18, right: -4, child: Tampon(tampon, taille: 62, mot: mot)),
                ]),
              ),
              const SizedBox(height: 6),
              Text(nom, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.15)),
              Text(regle, maxLines: 2, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12, height: 1.15, color: Color(0xFF5B6275))),
            ]),
          ),
        );
    Widget joueur(String cle, CarteAlbum c) => place(
          cle: cle,
          nom: c.nom,
          regle: c.collection.nom,
          carte: RectoCarte(c, metal ?? Metal.or),
          tampon: metal,
          ouvrir: () => metal == null ? _apercu(context, RectoCarte(c, Metal.or), 'Termine la leçon pour gagner ${c.nom} !') : voirCarte(context, progres, c, metal),
        );

    return Carte(
      key: const Key('cartes-a-gagner'),
      bord: Metal.or.couleur,
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Icon(Icons.style_rounded, color: couleur),
          const SizedBox(width: 6),
          Expanded(child: Text(metal == null ? 'Les cartes à gagner' : 'Tes cartes gagnées', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: couleur))),
          Etoiles(progres.etoiles(lecon.num), taille: 22),
        ]),
        const SizedBox(height: 8),
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          joueur('animal', animal),
          const SizedBox(width: 12),
          joueur('vege', vege),
          const SizedBox(width: 12),
          place(
            cle: 'monde',
            nom: pays?.nom ?? 'Un pays',
            regle: pays == null ? '1 pays pour 2 leçons en or' : 'Avec 3 étoiles',
            carte: pays == null ? const VersoMonde() : RectoPays(pays),
            tampon: or ? Metal.or : null,
            mot: pays == null ? 'VALIDÉ' : 'GAGNÉE',
            ouvrir: () => pays != null && or
                ? voirPays(context, progres, pays)
                : or
                    ? Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranAlbum(contenu: contenu, progres: progres, vue: Vue.monde)))
                    : _apercu(context, pays == null ? const VersoMonde() : RectoPays(pays), 'Gagne 3 étoiles pour avancer sur la carte du monde !'),
          ),
        ]),
        const SizedBox(height: 10),
        Row(mainAxisAlignment: MainAxisAlignment.center, children: [
          for (final (i, m) in Metal.values.indexed) ...[
            if (i > 0) const SizedBox(width: 12),
            for (var k = 0; k <= m.index; k++) Icon(Icons.star_rounded, size: 15, color: m.couleur),
            Text(' ${m.nom}', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5, color: m.sombre)),
          ],
        ]),
      ]),
    );
  }

  /// Une carte pas encore gagnée, en grand : on la regarde, sans pouvoir l'imprimer.
  Future<void> _apercu(BuildContext context, Widget carte, String texte) => showDialog<void>(
        context: context,
        barrierColor: const Color(0xE6123528),
        builder: (dialogue) => Dialog(
          backgroundColor: Colors.transparent,
          elevation: 0,
          insetPadding: const EdgeInsets.all(22),
          child: GestureDetector(
            onTap: () => Navigator.of(dialogue).pop(),
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              Flexible(child: Stack(children: [carte, const Positioned.fill(child: Align(alignment: Alignment(.88, .02), child: Tampon(null, taille: 104)))])),
              const SizedBox(height: 14),
              Text(texte, key: const Key('apercu-carte'), textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', color: Colors.white, fontWeight: FontWeight.w800, fontSize: 20)),
            ]),
          ),
        ),
      );
}

/// Sur la page d'une leçon : le jeu 3D qu'elle ouvre, et la carte du jeu en papier que ce jeu fait gagner.
class CartesDuJeu extends StatelessWidget {
  const CartesDuJeu({super.key, required this.contenu, required this.progres, required this.lecon});
  final Contenu contenu;
  final Progres progres;
  final Activite lecon;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: progres,
        builder: (context, _) {
          final liste = [for (final j in jeux) if (j.activite == lecon.num) j];
          if (liste.isEmpty) return const SizedBox.shrink();
          final jeu = liste.firstWhere((j) => Kit.duJeu(j.id) != null, orElse: () => liste.first);
          final kit = Kit.duJeu(jeu.id), ouvert = progres.ouvert(jeu, contenu);
          Widget place(Widget carte, String haut, String bas) => Expanded(
                child: Column(children: [
                  carte,
                  const SizedBox(height: 10),
                  Text(haut, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.15)),
                  Text(bas, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5, height: 1.2, color: Color(0xFF5B6275))),
                ]),
              );
          return Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Carte(
              key: const Key('cartes-du-jeu'),
              bord: jeu.couleur,
              padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Row(children: [
                  Icon(Icons.sports_esports_rounded, color: jeu.couleur),
                  const SizedBox(width: 6),
                  Expanded(child: Text(kit == null ? 'Le jeu à ouvrir' : 'Le jeu, et sa carte à gagner', style: Theme.of(context).textTheme.titleLarge!.copyWith(color: jeu.couleur))),
                ]),
                const SizedBox(height: 8),
                Row(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
                  if (kit == null) const Spacer(),
                  place(
                    GestureDetector(
                      key: const Key('voir-jeu-du-cours'),
                      onTap: () => FicheJeu.ouvrir(context, jeu: jeu, contenu: contenu, progres: progres, versActivites: () {}),
                      child: Stack(clipBehavior: Clip.none, children: [
                        RectoJeu(jeu),
                        Positioned(
                          right: -4,
                          bottom: -6,
                          child: progres.etoilesJeu(jeu.id) > 0
                              ? Tampon(Metal.desEtoiles(progres.etoilesJeu(jeu.id)), taille: 62, mot: 'RÉUSSI')
                              : CircleAvatar(radius: 24, backgroundColor: ouvert ? Couleurs.vert : Couleurs.encre, child: Icon(ouvert ? Icons.play_arrow_rounded : Icons.lock_rounded, color: Colors.white, size: 30)),
                        ),
                      ]),
                    ),
                    jeu.titre,
                    ouvert ? 'Le jeu est ouvert !' : 'S\'ouvre avec cette leçon',
                  ),
                  if (kit == null) const Spacer(),
                  if (kit != null) ...[
                    const Padding(padding: EdgeInsets.only(top: 78), child: Icon(Icons.arrow_forward_rounded, size: 28, color: Couleurs.orange)),
                    place(
                      GestureDetector(
                        key: const Key('voir-kit-du-cours'),
                        onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranKit(kit: kit, contenu: contenu, progres: progres))),
                        child: Stack(clipBehavior: Clip.none, children: [RectoKit(kit), Positioned(right: -4, bottom: -8, child: TamponKit(kit, progres, taille: 62))]),
                      ),
                      kit.titre,
                      progres.kitGagne(kit) ? 'À imprimer et à fabriquer' : 'À gagner en terminant le jeu',
                    ),
                  ],
                ]),
              ]),
            ),
          );
        },
      );
}
