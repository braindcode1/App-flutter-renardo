import 'package:flutter/material.dart';

import '../app/theme.dart';
import '../data/contenu.dart';
import '../data/progres.dart';
import 'catalogue.dart';

/// Une île du circuit des jeux : une grande famille de jeux, reconnue d'après l'activité qui ouvre chaque jeu.
class Ile {
  const Ile(this.id, this.matiere, this.nom, this.couleur, this.icone);

  /// Nom du modèle 3D attendu : `assets/3d/circuit/ile-<id>.glb` (repli dessiné en code dans la scène).
  final String id;
  final String matiere, nom;
  final Color couleur;
  final IconData icone;
}

/// Les îles, dans l'ordre du circuit (une île sans jeu n'est pas dessinée).
const iles = <Ile>[
  Ile('foret', 'ia', "L'île de l'I.A.", Couleurs.orange, Icons.smart_toy_rounded),
  Ile('ville', 'citoyennete', "L'île de la ville", Couleurs.bleu, Icons.account_balance_rounded),
  Ile('monde', 'monde', "L'île du monde", Couleurs.vert, Icons.public_rounded),
  Ile('temps', 'temps', "L'île du temps", Couleurs.sapin, Icons.hourglass_top_rounded),
  Ile('chateau', 'histoire', "L'île de l'histoire", Couleurs.rouge, Icons.castle_rounded),
  Ile('londres-imaginaire', 'anglais', "L'île de l'anglais", Couleurs.violet, Icons.hearing_rounded),
  Ile('bibliotheque', 'francais', "L'île du français", Color(0xFFC2410C), Icons.menu_book_rounded),
  Ile('geometrie', 'maths', "L'île des maths", Couleurs.bleu, Icons.category_rounded),
  Ile('espagnol', 'espagnol', "L'île de l'espagnol", Couleurs.orange, Icons.translate_rounded),
  Ile('vivant', 'biologie', "L'île du vivant", Couleurs.vert, Icons.eco_rounded),
  Ile('laboratoire', 'chimie', "L'île du laboratoire", Couleurs.bleu, Icons.science_rounded),
  Ile('republique', 'emc', "L'île du vivre-ensemble", Couleurs.rouge, Icons.diversity_3_rounded),
  Ile('arts', 'art', "L'île des arts", Couleurs.violet, Icons.palette_rounded),
  Ile('techno', 'techno', "L'île de la technologie", Couleurs.sapin, Icons.settings_rounded),
  Ile('geographie', 'geographie', "L'île de la géographie", Color(0xFF0E7490), Icons.map_rounded),
  Ile('espace', 'terre', "L'île de la Terre et de l'espace", Color(0xFF4338CA), Icons.rocket_launch_rounded),
  Ile('stade', 'sport', "L'île du sport", Color(0xFFBE185D), Icons.sports_soccer_rounded),
  Ile('logique', 'logique', "L'île de la logique", Color(0xFF6D28D9), Icons.extension_rounded),
  Ile('apprendre', 'apprendre', "L'île pour apprendre", Color(0xFF0F766E), Icons.psychology_rounded),
  Ile('securite', 'securite', "L'île de la sécurité", Color(0xFFC2410C), Icons.health_and_safety_rounded),
  Ile('argent', 'argent', "L'île de l'argent", Color(0xFFA16207), Icons.savings_rounded),
  Ile('cuisine', 'cuisine', "L'île de la cuisine", Color(0xFFB91C1C), Icons.restaurant_rounded),
  Ile('contes', 'contes', "L'île des contes", Color(0xFF1D4ED8), Icons.auto_stories_rounded),
  Ile('atelier', 'libre', "L'atelier", Couleurs.encre, Icons.construction_rounded),
];

/// Matière d'un chapitre du livre (null : jeu ouvert au nombre d'activités, ce sont les jeux de l'I.A.).
String matiereDuChapitre(int? chapitre) => switch (chapitre) {
      null => 'ia',
      >= 1 && <= 6 => 'ia',
      7 => 'citoyennete',
      8 => 'monde',
      9 => 'temps',
      >= 10 && <= 15 => 'histoire',
      >= 16 && <= 20 => 'anglais',
      >= 21 && <= 25 => 'francais',
      >= 26 && <= 35 => 'maths',
      >= 36 && <= 39 => 'espagnol',
      >= 40 && <= 43 => 'biologie',
      >= 44 && <= 47 => 'chimie',
      >= 48 && <= 51 => 'emc',
      >= 52 && <= 55 => 'art',
      >= 56 && <= 59 => 'techno',
      >= 60 && <= 63 => 'geographie',
      >= 64 && <= 67 => 'terre',
      >= 68 && <= 69 => 'sport',
      >= 70 && <= 71 => 'logique',
      >= 72 && <= 73 => 'apprendre',
      >= 74 && <= 75 => 'securite',
      >= 76 && <= 77 => 'argent',
      >= 78 && <= 79 => 'cuisine',
      >= 80 && <= 81 => 'contes',
      _ => 'libre',
    };

