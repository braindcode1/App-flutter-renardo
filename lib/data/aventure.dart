import 'dart:convert';

import '../jeux/catalogue.dart';
import 'contenu.dart';
import 'devoirs.dart';
import 'histoires.dart';
import 'familles.dart';
import 'kits.dart';
import 'progres.dart';
import 'profils.dart';
import 'revisions.dart';

/// Un des cinq mondes de l'aventure « Riko et les six éléments » : ses villages sont des matières. Le sixième élément,
/// l'Amour, est le jardin qui s'ouvre quand les cinq lumières brillent.
///
/// Les identifiants `vent` et `air` datent de la première version : ils restent, car ils sont écrits dans les sauvegardes
/// des enfants. `vent` est le monde de l'Air (moulins, cerfs-volants), `air` celui de l'Éther (le ciel des étoiles).
class MondeElement {
  const MondeElement(this.id, this.element, this.nom, this.matieres, this.kit);
  final String id, nom;
  final ElementCarte element;

  /// Les matières (salles de « Mon école »), dans l'ordre des villages.
  final List<String> matieres;

  /// Le jeu en papier qui sert de véhicule dans ce monde, une fois fabriqué à la maison.
  final String kit;
}

const mondesElements = [
  MondeElement('terre', ElementCarte.terre, 'Le monde de la Terre', ['biologie', 'geographie', 'histoire', 'cuisine'], 'kart'),
  MondeElement('feu', ElementCarte.feu, 'Le monde du Feu', ['techno', 'ia', 'art', 'sport', 'securite'], 'train'),
  MondeElement('eau', ElementCarte.eau, 'Le monde de l\'Eau', ['chimie', 'maths', 'argent', 'emc'], 'bateau'),
  MondeElement('vent', ElementCarte.air, 'Le monde de l\'Air', ['francais', 'anglais', 'espagnol', 'contes', 'musique'], 'avion'),
  MondeElement('air', ElementCarte.ether, 'Le monde de l\'Éther', ['terre', 'temps', 'logique', 'apprendre', 'monde', 'citoyennete', 'langues'], 'fusee-tables'),
];

/// Le jardin de l'Amour a son village lui aussi : « Le monde et nous » et « Mon corps et les autres ». Il s'ouvre avec les cinq lumières ; avant, ses
/// leçons se font dans « Mon école ». Ses cartes ont l'élément Éther, et l'aide de l'Amour ([CarteDuel.aidee]).
const jardinAmour = MondeElement('harmonie', ElementCarte.ether, 'Le jardin de l\'Amour', ['cultures', 'evar'], '');

/// Tous les endroits qui ont des villages.
const lieuxElements = [...mondesElements, jardinAmour];

/// Le bâtiment des matières qui n'ont pas de salle à elles : les îles du circuit des jeux.
const _batiments = {'biologie': 'ile-vivant', 'geographie': 'ile-geographie', 'techno': 'ile-techno', 'art': 'ile-arts', 'sport': 'ile-stade', 'chimie': 'ile-laboratoire', 'emc': 'ile-republique', 'espagnol': 'ile-espagnol', 'terre': 'ile-espace', 'cultures': 'ile-ville', 'evar': 'ile-monde', 'langues': 'ile-bibliotheque'};

/// L'animal de la forêt qui accueille dans chaque village.
const _animaux = {
  'biologie': 'blaireau', 'geographie': 'lapin', 'histoire': 'loup', 'cuisine': 'poule', 'techno': 'castor', 'ia': 'souris', 'art': 'canard', 'sport': 'faon', 'securite': 'ours', 'chimie': 'canard', 'maths': 'castor', //
  'argent': 'cochon', 'emc': 'mouton', 'francais': 'souris', 'anglais': 'lapin', 'espagnol': 'vache', 'contes': 'loup', 'musique': 'canard', 'terre': 'chouette', 'temps': 'ours', 'logique': 'herisson', 'apprendre': 'ecureuil', 'monde': 'poussin', 'citoyennete': 'mouton', 'cultures': 'poule', 'evar': 'lapin', 'langues': 'tortue',
};

