import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Les trois modèles de jeu de l'atelier.
enum ModeleJeu {
  vraiFaux('vraifaux', 'Vrai ou faux', 'Tu écris des phrases. Le joueur dit si c\'est vrai ou faux.'),
  quiz('quiz', 'Quiz à 3 réponses', 'Tu poses des questions. Le joueur choisit la bonne réponse parmi trois.'),
  ordre('ordre', 'Remets dans l\'ordre', 'Tu écris des étapes dans l\'ordre. Le joueur doit les retrouver.');

  const ModeleJeu(this.id, this.nom, this.explication);
  final String id, nom, explication;

  static ModeleJeu? depuisId(Object? id) => values.where((m) => m.id == id).firstOrNull;

  /// Nombre de questions (ou d'étapes pour l'ordre).
  int get minimum => 3;
  int get maximum => this == ordre ? 5 : 6;
}

/// Une image de couverture : une image déjà dans l'application (assets/jeux/images/).
class Couverture {
  const Couverture(this.image, this.nom, this.famille);
  final String image, nom, famille;
  String get chemin => 'assets/jeux/images/$image.webp';
}

const couvertures = [
  Couverture('saison-printemps', 'Le printemps', 'Les saisons'),
  Couverture('saison-ete', 'L\'été', 'Les saisons'),
  Couverture('saison-automne', 'L\'automne', 'Les saisons'),
  Couverture('saison-hiver', 'L\'hiver', 'Les saisons'),
  Couverture('periode-prehistoire', 'Une pierre taillée', 'L\'histoire'),
  Couverture('periode-antiquite', 'Une amphore', 'L\'histoire'),
  Couverture('periode-moyen-age', 'Un château fort', 'L\'histoire'),
  Couverture('periode-temps-modernes', 'Une caravelle', 'L\'histoire'),
  Couverture('periode-contemporaine', 'Une locomotive', 'L\'histoire'),
  Couverture('peinture-cheval', 'Le cheval', 'La grotte'),
  Couverture('peinture-aurochs', 'L\'aurochs', 'La grotte'),
  Couverture('peinture-cerf', 'Le cerf', 'La grotte'),
  Couverture('peinture-main', 'La main', 'La grotte'),
  Couverture('paysage-foret', 'La forêt', 'Les décors'),
  Couverture('paysage-montagne', 'La montagne', 'Les décors'),
  Couverture('paysage-littoral', 'La plage', 'Les décors'),
  Couverture('decor-ocean', 'L\'océan', 'Les décors'),
  Couverture('paysage-campagne', 'La campagne', 'Les décors'),
  Couverture('paysage-desert', 'Le désert', 'Les décors'),
  Couverture('paysage-ville', 'La ville', 'Les décors'),
  Couverture('objet-boussole', 'La boussole', 'Les décors'),
];

Couverture couvertureDe(String image) => couvertures.firstWhere((c) => c.image == image, orElse: () => couvertures.first);

/// Une question écrite par l'enfant. Pour « Remets dans l'ordre », seule
/// [texte] sert : c'est une étape.
class QuestionJeu {
  QuestionJeu({this.texte = '', this.vrai, this.bonne = '', List<String>? mauvaises}) : mauvaises = mauvaises ?? ['', ''];
  String texte;
  bool? vrai;
  String bonne;
  List<String> mauvaises;

  QuestionJeu copie() => QuestionJeu(texte: texte, vrai: vrai, bonne: bonne, mauvaises: [...mauvaises]);
}

/// Longueurs maximales des champs.
abstract final class Limites {
  static const titre = 30;
  static const question = 80;
  static const reponse = 40;
  static const jeux = 20;
}

/// Un jeu fabriqué par l'enfant, gardé sur l'appareil uniquement.
class JeuCree {
  JeuCree({required this.id, required this.modele, this.titre = '', this.image = 'saison-printemps', List<QuestionJeu>? questions})
      : questions = questions ?? [for (var i = 0; i < modele.minimum; i++) QuestionJeu()];

  final String id;
  ModeleJeu modele;
  String titre;
  String image;
  List<QuestionJeu> questions;

  JeuCree copie() => JeuCree(id: id, modele: modele, titre: titre, image: image, questions: [for (final q in questions) q.copie()]);

  /// Le texte nettoyé : espaces en trop retirés, longueur limitée.
  static String propre(String s, int max) {
    final t = s.replaceAll(RegExp(r'\s+'), ' ').trim();
    return t.length > max ? t.substring(0, max) : t;
  }

  /// Ce que le jeu 3D reçoit (jeux-src/jeux/atelier.js).
  Map<String, Object?> config() => {
        'modele': modele.id,
        'titre': propre(titre, Limites.titre),
        'image': image,
        if (modele == ModeleJeu.ordre)
          'elements': [for (final q in questions) propre(q.texte, Limites.reponse)]
        else
          'questions': [
            for (final q in questions)
              if (modele == ModeleJeu.vraiFaux)
                {'phrase': propre(q.texte, Limites.question), 'vrai': q.vrai}
              else
                {'question': propre(q.texte, Limites.question), 'bonne': propre(q.bonne, Limites.reponse), 'mauvaises': [for (final m in q.mauvaises) propre(m, Limites.reponse)]},
          ],
      };

  Map<String, Object?> versJson() => {'id': id, ...config()};

