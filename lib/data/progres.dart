import 'anniversaire.dart';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'bibliotheque.dart';
import 'cartes_lecteur.dart';
import 'codes_secrets.dart';
import 'lecture.dart';
import 'saisons.dart';

/// Étoiles gagnées par activité (0 à 3), gardées sur l'appareil uniquement.
/// Aucune donnée ne quitte le téléphone : pas de compte, pas de serveur.
class Progres extends ChangeNotifier {
  Progres(this._prefs);
  final SharedPreferences _prefs;

  /// Accès aux réglages du contrôle parental (lib/data/controle_parental.dart), même stockage que la progression.
  SharedPreferences get prefs => _prefs;
  void rafraichir() => notifyListeners();

  // ---- Plusieurs enfants (lib/data/profils.dart) : chacun a sa progression. Le premier enfant garde les clés
  // d'origine, sans préfixe : rien n'est perdu à la mise à jour. Les réglages de l'appareil restent communs.
  String get profilActif => _prefs.getString('profil_actif_v1') ?? '';
  static String cleDe(String profil, String c) => profil.isEmpty ? c : '$profil.$c';
  String cle(String c) => cleDe(profilActif, c);

  static const _cle = 'etoiles_v1';
  static const _cleSurnom = 'surnom_v1';
  static const _cleAccueil = 'accueil_vu_v1';
  static const _cleVoix = 'lecture_auto_v1';
  static const _cleJeux = 'jeux_v1';

  static Future<Progres> charger() async => Progres(await SharedPreferences.getInstance());

  Map<int, int> get _carte => etoilesPour(profilActif);

  /// Les étoiles d'un enfant de la famille, même si ce n'est pas lui qui joue.
  Map<int, int> etoilesPour(String profil) {
    final brut = _prefs.getStringList(cleDe(profil, _cle)) ?? const [];
    return {
      for (final e in brut)
        if (e.contains(':')) int.parse(e.split(':')[0]): int.parse(e.split(':')[1]),
    };
  }

  int etoiles(int activite) => _carte[activite] ?? 0;
  int get total => _carte.values.fold(0, (a, b) => a + b);
  int get terminees => _carte.values.where((v) => v > 0).length;
  bool faite(int activite) => etoiles(activite) > 0;

  /// Numéros des activités terminées (les jeux d'anglais préfèrent les mots déjà vus).
  List<int> get faites => [for (final e in _carte.entries) if (e.value > 0) e.key]..sort();

  /// Le diplôme récompense les 30 activités du livre ; le chapitre « Je crée
  /// mon jeu » est un bonus qui ne le retarde pas.
  bool get diplome {
    final c = _carte;
    for (var n = 1; n <= 30; n++) {
      if ((c[n] ?? 0) == 0) return false;
    }
    return true;
  }

  /// Garde la meilleure note obtenue.
  Future<void> noter(int activite, int nb) async {
    await _faitAujourdhui('lecon:$activite');
    final c = _carte;
    final v = nb.clamp(0, 3);
    if ((c[activite] ?? 0) >= v) return;
    c[activite] = v;
    await _prefs.setStringList(cle(_cle), [for (final e in c.entries) '${e.key}:${e.value}']);
    notifyListeners();
  }

  String get surnom => _prefs.getString(cle(_cleSurnom)) ?? '';
  Future<void> changerSurnom(String s) async {
    await _prefs.setString(cle(_cleSurnom), s.trim());
    notifyListeners();
  }

  /// L'accueil (présentation puis tutoriel) a déjà été vu sur cet appareil.
  bool get accueilVu => _prefs.getBool(_cleAccueil) ?? false;
  Future<void> marquerAccueilVu() async {
    await _prefs.setBool(_cleAccueil, true);
    notifyListeners();
  }

  /// La visite guidée des boutons est à faire : après la présentation, ou redemandée dans l'espace Parents.
  bool get visite => _prefs.getBool('visite_v1') ?? false;
  Future<void> demanderVisite() => _changerVisite(true);
  Future<void> terminerVisite() async {
    await _prefs.setBool('visite_cours_v1', true); // la suite : la page d'un cours, à la première leçon ouverte
    await _changerVisite(false);
  }