/// Le nom court d'un village, pour son enseigne.
const _courts = {'terre': 'L\'espace', 'sport': 'Le sport', 'logique': 'La logique', 'apprendre': 'Apprendre', 'cuisine': 'La cuisine', 'contes': 'Les contes', 'musique': 'La musique', 'langues': 'Les langues'};

/// Ce que l'enfant a gagné dans l'aventure. Les pierres, elles, viennent des étoiles des leçons : rien n'est compté deux fois.
class EtatAventure {
  EtatAventure({this.monde = 'arbre', Set<String>? cristaux, Set<String>? eclats, Set<String>? enigmes, Set<String>? amis, Map<String, Object?>? sac}) : sac = sac ?? {}, cristaux = cristaux ?? {}, eclats = eclats ?? {}, enigmes = enigmes ?? {}, amis = amis ?? {};
  static const mondesConnus = {'arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'harmonie', 'ile', 'famille', 'grand'};
  static final _idMission = RegExp(r'^s(?:0[1-9]|[1-9][0-9])e(?:0[1-9]|[1-9][0-9])$');
  static bool missionValide(String id) => _idMission.hasMatch(id);
  static bool conteValide(String id) => mondesConnus.contains(id) || (id.startsWith('grand-') && missionValide(id.substring(6)));

  factory EtatAventure.lire(String? brut) {
    try {
      final j = jsonDecode(brut ?? '{}') as Map<String, dynamic>;
      Set<String> s(String c) => {
        if (j[c] case final List values)
          for (final e in values) if (e is String && e.length < 60) e,
      };
      final monde = j['monde'];
      return EtatAventure(monde: monde is String && mondesConnus.contains(monde) ? monde : 'arbre', cristaux: s('cristaux'), eclats: s('eclats'), enigmes: s('enigmes'), amis: s('amis'), sac: trierSac(j['sac']));
    } catch (_) {
      return EtatAventure();
    }
  }
  String monde;
  final Set<String> cristaux, eclats, enigmes, amis;

  /// Le sac de Renardeau : pièces, karts, artefacts achetés, sa piste et son île (la scène 3D le remplit, voir [trierSac]).
  Map<String, Object?> sac;

  /// Point de reprise local ; jamais de coordonnées non finies ni hors des limites du Grand Monde.
  static Map<String, Object>? trierPosition(Object? brut) {
    if (brut is! Map) return null;
    final monde = brut['monde'], x = brut['x'], z = brut['z'], cap = brut['cap'];
    if (monde is! String || !mondesConnus.contains(monde) ||
        x is! num || !x.isFinite || x.abs() > 2200 ||
        z is! num || !z.isFinite || z.abs() > 2200 ||
        cap is! num || !cap.isFinite) return null;
    const pi = 3.141592653589793;
    return {'monde': monde, 'x': x.toDouble(), 'z': z.toDouble(), 'cap': (cap + pi) % (2 * pi) - pi};
  }

  /// Ne garde du sac que ce que le jeu connaît, avec des nombres raisonnables.
  static Map<String, Object?> trierSac(Object? brut) {
    if (brut is! Map) return {};
    int n(String c) => (brut[c] is num ? (brut[c] as num).toInt() : 0).clamp(0, 999999);
    List<String> l(String c) => <String>{
      if (brut[c] case final List x)
        for (final e in x) if (e is String && e.length < 60) e,
    }.take(200).toList();
    // Les identifiants sont validés avant déduplication ; la grammaire borne naturellement le volume.
    // Ne jamais tronquer les découvertes valides : il y a déjà 360 épisodes et les mondes.
    List<String> valides(String c, bool Function(String) accepte) => <String>{
      if (brut[c] case final List x)
        for (final e in x) if (e is String && accepte(e)) e,
    }.toList();
    return {
      'pieces': n('pieces'),
      'depense': n('depense'),
      'devoirs': n('devoirs').clamp(0, 5000),
      'karts': l('karts'),
      'kart': brut['kart'] is String ? brut['kart'] : 'renardeau',
      'artefacts': l('artefacts'),
      'coupes': l('coupes'),
      'contes': valides('contes', conteValide),
      'famille': l('famille'),
      'baskets': n('baskets').clamp(0, 3),
      'ressorts': n('ressorts').clamp(0, 3),
      'moteurs': {if (brut['moteurs'] case final Map m) for (final k in m.keys.take(20)) if (k is String && m[k] is num) k: (m[k] as num).toInt().clamp(0, 3)},
      'missions': valides('missions', missionValide),
      'tuto': brut['tuto'] == true,
      'vu': brut['vu'] == true,
      if (trierPosition(brut['position']) case final position?) 'position': position,
      if (brut['piste'] case final Map p when jsonEncode(p).length < 4000) 'piste': p,
    };
  }

  /// Une réussite n'est jamais effacée par un instantané plus ancien de la scène.
  void synchroniserSac(Object? brut) {
    if (brut is! Map) return;
    final maj = <String, Object?>{
      ...sac,
      for (final e in brut.entries) if (e.key is String) (e.key as String): e.value,
    };
    if (brut.containsKey('position')) {
      final position = trierPosition(brut['position']);
      // Une sauvegarde de l'ancien monde peut arriver après le changement de monde.
      // Elle ne doit pas écraser le point de reprise du nouveau monde.
      if (position != null && position['monde'] == monde) {
        maj['position'] = position;
      } else {
        maj['position'] = sac['position'];
      }
    }
    for (final c in ['missions', 'contes']) {
      maj[c] = [
        if (sac[c] case final List anciens) ...anciens,
        if (brut[c] case final List nouveaux) ...nouveaux,
      ];
    }
    sac = trierSac(maj);
  }

  /// Écrit la réussite dès le message de fin, même si le sac différé n'est pas encore arrivé.
  void terminerMission(String id) {
    if (missionValide(id)) synchroniserSac({'missions': [id]});
  }

  Map<String, Object> versJson() => {'sac': sac, 'monde': monde, 'cristaux': cristaux.toList(), 'eclats': eclats.toList(), 'enigmes': enigmes.toList(), 'amis': amis.toList()};
}

extension Aventure on Progres {
  static const cleAventure = 'aventure_v1';

