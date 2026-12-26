import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/avatar.dart';
import '../data/permis.dart';
import '../data/progres.dart';
import '../data/profils.dart';
import '../widgets/anim.dart';
import '../data/cartes.dart' show Metal;
import '../widgets/choeur.dart' show LecteurChanson;
import '../widgets/permis_riko.dart';
import 'fabrication.dart';
import 'fete_classe.dart' show FeuxDeFete;
import 'film_permis.dart';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, height: 1.1);

/// Le titulaire du permis : l'enfant qui joue, avec son élève pour photo.
Titulaire titulaireDe(Progres p) => titulaire(nom: p.surnom.trim(), photo: Avatar.de().image, score: p.meilleurExamen, missions: p.missionsRoute, panneaux: p.panneauxCroises, date: p.datePermis, niveau: p.niveauScolaire);

/// Le permis gagné : la carte magique arrive en tournant, se retourne quand on la touche, et le tout s'imprime ou se télécharge.
class EcranPermis extends StatefulWidget {
  const EcranPermis({super.key, required this.progres});
  final Progres progres;
  static Future<void> ouvrir(BuildContext context, Progres p) => Navigator.of(context).push(MaterialPageRoute<void>(fullscreenDialog: true, builder: (_) => EcranPermis(progres: p)));
  @override
  State<EcranPermis> createState() => _EcranPermisState();
}

class _EcranPermisState extends State<EcranPermis> with TickerProviderStateMixin, WidgetsBindingObserver {
  late final _arrivee = AnimationController(vsync: this, duration: const Duration(milliseconds: 1900));
  late final _reflet = AnimationController(vsync: this, duration: const Duration(milliseconds: 3200));
  late final _ciel = AnimationController(vsync: this, duration: const Duration(seconds: 60));
  late final _tour = AnimationController(vsync: this, duration: const Duration(milliseconds: 520));

  /// « Le permis de Riko » : lancée par le film, elle finit sur cette page.
  final _chanson = LecteurChanson();

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) => unawaited(state == AppLifecycleState.resumed ? _chanson.reprendre() : _chanson.pause());

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? unawaited(_commencer()) : null);
  }

  /// La première fois, le film ; ensuite, la carte arrive en tournant.
  Future<void> _commencer() async {
    if (!widget.progres.permisFete) {
      await widget.progres.feterPermis();
      if (mounted) await _film();
      return;
    }
    _arriver();
  }

  Future<void> _film() async {
    _arrivee.value = 0;
    await FilmPermis.montrer(context, titulaireDe(widget.progres), chanson: _chanson);
    if (mounted) _arriver();
  }

  void _arriver() {
    if (!Anim.permises(context)) {
      _arrivee.value = 1;
      return;
    }
    unawaited(_arrivee.forward(from: 0));
    unawaited(_reflet.repeat());
    unawaited(_ciel.repeat());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _chanson.fermer();
    for (final a in [_arrivee, _reflet, _tour, _ciel]) {
      a.dispose();
    }
    super.dispose();
  }

  Future<void> _sortir(bool imprimer) {
    final feuille = FeuillePermis(titulaireDe(widget.progres));
    return fabriquerLivre(context, widget.progres, titre: 'Le permis de Riko', fichier: 'permis-de-riko', pages: 1, couverture: Center(child: feuille), imprimer: imprimer, couche: true, fabriquer: (c, avance) => pdfPermis(c, feuille, avance: avance));
  }

  Widget _carte(Titulaire qui) => Semantics(
        button: true,
        label: 'Ta carte magique. Touche-la pour la retourner.',
        child: GestureDetector(
          key: const Key('carte-magique'),
          onTap: () => _tour.isForwardOrCompleted ? _tour.reverse() : _tour.forward(),
          child: AnimatedBuilder(
            animation: Listenable.merge([_arrivee, _reflet, _tour]),
            builder: (context, _) {
              final k = Curves.elasticOut.transform(_arrivee.value.clamp(0, 1)), angle = (1 - Curves.easeOutCubic.transform(_arrivee.value)) * pi * 4 + _tour.value * pi, dos = cos(angle) < 0;
              return Transform.scale(
                scale: k,
                child: Transform(
                  alignment: Alignment.center,
                  transform: Matrix4.identity()
                    ..setEntry(3, 2, .0012)
                    ..rotateY(dos ? angle - pi : angle),
                  child: CarteMagique(qui, dos: dos, eclat: _reflet.value),
                ),
              );
            },
          ),
        ),
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFF14203A),
        body: DecoratedBox(
          decoration: const BoxDecoration(gradient: RadialGradient(center: Alignment(0, -.3), radius: 1.1, colors: [Color(0xFF5B3E96), Color(0xFF14203A)])),
          child: Stack(fit: StackFit.expand, children: [
            IgnorePointer(child: AnimatedBuilder(animation: _ciel, builder: (_, _) => CustomPaint(painter: FeuxDeFete(Metal.or, const Color(0xFF5B3E96), _ciel.value * 60)))),
            SafeArea(child: ListenableBuilder(
              listenable: widget.progres,
              builder: (context, _) {
                final qui = titulaireDe(widget.progres);
                return ListView(padding: const EdgeInsets.fromLTRB(20, 8, 20, 28), children: [
                  Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [IconButton.filled(key: const Key('fermer-permis'), tooltip: 'Retour', style: IconButton.styleFrom(backgroundColor: Colors.white24, minimumSize: const Size(50, 50)), icon: const Icon(Icons.arrow_back_rounded, size: 28, color: Colors.white), onPressed: () => Navigator.of(context).maybePop()),
                    IconButton.filled(key: const Key('revoir-film'), tooltip: 'Revoir le film', style: IconButton.styleFrom(backgroundColor: Couleurs.orange, minimumSize: const Size(50, 50)), icon: const Icon(Icons.movie_rounded, size: 28, color: Colors.white), onPressed: () => unawaited(_film())),
                  ]),
                  Text('Tu as ton permis !', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 34, color: Couleurs.or)),
                  const SizedBox(height: 4),
                  Text('Touche ta carte magique pour la retourner.', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 17)),
                  const SizedBox(height: 14),
                  Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 270), child: _carte(qui))),
                  const SizedBox(height: 20),
                  Center(child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 560), child: LicenceRiko(qui))),
                  const SizedBox(height: 20),
                  Wrap(alignment: WrapAlignment.center, spacing: 12, runSpacing: 12, children: [
                    for (final (cle, nom, icone, fond, imprimer) in const [('telecharger-permis', 'Télécharger', Icons.download_rounded, Couleurs.orange, false), ('imprimer-permis', 'Imprimer', Icons.print_rounded, Couleurs.vert, true)])
                      FilledButton.icon(
                        key: Key(cle),
                        style: FilledButton.styleFrom(backgroundColor: fond, foregroundColor: Colors.white, minimumSize: const Size(210, 60), shape: const StadiumBorder(side: BorderSide(color: Colors.white, width: 3))),
                        onPressed: () => unawaited(_sortir(imprimer)),
                        icon: Icon(icone, size: 30),
                        label: Text(nom, style: _titre.copyWith(fontSize: 21)),
                      ),
                  ]),
                ]);
              },
            )),
          ]),
        ),
      );
}
