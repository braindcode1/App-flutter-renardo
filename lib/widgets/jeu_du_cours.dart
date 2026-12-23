import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/videos_site.dart';
import '../jeux/catalogue.dart';
import 'anim.dart';
import 'communs.dart';
import 'video_cours.dart';

const _gris = ColorFilter.matrix([.3, .4, .15, 0, 30, .3, .4, .15, 0, 30, .3, .4, .15, 0, 30, 0, 0, 0, .75, 0]);

/// L'icône d'un jeu. Fermé : elle est grisée, avec un cadenas rouge par-dessus.
class IconeJeu extends StatelessWidget {
  const IconeJeu({super.key, required this.jeu, required this.ouvert, this.taille = 96});
  final Jeu jeu;
  final bool ouvert;
  final double taille;

  @override
  Widget build(BuildContext context) {
    Widget dessin = Container(
      width: taille,
      height: taille,
      padding: EdgeInsets.all(taille * .07),
      decoration: BoxDecoration(color: Color.lerp(jeu.couleur, Colors.white, .82), borderRadius: BorderRadius.circular(taille * .26), border: Border.all(color: jeu.couleur, width: taille > 60 ? 3 : 2)),
      child: Image.asset(jeu.image, fit: BoxFit.contain, errorBuilder: (_, _, _) => FittedBox(child: Icon(jeu.icone, color: jeu.couleur))),
    );
    if (!ouvert) dessin = ColorFiltered(colorFilter: _gris, child: dessin);
    return Semantics(
      label: '${jeu.titre}${ouvert ? '' : ', fermé'}',
      child: Stack(clipBehavior: Clip.none, children: [
        dessin,
        if (!ouvert) Positioned(right: -taille * .1, bottom: -taille * .1, child: CadenasRouge(taille: taille * .46)),
      ]),
    );
  }
}

class CadenasRouge extends StatelessWidget {
  const CadenasRouge({super.key, this.taille = 40});
  final double taille;
  @override
  Widget build(BuildContext context) => Container(
        width: taille,
        height: taille,
        decoration: BoxDecoration(color: Couleurs.rouge, shape: BoxShape.circle, border: Border.all(color: Colors.white, width: taille * .08), boxShadow: const [BoxShadow(blurRadius: 6, color: Colors.black26, offset: Offset(0, 2))]),
        child: Icon(Icons.lock_rounded, color: Colors.white, size: taille * .56),
      );
}

/// En haut du cours : 1 le cours, 2 le quiz, 3 le jeu (avec son cadenas rouge tant que le reste n'est pas fait).
class EtapesDuCours extends StatelessWidget {
  const EtapesDuCours({super.key, required this.jeu, required this.quiz, required this.faite, required this.ouvert, required this.couleur, required this.clair, required this.versJeu});
  final Jeu jeu;
  final bool quiz, faite, ouvert;
  final Color couleur, clair;
  final VoidCallback versJeu;

  Widget _etape(Widget signe, String texte, Color c) => Expanded(
        child: Column(children: [
          SizedBox(height: 52, child: Center(child: signe)),
          const SizedBox(height: 4),
          Text(texte, textAlign: TextAlign.center, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, height: 1.1, color: c)),
        ]),
      );

  Widget _rond(IconData i) => CircleAvatar(radius: 24, backgroundColor: faite ? Couleurs.vert : couleur, child: Icon(faite ? Icons.check_rounded : i, color: Colors.white, size: 28));

  @override
  Widget build(BuildContext context) {
    final fleche = Padding(padding: const EdgeInsets.only(bottom: 20), child: Icon(Icons.arrow_forward_rounded, color: couleur, size: 26));
    return Carte(
      key: const Key('etapes-cours'),
      bord: clair,
      padding: const EdgeInsets.fromLTRB(8, 10, 8, 10),
      onTap: versJeu,
      child: Row(children: [
        _etape(_rond(Icons.play_lesson_rounded), 'Le cours', couleur),
        fleche,
        _etape(_rond(quiz ? Icons.quiz_rounded : Icons.edit_rounded), quiz ? 'Le quiz' : "L'activité", couleur),
        fleche,
        _etape(IconeJeu(jeu: jeu, ouvert: ouvert, taille: 48), 'Le jeu', ouvert ? couleur : Couleurs.rouge),
      ]),
    );
  }
}

