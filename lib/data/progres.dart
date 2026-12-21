import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Étoiles gagnées par activité (0 à 3), gardées sur l'appareil uniquement.
/// Aucune donnée ne quitte le téléphone : pas de compte, pas de serveur.
class Progres extends ChangeNotifier {
  Progres(this._prefs);
  final SharedPreferences _prefs;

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
    final j = _jeux;
    final (e0, s0) = j[id] ?? (0, 0);
    j[id] = (etoiles > e0 ? etoiles.clamp(0, 3) : e0, score > s0 ? score : s0);
    await _prefs.setStringList(_cleJeux, [for (final x in j.entries) '${x.key}:${x.value.$1}:${x.value.$2}']);
    notifyListeners();
    return score > s0;
  }

  Future<void> toutEffacer() async {
    await _prefs.remove(_cleJeux);
    await _prefs.remove(_cle);
    await _prefs.remove(_cleSurnom);
    notifyListeners();
  }
}
