import 'dart:convert';

import 'package:flutter/services.dart';

import '../app/version.dart';
import 'videos_site.dart';

/// Contenu du livre « L'IA pour les enfants » (assets/data/ia-enfants.json).
class Chapitre {
  Chapitre.fromJson(Map<String, dynamic> j)
      : n = j['n'] as int,
        matiere = j['matiere'] as String?,
        titre = j['titre'] as String,
        couleur = j['couleur'] as String,
        clair = j['clair'] as String,
        pose = j['pose'] as String,
        accroche = j['accroche'] as String,
        contenu = List<String>.from(j['contenu'] as List);
  final int n;
  final String titre, couleur, clair, pose, accroche;
  final List<String> contenu;

  /// Identifiant de la matière (section `matieres` du JSON) : la salle de classe de la carte « Mon école ».
  /// Absent ou inconnu : le chapitre a sa propre salle générique (voir `Salle` dans data/ecole.dart).
  final String? matiere;
}

/// Une matière de l'école (section `matieres` du JSON) : une salle de classe sur la carte « Mon école ».
/// Une matière sans aucun chapitre n'apparaît pas sur la carte : on peut la prévoir à l'avance.
class MatiereEcole {
  const MatiereEcole({required this.id, required this.titre, required this.couleur, required this.clair, required this.modele, required this.pose, required this.presentation, this.embleme = ''});
  MatiereEcole.fromJson(Map<String, dynamic> j)
      : id = j['id'] as String,
        titre = j['titre'] as String,
        couleur = j['couleur'] as String,
        clair = j['clair'] as String? ?? '#FFF8EC',
        modele = j['modele'] as String? ?? 'salle-libre',
        pose = j['pose'] as String? ?? 'eleve-marche',
        presentation = j['presentation'] as String? ?? '',
        embleme = j['embleme'] as String? ?? '';
  final String id, titre, couleur, clair, pose;

  /// Modèle 3D du bâtiment (`assets/3d/carte/<modele>.glb` ; dessiné en code s'il manque).
  final String modele;

  /// Ce que Renardeau dit en présentant la salle (clip `salle-<id>` de assets/voix/index.json s'il existe).
  final String presentation;

  /// Petit mot écrit sur la façade du bâtiment dessiné en code.
  final String embleme;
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
        reponseIa = j['reponse_ia'] as String?,
        video = j['video'] as VideoSite?,
        videoDevoir = j['video_devoir'] as VideoSite?,
        apprendre = j['apprendre'] as String,
        explication = j['explication'] as String,
        savais = j['savais'] as String,
        etapes = List<String>.from(j['etapes'] as List),
        magique = j['magique'] as String,
        type = j['type'] as String,
        conseil = j['conseil'] as String,
        items = List<String>.from((j['items'] as List?) ?? const []),
        reponses = List<bool>.from((j['reponses'] as List?) ?? const []),
        lignes = List<String>.from((j['lignes'] as List?) ?? const []),
        colonnes = List<String>.from((j['colonnes'] as List?) ?? const []),
        legende = j['legende'] as String? ?? '',
        anglais = [for (final p in (j['anglais'] as List?) ?? const []) PaireAnglaise(p[0] as String, p[1] as String, (p as List).length > 2 ? p[2] as String : null)];
  final int num, chap;
  /// Ce que Renardeau dit à voix haute : l'idée, en mots courts et simples.
  String get parole => voix.isEmpty ? bulle : '$bulle $voix';

  final String titre, pose, age, duree, bulle, voix, apprendre, explication, savais, magique, type, conseil;

  /// Illustration de la leçon (assets/images/…), s'il y en a une.
  final String? image;

  /// La réponse d'une I.A. à la phrase magique, préparée à l'avance (assets/data/reponses-ia.json) : rien à copier,
  /// aucune connexion.
  final String? reponseIa;

  /// La vidéo de cours, si elle est prête sur le site.
  final VideoSite? video;

  /// La vidéo « Mon devoir », debout : le professeur explique, un élève lit et présente.
  final VideoSite? videoDevoir;
  final List<String> etapes, items;
  final List<bool> reponses;

  /// Les exercices à écrire ou à dessiner sur le carnet en papier.
  final List<String> lignes, colonnes;
  final String legende;

  /// Leçons de langue (anglais et « Les langues du monde ») : les mots et phrases à écouter, avec leur traduction.
  final List<PaireAnglaise> anglais;

  /// Les activités « vrai ou faux » se corrigent dans l'application.
  bool get quiz => type == 'vraifaux' && reponses.length == items.length;

