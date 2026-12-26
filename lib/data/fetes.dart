import 'package:flutter/material.dart';

import 'anniversaire.dart';
import 'progres.dart';

/// Les jours où l'école de Riko s'habille en fête. Chaque fête a ses images (assets/fetes/), ses couleurs, ce qui tombe du
/// ciel et sa voix (`fete-<name>`). Les parents allument ou éteignent chacune.
enum Fete {
  /// Avant toutes les autres : elle dure jusqu'au thème suivant, et le personnage de l'enfant prend la place de Riko.
  anniversaire('Son anniversaire', 'Joyeux anniversaire !', 'C\'est ta journée, pleine de cadeaux ! On commence par ta carte.', 'anniversaire', 'fond-anniversaire', 'riko-anniversaire', Icons.cake_rounded, Color(0xFFA62F78), Color(0xFFFFF1F5), Chute.ballons),
  annee('La fête de fin d\'année', 'C\'est la fête de l\'école !', 'Aujourd\'hui, on danse, on rit, et on dit bravo à tout le monde !', 'annee', 'fond-annee', 'riko-diplome', Icons.school_rounded, Color(0xFFD9480F), Color(0xFFFFF3C4), Chute.ballons),
  rentree('La rentrée', 'C\'est la rentrée !', 'Ton cartable est prêt ? Moi, j\'ai hâte de commencer !', 'rentree', 'fond-rentree', null, Icons.backpack_rounded, Color(0xFFB4510B), Color(0xFFFFF1DC), Chute.feuilles),
  noel('Noël', 'Joyeux Noël !', 'Le Père Noël est passé par l\'école, tout habillé de rouge et de blanc.', 'noel', 'fond-noel', 'riko-noel', Icons.card_giftcard_rounded, Color(0xFFB3262E), Color(0xFFFDEDEE), Chute.neige),
  paques('Pâques', 'Joyeuses Pâques !', 'J\'ai caché des œufs dans toute l\'école. Ouvre bien les yeux !', 'paques', 'fond-paques', 'riko-paques', Icons.egg_rounded, Color(0xFF2B7A3D), Color(0xFFE6F7E3), Chute.oeufs),
  grandsMeres('La fête des grands-mères', 'Bonne fête, mamie !', 'Demande-lui de te raconter une histoire de son enfance.', 'grands-meres', 'fond-famille', 'riko-coeur', Icons.elderly_woman_rounded, Color(0xFF8A3F93), Color(0xFFFBE9F6), Chute.coeurs),
  meres('La fête des mères', 'Bonne fête, maman !', 'Fais un gros câlin à ta maman, ou à celle qui prend soin de toi.', 'meres', 'fond-famille', 'riko-coeur', Icons.favorite_rounded, Color(0xFFBF2F62), Color(0xFFFFE7EE), Chute.coeurs),
  peres('La fête des pères', 'Bonne fête, papa !', 'Fais un gros câlin à ton papa, ou à celui qui prend soin de toi.', 'peres', 'fond-famille', 'riko-coeur', Icons.favorite_rounded, Color(0xFF1F5FA8), Color(0xFFE7F0FD), Chute.coeurs),
  grandsPeres('La fête des grands-pères', 'Bonne fête, papi !', 'Demande-lui à quoi il jouait quand il était petit.', 'grands-peres', 'fond-famille', 'riko-coeur', Icons.elderly_rounded, Color(0xFF8A5A1E), Color(0xFFFFF0DA), Chute.coeurs),
  nouvelAn('Le jour de l\'an', 'Bonne année !', 'Regarde les feux d\'artifice ! Et toi, quel est ton vœu ?', 'nouvel-an', 'fond-nouvel-an', 'riko-nouvel-an', Icons.celebration_rounded, Color(0xFF27408B), Color(0xFFFFF7E3), Chute.feux),
  // les saisons viennent après : une fête passe toujours devant
  hiver('L\'hiver', 'Voici l\'hiver !', 'Mets ton bonnet et tes gants. Qui fait un bonhomme de neige avec moi ?', 'hiver', 'fond-hiver', 'riko-hiver', Icons.ac_unit_rounded, Color(0xFF1F6594), Color(0xFFEAF5FC), Chute.neige, saison: true),
  printemps('Le printemps', 'C\'est le printemps !', 'Les fleurs s\'ouvrent, et les oiseaux chantent. Tu les entends ?', 'printemps', 'fond-printemps', 'riko-printemps', Icons.local_florist_rounded, Color(0xFFA83A6E), Color(0xFFF6FBEC), Chute.petales, saison: true),
  ete('L\'été', 'C\'est l\'été !', 'Le soleil brille : mets ton chapeau, et bois beaucoup d\'eau !', 'ete', 'fond-ete', 'riko-ete', Icons.wb_sunny_rounded, Color(0xFF0B6F85), Color(0xFFFFF9DF), Chute.bulles, saison: true),
  automne('L\'automne', 'Voilà l\'automne !', 'Les feuilles deviennent rouges et dorées. Viens, on saute dedans !', 'automne', 'fond-automne', 'riko-automne', Icons.eco_rounded, Color(0xFF9C3F0C), Color(0xFFFFF3E2), Chute.feuilles, saison: true);

