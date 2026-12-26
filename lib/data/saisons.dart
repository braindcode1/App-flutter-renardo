import 'anniversaire.dart';
import 'cartes.dart';
import 'fetes.dart';
import 'cartes_lecteur.dart';
import 'noel.dart';
import 'progres.dart';

/// Une carte spéciale jouée une fois dans un duel : celle de Noël, ou celle de la saison.
abstract interface class PouvoirCarte {
  String get nom;
  String get texte;

  /// Sur le bouton du duel (« Carte de Noël »).
  String get etiquette;
  String? get clip;
  int get points;
  bool get protege;
  bool get egalite;
  bool get double;
  bool get echange;
}

/// Une saison datée : « l'hiver 2026 » va du 21 décembre 2026 au 19 mars 2027.
class Saison {
  const Saison(this.fete, this.annee);
  final Fete fete;
  final int annee;

  static Saison de(DateTime d) {
    for (final a in [d.year, d.year - 1]) {
      for (final f in Fete.saisons) {
        if (f.contientEn(d, a)) return Saison(f, a);
      }
    }
    throw StateError('aucune saison le $d');
  }

  String get id => '${fete.name}$annee';
  DateTime get debut => fete.periode(annee).$1;
  DateTime get fin => fete.periode(annee).$2;
  Saison get suivante => de(DateTime(fin.year, fin.month, fin.day + 1));
  Saison get precedente => de(DateTime(debut.year, debut.month, debut.day - 1));

  @override
  bool operator ==(Object other) => other is Saison && other.id == id;
  @override
  int get hashCode => id.hashCode;
}

/// Les trois objectifs d'une saison. Un réussi : la carte est en bronze ; deux : en argent ; trois : en or.
enum ObjectifSaison {
  jours('jour|', 15, 'Jours d\'école', 'Viens apprendre ou jouer 15 jours.', 'jour', 'jours'),
  lecons('lecon:', 15, 'Leçons', 'Réussis 15 leçons différentes.', 'leçon', 'leçons'),
  jeux('jeu:', 10, 'Jeux', 'Joue à 10 jeux différents.', 'jeu', 'jeux');

  const ObjectifSaison(this.prefixe, this.but, this.titre, this.texte, this._un, this._plusieurs);
  final String prefixe, titre, texte, _un, _plusieurs;
  final int but;
  String reste(int fait) => fait >= but ? 'Réussi !' : 'Encore ${but - fait} ${but - fait == 1 ? _un : _plusieurs}';
}

/// Ce que l'enfant a fait pendant une saison.
class BilanSaison {
  BilanSaison(this.saison, this.faits);
  final Saison saison;
  final Set<String> faits;

  int compte(ObjectifSaison o) => faits.where((f) => f.startsWith(o.prefixe)).length;
  int get reussis => ObjectifSaison.values.where((o) => compte(o) >= o.but).length;
  Metal? get metal => Metal.desEtoiles(reussis);
  bool get vide => faits.isEmpty;

  /// L'objectif le plus proche de la fin, parmi ceux qui restent.
  ObjectifSaison? get prochain {
    final l = [for (final o in ObjectifSaison.values) if (compte(o) < o.but) o]..sort((a, b) => (compte(b) / b.but).compareTo(compte(a) / a.but));
    return l.firstOrNull;
  }
}

/// Une carte de fête ou de saison déjà ouverte. [metal] : seulement pour une saison.
class CarteFete implements PouvoirCarte {
  const CarteFete(this.fete, this.annee, {this.metal, this.pouvoir, this.eleve});
  final Fete fete;
  final int annee;
  final Metal? metal;

  /// Pour l'anniversaire et la rentrée : le super-pouvoir de sa classe, et son personnage dessiné sur la carte.
  final PouvoirDeClasse? pouvoir;
  final String? eleve;

