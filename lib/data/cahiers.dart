import 'package:flutter/services.dart' show AssetManifest, rootBundle;

import 'contenu.dart';
import 'fetes.dart';
import 'passage.dart';
import 'profils.dart';
import 'progres.dart';
import 'scolarite.dart';

/// Un cahier de vacances : on révise la classe finie, et on prépare la suivante. Les pages (assets/livres-vacances/
/// `classe`-01.webp…) sont dessinées dans Figma par tool/vacances/ ; les pages 2 et 3, le bilan de l'année et les cartes
/// secrètes, sont faites par l'application avec les réussites de l'enfant.
///
/// Le cahier des [parents] va avec : les résultats de l'enfant (page 2), le programme, les réponses, les solutions des jeux.
class CahierVacances {
  const CahierVacances(this.niveau, {this.parents = false});
  final NiveauScolaire niveau;
  final bool parents;

  String get de => niveau.classe.court;
  String get vers => niveau.suivant?.classe.court ?? '5e';
  String get nom => '${parents ? 'Cahier des parents' : 'Cahier de vacances'} : $passage';

  /// « du CP au CE1 », « du CM2 à la 6e », « de la 6e à la 5e ».
  String get passage => '${niveau == NiveauScolaire.sixieme ? 'de la' : 'du'} $de ${niveau.index >= NiveauScolaire.cm2.index ? 'à la' : 'au'} $vers';
  String get fichier => '${parents ? 'Cahier-des-parents' : 'Cahier-de-vacances'}-$de-$vers';
  String get _debut => 'assets/livres-vacances/${parents ? 'parents-' : ''}${niveau.name}-';
  String get couverture => page(1);
  String page(int n) => '$_debut${n.toString().padLeft(2, '0')}.webp';

  /// Les pages présentes dans l'application, dans l'ordre.
  Future<List<String>> pages() async {
    final tout = (await AssetManifest.loadFromAssetBundle(rootBundle)).listAssets();
    return [for (final a in tout) if (a.startsWith(_debut)) a]..sort();
  }
}

/// L'année en chiffres, pour la page « Mon année ».
typedef BilanAnnee = ({int lecons, int total, int etoiles, int cartes, int pays, int diplomes});

extension CahiersDeVacances on Progres {
  /// L'enfant voit le cahier d'une classe dès le dernier jour d'école, ou quand il a fêté cette classe. Les parents les
  /// ont tous, toute l'année.
  bool cahierOuvert(NiveauScolaire n) {
    if (fetesVecues.any((f) => f.niveau == n)) return true;
    final d = Progres.maintenant(), jour = Calendrier.dernierJour(d.year);
    return n == niveauScolaire && !d.isBefore(jour) && d.isBefore(DateTime(d.year, 9));
  }

}

BilanAnnee bilanDe(AnneeFinie a) => (lecons: a.faites.length, total: a.lecons.length, etoiles: a.etoiles, cartes: a.cartes.length, pays: a.pays.length, diplomes: a.diplomes.length);

/// Les résultats d'une matière dans l'année, pour la page des parents.
typedef ResultatMatiere = ({MatiereEcole matiere, int faites, int total, int etoiles});

/// Une ligne par matière de la classe, dans l'ordre de l'école.
List<ResultatMatiere> resultatsDe(AnneeFinie a) => [
      for (final s in a.album.contenu.salles)
        if ([for (final l in s.activites) if (l.ageMin == a.niveau.age) l] case final l when l.isNotEmpty)
          (matiere: s.matiere, faites: l.where((x) => a.progres.faite(x.num)).length, total: l.length, etoiles: l.fold(0, (n, x) => n + a.progres.etoiles(x.num))),
    ];

/// Quelques leçons réussies, une par matière, pour la page « Mon année ».
List<Activite> souvenirs(AnneeFinie a, {int max = 6}) {
  final vues = <String>{}, out = <Activite>[];
  for (final l in a.faites.reversed) {
    if (vues.add(a.album.contenu.salleDuChapitre(l.chap).matiere.id)) out.add(l);
    if (out.length == max) break;
  }
  return out;
}
