import 'dart:math';

import 'package:flutter/material.dart';

import '../app/impression.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/monde.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/carte_collection.dart';
import '../widgets/carte_pays.dart';
import '../widgets/communs.dart';
import '../widgets/globe.dart';
import 'album.dart';

/// L'album ultime : la Terre à conquérir. Les leçons en or donnent des pays à choisir ; trouver la capitale, et la carte
/// du pays est gagnée.
class VueMonde extends StatefulWidget {
  const VueMonde({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;
  @override
  State<VueMonde> createState() => _VueMondeState();
}

class _VueMondeState extends State<VueMonde> {
  String? continent, choisi;
  Progres get p => widget.progres;

  Future<void> _ouvrir(Pays pays) async {
    setState(() => choisi = pays.code);
    if (p.paysConquis.contains(pays.code)) return voirPays(context, p, pays);
    if (p.paysAConquerir(widget.contenu) == 0) {
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(content: Text('${pays.nom} t\'attend ! Gagne encore des leçons en or pour le conquérir.')));
      return;
    }
    final gagne = await showDialog<bool>(context: context, builder: (_) => _Epreuve(pays));
    if (gagne != true) return;
    await p.conquerir(pays.code);
    if (mounted) await voirPays(context, p, pays);
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final conquis = p.paysConquis, reste = p.paysAConquerir(widget.contenu);
    if (!p.mondeOuvert(widget.contenu)) {
      return Carte(
        key: const Key('monde-ferme'),
        couleur: const Color(0xFF123F6B),
        child: Column(children: [
          const SizedBox(height: 220, child: IgnorePointer(child: Opacity(opacity: .55, child: Globe(conquis: {}, onPays: _rien)))),
          const SizedBox(height: 10),
          const Icon(Icons.lock_rounded, color: Couleurs.or, size: 40),
          Text('L\'album ultime', style: t.headlineMedium!.copyWith(color: Colors.white)),
          const SizedBox(height: 4),
          const Text('Gagne ta première carte en or (trois étoiles dans une leçon) et pars à la conquête des 195 pays du monde !', textAlign: TextAlign.center, style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
        ]),
      );
    }
    final liste = [for (final x in Monde.pays) if (continent == null ? conquis.contains(x.code) : x.continent == continent) x];
    final gagnees = [for (final x in liste) if (conquis.contains(x.code)) x];
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Container(
        padding: const EdgeInsets.fromLTRB(10, 14, 10, 14),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(26), gradient: const RadialGradient(radius: 1, colors: [Color(0xFF1E5C96), Color(0xFF071F3D)])),
        child: Column(children: [
          Text(conquis.length == Monde.pays.length ? 'Le monde entier est à toi !' : 'Le monde est à toi !', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 28, height: 1.1, color: Couleurs.or)),
          Text('${conquis.length} pays conquis sur ${Monde.pays.length}', key: const Key('monde-compte'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
          const SizedBox(height: 10),
          SizedBox(height: 330, child: Center(child: Globe(conquis: conquis, choisi: choisi, onPays: _ouvrir))),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(color: reste > 0 ? Couleurs.or : const Color(0x33FFFFFF), borderRadius: BorderRadius.circular(18)),
            child: Text(
              reste > 0 ? 'Tu peux conquérir $reste pays : touche la Terre !' : 'Encore des leçons en or, et de nouveaux pays s\'ouvrent.',
              textAlign: TextAlign.center,
              style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 16, color: reste > 0 ? Couleurs.encre : Colors.white),
            ),
          ),
        ]),
      ),
      const SizedBox(height: 12),
      Carte(
        child: Column(children: [
          FeuilleOmbree(AfficheMonde(conquis: conquis, surnom: p.surnom)),
          const SizedBox(height: 10),
          Sorties(cle: 'affiche', onTap: (i) => sortirPdf(context, p, nom: 'Carte-du-monde', imprimer: i, couche: true, fabriquer: (_) => pdfPlanisphere(context, AfficheMonde(conquis: conquis, surnom: p.surnom)))),
        ]),
      ),
      const SizedBox(height: 12),
      SizedBox(
        height: 46,
        child: ListView(scrollDirection: Axis.horizontal, children: [
          for (final c in [null, ...Monde.continents])
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                key: Key('continent-${c ?? 'conquis'}'),
                showCheckmark: false,
                label: Text(c ?? 'Conquis'),
                labelStyle: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 15, color: continent == c ? Colors.white : Couleurs.encre),
                selected: continent == c,
                selectedColor: c == null ? Couleurs.orange : couleurContinent(c),
                onSelected: (_) => setState(() => continent = c),
              ),
            ),
        ]),
      ),
      if (gagnees.isNotEmpty) ...[
        const SizedBox(height: 10),
        Sorties(cle: 'pays', onTap: (i) => sortirPdf(context, p, nom: 'Cartes-du-monde', imprimer: i, fabriquer: (av) => pdfCartes(context, [for (final x in gagnees) carteDePays(x)], avance: av))),
        const SizedBox(height: 6),
        Text('${gagnees.length} carte${gagnees.length > 1 ? 's' : ''} : le pays et son drapeau devant, la capitale derrière. « Recto verso, bord long ».', textAlign: TextAlign.center, style: t.bodySmall),
      ],
      const SizedBox(height: 12),
      GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(maxCrossAxisExtent: 190, mainAxisSpacing: 12, crossAxisSpacing: 12, childAspectRatio: tailleCarte.aspectRatio),
        itemCount: liste.length,
        itemBuilder: (context, i) => GestureDetector(
          key: Key('pays-${liste[i].code}'),
          onTap: () => _ouvrir(liste[i]),
          child: conquis.contains(liste[i].code) ? RectoPays(liste[i]) : _AConquerir(liste[i]),
        ),
      ),
    ]);
  }

  static void _rien(Pays _) {}
}

