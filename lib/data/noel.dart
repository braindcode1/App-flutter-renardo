import 'fetes.dart';
import 'profils.dart';
import 'progres.dart';
import 'saisons.dart';

/// Le pouvoir de la carte de Noël offerte par Riko : un par classe. Il se joue une fois dans chaque duel de cartes.
enum PouvoirNoel implements PouvoirCarte {
  cp(NiveauScolaire.cp, 'Flocon doux', 'Si tu perds la manche, il te protège : Riko ne marque pas.', protege: true),
  ce1(NiveauScolaire.ce1, 'Étoile filante', 'Elle ajoute 20 points à ta force.', points: 20),
  ce2(NiveauScolaire.ce2, 'Grelot magique', '10 points de plus, et tu gagnes les égalités.', points: 10, egalite: true),
  cm1(NiveauScolaire.cm1, 'Hotte pleine', 'Si tu gagnes la manche, elle compte double.', double: true),
  cm2(NiveauScolaire.cm2, 'Aurore boréale', 'Tu échanges ta force avec celle de Riko.', echange: true),
  sixieme(NiveauScolaire.sixieme, 'Grand Nord', '30 points de plus, et si tu perds, il te protège.', points: 30, protege: true);

  const PouvoirNoel(this.niveau, this.nom, this.texte, {this.points = 0, this.protege = false, this.egalite = false, this.double = false, this.echange = false});
  final NiveauScolaire niveau;
  @override
  final String nom, texte;
  @override
  final int points;

  /// Si la manche est perdue, Riko ne marque pas. Une égalité devient une victoire. Une manche gagnée vaut deux points.
  /// Les deux forces sont échangées quand Riko a la plus grande.
  @override
  final bool protege, egalite, double, echange;

  String get image => 'assets/fetes/noel-carte-$name.webp';
  @override
  String get etiquette => 'Carte de Noël';
  @override
  String get clip => 'noel-pouvoir-$name';

  /// Sans classe choisie : la carte du CP.
  static PouvoirNoel de(NiveauScolaire? n) => values.firstWhere((p) => p.niveau == n, orElse: () => cp);
}

/// Noël dans l'école de Riko : le spectacle, vu une fois à l'ouverture en décembre, et la carte, qui s'ouvre le jour J.
extension NoelDeRiko on Progres {
  static const _cleCarte = 'carte_noel_v1', _cleSpectacle = 'spectacle_noel_v1';

  /// Le matin de Noël, à 9 heures.
  static DateTime jourDeLaCarte(int annee) => DateTime(annee, 12, 25, 9);

  /// Le Noël en cours : jusqu'au 6 janvier, celui de l'année d'avant (le temps d'ouvrir sa carte au retour des vacances).
  static int anneeDe(DateTime d) => d.month == 1 && d.day <= 6 ? d.year - 1 : d.year;

  /// La carte gardée : « ce2|2026 ». La plus récente remplace l'ancienne.
  PouvoirNoel? get carteNoel => PouvoirNoel.values.asNameMap()[prefs.getString(cle(_cleCarte))?.split('|').first];
  int? get anneeCarteNoel => int.tryParse(prefs.getString(cle(_cleCarte))?.split('|').last ?? '');

  /// C'est le 25 décembre (ou un peu après), et la carte de cette année n'est pas encore ouverte.
  bool get carteNoelAOuvrir {
    if (!Fetes.actives || !feteAllumee(Fete.noel)) return false;
    final d = Progres.maintenant(), a = anneeDe(d);
    return !d.isBefore(DateTime(a, 12, 25)) && anneeCarteNoel != a;
  }

  Future<PouvoirNoel> ouvrirCarteNoel() async {
    final p = PouvoirNoel.de(niveauScolaire);
    await prefs.setString(cle(_cleCarte), '${p.name}|${anneeDe(Progres.maintenant())}');
    rafraichir();
    return p;
  }

  /// Prévenir le matin de Noël : suit le rappel du défi tant que l'adulte n'a pas choisi (l'autorisation est la même).
  bool get rappelFetes => prefs.getBool('rappel_fetes_v1') ?? rappelDefi;
  Future<void> changerRappelFetes(bool v) async {
    await prefs.setBool('rappel_fetes_v1', v);
    rafraichir();
  }

  /// Le spectacle s'ouvre tout seul une fois par an et par enfant, pendant la période de Noël.
  bool get spectacleNoelAVoir => feteDuJour == Fete.noel && Fetes.apercu.value == null && prefs.getInt(cle(_cleSpectacle)) != Progres.maintenant().year;
  Future<void> voirSpectacleNoel() => prefs.setInt(cle(_cleSpectacle), Progres.maintenant().year);
}
