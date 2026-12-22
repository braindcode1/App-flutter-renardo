// jeux/matieres-objets.js
// Jeu — De quoi c'est fait ? (technologie, après la leçon 278). Un objet officiel arrive sur la colline : l'enfant
// touche le matériau dont il est fait (bois, métal, plastique, tissu). Le tableau montre l'aspect du matériau.
import { scenePlanches, partiePlanches, ecrire, vitrine } from '../planches.js';

const MATERIAUX = ['bois', 'métal', 'plastique', 'tissu'];
const OBJETS = [
  { id: 'table', nom: 'La table', m: 0, ex: 'Cette table est en bois : le bois vient des arbres.', t: 0.7 },
  { id: 'cle', nom: 'La clé', m: 1, ex: 'La clé est en métal : c\'est dur et solide, ça ne casse pas.', t: 0.6 },
  { id: 'pantalon', nom: 'Le pantalon', m: 3, ex: 'Le pantalon est en tissu : c\'est souple et doux.', t: 0.75 },
  { id: 'bonnet', nom: 'Le bonnet', m: 3, ex: 'Le bonnet est en tissu de laine : il tient chaud.', t: 0.6 },
  { id: 'ciseaux', nom: 'Les lames des ciseaux', m: 1, ex: 'Les lames des ciseaux sont en métal, pour bien couper.', t: 0.6 },
  { id: 'regle', nom: 'La règle', m: 2, ex: 'Cette règle est en plastique : léger, et il ne rouille pas.', t: 0.65 },
  { id: 'robot', nom: 'Le robot', m: 1, ex: 'Ce robot est en métal, dur et brillant.', t: 0.7 },
  { id: 'coffre', nom: 'Le coffre', m: 0, ex: 'Ce coffre est fait de planches de bois.', t: 0.65 },
];
function echantillon(g, l, h, m) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  const cases = [
    (x, y, w, hh) => { g.fillStyle = '#B98352'; g.fillRect(x, y, w, hh); g.strokeStyle = '#8A5A33'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, y + 15 + i * 28); g.bezierCurveTo(x + w / 3, y + 5 + i * 28, x + w * 2 / 3, y + 30 + i * 28, x + w, y + 15 + i * 28); g.stroke(); } },
    (x, y, w, hh) => { const d = g.createLinearGradient(x, y, x + w, y + hh); d.addColorStop(0, '#E8ECEF'); d.addColorStop(0.5, '#9AA4AE'); d.addColorStop(1, '#D8DDE2'); g.fillStyle = d; g.fillRect(x, y, w, hh); },
    (x, y, w, hh) => { g.fillStyle = '#2EA3D6'; g.fillRect(x, y, w, hh); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(x + 10, y + 10, w / 3, 14); },
    (x, y, w, hh) => { g.fillStyle = '#C8553D'; g.fillRect(x, y, w, hh); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < w; i += 12) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + hh); g.stroke(); } for (let j = 0; j < hh; j += 12) { g.beginPath(); g.moveTo(x, y + j); g.lineTo(x + w, y + j); g.stroke(); } },
  ];
  MATERIAUX.forEach((nom, i) => {
    const x = 30 + (i % 2) * 300, y = 20 + Math.floor(i / 2) * 190;
    g.globalAlpha = m < 0 || m === i ? 1 : 0.3;
    cases[i](x, y, 280, 130);
    ecrire(g, nom, x + 140, y + 160, 260, 40, '#23324A');
  });
  g.globalAlpha = 1;
}

export default {
  id: 'matieres-objets',
  async creer(api) {
    const decor = scenePlanches(api);
    const v = vitrine(api);
    const manches = api.melanger(OBJETS).slice(0, 8).map((o) => ({
      question: `${o.nom} : de quoi est-ce fait ?`,
      dire: `Regarde bien. ${o.nom} : de quoi est-ce fait ?`,
      choix: MATERIAUX, bon: o.m, explication: o.ex,
      dessin(g, l, h) { echantillon(g, l, h, -1); },
      async avant() { await v.montrer('objet', o.id, { taille: o.t }); },
      async apres(ok) {
        v.ami?.reagir(ok);
        decor.effacer(); echantillon(decor.g, 640, 400, o.m); decor.maj();
      },
    }));
    partiePlanches(api, {
      id: 'matieres-objets', decor, manches,
      consigne: 'Objet',
      idee: 'Chaque objet est fait d\'un matériau choisi pour son usage : bois, métal, plastique, tissu…',
      intro: 'De quoi c\'est fait ? On choisit le matériau d\'un objet selon ce qu\'on veut en faire. Regarde chaque objet et touche son matériau.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Bois, métal, plastique, tissu : chacun son usage.`,
        dire: `${j} sur ${t} ! Le bois, le métal, le plastique et le tissu : on choisit le matériau selon l'usage de l'objet.`,
      }),
    });
    return () => {};
  },
};
