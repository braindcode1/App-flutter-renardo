import 'dart:async';

import 'package:flutter/material.dart';

import '../app/rappels.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/defi.dart';
import '../data/progres.dart';
import '../ecrans/activite.dart';
import '../ecrans/jeux.dart';
import 'communs.dart';
import 'porte_parentale.dart';

/// La carte « Défi du jour » : 1 jour, 1 leçon, 1 jeu. Dans Ma classe en entier ; dans Mon école et le circuit des
/// jeux, derrière le bouton [BoutonDefi].
class CarteDefi extends StatelessWidget {
  const CarteDefi({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: progres, builder: _carte);

  Widget _carte(BuildContext context, Widget? _) {
    final d = Defi.duJour(contenu, progres);
    final lecon = d.leconFaite(progres), jeu = d.jeuFait(progres);
    final serie = progres.serieDefis;
    final matiere = _matiere(d.lecon);
    return Container(
      key: const Key('carte-defi'),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFFFFE7D1), Color(0xFFFFF4E4)], begin: Alignment.topLeft, end: Alignment.bottomRight),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Couleurs.orange, width: 2.5),
      ),
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Renardeau(lecon && jeu ? 'eleve-trophee' : 'applaudit', hauteur: 72),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Défi du jour',
                      style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 25, color: Couleurs.orange, height: 1.1),
                    ),
                    const Text(
                      '1 jour · 1 leçon · 1 jeu',
                      style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14, color: Couleurs.encre),
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        for (var i = 0; i < 2; i++) ...[
                          Expanded(
                            child: Container(
                              height: 8,
                              decoration: BoxDecoration(color: i < d.etapes(progres) ? Couleurs.vert : Colors.white, borderRadius: BorderRadius.circular(8)),
                            ),
                          ),
                          if (i == 0) const SizedBox(width: 5),
                        ],
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              _Serie(serie),
            ],
          ),
          const SizedBox(height: 10),
          _Etape(
            cle: 'defi-lecon',
            numero: 1,
            fait: lecon,
            etiquette: 'La leçon${matiere == null ? '' : ' · ${matiere.titre}'}',
            titre: d.lecon.titre,
            detail: '${d.lecon.duree} · ${d.lecon.quiz ? 'avec un quiz' : 'activité'}',
            vignette: _Vignette(icone: Icons.menu_book_rounded, couleur: matiere == null ? Couleurs.bleu : couleurHex(matiere.couleur)),
            bouton: 'Commencer',
            onTap: () => _ouvrirLecon(context, d),
          ),
          const SizedBox(height: 8),
          _Etape(
            cle: 'defi-jeu',
            numero: 2,
            fait: jeu,
            etiquette: 'Le jeu',
            titre: d.jeu.titre,
            detail: d.jeu.accroche,
            vignette: _Vignette(icone: d.jeu.icone, couleur: d.jeu.couleur, image: d.jeu.affiche),
            bouton: 'Jouer',
            verrou: d.jeuOuvert(progres, contenu) ? null : 'Après la leçon',
            onTap: () => FicheJeu.ouvrir(context, jeu: d.jeu, contenu: contenu, progres: progres, versActivites: () => _ouvrirLecon(context, d)),
          ),
          if (lecon && jeu)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Text(
                'Défi réussi, bravo ! Renardeau te prépare celui de demain.',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleSmall!.copyWith(color: Couleurs.vert),
              ),
            ),
          _Rappel(progres: progres, contenu: contenu),
        ],
      ),
    );
  }

  MatiereEcole? _matiere(Activite a) {
    final m = contenu.chapitres.where((c) => c.n == a.chap).firstOrNull?.matiere;
    return contenu.matieres.where((x) => x.id == m).firstOrNull;
  }

  void _ouvrirLecon(BuildContext context, Defi d) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => EcranActivite(contenu: contenu, progres: progres, activite: d.lecon),
    ),
  );
}

class _Serie extends StatelessWidget {
  const _Serie(this.n);
  final int n;
  @override
  Widget build(BuildContext context) => Semantics(
    label: '$n jours de défi de suite',
    child: Container(
      width: 62,
      padding: const EdgeInsets.symmetric(vertical: 6),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
      child: Column(
        children: [
          Icon(Icons.local_fire_department_rounded, color: n > 0 ? Couleurs.orange : const Color(0xFFC9CED8), size: 26),
          Text(
            '$n',
            style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 20, height: 1),
          ),
          Text(n > 1 ? 'jours' : 'jour', style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700)),
        ],
      ),
    ),
  );
}

class _Vignette extends StatelessWidget {
  const _Vignette({required this.icone, required this.couleur, this.image});
  final IconData icone;
  final Color couleur;
  final String? image;
  @override
  Widget build(BuildContext context) {
    final repli = ColoredBox(
      color: couleur,
      child: Center(child: Icon(icone, color: Colors.white, size: 28)),
    );
    return ClipRRect(
      borderRadius: BorderRadius.circular(14),
      child: SizedBox.square(
        dimension: 52,
        child: image == null ? repli : Image.asset(image!, fit: BoxFit.cover, errorBuilder: (_, _, _) => repli),
      ),
    );
  }
}