  const Fete(this.nom, this.titre, this.texte, this._image, this._fond, this._riko, this.icone, this.couleur, this.clair, this.chute, {this.saison = false});

  /// [nom] : dans l'espace Parents. [titre] et [texte] : sur l'accueil, comme la voix.
  final String nom, titre, texte;
  final String _image, _fond;
  final String? _riko;
  final IconData icone;

  /// La couleur des titres et des boutons (texte blanc lisible dessus), et sa version très claire pour les fonds.
  final Color couleur, clair;
  final Chute chute;

  /// Une saison dure trois mois : son décor et sa musique restent, sa grande carte d'accueil ne se montre que la première semaine.
  final bool saison;
  static final saisons = [for (final f in values) if (f.saison) f];

  String get image => 'assets/fetes/fete-$_image.webp';
  String get fond => 'assets/fetes/$_fond.webp';
  String get riko => _riko == null ? 'assets/renardeau/renardeau-cartable.webp' : 'assets/fetes/$_riko.webp';
  String get voix => 'fete-$name';

  /// La boucle de l'accueil pendant la fête (relative à `assets/`).
  String get musique => 'musique/fetes/$name.mp3';

  /// Du premier jour de décor au dernier (compris), pour l'édition qui commence en [annee].
  (DateTime, DateTime) periode(int annee) => switch (this) {
        Fete.anniversaire => _anniversaire(annee),
        Fete.annee => (Calendrier.dernierJour(annee), DateTime(annee, 7, Calendrier.dernierJour(annee).day + 2)),
        Fete.rentree => (_plus(Calendrier.rentree(annee), -1), _plus(Calendrier.rentree(annee), 5)),
        Fete.noel => (DateTime(annee, 12), DateTime(annee, 12, 30)),
        Fete.paques => (_plus(Calendrier.paques(annee), -7), _plus(Calendrier.paques(annee), 1)),
        Fete.grandsMeres => _unJour(Calendrier.dimanche(annee, 3, 1)),
        Fete.meres => _unJour(Calendrier.feteDesMeres(annee)),
        Fete.peres => _unJour(Calendrier.dimanche(annee, 6, 3)),
        Fete.grandsPeres => _unJour(Calendrier.dimanche(annee, 10, 1)),
        Fete.nouvelAn => (DateTime(annee, 12, 31), DateTime(annee + 1, 1, 3)),
        Fete.hiver => (DateTime(annee, 12, 21), DateTime(annee + 1, 3, 19)),
        Fete.printemps => (DateTime(annee, 3, 20), DateTime(annee, 6, 20)),
        Fete.ete => (DateTime(annee, 6, 21), DateTime(annee, 9, 21)),
        Fete.automne => (DateTime(annee, 9, 22), DateTime(annee, 12, 20)),
      };

  /// Le jour même de la fête.
  DateTime jour(int annee) => switch (this) {
        Fete.rentree => Calendrier.rentree(annee),
        Fete.noel => DateTime(annee, 12, 25),
        Fete.paques => Calendrier.paques(annee),
        _ => periode(annee).$1,
      };

  /// La prochaine fois (ou celle qui est en cours).
  DateTime prochaine(DateTime d) => jour([d.year - 1, d.year, d.year + 1].firstWhere((a) => !periode(a).$2.isBefore(DateTime(d.year, d.month, d.day))));

  bool contientEn(DateTime d, int annee) {
    final (a, b) = periode(annee);
    final j = DateTime(d.year, d.month, d.day);
    return !j.isBefore(a) && !j.isAfter(b);
  }

  /// L'année où commence l'édition en cours ce jour-là (l'hiver et le jour de l'an passent d'une année à l'autre).
  int? edition(DateTime d) => [d.year, d.year - 1].where((a) => contientEn(d, a)).firstOrNull;
  bool contient(DateTime d) => edition(d) != null;

  /// La première semaine d'une saison, ou tous les jours d'une fête.
  bool enGrand(DateTime d) => this == Fete.anniversaire ? edition(d) != null && jour(edition(d)!) == DateTime(d.year, d.month, d.day) : !saison || switch (edition(d)) { final a? => DateTime(d.year, d.month, d.day).difference(periode(a).$1).inDays < 7, _ => false };

