import 'package:flutter/material.dart';

import '../app/rappels.dart';
import '../app/tablette.dart';
import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/fetes.dart';
import '../data/anniversaire.dart';
import '../data/noel.dart';
import '../data/saisons.dart';
import '../data/progres.dart';
import '../widgets/anim.dart';
import '../widgets/communs.dart';
import '../widgets/decor_fete.dart';
import '../widgets/porte_parentale.dart';
import 'anniversaire.dart';
import 'noel.dart';
import 'theme_fete.dart';

const _mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
String jourEcrit(DateTime d) => '${d.day == 1 ? '1er' : d.day} ${_mois[d.month - 1]} ${d.year}';

/// L'espace Parents, « Les jours de fête » : une fête allumée habille l'application le jour venu. Chaque famille choisit.
class EcranFetes extends StatelessWidget {
  const EcranFetes({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: Listenable.merge([progres, Fetes.apercu]),
        builder: (context, _) {
          final t = Theme.of(context).textTheme, d = Progres.maintenant(), enCours = progres.feteDuJour;
          final fetes = [...Fete.values]..sort((a, b) => a.prochaine(d).compareTo(b.prochaine(d)));
          return Scaffold(
            backgroundColor: Couleurs.creme,
            appBar: AppBar(title: const Text('Les jours de fête')),
            body: Colonne(
              child: ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 28), children: [
                const Text('Le jour venu, l\'application change de décor, et Riko souhaite la fête à votre enfant. Éteignez celles que vous ne souhaitez pas.', style: TextStyle(fontWeight: FontWeight.w600)),
                const SizedBox(height: 12),
                Carte(
                  padding: EdgeInsets.zero,
                  child: SwitchListTile(
                    key: const Key('rappel-fetes'),
                    secondary: const Icon(Icons.notifications_active_rounded, color: Couleurs.orange),
                    title: const Text('Prévenir le jour de Noël', style: TextStyle(fontWeight: FontWeight.w800)),
                    subtitle: const Text('Le 25 décembre à 9 h : « Riko t\'offre ta carte de Noël ! » Programmé dans le téléphone, sans Internet.'),
                    value: progres.rappelFetes,
                    activeThumbColor: Couleurs.orange,
                    onChanged: (v) async {
                      if (v && (!await porteParentale(context) || !await Rappels.autoriser())) return;
                      await progres.changerRappelFetes(v);
                      await Rappels.planifier(contenu, progres);
                    },
                  ),
                ),
                const SizedBox(height: 14),
                for (final f in fetes)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Carte(
                      padding: EdgeInsets.zero,
                      bord: enCours == f ? f.couleur : null,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(22),
                        child: Column(children: [
                          Opacity(
                            opacity: progres.feteAllumee(f) ? 1 : .35,
                            child: SizedBox(
                              height: 104,
                              width: double.infinity,
                              child: Stack(fit: StackFit.expand, children: [
                                Image.asset(f.image, fit: BoxFit.cover, alignment: const Alignment(0, .1), cacheWidth: 900, excludeFromSemantics: true, errorBuilder: (_, _, _) => ColoredBox(color: f.clair)),
                                Align(alignment: Alignment.topCenter, child: SizedBox(height: 40, width: double.infinity, child: CustomPaint(painter: GuirlandePainter(f)))),
                              ]),
                            ),
                          ),
                          SwitchListTile(
                            key: Key('fete-${f.name}'),
                            contentPadding: const EdgeInsets.fromLTRB(16, 4, 10, 0),
                            title: Text(f.nom, style: t.titleMedium),
                            subtitle: Text(_quand(f, d), style: const TextStyle(fontWeight: FontWeight.w600)),
                            value: progres.feteAllumee(f),
                            activeThumbColor: f.couleur,
                            onChanged: (v) => progres.allumerFete(f, v),
                          ),
                          Align(
                            alignment: Alignment.centerRight,
                            child: Padding(
                              padding: const EdgeInsets.fromLTRB(10, 0, 10, 8),
                              child: Wrap(spacing: 4, children: [
                                if (f == Fete.anniversaire) TextButton.icon(key: const Key('date-anniversaire'), onPressed: () => demanderAnniversaire(context, progres), icon: const Icon(Icons.edit_calendar_rounded), label: Text(progres.naissance == null ? 'Choisir la date' : 'Changer la date')),
                                TextButton.icon(key: Key(f == Fete.noel ? 'voir-spectacle' : 'ouverture-${f.name}'), onPressed: () => EcranTheme.ouvrir(context, progres, f), icon: const Icon(Icons.play_circle_fill_rounded), label: Text(f == Fete.noel || f == Fete.anniversaire ? 'Le spectacle' : 'L\'ouverture')),
                                TextButton.icon(
                                  key: Key('apercu-${f.name}'),
                                  onPressed: () {
                                    Fetes.apercu.value = Fetes.apercu.value == f ? null : f;
                                    if (Fetes.apercu.value != null) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Aperçu : ${f.nom}. Retournez à l\'accueil pour voir le décor et écouter sa musique.')));
                                  },
                                  icon: Icon(Fetes.apercu.value == f ? Icons.stop_circle_rounded : Icons.visibility_rounded),
                                  label: Text(Fetes.apercu.value == f ? 'Arrêter l\'aperçu' : 'Aperçu'),
                                ),
                              ]),
                            ),
                          ),
                        ]),
                      ),
                    ),
                  ),
                const Text('Dates de fin d\'année et de rentrée : calendrier scolaire national. Elles sont prévues d\'avance ; une mise à jour les ajuste si elles changent.', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
              ]),
            ),
          );
        },
      );

  String _quand(Fete f, DateTime d) {
    if (f == Fete.anniversaire && progres.naissance == null) return 'Choisissez le jour et le mois : ils restent dans cet appareil.';
    final j = f.prochaine(d);
    final (a, b) = f.periode(j.year);
    return a == b ? 'Le ${jourEcrit(j)}' : 'Du ${a.day == 1 ? '1er' : a.day}${a.month == b.month ? '' : ' ${_mois[a.month - 1]}'} au ${jourEcrit(b)}';
  }
}

