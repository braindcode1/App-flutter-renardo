import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/anglais.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/ecouter.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/voix.dart';
import 'explication.dart';
import 'video_lecon.dart';

/// Étoiles d'un « vrai ou faux » : 3 sans erreur, 2 avec une erreur, 1 sinon.
int etoilesQuiz(int justes, int total) => justes == total ? 3 : (justes == total - 1 ? 2 : 1);

class EcranActivite extends StatefulWidget {
  const EcranActivite({super.key, required this.contenu, required this.progres, required this.activite});
  final Contenu contenu;
  final Progres progres;
  final Activite activite;
  @override
  State<EcranActivite> createState() => _EcranActiviteState();
}

class _EcranActiviteState extends State<EcranActivite> {
  late final a = widget.activite;
  late final chap = widget.contenu.chapitre(a.chap);
  late final couleur = couleurHex(chap.couleur);
  late final clair = couleurHex(chap.clair);
  late final etapesFaites = List<bool>.filled(a.etapes.length, false);
  late final reponses = List<bool?>.filled(a.items.length, null);
  late final coches = List<bool>.filled(a.items.length, false);
  bool corrige = false;

  Future<void> _terminer() async {
    final int nb;
    if (a.quiz) {
      if (reponses.contains(null)) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Réponds à toutes les phrases !')));
        return;
      }
      setState(() => corrige = true);
      var justes = 0;
      for (var i = 0; i < reponses.length; i++) {
        if (reponses[i] == a.reponses[i]) justes++;
      }
      nb = etoilesQuiz(justes, reponses.length);
    } else {
      nb = etapesFaites.where((e) => e).length;
      if (nb == 0) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Coche les étapes que tu as faites !')));
        return;
      }
    }
    await widget.progres.noter(a.num, nb);
    if (!mounted) return;
    final bravo = nb == 3 ? 'Bravo, champion ! Trois étoiles !' : 'Bravo ! Activité terminée. Tu gagnes des étoiles !';
    if (widget.progres.lectureAuto) Voix.instance.direClip(nb == 3 ? 'bravo-3' : 'activite-finie', secours: bravo);
    await showDialog<void>(
      context: context,
      builder: (context) => Stack(children: [
        Center(
          child: Entree(
            echelle: .5,
            child: Material(
              color: Colors.white,
              borderRadius: BorderRadius.circular(30),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(22, 14, 22, 18),
                child: SizedBox(
                  width: 300,
                  child: Column(mainAxisSize: MainAxisSize.min, children: [
                    Renardeau3D(animation: nb == 3 ? Animations3D.leverLesBras : Animations3D.applaudir, pose2d: nb == 3 ? 'eleve-trophee' : 'applaudit', hauteur: 190),
                    Text(nb == 3 ? 'Bravo, champion !' : 'Bien joué !', style: Theme.of(context).textTheme.headlineMedium),
                    const SizedBox(height: 4),
                    Row(mainAxisSize: MainAxisSize.min, children: [
                      for (var i = 0; i < 3; i++) Entree(ordre: 3 + i * 3, echelle: 0, dy: 0, child: Icon(i < nb ? Icons.star_rounded : Icons.star_outline_rounded, color: Couleurs.or, size: 58)),
                    ]),
                    if (nb < 3) const Padding(padding: EdgeInsets.only(top: 6), child: Text('Tu peux recommencer pour gagner plus d\'étoiles.', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700))),
                    const SizedBox(height: 14),
                    SizedBox(width: double.infinity, child: GrosBouton(key: const Key('continuer'), texte: 'Continuer', icone: Icons.arrow_forward_rounded, couleur: couleur, onTap: () => Navigator.of(context).pop())),
                  ]),
                ),
              ),
            ),
          ),
        ),
        const Positioned.fill(child: Confettis()),
      ]),
    );
    await Voix.instance.arreter();
  }

  /// Tout ce que Renardeau lit à voix haute pour cette activité.
  late final lecture = '${a.titre}. ${a.bulle} ${a.explication} À toi de jouer ! ${[for (var i = 0; i < a.etapes.length; i++) 'Étape ${i + 1}. ${a.etapes[i]}'].join(' ')}';

  late final clipCours = 'cours-${a.num.toString().padLeft(2, '0')}';

  @override
  void initState() {
    super.initState();
    if (widget.progres.lectureAuto) WidgetsBinding.instance.addPostFrameCallback((_) => Voix.instance.dire(a.parole, clip: clipCours));
  }

  /// « Renardeau t'explique » en plein écran : Renardeau en 3D lit le cours devant l'illustration de la leçon.
  void _expliquer() => Navigator.of(context).push(EcranExplication.route(EcranExplication(parole: a.parole, clip: clipCours, image: a.image, couleur: couleur, pose2d: a.pose)));

  @override
  void dispose() {
    Voix.instance.arreter();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: Couleurs.creme,
      appBar: AppBar(
        backgroundColor: couleur,
        foregroundColor: Colors.white,
        title: Text('Activité ${a.num}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, color: Colors.white)),
        actions: [Padding(padding: const EdgeInsets.only(right: 14), child: ListenableBuilder(listenable: widget.progres, builder: (_, _) => Etoiles(widget.progres.etoiles(a.num), taille: 26)))],
      ),
      body: ListView(
        padding: EdgeInsets.zero,
        children: [
          Container(
            color: couleur,
            padding: const EdgeInsets.fromLTRB(18, 0, 18, 18),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Chapitre ${chap.n} · ${chap.titre}'.toUpperCase(), style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: 12.5, letterSpacing: 1, color: Colors.white)),
              Text(a.titre, style: t.headlineMedium!.copyWith(color: Colors.white)),
              const SizedBox(height: 10),
              Wrap(spacing: 8, runSpacing: 6, children: [
                Pastille(a.age, couleur: couleur),
                Pastille(a.duree, couleur: couleur),
                Pastille('avec un adulte', couleur: couleur),
              ]),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              // Renardeau en 3D présente la leçon : il dit lui-même tout ce qui est lu sur cette page
              Renardeau3D(key: const Key('presentateur'), animation: Animations3D.coucou, pose2d: a.pose, hauteur: 230, suitVoix: true, montre: Animations3D.montrerEnBas),
              if (a.image != null) ...[
                const SizedBox(height: 8),
                Entree(child: ClipRRect(borderRadius: BorderRadius.circular(22), child: AspectRatio(aspectRatio: 1.6, child: Image.asset(a.image!, key: const Key('image-lecon'), fit: BoxFit.cover)))),
              ],
              const SizedBox(height: 6),
              Entree(ordre: 1, child: Bulle(a.bulle, couleur: couleur, taille: 17.5)),
              const SizedBox(height: 10),
              Entree(ordre: 2, child: GrosBouton(key: const Key('tout-ecouter'), texte: 'Écouter Renardeau', sousTexte: 'Il t\'explique l\'activité', icone: Icons.volume_up_rounded, couleur: Couleurs.encre, hauteur: 60, onTap: _expliquer)),
              const SizedBox(height: 10),
              Entree(
                ordre: 3,
                child: GrosBouton(
                  key: const Key('voir-video'),
                  texte: 'Regarder la leçon en vidéo',
                  sousTexte: 'Renardeau te la raconte en dessin animé',
                  icone: Icons.smart_display_rounded,
                  couleur: couleur,
                  hauteur: 60,
                  onTap: () async {
                    await Voix.instance.arreter();
                    if (!context.mounted) return;
                    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranVideoLecon(activite: a, chapitre: chap)));
                  },
                ),
              ),
              const SizedBox(height: 14),
              Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Pastille("J'apprends", couleur: couleur, plein: true),
                const SizedBox(width: 8),
                Expanded(child: Text(a.apprendre, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5))),
              ]),
              const SizedBox(height: 12),
              Carte(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Expanded(child: Text("Renardeau t'explique", style: t.titleLarge!.copyWith(color: couleur))),
                    BoutonEcouter(a.explication, couleur: couleur, taille: 44),
                  ]),
                  const SizedBox(height: 6),
                  TexteRiche(a.explication),
                ]),
              ),
              if (a.anglais.isNotEmpty) ...[
                const SizedBox(height: 12),
                ListeAnglais(key: const Key('anglais'), paires: a.anglais, couleur: couleur),
              ],
              const SizedBox(height: 12),
              Carte(
                couleur: Couleurs.papier,
                bord: Couleurs.or,
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Expanded(child: Text('Le savais-tu ?', style: t.titleLarge!.copyWith(color: const Color(0xFFB27800)))),
                    BoutonEcouter(a.savais, couleur: const Color(0xFFB27800), taille: 44),
                  ]),
                  const SizedBox(height: 4),
                  TexteRiche(a.savais, style: t.bodyMedium),
                ]),
              ),
              const SizedBox(height: 20),
              Text('À toi de jouer !', style: t.headlineMedium!.copyWith(color: couleur)),
              const SizedBox(height: 6),
              for (var i = 0; i < a.etapes.length; i++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: _Etape(
                    key: Key('etape-$i'),
                    numero: i + 1,
                    texte: a.etapes[i],
                    faite: etapesFaites[i],
                    couleur: couleur,
                    clair: clair,
                    onTap: () => setState(() => etapesFaites[i] = !etapesFaites[i]),
                  ),
                ),
              const SizedBox(height: 8),
              _PhraseMagique(texte: a.magique, couleur: couleur),
              const SizedBox(height: 12),
              if (a.items.isNotEmpty && (a.quiz || a.type == 'cocher' || a.type == 'pacte'))
                Carte(
                  bord: clair,
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(a.quiz ? 'Vrai ou faux ?' : (a.type == 'pacte' ? 'Je promets…' : 'Coche tes réponses'), style: t.titleLarge!.copyWith(color: couleur)),
                    const SizedBox(height: 4),
                    for (var i = 0; i < a.items.length; i++)
                      a.quiz
                          ? _VraiFaux(
                              phrase: a.items[i],
                              choix: reponses[i],
                              bonne: corrige ? a.reponses[i] : null,
                              onChoix: (v) => setState(() {
                                reponses[i] = v;
                                corrige = false;
                              }),
                            )
                          : CheckboxListTile(
                              value: coches[i],
                              onChanged: (v) => setState(() => coches[i] = v ?? false),
                              activeColor: couleur,
                              dense: true,
                              controlAffinity: ListTileControlAffinity.leading,
                              contentPadding: EdgeInsets.zero,
                              title: Text(a.items[i], style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                            ),
                    if (!a.quiz) const Text('Compare tes réponses avec un adulte.', style: TextStyle(fontSize: 13, fontStyle: FontStyle.italic)),
                  ]),
                )
              else
                Carte(
                  bord: clair,
                  child: Row(children: [
                    Icon(Icons.edit_rounded, color: couleur, size: 30),
                    const SizedBox(width: 10),
                    const Expanded(child: Text("Prends une feuille et des crayons : cette activité se fait sur papier, ou dans le livre.", style: TextStyle(fontWeight: FontWeight.w700))),
                  ]),
                ),
              const SizedBox(height: 12),
              Carte(
                bord: clair,
                padding: const EdgeInsets.all(12),
                child: Row(children: [
                  ClipOval(child: Container(color: Couleurs.orangeClair, child: const Renardeau('tete', hauteur: 54))),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text('Le conseil de Renardeau', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: couleur, fontSize: 15.5)),
                      Text(a.conseil, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, height: 1.3)),
                    ]),
                  ),
                ]),
              ),
              const SizedBox(height: 18),
              GrosBouton(key: const Key('terminer'), texte: a.quiz ? 'Vérifier mes réponses' : "J'ai terminé !", icone: Icons.star_rounded, couleur: couleur, hauteur: 72, onTap: _terminer),
            ]),
          ),
        ],
      ),
    );
  }
}

