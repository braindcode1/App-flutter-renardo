import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'progres.dart';

/// Contrôle parental (version 1) : code parent et temps d'usage par jour.
/// Tout reste sur l'appareil. Le code n'est jamais gardé en clair : seule son empreinte salée l'est.
class ControleParental {
  /// [profil] : l'enfant concerné (par défaut, celui qui joue). Le code est commun ; la limite et le temps, non.
  ControleParental(this.progres, {String? profil}) : _profil = profil;
  final Progres progres;
  final String? _profil;
  String _de(String cle) => Progres.cleDe(_profil ?? progres.profilActif, cle);

  static const _cleSel = 'parental_sel_v1';
  static const _cleEmpreinte = 'parental_empreinte_v1';
  static const _cleLimite = 'parental_limite_min_v1';
  static const _cleTemps = 'parental_temps_v1'; // « aaaa-mm-jj|secondes »
  static const _cleLevee = 'parental_levee_v1'; // « aaaa-mm-jj » : limite levée pour la journée
  static const _cleBonus = 'parental_bonus_v1'; // « aaaa-mm-jj|minutes » : temps ajouté par un adulte
  static const _cleHistorique = 'parental_temps_jours_v1'; // « aaaa-mm-jj|secondes », quatre semaines
  static const _cleOubli = 'parental_oubli_v1'; // code oublié : heure (ms) à partir de laquelle il peut être changé
  static const _cleEssais = 'parental_essais_v1'; // « erreurs|fin en ms »

  /// Choix proposés aux parents, en minutes. 0 = pas de limite.
  static const limitesMinutes = [0, 15, 30, 45, 60];
  static const essaisAvantAttente = 3;
  static const attente = Duration(minutes: 5);

  SharedPreferences get _p => progres.prefs;

  /// Code oublié : l'attente avant de pouvoir en choisir un autre. Assez long pour qu'un adulte le voie.
  static const delaiOubli = Duration(hours: 24);

  static String jourDuJour() => Progres.cleJour(Progres.maintenant());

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
    await _p.remove(_cleOubli);
    progres.rafraichir();
  }

  /// Fin de l'attente après trois erreurs, ou Duration.zero si on peut essayer.
  Duration get attenteRestante {
    final parts = (_p.getString(_cleEssais) ?? '0|0').split('|');
    final fin = int.tryParse(parts.length > 1 ? parts[1] : '0') ?? 0;
    final reste = DateTime.fromMillisecondsSinceEpoch(fin).difference(Progres.maintenant());
    return fin == 0 || reste.isNegative ? Duration.zero : reste;
  }

  /// Vrai si le code est bon. Trois erreurs de suite : attente de cinq minutes.
  Future<bool> verifier(String code) async {
    if (!codeDefini || attenteRestante > Duration.zero) return false;
    final sel = _p.getString(_cleSel) ?? '';
    if (_p.getString(_cleEmpreinte) == _empreinte(sel, code)) {
      await _p.remove(_cleEssais);
      if (reinitialisation != null) {
        await _p.remove(_cleOubli); // le code est retrouvé : la demande est annulée
        progres.rafraichir();
      }
      return true;
    }
    final erreurs = (int.tryParse((_p.getString(_cleEssais) ?? '0|0').split('|').first) ?? 0) + 1;
    if (erreurs >= essaisAvantAttente) {
      final fin = Progres.maintenant().add(attente).millisecondsSinceEpoch;
      await _p.setString(_cleEssais, '0|$fin');
    } else {
      await _p.setString(_cleEssais, '$erreurs|0');
    }
    return false;
  }

  // ---- Code oublié : pas de compte ni de serveur, donc pas d'e-mail. Un adulte demande un nouveau code, qui n'est
  // possible que 24 heures plus tard ; la demande se voit dans l'espace Parents, et l'ancien code l'annule.

  /// L'heure à laquelle un nouveau code pourra être choisi, si un adulte l'a demandé.
  DateTime? get reinitialisation {
    final ms = _p.getInt(_cleOubli);
    return ms == null ? null : DateTime.fromMillisecondsSinceEpoch(ms);
  }

  bool get reinitialisationPrete => reinitialisation != null && !Progres.maintenant().isBefore(reinitialisation!);

  Future<void> demanderReinitialisation() async {
    if (reinitialisation != null) return;
    await _p.setInt(_cleOubli, Progres.maintenant().add(delaiOubli).millisecondsSinceEpoch);
    progres.rafraichir();
  }

  int get limiteMinutes => _p.getInt(_de(_cleLimite)) ?? 0;

  Future<void> changerLimite(int minutes) async {
    await _p.setInt(_de(_cleLimite), minutes);
    progres.rafraichir();
  }

  int _duJour(String cle) {
    final parts = (_p.getString(_de(cle)) ?? '').split('|');
    if (parts.length < 2 || parts[0] != jourDuJour()) return 0;
    return int.tryParse(parts[1]) ?? 0;
  }

  /// Secondes d'usage aujourd'hui. Le compteur repart à zéro chaque jour.
  int get tempsAujourdhuiSec => _duJour(_cleTemps);

  /// Secondes d'usage pendant ces jours (« aaaa-mm-jj »), pour le bilan.
  int secondes(Iterable<String> jours) => [
        for (final e in _p.getStringList(_de(_cleHistorique)) ?? const <String>[])
          if (jours.contains(e.split('|').first)) int.tryParse(e.split('|').last) ?? 0,
      ].fold(0, (a, b) => a + b);

  Future<void> ajouterTemps(int secondes) async {
    if (secondes <= 0) return;
    final jour = jourDuJour(), total = tempsAujourdhuiSec + secondes;
    final autres = (_p.getStringList(_de(_cleHistorique)) ?? const <String>[]).where((e) => !e.startsWith(jour)).toList();
    await _p.setString(_de(_cleTemps), '$jour|$total');
    await _p.setStringList(_de(_cleHistorique), [...autres.skip(autres.length > 27 ? autres.length - 27 : 0), '$jour|$total']);
  }

  bool get leveeAujourdhui => _p.getString(_de(_cleLevee)) == jourDuJour();

  Future<void> leverAujourdhui() async {
    await _p.setString(_de(_cleLevee), jourDuJour());
    progres.rafraichir();
  }

  /// Ajoute du temps à partir de maintenant, pour aujourd'hui seulement.
  Future<void> prolonger(int minutes) async {
    final bonus = (tempsAujourdhuiSec / 60).ceil() - limiteMinutes + minutes;
    await _p.setString(_de(_cleBonus), '${jourDuJour()}|$bonus');
    progres.rafraichir();
  }

  /// Secondes avant la fin du temps du jour ; null s'il n'y a pas de limite aujourd'hui.
  int? get resteSec => limiteMinutes == 0 || leveeAujourdhui ? null : (limiteMinutes + _duJour(_cleBonus)) * 60 - tempsAujourdhuiSec;

  /// Vrai quand le temps du jour est épuisé et qu'un adulte n'a pas levé la limite.
  bool get limiteAtteinte => (resteSec ?? 1) <= 0;
}