  /// L'âge conseillé, en nombre : « dès 8 ans » → 8.
  int get ageMin => int.tryParse(RegExp(r'\d+').firstMatch(age)?.group(0) ?? '') ?? 0;
}

/// Identifiant du clip d'une expression anglaise : « I'm happy. » → `en-im-happy`
/// (les sept premiers mots, sans ponctuation ; même règle que le script qui a produit `assets/voix/en-*.mp3`).
String cleAnglais(String texte) {
  final mots = texte.toLowerCase().replaceAll('-', ' ').replaceAll(RegExp(r'[^a-z0-9 ]+'), '').split(' ').where((m) => m.isNotEmpty);
  return 'en-${mots.take(7).join('-')}';
}

/// Un mot ou une petite phrase en anglais (ou dans une autre langue : l'enregistrement est alors nommé dans les données), sa traduction, et son enregistrement (`assets/voix/<clip>.mp3`).
class PaireAnglaise {
  PaireAnglaise(this.en, this.fr, [String? clip]) : clip = clip ?? cleAnglais(en);

  /// L'anglais est entièrement enregistré ; une autre langue peut attendre sa voix.
  bool get anglaise => clip.startsWith('en-');
  final String en, fr, clip;
}

class Regle {
  Regle(this.titre, this.texte);
  final String titre, texte;
}

class Contenu {
  Contenu._(this.chapitres, this.activites, this.regles, this.lexique, this.matieres, this.tutos);
  final List<Chapitre> chapitres;

  /// Les matières prévues, dans l'ordre des salles sur la carte (même celles qui n'ont pas encore de chapitre).
  final List<MatiereEcole> matieres;
  final List<Activite> activites;

  /// Les vidéos « Comment jouer ? », par identifiant de jeu.
  final Map<String, VideoSite> tutos;
  final List<Regle> regles;
  final List<(String, String)> lexique;

  /// Les leçons dans l'ordre où l'application les propose (« Jouer ! », défi du jour) : les cours d'I.A. sont pour la
  /// sixième, ils viennent après tous les autres.
  late final List<Activite> parcours = () {
    final ia = {for (final c in chapitres) if (c.matiere == 'ia') c.n};
    return [for (final a in activites) if (!ia.contains(a.chap)) a, for (final a in activites) if (ia.contains(a.chap)) a];
  }();

  List<Activite> duChapitre(int n) => activites.where((a) => a.chap == n).toList();

  /// Les salles de classe de la carte « Mon école », calculées à partir des données (rien en dur) :
  /// une salle par matière qui a au moins un chapitre, dans l'ordre de la section `matieres` ; puis, dans l'ordre
  /// des chapitres, une salle générique (`salle-libre`, couleur et titre du chapitre) pour chaque chapitre sans
  /// matière connue. Plusieurs chapitres avec la même matière inconnue partagent une seule salle générique.
  late final List<Salle> salles = () {
    final connues = {for (final m in matieres) m.id: m};
    final groupes = <String, List<Chapitre>>{};
    for (final c in chapitres) {
      final cle = connues.containsKey(c.matiere) ? c.matiere! : 'chapitre-${c.matiere ?? c.n}';
      (groupes[cle] ??= []).add(c);
    }
    return [
      for (final m in matieres)
        if (groupes[m.id] != null) Salle(m, groupes[m.id]!, [for (final c in groupes[m.id]!) ...duChapitre(c.n)]),
      for (final e in groupes.entries)
        if (!connues.containsKey(e.key)) Salle(Salle.libre(e.key, e.value.first), e.value, [for (final c in e.value) ...duChapitre(c.n)]),
    ];
  }();

  /// La salle qui contient le chapitre [n].
  Salle salleDuChapitre(int n) => salles.firstWhere((s) => s.chapitres.any((c) => c.n == n));
  Chapitre chapitre(int n) => chapitres.firstWhere((c) => c.n == n);