  /// Le temple d'un monde s'ouvre après dix leçons réussies dans ce monde.
  static const seuilTemple = 10;

  EtatAventure get aventure => EtatAventure.lire(prefs.getString(cle(cleAventure)));

  /// Change l'état de l'aventure, et le garde.
  Future<void> avancerAventure(void Function(EtatAventure e) change) async {
    final cleSauvegarde = cle(cleAventure);
    final e = EtatAventure.lire(prefs.getString(cleSauvegarde));
    change(e);
    await prefs.setString(cleSauvegarde, jsonEncode(e.versJson()));
    rafraichir();
  }

  /// Une question posée par un Brumeux ou un gardien : elle nourrit les révisions, comme un quiz.
  Future<void> repondreAventure(int lecon, int question, {required bool juste}) async {
    final suivie = revisions.where((r) => r.lecon == lecon && r.question == question).firstOrNull;
    final jour = Progres.cleJour(Progres.maintenant());
    if (suivie != null && !suivie.acquise && suivie.echeance.compareTo(jour) <= 0) {
      return noterRevision(lecon, question, juste: juste);
    }
    // Une bonne réponse répétée le même jour ne saute pas les délais de mémorisation.
    // Une nouvelle erreur (même après acquisition) mérite toujours une révision.
    if (!juste) await aRevoirDemain(lecon, question);
  }
}

/// Les leçons d'un monde.
List<Activite> leconsDuMonde(MondeElement m, Contenu contenu) => [for (final s in contenu.salles) if (m.matieres.contains(s.id)) ...s.activites];

/// Les six pierres d'un village : jusqu'à deux leçons réussies, puis les suivantes (la première est conseillée).
List<Map<String, Object?>> pierresDuVillage(List<Activite> lecons, Progres progres, {int combien = 6}) {
  final faites = [for (final a in lecons) if (progres.faite(a.num)) a], reste = [for (final a in lecons) if (!progres.faite(a.num)) a];
  final niveau = progres.niveauScolaire;
  if (niveau != null) {
    final ordre = {for (final (i, a) in lecons.indexed) a.num: i};
    reste.sort((a, b) {
      final difference = niveau.distance(a.ageMin).compareTo(niveau.distance(b.ageMin));
      return difference != 0 ? difference : ordre[a.num]!.compareTo(ordre[b.num]!);
    });
  }
  final suivantes = reste.take(combien - faites.length.clamp(0, 2)).toList();
  final gardees = faites.length > combien - suivantes.length ? faites.sublist(faites.length - (combien - suivantes.length)) : faites;
  return [
    for (final a in [...gardees, ...suivantes])
      {'num': a.num, 'titre': a.titre, 'age': a.ageMin, 'metal': const [null, 'bronze', 'argent', 'or'][progres.etoiles(a.num).clamp(0, 3)], 'guide': suivantes.isNotEmpty && a == suivantes.first},
  ];
}

/// Les questions des Brumeux d'un monde : d'abord celles à réviser, puis d'autres, tirées des leçons déjà faites.
List<Map<String, Object>> questionsDuMonde(List<Activite> lecons, Contenu contenu, Progres progres, {int combien = 5}) {
  final nums = {for (final a in lecons) a.num};
  final dues = [for (final q in progres.questionsDuJour(contenu)) if (nums.contains(q.lecon.num)) (q.lecon, q.question)];
  // chaque jour, d'autres souvenirs
  final jour = Progres.maintenant().difference(DateTime(2026)).inDays;
  final autres = [
    for (final a in lecons)
      if (a.quiz && progres.faite(a.num) && a.items.isNotEmpty) (a, (a.num * 3 + jour) % a.items.length),
  ]..sort((x, y) {
      final niveau = progres.niveauScolaire;
      final difference = niveau == null ? 0 : niveau.distance(x.$1.ageMin).compareTo(niveau.distance(y.$1.ageMin));
      if (difference != 0) return difference;
      return ((x.$1.num * 37 + jour * 11) % 101).compareTo((y.$1.num * 37 + jour * 11) % 101);
    });
  final vues = <String>{};
  return [
    for (final (a, q) in [...dues, ...autres])
      if (vues.length < combien && vues.add('${a.num}-$q')) {'lecon': a.num, 'q': q, 'phrase': a.items[q], 'vrai': a.reponses[q]},
  ];
}

/// Tous les jeux de l'application, rangés par matière (`salle`) ; ceux qui ne suivent aucune leçon sont à l'Arbre-Livre.
/// Un jeu fermé dit comment l'ouvrir : la leçon `num`, ou encore `manque` leçons.
List<Map<String, Object?>> jeuxAventure(Contenu contenu, Progres progres) {
  final visibles = {for (final m in lieuxElements) ...m.matieres};
  final salleDe = {for (final s in contenu.salles) if (visibles.contains(s.id)) for (final a in s.activites) a.num: s.id};
  return [
    for (final j in jeux)
      {
        'id': j.id,
        'titre': j.titre,
        'salle': salleDe[j.activite] ?? 'arbre',
        'etoiles': progres.etoilesJeu(j.id),
        if (!progres.ouvert(j, contenu)) ...j.activite != null ? {'num': j.activite} : {'manque': j.seuil - progres.terminees},
      },
  ];
}

/// Tout ce que la scène 3D doit savoir (commande `maj` de jeux-src/scene-aventure.js).
Map<String, Object?> donneesAventure(Contenu contenu, Progres progres, {bool ouverture = false, String? mission}) {
  final e = progres.aventure, salles = {for (final s in contenu.salles) s.id: s};
  bool ouvert(Jeu j) => progres.ouvert(j, contenu);
  return {
    ...e.versJson(),
    'prenom': progres.surnom,
    'niveauScolaire': progres.niveauScolaire?.libelle,
    'ouverture': ouverture,
    'mission': ?mission,
    // les épisodes qui ont déjà leur dessin animé (lib/data/histoires.dart)
    'films': [for (final x in Histoires.livre.value?.episodes ?? const <Episode>[]) if (x.film != null) {'id': x.id, 'titre': x.titre}],
    'etoiles': progres.total,
    'cadeaux': progres.cadeauxDevoirs((e.sac['devoirs'] as int?) ?? 0),
    // le jeu des cartes est fini : tous les objets lui sont offerts
    'fin': progres.finVue,
    // ses propres jeux, à poser en panneaux dans le décor de son île
    'mesJeux': [for (final j in jeux) if (ouvert(j)) {'id': j.id, 'titre': j.titre}].reversed.toList(),
    'jeux': jeuxAventure(contenu, progres),
    'seuil': Aventure.seuilTemple,
    'papier': [for (final m in mondesElements) if (kits.where((k) => k.id == m.kit).firstOrNull case final k? when progres.kitFabrique(k)) m.id],
    'mondes': {
      for (final m in lieuxElements)
        m.id: () {
          final lecons = leconsDuMonde(m, contenu);
          return {
            'faites': lecons.where((a) => progres.faite(a.num)).length,
            'total': lecons.length,
            'questions': questionsDuMonde(lecons, contenu, progres),
            'villages': [
              for (final id in m.matieres)
                if (salles[id] case final s?)
                  () {
                    final nums = {for (final a in s.activites) a.num};
                    final siens = [for (final j in jeux) if (j.activite != null && nums.contains(j.activite) && ouvert(j)) j];
                    // le jeu conseillé : le premier qui n'a pas encore ses trois étoiles
                    final jeu = siens.where((j) => progres.etoilesJeu(j.id) < 3).firstOrNull ?? siens.firstOrNull;
                    return {
                      'id': id,
                      'nom': _courts[id] ?? s.matiere.titre,
                      'couleur': s.matiere.couleur,
                      'modele': _batiments[id] ?? s.matiere.modele,
                      'animal': _animaux[id],
                      'faites': s.activites.where((a) => progres.faite(a.num)).length,
                      'total': s.activites.length,
                      'pierres': pierresDuVillage(s.activites, progres),
                      'jeu': jeu == null ? null : {'id': jeu.id, 'titre': jeu.titre},
                    };
                  }(),
            ],
          };
        }(),
    },
  };
}
);
  static bool missionValide(String id) => _idMission.hasMatch(id);
  static bool conteValide(String id) => mondesConnus.contains(id) || (id.startsWith('grand-') && missionValide(id.substring(6)));

  factory EtatAventure.lire(String? brut) {
    try {
      final j = jsonDecode(brut ?? '{}') as Map<String, dynamic>;
      Set<String> s(String c) => {...?(j[c] as List?)?.cast<String>()};
      return EtatAventure(monde: j['monde'] as String? ?? 'arbre', cristaux: s('cristaux'), eclats: s('eclats'), enigmes: s('enigmes'), amis: s('amis'), sac: trierSac(j['sac']));
    } catch (_) {
      return EtatAventure();
    }
  }
  String monde;
  final Set<String> cristaux, eclats, enigmes, amis;

  /// Le sac de Renardeau : pièces, karts, artefacts achetés, sa piste et son île (la scène 3D le remplit, voir [trierSac]).
  Map<String, Object?> sac;

  /// Ne garde du sac que ce que le jeu connaît, avec des nombres raisonnables.
  static Map<String, Object?> trierSac(Object? brut) {
    if (brut is! Map) return {};
    int n(String c) => (brut[c] is num ? (brut[c] as num).toInt() : 0).clamp(0, 999999);
    List<String> l(String c) => [if (brut[c] case final List x) for (final e in x.take(200)) if (e is String && e.length < 60) e];
    return {
      'pieces': n('pieces'),
      'depense': n('depense'),
      'devoirs': n('devoirs').clamp(0, 5000),
      'karts': l('karts'),
      'kart': brut['kart'] is String ? brut['kart'] : 'renardeau',
      'artefacts': l('artefacts'),
      'coupes': l('coupes'),
      'contes': l('contes'),
      'famille': l('famille'),
      'baskets': n('baskets').clamp(0, 3),
      'ressorts': n('ressorts').clamp(0, 3),
      'moteurs': {if (brut['moteurs'] case final Map m) for (final k in m.keys.take(20)) if (k is String && m[k] is num) k: (m[k] as num).toInt().clamp(0, 3)},
      'missions': valides('missions', missionValide),
      'tuto': brut['tuto'] == true,
      'vu': brut['vu'] == true,
      if (brut['piste'] case final Map p when jsonEncode(p).length < 4000) 'piste': p,
    };
  }

  Map<String, Object> versJson() => {'sac': sac, 'monde': monde, 'cristaux': cristaux.toList(), 'eclats': eclats.toList(), 'enigmes': enigmes.toList(), 'amis': amis.toList()};
}

