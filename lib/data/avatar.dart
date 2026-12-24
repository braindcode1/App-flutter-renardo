import 'eleves.dart';
import 'personnages.dart';
import 'progres.dart';

/// Un mot que l'avatar sait dire : [texte] (voix `avatar-<voix>-<id>`), et le geste qui va avec (jeux-src/gestes-avatar.js).
class Mot {
  const Mot(this.id, this.texte, this.geste, [this.reponses = const ['super']]);
  final String id, texte, geste;

  /// Ce qu'un copain peut répondre.
  final List<String> reponses;
}

/// Les mots, rangés par bouton. Aucune phrase libre : l'enfant ne parle qu'avec ces boutons, et rien n'est écouté ni envoyé.
/// Tous conviennent à une fille comme à un garçon.
const themes = <({String nom, List<Mot> mots})>[
  (nom: 'Bonjour', mots: [
    Mot('salut', 'Salut !', 'Saluer', ['salut', 'ca-va']),
    Mot('ca-va', 'Ça va ?', 'Ecoute', ['oui', 'super']),
    Mot('merci', 'Merci !', 'Merci', ['de-rien']),
    Mot('svp', "S'il te plaît !", 'SilTePlait', ['oui']),
    Mot('pardon', 'Pardon…', 'Pardon', ['de-rien']),
    Mot('au-revoir', 'Au revoir !', 'AuRevoir', ['au-revoir']),
    Mot('bonne-nuit', 'Bonne nuit !', 'BonneNuit', ['bonne-nuit']),
  ]),
  (nom: 'Répondre', mots: [
    Mot('oui', 'Oui !', 'OuiOui'),
    Mot('non', 'Non, non !', 'NonNon', ['sais-pas']),
    Mot('sais-pas', 'Je ne sais pas !', 'JeNeSaisPas', ['regarde', 'sais-pas']),
    Mot('super', "C'est super !", 'CestSuper', ['oui', 'merci']),
    Mot('gagne', "J'ai gagné !", 'JaiGagne', ['super']),
    Mot('de-rien', 'De rien !', 'OuiOui', ['salut']),
  ]),
  (nom: 'Jouer', mots: [
    Mot('on-joue', 'On joue ?', 'OnJoue', ['oui', 'on-y-va']),
    Mot('viens', 'Viens avec moi !', 'ViensIci', ['on-y-va']),
    Mot('on-y-va', 'On y va !', 'OnYVa', ['oui']),
    Mot('attends', 'Attends !', 'Attends', ['oui']),
    Mot('tape-la', 'Tape là !', 'TapeLa', ['tape-la']),
    Mot('regarde', 'Regarde !', 'Regarde', ['super']),
    Mot('but', 'But !', 'TirAuBut', ['super']),
    Mot('a-toi', 'À toi de jouer !', 'CoupDeRaquette', ['on-y-va']),
  ]),
  (nom: 'Je me sens', mots: [
    Mot('faim', "J'ai faim !", 'JaiFaim', ['moi-aussi']),
    Mot('soif', "J'ai soif !", 'JaiSoif', ['moi-aussi']),
    Mot('froid', "J'ai froid !", 'JaiFroid', ['moi-aussi']),
    Mot('chaud', "J'ai chaud !", 'JaiChaud', ['moi-aussi']),
    Mot('peur', "J'ai un peu peur…", 'JaiPeur', ['je-suis-la']),
    Mot('je-suis-la', 'Je suis là pour toi !', 'CopainCopain', ['merci']),
  ]),
  (nom: 'Imiter', mots: [
    Mot('robot', 'Bip bip, je suis un robot !', 'Robot', ['robot', 'super']),
    Mot('avion', "Attention, je m'envole !", 'Avion', ['regarde']),
    Mot('heros', 'Super-héros, me voilà !', 'SuperHeros', ['heros', 'super']),
    Mot('guitare', 'Et maintenant, la musique !', 'Guitare', ['super']),
    Mot('allo', 'Allô, tu m’entends ?', 'Telephone', ['oui']),
  ]),
];

