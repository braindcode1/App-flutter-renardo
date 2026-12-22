import '../jeux/catalogue.dart';
import 'contenu.dart';
import 'progres.dart';

/// Résultats d'une salle de classe de la carte « Mon école ». Tout vient des étoiles des activités : les jeux
/// sont comptés à part (ouverts / total) et ne comptent jamais comme une réussite ni ne bloquent une leçon.
class StatsSalle {
  const StatsSalle({
    required this.faites,
    required this.total,
    required this.etoiles,
    required this.niveau,
    required this.niveaux,
    required this.jeuxOuverts,
    required this.jeuxTotal,
  });

  /// Calcule les résultats de [salle] avec la progression de l'enfant.
  factory StatsSalle.de(Salle salle, Progres progres, {List<Jeu> jeux = jeux}) {
    final nums = {for (final a in salle.activites) a.num};
    var faites = 0, etoiles = 0;
    for (final n in nums) {
      final e = progres.etoiles(n);
      etoiles += e;
      if (e > 0) faites++;
    }
    // niveau atteint : le premier chapitre de la salle qui n'est pas encore terminé (le dernier si tout est fait)
    final enCours = salle.chapitres.indexWhere((c) => salle.activites.any((a) => a.chap == c.n && !progres.faite(a.num)));
    final niveaux = salle.chapitres.length;
    // les jeux liés à une activité de la salle ; les premiers jeux (sans activité, ouverts au fil du livre sur
    // l'I.A.) vont avec la salle de l'activité 1
    final siens = [for (final j in jeux) if (nums.contains(j.activite ?? 1)) j];
    return StatsSalle(
      faites: faites,
      total: nums.length,
      etoiles: etoiles,
      niveau: enCours < 0 ? niveaux : enCours + 1,
      niveaux: niveaux,
      jeuxOuverts: siens.where((j) => progres.jeuOuvert(j.seuil, activite: j.activite)).length,
      jeuxTotal: siens.length,
    );
  }

  final int faites, total, etoiles, niveau, niveaux, jeuxOuverts, jeuxTotal;

  int get etoilesMax => total * 3;
  bool get commencee => faites > 0;
  bool get finie => total > 0 && faites == total;

  /// Part des leçons faites, de 0 à 1.
  double get avancement => total == 0 ? 0 : faites / total;

  /// Note de la classe sur 20, d'après les étoiles des activités déjà faites (arrondie au demi-point), ou null
  /// tant qu'aucune activité n'est faite. Une activité faite vaut au moins une étoile : la note reste encourageante.
  double? get note => faites == 0 ? null : (etoiles / (faites * 3) * 40).round() / 2;

  /// La note à afficher : « 17/20 », « 16,5/20 », ou « à découvrir ».
  String get noteTexte {
    final n = note;
    if (n == null) return 'à découvrir';
    final txt = n == n.roundToDouble() ? n.toStringAsFixed(0) : n.toStringAsFixed(1).replaceAll('.', ',');
    return '$txt/20';
  }

  String get niveauTexte => 'Niveau $niveau sur $niveaux';
  String get leconsTexte => '$faites leçon${faites > 1 ? 's' : ''} sur $total';

  /// Petite phrase toujours positive pour la feuille de la salle.
  String get encouragement => finie
      ? 'Bravo, tu as fait toutes les leçons de cette classe !'
      : commencee
          ? 'Tu avances bien : continue au niveau $niveau !'
          : 'Une nouvelle classe à découvrir !';
}

/// Données d'une salle pour la carte 3D (commande `maj` de jeux-src/scene-carte.js).
Map<String, Object?> salleVersCarte(Salle salle, StatsSalle s) => {
      'id': salle.id,
      'titre': salle.matiere.titre,
      'couleur': salle.matiere.couleur,
      'modele': salle.matiere.modele,
      'embleme': salle.matiere.embleme,
      'faites': s.faites,
      'total': s.total,
      'etoiles': s.etoiles,
      'etoilesMax': s.etoilesMax,
      'note': s.note == null ? null : s.noteTexte,
      'niveau': s.niveau,
      'niveaux': s.niveaux,
      'jeuxOuverts': s.jeuxOuverts,
      'jeuxTotal': s.jeuxTotal,
      'finie': s.finie,
    };