/// Une étape à cocher : grande zone tactile, gros numéro, coche qui rebondit.
class _Etape extends StatelessWidget {
  const _Etape({super.key, required this.numero, required this.texte, required this.faite, required this.couleur, required this.clair, required this.onTap});
  final int numero;
  final String texte;
  final bool faite;
  final Color couleur, clair;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Semantics(
        checked: faite,
        child: Material(
          color: faite ? clair : Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: BorderSide(color: couleur, width: faite ? 3 : 2)),
          child: InkWell(
            customBorder: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(children: [
                AnimatedScale(
                  scale: faite ? 1.12 : 1,
                  duration: const Duration(milliseconds: 350),
                  curve: Curves.elasticOut,
                  child: Container(
                    width: 52,
                    height: 52,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: faite ? couleur : Colors.white, shape: BoxShape.circle, border: Border.all(color: couleur, width: 3)),
                    child: faite ? const Icon(Icons.check_rounded, color: Colors.white, size: 36) : Text('$numero', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 26, color: couleur)),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(child: Text(texte, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16, height: 1.3))),
                BoutonEcouter(texte, couleur: couleur, taille: 40),
              ]),
            ),
          ),
        ),
      );
}

class _PhraseMagique extends StatelessWidget {
  const _PhraseMagique({required this.texte, required this.couleur});
  final String texte;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
        decoration: BoxDecoration(color: couleur, borderRadius: BorderRadius.circular(20)),
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            const Icon(Icons.auto_awesome_rounded, color: Colors.white, size: 20),
            const SizedBox(width: 6),
            const Expanded(child: Text('La phrase magique', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 17))),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
              decoration: BoxDecoration(color: Colors.white24, borderRadius: BorderRadius.circular(12)),
              child: const Text('à taper avec un adulte', style: TextStyle(color: Colors.white, fontSize: 11.5, fontWeight: FontWeight.w700)),
            ),
          ]),
          const SizedBox(height: 8),
          Container(
            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
            padding: const EdgeInsets.fromLTRB(12, 10, 4, 10),
            child: Row(children: [
              Expanded(child: Text('« $texte »', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15, height: 1.35))),
              IconButton(
                tooltip: 'Copier la phrase',
                icon: Icon(Icons.copy_rounded, color: couleur),
                onPressed: () async {
                  final messager = ScaffoldMessenger.of(context);
                  await Clipboard.setData(ClipboardData(text: texte));
                  messager.showSnackBar(const SnackBar(content: Text('Phrase copiée. À coller avec un adulte !')));
                },
              ),
            ]),
          ),
        ]),
      );
}

