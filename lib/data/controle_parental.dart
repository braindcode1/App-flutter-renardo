import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'progres.dart';

/// Contrôle parental (version 1) : code parent et temps d'usage par jour.
/// Tout reste sur l'appareil. Le code n'est jamais gardé en clair : seule son empreinte salée l'est.
class ControleParental {
  ControleParental(this.progres);
  final Progres progres;

  static const _cleSel = 'parental_sel_v1';
  static const _cleEmpreinte = 'parental_empreinte_v1';
  static const _cleLimite = 'parental_limite_min_v1';
  static const _cleTemps = 'parental_temps_v1'; // « aaaa-mm-jj|secondes »
  static const _cleLevee = 'parental_levee_v1'; // « aaaa-mm-jj » : limite levée pour la journée
  static const _cleEssais = 'parental_essais_v1'; // « erreurs|fin en ms »

  /// Choix proposés aux parents, en minutes. 0 = pas de limite.
  static const limitesMinutes = [0, 15, 30, 45, 60];
  static const essaisAvantAttente = 3;
  static const attente = Duration(minutes: 5);

  SharedPreferences get _p => progres.prefs;

  static String jourDuJour([DateTime? t]) {
    final d = t ?? DateTime.now();
    return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
  }

  bool get codeDefini => _p.getString(_cleEmpreinte) != null;

  String _empreinte(String sel, String code) => sha256.convert(utf8.encode('$sel:$code')).toString();

  /// Enregistre un code à 4 chiffres. Remplace l'ancien.
  Future<void> definirCode(String code) async {
    if (!RegExp(r'^\d{4}$').hasMatch(code)) throw ArgumentError('Le code doit faire 4 chiffres.');
    final r = Random.secure();
    final sel = List.generate(16, (_) => r.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
    await _p.setString(_cleSel, sel);
    await _p.setString(_cleEmpreinte, _empreinte(sel, code));
    await _p.remove(_cleEssais);
    progres.rafraichir();
  }

  /// Fin de l'attente après trois erreurs, ou Duration.zero si on peut essayer.
  Duration get attenteRestante {
    final parts = (_p.getString(_cleEssais) ?? '0|0').split('|');
    final fin = int.tryParse(parts.length > 1 ? parts[1] : '0') ?? 0;
    final reste = DateTime.fromMillisecondsSinceEpoch(fin).difference(DateTime.now());
    return fin == 0 || reste.isNegative ? Duration.zero : reste;
  }

  /// Vrai si le code est bon. Trois erreurs de suite : attente de cinq minutes.
  Future<bool> verifier(String code) async {
    if (!codeDefini || attenteRestante > Duration.zero) return false;
    final sel = _p.getString(_cleSel) ?? '';
    if (_p.getString(_cleEmpreinte) == _empreinte(sel, code)) {
      await _p.remove(_cleEssais);
      return true;
    }
    final erreurs = (int.tryParse((_p.getString(_cleEssais) ?? '0|0').split('|').first) ?? 0) + 1;
    if (erreurs >= essaisAvantAttente) {
      final fin = DateTime.now().add(attente).millisecondsSinceEpoch;
      await _p.setString(_cleEssais, '0|$fin');
    } else {
      await _p.setString(_cleEssais, '$erreurs|0');
    }
    return false;
  }

  int get limiteMinutes => _p.getInt(_cleLimite) ?? 0;

  Future<void> changerLimite(int minutes) async {
    await _p.setInt(_cleLimite, minutes);
    progres.rafraichir();
  }

  /// Secondes d'usage aujourd'hui. Le compteur repart à zéro chaque jour.
  int get tempsAujourdhuiSec {
    final parts = (_p.getString(_cleTemps) ?? '').split('|');
    if (parts.length < 2 || parts[0] != jourDuJour()) return 0;
    return int.tryParse(parts[1]) ?? 0;
  }

  Future<void> ajouterTemps(int secondes) async {
    if (secondes <= 0) return;
    await _p.setString(_cleTemps, '${jourDuJour()}|${tempsAujourdhuiSec + secondes}');
  }

  bool get leveeAujourdhui => _p.getString(_cleLevee) == jourDuJour();

  Future<void> leverAujourdhui() async {
    await _p.setString(_cleLevee, jourDuJour());
    progres.rafraichir();
  }

  /// Vrai quand le temps du jour est épuisé et qu'un adulte n'a pas levé la limite.
  bool get limiteAtteinte => limiteMinutes > 0 && !leveeAujourdhui && tempsAujourdhuiSec >= limiteMinutes * 60;
}
