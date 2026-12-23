import 'package:flutter/material.dart';

import '../app/theme.dart';
import 'contenu.dart';

/// Une matière de l'application : un groupe de chapitres que Renardeau présente sur l'accueil.
class Matiere {
  const Matiere({required this.id, required this.court, required this.titre, required this.accroche, required this.presentation, required this.couleur, required this.clair, required this.pose, required this.icone, required this.premier, required this.dernier});
  final String id, court, titre, accroche, pose;

  /// Ce que dit Renardeau quand il présente la matière (enregistré : `presente-<id>` dans assets/voix/).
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

/// Les matières, dans l'ordre où Renardeau les présente (l'I.A. en dernier : ses cours sont pour la sixième). Les chapitres sont rangés par numéro.
const matieres = <Matiere>[
  Matiere(
    id: 'monde',
    court: 'Monde',
    titre: 'Le monde et les élections',
    accroche: 'Voter, les pays, la Terre',
    presentation: 'Le monde : comment on vote, les continents, les paysages, les drapeaux et les capitales.',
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
  Matiere(
    id: 'espagnol',
    court: 'Espagnol',
    titre: "L'espagnol",
    accroche: '¡Hola! Mes premiers mots',
    presentation: "¡Hola! En espagnol, tu apprends à te présenter, à compter, à parler de ta famille et à découvrir les pays où l'on parle espagnol.",
    couleur: Couleurs.rouge,
    clair: Color(0xFFF7DEDA),
    pose: 'applaudit',
    icone: Icons.record_voice_over_rounded,
    premier: 36,
    dernier: 39,
  ),
  Matiere(
    id: 'biologie',
    court: 'Vivant',
    titre: 'Le vivant (biologie)',
    accroche: 'Animaux, plantes et mon corps',
    presentation: "Avec le vivant, on découvre les plantes, les animaux, ton corps et ta santé, et comment tous les êtres vivants dépendent les uns des autres.",
    couleur: Couleurs.vert,
    clair: Color(0xFFE2F4E9),
    pose: 'reflechit',
    icone: Icons.eco_rounded,
    premier: 40,
    dernier: 43,
  ),
  Matiere(
    id: 'chimie',
    court: 'Matière',
    titre: 'La matière (chimie)',
    accroche: "Solide, liquide, gaz et l'eau",
    presentation: "En chimie, on observe la matière : solide, liquide ou gaz, les mélanges, l'eau qui gèle ou qui bout, et les bons gestes de sécurité.",
    couleur: Couleurs.bleu,
    clair: Color(0xFFDDE8F7),
    pose: 'tableau',
    icone: Icons.science_rounded,
    premier: 44,
    dernier: 47,
  ),
  Matiere(
    id: 'emc',
    court: 'Civique',
    titre: 'Vivre ensemble (EMC)',
    accroche: 'Émotions, règles et République',
    presentation: "En éducation civique, on apprend à vivre ensemble : comprendre ses émotions, respecter les règles, connaître la République, voter et coopérer.",
    couleur: Couleurs.violet,
    clair: Color(0xFFEDE4FA),
    pose: 'famille',
    icone: Icons.diversity_3_rounded,
    premier: 48,
    dernier: 51,
  ),
  Matiere(
    id: 'art',
    court: 'Art',
    titre: "L'art",
    accroche: 'Couleurs, artistes et musique',
    presentation: "En art, on joue avec les couleurs et les formes, on découvre les grands artistes, les instruments de musique et l'histoire des arts.",
    couleur: Color(0xFFB27800),
    clair: Color(0xFFFFF0C2),
    pose: 'lecture',
    icone: Icons.palette_rounded,
    premier: 52,
    dernier: 55,
  ),
  Matiere(
    id: 'techno',
    court: 'Techno',
    titre: 'La technologie',
    accroche: 'Objets, électricité et robots',
    presentation: "En technologie, on comprend les objets, on allume une ampoule, on fait tourner des engrenages et on programme un robot.",
    couleur: Couleurs.sapin,
    clair: Color(0xFFDDF3E6),
    pose: 'eleve-tablette',
    icone: Icons.precision_manufacturing_rounded,
    premier: 56,
    dernier: 59,
  ),
  Matiere(
    id: 'geographie',
    court: 'Géo',
    titre: 'La géographie',
    accroche: 'Se repérer, habiter, voyager',
    presentation: "En géographie, on lit un plan, on découvre où vivent les êtres humains, comment on habite et on travaille en France, et comment le monde est relié.",
    couleur: Color(0xFF0E7490),
    clair: Color(0xFFDBF1F6),
    pose: 'cartable',
    icone: Icons.map_rounded,
    premier: 60,
    dernier: 63,
  ),
  Matiere(
    id: 'terre',
    court: 'Espace',
    titre: "La Terre et l'espace",
    accroche: 'Ciel, ombres, planètes et volcans',
    presentation: "On observe le Soleil, la Lune et les étoiles, on fabrique des ombres, on voyage parmi les planètes et on découvre les volcans et la météo.",
    couleur: Color(0xFF4338CA),
    clair: Color(0xFFE4E3FB),
    pose: 'reflechit',
    icone: Icons.rocket_launch_rounded,
    premier: 64,
    dernier: 67,
  ),
  Matiere(
    id: 'sport',
    court: 'Sport',
    titre: 'Le sport et le corps',
    accroche: 'Bouger, jouer et prendre soin de soi',
    presentation: "On bouge avec un adulte : courir, sauter, garder l'équilibre, jouer en équipe, et on découvre comment le cœur, les sens et le cerveau nous font avancer.",
    couleur: Color(0xFFBE185D),
    clair: Color(0xFFFBE1EC),
    pose: 'applaudit',
    icone: Icons.sports_soccer_rounded,
    premier: 68,
    dernier: 69,
  ),
  Matiere(
    id: 'logique',
    court: "Logique",
    titre: "Logique et échecs",
    accroche: "Règles, indices et échecs",
    presentation: "Voici la classe de logique : on y cherche des règles et on découvre les échecs.",
    couleur: Color(0xFF6D28D9),
    clair: Color(0xFFECE4FC),
    pose: 'reflechit',
    icone: Icons.extension_rounded,
    premier: 70,
    dernier: 71,
  ),
  Matiere(
    id: 'apprendre',
    court: "Apprendre",
    titre: "Apprendre à apprendre",
    accroche: "Se concentrer et s'organiser",
    presentation: "Voici la classe pour apprendre à apprendre : on y découvre comment le cerveau retient.",
    couleur: Color(0xFF0F766E),
    clair: Color(0xFFD9F2EE),
    pose: 'eleve-livre',
    icone: Icons.psychology_rounded,
    premier: 72,
    dernier: 73,
  ),
  Matiere(
    id: 'securite',
    court: "Sécurité",
    titre: "La sécurité",
    accroche: "Dehors et à la maison",
    presentation: "Voici la classe de la sécurité : on y apprend les bons réflexes, avec un adulte.",
    couleur: Color(0xFFC2410C),
    clair: Color(0xFFFCE5D8),
    pose: 'eleve-marche',
    icone: Icons.health_and_safety_rounded,
    premier: 74,
    dernier: 75,
  ),
  Matiere(
    id: 'argent',
    court: "Argent",
    titre: "L'argent",
    accroche: "Besoins, prix et épargne",
    presentation: "Voici la classe de l'argent : besoins, envies, prix et petites économies.",
    couleur: Color(0xFFA16207),
    clair: Color(0xFFFAEFD0),
    pose: 'eleve-tablette',
    icone: Icons.savings_rounded,
    premier: 76,
    dernier: 77,
  ),
  Matiere(
    id: 'cuisine',
    court: "Cuisine",
    titre: "La cuisine et le goût",
    accroche: "Goûts, saisons et recettes",
    presentation: "Voici la classe de cuisine : on y découvre les goûts et les recettes, avec un adulte.",
    couleur: Color(0xFFB91C1C),
    clair: Color(0xFFFBE0DE),
    pose: 'applaudit',
    icone: Icons.restaurant_rounded,
    premier: 78,
    dernier: 79,
  ),
  Matiere(
    id: 'contes',
    court: "Contes",
    titre: "Contes, mythes et métiers",
    accroche: "Il était une fois…",
    presentation: "Voici la classe des contes : il était une fois des héros, des fables et des métiers.",
    couleur: Color(0xFF1D4ED8),
    clair: Color(0xFFDEE7FC),
    pose: 'lecture',
    icone: Icons.auto_stories_rounded,
    premier: 80,
    dernier: 81,
  ),
  Matiere(
    id: 'ia',
    court: 'I.A.',
    titre: "L'intelligence artificielle",
    accroche: 'En sixième, avec un adulte',
    presentation: "L'intelligence artificielle : ce que c'est, comment lui parler, et comment s'en servir pour apprendre et créer, toujours avec un adulte.",
    couleur: Couleurs.orange,
    clair: Couleurs.orangeClair,
    pose: 'eleve-tablette',
    icone: Icons.smart_toy_rounded,
    premier: 1,
    dernier: 6,
  ),
];

/// La matière d'un chapitre (la dernière dont le chapitre fait partie), ou null.
Matiere? matiereDe(Chapitre c) {
  for (final m in matieres) {
    if (m.contient(c)) return m;
  }
  return null;
}
