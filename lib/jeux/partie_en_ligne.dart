import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/foundation.dart';

import '../data/avatar.dart';
import '../data/eleves.dart';
import 'recre.dart';

enum EtatPartie { attente, liee, finie }

/// Une partie entre deux téléphones du même Wi-Fi, avec un code de cinq signes. Les téléphones se parlent directement : rien ne passe
/// par Internet, aucun compte, aucun serveur. Ils n'échangent que l'élève choisi, sa tenue, les coups du jeu et des mots tout faits
/// ([motsRecre]) : jamais de texte libre, de prénom, de son ni d'image.
class PartieEnLigne extends ChangeNotifier {
  PartieEnLigne._(this.moi, this.tenue, this.cote);

  /// Sans 0, 1, I, O : on ne peut pas les confondre.
  static const signes = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', port = 47321, _essais = 6;

  final Eleve moi;
  final String tenue;

  /// 0 : celui qui a créé la partie, 1 : l'invité.
  final int cote;

  /// Le code à donner à l'ami (seulement chez celui qui invite).
  String code = '';
  EtatPartie etat = EtatPartie.attente;
  Eleve? ami;
  String? tenueAmi;

  /// Le jeu choisi par celui qui a créé la partie.
  final jeu = ValueNotifier<String?>(null);
  final _coups = StreamController<Map<String, Object?>>.broadcast(), _mots = StreamController<Mot>.broadcast();
  Stream<Map<String, Object?>> get coups => _coups.stream;
  Stream<Mot> get mots => _mots.stream;

  HttpServer? _serveur;
  WebSocket? _lien;
  Timer? _fenetre;
  int _recus = 0;

  // ---- le code : la fin de l'adresse du téléphone sur le Wi-Fi (16 bits) et un secret (9 bits)
  static String coder(InternetAddress a, int secret) {
    final o = a.rawAddress, n = (o[2] << 17) | (o[3] << 9) | secret;
    return [for (var i = 4; i >= 0; i--) signes[(n >> (5 * i)) & 31]].join();
  }

  /// [ici] : une adresse de ce téléphone, sur le même réseau. null : ce code n'en est pas un.
  static ({InternetAddress adresse, int secret})? decoder(String code, InternetAddress ici) {
    final c = code.toUpperCase().replaceAll(RegExp(r'[^A-Z0-9]'), '');
    if (c.length != 5 || c.split('').any((x) => !signes.contains(x))) return null;
    final n = c.split('').fold(0, (n, x) => (n << 5) | signes.indexOf(x)), o = ici.rawAddress;
    return (adresse: InternetAddress('${o[0]}.${o[1]}.${(n >> 17) & 255}.${(n >> 9) & 255}'), secret: n & 511);
  }

  static bool _maison(InternetAddress a) {
    final o = a.rawAddress;
    return o[0] == 10 || (o[0] == 192 && o[1] == 168) || (o[0] == 172 && o[1] >= 16 && o[1] < 32);
  }

  /// L'adresse de ce téléphone sur le Wi-Fi de la maison ; null : pas de Wi-Fi. Jamais celle du réseau mobile.
  static Future<InternetAddress?> adresse() async {
    final cartes = await NetworkInterface.list(type: InternetAddressType.IPv4);
    int rang(NetworkInterface n) => RegExp(r'^(wlan|ap|swlan|en|eth)').hasMatch(n.name) ? 0 : 1;
    cartes.sort((a, b) => rang(a) - rang(b));
    return [for (final n in cartes) if (!RegExp(r'^(rmnet|ccmni|pdp|tun|ppp)').hasMatch(n.name)) ...n.addresses].where(_maison).firstOrNull;
  }

  /// Crée une partie et attend l'ami. Lève [SocketException] sans Wi-Fi.
  static Future<PartieEnLigne> creer(Eleve moi, String tenue, {@visibleForTesting InternetAddress? sur, Random? hasard}) async {
    final ici = sur ?? await adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final p = PartieEnLigne._(moi, tenue, 0), secret = (hasard ?? Random.secure()).nextInt(512);
    p.code = coder(ici, secret);
    var faux = 0;
    final s = p._serveur = await HttpServer.bind(ici, port, shared: false);
    s.listen((q) async {
      // un code faux, une page web ou un deuxième invité : refusés ; après quelques codes faux, la partie se ferme
      final bon = q.uri.path == '/riko' && q.headers.value('origin') == null && q.uri.queryParameters['code'] == p.code;
      if (!bon || p._lien != null || !WebSocketTransformer.isUpgradeRequest(q)) {
        q.response.statusCode = HttpStatus.forbidden;
        await q.response.close();
        if (!bon && ++faux >= _essais) p.fermer();
        return;
      }
      try {
        p._relier(await WebSocketTransformer.upgrade(q));
      } catch (_) {
        // l'ami est parti pendant la connexion : on attend encore
      }
    });
    return p;
  }

