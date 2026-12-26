import 'progres.dart';

/// Un bout de mot : une syllabe, ou des lettres muettes (« le t de chat »).
class Bout {
  const Bout(this.texte, {this.muet = false});
  final String texte;
  final bool muet;
  @override
  bool operator ==(Object o) => o is Bout && o.texte == texte && o.muet == muet;
  @override
  int get hashCode => Object.hash(texte, muet);
  @override
  String toString() => muet ? '($texte)' : texte;
}

/// Les mots découpés comme à l'école : ba-na-ne, cho-co-la(t). Tout se calcule dans le téléphone.
abstract final class Syllabes {
  static const _voyelles = 'aeiouyàâäéèêëîïôöùûüœæ';
  static bool _v(String c) => _voyelles.contains(c);

  /// Deux consonnes qui restent ensemble.
  static const _soudees = {'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'vr', 'ch', 'ph', 'th', 'gn', 'qu', 'gu'};

  /// Deux voyelles qui se séparent : thé-âtre, no-ël.
  static bool _separees(String a, String b) => 'ëïü'.contains(b) || (a == 'é' && b != 'e') || (a == 'a' && b == 'o') || (a == 'o' && 'aé'.contains(b)) || (b == 'é' && 'aou'.contains(a));

  /// Des mots courants dont la dernière consonne s'entend.
  static const _sonores = {'bus', 'ours', 'fils', 'mars', 'os', 'as', 'plus', 'tennis', 'sens', 'vis', 'jadis', 'cactus', 'virus', 'atlas', 'maïs', 'lis', 'iris', 'est', 'ouest', 'sept', 'huit', 'net', 'août', 'cap', 'stop', 'clip', 'slip', 'sud', 'gaz', 'six', 'dix', 'index', 'silex', 'lynx', 'zut', 'but', 'cobaye', 'fez', 'jazz', 'quiz', 'brut', 'direct', 'correct', 'crocus', 'hibiscus', 'cosmos', 'albatros', 'rhinocéros', 'bis', 'gratis'};

  /// Les lettres qu'on ne dit pas, à la fin du mot.
  static int _muettes(String m) {
    if (m.length < 3 || _sonores.contains(m)) return 0;
    var n = 0;
    bool consonneMuette(String c) => 'sxtdzp'.contains(c);
    if (m.endsWith('ez') || m.endsWith('es') && m.length == 3) return 1;
    // un pluriel, puis une autre lettre muette dessous : cha(ts)
    while (n < 2 && m.length - n > 2 && consonneMuette(m[m.length - n - 1])) {
      n++;
    }
    final r = m.substring(0, m.length - n);
    // une syllabe garde toujours une voyelle ; « e » final : lun(e), mais pas « le », ni « prune » coupé en pru-ne
    if (!r.split('').any(_v)) return 0;

    return n;
  }

  /// « banane » → ba, na, ne ; « chocolat » → cho, co, la, (t).
  static List<Bout> couper(String mot) {
    final m = mot.toLowerCase();
    if (!RegExp(r"^[a-zàâäéèêëîïôöùûüçœæ'’-]+$").hasMatch(m)) return [Bout(mot)];
    final joint = m.indexOf(RegExp("[-'’]"));
    if (joint > 0 && joint < m.length - 1) return [...couper(mot.substring(0, joint)), Bout(mot[joint], muet: true), ...couper(mot.substring(joint + 1))];
    final fin = m.length - _muettes(m), coupes = <int>[];
    // les groupes de voyelles ; le « u » de « qu » et « gu » n'en est pas un
    final noyaux = <(int, int)>[];
    var i = 0;
    while (i < fin) {
      final deQu = m[i] == 'u' && i > 0 && (m[i - 1] == 'q' || m[i - 1] == 'g') && i + 1 < fin && _v(m[i + 1]);
      if (!_v(m[i]) || deQu || (m[i] == 'y' && i + 1 < fin && _v(m[i + 1]))) {
        i++;
        continue;
      }
      var j = i + 1;
      while (j < fin && _v(m[j]) && !_separees(m[j - 1], m[j]) && !(m[j] == 'y' && j + 1 < fin && _v(m[j + 1]))) {
        j++;
      }
      // « -ille » à la fin ne fait qu'un son : ci-trouille, fa-mille
      if (RegExp(r'^i?lle$').hasMatch(m.substring(j, fin)) && m[j - 1] == 'i' && !const {'ville', 'mille', 'tranquille'}.contains(m.substring(0, fin))) j = fin;
      noyaux.add((i, j));
      i = j;
    }
    for (var k = 0; k + 1 < noyaux.length; k++) {
      final a = noyaux[k].$2, b = noyaux[k + 1].$1, n = b - a;
      if (n <= 1) {
        coupes.add(a);
      } else {
        final deux = m.substring(b - 2, b);
        // « qu » et « gu » : la consonne et son u vont avec la voyelle qui suit
        final soude = _soudees.contains(deux);
        coupes.add(soude ? b - 2 - (n > 2 && _soudees.contains(m.substring(b - 3, b - 1)) && deux == 'qu' ? 1 : 0) : b - 1);
      }
    }
    final bornes = [0, ...coupes, fin];
    return [
      for (var k = 0; k + 1 < bornes.length; k++)
        if (bornes[k] < bornes[k + 1])
          if (k == 0 && m.startsWith('h') && bornes[1] > 1) ...[Bout(mot[0], muet: true), Bout(mot.substring(1, bornes[1]))] else Bout(mot.substring(bornes[k], bornes[k + 1])),
      if (fin < m.length) Bout(mot.substring(fin), muet: true),
    ];
  }

  /// Les morceaux à remettre dans l'ordre : les lettres muettes restent avec leur syllabe.
  static List<String> wagons(String mot) {
    final o = <String>[];
    var avant = '';
    for (final b in couper(mot)) {
      if (b.muet && o.isEmpty) {
        avant += b.texte;
      } else if (b.muet) {
        o.last += b.texte;
      } else {
        o.add(avant + b.texte);
        avant = '';
      }
    }
    return o.isEmpty ? [mot] : o;
  }

  static final _mot = RegExp(r"[A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:['’-][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*['’]?");

  /// Le texte d'une page : ses mots, et ce qu'il y a entre eux.
  static List<(String, bool)> decouper(String texte) {
    final o = <(String, bool)>[];
    var i = 0;
    for (final m in _mot.allMatches(texte)) {
      if (m.start > i) o.add((texte.substring(i, m.start), false));
      o.add((m[0]!, true));
      i = m.end;
    }
    if (i < texte.length) o.add((texte.substring(i), false));
    return o;
  }

  static List<String> mots(String texte) => [for (final (t, mot) in decouper(texte)) if (mot) t];

  /// Les phrases d'une page, assez courtes pour un jeu.
  static List<String> phrases(String texte, {int min = 3, int max = 9}) => [
        for (final p in texte.replaceAll('\u00a0', ' ').split(RegExp(r'(?<=[.!?…])\s+|\s/\s|[«»]')))
          if (mots(p).length case final n when n >= min && n <= max) p.trim(),
      ];
}

/// Les sons qu'on peut chercher sans se tromper dans un texte : l'écriture, et ce qui y ressemble sans se dire pareil.
class SonCherche {
  const SonCherche(this.nom, this.ecrit, [this.sauf]);
  final String nom, ecrit;
  final String? sauf;
  bool dans(String mot) {
    final m = mot.toLowerCase();
    return RegExp(ecrit).hasMatch(m) && (sauf == null || !RegExp(sauf!).hasMatch(m));
  }

