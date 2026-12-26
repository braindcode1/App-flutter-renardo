import 'aventure.dart';
import 'cartes.dart';
import 'contenu.dart';
import 'familles.dart';
import 'monde.dart';
import 'perfection.dart';
import 'profils.dart';
import 'progres.dart';
import 'scolarite.dart';

/// Le cadeau d'une classe finie : un superkart, des chaussures et un artefact, à retrouver dans « Le monde des éléments ».
/// [kart] et [artefact] : leurs noms dans l'aventure (jeux-src/aventure-kart.js et aventure-piste.js).
class CadeauDeClasse {
  const CadeauDeClasse({required this.kart, required this.nomKart, required this.imageKart, required this.baskets, required this.artefact, required this.nomArtefact, required this.imageArtefact});
  final String kart, nomKart, imageKart, artefact, nomArtefact, imageArtefact;

  /// Des baskets de vent (courir plus vite), ou des semelles à ressorts (sauter plus haut).
  final bool baskets;
  String get nomChaussures => baskets ? 'Les baskets volantes' : 'Les semelles à ressorts';
  String get imageChaussures => baskets ? _magie('sport') : _magie('monde');

  static String _magie(String matiere) => 'assets/cartes/ultra/magie-$matiere.webp';

  static final _tous = {
    NiveauScolaire.cp: CadeauDeClasse(kart: 'foret', nomKart: 'Le superkart de la forêt', imageKart: _magie('biologie'), baskets: true, artefact: 'arc-ballons', nomArtefact: 'L\'arc de ballons', imageArtefact: _magie('art')),
    NiveauScolaire.ce1: CadeauDeClasse(kart: 'feu', nomKart: 'Le superkart de feu', imageKart: _magie('techno'), baskets: false, artefact: 'maison-citrouille', nomArtefact: 'La maison citrouille', imageArtefact: _magie('cuisine')),
    NiveauScolaire.ce2: CadeauDeClasse(kart: 'eau', nomKart: 'Le superkart des vagues', imageKart: _magie('maths'), baskets: true, artefact: 'fontaine', nomArtefact: 'La fontaine à l\'étoile', imageArtefact: _magie('chimie')),
    NiveauScolaire.cm1: CadeauDeClasse(kart: 'vent', nomKart: 'Le superkart du vent', imageKart: _magie('francais'), baskets: false, artefact: 'phare', nomArtefact: 'Le phare', imageArtefact: _magie('securite')),
    NiveauScolaire.cm2: CadeauDeClasse(kart: 'nuage', nomKart: 'Le superkart des nuages', imageKart: _magie('terre'), baskets: true, artefact: 'fusee-jeu', nomArtefact: 'La fusée de jeu', imageArtefact: _magie('ia')),
    NiveauScolaire.sixieme: CadeauDeClasse(kart: 'renardeau', nomKart: 'Le superkart de Riko', imageKart: 'assets/fetes/superkart-riko.webp', baskets: false, artefact: 'chateau', nomArtefact: 'Le château', imageArtefact: _magie('histoire')),
  };
  static CadeauDeClasse de(NiveauScolaire n) => _tous[n]!;
}

/// Tout ce qu'un enfant a gagné dans une classe : la matière de sa grande fête. Calculé avec ses étoiles, jamais tiré au
/// hasard : la fête est de bronze, d'argent ou d'or selon la part des étoiles gagnées.
class AnneeFinie {
  AnneeFinie(this.album, this.niveau);
  final Album album;
  final NiveauScolaire niveau;
  Progres get progres => album.progres;

  late final List<Activite> lecons = niveau.lecons(album.contenu);
  late final List<Activite> faites = [for (final a in lecons) if (progres.faite(a.num)) a];
  late final int etoiles = lecons.fold(0, (n, a) => n + progres.etoiles(a.num));
  double get part => lecons.isEmpty ? 0 : etoiles / (lecons.length * 3);

  /// Les mêmes seuils que les médailles de « Ma classe ».
  Metal get metal => part >= .75 ? Metal.or : (part >= .4 ? Metal.argent : Metal.bronze);

  /// De l'or à toutes les leçons : la fête a un acte de plus, et une carte cachée.
  bool get parfaite => lecons.isNotEmpty && etoiles == lecons.length * 3;

