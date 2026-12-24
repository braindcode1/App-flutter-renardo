import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import '../data/progres.dart';
import '../widgets/podium.dart';

/// Les vêtements d'un élève : son pull, ses cheveux et ses lunettes. Chaque choix est gardé tout de suite, et se voit partout :
/// accueil, jeux et grande aventure. Certains pulls se gagnent en réussissant des leçons.
class EcranVestiaire extends StatelessWidget {
  const EcranVestiaire({super.key, required this.progres, required this.eleve});
  final Progres progres;
  final Eleve eleve;

  static Future<void> ouvrir(BuildContext context, Progres progres, Eleve eleve) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranVestiaire(progres: progres, eleve: eleve)));

  void _porter({int? pull, (int?,)? cheveux, bool? lunettes}) {
    final t = Equipe.tenue(eleve);
    Equipe.porter(progres, eleve, Tenue(pull ?? t.pull, cheveux == null ? t.cheveux : cheveux.$1, lunettes ?? t.lunettes));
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
            action: BoutonRond(key: const Key('comme-au-debut'), icone: Icons.replay_rounded, nom: 'Comme au début', onTap: () => Equipe.porter(progres, eleve, eleve.tenue)),
            scene: Podium(perso: eleve, couleur: pulls[tenue.pull].couleur),
            panneau: DefaultTabController(
              length: 3,
              child: Column(children: [
                const Onglets([('pull', 'Pull'), ('cheveux', 'Cheveux'), ('lunettes', 'Lunettes')]),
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
                    _page([
                      _cases([
                        for (final avec in const [true, false])
                          _Choix(key: Key(avec ? 'avec-lunettes' : 'sans-lunettes'), nom: avec ? 'Avec des lunettes' : 'Sans lunettes', legende: avec ? 'Avec' : 'Sans', choisi: tenue.lunettes == avec, onTap: () => _porter(lunettes: avec), child: CustomPaint(painter: _Lunettes(barrees: !avec))),
                      ]),
                    ]),
                  ]),
                ),
                BoutonFinal(key: const Key('garder'), texte: 'Je garde cette tenue !', onTap: () => Navigator.of(context).maybePop()),
              ]),
            ),
          );
        },
      );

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
  const _Lunettes({required this.barrees});
  final bool barrees;

  @override
  void paint(Canvas canvas, Size s) {
    final t = Paint()..color = Couleurs.encre.withValues(alpha: barrees ? .45 : 1)..style = PaintingStyle.stroke..strokeWidth = 4..strokeCap = StrokeCap.round;
    final y = s.height / 2, r = s.width * .19;
    for (final x in [s.width * .25, s.width * .75]) {
      canvas.drawCircle(Offset(x, y), r, t);
    }
    canvas.drawArc(Rect.fromCenter(center: Offset(s.width / 2, y), width: s.width * .14, height: 8), 3.14159, 3.14159, false, t);
    if (barrees) canvas.drawLine(Offset(s.width * .12, s.height * .88), Offset(s.width * .88, s.height * .12), Paint()..color = Couleurs.rouge..strokeWidth = 4..strokeCap = StrokeCap.round);
  }

  @override
  bool shouldRepaint(_Lunettes ancien) => ancien.barrees != barrees;
}