  /// Du jour J à la veille du prochain thème. Sans date : jamais (elle finit avant de commencer).
  static (DateTime, DateTime) _anniversaire(int annee) {
    final n = Calendrier.naissance;
    if (n == null) return (DateTime(annee), DateTime(annee, 1, 0));
    final finDuMois = DateTime(annee, n.mois + 1, 0).day, j = DateTime(annee, n.mois, n.jour > finDuMois ? finDuMois : n.jour); // le 29 février
    final suivants = [for (final f in values) if (f != Fete.anniversaire) for (final a in [annee, annee + 1]) if (f.periode(a).$1.isAfter(j)) f.periode(a).$1]..sort();
    return (j, _plus(suivants.first, -1));
  }

  static DateTime _plus(DateTime d, int jours) => DateTime(d.year, d.month, d.day + jours);
  static (DateTime, DateTime) _unJour(DateTime d) => (d, d);
}

/// Ce qui tombe doucement devant l'écran d'accueil.
enum Chute { ballons, feuilles, neige, oeufs, coeurs, feux, petales, bulles }

/// Les dates qui bougent chaque année. Dernier jour et rentrée : calendrier du ministère, le même dans les trois zones ;
/// une année qui n'est pas encore publiée suit la règle habituelle, et l'adulte peut corriger dans l'espace Parents.
abstract final class Calendrier {
  /// L'anniversaire de l'enfant qui joue (posé par [Fetes.feteDuJour] et l'espace Parents, lu dans ses réglages).
  static ({int mois, int jour})? naissance;

  /// Le dernier jour de classe : la veille des vacances d'été.
  static const _derniers = {2027: (7, 2), 2028: (7, 3)};
  static const _rentrees = {2026: (9, 1), 2027: (9, 2)};

  static DateTime dernierJour(int annee) {
    if (_derniers[annee] case (final m, final j)) return DateTime(annee, m, j);
    final samedi = DateTime(annee, 7, 1 + (DateTime.saturday - DateTime(annee, 7).weekday) % 7);
    return DateTime(annee, samedi.month, samedi.day - 1);
  }

  static DateTime rentree(int annee) {
    if (_rentrees[annee] case (final m, final j)) return DateTime(annee, m, j);
    final d = DateTime(annee, 9);
    return d.weekday > DateTime.friday ? DateTime(annee, 9, 1 + 8 - d.weekday) : d;
  }

  /// Le dimanche de Pâques (calcul grégorien de Butcher).
  static DateTime paques(int a) {
    final b = a % 19, c = a ~/ 100, d = a % 100, e = c ~/ 4, f = c % 4, g = (c + 8) ~/ 25, h = (c - g + 1) ~/ 3, i = (19 * b + c - e - h + 15) % 30;
    final k = d ~/ 4, l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = (b + 11 * i + 22 * m) ~/ 451, p = i + m - 7 * n + 114;
    return DateTime(a, p ~/ 31, p % 31 + 1);
  }

  /// Le [rang]-ième dimanche d'un mois.
  static DateTime dimanche(int annee, int mois, int rang) => DateTime(annee, mois, 1 + (DateTime.sunday - DateTime(annee, mois).weekday) % 7 + 7 * (rang - 1));

  /// Le dernier dimanche de mai ; si c'est la Pentecôte, le premier dimanche de juin.
  static DateTime feteDesMeres(int annee) {
    final fin = DateTime(annee, 5, 31), dernier = DateTime(annee, 5, 31 - fin.weekday % 7), p = paques(annee), pentecote = DateTime(annee, p.month, p.day + 49);
    return dernier == pentecote ? dimanche(annee, 6, 1) : dernier;
  }
}

/// La fête du jour, selon la date et les réglages des parents.
extension Fetes on Progres {
  /// « Aperçu » dans l'espace Parents : l'application se déguise tout de suite, jusqu'à ce qu'on l'arrête ou qu'on la ferme.
  /// Coupé dans les tests : leurs écrans ne changent pas avec la date du jour.
  static bool actives = true;

  static final apercu = ValueNotifier<Fete?>(null);

  bool feteAllumee(Fete f) => prefs.getBool('fete_${f.name}_v1') ?? true;
  Future<void> allumerFete(Fete f, bool oui) async {
    await prefs.setBool('fete_${f.name}_v1', oui);
    if (!oui && apercu.value == f) apercu.value = null;
    rafraichir();
  }

  Fete? get feteDuJour {
    final d = Progres.maintenant();
    Calendrier.naissance = naissance;
    return apercu.value ?? (!Fetes.actives ? null : Fete.values.where((f) => feteAllumee(f) && f.contient(d)).firstOrNull);
  }

  /// La voix de la fête : une fois par jour et par enfant.
  Future<bool> saluerFete(Fete f) async {
    final c = cle('fete_dite_v1'), j = '${f.name} ${Progres.cleJour(Progres.maintenant())}';
    if (prefs.getString(c) == j) return false;
    await prefs.setString(c, j);
    return true;
  }
}
