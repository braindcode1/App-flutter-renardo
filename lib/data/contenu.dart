import 'dart:convert';

import 'package:flutter/services.dart';

/// Contenu du livre « L'IA pour les enfants » (assets/data/ia-enfants.json).
class Chapitre {
  Chapitre.fromJson(Map<String, dynamic> j)
      : n = j['n'] as int,
        titre = j['titre'] as String,
        couleur = j['couleur'] as String,
        clair = j['clair'] as String,
        pose = j['pose'] as String,
        accroche = j['accroche'] as String,
        contenu = List<String>.from(j['contenu'] as List);
  final int n;
  final String titre, couleur, clair, pose, accroche;
  final List<String> contenu;
}

class Activite {
  Activite.fromJson(Map<String, dynamic> j)
      : num = j['num'] as int,
        chap = j['chap'] as int,
        titre = j['titre'] as String,
        pose = j['pose'] as String,
        age = j['age'] as String,
        duree = j['duree'] as String,
        bulle = j['bulle'] as String,
        voix = j['voix'] as String? ?? '',
        image = j['image'] as String?,
        apprendre = j['apprendre'] as String,
        explication = j['explication'] as String,
        savais = j['savais'] as String,
        etapes = List<String>.from(j['etapes'] as List),
        magique = j['magique'] as String,
        type = j['type'] as String,
        conseil = j['conseil'] as String,
        items = List<String>.from((j['items'] as List?) ?? const []),
        reponses = List<bool>.from((j['reponses'] as List?) ?? const []),
        anglais = [for (final p in (j['anglais'] as List?) ?? const []) PaireAnglaise(p[0] as String, p[1] as String)];
  final int num, chap;
  /// Ce que Renardeau dit à voix haute : l'idée, en mots courts et simples.
  String get parole => voix.isEmpty ? bulle : '$bulle $voix';

  final String titre, pose, age, duree, bulle, voix, apprendre, explication, savais, magique, type, conseil;

  /// Illustration de la leçon (assets/images/…), s'il y en a une.
  final String? image;
  final List<String> etapes, items;
  final List<bool> reponses;

  /// Activités d'anglais : les mots et phrases à écouter, avec leur traduction.
  final List<PaireAnglaise> anglais;

  /// Les activités « vrai ou faux » se corrigent dans l'application.
  bool get quiz => type == 'vraifaux' && reponses.length == items.length;
}

/// Identifiant du clip d'une expression anglaise : « I'm happy. » → `en-im-happy`
/// (les sept premiers mots, sans ponctuation ; même règle que le script qui a produit `assets/voix/en-*.mp3`).
String cleAnglais(String texte) {
  final mots = texte.toLowerCase().replaceAll('-', ' ').replaceAll(RegExp(r'[^a-z0-9 ]+'), '').split(' ').where((m) => m.isNotEmpty);
  return 'en-${mots.take(7).join('-')}';
}

/// Un mot ou une petite phrase en anglais, sa traduction, et son enregistrement (`assets/voix/<clip>.mp3`).
class PaireAnglaise {
  PaireAnglaise(this.en, this.fr) : clip = cleAnglais(en);
  final String en, fr, clip;
}

class Regle {
  Regle(this.titre, this.texte);
  final String titre, texte;
}

class Contenu {
  Contenu._(this.chapitres, this.activites, this.regles, this.lexique);
  final List<Chapitre> chapitres;
  final List<Activite> activites;
  final List<Regle> regles;
  final List<(String, String)> lexique;

  List<Activite> duChapitre(int n) => activites.where((a) => a.chap == n).toList();
  Chapitre chapitre(int n) => chapitres.firstWhere((c) => c.n == n);

  static Contenu depuisJson(String texte) {
    final j = jsonDecode(texte) as Map<String, dynamic>;
    return Contenu._(
      [for (final c in j['chapitres'] as List) Chapitre.fromJson(c as Map<String, dynamic>)],
      [for (final a in j['activites'] as List) Activite.fromJson(a as Map<String, dynamic>)],
      [for (final r in j['regles'] as List) Regle(r['titre'] as String, r['texte'] as String)],
      [for (final l in j['lexique'] as List) (l['mot'] as String, l['definition'] as String)],
    );
  }

  static Future<Contenu> charger([AssetBundle? bundle]) async =>
      depuisJson(await (bundle ?? rootBundle).loadString('assets/data/ia-enfants.json'));
}

/// Classes et liens du site des Ateliers de Renardeau (src/lib/univers.ts du site).
class Classe {
  const Classe(this.court, this.libelle, this.cycle, this.chemin, [this.titre]);
  final String court, libelle, cycle, chemin;
  final String? titre;
}

const siteRenardeau = 'https://renardeau-atelier-reservations.lovable.app';

const classes = <Classe>[
  Classe('CP', 'CP', 'Primaire', '/ateliers/cp'),
  Classe('CE1', 'CE1', 'Primaire', '/ateliers/ce1'),
  Classe('CE2', 'CE2', 'Primaire', '/ateliers/ce2'),
  Classe('CM1', 'CM1', 'Primaire', '/ateliers/cm1'),
  Classe('CM2', 'CM2', 'Primaire', '/ateliers/cm2'),
  Classe('6e', 'Sixième', 'Collège', '/college/6e', 'Réussir son entrée au collège'),
  Classe('5e', 'Cinquième', 'Collège', '/college/5e', 'Consolider ses connaissances'),
  Classe('4e', 'Quatrième', 'Collège', '/college/4e', 'Approfondir et progresser'),
  Classe('3e', 'Troisième', 'Collège', '/college/3e', 'Objectif Brevet'),
  Classe('2de', 'Seconde', 'Lycée', '/lycee/seconde', 'Réussir son entrée au lycée'),
  Classe('1re', 'Première', 'Lycée', '/lycee/premiere', 'Objectif Bac anticipé de mathématiques'),
  Classe('Tle', 'Terminale', 'Lycée', '/lycee/terminale', 'Objectif Bac spécialité Maths'),
];
