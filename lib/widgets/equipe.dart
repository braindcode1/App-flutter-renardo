import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/cartes.dart';
import '../data/contenu.dart';
import 'carte_collection.dart';
import 'communs.dart';

LinearGradient _reflet(Metal m) => LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [m.couleur, m.eclat, m.couleur, m.sombre, m.couleur]);
const _gris = Color(0xFFB9C7BE);

/// Un joueur sur le terrain : le portrait du personnage, cerclé de son métal. Pas encore gagné : son numéro.
class Joueur extends StatelessWidget {
  const Joueur(this.carte, this.metal, {super.key, this.taille = 64});
  final CarteAlbum carte;
  final Metal? metal;
  final double taille;

  @override
  Widget build(BuildContext context) {
    final m = metal;
    return Semantics(
      label: m == null ? 'Joueur de la leçon ${carte.numero}, à gagner' : '${carte.nom}, ${m.nom}',
      child: SizedBox(
        width: taille * 1.22,
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: taille,
            height: taille,
            padding: EdgeInsets.all(taille * .07),
            decoration: BoxDecoration(shape: BoxShape.circle, gradient: m == null ? null : _reflet(m), color: m == null ? const Color(0x33FFFFFF) : null, border: m == null ? Border.all(color: _gris, width: 2) : null),
            child: m == null
                ? Center(child: Text(carte.numero, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille * .32, color: Colors.white)))
                : ClipOval(child: Image.asset(carte.image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: Couleurs.papier, child: Renardeau('applaudit')))),
          ),
          const SizedBox(height: 3),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
            decoration: BoxDecoration(color: m == null ? const Color(0x33000000) : Colors.white, borderRadius: BorderRadius.circular(8)),
            child: FittedBox(fit: BoxFit.scaleDown, child: Text(m == null ? 'À gagner' : carte.nom, maxLines: 1, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 12.5, height: 1.2, color: m == null ? Colors.white : Couleurs.encre))),
          ),
        ]),
      ),
    );
  }
}

/// Renardeau, capitaine de l'équipe, avec son brassard. Son métal suit les étoiles de la matière.
class Capitaine extends StatelessWidget {
  const Capitaine(this.matiere, this.metal, {super.key, this.taille = 112});
  final MatiereEcole matiere;
  final Metal? metal;
  final double taille;

  @override
  Widget build(BuildContext context) {
    final m = metal;
    return Column(mainAxisSize: MainAxisSize.min, children: [
      Stack(clipBehavior: Clip.none, children: [
        Container(
          width: taille,
          height: taille,
          padding: EdgeInsets.all(taille * .07),
          decoration: BoxDecoration(shape: BoxShape.circle, gradient: m == null ? null : _reflet(m), color: m == null ? _gris : null, boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 10, offset: Offset(0, 4))]),
          child: ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau(matiere.pose, hauteur: taille))),
        ),
        Positioned(
          right: -2,
          bottom: 0,
          child: Container(
            width: taille * .32,
            height: taille * .32,
            alignment: Alignment.center,
            decoration: BoxDecoration(color: couleurHex(matiere.couleur), borderRadius: BorderRadius.circular(taille * .08), border: Border.all(color: Colors.white, width: 2)),
            child: Text('C', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: taille * .2, height: 1.1, color: Colors.white)),
          ),
        ),
      ]),
      const SizedBox(height: 5),
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
        decoration: BoxDecoration(color: m?.couleur ?? const Color(0xFF6F8579), borderRadius: BorderRadius.circular(12)),
        child: Text(m == null ? 'Capitaine Renardeau' : 'Capitaine en ${m.nom.toLowerCase()}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: Colors.white)),
      ),
    ]);
  }
}

/// Le terrain vu de haut : pelouse rayée et lignes blanches.
class Pelouse extends StatelessWidget {
  const Pelouse({super.key, required this.child, this.arrondi = 24});
  final Widget child;
  final double arrondi;
  @override
  Widget build(BuildContext context) => ClipRRect(borderRadius: BorderRadius.circular(arrondi), child: CustomPaint(painter: const _Lignes(), child: child));
}