  static const _noms = {
    Fete.annee: ('Grand bravo', 'Tu as fini ton année d\'école. Quel champion !'),
    Fete.rentree: ('Cartable magique', 'Il est tout léger, mais plein d\'idées.'),
    Fete.paques: ('Œuf surprise', 'Tu as trouvé le plus bel œuf de l\'école !'),
    Fete.grandsMeres: ('Câlin de mamie', 'Aussi doux qu\'une histoire du soir.'),
    Fete.meres: ('Cœur de maman', 'Un cœur qui brille pour celle que tu aimes.'),
    Fete.peres: ('Cœur de papa', 'Un cœur qui brille pour celui que tu aimes.'),
    Fete.grandsPeres: ('Trésor de papi', 'Un souvenir précieux à garder longtemps.'),
    Fete.nouvelAn: ('Vœu brillant', 'Fais un vœu : toute l\'année est devant toi !'),
    Fete.hiver: ('Bonhomme gardien', 'Si tu perds la manche, il te protège.'),
    Fete.printemps: ('Fleur porte-bonheur', 'Tu gagnes les égalités.'),
    Fete.ete: ('Double soleil', 'Si tu gagnes la manche, elle compte double.'),
    Fete.automne: ('Tourbillon doré', 'Tu échanges ta force avec celle de Riko.'),
  };

  @override
  String get nom => pouvoir?.nom ?? _noms[fete]?.$1 ?? fete.nom;
  @override
  String get texte => pouvoir?.texte ?? (fete.saison ? '+$points points. ${_noms[fete]!.$2}' : _noms[fete]?.$2 ?? fete.texte);
  @override
  String get etiquette => pouvoir != null ? (fete == Fete.rentree ? 'Carte de la rentrée' : 'Carte d\'anniversaire') : fete.saison ? 'Carte de saison' : 'Carte de fête';
  @override
  String? get clip => pouvoir?.clip;
  @override
  int get points => pouvoir?.points ?? (fete.saison ? 10 * ((metal ?? Metal.bronze).index + 1) : 0);
  @override
  bool get protege => pouvoir?.protege ?? fete == Fete.hiver;
  @override
  bool get egalite => pouvoir?.egalite ?? fete == Fete.printemps;
  @override
  bool get double => pouvoir?.double ?? fete == Fete.ete;
  @override
  bool get echange => pouvoir?.echange ?? fete == Fete.automne;
}

/// Les saisons et les cartes spéciales d'un enfant. Tout reste dans le téléphone.
extension SaisonsDeRiko on Progres {
  static const _cleFaits = 'saison_faits_v1', _cleCartes = 'cartes_fetes_v1', _cleBilan = 'saison_bilan_v1', _cleVus = 'themes_vus_v1';
  static const cles = [_cleFaits, _cleCartes, _cleBilan, _cleVus];

  Saison get saison => Saison.de(Progres.maintenant());

  /// Les faits de la saison : ceux qui sont gardés, et ceux du journal des quatre dernières semaines (première fois).
  BilanSaison bilanDe(Saison s) {
    final debut = Progres.cleJour(s.debut), fin = Progres.cleJour(s.fin), faits = <String>{};
    for (final e in prefs.getStringList(cle(_cleFaits)) ?? const <String>[]) {
      if (e.startsWith('${s.id}|')) faits.add(e.substring(s.id.length + 1));
    }
    for (final e in journal) {
      final j = e.substring(0, 10), f = e.substring(11);
      if (j.compareTo(debut) < 0 || j.compareTo(fin) > 0) continue;
      if (f.startsWith('lecon:') || f.startsWith('jeu:')) faits.addAll([f, 'jour|$j']);
    }
    return BilanSaison(s, faits);
  }

  /// Appelé à chaque leçon ou jeu fini. Seules la saison en cours et la précédente sont gardées en détail.
  Future<void> noterSaison(String fait) async {
    if (!fait.startsWith('lecon:') && !fait.startsWith('jeu:')) return;
    final s = saison;
    final gardes = [
      for (final x in [s.precedente, s]) for (final f in bilanDe(x).faits) '${x.id}|$f',
    ];
    await prefs.setStringList(cle(_cleFaits), {...gardes, '${s.id}|$fait', '${s.id}|jour|${Progres.cleJour(Progres.maintenant())}'}.toList());
  }

