import 'package:flutter/material.dart';

import '../app/theme.dart';

/// Ce qu'il faut faire dans un jeu : sert à retrouver les jeux qui se jouent de la même façon.
enum Logique {
  reflechir('Réfléchir', Icons.extension_rounded, Couleurs.violet),
  memoriser('Mémoire et attention', Icons.psychology_rounded, Couleurs.rouge),
  trier('Trier et ranger', Icons.inventory_2_rounded, Couleurs.vert),
  ordonner("Remettre dans l'ordre", Icons.format_list_numbered_rounded, Couleurs.bleu),
  compter('Compter et mesurer', Icons.calculate_rounded, Color(0xFFA16207)),
  construire('Construire', Icons.construction_rounded, Couleurs.orange),
  essayer('Essayer et découvrir', Icons.science_rounded, Color(0xFF0E7490)),
  ecouter('Écouter et comprendre', Icons.hearing_rounded, Color(0xFFBE185D)),
  choisir('Le bon choix', Icons.checklist_rounded, Couleurs.sapin),
  bouger('Adresse', Icons.directions_run_rounded, Color(0xFFC2410C));

  const Logique(this.nom, this.icone, this.couleur);
  final String nom;
  final IconData icone;
  final Color couleur;
}

const _jeux = <Logique, String>{
  Logique.reflechir:
      'intrus suite robot robot-chemin sudoku-fruits derniere-etoile chemin-cavalier echec-et-mat enquete-foret puzzle-images miroir-magique labyrinthe-minotaure trois-sources mosaique-romaine roue-hasard oeil-machine',
  Logique.memoriser: 'memoire lucioles paires gobelet rythme-tambour orchestre-chef gym-renardeau phare-attention palais-memoire jardin-revisions consigne-piege batterie-tonnerre marques-voitures memory-sons xylophone-couleurs',
  Logique.trier:
      'tri ecritures-du-monde caisses-mots ports-complements vivant-ou-pas casa-pieces menu-animaux milieux-animaux classer-animaux trois-etats chaud-froid musee-renardeau familles-instruments matieres-objets objet-fonction tri-dechets ville-campagne coffre-secrets gare-des-temps scribe besoin-envie detective-pub labo-saveurs marche-saisons cartable-demain election',
  Logique.ordonner:
      'frise course-du-zodiaque doleances wagons-anglais semana-train graine-plante cycle-poule chaine-alimentaire cycle-eau metamorphose voyage-pomme voyage-planetes champ-assiette ronde-des-mois chantier-phrase recette-ordre conte-en-ordre',
  Logique.compter:
      'numeros-estrellas thermometre vote-classe paquets-de-dix marche-monnaie fusee-tables pizzeria-fractions balance-kilos horloge-village diagramme-foret potager-aires station-meteo colonnes-romaines wolf-time juste-prix tirelire-projet kermesse-ecole',
  Logique.construire:
      'atelier-prompt prise-mcp voie chateau train oppidum collier-accords squelette-puzzle circuit-ampoule filtre-eau devise-republique drapeau-tricolore cooperer-pont engrenages atelier-formes pyramide-pharaon pont-contraires assiette-equilibree fabrique-chanson studio-boucles metropole-batisseur',
  Logique.essayer:
      'globe grotte jardins caravelle glacon-fond flotte-coule melange-sucre primaires-melange conducteur-isolant levier-balance poulie-puits jardinier-plante rampe-inclinee theatre-ombres petit-paleontologue grotte-peinte flute-charmeur proprietes-angles balance-inconnue microscope-cellules abeille-pollen colonne-liquides terre-saisons',
  Logique.ecouter:
      'devinette tour-des-bonjours pont-anglais montgolfiere-anglais cuisine-anglais peche-syllabes grue-phrases solides hola-amigos colores-lampions granja-espanol tiempo-meteo cuerpo-renardeau mercado-comida aigu-grave city-walk aimants-sujet facteur-quartier qui-dans-conte morale-fable paysages qui-fait-ce-son dictee-rythmes escalier-notes tour-monde-musiques',
  Logique.choisir:
      'amis-ia chatbot-agent panneaux-route permis-riko conduite-riko portes pont-de-la-paix valise-du-voyageur calendrier-des-fetes republique drapeaux capitales saisons machine pictogrammes emotions-amis regles-classe non-harcelement ecrans-malins capteurs-robot appel-112 alerte-volcan traverse-renardeau permis-velo perdu-trouve maison-dangers numeros-urgence frigo-malin grand-forum-metiers guitare-feu-camp musique-humeur marche-pourcentages theatre-repliques eau-robinet assemblee-delegues mercado-pregunta',
  Logique.bouger: 'course saut panier blocs fruits kart karaoke piano-magique',
};

final _logiqueDuJeu = {for (final MapEntry(:key, :value) in _jeux.entries) for (final id in value.split(' ')) id: key};

/// La logique d'un jeu (celles de tous les jeux du catalogue sont vérifiées dans les tests).
Logique logiqueDuJeu(String id) => _logiqueDuJeu[id] ?? Logique.choisir;

/// Vrai si le jeu est bien rangé dans [_jeux].
bool logiqueConnue(String id) => _logiqueDuJeu.containsKey(id);