  /// Rejoint la partie du [code]. Lève [FormatException] si le code est mal écrit, [SocketException] si personne ne répond.
  static Future<PartieEnLigne> rejoindre(String code, Eleve moi, String tenue, {@visibleForTesting InternetAddress? depuis}) async {
    final ici = depuis ?? await adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final but = decoder(code, ici);
    if (but == null) throw const FormatException('code');
    final p = PartieEnLigne._(moi, tenue, 1);
    try {
      final propre = coder(but.adresse, but.secret);
      p._relier(await WebSocket.connect('ws://${but.adresse.address}:$port/riko?code=$propre').timeout(const Duration(seconds: 6)));
    } on TimeoutException {
      throw const SocketException('personne');
    } on WebSocketException {
      throw const SocketException('refusé');
    }
    return p;
  }

  void _relier(WebSocket lien) {
    _lien = lien..pingInterval = const Duration(seconds: 4);
    _fenetre = Timer.periodic(const Duration(seconds: 1), (_) => _recus = 0);
    lien.listen(_lire, onDone: fermer, onError: (Object _) => fermer(), cancelOnError: true);
    _envoyer({'t': 'bonjour', 'p': moi.id, 'u': tenue});
  }

  void _envoyer(Map<String, Object?> m) => _lien?.add(jsonEncode(m));

  void choisir(String id) {
    if (cote != 0 || etat != EtatPartie.liee) return;
    _envoyer({'t': 'jeu', 'id': id});
    jeu.value = id;
  }

  /// Retour au choix du jeu.
  void quitterJeu() {
    if (jeu.value == null) return;
    _envoyer({'t': 'pause'});
    jeu.value = null;
  }

  void jouer(Map<String, Object?> coup) => switch (lireCoup(coup)) { final c? => _envoyer({'t': 'coup', 'm': c}), _ => null };
  void dire(Mot m) => _envoyer({'t': 'mot', 'id': m.id});

  /// Un coup : son nom, et des nombres raisonnables ; tout le reste est refusé.
  @visibleForTesting
  static Map<String, Object?>? lireCoup(Object? m) {
    if (m is! Map || !const {'tir', 'plonge', 'lance', 'bille', 'frappe', 'rate', 'x', 'encore'}.contains(m['k'])) return null;
    final r = <String, Object?>{'k': m['k']};
    for (final c in const ['c', 'x', 'y', 'z', 'a', 'b', 'T', 'p']) {
      final v = m[c];
      if (v == null) continue;
      if (v is! num || !v.isFinite || v.abs() > (c == 'c' ? 1e7 : 60)) return null;
      r[c] = v;
    }
    const demande = {'tir': ['x', 'y'], 'plonge': ['x'], 'lance': ['p'], 'bille': ['x', 'z'], 'frappe': ['a', 'b', 'T'], 'x': ['x']};
    return r['c'] == null || (demande[m['k']] ?? const []).any((c) => r[c] == null) ? null : r;
  }

  void _lire(Object? brut) {
    if (brut is! String || brut.length > 400 || ++_recus > 90) return fermer(); // jamais autant dans une vraie partie
    final Object? paquet;
    try {
      paquet = jsonDecode(brut);
    } on FormatException {
      return fermer();
    }
    if (paquet is! Map) return fermer();
    final m = paquet;
    switch (m['t']) {
      case 'bonjour' when ami == null:
        final e = eleves.where((e) => e.id == m['p']).firstOrNull;
        if (e == null) return fermer();
        ami = e;
        tenueAmi = Tenue.lire(m['u'] is String ? m['u'] as String : null, e).code;
        etat = EtatPartie.liee;
        notifyListeners();
      case 'jeu' when cote == 1 && jeuxRecre.any((j) => j.id == m['id']):
        jeu.value = m['id'] as String;
      case 'pause':
        jeu.value = null;
      case 'coup' when jeu.value != null:
        if (lireCoup(m['m']) case final c?) _coups.add(c);
      case 'mot':
        if (motsRecre.where((x) => x.id == m['id']).firstOrNull case final x?) _mots.add(x);
    }
  }

  void fermer() {
    if (etat == EtatPartie.finie) return;
    etat = EtatPartie.finie;
    _fenetre?.cancel();
    unawaited(_lien?.close());
    unawaited(_serveur?.close(force: true));
    notifyListeners();
  }

  @override
  void dispose() {
    fermer();
    jeu.dispose();
    _coups.close();
    _mots.close();
    super.dispose();
  }
}