  /// Les cartes ouvertes, de la plus récente à la plus ancienne.
  List<CarteFete> get cartesFetes => [
        for (final e in (prefs.getStringList(cle(_cleCartes)) ?? const <String>[]).reversed)
          if (e.split('|') case [final f, final a, final m] when Fete.values.asNameMap()[f] != null)
            CarteFete(Fete.values.byName(f), int.parse(a), metal: Metal.values.asNameMap()[m], pouvoir: PouvoirDeClasse.lire(Fete.values.byName(f), m.split(':').first), eleve: m.contains(':') ? m.split(':').last : null),
      ];
  CarteFete? carteDe(Fete f, [int? annee]) => cartesFetes.where((c) => c.fete == f && (annee == null || c.annee == annee)).firstOrNull;

  /// La carte de la fête du jour, si elle n'est pas encore ouverte cette année.
  bool carteFeteAOuvrir(Fete f) {
    Calendrier.naissance = naissance;
    final a = f.edition(Progres.maintenant());
    return !f.saison && f != Fete.noel && Fetes.apercu.value == null && a != null && carteDe(f, a) == null;
  }

  /// La carte de saison monte d'un métal : l'enfant l'ouvre lui-même.
  bool carteSaisonAOuvrir(Saison s) {
    final m = bilanDe(s).metal;
    return m != null && m.index > (carteDe(s.fete, s.annee)?.metal?.index ?? -1);
  }

  Future<CarteFete> ouvrirCarteFete(Fete f, int annee) => garderCarte(CarteFete(f, annee, metal: f.saison ? bilanDe(Saison(f, annee)).metal : null));

  Future<CarteFete> garderCarte(CarteFete c) async {
    final debut = '${c.fete.name}|${c.annee}|', l = [...?prefs.getStringList(cle(_cleCartes))]..removeWhere((e) => e.startsWith(debut));
    await prefs.setStringList(cle(_cleCartes), l..add('$debut${c.metal?.name ?? (c.pouvoir == null ? '' : '${c.pouvoir!.name}:${c.eleve}')}'));
    rafraichir();
    return c;
  }

  /// La carte spéciale des duels : celle d'anniversaire pendant son thème, celle de Noël pendant les fêtes, sinon la dernière
  /// ouverte, de saison ou de la rentrée. Une carte du grand lecteur choisie par l'enfant passe devant.
  PouvoirCarte? get carteDeDuel {
    if (carteLecteurDuel case final c?) return c;
    final d = Progres.maintenant(), a = carteDe(Fete.anniversaire), s = cartesFetes.where((c) => c.fete.saison || c.fete == Fete.rentree && c.pouvoir != null).firstOrNull ?? a;
    if (a != null && feteDuJour == Fete.anniversaire) return a;
    return d.month == 12 || (d.month == 1 && d.day <= 6) ? carteNoel ?? s : s ?? carteNoel;
  }

  /// La saison qui vient de finir, si l'enfant y a joué et n'a pas encore vu son bilan.
  Saison? get bilanAVoir {
    if (!Fetes.actives || Fetes.apercu.value != null) return null;
    final s = saison.precedente;
    return prefs.getString(cle(_cleBilan)) == s.id || bilanDe(s).vide ? null : s;
  }

  Future<void> voirBilan(Saison s) => prefs.setString(cle(_cleBilan), s.id);

  /// Le thème du jour dont l'enfant n'a pas encore vu l'ouverture cette année (Noël a son spectacle).
  Fete? get themeAVoir {
    final f = feteDuJour, a = f?.edition(Progres.maintenant());
    if (f == null || a == null || f == Fete.noel || Fetes.apercu.value != null) return null;
    return (prefs.getStringList(cle(_cleVus)) ?? const []).contains('${f.name}$a') ? null : f;
  }

  Future<void> voirTheme(Fete f) async {
    final a = f.edition(Progres.maintenant());
    if (a != null) await prefs.setStringList(cle(_cleVus), {...?prefs.getStringList(cle(_cleVus)), '${f.name}$a'}.toList());
  }
}
