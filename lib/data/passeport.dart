import 'boutique.dart';
import 'aventure.dart';
import 'aventure_cartes.dart';
import 'cantine.dart';
import 'cartes.dart';
import 'contenu.dart';
import 'devoirs.dart';
import 'familles.dart';
import 'kits.dart';
import 'monde.dart';
import 'profils.dart';
import 'progres.dart';
import '../jeux/catalogue.dart';

enum SuitePasseport { cours, devoir, jeu, aventure }

class ObjectifPasseport {
  const ObjectifPasseport(
    this.action,
    this.titre,
    this.detail, {
    this.lecon,
    this.jeu,
  });
  final SuitePasseport action;
  final String titre, detail;
  final Activite? lecon;
  final Jeu? jeu;
}

/// Le tableau du passeport reprend exactement l'affinité utilisée par le pouvoir
/// 3D. Une famille peut avancer sur plusieurs cartes, sans multiplier les étoiles.
class ElementPasseport {
  const ElementPasseport(
    this.monde,
    this.affinite,
    this.faites,
    this.totalLecons,
    this.cristal,
    this.objectif,
  );
  final MondeElement monde;
  final Map<String, int> affinite;
  final int faites, totalLecons;
  final bool cristal;
  final ObjectifPasseport objectif;
  int get rang => affinite['rang'] ?? 0;
  int get cartes => affinite['cartes'] ?? 0;
  int get familles => affinite['familles'] ?? 0;
  int get magies => affinite['magies'] ?? 0;
  int get totalFamilles => affinite['total'] ?? 0;
  String get titre => monde.id == 'harmonie' ? amour.nom : monde.element.nom;
  static const _rangs = ['À éveiller', 'Éveil', 'Énergie', 'Super'];
  String get palier => _rangs[rang.clamp(0, 3)];
}

/// Projection en lecture seule des progrès de l'enfant, sans monnaie, coffre
/// ni sauvegarde supplémentaire. Les compteurs ne sont jamais additionnés :
/// une même réussite peut être une leçon, une carte et un accès à un jeu.
class PasseportProgression {
  PasseportProgression(this.contenu, this.progres, {this.cantine}) {
    final donnees = donneesCartesAventure(contenu, progres);
    final affinites = donnees['affinites']! as Map<String, Map<String, int>>;
    final etat = progres.aventure;
    final faites = progres.faites.toSet();
    final familles = FamilleCartes.toutes(Album(contenu, progres));
    final actives = {...faites, ...progres.devoirs};
    // FamilleCartes lit les préférences. Ne calculer les cartes gagnées qu'une
    // fois pour chaque famille déjà commencée, au lieu de relire tout au tri.
    final progressionFamilles = {
      for (final f in familles)
        f.num: actives.contains(f.num) ? f.gagnees.length : 0,
    };
    final ouverts = [
      for (final j in jeux)
        if (progres.ouvert(j, contenu)) j,
    ];
    jeuxOuverts = ouverts.length;
    jeuxReussis = jeux.where((j) => progres.etoilesJeu(j.id) > 0).length;
    leconsFaites = contenu.activites
        .where((a) => faites.contains(a.num))
        .length;
    cartesDevoirs = progres.cartesDevoirs.length;
    kitsGagnes = kits.where(progres.kitGagne).length;
    kitsFabriques = kits.where(progres.kitFabrique).length;
    pays = progres.paysConquis.intersection({
      for (final p in Monde.pays) p.code,
    });
    paysADecouvrir = progres.paysAConquerir(contenu);
    final sauvegardeRecettes = CartesRecettes.de(progres);
    final recettes = {
      for (final e in sauvegardeRecettes.entries)
        if (cantine == null || cantine!.parId.containsKey(e.key))
          e.key: e.value,
    };
    // L'or remplace l'argent : une recette préparée en vrai reste une seule carte.
    recettesOr = recettes.values.where((v) => v == 2).length;
    recettesArgent = recettes.values.where((v) => v == 1).length;
    paysCuisines = {
      if (cantine case final c?)
        for (final e in recettes.entries)
          if (e.value == 2 &&
              c.parId[e.key]?.code != null &&
              Monde.pays.any((p) => p.code == c.parId[e.key]!.code))
            c.parId[e.key]!.code!,
    };
    missions =
        (etat.sac['missions'] as List?)?.whereType<String>().toSet().length ??
        0;
    cristaux = lieuxElements.where((m) => etat.cristaux.contains(m.id)).length;
    elements = [
      for (final m in lieuxElements)
        () {
          final lecons = leconsDuMonde(m, contenu),
              a = affinites[m.id] ?? const <String, int>{};
          return ElementPasseport(
            m,
            a,
            lecons.where((l) => faites.contains(l.num)).length,
            lecons.length,
            etat.cristaux.contains(m.id),
            _objectif(
              lecons,
              progressionFamilles,
              a,
              etat.cristaux.contains(m.id),
            ),
          );
        }(),
    ];
  }
  final Contenu contenu;
  final Progres progres;
  final Cantine? cantine;
  late final int jeuxOuverts,
      jeuxReussis,
      leconsFaites,
      cartesDevoirs,
      kitsGagnes,
      kitsFabriques,
      paysADecouvrir,
      recettesOr,
      recettesArgent,
      missions,
      cristaux;
  late final Set<String> pays, paysCuisines;
  late final List<ElementPasseport> elements;
  int get cartes => elements.fold(0, (n, e) => n + e.cartes);
  int get familles => elements.fold(0, (n, e) => n + e.familles);
  int get magies => elements.fold(0, (n, e) => n + e.magies);
  int get totalRecettes => recettesArgent + recettesOr;
  int get paysEtCuisines => pays.intersection(paysCuisines).length;

