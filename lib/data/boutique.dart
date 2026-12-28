import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:in_app_purchase/in_app_purchase.dart';
import 'package:in_app_purchase_android/in_app_purchase_android.dart';

import '../app/version.dart';
import 'contenu.dart';
import 'profils.dart';
import 'progres.dart';

/// Une classe à l'achat de l'application, puis chaque classe ou chaque enfant de plus se débloque une seule fois
/// (docs/MODELE-ECONOMIQUE.md). Les identifiants sont ceux de Google Play : ne jamais les renommer.
abstract final class Produits {
  static String classe(NiveauScolaire n) => 'classe_${n.name}';

  /// La place du 2e, du 3e et du 4e enfant ; chacune comprend la première classe de cet enfant.
  static String enfant(int place) => 'enfant_$place';

  /// Les classes en vente. La sixième n'a pas de prix : elle s'ouvre seulement avec le CM2.
  static final classes = {for (final n in NiveauScolaire.values) if (n != NiveauScolaire.sixieme) classe(n): n};
  static final enfants = [for (var i = 2; i <= Profils.maximum; i++) enfant(i)];
  static final tous = {...classes.keys, ...enfants};

  /// Le CM2 et la sixième vont toujours ensemble, achetés ou compris au départ.
  static Set<NiveauScolaire> avec(NiveauScolaire n) =>
      n == NiveauScolaire.cm2 || n == NiveauScolaire.sixieme ? const {NiveauScolaire.cm2, NiveauScolaire.sixieme} : {n};

  /// Ce qu'un achat ouvre.
  static Set<NiveauScolaire> ouvre(String id) => switch (classes[id]) {
        null => const {},
        final n => avec(n),
      };
}

/// Ce que la famille a le droit d'ouvrir. Tout reste sur l'appareil ; Google Play redonne les achats après une réinstallation.
extension Acces on Progres {
  static const _cleModele = 'acces_v1', _cleAchats = 'achats_v1', _cleOfferte = 'classe_offerte_v1', _cleOfferteLe = 'classe_offerte_le_v1';

  /// Le temps de corriger une erreur dans le choix de la classe offerte.
  static const correction = Duration(days: 7);

  /// Au démarrage, une seule fois : une application déjà utilisée avant les classes à débloquer garde tout, pour toujours.
  Future<void> preparerAcces() async {
    if (prefs.containsKey(_cleModele)) return;
    final ancienne = accueilVu || prefs.getKeys().any((c) => c.endsWith('etoiles_v1') || c.endsWith('surnom_v1') || c.endsWith('niveau_scolaire_v1'));
    await prefs.setString(_cleModele, ancienne ? 'complet' : 'classes');
  }

  /// Toutes les classes et toutes les places : version sans Internet, et familles qui ont acheté l'application complète.
  bool get accesComplet => Version.horsLigne || prefs.getString(_cleModele) != 'classes';

  Set<String> get achats => {...?prefs.getStringList(_cleAchats)};

  /// Remplace la liste par celle de Google Play (un achat remboursé se referme).
  Future<void> garderAchats(Set<String> ids) async {
    final propres = ids.intersection(Produits.tous);
    if (setEquals(propres, achats)) return;
    await prefs.setStringList(_cleAchats, propres.toList()..sort());
    rafraichir();
  }

  NiveauScolaire? classeOffertePour(String id) => NiveauScolaire.values.where((n) => n.name == prefs.getString(Progres.cleDe(id, _cleOfferte))).firstOrNull;

  /// Les classes achetées servent à toute la famille ; la classe offerte, à son enfant.
  Set<NiveauScolaire> classesOuvertesPour(String id) =>
      accesComplet ? {...NiveauScolaire.values} : {if (classeOffertePour(id) case final n?) ...Produits.avec(n), for (final a in achats) ...Produits.ouvre(a)};

  bool classeOuvertePour(String id, NiveauScolaire n) => classesOuvertesPour(id).contains(n);
  bool classeOuverte(NiveauScolaire n) => classesOuvertesPour(profilActif).contains(n);

  /// La leçon est-elle dans une classe ouverte pour l'enfant qui joue ?
  bool leconOuverte(Activite a) => accesComplet || classesOuvertesPour(profilActif).any((n) => n.age == a.ageMin);

  bool _corrigeable(String id) {
    final le = DateTime.tryParse(prefs.getString(Progres.cleDe(id, _cleOfferteLe)) ?? '');
    return le != null && Progres.maintenant().difference(le).abs() < correction;
  }

  /// La première classe choisie est la classe offerte. Pendant sept jours, corriger la classe corrige aussi le cadeau.
  Future<void> offrirClasse(String id, NiveauScolaire n) async {
    if (accesComplet) return;
    final deja = classeOffertePour(id);
    if (deja == n || classesOuvertesPour(id).contains(n) || (deja != null && !_corrigeable(id))) return;
    await prefs.setString(Progres.cleDe(id, _cleOfferte), n.name);
    if (deja == null) await prefs.setString(Progres.cleDe(id, _cleOfferteLe), Progres.maintenant().toIso8601String());
  }

  /// Combien d'enfants peuvent jouer sur cet appareil : le premier, plus un par achat.
  int get placesEnfants => accesComplet ? Profils.maximum : 1 + Produits.enfants.where(achats.contains).length;

  /// La prochaine place à acheter ; null quand il reste une place libre ou que la famille est au complet.
  String? get placeAAcheter => profils.length < placesEnfants ? null : Produits.enfants.where((e) => !achats.contains(e)).firstOrNull;
}