extension Aventure on Progres {
  static const cleAventure = 'aventure_v1';

  /// Le temple d'un monde s'ouvre après dix leçons réussies dans ce monde.
  static const seuilTemple = 10;

  EtatAventure get aventure => EtatAventure.lire(prefs.getString(cle(cleAventure)));

  /// Change l'état de l'aventure, et le garde.
  Future<void> avancerAventure(void Function(EtatAventure e) change) async {
    final e = aventure;
    change(e);
    await prefs.setString(cle(cleAventure), jsonEncode(e.versJson()));
    rafraichir();
  }

  /// Une question posée par un Brumeux ou un gardien : elle nourrit les révisions, comme un quiz.
  Future<void> repondreAventure(int lecon, int question, {required bool juste}) async {
    final suivie = revisions.any((r) => r.lecon == lecon && r.question == question);
    if (suivie) return noterRevision(lecon, question, juste: juste);
    if (!juste) await aRevoirDemain(lecon, question);
  }
}

/// Les leçons d'un monde.
List<Activite> leconsDuMonde(MondeElement m, Contenu contenu) => [for (final s in contenu.salles) if (m.matieres.contains(s.id)) ...s.activites];

/// Les six pierres d'un village : jusqu'à deux leçons réussies, puis les suivantes (la première est conseillée).
List<Map<String, Object?>> pierresDuVillage(List<Activite> lecons, Progres progres, {int combien = 6}) {
  final faites = [for (final a in lecons) if (progres.faite(a.num)) a], reste = [for (final a in lecons) if (!progres.faite(a.num)) a];
  final suivantes = reste.take(combien - faites.length.clamp(0, 2)).toList();
  final gardees = faites.length > combien - suivantes.length ? faites.sublist(faites.length - (combien - suivantes.length)) : faites;
  return [
    for (final a in [...gardees, ...suivantes])
      {'num': a.num, 'titre': a.titre, 'metal': const [null, 'bronze', 'argent', 'or'][progres.etoiles(a.num).clamp(0, 3)], 'guide': suivantes.isNotEmpty && a == suivantes.first},
  ];
}