  /// Les cartes de l'année, les plus précieuses d'abord.
  late final List<(CarteAlbum, Metal)> cartes = [
    for (final m in Metal.values.reversed)
      for (final a in faites)
        if (album.metalLecon(a.num) == m)
          if (album.deLecon(a) case final c?) (c, m),
  ];
  int combien(Metal m) => cartes.where((c) => c.$2 == m).length;

  /// Les pays offerts par ses leçons en or.
  late final List<Pays> pays = [
    for (final code in {for (final a in faites) if (progres.etoiles(a.num) == 3) ?TourDuMonde.paysDe(a.num)})
      ?Monde.pays.where((p) => p.code == code).firstOrNull,
  ];

  late final List<FamilleCartes> ultras = [for (final f in FamilleCartes.toutes(album)) if (f.lecon.ageMin == niveau.age && f.complete) f];

  /// Une matière dont toutes les leçons de la classe sont faites.
  late final List<DiplomeMatiere> diplomes = [
    for (final s in album.contenu.salles)
      if ([for (final a in s.activites) if (a.ageMin == niveau.age) a] case final l when l.isNotEmpty && l.every((a) => progres.faite(a.num)))
        DiplomeMatiere(s.matiere, l.length, l.length, l.fold(0, (n, a) => n + progres.etoiles(a.num))),
  ];

  CadeauDeClasse get cadeau => CadeauDeClasse.de(niveau);
}

/// Une grande fête déjà vécue : la classe finie, son métal et l'année de la rentrée suivante. [vers] : la classe d'après.
typedef FeteVecue = ({NiveauScolaire niveau, NiveauScolaire? vers, int annee});

extension Passage on Progres {
  static const _cleFetes = 'fetes_classe_v1';

  /// La sixième est finie : il n'y a pas encore de cours de cinquième, mais il y a une fête.
  bool finDeSixieme(String id) {
    final derniere = scolaritePour(id).lastOrNull;
    return niveauScolairePour(id) == NiveauScolaire.sixieme && derniere != null && !Progres.maintenant().isBefore(DateTime(derniere.annee + 1, 6, 15));
  }

  List<FeteVecue> get fetesVecues => [
        for (final e in prefs.getStringList(cle(_cleFetes)) ?? const <String>[])
          if (e.split('|') case [final n, final v, final a])
            if (NiveauScolaire.values.asNameMap()[n] case final niveau?) (niveau: niveau, vers: NiveauScolaire.values.asNameMap()[v], annee: int.tryParse(a) ?? 0),
      ];

  /// Garde la fête (pour la revoir), et range le cadeau de la classe dans le sac de l'aventure. Refaire une classe ne
  /// reprend rien, et ne donne pas deux fois le même objet.
  /// [parfaite] : de l'or partout, donc sa carte cachée aussi.
  Future<void> feterClasse(NiveauScolaire niveau, NiveauScolaire? vers, {bool parfaite = false}) async {
    final deja = fetesVecues.any((f) => f.niveau == niveau), c = CadeauDeClasse.de(niveau);
    await prefs.setStringList(cle(_cleFetes), [
      for (final e in prefs.getStringList(cle(_cleFetes)) ?? const <String>[])
        if (!e.startsWith('${niveau.name}|')) e,
      '${niveau.name}|${vers?.name ?? ''}|${Scolarite.anneeDuPassage(Progres.maintenant())}',
    ]);
    if (parfaite) await gagnerCarteSecrete(niveau);
    if (deja) return rafraichir();
    await avancerAventure((e) {
      final sac = Map<String, Object?>.of(e.sac);
      List<String> plus(String k, String x) => {...?(sac[k] as List?)?.cast<String>(), x}.toList();
      int un(String k) => (((sac[k] as num?)?.toInt() ?? 0) + 1).clamp(0, 3);
      if (c.kart != 'renardeau') sac['karts'] = plus('karts', c.kart);
      // un superkart : le moteur est déjà renforcé
      sac['moteurs'] = {...?(sac['moteurs'] as Map?)?.cast<String, Object?>(), c.kart: 3};
      sac['kart'] = c.kart;
      sac['artefacts'] = plus('artefacts', c.artefact);
      final chaussures = c.baskets ? 'baskets' : 'ressorts';
      sac[chaussures] = un(chaussures);
      e.sac = EtatAventure.trierSac(sac);
    });
  }
}