/// Les boutons de la carte de fête sur l'accueil : son spectacle, sa carte à ouvrir, ou les objectifs de la saison.
List<Widget> actionsFete(BuildContext context, Progres progres, Fete f) => f == Fete.noel
    ? actionsNoel(context, progres)
    : [
        if (progres.carteFeteAOuvrir(f))
          GrosBouton(key: const Key('accueil-carte-fete'), texte: f == Fete.anniversaire ? 'Mes cadeaux !' : 'Ouvre ta carte !', sousTexte: 'Un cadeau de Riko', icone: Icons.card_giftcard_rounded, couleur: f.couleur, hauteur: 80, onTap: () => EcranTheme.ouvrir(context, progres, f))
        else
          GrosBouton(key: const Key('accueil-ouverture'), texte: f == Fete.anniversaire ? 'Revoir ma fête' : 'Revoir l\'ouverture', icone: Icons.play_circle_fill_rounded, couleur: f.couleur, hauteur: 62, onTap: () => EcranTheme.ouvrir(context, progres, f)),
      ];

/// Les boutons de la carte de Noël sur l'accueil : le spectacle, et la carte le jour J.
List<Widget> actionsNoel(BuildContext context, Progres progres) => [
      if (progres.carteNoelAOuvrir)
        GrosBouton(key: const Key('accueil-carte-noel'), texte: 'Ouvre ta carte de Noël !', sousTexte: 'Un cadeau de Riko', icone: Icons.card_giftcard_rounded, couleur: Couleurs.noel, hauteur: 80, onTap: () => EcranNoel.ouvrir(context, progres, depart: ActeNoel.carte)),
      GrosBouton(key: const Key('accueil-spectacle'), texte: 'Le spectacle de Noël', icone: Icons.music_note_rounded, couleur: const Color(0xFF1F7A45), hauteur: 62, onTap: () => EcranNoel.ouvrir(context, progres)),
    ];
