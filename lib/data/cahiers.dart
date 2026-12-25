import 'package:flutter/services.dart' show AssetManifest, rootBundle;

import 'contenu.dart';
import 'fetes.dart';
import 'passage.dart';
import 'profils.dart';
import 'progres.dart';
import 'scolarite.dart';

/// Un cahier de vacances : on révise la classe finie, et on prépare la suivante. Les pages (assets/livres-vacances/
/// `classe`-01.webp…) sont dessinées dans Figma par tool/vacances/ ; la première page intérieure, le bilan de l'année, est
/// faite par l'application avec les réussites de l'enfant.
class CahierVacances {
  const CahierVacances(this.niveau);
  final NiveauScolaire niveau;

  String get de => niveau.classe.court;
  String get vers => niveau.suivant?.classe.court ?? '5e';
  String get nom => 'Cahier de vacances : du $de ${(niveau.suivant ?? NiveauScolaire.sixieme) == NiveauScolaire.sixieme ? 'à la' : 'au'} $vers';
  String get fichier => 'Cahier-de-vacances-$de-$vers';
  String get couverture => page(1);
  String page(int n) => 'assets/livres-vacances/${niveau.name}-${n.toString().padLeft(2, '0')}.webp';

  /// Les pages présentes dans l'application, dans l'ordre.
  Future<List<String>> pages() async {
    final tout = (await AssetManifest.loadFromAssetBundle(rootBundle)).listAssets();
    return [for (final a in tout) if (a.startsWith('assets/livres-vacances/${niveau.name}-')) a]..sort();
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

/// Quelques leçons réussies, une par matière, pour la page « Mon année ».
List<Activite> souvenirs(AnneeFinie a, {int max = 6}) {
  final vues = <String>{}, out = <Activite>[];
  for (final l in a.faites.reversed) {
    if (vues.add(a.album.contenu.salleDuChapitre(l.chap).matiere.id)) out.add(l);
    if (out.length == max) break;
  }
  return out;
}
