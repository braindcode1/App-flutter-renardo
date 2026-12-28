import 'boutique.dart';
import '../data/contenu.dart';
import 'profils.dart';
import 'progres.dart';

/// Une classe après l'autre : ce qui vient avant, ce qui vient après, et comment on l'écrit.
extension SuiteDeClasse on NiveauScolaire {
  NiveauScolaire? get suivant => index + 1 < NiveauScolaire.values.length ? NiveauScolaire.values[index + 1] : null;
  NiveauScolaire? get precedent => index > 0 ? NiveauScolaire.values[index - 1] : null;

  /// « CE1 », « sixième » : dans une phrase.
  String get nom => this == NiveauScolaire.sixieme ? 'sixième' : libelle;
  String get avecArticle => this == NiveauScolaire.sixieme ? 'la sixième' : 'le $libelle';

  /// Ses cours (data/contenu.dart).
  Classe get classe => classes.firstWhere((c) => c.age == age);
  List<Activite> lecons(Contenu c) => classe.lecons(c);
}

/// Une année d'école : l'année où elle commence (2026 pour 2026-2027), et la classe de l'enfant.
typedef AnneeScolaire = ({int annee, NiveauScolaire niveau});

/// La scolarité de chaque enfant : sa classe, année après année, et le passage proposé chaque mois de juin.
/// C'est l'adulte qui décide : monter, sauter une classe, ou la refaire. Les étoiles et les cartes ne changent jamais.
extension Scolarite on Progres {
  static const cle = 'scolarite_v1';

  /// Le jour où Riko propose la classe suivante, puis le rappel de la rentrée si rien n'est décidé.
  static DateTime jourDuPassage(int annee) => DateTime(annee + 1, 6, 15, 18);
  static DateTime jourDeRentree(int annee) => DateTime(annee + 1, 9, 1, 18);

  /// L'année de la classe que l'adulte choisit : pendant l'été, il parle de la rentrée.
  static int anneeDe(DateTime d) => d.month >= 7 ? d.year : d.year - 1;

  /// L'année de la classe d'après : décidée dès le mois de mai pour la rentrée, sinon tout de suite (un saut de classe
  /// en cours d'année).
  static int anneeDuPassage(DateTime d) => d.month >= 5 ? d.year : d.year - 1;

  static String nomAnnee(int annee) => '$annee-${annee + 1}';

  List<AnneeScolaire> scolaritePour(String id) => [
        for (final e in prefs.getStringList(Progres.cleDe(id, cle)) ?? const <String>[])
          if (e.split('|') case [final a, final n])
            if ((int.tryParse(a), NiveauScolaire.values.where((x) => x.name == n).firstOrNull) case (final annee?, final niveau?)) (annee: annee, niveau: niveau),
      ];

  /// Écrit la classe d'une année ; une nouvelle décision pour la même année remplace l'ancienne.
  Future<void> noterAnnee(String id, NiveauScolaire niveau, int annee) => prefs.setStringList(Progres.cleDe(id, cle), [
        for (final e in scolaritePour(id))
          if (e.annee < annee) '${e.annee}|${e.niveau.name}',
        '$annee|${niveau.name}',
      ]);

  /// L'adulte choisit la classe suivante : la même, celle d'après, ou plus loin.
  Future<void> passerEn(String id, NiveauScolaire niveau) => changerNiveauScolaire(id, niveau, annee: anneeDuPassage(Progres.maintenant()));

  /// La classe d'après, si l'année est finie et que rien n'est encore décidé.
  NiveauScolaire? passagePour(String id) {
    final niveau = niveauScolairePour(id), derniere = scolaritePour(id).lastOrNull;
    if (niveau == null || derniere == null || Progres.maintenant().isBefore(DateTime(derniere.annee + 1, 6, 15))) return null;
    return niveau.suivant;
  }

  /// Un enfant dont la classe était choisie avant cette version : son année commence maintenant.
  Future<void> preparerScolarite() async {
    for (final p in profils) {
      if (p.niveau case final n? when scolaritePour(p.id).isEmpty) await noterAnnee(p.id, n, anneeDe(Progres.maintenant()));
    }
  }

  /// Prévenir en juin : suit le rappel du défi tant que l'adulte n'a pas choisi.
  bool get rappelPassage => prefs.getBool('rappel_passage_v1') ?? rappelDefi;
  Future<void> changerRappelPassage(bool v) async {
    await prefs.setBool('rappel_passage_v1', v);
    rafraichir();
  }

  /// Les classes déjà faites, et celles d'après : elles restent toutes ouvertes.
  List<NiveauScolaire> get classesAvant => [for (final n in NiveauScolaire.values) if (n.index < (niveauScolaire?.index ?? 0)) n];
  List<NiveauScolaire> get classesApres => [for (final n in NiveauScolaire.values) if (n.index > (niveauScolaire?.index ?? 99)) n];

  /// La prochaine leçon : dans sa classe d'abord, puis celles de sa classe à consolider (moins de trois étoiles), puis les
  /// autres, parmi les classes ouvertes. Sans classe choisie : l'ordre de l'école.
  Activite prochaineLecon(Contenu c) {
    final age = niveauScolaire?.age, siennes = [for (final a in c.parcours) if (a.ageMin == age && leconOuverte(a)) a];
    return siennes.where((a) => !faite(a.num)).firstOrNull ?? siennes.where((a) => etoiles(a.num) < 3).firstOrNull ?? c.parcours.where((a) => !faite(a.num) && leconOuverte(a)).firstOrNull ?? siennes.firstOrNull ?? c.parcours.last;
  }
}
