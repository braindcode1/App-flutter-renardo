import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/accessoires.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/ecouter.dart' show EcouterClips;
import '../widgets/podium.dart';

/// Les vêtements d'un élève : son pull, ses cheveux et ses accessoires. Chaque choix est gardé tout de suite, et se voit partout :
/// accueil, jeux et grande aventure. Certains pulls et accessoires se gagnent en réussissant des leçons.
class EcranVestiaire extends StatelessWidget {
  const EcranVestiaire({super.key, required this.progres, required this.eleve});
  final Progres progres;
  final Eleve eleve;

  static Future<void> ouvrir(BuildContext context, Progres progres, Eleve eleve) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranVestiaire(progres: progres, eleve: eleve)));

  void _porter({int? pull, (int?,)? cheveux, bool? lunettes}) {
    final t = Equipe.tenue(eleve);
    Equipe.porter(progres, eleve, Tenue(pull ?? t.pull, cheveux == null ? t.cheveux : cheveux.$1, lunettes ?? t.lunettes, t.accessoires));
  }

  void _mettre(String endroit, Porte? porte) => Equipe.porter(progres, eleve, Equipe.tenue(eleve).avec(endroit, porte));

  /// Les lunettes de tous les jours, ou aucune : elles prennent la place des lunettes de fête.
  void _lunettes(bool oui) {
    final t = Equipe.tenue(eleve).avec('yeux', null);
    Equipe.porter(progres, eleve, Tenue(t.pull, t.cheveux, oui, t.accessoires));
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([Equipe.tenues, progres]),
        builder: (context, _) {
          final tenue = Equipe.tenue(eleve);
          return PageScene(
            titre: "Les vêtements ${RegExp('^[AEIOUYÉ]').hasMatch(eleve.nom) ? "d'" : 'de '}${eleve.nom}",
            couleur: pulls[tenue.pull].couleur,
            partScene: 44,
            action: Row(mainAxisSize: MainAxisSize.min, children: [const EcouterClips(['accueil-habiller'], couleur: Couleurs.violet), BoutonRond(key: const Key('comme-au-debut'), icone: Icons.replay_rounded, nom: 'Comme au début', onTap: () => Equipe.porter(progres, eleve, eleve.tenue))]),
            scene: Podium(perso: eleve, couleur: pulls[tenue.pull].couleur),
            panneau: DefaultTabController(
              length: 2 + placards.length,
              child: Column(children: [
                Onglets(defile: true, [('pull', 'Pull'), ('cheveux', 'Cheveux'), for (final p in placards.entries) (p.key, p.value.nom)]),
                Expanded(
                  child: TabBarView(children: [
                    _page([
                      _cases([
                        for (final (i, p) in pulls.indexed)
                          _Choix(
                            key: Key('pull-$i'),
                            nom: 'Pull ${p.nom}',
                            choisi: tenue.pull == i,
                            verrou: _aGagner(i) ? 'Réussis ${p.cours} leçons pour gagner le pull ${p.nom}. Tu en as ${progres.terminees}.' : null,
                            legende: _aGagner(i) ? '${p.cours} leçons' : null,
                            onTap: () => _porter(pull: i),
                            child: CustomPaint(painter: _Pull(_aGagner(i) ? Color.lerp(p.couleur, Colors.white, .55)! : p.couleur)),
                          ),
                      ]),
                      _Prochain(progres: progres, eleve: eleve),
                    ]),
                    _page([
                      _cases([
                        _Choix(key: const Key('cheveux-a-lui'), nom: 'Sa couleur de cheveux', legende: 'Les siens', choisi: tenue.cheveux == null, onTap: () => _porter(cheveux: (null,)), child: _Rond(eleve.cheveux)),
                        for (final (i, c) in teintes.indexed)
                          if (!_pareille(c.couleur, eleve.cheveux) || tenue.cheveux == i) _Choix(key: Key('cheveux-$i'), nom: 'Cheveux ${c.nom}', legende: '${c.nom[0].toUpperCase()}${c.nom.substring(1)}', choisi: tenue.cheveux == i, onTap: () => _porter(cheveux: (i,)), child: _Rond(c.couleur)),
                      ]),
                    ]),
                    for (final p in placards.entries) _page(_placard(context, p.key, p.value.choix, tenue)),
                  ]),
                ),
                BoutonFinal(key: const Key('garder'), texte: 'Je garde cette tenue !', onTap: () => Navigator.of(context).maybePop()),
              ]),
            ),
          );
        },
      );

  /// Un endroit du corps : rien, ses accessoires, puis les couleurs de celui qui est porté.
  List<Widget> _placard(BuildContext context, String endroit, List<Accessoire> choix, Tenue tenue) {
    final porte = tenue.accessoires[endroit], yeux = endroit == 'yeux';
    final encre = porte?.encre ?? _encre(endroit);
    return [
      _cases([
        _Choix(key: Key('$endroit-rien'), nom: 'Rien', legende: endroit == 'jambes' ? 'Bleu' : (endroit == 'pieds' ? 'Les siennes' : 'Rien'), choisi: porte == null && !(yeux && tenue.lunettes), onTap: () => yeux ? _lunettes(false) : _mettre(endroit, null), child: endroit == 'jambes' ? const _Rond(Color(0xFF3B5478)) : const Icon(Icons.do_not_disturb_alt_rounded, size: 36, color: Color(0x6623324A))),
        if (yeux) _Choix(key: const Key('avec-lunettes'), nom: 'Lunettes de tous les jours', legende: 'Classiques', choisi: tenue.lunettes, onTap: () => _lunettes(true), child: const CustomPaint(painter: _Lunettes())),
        for (final a in choix)
          _Choix(
            key: Key('$endroit-${a.id}'),
            nom: a.nom,
            choisi: porte?.id == a.id,
            verrou: progres.terminees < a.cours ? 'Réussis ${a.cours} leçons pour gagner : ${a.nom.toLowerCase()}. Tu en as ${progres.terminees}.' : null,
            legende: progres.terminees < a.cours ? '${a.cours} leçons' : a.nom,
            onTap: () => _mettre(endroit, (id: a.id, encre: encre)),
            child: Image.asset(vignette(endroit, a.id), fit: BoxFit.contain, cacheWidth: 200, opacity: progres.terminees < a.cours ? const AlwaysStoppedAnimation(.45) : null),
          ),
      ]),
      if (porte != null) ...[
        Padding(padding: const EdgeInsets.only(top: 12, bottom: 6), child: Text('Sa couleur', style: Theme.of(context).textTheme.titleMedium)),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final (i, c) in encres.indexed)
            Semantics(
              button: true,
              selected: porte.encre == i,
              label: 'Couleur : ${c.nom}',
              excludeSemantics: true,
              child: GestureDetector(
                key: Key('$endroit-encre-$i'),
                onTap: () => _mettre(endroit, (id: porte.id, encre: i)),
                child: Container(
                  width: 48,
                  height: 48,
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(shape: BoxShape.circle, color: Colors.white, border: Border.all(color: porte.encre == i ? Couleurs.orange : const Color(0x1A23324A), width: porte.encre == i ? 3.5 : 1.5)),
                  child: _Rond(c.couleur),
                ),
              ),
            ),
        ]),
      ],
    ];
  }

  /// La première couleur proposée à chaque endroit.
  static int _encre(String endroit) => const {'tete': 0, 'yeux': 8, 'mains': 0, 'jambes': 8, 'pieds': 5, 'dos': 0}[endroit] ?? 0;

  Widget _page(List<Widget> enfants) => ListView(padding: const EdgeInsets.fromLTRB(16, 6, 16, 8), children: enfants);

  Widget _cases(List<Widget> cases) => GridView(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 100, mainAxisExtent: 84, crossAxisSpacing: 10, mainAxisSpacing: 10),
        children: cases,
      );

  /// Deux couleurs que l'œil ne distingue pas.
  static bool _pareille(Color a, Color b) => (a.r - b.r).abs() + (a.g - b.g).abs() + (a.b - b.b).abs() < .12;

  /// Le pull de départ de l'élève est toujours à lui.
  bool _aGagner(int i) => i != eleve.pull && progres.terminees < pulls[i].cours;
}