/// Un produit en vente, avec le prix de Google Play dans la monnaie de la famille.
typedef Article = ({String id, String prix, Object? source});

enum Etat { achete, attente, annule, erreur }

/// Le magasin : Google Play, ou un faux dans les tests.
abstract class Magasin {
  Stream<(String, Etat)> get nouvelles;
  Future<List<Article>> articles(Set<String> ids);

  /// Les achats de ce compte Google ; null si le magasin ne répond pas (on garde alors ce qu'on sait).
  Future<Set<String>?> possedes();
  Future<bool> acheter(Article a);
}

class GooglePlay implements Magasin {
  final _iap = InAppPurchase.instance;

  /// Un achat est confirmé à Google (sinon il est remboursé au bout de trois jours).
  Future<void> _confirmer(PurchaseDetails p) async {
    if (p.pendingCompletePurchase) await _iap.completePurchase(p);
  }

  @override
  late final Stream<(String, Etat)> nouvelles = _iap.purchaseStream.asyncExpand((lot) async* {
    for (final p in lot) {
      switch (p.status) {
        case PurchaseStatus.purchased || PurchaseStatus.restored:
          yield (p.productID, Etat.achete);
          // une confirmation qui échoue (réseau coupé) est refaite au prochain démarrage par `possedes`
          await _confirmer(p).catchError((Object _) {});
        case PurchaseStatus.pending:
          yield (p.productID, Etat.attente);
        case PurchaseStatus.canceled:
          yield (p.productID, Etat.annule);
        case PurchaseStatus.error:
          yield (p.productID, Etat.erreur);
      }
    }
  });

  @override
  Future<List<Article>> articles(Set<String> ids) async {
    if (!await _iap.isAvailable()) return const [];
    final r = await _iap.queryProductDetails(ids);
    return [for (final p in r.productDetails) (id: p.id, prix: p.price, source: p)];
  }

  @override
  Future<Set<String>?> possedes() async {
    if (!await _iap.isAvailable()) return null;
    final r = await _iap.getPlatformAddition<InAppPurchaseAndroidPlatformAddition>().queryPastPurchases();
    if (r.error != null) return null;
    final payes = [for (final p in r.pastPurchases) if (p.status != PurchaseStatus.pending) p];
    for (final p in payes) {
      await _confirmer(p).catchError((Object _) {});
    }
    return {for (final p in payes) p.productID};
  }

  @override
  Future<bool> acheter(Article a) => _iap.buyNonConsumable(purchaseParam: PurchaseParam(productDetails: a.source! as ProductDetails));
}

/// Relie le magasin à la famille : prix, achats, restauration. Aucun réseau ici : c'est Google Play qui s'en occupe.
class Boutique extends ChangeNotifier {
  Boutique(this.progres, this.magasin);
  static Boutique? instance;

  final Progres progres;
  final Magasin magasin;
  Map<String, Article> articles = const {};

  /// Le produit en cours d'achat ; rien d'autre ne se lance pendant ce temps.
  String? enCours;
  Set<String> enAttente = {};
  bool charge = false;
  StreamSubscription<(String, Etat)>? _ecoute;
  Completer<Etat>? _reponse;

  /// Au démarrage de l'application (Android, version avec Internet, familles au nouveau modèle).
  static Future<void> demarrer(Progres progres, {Magasin? magasin}) async {
    if (progres.accesComplet || (magasin == null && defaultTargetPlatform != TargetPlatform.android)) return;
    final b = instance = Boutique(progres, magasin ?? GooglePlay());
    b._ecoute = b.magasin.nouvelles.listen(b._nouvelle, onError: (Object _) => b._finir(Etat.erreur));
    await b.restaurer();
  }

  Future<void> _nouvelle((String, Etat) n) async {
    final (id, etat) = n;
    enAttente = {...enAttente}..remove(id);
    if (etat == Etat.achete) await progres.garderAchats({...progres.achats, id});
    if (etat == Etat.attente) enAttente.add(id);
    // une annulation arrive parfois sans identifiant : elle ne peut concerner que l'achat en cours
    if (id == enCours || (id.isEmpty && etat != Etat.achete)) _finir(etat);
    notifyListeners();
  }

  void _finir(Etat e) {
    if (_reponse case final r? when !r.isCompleted) r.complete(e);
  }

  /// Les achats déjà faits avec ce compte Google. Faux : Google Play n'a pas répondu, rien ne change.
  Future<bool> restaurer() async {
    try {
      final p = await magasin.possedes();
      if (p == null) return false;
      await progres.garderAchats(p);
      return true;
    } catch (_) {
      return false;
    }
  }

  /// Les prix, demandés seulement quand un adulte ouvre la page.
  Future<void> chargerPrix() async {
    charge = false;
    notifyListeners();
    try {
      articles = {for (final a in await magasin.articles(Produits.tous)) a.id: a};
    } catch (_) {
      articles = const {};
    }
    charge = true;
    notifyListeners();
  }

  Future<Etat> acheter(String id) async {
    final a = articles[id];
    if (a == null || enCours != null) return Etat.erreur;
    if (progres.achats.contains(id)) return Etat.achete;
    enCours = id;
    final r = _reponse = Completer<Etat>();
    notifyListeners();
    try {
      if (!await magasin.acheter(a)) _finir(Etat.erreur);
      return await r.future;
    } catch (_) {
      return Etat.erreur;
    } finally {
      enCours = null;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    unawaited(_ecoute?.cancel());
    super.dispose();
  }
}