/// Une ombre de papier sous une feuille.
class FeuilleOmbree extends StatelessWidget {
  const FeuilleOmbree(this.child, {super.key});
  final Widget child;
  @override
  Widget build(BuildContext context) => DecoratedBox(decoration: const BoxDecoration(boxShadow: [BoxShadow(color: Colors.black26, blurRadius: 8, offset: Offset(0, 3))]), child: child);
}

class _AConquerir extends StatelessWidget {
  const _AConquerir(this.pays);
  final Pays pays;
  @override
  Widget build(BuildContext context) => ALEchelle(
        child: Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(color: const Color(0xFFDDEAF4), borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFB4CBDD), width: 5)),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Opacity(opacity: .55, child: Drapeau(pays, largeur: 150)),
            const SizedBox(height: 22),
            FittedBox(fit: BoxFit.scaleDown, child: Text(pays.nom, style: titreCarte.copyWith(fontSize: 30, color: const Color(0xFF41617A)))),
            Text('À conquérir', style: titreCarte.copyWith(fontSize: 20, height: 1.4, color: const Color(0xFF6D8AA0))),
          ]),
        ),
      );
}

/// Pour conquérir un pays : trouver sa capitale. Une erreur montre la réponse, et on peut réessayer plus tard.
class _Epreuve extends StatefulWidget {
  const _Epreuve(this.pays);
  final Pays pays;
  @override
  State<_Epreuve> createState() => _EpreuveState();
}

class _EpreuveState extends State<_Epreuve> {
  late final List<String> choix = () {
    final hasard = Random();
    final autres = [for (final x in Monde.pays) if (x.code != widget.pays.code && x.continent == widget.pays.continent && x.capitaleCourte != widget.pays.capitaleCourte) x.capitaleCourte]..shuffle(hasard);
    return [widget.pays.capitaleCourte, ...autres.take(2)]..shuffle(hasard);
  }();
  String? rate;

  @override
  Widget build(BuildContext context) {
    final bonne = widget.pays.capitaleCourte;
    return Dialog(
      backgroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(26)),
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Entree(child: Drapeau(widget.pays, largeur: 150)),
          const SizedBox(height: 12),
          Text(widget.pays.nom, textAlign: TextAlign.center, style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 4),
          Text(rate == null ? 'Quelle est sa capitale ?' : 'Presque ! C\'est $bonne. Retiens-la et reviens le conquérir.', textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17)),
          const SizedBox(height: 14),
          for (final c in choix)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: SizedBox(
                width: double.infinity,
                child: FilledButton(
                  key: Key(c == bonne ? 'capitale-juste' : 'capitale-$c'),
                  style: FilledButton.styleFrom(
                    backgroundColor: rate == null ? const Color(0xFF155A96) : (c == bonne ? Couleurs.vert : Couleurs.rouge),
                    disabledBackgroundColor: c == bonne ? Couleurs.vert : (c == rate ? Couleurs.rouge : const Color(0xFF9FB1C0)),
                    disabledForegroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                  ),
                  onPressed: rate != null ? null : () => c == bonne ? Navigator.of(context).pop(true) : setState(() => rate = c),
                  child: Text(c, style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 19)),
                ),
              ),
            ),
          TextButton(key: const Key('epreuve-fermer'), onPressed: () => Navigator.of(context).pop(false), child: Text(rate == null ? 'Plus tard' : 'D\'accord')),
        ]),
      ),
    );
  }
}

/// La carte d'un pays en grand : elle se dévoile, puis se retourne sur sa capitale.
Future<void> voirPays(BuildContext context, Progres progres, Pays pays) => showDialog<void>(
      context: context,
      barrierColor: const Color(0xE6071F3D),
      builder: (_) => Dialog(
        backgroundColor: Colors.transparent,
        elevation: 0,
        insetPadding: const EdgeInsets.all(20),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Flexible(child: CarteARetourner(recto: RectoPays(pays), verso: VersoPays(pays), mystere: const VersoMonde(), eclat: const Color(0xFFFFE28A))),
          const SizedBox(height: 8),
          const Text('Retourne la carte pour visiter la capitale', textAlign: TextAlign.center, style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          Sorties(cle: 'carte-pays', onTap: (i) => sortirPdf(context, progres, nom: 'Carte-${pays.code}', imprimer: i, fabriquer: (av) => pdfCartes(context, [carteDePays(pays)], avance: av))),
        ]),
      ),
    );
