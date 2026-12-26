// jeux/pictogrammes.js
// Jeu — Danger ou pas danger ? (chimie, après la leçon 235). Un pictogramme de danger (losange rouge, dessiné en code)
// apparaît : l'enfant dit ce qu'il veut dire, puis choisit le bon réflexe. Jamais toucher : on appelle un adulte.
import { reprisePlanches } from '../reprise-planches.js';
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

function losange(g, l, h, dessin) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  const cx = l / 2, cy = h / 2, r = 175;
  g.fillStyle = '#FFFFFF';
  g.strokeStyle = '#D7362B';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#111111';
  g.strokeStyle = '#111111';
  dessin(g, cx, cy);
}
const FLAMME = (g, x, y) => {
  g.beginPath();
  g.moveTo(x, y - 80);
  g.bezierCurveTo(x + 70, y - 10, x + 55, y + 60, x, y + 65);
  g.bezierCurveTo(x - 55, y + 60, x - 70, y - 10, x - 20, y - 40);
  g.bezierCurveTo(x - 15, y, x + 5, y + 10, x, y - 80);
  g.fill();
  g.fillRect(x - 60, y + 70, 120, 12);
};
const CRANE = (g, x, y) => {
  g.beginPath(); g.arc(x, y - 25, 50, 0, 7); g.fill();
  g.fillRect(x - 28, y + 10, 56, 30);
  g.fillStyle = '#FFFFFF';
  g.beginPath(); g.arc(x - 20, y - 28, 13, 0, 7); g.arc(x + 20, y - 28, 13, 0, 7); g.fill();
  g.fillStyle = '#111111';
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 70, y + 50); g.lineTo(x + 70, y + 85); g.moveTo(x + 70, y + 50); g.lineTo(x - 70, y + 85); g.stroke();
};
const CORROSIF = (g, x, y) => {
  g.fillRect(x - 75, y - 50, 40, 12);
  g.fillRect(x + 25, y - 50, 40, 12);
  for (const dx of [-55, 45]) { g.beginPath(); g.arc(x + dx, y - 20, 8, 0, 7); g.arc(x + dx, y + 5, 7, 0, 7); g.fill(); }
  g.fillRect(x - 85, y + 40, 60, 22);
  g.fillRect(x + 20, y + 40, 70, 22);
  g.fillStyle = '#FFFFFF';
  g.fillRect(x - 70, y + 40, 12, 10);
  g.fillRect(x + 40, y + 40, 14, 10);
};
const EXCLAMATION = (g, x, y) => {
  g.fillRect(x - 15, y - 80, 30, 105);
  g.beginPath(); g.arc(x, y + 60, 18, 0, 7); g.fill();
};
const NATURE = (g, x, y) => {
  g.fillRect(x - 10, y - 40, 14, 110);
  g.lineWidth = 9;
  g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x - 45, y - 55); g.moveTo(x, y + 10); g.lineTo(x + 50, y - 40); g.stroke();
  g.fillRect(x - 85, y + 70, 170, 10);
  g.beginPath(); g.moveTo(x + 20, y + 70); g.quadraticCurveTo(x + 60, y + 30, x + 90, y + 70); g.fill();
};

const PICTOS = [
  { d: FLAMME, sens: 'Ça brûle facilement', ex: 'La flamme veut dire : ce produit peut prendre feu. On le garde loin du feu et de la chaleur.' },
  { d: CRANE, sens: 'Poison : très dangereux', ex: 'La tête de mort veut dire : poison. Une petite quantité peut rendre très malade.' },
  { d: CORROSIF, sens: 'Ça ronge la peau', ex: 'Les gouttes qui rongent la main veulent dire : ce produit brûle la peau et abîme les objets.' },
  { d: EXCLAMATION, sens: 'Ça pique ou irrite', ex: 'Le point d\'exclamation veut dire : ce produit peut piquer les yeux ou la peau.' },
  { d: NATURE, sens: 'Mauvais pour la nature', ex: 'L\'arbre mort veut dire : ce produit est dangereux pour la nature. On ne le jette jamais dans l\'évier.' },
];
const REFLEXES = [
  { q: 'Tu trouves un flacon avec ce dessin. Que fais-tu ?', choix: ['Je ne touche pas, j\'appelle un adulte', 'Je l\'ouvre pour le sentir', 'Je le goûte un peu'], ex: 'On ne touche jamais : on appelle un adulte. Il le rangera en hauteur, loin des enfants.' },
  { q: 'Un produit a coulé par terre. Que fais-tu ?', choix: ['Je préviens un adulte', 'Je l\'essuie avec mes mains', 'Je marche dedans'], ex: 'On ne touche pas un produit inconnu : on prévient un adulte tout de suite.' },
  { q: 'Où range-t-on les produits dangereux ?', choix: ['En hauteur, fermés', 'Près des jouets', 'Dans le frigo, avec le goûter'], ex: 'Les produits dangereux sont bien fermés, rangés en hauteur, loin de la nourriture et des enfants.' },
];