  /// La visite de la page d'un cours est à faire à la prochaine leçon ouverte.
  bool get visiteCours => _prefs.getBool('visite_cours_v1') ?? false;
  Future<void> terminerVisiteCours() => _prefs.setBool('visite_cours_v1', false);
  /// La visite de « Riko chaque jour » : à la première ouverture de la page, puis avec son bouton d'aide.
  bool get visiteReseaux => !(_prefs.getBool('visite_reseaux_vue_v1') ?? false);
  Future<void> terminerVisiteReseaux() => _prefs.setBool('visite_reseaux_vue_v1', true);
  Future<void> _changerVisite(bool v) async {
    await _prefs.setBool('visite_v1', v);
    notifyListeners();
  }

  /// Renardeau a déjà présenté « Mon école » (à la première ouverture de la carte).
  bool get ecoleVue => _prefs.getBool('ecole_v1') ?? false;
  Future<void> marquerEcoleVue() => _prefs.setBool('ecole_v1', true);

  /// La petite musique de fond.
  bool get musique => _prefs.getBool('musique_v1') ?? true;
  Future<void> changerMusique(bool v) async {
    await _prefs.setBool('musique_v1', v);
    notifyListeners();
  }

  /// Les bruitages du circuit des jeux (moteur, étoiles, fanfare). Par défaut : comme la musique de l'application.
  bool get sonsCircuit => _prefs.getBool('sons_circuit_v1') ?? musique;
  Future<void> changerSonsCircuit(bool v) async {
    await _prefs.setBool('sons_circuit_v1', v);
    notifyListeners();
  }

  /// Les réglages du monde des éléments, changés sans en sortir (jeux-src/aventure-reglages.js). Au début, un enfant qui avait coupé les
  /// bruitages garde ce silence, mais il entend la voix de Riko : elle ne dépend plus d'eux.
  Map<String, Object?> get reglagesAventure {
    Object? garde;
    try {
      garde = jsonDecode(_prefs.getString('aventure_reglages_v1') ?? '{}');
    } on FormatException {
      garde = null;
    }
    final fond = sonsCircuit ? 1 : 0;
    return {'voix': 1, 'musique': fond, 'fond': fond, ...trierReglages(garde)};
  }

  /// Des volumes de 0 à 1 et des choix oui ou non ; tout le reste est ignoré.
  static Map<String, Object?> trierReglages(Object? r) => {
        if (r is Map) ...{
          for (final k in const ['voix', 'musique', 'fond', 'sens'])
            if (r[k] case final num v when v >= 0 && v <= 1) k: v,
          for (final k in const ['pencher', 'vue', 'gauche', 'vibre'])
            if (r[k] case final bool v) k: v,
        },
      };
  Future<void> garderReglagesAventure(Object? r) => _prefs.setString('aventure_reglages_v1', jsonEncode(trierReglages(r)));

  /// Renardeau lit les textes tout seul à l'ouverture d'un écran.
  bool get lectureAuto => _prefs.getBool(_cleVoix) ?? true;
  Future<void> changerLectureAuto(bool v) async {
    await _prefs.setBool(_cleVoix, v);
    notifyListeners();
  }

  // ---- Jeux 3D : étoiles et record par jeu. Ils ne comptent pas dans les
  // 90 étoiles des activités : gagner à un jeu n'est pas « avoir appris ».
  Map<String, (int, int)> get _jeux => {
        for (final e in _prefs.getStringList(cle(_cleJeux)) ?? const <String>[])
          if (e.split(':').length == 3) e.split(':')[0]: (int.parse(e.split(':')[1]), int.parse(e.split(':')[2])),
      };
  int etoilesJeu(String id) => _jeux[id]?.$1 ?? 0;
  int get etoilesJeux => _jeux.values.fold(0, (n, j) => n + j.$1);
  int recordJeu(String id) => _jeux[id]?.$2 ?? 0;

  /// Un jeu s'ouvre quand l'enfant a terminé [seuil] activités, ou, s'il est
  /// lié à une activité précise, quand celle-ci est faite.
  bool jeuOuvert(int seuil, {int? activite}) => activite != null ? faite(activite) : terminees >= seuil;

  /// Garde le meilleur résultat. Renvoie vrai si le record est battu.
  Future<bool> noterJeu(String id, {required int etoiles, required int score}) async {
    await _faitAujourdhui('jeu:$id');
    final j = _jeux;
    final (e0, s0) = j[id] ?? (0, 0);
    j[id] = (etoiles > e0 ? etoiles.clamp(0, 3) : e0, score > s0 ? score : s0);
    await _prefs.setStringList(cle(_cleJeux), [for (final x in j.entries) '${x.key}:${x.value.$1}:${x.value.$2}']);
    notifyListeners();
    return score > s0;
  }