/// « Faire des copains » : le copain pose une question, l'avatar choisit sa réponse, le copain dit la sienne.
const questions = <({Mot question, List<Mot> choix})>[
  (question: Mot('q-sport', 'Tu préfères le foot ou le basket ?', 'JeNeSaisPas'), choix: [Mot('foot', 'Le foot !', 'TirAuBut'), Mot('basket', 'Le basket !', 'OnJoue')]),
  (question: Mot('q-animal', 'Tu préfères les chats ou les chiens ?', 'JeNeSaisPas'), choix: [Mot('chats', 'Les chats !', 'OuiOui'), Mot('chiens', 'Les chiens !', 'OuiOui')]),
  (question: Mot('q-gouter', 'Tu préfères les pommes ou les fraises ?', 'JaiFaim'), choix: [Mot('pommes', 'Les pommes !', 'OuiOui'), Mot('fraises', 'Les fraises !', 'OuiOui')]),
  (question: Mot('q-vacances', 'Tu préfères la mer ou la montagne ?', 'Avion'), choix: [Mot('mer', 'La mer !', 'JaiChaud'), Mot('montagne', 'La montagne !', 'JaiFroid')]),
  (question: Mot('q-lire', 'Tu préfères lire ou dessiner ?', 'JeNeSaisPas'), choix: [Mot('lire', 'Lire !', 'OuiOui'), Mot('dessiner', 'Dessiner !', 'Regarde')]),
];

const moiAussi = Mot('moi-aussi', 'Moi aussi !', 'TapeLa');
const demande = Mot('copains', 'On devient copains ?', 'CopainCopain');
const copains = Mot('copains-oui', 'Oui, on est copains !', 'TapeLa');

/// Ce qu'un copain répond quand il préfère l'autre.
const pareil = Mot('moi-je-prefere', 'Et moi, je préfère…', 'Ecoute');

final Map<String, Mot> motDe = {
  for (final m in [for (final t in themes) ...t.mots, for (final q in questions) ...[q.question, ...q.choix], moiAussi, demande, copains, pareil]) m.id: m,
};

/// Les voix de l'avatar : une fille, un garçon, et deux voix pour rire. Une voix n'est proposée que si ses mots sont enregistrés
/// (textes : tool/voix/avatar.json ; clips `avatar-<voix>-<mot>`).
const voixAvatar = <({String id, String nom, String image})>[
  (id: 'fille', nom: 'Fille', image: '👧'),
  (id: 'garcon', nom: 'Garçon', image: '👦'),
  (id: 'rigolote', nom: 'Rigolote', image: '🐭'),
  (id: 'robot', nom: 'Robot', image: '🤖'),
];

/// Ce que l'enfant a choisi pour son avatar : sa voix et ses copains d'école. Gardé dans le téléphone, par enfant.
abstract final class Avatar {
  static const _cleVoix = 'avatar_voix_v1', _cleCopains = 'avatar_copains_v1';

  /// L'avatar : l'élève choisi par l'enfant ; avec un prof pour guide, le dernier élève habillé, sinon la première de la classe.
  static Eleve de() => switch (Equipe.de(Equipe.guide.value)) {
        final Eleve e => e,
        _ => eleves.firstWhere((e) => Equipe.tenues.value.keys.lastOrNull == e.id, orElse: () => eleves.first),
      };

  static String voixDe(Eleve e) => e.role == 'Une élève' ? 'fille' : 'garcon';

  static String voix(Progres p, Eleve e) {
    final v = p.prefs.getString(p.cle(_cleVoix));
    return voixAvatar.any((x) => x.id == v) ? v! : voixDe(e);
  }

  static Future<void> choisirVoix(Progres p, String v) async {
    await p.prefs.setString(p.cle(_cleVoix), v);
    p.rafraichir();
  }

  static List<String> amis(Progres p) => [for (final id in p.prefs.getStringList(p.cle(_cleCopains)) ?? const <String>[]) if (eleves.any((e) => e.id == id)) id];

  static Future<void> ajouterAmi(Progres p, String id) async {
    if (amis(p).contains(id)) return;
    await p.prefs.setStringList(p.cle(_cleCopains), [...amis(p), id]);
    p.rafraichir();
  }

  static String clip(String voix, Mot m) => 'avatar-$voix-${m.id}';
}

/// Les mots à dire pendant un jeu de la récré.
final List<Mot> motsRecre = [for (final id in const ['salut', 'super', 'tape-la', 'on-y-va', 'attends', 'pardon', 'regarde', 'au-revoir']) motDe[id]!];
