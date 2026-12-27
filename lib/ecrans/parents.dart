import 'package:flutter/material.dart';

import '../app/rappels.dart';
import '../app/tablette.dart';
import '../app/theme.dart';
import '../app/version.dart';
import '../data/boutique.dart';
import 'boutique.dart';
import '../data/contenu.dart';
import '../data/controle_parental.dart';
import '../data/profils.dart';
import '../data/progres.dart';
import '../jeux/catalogue.dart';
import '../widgets/communs.dart';
import 'album.dart';
import 'bilan.dart';
import 'carnets.dart';
import 'controle_parental.dart';
import 'enfants.dart';
import 'cahier.dart';
import 'fetes.dart';
import 'onboarding.dart';
import 'reseaux.dart';
import 'telechargements.dart';
import '../widgets/porte_parentale.dart';
import '../widgets/saisie_code.dart';
import '../widgets/voix.dart';
import '../data/personnages.dart';
import 'personnages.dart';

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
        title: const Text(
          'Surnom de détective',
          style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("Un surnom, pas le vrai nom de l'enfant. Il reste sur cet appareil."),
            TextField(controller: champ, maxLength: 16, autofocus: true, textCapitalization: TextCapitalization.words),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Annuler')),
          FilledButton(onPressed: () => Navigator.of(context).pop(champ.text), child: const Text('Enregistrer')),
        ],
      ),
    );
    if (v != null) await progres.changerSurnom(v);
  }

  /// L'état du contrôle parental, en une phrase. Une demande de nouveau code se voit ici.
  String _controle() {
    final c = ControleParental(progres);
    if (c.reinitialisation != null) return 'Un nouveau code parent a été demandé. Pas vous ? Tapez l\'ancien code pour annuler.';
    if (!c.codeDefini) return 'Choisissez un code, puis une limite par jour';
    return c.limiteMinutes == 0 ? 'Code activé, sans limite' : 'Code activé, ${c.limiteMinutes} min par jour';
  }

  Future<void> _effacer(BuildContext context) async {
    if (ControleParental(progres).codeDefini && (!await demanderCode(context, progres, raison: 'Pour effacer la progression') || !context.mounted)) return;
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text(
          'Effacer la progression ?',
          style: TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800),
        ),
        content: const Text('Les étoiles et le surnom seront supprimés de cet appareil.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Annuler')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Couleurs.rouge),
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Effacer'),
          ),
        ],
      ),
    );
    if (ok ?? false) await progres.toutEffacer();
  }

  static const version = Version.nom;

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: progres, builder: _page);

  Widget _page(BuildContext context, Widget? _) {
    final t = Theme.of(context).textTheme;
    final lecons = contenu.activites.where((a) => progres.faite(a.num)).length;
    final etoiles = contenu.activites.fold(0, (n, a) => n + progres.etoiles(a.num));
    final jeuxGagnes = jeux.where((j) => progres.etoilesJeu(j.id) > 0).length;
    return Colonne(child: ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
      children: [
        // En-tête : Renardeau en famille et le tableau de bord de l'enfant.
        Container(
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Couleurs.sapin, Color(0xFF2E7D5B)], begin: Alignment.topLeft, end: Alignment.bottomRight),
            borderRadius: BorderRadius.circular(26),
          ),
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Espace parents', style: t.headlineLarge!.copyWith(color: Colors.white)),
                        Text(
                          progres.surnom.isEmpty
                              ? "Suivez les progrès de votre enfant, main dans la main."
                              : 'Les progrès de ${progres.surnom}, main dans la main.',
                          style: const TextStyle(color: Color(0xFFDDF3E6), fontWeight: FontWeight.w700, height: 1.3),
                        ),
                      ],
                    ),
                  ),
                  const Renardeau('famille', hauteur: 92),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _Chiffre(icone: Icons.menu_book_rounded, valeur: '$lecons', libelle: 'leçons faites', couleur: Couleurs.bleu),
                  const SizedBox(width: 8),
                  _Chiffre(icone: Icons.star_rounded, valeur: '$etoiles', libelle: 'étoiles', couleur: Couleurs.or),
                  const SizedBox(width: 8),
                  _Chiffre(icone: Icons.sports_esports_rounded, valeur: '$jeuxGagnes', libelle: 'jeux réussis', couleur: Couleurs.violet),
                ],
              ),
              const SizedBox(height: 10),
              _Semaine(progres: progres),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Carte(
          couleur: const Color(0xFFFBE1DE),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.info_rounded, color: Couleurs.rouge, size: 28),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('À lire avant de commencer', style: t.titleMedium!.copyWith(color: Couleurs.rouge)),
                    const SizedBox(height: 4),
                    const TexteRiche(
                      "Cette application ne contient <b>aucune IA</b> et ne se connecte à aucun assistant. Les « phrases magiques » sont à taper <b>par l'adulte, sur son propre compte</b>, dans l'assistant de son choix, avec l'enfant à côté. Chaque assistant fixe un <b>âge minimum</b> dans ses conditions d'utilisation : vérifiez-le. L'enfant n'a besoin d'aucun compte.",
                      style: TextStyle(fontSize: 14, height: 1.45, fontWeight: FontWeight.w600, color: Couleurs.encre),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        _Titre('Ma famille', Icons.family_restroom_rounded),
        Carte(
          padding: EdgeInsets.zero,
          child: Column(children: [
          if (!Version.horsLigne) ...[
            ListTile(
              key: const Key('reseaux'),
              leading: const _Pastille(Icons.play_circle_rounded, Couleurs.rouge),
              title: const Text('Nos réseaux et nos vidéos', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: const Text('Un sujet chaque jour à 7 h, sur TikTok, YouTube, Instagram et Facebook'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => EcranReseaux(progres: progres))),
            ),
            const Divider(height: 1, indent: 72),
          ],
          ListTile(
            key: const Key('bilan'),
            leading: const _Pastille(Icons.insights_rounded, Couleurs.violet),
            title: const Text('Bilan de la semaine', style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle: const Text('Ce qui est fait, ce qui est retenu, et une idée à faire ensemble'),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => EcranBilan(contenu: contenu, progres: progres))),
          ),
          const Divider(height: 1, indent: 72),
          ListTile(
            key: const Key('album-parents'),
            leading: const _Pastille(Icons.print_rounded, Couleurs.orange),
            title: const Text('Cartes et diplômes', style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle: const Text('À télécharger ou à imprimer, recto verso'),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => EcranAlbum(contenu: contenu, progres: progres))),
          ),
          const Divider(height: 1, indent: 72),
          ListTile(
            key: const Key('carnets'),
            leading: const _Pastille(Icons.auto_stories_rounded, Couleurs.sapin),
            title: const Text('Mes livres', style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle: const Text('Les carnets, les cartes et les diplômes à imprimer'),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => EcranCarnets(contenu: contenu, progres: progres))),
          ),
          const Divider(height: 1, indent: 72),
          ListTile(
            key: const Key('enfants'),
            leading: const _Pastille(Icons.groups_rounded, Couleurs.bleu),
            title: const Text('Mes enfants et leur classe', style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle: Text(progres.profils.length == 1 && progres.niveauScolaire == null ? 'Choisissez la classe, ajoutez un frère ou une sœur' : progres.profils.map((p) => p.niveau == null ? p.nom : '${p.nom} (${p.niveau!.libelle})').join(', ')),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () async {
              if (!await accordAdulte(context, progres, raison: 'Les enfants sont gérés par un adulte.') || !context.mounted) return;
              await Navigator.of(context).push(MaterialPageRoute<void>(builder: (context) => EcranEnfants(contenu: contenu, progres: progres)));
            },
          ),
          const Divider(height: 1, indent: 72),
          if (!progres.accesComplet) ...[
            ListTile(
              key: const Key('classes-a-debloquer'),
              leading: const _Pastille(Icons.lock_open_rounded, Couleurs.violet),
              title: const Text('Classes et enfants à ajouter', style: TextStyle(fontWeight: FontWeight.w800)),
              subtitle: Text('Ouvertes : ${[for (final n in NiveauScolaire.values) if (progres.classeOuverte(n)) n.libelle].join(', ')}'),
              trailing: const Icon(Icons.chevron_right_rounded),
              onTap: () async {
                if (!await accordAdulte(context, progres, raison: 'Les classes sont choisies par un adulte.') || !context.mounted) return;
                await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranBoutique(contenu: contenu, progres: progres)));
              },
            ),
            const Divider(height: 1, indent: 72),
          ],
          ListTile(
            key: const Key('controle-parental'),
            leading: const _Pastille(Icons.timer_rounded, Couleurs.sapin),
            title: const Text('Temps et code parent', style: TextStyle(fontWeight: FontWeight.w800)),
            subtitle: Text(_controle()),
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () => Navigator.of(context).push(
              MaterialPageRoute<void>(builder: (context) => ControleParentalEcran(progres: progres)),
            ),
          ),
          ]),
        ),
        _Titre('Réglages', Icons.tune_rounded),
        Carte(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              ListTile(
                leading: const _Pastille(Icons.badge_rounded, Couleurs.orange),
                title: const Text('Surnom de détective', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: Text(progres.surnom.isEmpty ? 'Aucun' : progres.surnom),
                trailing: const Icon(Icons.edit_rounded),
                onTap: () => _surnom(context),
              ),
              const Divider(height: 1, indent: 72),
              ListTile(
                key: const Key('personnage'),
                leading: const _Pastille(Icons.face_rounded, Couleurs.sapin),
                title: const Text('Personnage et profs', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: Text('${Equipe.de(Equipe.guide.value).nom} accompagne votre enfant'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () => EcranPersonnages.ouvrir(context, progres),
              ),
              const Divider(height: 1, indent: 72),
              ListTile(
                key: const Key('jours-de-fete'),
                leading: const _Pastille(Icons.celebration_rounded, Couleurs.noel),
                title: const Text('Les jours de fête', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Noël, Pâques, la rentrée… l\'application se déguise'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranFetes(contenu: contenu, progres: progres))),
              ),
              const Divider(height: 1, indent: 72),
              ListTile(
                key: const Key('cahier-des-parents'),
                leading: const _Pastille(Icons.menu_book_rounded, Couleurs.sapin),
                title: const Text('Le cahier des parents', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Les vacances d\'été : les résultats, le programme, toutes les réponses'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () => EcranCahier.ouvrir(context, progres, progres.niveauScolaire ?? NiveauScolaire.cp, parents: true),
              ),
              const Divider(height: 1, indent: 72),
              SwitchListTile(
                key: const Key('rappel-defi'),
                secondary: const _Pastille(Icons.notifications_active_rounded, Couleurs.orange),
                title: const Text('Rappel du défi à 17\u00a0h', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('« 1 jour, 1 leçon, 1 jeu » : Riko le rappelle chaque jour. Programmé dans le téléphone, sans Internet.'),
                value: progres.rappelDefi,
                activeThumbColor: Couleurs.orange,
                onChanged: (v) async {
                  if (v) {
                    if (!await porteParentale(context) || !await Rappels.autoriser()) return;
                  }
                  await progres.changerRappelDefi(v);
                  await Rappels.planifier(contenu, progres);
                },
              ),
              const Divider(height: 1, indent: 72),
              SwitchListTile(
                key: const Key('musique'),
                secondary: const _Pastille(Icons.music_note_rounded, Couleurs.violet),
                title: const Text('Musique de fond', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Douce pendant les activités, différente selon les jeux. Elle baisse quand Riko parle.'),
                value: progres.musique,
                activeThumbColor: Couleurs.orange,
                onChanged: (v) async {
                  await progres.changerMusique(v);
                  v ? Musique.instance.jouer() : Musique.instance.arreter();
                },
              ),
              const Divider(height: 1, indent: 72),
              SwitchListTile(
                secondary: const _Pastille(Icons.volume_up_rounded, Couleurs.bleu),
                title: const Text('Riko lit à voix haute', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text("Lecture automatique à l'ouverture d'une activité. Voix enregistrée dans l'application, sans Internet."),
                value: progres.lectureAuto,
                activeThumbColor: Couleurs.orange,
                onChanged: progres.changerLectureAuto,
              ),
              const Divider(height: 1, indent: 72),
              ListTile(
                key: const Key('telechargements-videos'),
                leading: const _Pastille(Icons.offline_pin_rounded, Couleurs.bleu),
                title: const Text('Vidéos hors connexion', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Packs par classe, place occupée et cache vidéo'),
                trailing: const Icon(Icons.chevron_right_rounded),
                onTap: () async {
                  if (!await accordAdulte(context, progres, raison: 'Les téléchargements et le stockage sont gérés par un adulte.') || !context.mounted) return;
                  await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => EcranTelechargements(contenu: contenu, progres: progres)));
                },
              ),
              const Divider(height: 1, indent: 72),
              ListTile(
                key: const Key('revoir-tutoriel'),
                leading: const _Pastille(Icons.school_rounded, Couleurs.vert),
                title: const Text('Revoir le tutoriel', style: TextStyle(fontWeight: FontWeight.w800)),
                subtitle: const Text('Riko se présente, puis remontre chaque bouton'),
                trailing: const Icon(Icons.play_arrow_rounded),
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (context) => Parcours(
                      pages: pagesAccueil,
                      progres: progres,
                      onFini: () {
                        Navigator.of(context).pop();
                        progres.demanderVisite();
                      },
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
        _Titre("Les 5 règles d'or", Icons.workspace_premium_rounded),
        Carte(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Column(
            children: [
              for (var i = 0; i < contenu.regles.length; i++) ...[
                if (i > 0) const Divider(height: 1, indent: 64),
                Padding(
                  padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      CircleAvatar(
                        radius: 18,
                        backgroundColor: _couleurs[i % 5],
                        child: Text(
                          '${i + 1}',
                          style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, color: Colors.white, fontSize: 18),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(contenu.regles[i].titre, style: t.titleMedium!.copyWith(color: _couleurs[i % 5])),
                            Text(contenu.regles[i].texte, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        _Repli(
          icone: Icons.menu_book_rounded,
          couleur: Couleurs.bleu,
          titre: "Le petit dico de l'IA",
          enfants: [
            for (final (mot, def) in contenu.lexique)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 5),
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: TexteRiche('<b>$mot</b> : $def', style: t.bodyMedium),
                ),
              ),
          ],
        ),
        const SizedBox(height: 12),
        Carte(
          couleur: const Color(0xFFDDF3E6),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.shield_rounded, color: Couleurs.sapin),
                  const SizedBox(width: 8),
                  Text('Confidentialité', style: t.titleLarge!.copyWith(color: Couleurs.sapin)),
                ],
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  for (final m in ['Aucun compte', 'Aucune publicité', 'Aucun traceur', 'Sans micro'])
                    Chip(
                      label: Text(
                        m,
                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12.5, color: Couleurs.sapin),
                      ),
                      avatar: const Icon(Icons.check_rounded, size: 16, color: Couleurs.sapin),
                      backgroundColor: Colors.white,
                      side: BorderSide.none,
                      visualDensity: VisualDensity.compact,
                    ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        _Repli(
          cle: 'politique',
          icone: Icons.policy_rounded,
          couleur: Couleurs.sapin,
          titre: 'Politique de confidentialité',
          enfants: [
            for (final (titre, texte) in politique)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      titre,
                      style: const TextStyle(fontWeight: FontWeight.w800, color: Couleurs.sapin),
                    ),
                    Text(texte, style: const TextStyle(fontSize: 14, height: 1.4, fontWeight: FontWeight.w600)),
                  ],
                ),
              ),
          ],
        ),
        const SizedBox(height: 18),
        Carte(
          padding: EdgeInsets.zero,
          bord: const Color(0xFFF3C9C4),
          child: ListTile(
            leading: const _Pastille(Icons.restart_alt_rounded, Couleurs.rouge),
            title: const Text(
              'Effacer la progression',
              style: TextStyle(fontWeight: FontWeight.w800, color: Couleurs.rouge),
            ),
            subtitle: const Text('Étoiles, défis, révisions et surnom de l\'enfant qui joue'),
            onTap: () => _effacer(context),
          ),
        ),
        const SizedBox(height: 16),
        const Center(
          child: Text('L\'école de Riko · version $version · sans abonnement ni publicité', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700)),
        ),
      ],
    ));
  }

  /// La politique de confidentialité, lisible dans l'application (sans lien).
  static final politique = [
    (
      'Ce que l\'application garde',
      'Les étoiles, les défis du jour, les questions à revoir, le temps passé, les réglages et les surnoms choisis restent sur ce téléphone. Rien n\'est envoyé : il n\'y a ni compte, ni serveur, ni nuage.',
    ),
    (
      'Ce que l\'application n\'utilise pas',
      'Pas de micro, pas d\'appareil photo, pas de localisation, pas de contacts, aucune publicité ni outil de mesure d\'audience.',
    ),
    (
      'Notifications',
      'Le rappel du défi de 17 h est programmé dans le téléphone, uniquement si un adulte l\'active. Il se coupe ici ou dans les réglages du téléphone.',
    ),
    (
      'Voix et jeux',
      'La voix de Riko et les jeux 3D sont enregistrés dans l\'application. Les jeux passent par un petit serveur interne au téléphone, jamais par Internet.',
    ),
    (
      'Récré à deux téléphones',
      'Après une question réservée aux parents, deux téléphones du même Wi-Fi peuvent jouer ensemble avec un code. Ils se parlent directement, sans Internet ni compte, et s\'échangent seulement l\'élève choisi, ses vêtements, les coups du jeu et des mots tout faits. Rien n\'est gardé.',
    ),
    (
      'Emporter son avatar',
      'La carte et le fichier 3D de l\'avatar ne sortent de l\'application que si un adulte répond à la question, puis choisit où les envoyer. Ils ne portent ni prénom ni information sur l\'enfant.',
    ),
    Version.horsLigne
        ? ('Vidéos de cours', 'Les vidéos de cours sont dans l\'application. Elle ne se connecte jamais à Internet.')
        : (
              'Vidéos de cours',
              'Les seules connexions à Internet : une vidéo (environ 4 Mo, 40 Mo pour un épisode de la série) est téléchargée depuis GitHub ou depuis notre site quand on appuie dessus, puis gardée sur le téléphone pour être revue sans connexion ; un livre de la bibliothèque (environ 1 Mo) est téléchargé depuis GitHub quand on l\'ouvre ; la page des histoires lit sur notre site la liste des épisodes ; la page « Riko chaque jour » y lit les sujets déjà ouverts, avec leurs images et leurs vidéos. Comme pour toute page web, l\'hébergeur voit alors l\'adresse Internet de l\'appareil.',
            ),
    if (!Version.horsLigne)
      (
        'Liens vers l\'extérieur',
        'Les boutons vers TikTok, YouTube, Instagram, Facebook et le magasin ouvrent une autre application, seulement après une question réservée aux adultes. Ces services ont leurs propres règles et leur âge minimum. Aucun de leurs outils n\'est dans l\'application.',
      ),
    ('Achats', 'L\'application comprend une première classe. Une autre classe, ou un enfant de plus, se paie une seule fois, sans abonnement, après une question réservée aux adultes. Google Play gère le paiement et garde la liste des achats : l\'application ne voit aucune donnée bancaire. Une application achetée avant les classes à débloquer reste complète.'),
    ('Effacer ses données', '« Effacer la progression » ci-dessous supprime tout. Désinstaller l\'application efface aussi toutes ses données.'),
  ];
}

class _Titre extends StatelessWidget {
  const _Titre(this.texte, this.icone);
  final String texte;
  final IconData icone;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(4, 20, 4, 8),
    child: Row(
      children: [
        Icon(icone, color: Couleurs.orange),
        const SizedBox(width: 8),
        Flexible(child: Text(texte, style: Theme.of(context).textTheme.headlineSmall)),
      ],
    ),
  );
}

