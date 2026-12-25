import 'eleves.dart';
import 'personnages.dart';
import 'progres.dart';

/// Un mot que l'avatar sait dire : [texte] (voix `avatar-<voix>-<id>`), et le geste qui va avec (jeux-src/gestes-avatar.js).
class Mot {
  const Mot(this.id, this.texte, this.geste, [this.reponses = const ['super']]);
  final String id, texte, geste;

  /// L'élève en train de faire le geste (tool/avatar/poses.mjs).
  String get image => imageGeste(geste);

  /// Ce qu'un copain peut répondre.
  final List<String> reponses;
}

String imageGeste(String geste) => 'assets/jeux/images/geste-$geste.webp';

/// Les mots, rangés par thème ([geste] : l'image du bouton). Aucune phrase libre : l'enfant ne parle qu'avec ces boutons, et rien n'est écouté ni envoyé.
/// Tous conviennent à une fille comme à un garçon.
const themes = <({String nom, String geste, List<Mot> mots})>[
  (nom: 'Bonjour', geste: 'Saluer', mots: [
    Mot('salut', 'Salut !', 'Saluer', ['salut', 'ca-va']),
    Mot('coucou', "Coucou, c'est moi !", 'CoucouCache', ['coucou', 'salut']),
    Mot('ca-va', 'Ça va ?', 'Ecoute', ['oui', 'super']),
    Mot('merci', 'Merci !', 'Merci', ['de-rien']),
    Mot('svp', "S'il te plaît !", 'SilTePlait', ['oui']),
    Mot('pardon', 'Pardon…', 'Pardon', ['de-rien']),
    Mot('je-t-aime-bien', "Je t'aime bien !", 'Coeur', ['je-t-aime-bien', 'merci']),
    Mot('bisou', 'Un gros bisou !', 'Bisou', ['bisou']),
    Mot('bon-appetit', 'Bon appétit !', 'Manger', ['merci', 'faim']),
    Mot('anniversaire', 'Joyeux anniversaire !', 'Gateau', ['merci']),
    Mot('a-demain', 'À demain !', 'AuRevoir', ['a-demain']),
    Mot('au-revoir', 'Au revoir !', 'AuRevoir', ['au-revoir']),
    Mot('bonne-nuit', 'Bonne nuit !', 'BonneNuit', ['bonne-nuit']),
  ]),
  (nom: 'Répondre', geste: 'DeuxPouces', mots: [
    Mot('oui', 'Oui !', 'OuiOui'),
    Mot('non', 'Non, non !', 'NonNon', ['sais-pas']),
    Mot('bien-sur', 'Bien sûr !', 'DeuxPouces', ['super']),
    Mot('peut-etre', 'Hmm, peut-être…', 'Reflechir', ['svp']),
    Mot('sais-pas', 'Je ne sais pas !', 'JeNeSaisPas', ['regarde', 'sais-pas']),
    Mot('super', "C'est super !", 'CestSuper', ['oui', 'merci']),
    Mot('bravo', 'Bravo, bravo !', 'Applaudir', ['merci']),
    Mot('gagne', "J'ai gagné !", 'JaiGagne', ['super']),
    Mot('compris', "Ah, j'ai compris !", 'JaiCompris', ['bravo']),
    Mot('pas-compris', "Je n'ai pas compris.", 'SeGratterLaTete', ['je-suis-la']),
    Mot('idee', "J'ai une idée !", 'Idee', ['regarde', 'question']),
    Mot('de-rien', 'De rien !', 'OuiOui', ['salut']),
    Mot('pas-grave', "Ce n'est pas grave !", 'PouceLeve', ['merci']),
    Mot('secret', "Chut, c'est un secret !", 'Chut', ['secret']),
    Mot('aide', "Tu peux m'aider ?", 'AppelerAide', ['bien-sur']),
  ]),
  (nom: 'Jouer', geste: 'TirAuBut', mots: [
    Mot('on-joue', 'On joue ?', 'OnJoue', ['oui', 'on-y-va']),
    Mot('viens', 'Viens avec moi !', 'ViensIci', ['on-y-va']),
    Mot('on-y-va', 'On y va !', 'OnYVa', ['oui']),
    Mot('attends', 'Attends !', 'Attends', ['oui']),
    Mot('tape-la', 'Tape là !', 'TapeLa', ['tape-la']),
    Mot('equipe', 'On fait équipe ?', 'TopLa', ['bien-sur', 'tape-la']),
    Mot('course', 'À vos marques, prêts, partez !', 'Depart', ['on-y-va']),
    Mot('attrape', 'Attrape-moi !', 'Courir', ['attends']),
    Mot('cache', "Je me cache, compte jusqu'à trois !", 'CacheYeux', ['on-y-va']),
    Mot('saute', 'Saute avec moi !', 'Sauter', ['saute']),
    Mot('corde', 'La corde à sauter !', 'CordeASauter', ['a-toi']),
    Mot('danse', 'On danse !', 'Danser', ['on-y-va', 'danse']),
    Mot('but', 'But !', 'TirAuBut', ['super']),
    Mot('panier', 'Et hop, panier !', 'TirBasket', ['bravo']),
    Mot('a-toi', 'À toi de jouer !', 'CoupDeRaquette', ['on-y-va']),
    Mot('encore', 'Encore une fois !', 'Tourner', ['bien-sur']),
    Mot('regarde', 'Regarde !', 'Regarde', ['super']),
  ]),
  (nom: 'Je me sens', geste: 'Coeur', mots: [
    Mot('youpi', 'Youpi !', 'Hourra', ['youpi']),
    Mot('forme', 'Je suis en pleine forme !', 'Fort', ['youpi']),
    Mot('drole', "C'est trop drôle !", 'Rire', ['drole']),
    Mot('surprise', 'Oh, quelle surprise !', 'Surpris', ['surprise']),
    Mot('faim', "J'ai faim !", 'JaiFaim', ['moi-aussi']),
    Mot('soif', "J'ai soif !", 'JaiSoif', ['moi-aussi']),
    Mot('froid', "J'ai froid !", 'JaiFroid', ['moi-aussi']),
    Mot('chaud', "J'ai chaud !", 'JaiChaud', ['moi-aussi']),
    Mot('sommeil', "J'ai sommeil…", 'Bailler', ['bonne-nuit']),
    Mot('triste', 'Je suis triste…', 'Triste', ['je-suis-la']),
    Mot('colere', 'Je suis en colère !', 'Fache', ['calme', 'pas-grave']),
    Mot('peur', "J'ai un peu peur…", 'JaiPeur', ['je-suis-la']),
    Mot('timide', "Je n'ose pas…", 'Timide', ['je-suis-la']),
    Mot('mal-ventre', "J'ai mal au ventre…", 'MalAuVentre', ['je-suis-la']),
    Mot('calme', 'Je respire, tout va bien.', 'Respirer', ['super']),
    Mot('je-suis-la', 'Je suis là pour toi !', 'CopainCopain', ['merci']),
  ]),
  (nom: "À l'école", geste: 'LeverLaMain', mots: [
    Mot('question', "J'ai une question !", 'LeverLaMain', ['ecoute']),
    Mot('ecoute', "J'écoute bien.", 'Ecoute', ['merci']),
    Mot('compter', 'Un, deux, trois, quatre, cinq !', 'Compter', ['bravo']),
    Mot('histoires', "J'adore les histoires !", 'Lire', ['moi-aussi']),
    Mot('ecrire', "J'écris mon prénom.", 'Ecrire', ['super']),
    Mot('crayon', 'Tu me prêtes un crayon ?', 'SilTePlait', ['bien-sur']),
    Mot('fini', "J'ai fini !", 'LeverLesBras', ['bravo']),
    Mot('moi-fait', "C'est moi qui l'ai fait !", 'CEstMoi', ['bravo']),
    Mot('public', 'Merci, merci, cher public !', 'Reverence', ['bravo', 'encore']),
  ]),
  (nom: 'Imiter', geste: 'Lion', mots: [
    Mot('robot', 'Bip bip, je suis un robot !', 'Robot', ['robot', 'super']),
    Mot('avion', "Attention, je m'envole !", 'Avion', ['regarde']),
    Mot('heros', 'Super-héros, me voilà !', 'SuperHeros', ['heros', 'super']),
    Mot('magie', 'Abracadabra !', 'Magicien', ['surprise']),
    Mot('karate', 'Hi-ya ! Karaté !', 'Karate', ['karate']),
    Mot('equilibre', 'Je tiens en équilibre.', 'Equilibre', ['bravo']),
    Mot('nage', 'Je nage comme un poisson !', 'Nager', ['super']),
    Mot('guitare', 'Et maintenant, la musique !', 'Guitare', ['super']),
    Mot('batterie', 'Boum, tchak, boum !', 'Batterie', ['encore']),
    Mot('chef', 'Et un, et deux, en musique !', 'ChefOrchestre', ['super']),
    Mot('allo', 'Allô, tu m’entends ?', 'Telephone', ['oui']),
    Mot('lion', 'Grrr ! Je suis un lion !', 'Lion', ['peur', 'lion']),
    Mot('singe', 'Ouh ouh, ah ah !', 'Singe', ['drole', 'singe']),
    Mot('poule', 'Cot cot, codec !', 'Poule', ['drole', 'poule']),
    Mot('grenouille', 'Coâ, coâ !', 'Grenouille', ['drole', 'grenouille']),
    Mot('lapin', 'Hop hop, un petit lapin !', 'Lapin', ['drole', 'lapin']),
    Mot('elephant', 'Pouêt ! Un éléphant !', 'Elephant', ['drole']),
    Mot('fantome', 'Bouh, un fantôme !', 'Fantome', ['peur']),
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

/// Les voix de l'avatar : deux filles, un garçon, un homme, un géant, et deux voix pour rire. Une voix n'est proposée que si ses mots sont enregistrés
/// (textes : tool/voix/avatar.json ; clips `avatar-<voix>-<mot>`).
const voixAvatar = <({String id, String nom, String image})>[
  (id: 'fille', nom: 'Fille', image: '👧'),
  (id: 'douce', nom: 'Douce', image: '🌸'),
  (id: 'garcon', nom: 'Garçon', image: '👦'),
  (id: 'homme', nom: 'Homme', image: '👨'),
  (id: 'geant', nom: 'Géant', image: '🐻'),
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