/// Les questions des Brumeux d'un monde : d'abord celles à réviser, puis d'autres, tirées des leçons déjà faites.
List<Map<String, Object>> questionsDuMonde(List<Activite> lecons, Contenu contenu, Progres progres, {int combien = 5}) {
  final nums = {for (final a in lecons) a.num};
  final dues = [for (final q in progres.questionsDuJour(contenu)) if (nums.contains(q.lecon.num)) (q.lecon, q.question)];
  // chaque jour, d'autres souvenirs
  final jour = Progres.maintenant().difference(DateTime(2026)).inDays;
  final autres = [
    for (final a in lecons)
      if (a.quiz && progres.faite(a.num) && a.items.isNotEmpty) (a, (a.num * 3 + jour) % a.items.length),
  ]..sort((x, y) => ((x.$1.num * 37 + jour * 11) % 101).compareTo((y.$1.num * 37 + jour * 11) % 101));
  final vues = <String>{};
  return [
    for (final (a, q) in [...dues, ...autres])
      if (vues.length < combien && vues.add('${a.num}-$q')) {'lecon': a.num, 'q': q, 'phrase': a.items[q], 'vrai': a.reponses[q]},
  ];
}

/// Tous les jeux de l'application, rangés par matière (`salle`) ; ceux qui ne suivent aucune leçon sont à l'Arbre-Livre.
/// Un jeu fermé dit comment l'ouvrir : la leçon `num`, ou encore `manque` leçons.
List<Map<String, Object?>> jeuxAventure(Contenu contenu, Progres progres) {
  final visibles = {for (final m in lieuxElements) ...m.matieres};
  final salleDe = {for (final s in contenu.salles) if (visibles.contains(s.id)) for (final a in s.activites) a.num: s.id};
  return [
    for (final j in jeux)
      {
        'id': j.id,
        'titre': j.titre,
        'salle': salleDe[j.activite] ?? 'arbre',
        'etoiles': progres.etoilesJeu(j.id),
        if (!progres.ouvert(j, contenu)) ...j.activite != null ? {'num': j.activite} : {'manque': j.seuil - progres.terminees},
      },
  ];
}

