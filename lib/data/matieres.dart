import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'contenu.dart';

/// Une matière de l'application : un groupe de chapitres que Renardeau présente sur l'accueil.
class Matiere {
  const Matiere({required this.id, required this.court, required this.titre, required this.accroche, required this.presentation, required this.couleur, required this.clair, required this.pose, required this.icone, required this.premier, required this.dernier});
  final String id, court, titre, accroche, pose;

  /// Ce que dit Renardeau quand il présente la matière (lu avec la voix du téléphone).
  final String presentation;
  final Color couleur, clair;
  final IconData icone;

  /// Chapitres compris entre [premier] et [dernier] (inclus).
  final int premier, dernier;

  bool contient(Chapitre c) => c.n >= premier && c.n <= dernier;
  List<Chapitre> chapitres(Contenu contenu) => contenu.chapitres.where(contient).toList();
  List<Activite> activites(Contenu contenu) => contenu.activites.where((a) => a.chap >= premier && a.chap <= dernier).toList();

  /// L'illustration de vitrine : celle de la première leçon illustrée de la matière, s'il y en a une.
  String? vitrine(Contenu contenu) {
    for (final a in activites(contenu)) {
      if (a.image != null) return a.image;
    }
    return null;
  }
}

/// Les matières, dans l'ordre où Renardeau les présente. Les chapitres sont rangés par numéro.
const matieres = <Matiere>[
  Matiere(
    id: 'ia',
    court: 'I.A.',
    titre: "L'intelligence artificielle",
    accroche: 'Comprendre, parler, créer',
    presentation: "D'abord, l'intelligence artificielle : ce que c'est, comment lui parler, et comment s'en servir pour apprendre et créer, toujours avec un adulte.",
    couleur: Couleurs.orange,
    clair: Couleurs.orangeClair,
    pose: 'eleve-tablette',
    icone: Icons.smart_toy_rounded,
    premier: 1,
    dernier: 6,
  ),
  Matiere(
    id: 'monde',
    court: 'Monde',
    titre: 'Le monde et les élections',
    accroche: 'Voter, les pays, la Terre',
    presentation: 'Ensuite, le monde : comment on vote, les continents, les paysages, les drapeaux et les capitales.',
    couleur: Couleurs.bleu,
    clair: Color(0xFFDDE8F7),
    pose: 'cartable',
    icone: Icons.public_rounded,
    premier: 7,
    dernier: 8,
  ),
  Matiere(
    id: 'histoire',
    court: 'Histoire',
    titre: "L'histoire",
    accroche: 'Des premiers humains à aujourd\'hui',
    presentation: "Avec l'histoire, on remonte le temps : les premiers humains, les châteaux forts, la Révolution, jusqu'à aujourd'hui.",
    couleur: Couleurs.rouge,
    clair: Color(0xFFF7DEDA),
    pose: 'lecture',
    icone: Icons.castle_rounded,
    premier: 9,
    dernier: 15,
  ),
  Matiere(
    id: 'anglais',
    court: 'Anglais',
    titre: "L'anglais",
    accroche: 'Mes premiers mots, mes premières phrases',
    presentation: "En anglais, tu écoutes et tu répètes tes premiers mots. Hello ! On se présente, on parle de sa vie et du monde.",
    couleur: Couleurs.violet,
    clair: Color(0xFFEDE4FA),
    pose: 'applaudit',
    icone: Icons.translate_rounded,
    premier: 16,
    dernier: 20,
  ),
  Matiere(
    id: 'francais',
    court: 'Français',
    titre: 'Le français',
    accroche: 'Lire, écrire, inventer',
    presentation: 'En français, on apprend à lire et à écrire, puis à accorder les mots, à comprendre les textes et à inventer ses histoires.',
    couleur: Couleurs.sapin,
    clair: Color(0xFFDDF3E6),
    pose: 'dictee',
    icone: Icons.menu_book_rounded,
    premier: 21,
    dernier: 25,
  ),
  Matiere(
    id: 'maths',
    court: 'Maths',
    titre: 'Les mathématiques',
    accroche: 'Du CP au CM2',
    presentation: 'Et les mathématiques, du CP au CM2 : compter, calculer, les fractions, la géométrie, les mesures… avec les animaux de la forêt !',
    couleur: Color(0xFF2E8B57),
    clair: Color(0xFFE2F4E9),
    pose: 'tableau',
    icone: Icons.calculate_rounded,
    premier: 26,
    dernier: 35,
  ),
];

/// La matière d'un chapitre (la dernière dont le chapitre fait partie), ou null.
Matiere? matiereDe(Chapitre c) {
  for (final m in matieres) {
    if (m.contient(c)) return m;
  }
  return null;
}
