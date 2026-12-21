// jeux/milieux-animaux.js
// Jeu — Chacun chez soi (biologie, après la leçon 206). Un animal officiel arrive sur la colline : l'enfant touche le
// milieu où il vit (le pré, la mare, la forêt, la savane). Les quatre milieux sont dessinés en code sur le tableau.
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

const MILIEUX = ['le pré', 'la mare', 'la forêt', 'la savane'];
const ANIMAUX = [
  { id: 'canard', nom: 'Le canard', m: 1, ex: 'Le canard vit près de la mare : il nage et cherche à manger dans l\'eau.', t: 0.75 },
  { id: 'vache', nom: 'La vache', m: 0, ex: 'La vache vit dans le pré : elle mange de l\'herbe toute la journée.', t: 1.0 },
  { id: 'loup', nom: 'Le loup', m: 2, ex: 'Le loup vit dans la forêt : il s\'y cache et y chasse.', t: 0.95 },
  { id: 'lion', nom: 'Le lion', m: 3, ex: 'Le lion vit dans la savane, en Afrique, où l\'herbe est haute et sèche.', t: 1.0 },
  { id: 'mouton', nom: 'Le mouton', m: 0, ex: 'Le mouton broute l\'herbe du pré.', t: 0.85 },
  { id: 'tortue', nom: 'La tortue d\'eau', m: 1, ex: 'La tortue d\'eau aime la mare : elle nage et se chauffe au soleil sur une pierre.', t: 0.55 },
  { id: 'souris', nom: 'La souris des bois', m: 2, ex: 'La souris des bois vit dans la forêt, sous les feuilles et les racines.', t: 0.5 },
];

function carte(g, l, h, eclaire = -1) {
  const cases = [
    { x: 0, y: 0, fond: '#9ADB6E' },
    { x: 1, y: 0, fond: '#6FB7E8' },
    { x: 0, y: 1, fond: '#2E7D4F' },
    { x: 1, y: 1, fond: '#E9C46A' },
  ];
  cases.forEach((c, i) => {
    const x = c.x * l / 2, y = c.y * h / 2;
    g.globalAlpha = eclaire < 0 || eclaire === i ? 1 : 0.35;
    g.fillStyle = c.fond;
    g.fillRect(x, y, l / 2, h / 2);
    if (i === 0) { g.fillStyle = '#F4C531'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + 40 + k * 32, y + 140 - (k % 2) * 20, 8, 0, 7); g.fill(); } }
    if (i === 1) { g.fillStyle = '#2D6FD6'; g.beginPath(); g.ellipse(x + l / 4, y + 120, 110, 45, 0, 0, 7); g.fill(); }
    if (i === 2) { for (let k = 0; k < 5; k++) { g.fillStyle = '#1F5B45'; g.beginPath(); g.moveTo(x + 35 + k * 60, y + 170); g.lineTo(x + 65 + k * 60, y + 80); g.lineTo(x + 95 + k * 60, y + 170); g.fill(); } }
    if (i === 3) { g.fillStyle = '#8A5A33'; g.fillRect(x + 210, y + 100, 12, 70); g.fillStyle = '#5E8C31'; g.beginPath(); g.ellipse(x + 216, y + 95, 70, 22, 0, 0, 7); g.fill(); }
    ecrire(g, MILIEUX[i], x + l / 4, y + 36, l / 2 - 30, 40, '#23324A');
  });
  g.globalAlpha = 1;
  g.strokeStyle = '#FFF8EC';
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(l / 2, 0); g.lineTo(l / 2, h); g.moveTo(0, h / 2); g.lineTo(l, h / 2); g.stroke();
}

export default {
  id: 'milieux-animaux',
  async creer(api) {
    const decor = scenePlanches(api);
    const v = vitrine(api);
    const manches = api.melanger(ANIMAUX).slice(0, 6).map((a) => ({
      question: `${a.nom} : où vit-il ?`,
      dire: `${a.nom} cherche sa maison. Où vit-il ?`,
      choix: MILIEUX,
      bon: a.m,
      explication: a.ex,
      dessin(g, l, h) { carte(g, l, h); },
      async avant() { await v.montrer('animal', a.id, { taille: a.t }); },
      async apres(ok) {
        v.ami?.reagir(ok);
        decor.effacer();
        carte(decor.g, 640, 400, a.m);
        decor.maj();
      },
    }));
    partiePlanches(api, {
      id: 'milieux-animaux', decor, manches,
      consigne: 'Animal',
      idee: 'Chaque animal vit dans le milieu où il trouve à manger et à s\'abriter.',
      intro: 'Chacun chez soi ! Chaque animal vit là où il trouve à manger et un abri. Aide-les à retrouver leur milieu.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Chaque animal vit là où il trouve à manger.`,
        dire: `${j} sur ${t} ! Le pré, la mare, la forêt, la savane : chaque animal vit là où il trouve à manger et à s'abriter.`,
      }),
    });
    return () => {};
  },
};
