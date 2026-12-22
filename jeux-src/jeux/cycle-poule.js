// jeux/cycle-poule.js
// Jeu — De l'œuf au poussin (biologie, après la leçon 204). D'abord, remettre le cycle dans l'ordre (œuf, poussin,
// poule), puis dire quels animaux naissent d'un œuf. Animaux officiels sur la colline ; œufs dessinés en code.
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

function oeuf(g, x, y, s, fendu = false) {
  g.fillStyle = '#FFF3DA';
  g.strokeStyle = '#C9A46A';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(x, y, 52 * s, 68 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (fendu) {
    g.strokeStyle = '#8A5A33';
    g.beginPath();
    g.moveTo(x - 50 * s, y - 5 * s);
    for (let i = 0; i < 6; i++) g.lineTo(x - 50 * s + (i + 1) * 17 * s, y + (i % 2 ? -18 : 6) * s);
    g.stroke();
  }
}
function etapes(g, l, h, montrees) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  const noms = ['1', '2', '3'];
  for (let i = 0; i < 3; i++) {
    const x = 110 + i * 210;
    g.strokeStyle = '#E8731A';
    g.lineWidth = 6;
    g.setLineDash([14, 10]);
    g.strokeRect(x - 85, 70, 170, 230);
    g.setLineDash([]);
    ecrire(g, noms[i], x, 340, 60, 50, '#7754BC');
    if (montrees[i]) ecrire(g, montrees[i], x, 185, 150, 40, '#2E8B57');
    else ecrire(g, '?', x, 185, 80, 90, '#B8BEC8');
    if (i < 2) {
      g.fillStyle = '#E8731A';
      g.beginPath();
      g.moveTo(x + 95, 175); g.lineTo(x + 120, 185); g.lineTo(x + 95, 195);
      g.fill();
    }
  }
  if (!montrees[0]) oeuf(g, 110, 185, 0.6);
}

const OEUFS = [
  { id: 'canard', nom: 'Le canard', oui: true, pourquoi: 'Le canard est un oiseau : il naît d\'un œuf.' },
  { id: 'tortue', nom: 'La tortue', oui: true, pourquoi: 'La tortue pond des œufs dans le sable.' },
  { id: 'vache', nom: 'La vache', oui: false, pourquoi: 'Le veau grandit dans le ventre de sa mère, puis il naît.' },
  { id: 'mouton', nom: 'Le mouton', oui: false, pourquoi: 'L\'agneau grandit dans le ventre de sa mère.' },
  { id: 'souris', nom: 'La souris', oui: false, pourquoi: 'Les souriceaux naissent du ventre de leur mère.' },
  { id: 'cochon', nom: 'Le cochon', oui: false, pourquoi: 'Les porcelets naissent du ventre de la truie.' },
];

export default {
  id: 'cycle-poule',
  async creer(api) {
    const decor = scenePlanches(api);
    const v = vitrine(api);
    const montrer = (id, taille = 0.75) => v.montrer('animal', id, { taille });
    const vus = [null, null, null];
    const ordre = [
      { q: 'Au tout début de la vie d\'une poule, il y a…', choix: ['un œuf', 'un poussin', 'une poule'], bon: 0, ex: 'Au début, il y a un œuf. La poule le couve pour le garder au chaud.', mot: 'œuf' },
      { q: 'Quand l\'œuf éclot, il en sort…', choix: ['un poussin', 'une poule', 'un canard'], bon: 0, ex: 'Le poussin casse la coquille avec son bec et sort de l\'œuf.', mot: 'poussin', animal: 'poussin' },
      { q: 'En grandissant, le poussin devient…', choix: ['une poule', 'un œuf', 'une souris'], bon: 0, ex: 'Le poussin grandit et devient une poule. Elle pondra à son tour des œufs.', mot: 'poule', animal: 'poule' },
    ];
    const manches = ordre.map((e, i) => ({
      question: e.q,
      choix: e.choix,
      bon: e.bon,
      explication: e.ex,
      dessin(g, l, h) { etapes(g, l, h, vus); },
      async apres() {
        vus[i] = e.mot;
        decor.effacer();
        etapes(decor.g, 640, 400, vus);
        decor.maj();
        if (e.animal) await montrer(e.animal, e.animal === 'poule' ? 0.8 : 0.55);
      },
    }));
    for (const a of api.melanger(OEUFS).slice(0, 5)) {
      manches.push({
        question: `${a.nom} naît-il d'un œuf ?`,
        choix: ['Oui, d\'un œuf', 'Non'],
        bon: a.oui ? 0 : 1,
        garderOrdre: true,
        explication: a.pourquoi,
        dessin(g, l, h) {
          g.fillStyle = '#FFF8EC';
          g.fillRect(0, 0, l, h);
          oeuf(g, l / 2, h / 2 - 10, 1.4, true);
          ecrire(g, '?', l / 2, h / 2 - 10, 80, 90, '#7754BC');
        },
        async avant() { await montrer(a.id, a.id === 'vache' ? 0.95 : 0.75); },
        async apres(ok) { v.ami?.reagir(ok); },
      });
    }
    partiePlanches(api, {
      id: 'cycle-poule', decor, manches,
      consigne: 'Question',
      idee: 'La poule pond un œuf, un poussin en sort, puis il grandit : c\'est un cycle de vie.',
      intro: 'De l\'œuf au poussin ! D\'abord, remets la vie de la poule dans l\'ordre. Ensuite, dis-moi qui naît d\'un œuf.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Œuf, poussin, poule : le cycle recommence.`,
        dire: `${j} sur ${t} ! L'œuf, le poussin, la poule… et la poule pond un nouvel œuf : c'est un cycle de vie.`,
      }),
    });
    return () => {};
  },
};