/// Le jeu du cours, en bas de la page : son icône, son tutoriel, et « Jouer ». Tant que le cours et le quiz ne sont pas
/// faits, il est grisé, avec un cadenas rouge et la phrase qui dit comment l'ouvrir. Le tutoriel se regarde toujours.
class JeuDuCours extends StatelessWidget {
  const JeuDuCours({super.key, required this.jeu, required this.quiz, required this.ouvert, required this.etoiles, required this.tuto, required this.onJouer, required this.versQuiz});
  final Jeu jeu;
  final bool quiz, ouvert;
  final int etoiles;
  final VideoSite? tuto;
  final VoidCallback onJouer, versQuiz;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    const grise = Color(0xFF6B7484);
    return Carte(
      key: const Key('jeu-du-cours'),
      couleur: ouvert ? Colors.white : const Color(0xFFF1F2F5),
      bord: ouvert ? jeu.couleur : const Color(0xFFC4CAD4),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('Le jeu du cours', style: t.titleLarge!.copyWith(color: ouvert ? jeu.couleur : grise)),
        const SizedBox(height: 10),
        Row(children: [
          IconeJeu(jeu: jeu, ouvert: ouvert),
          const SizedBox(width: 20),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(jeu.titre, style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 21, height: 1.1, color: ouvert ? Couleurs.encre : grise)),
              Text(jeu.accroche, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: ouvert ? Couleurs.encre : grise)),
              if (ouvert) Etoiles(etoiles, taille: 26),
            ]),
          ),
        ]),
        const SizedBox(height: 16),
        if (ouvert)
          GrosBouton(key: const Key('jouer-cours'), texte: 'Jouer', icone: Icons.sports_esports_rounded, couleur: jeu.couleur, hauteur: 72, onTap: onJouer)
        else
          Material(
            key: const Key('jeu-verrouille'),
            color: const Color(0xFFFDE8E6),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: const BorderSide(color: Couleurs.rouge, width: 2.5)),
            child: InkWell(
              customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
              onTap: versQuiz,
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Row(children: [
                  const CadenasRouge(taille: 46),
                  const SizedBox(width: 12),
                  Expanded(child: Text(quiz ? 'Fais le cours et le quiz pour débloquer le jeu !' : "Fais le cours et l'activité pour débloquer le jeu !", style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, height: 1.15, color: Color(0xFF9A2A1E)))),
                  if (quiz) const Icon(Icons.arrow_forward_rounded, color: Couleurs.rouge, size: 28),
                ]),
              ),
            ),
          ),
        if (tuto != null) ...[const SizedBox(height: 16), TutoJeu(jeu: jeu, video: tuto!)],
      ]),
    );
  }
}

/// La vidéo « Comment jouer ? » d'un jeu. Sans connexion, un bouton permet de réessayer.
class TutoJeu extends StatefulWidget {
  const TutoJeu({super.key, required this.jeu, required this.video});
  final Jeu jeu;
  final VideoSite video;
  @override
  State<TutoJeu> createState() => _TutoJeuState();
}

class _TutoJeuState extends State<TutoJeu> {
  bool illisible = false;

  @override
  Widget build(BuildContext context) => Column(key: const Key('tuto-jeu'), crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          Icon(Icons.ondemand_video_rounded, color: widget.jeu.couleur, size: 26),
          const SizedBox(width: 8),
          Text('Comment jouer ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: widget.jeu.couleur)),
        ]),
        const SizedBox(height: 8),
        if (illisible)
          TextButton.icon(key: const Key('tuto-reessayer'), onPressed: () => setState(() => illisible = false), icon: const Icon(Icons.wifi_off_rounded), label: const Text("La vidéo n'est pas arrivée. Réessayer"))
        else
          VideoCours(video: widget.video, titre: widget.jeu.titre, image: widget.jeu.affiche, appel: 'Voir le tutoriel', genre: 'Tutoriel du jeu', couleur: widget.jeu.couleur, secours: () => setState(() => illisible = true)),
      ]);
}