  ObjectifPasseport _objectif(
    List<Activite> lecons,
    Map<int, int> familles,
    Map<String, int> affinite,
    bool cristal,
  ) {
    final niveau = progres.niveauScolaire;
    final ouvertes = lecons.where(progres.leconOuverte).toList();
    final c = [
      for (final l in ouvertes.isEmpty ? lecons : ouvertes)
        if ((familles[l.num] ?? (progres.faite(l.num) ? 5 : 0)) < 5) l,
    ];
    // Les familles déjà avancées sont à finir en priorité, à niveau égal.
    c.sort((a, b) {
      final d = niveau == null
          ? 0
          : niveau.distance(a.ageMin).compareTo(niveau.distance(b.ageMin));
      if (d != 0) return d;
      final f = (familles[b.num] ?? 0).compareTo(familles[a.num] ?? 0);
      return f != 0 ? f : a.num.compareTo(b.num);
    });
    final rang = affinite['rang'] ?? 0;
    if (rang >= 3 || c.isEmpty) {
      return ObjectifPasseport(
        SuitePasseport.aventure,
        cristal ? 'Explore tes pouvoirs !' : 'Rallume le cristal',
        'Tes cartes renforcent ton pouvoir, après le cristal du monde.',
      );
    }
    final l = c.first, j = jeuxDesCours(contenu)[l.num];
    final etoiles = progres.etoiles(l.num);
    if (etoiles == 0) {
      return ObjectifPasseport(
        SuitePasseport.cours,
        'Découvre une leçon',
        l.titre,
        lecon: l,
      );
    }
    // Au rang zéro, obtenir une carte Élément est prioritaire pour l'Éveil.
    if (rang == 0 && j != null && progres.etoilesJeu(j.id) == 0) {
      return ObjectifPasseport(
        SuitePasseport.jeu,
        'Gagne ta carte Élément',
        j.titre,
        lecon: l,
        jeu: j,
      );
    }
    if (etoiles < 3) {
      return ObjectifPasseport(
        SuitePasseport.cours,
        'Complète les étoiles',
        l.titre,
        lecon: l,
      );
    }
    if (!progres.devoirFait(l.num)) {
      return ObjectifPasseport(
        SuitePasseport.devoir,
        'Gagne la carte devoir',
        l.titre,
        lecon: l,
      );
    }
    if (j != null && progres.etoilesJeu(j.id) == 0) {
      return ObjectifPasseport(
        SuitePasseport.jeu,
        'Gagne ta carte Élément',
        j.titre,
        lecon: l,
        jeu: j,
      );
    }
    return ObjectifPasseport(
      SuitePasseport.cours,
      'Continue ta famille',
      l.titre,
      lecon: l,
    );
  }
}
