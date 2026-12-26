// jeux/ecrans-malins.js
// Jeu — Les écrans malins (EMC, après la leçon 255). Une situation s'affiche sur une tablette dessinée en code :
// l'enfant choisit le bon réflexe (demander à un adulte, garder ses informations pour soi, faire des pauses…).
import { reprisePlanches } from '../reprise-planches.js';
import { scenePlanches, partiePlanches, ecrire, arrondi, vitrine } from '../planches.js';

function tablette(g, l, h, texte) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  g.fillStyle = '#23324A';
  arrondi(g, 70, 25, l - 140, h - 50, 30);
  g.fill();
  g.fillStyle = '#E8F2FF';
  arrondi(g, 95, 50, l - 190, h - 100, 14);
  g.fill();
  g.fillStyle = '#FFFFFF';
  arrondi(g, 125, 95, l - 250, h - 190, 24);
  g.fill();
  g.strokeStyle = '#2864B7';
  g.lineWidth = 5;
  g.stroke();
  ecrire(g, texte, l / 2, h / 2, l - 280, 60, '#23324A');
}
const SITUATIONS = [
  { ecran: 'Un message : « Donne-moi ton adresse ! »', q: 'Un inconnu demande ton adresse. Que fais-tu ?', choix: ['Je ne réponds pas, je montre à un adulte', 'Je donne mon adresse', 'Je donne mon école'], ex: 'Ton adresse, ton nom et ton école restent secrets. Tu montres le message à un adulte.' },
  { ecran: 'Une vidéo te fait peur.', q: 'Une image te fait peur ou te gêne. Que fais-tu ?', choix: ['J\'en parle à un adulte', 'Je la garde pour moi', 'Je l\'envoie à un copain'], ex: 'Tu n\'as rien fait de mal : tu en parles tout de suite à un adulte.' },
  { ecran: 'Cela fait une heure de jeu…', q: 'Tu joues depuis longtemps. Que fais-tu ?', choix: ['Je fais une pause', 'Je joue toute la nuit', 'Je joue en mangeant'], ex: 'Les yeux et le corps ont besoin de pauses : on bouge, on joue dehors.' },
  { ecran: 'Le jeu demande un mot de passe.', q: 'Un copain veut ton mot de passe. Que fais-tu ?', choix: ['Je le garde secret', 'Je le donne', 'Je l\'écris au tableau'], ex: 'Un mot de passe, c\'est secret : on le partage seulement avec ses parents.' },
  { ecran: 'Bientôt l\'heure de dormir…', q: 'C\'est l\'heure de dormir. Que fais-tu ?', choix: ['J\'éteins l\'écran', 'Je regarde sous la couette', 'Je monte le son'], ex: 'Le soir, on éteint les écrans pour bien dormir.' },
  { ecran: 'Une I.A. répond à ta question.', q: 'Une I.A. te donne une réponse. Que fais-tu ?', choix: ['Je vérifie avec un adulte', 'Je la crois toujours', 'Je lui donne mon nom'], ex: 'Une I.A. peut se tromper : on vérifie avec un adulte ou dans un livre.' },
  { ecran: 'Un message méchant sur un copain.', q: 'On se moque d\'un copain en ligne. Que fais-tu ?', choix: ['Je préviens un adulte', 'Je rigole aussi', 'Je partage le message'], ex: 'Se moquer en ligne, c\'est du harcèlement : on ne participe pas et on prévient un adulte.' },
  { ecran: 'Une publicité : « Tu as gagné ! »', q: 'Une fenêtre dit : « Tu as gagné, clique ! ». Que fais-tu ?', choix: ['Je ne clique pas, j\'appelle un adulte', 'Je clique vite', 'Je donne ma carte bancaire'], ex: 'Ces fenêtres sont souvent des pièges : on ne clique pas et on appelle un adulte.' },
];

export default {
  id: 'ecrans-malins',
  async creer(api) {
    const decor = scenePlanches(api);
    const {THREE:T,scene:S}=decor;
    const lampe=new T.Group();
    const base=new T.Mesh(new T.CylinderGeometry(.20,.24,.055,12),new T.MeshLambertMaterial({color:'#385874'}));lampe.add(base);
    const tige=new T.Mesh(new T.CylinderGeometry(.03,.04,.65,8),new T.MeshLambertMaterial({color:'#688aab'}));tige.position.y=.33;lampe.add(tige);
    const abat=new T.Mesh(new T.ConeGeometry(.20,.20,16),new T.MeshLambertMaterial({color:'#ebd59d'}));abat.position.set(.03,.72,0);lampe.add(abat);
    lampe.position.set(1.7,2,1.55);S.add(lampe);
    const support=new T.Mesh(new T.BoxGeometry(.68,.08,.42),new T.MeshLambertMaterial({color:'#3c5166'}));support.position.set(1.12,2.04,2);S.add(support);
    const v = vitrine(api);
    await v.montrer('objet', 'robot', { taille: 0.7 });
    const manches = api.melanger(SITUATIONS).slice(0, 7).map((s) => ({
      question: s.q, choix: s.choix, bon: 0, explication: s.ex,
      dessin(g, l, h) { tablette(g, l, h, s.ecran); },
      async apres(ok) { v.ami?.reagir(ok); },
    }));
    reprisePlanches(api, 'ecrans-malins', manches, { decor:'coin-numerique', consigne:()=>"Réessaie : quel geste rend l'écran plus sûr ?" });
    partiePlanches(api, {
      id: 'ecrans-malins', decor, manches,
      consigne: 'Situation',
      idee: 'Avec les écrans, je garde mes secrets, je fais des pauses et j\'en parle à un adulte.',
      intro: 'Les écrans, c\'est utile et amusant, si on a les bons réflexes. Pour chaque situation, choisis ce qu\'il faut faire.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Secrets gardés, pauses, et un adulte à qui parler.`,
        dire: `${j} sur ${t} ! Avec les écrans, tu gardes tes secrets, tu fais des pauses, et tu parles à un adulte si quelque chose te gêne.`,
      }),
    });
    return () => {};
  },
};
