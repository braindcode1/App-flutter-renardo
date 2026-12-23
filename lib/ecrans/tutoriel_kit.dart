import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/kits.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/montage.dart';
import '../widgets/renardeau3d.dart';
import '../widgets/sons.dart';
import '../widgets/voix.dart';

/// Un moment du tutoriel : ce que Renardeau dit, et la partie du montage qu'il montre.
class _Moment {
  const _Moment(this.titre, this.texte, this.clip, this.de, this.a, this.geste, {this.photo = false, this.son});
  final String titre, texte, clip, geste;
  final double de, a;
  final bool photo;
  final String? son;
}

/// « Renardeau te montre » : il présente le jeu en papier, fait chaque étape sous les yeux de l'enfant pendant que sa
/// voix l'explique, puis raconte la règle. On avance tout seul après la voix, ou avec les gros boutons.
class TutorielKit extends StatefulWidget {
  const TutorielKit({super.key, required this.kit, required this.papier, required this.progres});
  final Kit kit;
  final List<ui.Image> papier;
  final Progres progres;
  @override
  State<TutorielKit> createState() => _TutorielKitState();
}

class _TutorielKitState extends State<TutorielKit> with TickerProviderStateMixin {
  late final k = widget.kit;
  late final film = AnimationController(vsync: this);
  late final entree = AnimationController(vsync: this, duration: const Duration(milliseconds: 700));
  int i = 0;
  bool _parle = false;
  Timer? _suite;

  late final List<_Moment> moments = [
    _Moment(k.titre, k.intro, 'kit-${k.voix}-intro', 1, 1, Animations3D.coucou, photo: true),
    for (final (n, e) in k.etapes.indexed)
      _Moment('Étape ${n + 1} sur ${k.etapes.length}', e, 'kit-${k.voix}-${n + 1}', n == 0 ? 0 : k.tempos[n - 1], k.tempos[n], n.isEven ? Animations3D.montrerEnHaut : Animations3D.presenterEcran,
          // le bateau s'ouvre dans les mains : la photo montre le résultat
          photo: k.id == 'bateau' && n == k.etapes.length - 1,
          son: e.contains('écoupe') ? 'son-ciseaux' : (RegExp('[Pp]lie|[Rr]abat|[Rr]oule|[Rr]elève').hasMatch(e) ? 'son-papier' : null)),
    _Moment('On joue !', k.regle, 'kit-${k.voix}-regle', 1, 1, Animations3D.hourra, photo: true, son: 'son-construit'),
  ];
  _Moment get m => moments[i];

