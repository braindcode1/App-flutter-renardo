import '../data/eleves.dart';
import '../widgets/scene_web.dart';

/// Les jeux de la récré (jeux-src/scene-recre.js). Ils sont toujours ouverts : pas d'étoiles, pas de leçon à finir, c'est la récré.
const jeuxRecre = <({String id, String nom, String regle})>[
  (id: 'foot', nom: 'Football', regle: 'Cinq tirs au but chacun'),
  (id: 'basket', nom: 'Basket', regle: 'Cinq lancers chacun'),
  (id: 'pingpong', nom: 'Ping-pong', regle: 'Le premier à 5 points'),
  (id: 'tennis', nom: 'Tennis', regle: 'Le premier à 5 points'),
  (id: 'billes', nom: 'Billes', regle: 'Sors les billes du rond'),
];

/// Comment on joue : la phrase dite par la voix `jeu-recre-<id>` et par la vidéo `tuto-recre-<id>`.
const reglesRecre = {
  'foot': 'Le foot ! Touche le but, là où tu veux tirer. Quand tu es gardien, touche le côté où va le ballon.',
  'basket': 'Le basket ! Regarde bien la barre qui monte et qui descend. Lance le ballon quand elle est dans le vert.',
  'pingpong': "Le ping-pong ! Touche l'écran pour servir. Puis glisse ton doigt pour suivre la balle : ta raquette frappe toute seule.",
  'tennis': "Le tennis ! Touche l'écran pour servir, puis cours vers le rond jaune en glissant ton doigt. Le premier à cinq points gagne.",
  'billes': 'Les billes ! Tire ta grosse bille en arrière, vise bien, puis lâche. Chaque bille sortie du rond te donne un point.',
};

/// Seul contre un copain de la classe, à deux sur ce téléphone, ou chacun sur le sien.
enum ModeRecre { solo, deux, ligne }

/// Pilote de la cour de récré.
class ControleurRecre extends ControleurScene {
  ControleurRecre() : super('recre');

  /// Le joueur [qui] (0 : l'avatar, 1 : le copain) fait un geste ; dans une partie, il dit aussi le [mot], avec sa voix.
  void dire(int qui, String geste, [String? mot]) => envoyer('dire', [qui, geste, ?mot]);

  /// Ses lèvres suivent la piste d'une voix enregistrée, qui commence maintenant.
  void levres(int qui, String? bouche) => envoyer('levres', [qui, bouche, DateTime.now().millisecondsSinceEpoch]);

  /// Un coup joué sur l'autre téléphone.
  void recevoir(Map<String, Object?> coup) => envoyer('recevoir', [coup]);

  /// [e] entre dans la cour ; null : le copain s'en va.
  void inviter(Eleve? e) => envoyer('inviter', [e?.id, e?.nom ?? '']);

  /// Demande la photo de l'avatar : elle revient par le message `photo`.
  void photo() => envoyer('photo', []);
}
