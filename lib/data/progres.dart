import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Étoiles gagnées par activité (0 à 3), gardées sur l'appareil uniquement.
/// Aucune donnée ne quitte le téléphone : pas de compte, pas de serveur.
class Progres extends ChangeNotifier {
  Progres(this._prefs);
  final SharedPreferences _prefs;

  /// Accès aux réglages du contrôle parental (lib/data/controle_parental.dart), même stockage que la progression.
  SharedPreferences get prefs => _prefs;
  void rafraichir() => notifyListeners();

  static const _cle = 'etoiles_v1';
  static const _cleSurnom = 'surnom_v1';
  static const _cleAccueil = 'accueil_vu_v1';
  static const _cleVoix = 'lecture_auto_v1';
  static const _cleJeux = 'jeux_v1';

  static Future<Progres> charger() async => Progres(await SharedPreferences.getInstance());

  Map<int, int> get _carte {
    final brut = _prefs.getStringList(_cle) ?? const [];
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
    await _prefs.setStringList(_cle, [for (final e in c.entries) '${e.key}:${e.value}']);
    notifyListeners();
  }

  String get surnom => _prefs.getString(_cleSurnom) ?? '';
  Future<void> changerSurnom(String s) async {
    await _prefs.setString(_cleSurnom, s.trim());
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
  Future<void> terminerVisite() => _changerVisite(false);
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

  /// Renardeau lit les textes tout seul à l'ouverture d'un écran.
  bool get lectureAuto => _prefs.getBool(_cleVoix) ?? true;
  Future<void> changerLectureAuto(bool v) async {
    await _prefs.setBool(_cleVoix, v);
    notifyListeners();
  }

  // ---- Jeux 3D : étoiles et record par jeu. Ils ne comptent pas dans les
  // 90 étoiles des activités : gagner à un jeu n'est pas « avoir appris ».
  Map<String, (int, int)> get _jeux => {
        for (final e in _prefs.getStringList(_cleJeux) ?? const <String>[])
          if (e.split(':').length == 3) e.split(':')[0]: (int.parse(e.split(':')[1]), int.parse(e.split(':')[2])),
      };
  int etoilesJeu(String id) => _jeux[id]?.$1 ?? 0;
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
    await _prefs.setStringList(_cleJeux, [for (final x in j.entries) '${x.key}:${x.value.$1}:${x.value.$2}']);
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
    final l = _prefs.getStringList('faits_du_jour_v1') ?? const [];
    return {for (final e in l) if (e.startsWith('$_aujourdhui|')) e.substring(11)};
  }

  bool faitAujourdhui(String cle) => _duJour.contains(cle);

  Future<void> _faitAujourdhui(String cle) async {
    final d = _duJour..add(cle);
    await _prefs.setStringList('faits_du_jour_v1', [for (final e in d) '$_aujourdhui|$e']);
    final defi = defiEnregistre;
    if (defi != null && d.contains('lecon:${defi.$1}') && d.contains('jeu:${defi.$2}')) {
      final jours = joursDefis..add(_aujourdhui);
      await _prefs.setStringList('defis_reussis_v1', jours.toList()..sort());
    }
    notifyListeners();
  }

  /// Le défi tiré pour aujourd'hui (leçon, jeu), s'il l'a déjà été.
  (int, String)? get defiEnregistre {
    final p = (_prefs.getString('defi_v1') ?? '').split('|');
    if (p.length != 3 || p[0] != _aujourdhui) return null;
    final n = int.tryParse(p[1]);
    return n == null ? null : (n, p[2]);
  }

  Future<void> enregistrerDefi(int lecon, String jeu) => _prefs.setString('defi_v1', '$_aujourdhui|$lecon|$jeu');

  Set<String> get joursDefis => {...?_prefs.getStringList('defis_reussis_v1')};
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
    for (final c in ['faits_du_jour_v1', 'defi_v1', 'defis_reussis_v1']) {
      await _prefs.remove(c);
    }
    await _prefs.remove(_cleJeux);
    await _prefs.remove(_cle);
    await _prefs.remove(_cleSurnom);
    notifyListeners();
  }
}
