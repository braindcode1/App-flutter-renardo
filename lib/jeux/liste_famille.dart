import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:flutter/foundation.dart';

import '../data/courses.dart';
import '../data/eleves.dart';
import 'partie_en_ligne.dart';

/// La même liste de courses sur les téléphones de la famille, reliés au même Wi-Fi par un code de cinq signes.
/// Comme les jeux à deux : les téléphones se parlent directement, sans Internet, sans compte et sans serveur.
/// Il ne passe que des recettes, des aliments et des élèves connus de l'application ([Courses] refuse le reste).
/// Une fois séparés, chacun garde sa liste ; au prochain code, les changements se rejoignent.
class ListeEnFamille extends ChangeNotifier {
  ListeEnFamille._(this.courses, this.moi, this.invite) {
    courses.envoyer = (m) => _tous({'t': 'cases', 'm': m});
  }

  static const port = PartieEnLigne.port + 1, maxInvites = 7, _essais = 6, _paquet = 200;

  /// Le partage en cours sur ce téléphone.
  static final enCours = ValueNotifier<ListeEnFamille?>(null);
  final Courses courses;
  final Eleve moi;

  /// true : ce téléphone a tapé le code d'un autre.
  final bool invite;
  String code = '';
  bool fini = false;
  HttpServer? _serveur;
  Timer? _fenetre;

  /// Les téléphones reliés, et l'élève de chacun.
  final _liens = <WebSocket, Eleve?>{};
  final _recus = <WebSocket, int>{};
  List<Eleve> get famille => [moi, ..._liens.values.nonNulls];

  static Future<ListeEnFamille> creer(Courses courses, Eleve moi, {@visibleForTesting InternetAddress? sur, Random? hasard}) async {
    final ici = sur ?? await PartieEnLigne.adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final s = await HttpServer.bind(ici, port, shared: false), l = ListeEnFamille._(courses, moi, false);
    l
      .._serveur = s
      ..code = PartieEnLigne.coder(ici, (hasard ?? Random.secure()).nextInt(512))
      .._veiller();
    var faux = 0;
    s.listen((q) async {
      final bon = q.uri.path == '/courses' && q.headers.value('origin') == null && q.uri.queryParameters['code'] == l.code;
      if (!bon || l._liens.length >= maxInvites || !WebSocketTransformer.isUpgradeRequest(q)) {
        q.response.statusCode = HttpStatus.forbidden;
        await q.response.close();
        if (!bon && ++faux >= _essais) l.fermer();
        return;
      }
      try {
        l._relier(await WebSocketTransformer.upgrade(q));
      } catch (_) {
        // parti pendant la connexion
      }
    });
    return enCours.value = l;
  }

  /// Lève [FormatException] si le code est mal écrit, [SocketException] si personne ne répond.
  static Future<ListeEnFamille> rejoindre(String code, Courses courses, Eleve moi, {@visibleForTesting InternetAddress? depuis}) async {
    final ici = depuis ?? await PartieEnLigne.adresse();
    if (ici == null) throw const SocketException('pas de Wi-Fi');
    final but = PartieEnLigne.decoder(code, ici);
    if (but == null) throw const FormatException('code');
    final WebSocket lien;
    try {
      lien = await WebSocket.connect('ws://${but.adresse.address}:$port/courses?code=${PartieEnLigne.coder(but.adresse, but.secret)}').timeout(const Duration(seconds: 6));
    } on TimeoutException {
      throw const SocketException('personne');
    } on WebSocketException {
      throw const SocketException('refusé');
    }
    final l = ListeEnFamille._(courses, moi, true)
      .._veiller()
      .._relier(lien);
    return enCours.value = l;
  }

  void _veiller() => _fenetre = Timer.periodic(const Duration(seconds: 1), (_) => _recus.clear());

  void _relier(WebSocket lien) {
    if (fini) return unawaited(lien.close());
    lien.pingInterval = const Duration(seconds: 5);
    _liens[lien] = null;
    lien.listen((m) => _lire(lien, m), onDone: () => _partir(lien), onError: (Object _) => _partir(lien), cancelOnError: true);
    lien.add(jsonEncode({'t': 'bonjour', 'p': moi.id}));
    // toute la liste, par petits paquets
    final tout = courses.etat.entries.toList();
    for (var i = 0; i < tout.length; i += _paquet) {
      lien.add(jsonEncode({'t': 'cases', 'm': Map.fromEntries(tout.skip(i).take(_paquet))}));
    }
    notifyListeners();
  }

  void _tous(Map<String, Object?> m, {WebSocket? sauf}) {
    final s = jsonEncode(m);
    for (final l in _liens.keys) {
      if (l != sauf) l.add(s);
    }
  }

  void _lire(WebSocket lien, Object? brut) {
    final n = _recus[lien] = (_recus[lien] ?? 0) + 1;
    if (brut is! String || brut.length > 24000 || n > 120) return _partir(lien);
    final Object? m;
    try {
      m = jsonDecode(brut);
    } on FormatException {
      return _partir(lien);
    }
    if (m is! Map) return _partir(lien);
    final paquet = m;
    switch (paquet['t']) {
      case 'bonjour' when _liens[lien] == null:
        final e = eleves.where((e) => e.id == paquet['p']).firstOrNull;
        if (e == null) return _partir(lien);
        _liens[lien] = e;
        notifyListeners();
      case 'cases' when paquet['m'] is Map:
        courses.recevoir(paquet['m']);
        // celui qui a donné le code fait suivre aux autres
        if (!invite) _tous({'t': 'cases', 'm': paquet['m']}, sauf: lien);
    }
  }

  void _partir(WebSocket lien) {
    if (!_liens.containsKey(lien)) return;
    _liens.remove(lien);
    unawaited(lien.close());
    if (invite) return fermer();
    if (!fini) notifyListeners();
  }

  void fermer() {
    if (fini) return;
    fini = true;
    courses.envoyer = null;
    _fenetre?.cancel();
    for (final l in _liens.keys.toList()) {
      unawaited(l.close());
    }
    _liens.clear();
    unawaited(_serveur?.close(force: true));
    if (enCours.value == this) enCours.value = null;
    notifyListeners();
  }
}
