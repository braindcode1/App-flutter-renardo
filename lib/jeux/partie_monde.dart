import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/foundation.dart';

import '../data/avatar.dart';
import '../data/eleves.dart';
import '../data/personnages.dart';
import 'partie_en_ligne.dart';

/// Un ami relié : le personnage qu'il a choisi, et ses vêtements. [n] : sa place dans la partie (0 : celui qui a donné le code).
class AmiMonde {
  AmiMonde(this.n, this.perso, this.tenue);
  final int n;
  final Personnage perso;
  final String tenue;

  /// Pour les autres téléphones.
  Map<String, Object?> versPaquet() => {'n': n, 'p': perso.id, 'u': tenue};

  /// Pour la scène (jeux-src/aventure-amis.js).
  Map<String, Object?> versScene() => {'t': 'la', ...versPaquet(), 'nom': perso.nom, 'voix': perso is Eleve ? Avatar.voixDe(perso as Eleve) : 'garcon'};

  static AmiMonde? lire(int n, Object? p, Object? u) {
    final perso = personnages.followedBy(eleves).where((x) => x.id == p).firstOrNull;
    return perso == null ? null : AmiMonde(n, perso, perso is Eleve ? Tenue.lire(u is String ? u : null, perso).code : '');
  }
}

/// Le monde des éléments à plusieurs : jusqu'à [places] téléphones du même Wi-Fi (ou d'un partage de connexion), avec un code de cinq
/// signes. Celui qui donne le code fait passer les nouvelles aux autres. Rien ne va sur Internet : ni compte, ni serveur. Seuls voyagent
/// le personnage, ses vêtements, sa place dans le monde et des mots tout faits ([motsRecre]) ; jamais de texte libre, de prénom, de son
/// ni d'image. Chaque paquet reçu est vérifié, et un téléphone qui triche est déconnecté.
class PartieMonde extends ChangeNotifier {
  PartieMonde._(this.moi, this.tenue, this.hote);