/// L'île d'un jeu : activité qui l'ouvre → chapitre → matière → île. Une activité inconnue mène à l'atelier.
Ile ileDuJeu(Jeu jeu, Contenu contenu) {
  int? chapitre;
  if (jeu.activite != null) {
    chapitre = contenu.activites.where((a) => a.num == jeu.activite).firstOrNull?.chap ?? -1;
  }
  final matiere = matiereDuChapitre(chapitre);
  return iles.firstWhere((i) => i.matiere == matiere, orElse: () => iles.last);
}

/// Les jeux rangés par île, dans l'ordre des îles puis du catalogue (îles vides retirées).
List<(Ile, List<Jeu>)> jeuxParIle(Contenu contenu, [List<Jeu> liste = jeux]) => [
      for (final ile in iles)
        if (liste.where((j) => ileDuJeu(j, contenu) == ile).toList() case final dedans when dedans.isNotEmpty) (ile, dedans),
    ];

/// Animation d'origine de Renardeau (assets/3d/renardeau.glb) devant le stand de chaque jeu, choisie selon le thème.
const animationsJeux = <String, String>{
  'course': 'Clapping_Run', 'tri': 'Talk_with_Hands_Open', 'intrus': 'Confused_Scratch', 'memoire': 'Talk_with_Left_Hand_Raised',
  'portes': 'Agree_Gesture', 'lucioles': 'Bubble_Dance', 'devinette': 'Listening_Gesture', 'paires': 'Agree_Gesture',
  'saut': 'Hop_with_Arms_Raised', 'suite': 'Talk_with_Right_Hand_Open', 'gobelet': 'Confused_Scratch', 'panier': 'Clapping_Run',
  'robot': 'Talk_with_Right_Hand_Open', 'blocs': 'Victory_Cheer', 'fruits': 'Bubble_Dance', 'kart': 'Victory_Cheer',
  'republique': 'Talk_with_Hands_Open', 'election': 'Motivational_Cheer', 'globe': 'Wave_One_Hand', 'paysages': 'Wave_One_Hand',
  'drapeaux': 'Wave_One_Hand', 'capitales': 'Talk_with_Left_Hand_Raised', 'saisons': 'Bubble_Dance', 'frise': 'Talk_with_Right_Hand_Open',
  'grotte': 'Confused_Scratch', 'voie': 'Motivational_Cheer', 'chateau': 'Victory_Cheer', 'jardins': 'Hop_with_Arms_Raised',
  'caravelle': 'Wave_One_Hand', 'doleances': 'Talk_with_Hands_Open', 'train': 'Clapping_Run', 'machine': 'Hop_with_Arms_Raised',
  'scribe': 'Listening_Gesture', 'oppidum': 'Agree_Gesture', 'pont-anglais': 'Listening_Gesture', 'montgolfiere-anglais': 'Wave_One_Hand',
  'wagons-anglais': 'Talk_with_Left_Hand_Raised', 'cuisine-anglais': 'Bubble_Dance', 'peche-syllabes': 'Listening_Gesture',
  'caisses-mots': 'Agree_Gesture', 'collier-accords': 'Talk_with_Right_Hand_Open', 'grue-phrases': 'Motivational_Cheer',
  'ports-complements': 'Wave_One_Hand', 'solides': 'Confused_Scratch',
};

/// Pour un jeu ajouté plus tard sans entrée dans [animationsJeux] (même valeur que la scène, circuit-plan.js).
const animationParDefaut = 'Hop_with_Arms_Raised';
String animationDuJeu(String id) => animationsJeux[id] ?? animationParDefaut;

String hexa(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';

/// Données envoyées à la scène du circuit (window.circuit.donnees) : îles, stands et progression.
/// [modeles] : noms des fichiers présents dans assets/3d/circuit/ ; [affiches] : ids des jeux dont l'affiche existe.
Map<String, Object?> donneesCircuit(Contenu contenu, Progres progres, {Set<String> modeles = const {}, Set<String> affiches = const {}, String? dernier}) {
  final groupes = jeuxParIle(contenu);
  return {
    'iles': [for (final (ile, _) in groupes) {'id': ile.id, 'nom': ile.nom}],
    'stands': [
      for (final (ile, liste) in groupes)
        for (final j in liste)
          {
            'id': j.id,
            'titre': j.titre,
            'ile': ile.id,
            'couleur': hexa(j.couleur),
            'ouvert': progres.jeuOuvert(j.seuil, activite: j.activite),
            'etoiles': progres.etoilesJeu(j.id),
            'record': progres.recordJeu(j.id),
            'animation': animationDuJeu(j.id),
            'affiche': affiches.contains(j.id) ? '/affiches/affiche-${j.id}.webp' : null,
            'pose': j.pose,
          },
    ],
    'modeles': (modeles.toList()..sort()),
    'son': progres.sonsCircuit,
    'dernier': dernier,
  };
}
