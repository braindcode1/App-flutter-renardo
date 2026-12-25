// jeux/devise-republique.js
// Jeu — Liberté, Égalité, Fraternité (EMC, après la leçon 242). D'abord reconstituer la devise sur le fronton de la
// mairie (dessiné en code), puis associer chaque mot à une situation simple de la vie de classe.
import { reprisePlanches } from '../reprise-planches.js';
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

const MOTS = ['Liberté', 'Égalité', 'Fraternité'];
function fronton(g, l, h, vus) {
  g.fillStyle = '#BFE6FF';
  g.fillRect(0, 0, l, h);
  g.fillStyle = '#F1E4C8';
  g.beginPath(); g.moveTo(60, 120); g.lineTo(l / 2, 30); g.lineTo(l - 60, 120); g.fill();
  g.fillRect(60, 120, l - 120, 260);
  g.fillStyle = '#2864B7'; g.fillRect(l / 2 - 45, 45, 30, 50);
  g.fillStyle = '#FFFFFF'; g.fillRect(l / 2 - 15, 45, 30, 50);
  g.fillStyle = '#C0392B'; g.fillRect(l / 2 + 15, 45, 30, 50);
  g.fillStyle = '#E3D3B0';
  for (let i = 0; i < 5; i++) g.fillRect(95 + i * 105, 230, 30, 150);
  vus.forEach((m, i) => ecrire(g, m || '…', 145 + i * 175, 170, 165, 40, m ? '#23324A' : '#B8BEC8'));
}
const SITUATIONS = [
  { s: 'Filles et garçons ont les mêmes droits.', m: 1, ex: 'Les mêmes droits pour tous : c\'est l\'égalité.' },
  { s: 'J\'aide un camarade qui est tombé.', m: 2, ex: 'S\'entraider comme des frères et sœurs : c\'est la fraternité.' },
  { s: 'Je peux dire ce que je pense, poliment.', m: 0, ex: 'Penser et parler librement, en respectant les autres : c\'est la liberté.' },
  { s: 'Chacun parle à son tour pendant le débat.', m: 1, ex: 'Chacun a le même temps de parole : c\'est l\'égalité.' },
  { s: 'On accueille un nouvel élève dans le jeu.', m: 2, ex: 'Accueillir et partager : c\'est la fraternité.' },
  { s: 'Je choisis le livre que je veux lire.', m: 0, ex: 'Choisir soi-même, sans gêner les autres : c\'est la liberté.' },
];

export default {
  id: 'devise-republique',
  async creer(api) {
    const decor = scenePlanches(api);
    const { THREE:T, scene:S }=decor;
    const pierre=new T.MeshLambertMaterial({color:'#e4d6bb'}),or=new T.MeshLambertMaterial({color:'#b69761'});
    for(const x of [-2.4,2.4]){
      const col=new T.Mesh(new T.CylinderGeometry(.13,.19,4.6,12),pierre);col.position.set(x,2.3,-.4);S.add(col);
      for(const y of [.23,4.55]){const m=new T.Mesh(new T.BoxGeometry(.52,.19,.52),or);m.position.set(x,y,-.4);S.add(m);}
    }
    const corniche=new T.Mesh(new T.BoxGeometry(5.5,.18,.55),pierre);corniche.position.set(0,6.12,-.4);S.add(corniche);
    const v = vitrine(api);
    await v.montrer('objet', 'cartable', { taille: 0.65 });
    const vus = [null, null, null];
    const devise = [
      { q: 'La devise commence par… ?', choix: ['Liberté', 'Vitesse', 'Bonbons'], ex: 'La devise de la République commence par Liberté.' },
      { q: 'Liberté, puis… ?', choix: ['Égalité', 'Royauté', 'Victoire'], ex: 'Après Liberté vient Égalité.' },
      { q: 'Liberté, Égalité, et… ?', choix: ['Fraternité', 'Récréation', 'Couronne'], ex: 'Liberté, Égalité, Fraternité : c\'est la devise de la République française.' },
    ];
    const manches = devise.map((d, i) => ({
      question: d.q, choix: d.choix, bon: 0, explication: d.ex,
      dessin(g, l, h) { fronton(g, l, h, vus); },
      async apres(ok) {
        vus[i] = MOTS[i];
        decor.effacer(); fronton(decor.g, 640, 400, vus); decor.maj();
        v.ami?.reagir(ok);
      },
    }));
    for (const s of api.melanger(SITUATIONS).slice(0, 5)) {
      manches.push({
        question: s.s,
        dire: `${s.s} C'est la liberté, l'égalité ou la fraternité ?`,
        choix: MOTS, bon: s.m, garderOrdre: true, explication: s.ex,
        dessin(g, l, h) { fronton(g, l, h, MOTS); },
        async apres(ok) { v.ami?.reagir(ok); },
      });
    }
    reprisePlanches(api, 'devise-republique', manches, { decor:'fronton-mairie', consigne:(m,i)=>i<3?"Replace le mot de la devise.":"Réessaie : quelle valeur de la devise reconnais-tu ?" });
    partiePlanches(api, {
      id: 'devise-republique', decor, manches,
      consigne: 'Question',
      idee: 'La devise de la République française : Liberté, Égalité, Fraternité.',
      intro: 'Sur le fronton des mairies et des écoles, on lit la devise de la République. Reconstruis-la, puis trouve le mot qui va avec chaque situation.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Liberté, Égalité, Fraternité.`,
        dire: `${j} sur ${t} ! Liberté, Égalité, Fraternité : c'est la devise de la République, et on la vit aussi en classe.`,
      }),
    });
    return () => {};
  },
};