  static JeuCree? depuisJson(Object? brut) {
    if (brut is! Map) return null;
    final modele = ModeleJeu.depuisId(brut['modele']);
    final id = brut['id'];
    if (modele == null || id is! String) return null;
    String texte(Object? v) => v is String ? v : '';
    final questions = modele == ModeleJeu.ordre
        ? [for (final e in (brut['elements'] as List? ?? const [])) QuestionJeu(texte: texte(e))]
        : [
            for (final q in (brut['questions'] as List? ?? const []))
              if (q is Map)
                QuestionJeu(
                  texte: texte(modele == ModeleJeu.vraiFaux ? q['phrase'] : q['question']),
                  vrai: q['vrai'] is bool ? q['vrai'] as bool : null,
                  bonne: texte(q['bonne']),
                  mauvaises: [for (final m in (q['mauvaises'] as List? ?? const ['', ''])) texte(m)],
                ),
          ];
    return JeuCree(id: id, modele: modele, titre: texte(brut['titre']), image: texte(brut['image']).isEmpty ? couvertures.first.image : texte(brut['image']), questions: questions);
  }

  /// Le jeu est complet (titre, bon nombre de questions, tous les champs remplis).
  bool get complet => erreurTitre(titre) == null && erreurQuestions(this) == null && questions.every((q) => erreursQuestion(modele, q).isEmpty);
}

// ---- Vérification des champs (les messages sont lus par l'enfant : courts).

const champVide = 'Écris quelque chose ici.';

String? erreurTitre(String titre) => JeuCree.propre(titre, Limites.titre).isEmpty ? 'Donne un titre à ton jeu.' : null;

/// Les erreurs d'une question, par champ : 'texte', 'vrai', 'bonne', 'mauvaise0', 'mauvaise1'.
Map<String, String> erreursQuestion(ModeleJeu modele, QuestionJeu q) {
  final e = <String, String>{};
  if (JeuCree.propre(q.texte, Limites.question).isEmpty) e['texte'] = champVide;
  switch (modele) {
    case ModeleJeu.vraiFaux:
      if (q.vrai == null) e['vrai'] = 'Choisis : vrai ou faux ?';
    case ModeleJeu.quiz:
      final bonne = JeuCree.propre(q.bonne, Limites.reponse);
      if (bonne.isEmpty) e['bonne'] = champVide;
      for (var i = 0; i < 2; i++) {
        final m = JeuCree.propre(q.mauvaises.length > i ? q.mauvaises[i] : '', Limites.reponse);
        if (m.isEmpty) {
          e['mauvaise$i'] = champVide;
        } else if (m.toLowerCase() == bonne.toLowerCase() || (i == 1 && m.toLowerCase() == JeuCree.propre(q.mauvaises[0], Limites.reponse).toLowerCase())) {
          e['mauvaise$i'] = 'Écris une réponse différente.';
        }
      }
    case ModeleJeu.ordre:
      break;
  }
  return e;
}

/// Une erreur sur l'ensemble des questions (nombre, étapes en double).
String? erreurQuestions(JeuCree jeu) {
  final n = jeu.questions.length;
  if (n < jeu.modele.minimum) return 'Il faut au moins ${jeu.modele.minimum} ${jeu.modele == ModeleJeu.ordre ? 'étapes' : 'questions'}.';
  if (n > jeu.modele.maximum) return 'Pas plus de ${jeu.modele.maximum}, s\'il te plaît.';
  if (jeu.modele == ModeleJeu.ordre) {
    final textes = [for (final q in jeu.questions) JeuCree.propre(q.texte, Limites.reponse).toLowerCase()].where((t) => t.isNotEmpty).toList();
    if (textes.toSet().length != textes.length) return 'Deux étapes sont pareilles : change l\'une d\'elles.';
  }
  return null;
}

/// Les jeux fabriqués dans l'atelier. Ils restent sur l'appareil
/// (shared_preferences) : rien n'est envoyé, aucun compte.
class MesJeux extends ChangeNotifier {
  MesJeux(this._prefs);
  final SharedPreferences _prefs;
  static const cle = 'atelier_jeux_v1';

  static Future<MesJeux> charger() async => MesJeux(await SharedPreferences.getInstance());

  List<JeuCree> get jeux => [
        for (final s in _prefs.getStringList(cle) ?? const <String>[]) ?_lire(s),
      ];

  static JeuCree? _lire(String s) {
    try {
      return JeuCree.depuisJson(jsonDecode(s));
    } catch (_) {
      return null;
    }
  }

  bool get plein => jeux.length >= Limites.jeux;

  /// Nouveau jeu ou jeu modifié. Renvoie faux si l'atelier est plein.
  Future<bool> enregistrer(JeuCree jeu) async {
    final liste = jeux;
    final i = liste.indexWhere((j) => j.id == jeu.id);
    if (i >= 0) {
      liste[i] = jeu.copie();
    } else {
      if (liste.length >= Limites.jeux) return false;
      liste.add(jeu.copie());
    }
    await _ecrire(liste);
    return true;
  }

  Future<void> supprimer(String id) async {
    await _ecrire(jeux.where((j) => j.id != id).toList());
  }

  Future<void> _ecrire(List<JeuCree> liste) async {
    await _prefs.setStringList(cle, [for (final j in liste) jsonEncode(j.versJson())]);
    notifyListeners();
  }

  static String nouvelId() => DateTime.now().microsecondsSinceEpoch.toString();
}
