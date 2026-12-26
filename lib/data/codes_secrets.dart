import 'aventure.dart';
import 'bibliotheque.dart';
import 'progres.dart';

/// Un mot caché dans un livre, et ce qu'il ouvre.
class CodeSecret {
  const CodeSecret(this.mot, this.cadeau, this.gain, {this.tome});
  final String mot, cadeau, gain;

  /// Pour les six méga livres : un marque-page d'or, numéroté de 1 à 6. Sinon, un objet pour l'île du Grand Monde.
  final int? tome;
}

/// Les codes secrets imprimés dans « L'école de Riko » et dans les six méga livres (tool/livres/codes.json).
const codesSecrets = [
  CodeSecret('CAROTTE', 'arc-ballons', 'L\'arc de ballons'),
  CodeSecret('CABANE', 'fontaine', 'La fontaine'),
  CodeSecret('SECRET', 'tribune', 'La tribune'),
  CodeSecret('TERRIER', 'tunnel-tronc', 'Le tunnel tronc'),
  CodeSecret('CITROUILLE', 'maison-citrouille', 'La maison citrouille'),
  CodeSecret('MANEGE', 'carrousel', 'Le carrousel'),
  CodeSecret('PHARE', 'phare', 'Le phare'),
  CodeSecret('DRAGON', 'dragon-bois', 'Le dragon de bois'),
  CodeSecret('RIKO', 'page-1', 'Le marque-page d\'or du CP', tome: 1),
  CodeSecret('PLUME', 'page-2', 'Le marque-page d\'or du CE1', tome: 2),
  CodeSecret('BOUSSOLE', 'page-3', 'Le marque-page d\'or du CE2', tome: 3),
  CodeSecret('LANTERNE', 'page-4', 'Le marque-page d\'or du CM1', tome: 4),
  CodeSecret('PLANETE', 'page-5', 'Le marque-page d\'or du CM2', tome: 5),
  CodeSecret('SAVOIR', 'page-6', 'Le marque-page d\'or de la sixième', tome: 6),
];

extension CodesSecrets on Progres {
  static const cleCodes = 'codes_secrets_v1';

  /// Les mots déjà trouvés.
  List<String> get codesTrouves => prefs.getStringList(cle(cleCodes)) ?? const [];

  /// « Manège », « manege » et « MANEGE » ouvrent la même chose.
  static CodeSecret? lire(String saisi) {
    final m = Bibliotheque.simple(saisi).replaceAll(RegExp('[^a-z]'), '').toUpperCase();
    return codesSecrets.where((c) => c.mot == m).firstOrNull;
  }

  /// Range le cadeau. Faux si le code était déjà trouvé.
  Future<bool> ouvrirCode(CodeSecret c) async {
    if (codesTrouves.contains(c.mot)) return false;
    await prefs.setStringList(cle(cleCodes), [...codesTrouves, c.mot]);
    if (c.tome == null) {
      await avancerAventure((e) {
        final sac = Map<String, Object?>.of(e.sac);
        sac['artefacts'] = {...?(sac['artefacts'] as List?)?.cast<String>(), c.cadeau}.toList();
        e.sac = EtatAventure.trierSac(sac);
      });
    }
    rafraichir();
    return true;
  }
}