class _Pastille extends StatelessWidget {
  const _Pastille(this.icone, this.couleur);
  final IconData icone;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Container(
    width: 40,
    height: 40,
    decoration: BoxDecoration(color: couleur.withValues(alpha: .14), borderRadius: BorderRadius.circular(12)),
    child: Icon(icone, color: couleur),
  );
}

class _Chiffre extends StatelessWidget {
  const _Chiffre({required this.icone, required this.valeur, required this.libelle, required this.couleur});
  final IconData icone;
  final String valeur, libelle;
  final Color couleur;
  @override
  Widget build(BuildContext context) => Expanded(
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(18)),
      child: Column(
        children: [
          Icon(icone, color: couleur, size: 24),
          Text(
            valeur,
            style: const TextStyle(fontFamily: 'Baloo2', fontWeight: FontWeight.w800, fontSize: 24, height: 1.1),
          ),
          Text(
            libelle,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
          ),
        ],
      ),
    ),
  );
}

/// Les sept derniers jours du défi : une flamme par défi réussi.
class _Semaine extends StatelessWidget {
  const _Semaine({required this.progres});
  final Progres progres;
  static const _jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  @override
  Widget build(BuildContext context) {
    final aujourdhui = Progres.maintenant();
    final reussis = progres.joursDefis;
    final n = progres.serieDefis;
    return Container(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
      decoration: BoxDecoration(color: Colors.white.withValues(alpha: .12), borderRadius: BorderRadius.circular(18)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            n == 0 ? 'Défis du jour : la série commence aujourd\'hui !' : 'Défis du jour : $n jour${n > 1 ? 's' : ''} de suite',
            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              for (var i = 6; i >= 0; i--)
                () {
                  final d = DateTime(aujourdhui.year, aujourdhui.month, aujourdhui.day - i);
                  final ok = reussis.contains(Progres.cleJour(d));
                  return Column(
                    children: [
                      CircleAvatar(
                        radius: 17,
                        backgroundColor: ok ? Couleurs.orange : Colors.white.withValues(alpha: i == 0 ? .35 : .18),
                        child: Icon(ok ? Icons.local_fire_department_rounded : Icons.circle_outlined, size: ok ? 20 : 12, color: Colors.white),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        _jours[d.weekday - 1],
                        style: TextStyle(color: Colors.white, fontWeight: i == 0 ? FontWeight.w900 : FontWeight.w600, fontSize: 12),
                      ),
                    ],
                  );
                }(),
            ],
          ),
        ],
      ),
    );
  }
}

class _Repli extends StatelessWidget {
  const _Repli({required this.icone, required this.couleur, required this.titre, required this.enfants, this.cle});
  final IconData icone;
  final Color couleur;
  final String titre;
  final List<Widget> enfants;
  final String? cle;
  @override
  Widget build(BuildContext context) => Carte(
    padding: EdgeInsets.zero,
    child: Theme(
      data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
      child: ExpansionTile(
        key: cle == null ? null : Key(cle!),
        leading: _Pastille(icone, couleur),
        title: Text(titre, style: Theme.of(context).textTheme.titleMedium),
        childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
        children: enfants,
      ),
    ),
  );
}