  /// [reponsesIa] : le contenu de assets/data/reponses-ia.json (numéro de l'activité → réponse de l'I.A.).
  static Contenu depuisJson(String texte, {String? reponsesIa, Map<int, VideoSite> videos = const {}, Map<int, VideoSite> devoirs = const {}, Map<String, VideoSite> tutos = const {}}) {
    final j = jsonDecode(texte) as Map<String, dynamic>;
    final ia = reponsesIa == null ? const <String, dynamic>{} : jsonDecode(reponsesIa) as Map<String, dynamic>;
    return Contenu._(
      [for (final c in j['chapitres'] as List) Chapitre.fromJson(c as Map<String, dynamic>)],
      [
        for (final a in j['activites'] as List)
          Activite.fromJson({...a as Map<String, dynamic>, if (ia['${a['num']}'] != null) 'reponse_ia': ia['${a['num']}'], 'video': videos[a['num']], 'video_devoir': devoirs[a['num']]}),
      ],
      [for (final r in j['regles'] as List) Regle(r['titre'] as String, r['texte'] as String)],
      [for (final l in j['lexique'] as List) (l['mot'] as String, l['definition'] as String)],
      [for (final m in (j['matieres'] as List?) ?? const []) MatiereEcole.fromJson(m as Map<String, dynamic>)],
      tutos,
    );
  }

  static Future<Contenu> charger([AssetBundle? bundle]) async {
    final b = bundle ?? rootBundle;
    String? ia;
    try {
      ia = await b.loadString('assets/data/reponses-ia.json');
    } catch (_) {
      // pas encore de réponses préparées : la phrase magique reste à taper
    }
    var videos = <int, VideoSite>{};
    try {
      videos = VideoSite.depuisJson(await b.loadString('assets/data/videos-cours.json'));
    } catch (_) {
      // pas de vidéo : la leçon animée
    }
    var devoirs = <int, VideoSite>{};
    // la version sans Internet n'emporte pas ces vidéos : le devoir s'y fait avec la voix du professeur
    if (!Version.horsLigne) {
      try {
        devoirs = VideoSite.devoirs(await b.loadString('assets/data/videos-devoirs.json'));
      } catch (_) {
        // pas de vidéo : le devoir se fait sans elle
      }
    }
    var tutos = <String, VideoSite>{};
    try {
      tutos = VideoSite.tutos(await b.loadString('assets/data/tutos-jeux.json'));
    } catch (_) {
      // pas de tutoriel : la règle écrite et dite par Renardeau
    }
    return depuisJson(await b.loadString('assets/data/ia-enfants.json'), reponsesIa: ia, videos: videos, devoirs: devoirs, tutos: tutos);
  }
}

/// Une salle de classe de la carte « Mon école » : une matière et ses chapitres, dans l'ordre du livre.
class Salle {
  Salle(this.matiere, this.chapitres, this.activites);
  final MatiereEcole matiere;
  final List<Chapitre> chapitres;
  final List<Activite> activites;

  String get id => matiere.id;

  /// Matière générique pour un chapitre sans matière connue : couleur, titre, pose et accroche du chapitre.
  static MatiereEcole libre(String id, Chapitre c) => MatiereEcole(
        id: id,
        titre: c.titre,
        couleur: c.couleur,
        clair: c.clair,
        modele: 'salle-libre',
        pose: c.pose,
        presentation: c.accroche,
        embleme: '${c.n}',
      );
}

/// Classes et liens du site des Ateliers de Renardeau (src/lib/univers.ts du site).
class Classe {
  const Classe(this.court, this.libelle, this.cycle, [this.titre, this.age]);
  final String court, libelle, cycle;
  final String? titre;

  /// Âge des leçons de la classe (« dès 6 ans » pour le CP) ; null tant qu'aucun cours n'est prévu.
  final int? age;

  /// Les leçons de la classe, dans l'ordre des numéros.
  List<Activite> lecons(Contenu c) => age == null ? const [] : [for (final a in c.activites) if (a.ageMin == age) a];
}

const classes = <Classe>[
  Classe('CP', 'CP', 'Primaire', null, 6),
  Classe('CE1', 'CE1', 'Primaire', null, 7),
  Classe('CE2', 'CE2', 'Primaire', null, 8),
  Classe('CM1', 'CM1', 'Primaire', null, 9),
  Classe('CM2', 'CM2', 'Primaire', null, 10),
  Classe('6e', 'Sixième', 'Collège', 'Réussir son entrée au collège', 11),
  Classe('5e', 'Cinquième', 'Collège', 'Consolider ses connaissances'),
  Classe('4e', 'Quatrième', 'Collège', 'Approfondir et progresser'),
  Classe('3e', 'Troisième', 'Collège', 'Objectif Brevet'),
  Classe('2de', 'Seconde', 'Lycée', 'Réussir son entrée au lycée'),
  Classe('1re', 'Première', 'Lycée', 'Objectif Bac anticipé de mathématiques'),
  Classe('Tle', 'Terminale', 'Lycée', 'Objectif Bac spécialité Maths'),
];