  @override
  void initState() {
    super.initState();
    Voix.instance.addListener(_surVoix);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _montrer(0);
    });
  }

  void _montrer(int n) {
    _suite?.cancel();
    setState(() {
      i = n;
      _parle = false;
    });
    if (m.son case final s?) Sons.jouer(s, volume: .3);
    if (Anim.permises(context)) {
      entree.forward(from: 0);
      film.value = m.de;
      if (m.a > m.de) film.animateTo(m.a, duration: Duration(milliseconds: (1400 + 5200 * (m.a - m.de)).round()), curve: Curves.linear);
    } else {
      entree.value = 1;
      film.value = m.a;
    }
    if (widget.progres.lectureAuto) Voix.instance.dire(m.texte, clip: m.clip);
  }

  /// La voix a fini : on laisse regarder un instant, puis on passe à la suite.
  void _surVoix() {
    final v = Voix.instance;
    if (v.sonne && v.enCours == m.texte) {
      _parle = true;
    } else if (_parle && v.enCours == null) {
      _parle = false;
      _suite?.cancel();
      if (i < moments.length - 1) {
        _suite = Timer(const Duration(milliseconds: 1600), () {
          if (mounted) _montrer(i + 1);
        });
      }
    }
  }

  @override
  void dispose() {
    _suite?.cancel();
    Voix.instance.removeListener(_surVoix);
    Voix.instance.arreter();
    film.dispose();
    entree.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = k.couleur, dernier = i == moments.length - 1;
    return Scaffold(
      body: DecoratedBox(
        decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color.lerp(c, Colors.white, .12)!, Color.lerp(c, Colors.white, .72)!])),
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, place) => Column(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 6, 6, 0),
                child: Row(children: [
                  // où l'on en est : une étoile par moment
                  for (var n = 0; n < moments.length; n++)
                    Expanded(
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 300),
                        height: 10,
                        margin: const EdgeInsets.symmetric(horizontal: 2.5),
                        decoration: BoxDecoration(color: n <= i ? Colors.white : Colors.white38, borderRadius: BorderRadius.circular(5)),
                      ),
                    ),
                  IconButton(key: const Key('tuto-fermer'), tooltip: 'Fermer', iconSize: 32, color: Colors.white, onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close_rounded)),
                ]),
              ),
              Text(m.titre, key: const Key('tuto-titre'), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 25, height: 1.2, color: Colors.white)),
              Expanded(
                child: ScaleTransition(
                  scale: Tween(begin: .86, end: 1.0).animate(CurvedAnimation(parent: entree, curve: Curves.easeOutBack)),
                  child: Padding(
                    padding: const EdgeInsets.all(10),
                    child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 450),
                      child: m.photo
                          ? Center(
                              key: ValueKey('photo-$i'),
                              child: AspectRatio(
                                aspectRatio: 1,
                                child: DecoratedBox(
                                  decoration: BoxDecoration(borderRadius: BorderRadius.circular(30), border: Border.all(color: Colors.white, width: 6), boxShadow: const [BoxShadow(color: Colors.black26, blurRadius: 18, offset: Offset(0, 8))]),
                                  child: ClipRRect(borderRadius: BorderRadius.circular(24), child: Image.asset(k.image, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: c, child: Icon(k.fabrique.icone, size: 120, color: Colors.white)))),
                                ),
                              ),
                            )
                          : AnimatedBuilder(key: const ValueKey('montage'), animation: film, builder: (_, _) => Montage(kit: k, papier: widget.papier, t: film.value)),
                    ),
                  ),
                ),
              ),
              // Renardeau en 3D explique, et ce qu'il dit reste écrit à côté
              SizedBox(
                height: (place.maxHeight * .3).clamp(170, 260),
                child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                  SizedBox(width: place.maxWidth * .36, child: Renardeau3D(key: const Key('presentateur'), pose2d: dernier ? 'eleve-trophee' : (i == 0 ? 'eleve-marche' : 'tableau'), animation: m.geste, hauteur: (place.maxHeight * .3).clamp(170, 260), suitVoix: true, montre: m.geste)),
                  Expanded(
                    child: Container(
                      margin: const EdgeInsets.fromLTRB(4, 0, 14, 12),
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(24), border: Border.all(color: c, width: 3)),
                      child: SingleChildScrollView(child: Text(m.texte.replaceAll(' !', '\u00a0!').replaceAll(' ?', '\u00a0?').replaceAll(' :', '\u00a0:'), key: const Key('tuto-texte'), style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w700, fontSize: m.texte.length > 130 ? 15.5 : 18.5, height: 1.25, color: Couleurs.encre))),
                    ),
                  ),
                ]),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                child: Row(children: [
                  if (i > 0) ...[
                    Expanded(flex: 2, child: GrosBouton(key: const Key('tuto-avant'), texte: 'Avant', icone: Icons.arrow_back_rounded, couleur: Couleurs.encre, hauteur: 62, onTap: () => _montrer(i - 1))),
                    const SizedBox(width: 10),
                  ],
                  Expanded(flex: 3, child: GrosBouton(key: const Key('tuto-suite'), texte: dernier ? 'J\'ai compris !' : (i == 0 ? 'C\'est parti !' : 'Suite'), icone: dernier ? Icons.check_rounded : Icons.arrow_forward_rounded, couleur: Couleurs.orange, hauteur: 62, onTap: () => dernier ? Navigator.of(context).pop() : _montrer(i + 1))),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