class _Etape extends StatelessWidget {
  const _Etape({
    required this.cle,
    required this.numero,
    required this.fait,
    required this.etiquette,
    required this.titre,
    required this.detail,
    required this.vignette,
    required this.bouton,
    required this.onTap,
    this.verrou,
  });
  final String cle, etiquette, titre, detail, bouton;
  final int numero;
  final bool fait;
  final Widget vignette;
  final String? verrou;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Carte(
    key: Key(cle),
    padding: const EdgeInsets.fromLTRB(10, 10, 10, 10),
    onTap: verrou == null ? onTap : null,
    child: Row(
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            vignette,
            Positioned(
              left: -6,
              top: -6,
              child: CircleAvatar(
                radius: 12,
                backgroundColor: fait ? Couleurs.vert : Couleurs.encre,
                child: fait
                    ? const Icon(Icons.check_rounded, size: 16, color: Colors.white)
                    : Text(
                        '$numero',
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 13),
                      ),
              ),
            ),
          ],
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                etiquette,
                style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: Couleurs.orange),
              ),
              Text(
                titre,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15.5, height: 1.2),
              ),
              Text(
                detail,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: Color(0xFF6B7385)),
              ),
            ],
          ),
        ),
        const SizedBox(width: 8),
        if (fait)
          const Icon(Icons.check_circle_rounded, color: Couleurs.vert, size: 34)
        else if (verrou != null)
          Column(
            children: [
              const Icon(Icons.lock_rounded, color: Color(0xFF9AA2B1)),
              Text(
                verrou!,
                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFF6B7385)),
              ),
            ],
          )
        else
          FilledButton(
            onPressed: onTap,
            style: FilledButton.styleFrom(
              backgroundColor: Couleurs.orange,
              minimumSize: const Size(0, 48),
              padding: const EdgeInsets.symmetric(horizontal: 14),
            ),
            child: Text(bouton, style: const TextStyle(fontWeight: FontWeight.w800)),
          ),
      ],
    ),
  );
}

/// « Me rappeler à 17 h » : un adulte active le rappel (porte parentale, puis autorisation du téléphone).
class _Rappel extends StatelessWidget {
  const _Rappel({required this.progres, required this.contenu});
  final Progres progres;
  final Contenu contenu;

  Future<void> _activer(BuildContext context) async {
    if (!await porteParentale(context)) return;
    if (!await Rappels.autoriser()) {
      if (context.mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Les notifications sont coupées pour Renardeau dans les réglages du téléphone.')));
      }
      return;
    }
    await progres.changerRappelDefi(true);
    unawaited(Rappels.planifier(contenu, progres));
  }

  @override
  Widget build(BuildContext context) => progres.rappelDefi
      ? const Padding(
          padding: EdgeInsets.symmetric(vertical: 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.notifications_active_rounded, color: Couleurs.vert, size: 20),
              SizedBox(width: 6),
              Text(
                'Renardeau te rappelle le défi à 17 h',
                style: TextStyle(fontWeight: FontWeight.w800, color: Couleurs.vert),
              ),
            ],
          ),
        )
      : TextButton.icon(
          key: const Key('rappel-17h'),
          onPressed: () => _activer(context),
          style: TextButton.styleFrom(foregroundColor: Couleurs.encre, minimumSize: const Size(0, 48)),
          icon: const Icon(Icons.notifications_none_rounded),
          label: const Text('Me rappeler le défi à 17 h (avec un adulte)', style: TextStyle(fontWeight: FontWeight.w800)),
        );
}

/// Le bouton du défi, posé sur les scènes 3D de Mon école et du circuit des jeux : il ouvre la carte en feuille.
class BoutonDefi extends StatelessWidget {
  const BoutonDefi({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static Future<void> ouvrir(BuildContext context, Contenu contenu, Progres progres) => showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Couleurs.creme,
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(30))),
    builder: (_) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 18, 14, 14),
        child: CarteDefi(contenu: contenu, progres: progres),
      ),
    ),
  );

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: progres,
    builder: (context, _) {
      final n = Defi.duJour(contenu, progres).etapes(progres);
      return Material(
        key: const Key('bouton-defi'),
        color: Colors.white,
        shape: const StadiumBorder(side: BorderSide(color: Couleurs.orange, width: 2.5)),
        elevation: 4,
        shadowColor: const Color(0x6623324A),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: () => ouvrir(context, contenu, progres),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(6, 4, 16, 4),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Renardeau('tete', hauteur: 44),
                const SizedBox(width: 6),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text(
                      'Défi du jour',
                      style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 18, color: Couleurs.orange, height: 1.1),
                    ),
                    Text(n == 2 ? 'Réussi, bravo !' : '1 leçon · 1 jeu · $n/2', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5)),
                  ],
                ),
                const SizedBox(width: 8),
                Icon(n == 2 ? Icons.check_circle_rounded : Icons.play_circle_fill_rounded, color: n == 2 ? Couleurs.vert : Couleurs.orange, size: 30),
              ],
            ),
          ),
        ),
      );
    },
  );
}