/// Le prochain pull à gagner, avec le chemin déjà fait ; rien quand ils sont tous gagnés.
class _Prochain extends StatelessWidget {
  const _Prochain({required this.progres, required this.eleve});
  final Progres progres;
  final Eleve eleve;

  @override
  Widget build(BuildContext context) {
    final p = pulls.indexed.where((p) => p.$1 != eleve.pull && p.$2.cours > progres.terminees).firstOrNull?.$2;
    if (p == null) return const SizedBox(height: 4);
    final reste = p.cours - progres.terminees;
    return Container(
      key: const Key('prochain-pull'),
      margin: const EdgeInsets.only(top: 10),
      padding: const EdgeInsets.fromLTRB(12, 8, 14, 10),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
      child: Row(children: [
        SizedBox(width: 38, height: 38, child: CustomPaint(painter: _Pull(p.couleur))),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('Encore $reste leçon${reste > 1 ? 's' : ''} pour le pull ${p.nom}', style: const TextStyle(fontWeight: FontWeight.w800, height: 1.2)),
            const SizedBox(height: 6),
            ClipRRect(borderRadius: BorderRadius.circular(5), child: LinearProgressIndicator(value: progres.terminees / p.cours, minHeight: 9, color: p.couleur, backgroundColor: Couleurs.orangeClair)),
          ]),
        ),
      ]),
    );
  }
}