/// Tout ce que la scène 3D doit savoir (commande `maj` de jeux-src/scene-aventure.js).
Map<String, Object?> donneesAventure(Contenu contenu, Progres progres, {bool ouverture = false, String? mission}) {
  final e = progres.aventure, salles = {for (final s in contenu.salles) s.id: s};
  bool ouvert(Jeu j) => progres.ouvert(j, contenu);
  return {
    ...e.versJson(),
    'prenom': progres.surnom,
    'ouverture': ouverture,
    'mission': ?mission,
    // les épisodes qui ont déjà leur dessin animé (lib/data/histoires.dart)
    'films': [for (final x in Histoires.livre.value?.episodes ?? const <Episode>[]) if (x.film != null) {'id': x.id, 'titre': x.titre}],
    'etoiles': progres.total,
    'cadeaux': progres.cadeauxDevoirs((e.sac['devoirs'] as int?) ?? 0),
    // le jeu des cartes est fini : tous les objets lui sont offerts
    'fin': progres.finVue,
    // ses propres jeux, à poser en panneaux dans le décor de son île
    'mesJeux': [for (final j in jeux) if (ouvert(j)) {'id': j.id, 'titre': j.titre}].reversed.toList(),
    'jeux': jeuxAventure(contenu, progres),
    'seuil': Aventure.seuilTemple,
    'papier': [for (final m in mondesElements) if (kits.where((k) => k.id == m.kit).firstOrNull case final k? when progres.kitFabrique(k)) m.id],
    'mondes': {
      for (final m in lieuxElements)
        m.id: () {
          final lecons = leconsDuMonde(m, contenu);
          return {
            'faites': lecons.where((a) => progres.faite(a.num)).length,
            'total': lecons.length,
            'questions': questionsDuMonde(lecons, contenu, progres),
            'villages': [
              for (final id in m.matieres)
                if (salles[id] case final s?)
                  () {
                    final nums = {for (final a in s.activites) a.num};
                    final siens = [for (final j in jeux) if (j.activite != null && nums.contains(j.activite) && ouvert(j)) j];
                    // le jeu conseillé : le premier qui n'a pas encore ses trois étoiles
                    final jeu = siens.where((j) => progres.etoilesJeu(j.id) < 3).firstOrNull ?? siens.firstOrNull;
                    return {
                      'id': id,
                      'nom': _courts[id] ?? s.matiere.titre,
                      'couleur': s.matiere.couleur,
                      'modele': _batiments[id] ?? s.matiere.modele,
                      'animal': _animaux[id],
                      'faites': s.activites.where((a) => progres.faite(a.num)).length,
                      'total': s.activites.length,
                      'pierres': pierresDuVillage(s.activites, progres),
                      'jeu': jeu == null ? null : {'id': jeu.id, 'titre': jeu.titre},
                    };
                  }(),
            ],
          };
        }(),
    },
  };
}