class _Lignes extends CustomPainter {
  const _Lignes();
  @override
  void paint(Canvas canvas, Size s) {
    const bande = 62.0;
    for (var i = 0; i * bande < s.height; i++) {
      canvas.drawRect(Rect.fromLTWH(0, i * bande, s.width, bande + 1), Paint()..color = i.isEven ? const Color(0xFF2F8A57) : const Color(0xFF37975F));
    }
    final trait = Paint()
      ..color = const Color(0x8CFFFFFF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5;
    final bord = Rect.fromLTWH(10, 10, s.width - 20, s.height - 20);
    canvas
      ..drawRect(bord, trait)
      ..drawRect(Rect.fromCenter(center: Offset(s.width / 2, 10 + 34), width: s.width * .5, height: 68), trait)
      ..drawRect(Rect.fromCenter(center: Offset(s.width / 2, s.height - 10 - 34), width: s.width * .5, height: 68), trait)
      ..drawLine(Offset(10, s.height / 2), Offset(s.width - 10, s.height / 2), trait)
      ..drawCircle(Offset(s.width / 2, s.height / 2), s.width * .15, trait);
  }

  @override
  bool shouldRepaint(_Lignes ancien) => false;
}

/// Taille de dessin d'une page de l'album imprimé : A4 debout.
const taillePage = Size(794, 1123);

class _Page extends StatelessWidget {
  const _Page({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => AspectRatio(
        aspectRatio: taillePage.aspectRatio,
        child: FittedBox(child: SizedBox.fromSize(size: taillePage, child: MediaQuery(data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling), child: child))),
      );
}

const _gros = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.05, color: Colors.white);

/// La couverture de l'album imprimé.
class CouvertureAlbum extends StatelessWidget {
  const CouvertureAlbum({super.key, required this.album});
  final Album album;
  @override
  Widget build(BuildContext context) => _Page(
        child: ColoredBox(
          color: Couleurs.or,
          child: Padding(
            padding: const EdgeInsets.all(26),
            child: Pelouse(
              arrondi: 18,
              child: SizedBox.expand(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(40, 56, 40, 50),
                  child: Column(children: [
                    Text('Les équipes de', style: _gros.copyWith(fontSize: 46, color: const Color(0xFFFFE9A8))),
                    Text('Renardeau', style: _gros.copyWith(fontSize: 116)),
                    const Spacer(),
                    const Renardeau('eleve-trophee', hauteur: 430),
                    const Spacer(),
                    if (album.progres.surnom.isEmpty)
                      Container(width: 460, height: 80, alignment: Alignment.topLeft, padding: const EdgeInsets.all(8), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)), child: const Text('L\'album de', style: TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w700, fontSize: 18, color: Couleurs.encre)))
                    else
                      FittedBox(child: Text('L\'album de ${album.progres.surnom}', style: _gros.copyWith(fontSize: 62))),
                    const SizedBox(height: 22),
                    FittedBox(child: Row(children: [
                      for (final m in Metal.values.reversed)
                        Container(
                          margin: const EdgeInsets.symmetric(horizontal: 8),
                          padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 8),
                          decoration: BoxDecoration(gradient: LinearGradient(colors: [m.couleur, m.eclat, m.couleur]), borderRadius: BorderRadius.circular(18)),
                          child: Text('${album.combien(m)} ${m.nom.toLowerCase()}', style: _gros.copyWith(fontSize: 28, color: m.sombre)),
                        ),
                    ])),
                    const SizedBox(height: 18),
                    Text('Score total : ${album.score} points', style: _gros.copyWith(fontSize: 32)),
                  ]),
                ),
              ),
            ),
          ),
        ),
      );
}

/// Une page d'équipe de l'album imprimé : seize places, le capitaine en premier. Une place vide montre quelle leçon
/// donne le joueur.
class PageEquipe extends StatelessWidget {
  const PageEquipe({super.key, required this.salle, required this.album, required this.page});
  final Salle salle;
  final Album album;
  final int page;
  static const parPage = 16;
  static int pages(Album a, Salle s) => (a.cartes(s).length / parPage).ceil();

  List<(CarteAlbum, Metal?)> get places => album.cartes(salle).skip(page * parPage).take(parPage).toList();

  @override
  Widget build(BuildContext context) {
    final couleur = couleurHex(salle.matiere.couleur);
    final d = album.diplome(salle);
    final total = pages(album, salle);
    return _Page(
      child: ColoredBox(
        color: couleur,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(children: [
            SizedBox(
              height: 112,
              child: Row(children: [
                Container(width: 100, height: 100, padding: const EdgeInsets.all(6), decoration: BoxDecoration(shape: BoxShape.circle, gradient: album.metalMatiere(salle) == null ? null : _reflet(album.metalMatiere(salle)!), color: _gris), child: ClipOval(child: ColoredBox(color: Couleurs.papier, child: Renardeau(salle.matiere.pose, hauteur: 88)))),
                const SizedBox(width: 18),
                Expanded(
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('ÉQUIPE${total > 1 ? ' · PAGE ${page + 1} SUR $total' : ''}', style: _gros.copyWith(fontSize: 17, color: const Color(0xFFFFE9A8))),
                    FittedBox(child: Text(salle.matiere.titre, style: _gros.copyWith(fontSize: 48))),
                  ]),
                ),
                for (final (v, l) in [('${d.faites}/${d.lecons}', 'joueurs'), ('${d.etoiles}', 'étoiles'), (d.note, 'note')])
                  Container(
                    width: 96,
                    margin: const EdgeInsets.only(left: 8),
                    padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                    decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
                    child: Column(mainAxisSize: MainAxisSize.min, children: [FittedBox(child: Text(v, style: _gros.copyWith(fontSize: 28, color: couleur))), Text(l, style: const TextStyle(fontFamily: 'Nunito', fontWeight: FontWeight.w800, fontSize: 14, color: Couleurs.encre))]),
                  ),
              ]),
            ),
            const SizedBox(height: 8),
            Expanded(
              child: Pelouse(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Center(
                    child: Wrap(spacing: 12, runSpacing: 10, alignment: WrapAlignment.center, children: [
                      for (final (c, m) in places) SizedBox(width: 158, child: m == null ? CarteAGagner(c) : RectoCarte(c, m)),
                    ]),
                  ),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
  }
}
