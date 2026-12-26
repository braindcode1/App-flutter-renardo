import 'fetes.dart';
import 'personnages.dart';
import 'profils.dart';
import 'progres.dart';
import 'saisons.dart';
import 'scolarite.dart';

/// Le super-pouvoir d'une carte de classe : celle de l'anniversaire, ou celle de la rentrée.
abstract interface class PouvoirDeClasse implements Enum {
  NiveauScolaire get niveau;
  String get nom;
  String get texte;
  int get points;
  bool get protege;
  bool get egalite;
  bool get double;
  bool get echange;

  /// Le décor de la carte ; le personnage de l'enfant est posé dessus.
  String get image;
  String get clip;
  static PouvoirDeClasse de(Fete f, NiveauScolaire? n) => f == Fete.rentree ? PouvoirRentree.de(n) : PouvoirAnniversaire.de(n);
  static PouvoirDeClasse? lire(Fete f, String nom) => f == Fete.rentree ? PouvoirRentree.values.asNameMap()[nom] : PouvoirAnniversaire.values.asNameMap()[nom];
}

/// Le super-pouvoir de la carte de la rentrée : un par classe, avec un outil de son cartable.
enum PouvoirRentree implements PouvoirDeClasse {
  cp(NiveauScolaire.cp, 'Cartable bouclier', '20 points de plus, et si tu perds, il te protège.', points: 20, protege: true),
  ce1(NiveauScolaire.ce1, 'Crayon magique', '30 points de plus, et tu gagnes les égalités.', points: 30, egalite: true),
  ce2(NiveauScolaire.ce2, 'Gomme échangeuse', 'Tu échanges ta force avec Riko, puis 20 points de plus.', points: 20, echange: true),
  cm1(NiveauScolaire.cm1, 'Règle d\'or', '20 points de plus, et ta victoire compte double.', points: 20, double: true),
  cm2(NiveauScolaire.cm2, 'Compas étoilé', '30 points de plus, et si tu perds, il te protège.', points: 30, protege: true),
  sixieme(NiveauScolaire.sixieme, 'Globe des savoirs', '30 points de plus, et ta victoire compte double.', points: 30, double: true);

  const PouvoirRentree(this.niveau, this.nom, this.texte, {this.points = 0, this.protege = false, this.egalite = false, this.double = false, this.echange = false});
  @override
  final NiveauScolaire niveau;
  @override
  final String nom, texte;
  @override
  final int points;
  @override
  final bool protege, egalite, double, echange;
  @override
  String get image => 'assets/fetes/rentree-carte-$name.webp';
  @override
  String get clip => 'rentree-$name';
  static PouvoirRentree de(NiveauScolaire? n) => values.firstWhere((p) => p.niveau == n, orElse: () => cp);
}

/// Le super-pouvoir de la carte d'anniversaire : un par classe. Le personnage de l'enfant est dessiné dessus.
enum PouvoirAnniversaire implements PouvoirDeClasse {
  cp(NiveauScolaire.cp, 'Bougie bouclier', '20 points de plus, et si tu perds, elle te protège.', points: 20, protege: true),
  ce1(NiveauScolaire.ce1, 'Ballon géant', '30 points de plus, et tu gagnes les égalités.', points: 30, egalite: true),
  ce2(NiveauScolaire.ce2, 'Arc-en-ciel surprise', 'Tu échanges ta force avec Riko, puis 20 points de plus.', points: 20, echange: true),
  cm1(NiveauScolaire.cm1, 'Gâteau double', '20 points de plus, et ta victoire compte double.', points: 20, double: true),
  cm2(NiveauScolaire.cm2, 'Étoile des vœux', '30 points de plus, et si tu perds, elle te protège.', points: 30, protege: true),
  sixieme(NiveauScolaire.sixieme, 'Couronne de lumière', '30 points de plus, et ta victoire compte double.', points: 30, double: true);

  const PouvoirAnniversaire(this.niveau, this.nom, this.texte, {this.points = 0, this.protege = false, this.egalite = false, this.double = false, this.echange = false});
  @override
  final NiveauScolaire niveau;
  @override
  final String nom, texte;
  @override
  final int points;
  @override
  final bool protege, egalite, double, echange;

  @override
  String get image => 'assets/fetes/anniv-carte-$name.webp';
  @override
  String get clip => 'anniversaire-$name';
  static PouvoirAnniversaire de(NiveauScolaire? n) => values.firstWhere((p) => p.niveau == n, orElse: () => cp);
}

/// L'anniversaire de l'enfant : le jour et le mois seulement, jamais l'année. Il reste dans le téléphone.
extension AnniversaireDeRiko on Progres {
  static const _cle = 'anniversaire_v1', _cleDemande = 'anniversaire_demande_v1', _cleGrandi = 'anniversaire_grandi_v1';
  static const cles = [_cle, _cleDemande, _cleGrandi];

  ({int mois, int jour})? naissanceDe(String profil) => switch (prefs.getString(Progres.cleDe(profil, _cle))?.split('-')) {
        [final m, final j] => (mois: int.parse(m), jour: int.parse(j)),
        _ => null,
      };
  ({int mois, int jour})? get naissance => naissanceDe(profilActif);

  Future<void> changerNaissance(String profil, ({int mois, int jour})? n) async {
    final c = Progres.cleDe(profil, _cle);
    n == null ? await prefs.remove(c) : await prefs.setString(c, '${n.mois}-${n.jour}');
    if (profil == profilActif) Calendrier.naissance = n;
    rafraichir();
  }

  /// La petite question de l'accueil, tant que la date manque et que personne n'a répondu « Plus tard ».
  bool get anniversaireADemander => Fetes.actives && naissance == null && feteAllumee(Fete.anniversaire) && !(prefs.getBool(cle(_cleDemande)) ?? false);
  Future<void> anniversairePlusTard() async {
    await prefs.setBool(cle(_cleDemande), true);
    rafraichir();
  }

  /// Le personnage de l'enfant : son guide si c'est un élève, sinon le dernier qu'il a habillé. Null : il n'en a pas encore.
  String? personnageDe(String guide, Iterable<String> habilles) => Equipe.estEleve(guide) ? guide : habilles.lastOrNull;

  /// Depuis sa carte d'anniversaire, le personnage a grandi d'une demi-taille, jusqu'à la classe suivante.
  double get bonusCroissance => prefs.getInt(cle(_cleGrandi)) == Scolarite.anneeDe(Progres.maintenant()) ? .5 : 0;
  Future<void> grandir() => prefs.setInt(cle(_cleGrandi), Scolarite.anneeDe(Progres.maintenant()));

  /// Ouvre la carte de cette année, anniversaire ou rentrée : le pouvoir de sa classe, avec son personnage. À l'anniversaire,
  /// il grandit d'une demi-taille ; à la rentrée, sa nouvelle classe l'a déjà fait grandir.
  Future<CarteFete> ouvrirCarteDeClasse(Fete f, String eleve) async {
    if (f == Fete.anniversaire) await grandir();
    return garderCarte(CarteFete(f, f.edition(Progres.maintenant()) ?? Progres.maintenant().year, pouvoir: PouvoirDeClasse.de(f, niveauScolaire), eleve: eleve));
  }
}