/// Une case à toucher ; [verrou] : ce qu'il faut faire pour la gagner, dit quand on la touche.
class _Choix extends StatelessWidget {
  const _Choix({super.key, required this.nom, required this.choisi, required this.onTap, required this.child, this.verrou, this.legende});
  final String nom;
  final bool choisi;
  final String? verrou, legende;
  final VoidCallback onTap;
  final Widget child;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: choisi,
        label: verrou == null ? nom : '$nom, à gagner',
        excludeSemantics: true,
        child: Material(
            color: choisi ? Couleurs.orangeClair : Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20), side: BorderSide(color: choisi ? Couleurs.orange : const Color(0x1A23324A), width: choisi ? 3.5 : 1.5)),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: verrou == null
                  ? onTap
                  : () => ScaffoldMessenger.of(context)
                    ..hideCurrentSnackBar()
                    ..showSnackBar(SnackBar(content: Text(verrou!))),
              child: Stack(children: [
                Positioned.fill(left: 10, right: 10, top: legende == null ? 10 : 7, bottom: legende == null ? 10 : 25, child: child),
                if (legende != null) Positioned(left: 0, right: 0, bottom: 5, child: Text(legende!, textAlign: TextAlign.center, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, height: 1.1))),
                if (verrou != null) const Positioned(right: 4, top: 4, child: Icon(Icons.lock_rounded, size: 17, color: Couleurs.encre)),
              ]),
            ),
          ),
      );
}

class _Rond extends StatelessWidget {
  const _Rond(this.couleur);
  final Color couleur;
  @override
  Widget build(BuildContext context) => DecoratedBox(
        decoration: BoxDecoration(shape: BoxShape.circle, gradient: RadialGradient(center: const Alignment(-.4, -.5), radius: 1, colors: [Color.lerp(couleur, Colors.white, .35)!, couleur])),
      );
}

/// Le pull à capuche : les manches, le corps, la capuche, la poche et les cordons.
class _Pull extends CustomPainter {
  const _Pull(this.couleur);
  final Color couleur;

  @override
  void paint(Canvas canvas, Size s) {
    final u = s.shortestSide / 100;
    canvas.translate((s.width - 100 * u) / 2, (s.height - 100 * u) / 2);
    canvas.scale(u);
    final corps = Paint()..color = couleur, ombre = Paint()..color = Color.lerp(couleur, Couleurs.encre, .25)!;
    Paint trait(Color c, double e) => Paint()..color = c..style = PaintingStyle.stroke..strokeWidth = e..strokeCap = StrokeCap.round..strokeJoin = StrokeJoin.round;
    canvas.drawLine(const Offset(24, 36), const Offset(12, 74), trait(ombre.color, 19));
    canvas.drawLine(const Offset(76, 36), const Offset(88, 74), trait(ombre.color, 19));
    canvas.drawRRect(RRect.fromLTRBR(21, 22, 79, 94, const Radius.circular(15)), corps);
    canvas.drawOval(const Rect.fromLTRB(26, 5, 74, 41), corps);
    canvas.drawOval(const Rect.fromLTRB(35, 12, 65, 35), ombre);
    canvas.drawPath(Path()..moveTo(36, 65)..lineTo(64, 65)..lineTo(70, 83)..lineTo(30, 83)..close(), trait(ombre.color, 4));
    canvas.drawLine(const Offset(43, 38), const Offset(43, 53), trait(Colors.white, 4));
    canvas.drawLine(const Offset(57, 38), const Offset(57, 53), trait(Colors.white, 4));
  }

  @override
  bool shouldRepaint(_Pull ancien) => ancien.couleur != couleur;
}

class _Lunettes extends CustomPainter {
  const _Lunettes();

  @override
  void paint(Canvas canvas, Size s) {
    final t = Paint()..color = Couleurs.encre..style = PaintingStyle.stroke..strokeWidth = 4..strokeCap = StrokeCap.round;
    final y = s.height / 2, r = s.width * .19;
    for (final x in [s.width * .25, s.width * .75]) {
      canvas.drawCircle(Offset(x, y), r, t);
    }
    canvas.drawArc(Rect.fromCenter(center: Offset(s.width / 2, y), width: s.width * .14, height: 8), 3.14159, 3.14159, false, t);
  }

  @override
  bool shouldRepaint(_Lunettes ancien) => false;
}