  // ---- Défi du jour : 1 jour, 1 leçon, 1 jeu ----

  static String cleJour(DateTime d) => '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  /// Horloge du défi (remplacée dans les tests).
  static DateTime Function() maintenant = DateTime.now;
  String get _aujourdhui => cleJour(maintenant());

  /// Ce qui a été fait aujourd'hui (« lecon:34 », « jeu:tri ») ; la liste repart à zéro chaque jour.
  Set<String> get _duJour {
    final l = _prefs.getStringList(cle('faits_du_jour_v1')) ?? const [];
    return {for (final e in l) if (e.startsWith('$_aujourdhui|')) e.substring(11)};
  }

  bool faitAujourdhui(String fait) => _duJour.contains(fait);

  Future<void> _faitAujourdhui(String fait) async {
    final d = _duJour..add(fait);
    await consigner(fait);
    await _prefs.setStringList(cle('faits_du_jour_v1'), [for (final e in d) '$_aujourdhui|$e']);
    final defi = defiEnregistre;
    if (defi != null && d.contains('lecon:${defi.$1}') && d.contains('jeu:${defi.$2}')) {
      final jours = joursDefis..add(_aujourdhui);
      await _prefs.setStringList(cle('defis_reussis_v1'), jours.toList()..sort());
    }
    notifyListeners();
  }

  /// Le journal des quatre dernières semaines, pour le bilan des parents : « aaaa-mm-jj|lecon:34 », « …|jeu:tri »,
  /// « …|revue:34-2 », « …|acquise:34-2 ».
  List<String> get journal => _prefs.getStringList(cle('journal_v1')) ?? const [];

  Future<void> consigner(String fait) async {
    final m = maintenant();
    final debut = cleJour(DateTime(m.year, m.month, m.day - 27));
    final l = {for (final e in journal) if (e.compareTo(debut) >= 0) e}..add('$_aujourdhui|$fait');
    await _prefs.setStringList(cle('journal_v1'), l.toList());
    await noterSaison(fait);
  }

  /// Le défi tiré pour aujourd'hui (leçon, jeu), s'il l'a déjà été.
  (int, String)? get defiEnregistre {
    final p = (_prefs.getString(cle('defi_v1')) ?? '').split('|');
    if (p.length != 3 || p[0] != _aujourdhui) return null;
    final n = int.tryParse(p[1]);
    return n == null ? null : (n, p[2]);
  }

  Future<void> enregistrerDefi(int lecon, String jeu) => _prefs.setString(cle('defi_v1'), '$_aujourdhui|$lecon|$jeu');

  Set<String> get joursDefis => {...?_prefs.getStringList(cle('defis_reussis_v1'))};
  bool get defiReussi => joursDefis.contains(_aujourdhui);

  /// Jours de suite avec le défi réussi, en comptant hier si celui d'aujourd'hui reste à faire.
  int get serieDefis {
    final jours = joursDefis;
    var d = maintenant();
    if (!jours.contains(cleJour(d))) d = d.subtract(const Duration(days: 1));
    var n = 0;
    while (jours.contains(cleJour(d))) {
      n++;
      d = DateTime(d.year, d.month, d.day - 1);
    }
    return n;
  }

  /// Rappel du défi chaque jour à 17 h, activé par un adulte.
  bool get rappelDefi => _prefs.getBool('rappel_17h_v1') ?? false;
  Future<void> changerRappelDefi(bool v) async {
    await _prefs.setBool('rappel_17h_v1', v);
    notifyListeners();
  }

  Future<void> toutEffacer() async {
    for (final c in [...LecteurDeRiko.cles, ...GrandLecteur.clesCartes, 'livres_geste_v1', JardinDesMots.cleJardin, JardinDesMots.clePoemes, CodesSecrets.cleCodes, 'faits_du_jour_v1', 'defi_v1', 'defis_reussis_v1', 'revisions_v1', 'journal_v1', 'collection_v1', 'pays_v1', 'aventure_v1', 'devoirs_v1', 'ultras_v1', 'duels_v1', 'niveau_scolaire_v1', 'scolarite_v1', 'coop_v1', 'parcours_jour_v1', 'atelier_pratique_v1', 'vus_en_route_v1', ...SaisonsDeRiko.cles, ...AnniversaireDeRiko.cles]) {
      await _prefs.remove(cle(c));
    }
    await _prefs.remove(cle(_cleJeux));
    await _prefs.remove(cle(_cle));
    await _prefs.remove(cle(_cleSurnom));
    notifyListeners();
  }
}