  /// Un mot à ne pas proposer du tout : on hésiterait.
  bool hesite(String mot) => sauf != null && RegExp(sauf!).hasMatch(mot.toLowerCase());

  static const tous = [
    SonCherche('ou', 'o[uùû]', 'oui|oue|oua|ouï|oû'),
    SonCherche('oi', 'o[iî]', 'oin|oig|oy|oï|ouin'),
    SonCherche('ch', 'ch', 'ch[lrn]|écho|orch|chœ|techn|psych'),
    SonCherche('v', 'v', 'w'),
    SonCherche('f', 'f', 'ph'),
    SonCherche('m', 'm', '[aeiou]m([bp]|\$)'),
    SonCherche('l', 'l', 'il|ill'),
    SonCherche('r', 'r', 'er\$|ers\$'),
    SonCherche('on', 'on', 'on[naeiouyéè]|om|onsieur'),
    SonCherche('gn', 'gn'),
  ];
}

/// Le jardin des mots : un mot réussi trois fois devient une fleur.
extension JardinDesMots on Progres {
  static const cleJardin = 'jardin_mots_v1', clePoemes = 'poemes_coeur_v1';
  static const assez = 3;
  Map<String, int> get jardin => {for (final e in prefs.getStringList(cle(cleJardin)) ?? const <String>[]) e.split(':').first: int.tryParse(e.split(':').last) ?? 0};
  List<String> get fleurs => [for (final e in jardin.entries) if (e.value >= assez) e.key];

  /// Vrai quand le mot vient de fleurir.
  Future<bool> motReussi(String mot) async {
    final m = jardin, k = mot.toLowerCase(), n = (m[k] ?? 0) + 1;
    if (n > assez) return false;
    m[k] = n;
    await prefs.setStringList(cle(cleJardin), [for (final e in m.entries) '${e.key}:${e.value}']);
    rafraichir();
    return n == assez;
  }

  /// La ceinture du lecteur : son rang, et les fleurs qu'il faut pour la suivante.
  static const ceintures = [('blanche', 0, 0xFFFFFFFF), ('jaune', 5, 0xFFF7C93E), ('orange', 15, 0xFFE8731A), ('verte', 30, 0xFF2E8B57), ('bleue', 60, 0xFF2864B7), ('marron', 100, 0xFF8E5628), ('noire', 200, 0xFF23324A)];
  int get ceinture => ceintures.lastIndexWhere((c) => fleurs.length >= c.$2);

  /// Les poèmes sus : « poesie-03:jour:étape ». On les redit un jour, trois jours, puis sept jours après.
  static const _revoir = [1, 3, 7];
  Map<String, (String, int)> get poemes => {
        for (final e in prefs.getStringList(cle(clePoemes)) ?? const <String>[])
          if (e.split(':') case [final id, final jour, final n]) id: (jour, int.tryParse(n) ?? 0),
      };
  Future<void> poemeSu(String id) async {
    final m = poemes, avant = m[id], jour = Progres.cleJour(Progres.maintenant());
    if (avant != null && avant.$1 == jour) return;
    m[id] = (jour, (avant?.$2 ?? -1) + 1);
    await prefs.setStringList(cle(clePoemes), [for (final e in m.entries) '${e.key}:${e.value.$1}:${e.value.$2}']);
    rafraichir();
  }

  /// Les poèmes à redire aujourd'hui.
  List<String> get poemesARevoir {
    final t = Progres.maintenant();
    return [
      for (final MapEntry(:key, :value) in poemes.entries)
        if (value.$2 < _revoir.length)
          if (DateTime.tryParse(value.$1) case final d? when DateTime.utc(t.year, t.month, t.day).difference(DateTime.utc(d.year, d.month, d.day)).inDays >= _revoir[value.$2]) key,
    ];
  }
}
