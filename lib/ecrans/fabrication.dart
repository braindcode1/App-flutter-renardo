import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/progres.dart';
import '../widgets/mini_jeu_attente.dart';
import '../widgets/pages_livre.dart';
import '../widgets/saisie_code.dart';
import 'lecture.dart';

/// « 4 200 000 octets » → « 4,2 Mo ».
String enMo(num octets) => '${octets < 1e7 ? (octets / 1e6).toStringAsFixed(1).replaceAll('.', ',') : (octets / 1e6).round()} Mo';

const _titre = TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, height: 1.15, color: Colors.white);

/// Prépare un livre en montrant sa couverture et l'avancement (et le petit jeu, si c'est long), puis l'imprime ou l'enregistre. Tout se fait dans le
/// téléphone, sans connexion. Un adulte donne son accord, sauf s'il vient de le faire ([accord]). Avec [lire], le livre s'ouvre
/// à l'écran : rien ne sort du téléphone, l'enfant n'a besoin de personne.
Future<void> fabriquerLivre(
  BuildContext context,
  Progres progres, {
  required String titre,
  required String fichier,
  required int pages,
  required Widget couverture,
  bool imprimer = false,
  bool lire = false,
  bool couche = false,
  bool accord = false,
  required Future<Uint8List> Function(BuildContext context, void Function(double) avance) fabriquer,
}) async {
  if (!accord && !lire && !await accordAdulte(context, progres, raison: imprimer ? 'Imprimer se fait avec un adulte.' : 'Télécharger se fait avec un adulte.')) return;
  if (!context.mounted) return;
  await Navigator.of(context).push(MaterialPageRoute<void>(
    fullscreenDialog: true,
    builder: (_) => EcranFabrication(titre: titre, fichier: fichier, pages: pages, couverture: couverture, imprimer: imprimer, lire: lire, couche: couche, fabriquer: fabriquer),
  ));
}

class EcranFabrication extends StatefulWidget {
  const EcranFabrication({super.key, required this.titre, required this.fichier, required this.pages, required this.couverture, required this.imprimer, this.lire = false, required this.couche, required this.fabriquer});
  final String titre, fichier;
  final int pages;
  final Widget couverture;
  final bool imprimer, lire, couche;
  final Future<Uint8List> Function(BuildContext context, void Function(double) avance) fabriquer;
  @override
  State<EcranFabrication> createState() => _EcranFabricationState();
}

class _EcranFabricationState extends State<EcranFabrication> with AttenteJouee {
  double avance = 0;
  Uint8List? pdf;
  bool rate = false;

  @override
  void initState() {
    super.initState();
    commencerAttente();
    WidgetsBinding.instance.addPostFrameCallback((_) => unawaited(_faire()));
  }

  Future<void> _faire() async {
    try {
      final o = await widget.fabriquer(context, (v) => mounted ? setState(() => avance = v) : null);
      await finirAttente(rate: o.isEmpty);
      if (!mounted) return;
      setState(() => o.isEmpty ? rate = true : pdf = o);
      if (o.isNotEmpty && widget.lire) {
        unawaited(Navigator.of(context).pushReplacement(MaterialPageRoute<void>(builder: (_) => EcranLecture(titre: widget.titre, pdf: o, pages: widget.pages, couche: widget.couche))));
        return;
      }
      if (o.isNotEmpty) await _sortir(widget.imprimer);
    } catch (_) {
      await finirAttente(rate: true);
      if (mounted) setState(() => rate = pdf == null);
    }
  }

  Future<void> _sortir(bool imprimer) => imprimer ? Sortie.imprimer(pdf!, widget.fichier, couche: widget.couche) : Sortie.telecharger(pdf!, widget.fichier);

  @override
  Widget build(BuildContext context) {
    final fini = pdf != null, pret = fini || rate;
    return PopScope(
      canPop: pret,
      child: Scaffold(
        backgroundColor: nuitLivre,
        body: jeu ? vueDuJeu(avance, nom: 'Ton livre') : DecoratedBox(
          decoration: const BoxDecoration(gradient: RadialGradient(center: Alignment(0, -.35), radius: 1.1, colors: [Color(0xFF3E4F96), nuitLivre])),
          child: SafeArea(
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 520),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(26, 20, 26, 20),
                  child: Column(children: [
                    Expanded(
                      child: Center(
                        child: AspectRatio(
                          aspectRatio: 1240 / 1754,
                          child: Stack(fit: StackFit.expand, clipBehavior: Clip.none, children: [
                            DecoratedBox(decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black54, blurRadius: 26, offset: Offset(0, 12))]), child: ClipRRect(borderRadius: BorderRadius.circular(14), child: widget.couverture)),
                            if (fini) const Positioned(right: -14, bottom: -14, child: CircleAvatar(radius: 34, backgroundColor: Colors.white, child: Icon(Icons.check_circle_rounded, size: 62, color: Couleurs.vert))),
                          ]),
                        ),
                      ),
                    ),
                    const SizedBox(height: 26),
                    Text(rate ? 'Ce livre n\'a pas pu être préparé' : (fini ? 'C\'est prêt !' : 'Je prépare ton livre…'), key: const Key('fabrication-titre'), textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 29, color: Couleurs.or)),
                    const SizedBox(height: 4),
                    Text(widget.titre, textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 19)),
                    const SizedBox(height: 12),
                    if (!pret) ...[
                      ClipRRect(borderRadius: BorderRadius.circular(9), child: LinearProgressIndicator(key: const Key('fabrication-barre'), value: avance == 0 ? null : avance, minHeight: 17, color: Couleurs.orange, backgroundColor: Colors.white24)),
                      const SizedBox(height: 8),
                      Text('${(avance * 100).round()} % · ${widget.pages} pages', style: _titre.copyWith(fontSize: 17)),
                      const SizedBox(height: 4),
                      Text('Sans internet, tout se fait dans ce téléphone.', textAlign: TextAlign.center, style: _titre.copyWith(fontFamily: 'Nunito', fontSize: 14.5, color: Colors.white70)),
                    ] else ...[
                      if (fini) ...[
                        Text('${widget.pages} pages · ${enMo(pdf!.length)}', key: const Key('fabrication-poids'), style: _titre.copyWith(fontSize: 17)),
                        const SizedBox(height: 14),
                        Row(children: [
                          for (final (imprimer, icone, texte) in const [(true, Icons.print_rounded, 'Imprimer'), (false, Icons.download_rounded, 'Enregistrer')]) ...[
                            if (!imprimer) const SizedBox(width: 10),
                            Expanded(child: FilledButton.icon(key: Key('fabrication-${imprimer ? 'imprimer' : 'enregistrer'}'), style: FilledButton.styleFrom(backgroundColor: imprimer ? Couleurs.orange : Couleurs.sapin, padding: const EdgeInsets.symmetric(vertical: 13)), onPressed: () => unawaited(_sortir(imprimer)), icon: Icon(icone), label: FittedBox(child: Text(texte)))),
                          ],
                        ]),
                      ] else
                        Text('Ferme d\'autres applications, puis réessaie.', textAlign: TextAlign.center, style: _titre.copyWith(fontSize: 16)),
                      TextButton(key: const Key('fabrication-fermer'), onPressed: () => Navigator.of(context).pop(), child: Text('Fermer', style: _titre.copyWith(fontSize: 18))),
                    ],
                  ]),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
