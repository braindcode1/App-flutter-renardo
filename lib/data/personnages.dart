import 'package:flutter/material.dart';

import 'anniversaire.dart';
import 'eleves.dart';
import 'fetes.dart';
import 'progres.dart';
import 'profils.dart';

/// Un personnage de L'école de Riko. Tous ont le même squelette, les mêmes gestes et la même bouche mobile.
class Personnage {
  const Personnage(this.id, this.nom, this.role, this.matiere, this.couleur);

  /// [id] : assets/3d/profs-mobile/`id`.bin (source : assets/3d/profs/) et assets/profs/`id`.webp. [matiere] : la classe où il enseigne ; vide pour la direction.
  final String id, nom, role, matiere;
  final Color couleur;
  String get image => 'assets/profs/$id.webp';
}

/// L'équipe de l'école (tool/riko/equipe.py) : le conseiller et le proviseur d'abord, puis un prof par matière.
const personnages = <Personnage>[
  Personnage('riko', "Riko", "Lapin, conseiller", '', Color(0xFF2E8B57)),
  Personnage('carotte', "Carotin", "Carotte, proviseur", '', Color(0xFF1F3F7A)),
  Personnage('souris', "Plume", "Prof de français", 'francais', Color(0xFF8E4FB0)),
  Personnage('ours', "Bruno", "Prof de maths", 'maths', Color(0xFFC0392B)),
  Personnage('loup', "Lupo", "Prof d'histoire", 'histoire', Color(0xFF6B4FB0)),
  Personnage('faon', "Flore", "Prof de géographie", 'geographie', Color(0xFF3F7D3A)),
  Personnage('ecureuil', "Cannelle", "Prof de biologie", 'biologie', Color(0xFF0E8F96)),
  Personnage('castor', "Baptiste", "Prof de techno", 'techno', Color(0xFFE0A11B)),
  Personnage('herisson', "Pico", "Prof de logique", 'logique', Color(0xFF2864B7)),
  Personnage('chat', "Pixel", "Prof d'I.A.", 'ia', Color(0xFFE0572B)),
  Personnage('blaireau', "Barnabé", "Prof du monde", 'monde', Color(0xFF177E89)),
  Personnage('marmotte', "Dormette", "Prof du temps", 'temps', Color(0xFF4A5FC1)),
  Personnage('mouton', "Laina", "Prof de vie ensemble", 'emc', Color(0xFFD9527C)),
  Personnage('raton', "Rocky", "Prof de sécurité", 'securite', Color(0xFFF07C1B)),
  Personnage('fraise', "Fraisie", "Prof de cuisine", 'cuisine', Color(0xFF3F7D3A)),
  Personnage('citron', "Citronella", "Prof de chimie", 'chimie', Color(0xFF6B4FB0)),
  Personnage('myrtille', "Myrtillou", "Prof d'anglais", 'anglais', Color(0xFFC0392B)),
  Personnage('tomate', "Tomatina", "Prof d'espagnol", 'espagnol', Color(0xFFE0A11B)),
  Personnage('citrouille', "Potiron", "Prof de contes", 'contes', Color(0xFF4A3A78)),
  Personnage('pomme', "Pommeline", "Prof d'argent", 'argent', Color(0xFFB8336A)),
  Personnage('aubergine', "Aubergina", "Prof d'art", 'art', Color(0xFF0E8F96)),
  Personnage('orange', "Orangine", "Prof de sport", 'sport', Color(0xFF2864B7)),
  Personnage('poire', "Poirella", "Prof des méthodes", 'apprendre', Color(0xFFA0522D)),
  Personnage('brocoli', "Broco", "Prof de citoyenneté", 'citoyennete', Color(0xFF1F4E9C)),
  Personnage('petitpois', "Pisette", "Prof de musique", 'musique', Color(0xFFD9527C)),
  Personnage('champignon', "Champi", "Prof de la Terre", 'terre', Color(0xFF8A5A34)),
];

/// Les matières sans prof à elles : un prof voisin les présente.
const _voisins = {'cultures': 'emc', 'evar': 'emc', 'langues': 'monde'};

/// Le guide choisi par l'enfant et les profs des classes.
abstract final class Equipe {
  static const _cle = 'guide_v1', _cleProfs = 'profs_classe_v1';

  /// Le personnage qui accompagne l'enfant partout (accueil, jeux, aventure). Riko au départ.
  static final guide = ValueNotifier<String>('riko');

  /// En classe, chaque matière est présentée par son prof ; sinon, c'est toujours le guide.
  static bool profs = true;

  static bool estEleve(String id) => eleves.any((e) => e.id == id);
  static Personnage de(String id) => personnages.followedBy(eleves).firstWhere((p) => p.id == id, orElse: () => personnages.first);

  /// Ce que portent les élèves que l'enfant a habillés ; les autres ont leur tenue de départ.
  static final classeAvatar = ValueNotifier<num>(0);
  static final tenues = ValueNotifier<Map<String, Tenue>>(const {});
  static Tenue tenue(Eleve e) => tenues.value[e.id] ?? e.tenue;
  static String _cleTenue(String id) => 'tenue_${id}_v1';

  /// Un personnage et sa tenue : quand l'un des deux change, sa scène 3D est refaite.
  static String apparence(String id) {
    final p = de(id);
    return p is Eleve ? '$id ${tenue(p).code}${classeAvatar.value == 0 ? '' : ' ${classeAvatar.value}'}' : id;
  }

  static Future<void> porter(Progres p, Eleve e, Tenue t) async {
    tenues.value = {...tenues.value, e.id: t};
    await p.prefs.setString(p.cle(_cleTenue(e.id)), t.code);
  }

  /// Celui qui présente une leçon de [matiere] (champ `matiere` des chapitres).
  /// [toujours] : le prof, même si l'enfant préfère son guide en classe (cartes à collectionner).
  static String presentateur(String? matiere, {bool toujours = false}) => (!profs && !toujours) || matiere == null || matiere.isEmpty ? guide.value : personnages.firstWhere((p) => p.matiere == (_voisins[matiere] ?? matiere), orElse: () => de(guide.value)).id;

  /// À l'ouverture et quand on change d'enfant : chacun garde son guide.
  static void lire(Progres p) {
    final classe = p.niveauScolaire?.index ?? 0, bonus = p.bonusCroissance;
    classeAvatar.value = bonus == 0 ? classe : classe + bonus;
    final portees = {for (final e in eleves) if (p.prefs.getString(p.cle(_cleTenue(e.id))) case final code?) e.id: Tenue.lire(code, e)};
    if (portees.length != tenues.value.length || portees.entries.any((t) => tenues.value[t.key]?.code != t.value.code)) tenues.value = portees;
    final choisi = de(p.prefs.getString(p.cle(_cle)) ?? 'riko').id;
    // le jour de son anniversaire, et jusqu'au thème suivant, son personnage est partout à la place de Riko
    guide.value = p.feteDuJour == Fete.anniversaire ? p.personnageDe(choisi, tenues.value.keys) ?? eleves.first.id : choisi;
    profs = p.prefs.getBool(p.cle(_cleProfs)) ?? true;
  }

  static Future<void> choisir(Progres p, String id) async {
    guide.value = de(id).id;
    await p.prefs.setString(p.cle(_cle), guide.value);
  }

  static Future<void> choisirProfs(Progres p, bool oui) async {
    profs = oui;
    await p.prefs.setBool(p.cle(_cleProfs), oui);
    p.rafraichir();
  }
}
