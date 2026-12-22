import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import '../widgets/communs.dart';
import 'onboarding.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/voix.dart';

/// Espace parents : mode d'emploi, règles d'or, lexique, confidentialité.
class Parents extends StatelessWidget {
  const Parents({super.key, required this.contenu, required this.progres});
  final Contenu contenu;
  final Progres progres;

  static const _couleurs = [Couleurs.orange, Couleurs.rouge, Couleurs.bleu, Couleurs.vert, Couleurs.violet];

  Future<void> _surnom(BuildContext context) async {
    final champ = TextEditingController(text: progres.surnom);
    final v = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Surnom de détective', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text("Un surnom, pas le vrai nom de l'enfant. Il reste sur cet appareil."),
          TextField(controller: champ, maxLength: 16, autofocus: true, textCapitalization: TextCapitalization.words),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Annuler')),
          FilledButton(onPressed: () => Navigator.of(context).pop(champ.text), child: const Text('Enregistrer')),
        ],
      ),
    );
    if (v != null) await progres.changerSurnom(v);
  }

  Future<void> _effacer(BuildContext context) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Effacer la progression ?', style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800)),
        content: const Text('Les étoiles et le surnom seront supprimés de cet appareil.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Annuler')),
          FilledButton(style: FilledButton.styleFrom(backgroundColor: Couleurs.rouge), onPressed: () => Navigator.of(context).pop(true), child: const Text('Effacer')),
        ],
      ),
    );
    if (ok ?? false) await progres.toutEffacer();
  }

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 24),
      children: [
        Text('Espace parents', style: t.headlineLarge),
        const Text("Un premier pas dans l'IA, main dans la main", style: TextStyle(fontWeight: FontWeight.w700, color: Couleurs.orange)),
        const SizedBox(height: 14),
        Carte(
          couleur: const Color(0xFFFBE1DE),
          bord: Couleurs.rouge,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('À lire avant de commencer', style: t.titleLarge!.copyWith(color: Couleurs.rouge)),
            const SizedBox(height: 6),
            const TexteRiche(
              "Cette application ne contient <b>aucune IA</b> et ne se connecte à aucun assistant. Les « phrases magiques » sont à taper <b>par l'adulte, sur son propre compte</b>, dans l'assistant de son choix, avec l'enfant à côté. Chaque assistant fixe un <b>âge minimum</b> dans ses conditions d'utilisation : vérifiez-le. L'enfant n'a besoin d'aucun compte.",
              style: TextStyle(fontSize: 15, height: 1.45, fontWeight: FontWeight.w600, color: Couleurs.encre),
            ),
          ]),
        ),
        const SizedBox(height: 18),
        Text("Les 5 règles d'or", style: t.headlineSmall),
        const SizedBox(height: 8),
        for (var i = 0; i < contenu.regles.length; i++) ...[
          Carte(
            padding: const EdgeInsets.all(12),
            child: Row(children: [
              CircleAvatar(backgroundColor: _couleurs[i % 5], child: Text('${i + 1}', style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 20))),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(contenu.regles[i].titre, style: t.titleMedium!.copyWith(color: _couleurs[i % 5])),
                  Text(contenu.regles[i].texte, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                ]),
              ),
            ]),
          ),
          const SizedBox(height: 8),
        ],
        const SizedBox(height: 10),
        Carte(
          padding: EdgeInsets.zero,
          child: Theme(
            data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
            child: ExpansionTile(
              leading: const Icon(Icons.menu_book_rounded, color: Couleurs.bleu),
              title: Text("Le petit dico de l'IA", style: t.titleLarge),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
              children: [
                for (final (mot, def) in contenu.lexique)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 5),
                    child: Align(alignment: Alignment.centerLeft, child: TexteRiche('<b>$mot</b> : $def', style: t.bodyMedium)),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 18),
        Text('Réglages', style: t.headlineSmall),
        const SizedBox(height: 8),
        Carte(
          padding: EdgeInsets.zero,
          child: Column(children: [
            ListenableBuilder(
              listenable: progres,
              builder: (context, _) => ListTile(
                leading: const Icon(Icons.badge_rounded, color: Couleurs.orange),
                title: const Text('Surnom de détective', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: Text(progres.surnom.isEmpty ? 'Aucun' : progres.surnom),
                trailing: const Icon(Icons.edit_rounded),
                onTap: () => _surnom(context),
              ),
            ),
            ListenableBuilder(
              listenable: progres,
              builder: (context, _) => SwitchListTile(
                key: const Key('musique'),
                secondary: const Icon(Icons.music_note_rounded, color: Couleurs.violet),
                title: const Text('Musique de fond', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Douce pendant les activités, différente selon les jeux. Elle baisse quand Renardeau parle.'),
                value: progres.musique,
                activeThumbColor: Couleurs.orange,
                onChanged: (v) async {
                  await progres.changerMusique(v);
                  v ? Musique.instance.jouer() : Musique.instance.arreter();
                },
              ),
            ),
            ListenableBuilder(
              listenable: progres,
              builder: (context, _) => SwitchListTile(
                secondary: const Icon(Icons.volume_up_rounded, color: Couleurs.bleu),
                title: const Text('Renardeau lit à voix haute', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text("Lecture automatique à l'ouverture d'une activité. Voix enregistrée dans l'application, sans Internet."),
                value: progres.lectureAuto,
                activeThumbColor: Couleurs.orange,
                onChanged: progres.changerLectureAuto,
              ),
            ),
            ListTile(
              key: const Key('revoir-tutoriel'),
              leading: const Icon(Icons.school_rounded, color: Couleurs.vert),
              title: const Text('Revoir le tutoriel', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: const Text("Renardeau se présente, puis remontre chaque bouton"),
              trailing: const Icon(Icons.play_arrow_rounded),
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
                builder: (context) => Parcours(
                  pages: pagesPresentation,
                  progres: progres,
                  onFini: () {
                    Navigator.of(context).pop();
                    progres.demanderVisite();
                  },
                ),
              )),
            ),
            ListTile(
              leading: const Icon(Icons.restart_alt_rounded, color: Couleurs.rouge),
              title: const Text('Effacer la progression', style: TextStyle(fontWeight: FontWeight.w800)),
              onTap: () => _effacer(context),
            ),
          ]),
        ),
        const SizedBox(height: 18),
        Carte(
          couleur: const Color(0xFFDDF3E6),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              const Icon(Icons.shield_rounded, color: Couleurs.sapin),
              const SizedBox(width: 8),
              Text('Confidentialité', style: t.titleLarge!.copyWith(color: Couleurs.sapin)),
            ]),
            const SizedBox(height: 6),
            const Text(
              "Aucun compte, aucune publicité, aucun traceur. L'application ne collecte aucune donnée : les étoiles et le surnom restent sur cet appareil. Pas de micro (Renardeau lit, il n'écoute jamais), pas d'appareil photo, pas de localisation. La lecture à voix haute utilise la voix déjà installée sur le téléphone. Une seule connexion à Internet : une vidéo de cours (environ 4 Mo) est téléchargée depuis le site de Renardeau quand on appuie dessus, puis gardée sur l'appareil pour être revue sans connexion. Comme pour toute page web, l'hébergeur du site voit alors l'adresse Internet de l'appareil.",
              style: TextStyle(fontSize: 14.5, height: 1.45, fontWeight: FontWeight.w600),
            ),
            TextButton.icon(
              onPressed: () => ouvrirSite(context, '$siteRenardeau/confidentialite'),
              icon: const Icon(Icons.open_in_new_rounded, size: 18),
              label: const Text('Politique de confidentialité'),
            ),
          ]),
        ),
        const SizedBox(height: 12),
        Carte(
          couleur: Couleurs.sapin,
          onTap: () => ouvrirSite(context, siteRenardeau),
          child: Row(children: [
            ClipOval(child: Container(color: Couleurs.orangeClair, child: const Renardeau('tete', hauteur: 56))),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('Les Ateliers de Renardeau', style: t.titleLarge!.copyWith(color: Colors.white)),
                const Text('Ateliers, stages et séances en ligne, du CP à la terminale.', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 13.5)),
              ]),
            ),
            const Icon(Icons.open_in_new_rounded, color: Colors.white),
          ]),
        ),
        const SizedBox(height: 14),
        const Center(child: Text('Renardeau · version 1.0.0', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700))),
      ],
    );
  }
}