class _VraiFaux extends StatelessWidget {
  const _VraiFaux({required this.phrase, required this.choix, required this.bonne, required this.onChoix});
  final String phrase;
  final bool? choix;

  /// Bonne réponse, connue seulement après la correction.
  final bool? bonne;
  final ValueChanged<bool> onChoix;

  @override
  Widget build(BuildContext context) {
    Widget bouton(bool valeur) {
      final choisi = choix == valeur;
      final c = valeur ? Couleurs.vert : Couleurs.rouge;
      return Padding(
        padding: const EdgeInsets.only(left: 6),
        child: ChoiceChip(
          label: Text(valeur ? 'Vrai' : 'Faux'),
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
          selected: choisi,
          onSelected: (_) => onChoix(valeur),
          selectedColor: c,
          showCheckmark: false,
          backgroundColor: Colors.white,
          side: BorderSide(color: c, width: 2),
          labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 17, color: choisi ? Colors.white : c),
        ),
      );
    }

    final juste = bonne != null && choix == bonne;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(phrase, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15))),
          bouton(true),
          bouton(false),
        ]),
        if (bonne != null)
          Row(children: [
            Icon(juste ? Icons.check_circle_rounded : Icons.cancel_rounded, size: 18, color: juste ? Couleurs.vert : Couleurs.rouge),
            const SizedBox(width: 4),
            Text(juste ? 'Bien vu !' : 'La bonne réponse : ${bonne! ? 'vrai' : 'faux'}', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: juste ? Couleurs.vert : Couleurs.rouge)),
          ]),
      ]),
    );
  }
}