export default {
  id: 'pictogrammes',
  async creer(api) {
    const decor = scenePlanches(api);
    const { THREE:T, scene:S }=decor;
    const coffre=new T.Group();
    const bloc=(x,y,z,l,h,p,c)=>{const a=new T.Mesh(new T.BoxGeometry(l,h,p),new T.MeshLambertMaterial({color:c}));a.position.set(x,y,z);coffre.add(a);};
    bloc(0,.66,0,.9,1.3,.55,'#c7c1aa');for(const x of [-.22,.22]){bloc(x,.67,.29,.41,1.18,.04,'#e1ddc8');bloc(x*.35,.72,.33,.06,.22,.07,'#514f45');}
    for(let i=0;i<6;i++)bloc(-.375+i*.15,.1,.325,.075,.1,.055,i%2?'#e7b647':'#514f45');
    coffre.position.set(1.7,2,1.5);coffre.scale.setScalar(.7);S.add(coffre);
    const v = vitrine(api);
    await v.montrer('objet', 'coffre', { taille: 0.7 });
    const pictos = api.melanger(PICTOS);
    const manches = [];
    pictos.forEach((p, i) => {
      const autres = api.melanger(PICTOS.filter((x) => x !== p)).slice(0, 2);
      const choix = api.melanger([p, ...autres]);
      manches.push({
        question: 'Que veut dire ce pictogramme ?',
        dire: 'Regarde bien ce dessin de danger. Que veut-il dire ?',
        choix: choix.map((x) => x.sens),
        bon: choix.indexOf(p),
        explication: p.ex,
        dessin(g, l, h) { losange(g, l, h, p.d); },
        async apres(ok) { v.ami?.reagir(ok); },
      });
      if (i === 1 || i === 3) {
        const r = REFLEXES[(i - 1) / 2];
        manches.push({ question: r.q, choix: r.choix, bon: 0, explication: r.ex, dessin(g, l, h) { losange(g, l, h, p.d); }, async apres(ok) { v.ami?.reagir(ok); } });
      }
    });
    const r = REFLEXES[2];
    manches.push({ question: r.q, choix: r.choix, bon: 0, explication: r.ex, dessin(g, l, h) { g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, l, h); ecrire(g, 'Danger : je ne touche pas !', l / 2, h / 2, l - 60, 56, '#C0392B'); }, async apres(ok) { v.ami?.reagir(ok); } });
    reprisePlanches(api, 'pictogrammes', manches, { decor:'atelier-securite', consigne:(m)=>"Réessaie : quel est le bon réflexe ou le sens du symbole ?" });
    partiePlanches(api, {
      id: 'pictogrammes', decor, manches,
      consigne: 'Question',
      idee: 'Un losange rouge sur un produit veut dire : danger. On n\'y touche pas, on appelle un adulte.',
      intro: 'Danger ou pas danger ? Sur certains produits, il y a un losange rouge avec un dessin. Il dit quel est le danger. Ensemble, apprenons à les lire.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Losange rouge = danger : je ne touche pas, j'appelle un adulte.`,
        dire: `${j} sur ${t} ! Quand tu vois un losange rouge, tu ne touches pas, et tu appelles un adulte.`,
      }),
    });
    return () => {};
  },
};