  static const places = 6, port = 47322, _essais = 12, _mondes = {'arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'harmonie', 'ile', 'famille', 'grand', 'gourmand'};

  final Personnage moi;
  final String tenue;

  /// Vrai : ce téléphone a donné le code.
  final bool hote;
  String code = '';
  bool finie = false;
  final _amis = <int, AmiMonde>{};
  Iterable<AmiMonde> get amis => _amis.values;

  final _nouvelles = StreamController<Map<String, Object?>>.broadcast();

  /// Ce que la scène doit montrer : `la`, `e`, `mot`, `part`, `fin`.
  Stream<Map<String, Object?>> get nouvelles => _nouvelles.stream;

  HttpServer? _serveur;

  /// Chez l'hôte : un lien par invité ; chez l'invité : un seul, vers l'hôte (0).
  final _liens = <int, WebSocket>{};
  final _recus = <int, int>{};
  Timer? _fenetre, _accueil;

  static Future<PartieMonde> creer(Personnage moi, String tenue, {@visibleForTesting InternetAddress? sur, Random? hasard}) async {
    final ici = sur ?? await PartieEnLigne.adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final p = PartieMonde._(moi, tenue, true), secret = (hasard ?? Random.secure()).nextInt(512);
    p.code = PartieEnLigne.coder(ici, secret);
    var faux = 0;
    final s = p._serveur = await HttpServer.bind(ici, port, shared: false);
    p._compter();
    s.listen((q) async {
      final bon = q.uri.path == '/monde' && q.headers.value('origin') == null && q.uri.queryParameters['code'] == p.code;
      final n = [for (var i = 1; i < places; i++) i].where((i) => !p._liens.containsKey(i) && !p._pris.contains(i)).firstOrNull;
      if (!bon || n == null || !WebSocketTransformer.isUpgradeRequest(q)) {
        q.response.statusCode = HttpStatus.forbidden;
        await q.response.close();
        if (!bon && ++faux >= _essais) p.fermer();
        return;
      }
      p._pris.add(n);
      try {
        p._brancher(n, await WebSocketTransformer.upgrade(q));
      } catch (_) {
        // il est parti pendant la connexion
      } finally {
        p._pris.remove(n);
      }
    });
    return p;
  }

  /// Les places des invités en train d'arriver.
  final _pris = <int>{};

  /// Lève [FormatException] si le code est mal écrit, [SocketException] si personne ne répond (ou si la partie est complète).
  static Future<PartieMonde> rejoindre(String code, Personnage moi, String tenue, {@visibleForTesting InternetAddress? depuis}) async {
    final ici = depuis ?? await PartieEnLigne.adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final but = PartieEnLigne.decoder(code, ici);
    if (but == null) throw const FormatException('code');
    final p = PartieMonde._(moi, tenue, false)..code = PartieEnLigne.coder(but.adresse, but.secret);
    try {
      final lien = await WebSocket.connect('ws://${but.adresse.address}:$port/monde?code=${p.code}').timeout(const Duration(seconds: 6));
      p._compter();
      p._brancher(0, lien);
    } on TimeoutException {
      throw const SocketException('personne');
    } on WebSocketException {
      throw const SocketException('refusé');
    }
    p._envoyer(0, {'t': 'bonjour', 'p': moi.id, 'u': tenue});
    // un hôte qui n'accueille pas n'en est pas un
    p._accueil = Timer(const Duration(seconds: 6), () => p._amis.isEmpty ? p.fermer() : null);
    return p;
  }

  void _compter() => _fenetre = Timer.periodic(const Duration(seconds: 1), (_) => _recus.clear());

  void _brancher(int n, WebSocket lien) {
    if (finie) {
      unawaited(lien.close());
      return;
    }
    _liens[n] = lien..pingInterval = const Duration(seconds: 4);
    lien.listen((x) => _lire(n, lien, x), onDone: () => _parti(n, lien), onError: (Object _) => _parti(n, lien), cancelOnError: true);
  }

  void _envoyer(int n, Map<String, Object?> m) => _liens[n]?.add(jsonEncode(m));

  /// L'hôte prévient tous ses invités, sauf [sauf].
  void _relayer(Map<String, Object?> m, {int? sauf}) {
    final t = jsonEncode(m);
    for (final e in _liens.entries) {
      if (e.key != sauf && _amis.containsKey(e.key)) e.value.add(t);
    }
  }

  void _dehors(int n) {
    final lien = _liens[n];
    if (lien == null) return;
    unawaited(lien.close());
    _parti(n, lien);
  }

  void _parti(int n, WebSocket lien) {
    if (!identical(_liens[n], lien)) return;
    _liens.remove(n);
    _recus.remove(n); // le prochain à cette place repart de zéro
    if (!hote) return fermer();
    if (_amis.remove(n) == null) return;
    _relayer({'t': 'part', 'n': n});
    _dire({'t': 'part', 'n': n});
    notifyListeners();
  }

  void _dire(Map<String, Object?> m) => _nouvelles.isClosed ? null : _nouvelles.add(m);

  // ---- ce que fait l'enfant

  /// Sa place, dite par la scène.
  void place(Object? e) {
    if (lirePlace(e) case final x?) hote ? _relayer({'t': 'e', 'n': 0, 'e': x}) : _envoyer(0, {'t': 'e', 'e': x});
  }

  void dire(String id) {
    if (!motsRecre.any((m) => m.id == id)) return;
    hote ? _relayer({'t': 'mot', 'n': 0, 'id': id}) : _envoyer(0, {'t': 'mot', 'id': id});
  }

  /// Un monde connu, et des nombres raisonnables ; tout le reste est refusé.
  @visibleForTesting
  static Map<String, Object?>? lirePlace(Object? e) {
    if (e is! Map || !_mondes.contains(e['m'])) return null;
    final r = <String, Object?>{'m': e['m']};
    for (final (c, max) in const [('x', 20000), ('z', 20000), ('h', 60), ('a', 7), ('v', 80)]) {
      final v = e[c];
      if (v is! num || !v.isFinite || v.abs() > max) return null;
      r[c] = v;
    }
    final k = e['k'];
    if (k != null && (k is! String || !RegExp(r'^[a-z-]{1,16}$').hasMatch(k))) return null;
    return r..['k'] = k;
  }

  void _lire(int de, WebSocket lien, Object? brut) {
    // l'hôte parle pour cinq amis : il a droit à plus
    if (finie || !identical(_liens[de], lien)) return;
    if (brut is! String || brut.length > (hote ? 400 : 2000) || (_recus[de] = (_recus[de] ?? 0) + 1) > (hote ? 40 : 160)) return _dehors(de);
    final Object? m;
    try {
      m = jsonDecode(brut);
    } on FormatException {
      return _dehors(de);
    }
    if (m is! Map) return _dehors(de);
    hote ? _lireInvite(de, m) : _lireHote(m);
  }

  void _lireInvite(int n, Map<Object?, Object?> m) {
    if (m['t'] == 'bonjour' && !_amis.containsKey(n)) {
      final a = AmiMonde.lire(n, m['p'], m['u']);
      if (a == null) return _dehors(n);
      _envoyer(n, {'t': 'bienvenue', 'n': n, 'amis': [AmiMonde(0, moi, tenue).versPaquet(), for (final x in amis) x.versPaquet()]});
      _relayer({'t': 'la', ...a.versPaquet()});
      _arrive(a);
    } else if (_amis.containsKey(n)) {
      if (m['t'] == 'e') {
        if (lirePlace(m['e']) case final e?) _partager({'t': 'e', 'n': n, 'e': e});
      } else if (m['t'] == 'mot') {
        if (motsRecre.where((x) => x.id == m['id']).firstOrNull case final x?) _partager({'t': 'mot', 'n': n, 'id': x.id});
      }
    }
  }

  void _partager(Map<String, Object?> m) {
    _relayer(m, sauf: m['n'] as int);
    _montrer(m);
  }

  void _lireHote(Map<Object?, Object?> m) {
    final n = m['n'];
    switch (m['t']) {
      case 'bienvenue' when _amis.isEmpty && m['amis'] is List:
        for (final a in (m['amis'] as List).take(places).whereType<Map<Object?, Object?>>()) {
          _ajouter(a);
        }
      case 'la':
        _ajouter(m);
      case 'e' when _amis.containsKey(n):
        if (lirePlace(m['e']) case final e?) _dire({'t': 'e', 'n': n, 'e': e});
      case 'mot' when _amis.containsKey(n):
        if (motsRecre.any((x) => x.id == m['id'])) _montrer({'t': 'mot', 'n': n, 'id': m['id']});
      case 'part' when _amis.remove(n) != null:
        _dire({'t': 'part', 'n': n});
        notifyListeners();
    }
  }

  void _ajouter(Map<Object?, Object?> m) {
    if (m['n'] case final int n when n >= 0 && n < places && !_amis.containsKey(n)) {
      if (AmiMonde.lire(n, m['p'], m['u']) case final a?) _arrive(a);
    }
  }

  void _arrive(AmiMonde a) {
    _amis[a.n] = a;
    _dire(a.versScene());
    notifyListeners();
  }

  /// Un mot : la scène reçoit aussi son texte.
  void _montrer(Map<String, Object?> m) => _dire(m['t'] == 'mot' ? {...m, 'texte': motsRecre.firstWhere((x) => x.id == m['id']).texte} : m);

  void fermer() {
    if (finie) return;
    finie = true;
    _fenetre?.cancel();
    _accueil?.cancel();
    for (final l in _liens.values) {
      unawaited(l.close());
    }
    _liens.clear();
    _amis.clear();
    unawaited(_serveur?.close(force: true));
    _dire({'t': 'fin'});
    notifyListeners();
  }

  @override
  void dispose() {
    fermer();
    unawaited(_nouvelles.close());
    super.dispose();
  }
}
