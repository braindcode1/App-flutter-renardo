// Jeu — Le rapporteur du pirate (maths 6e, « Mesurer et tracer un angle »).
import { creerPanneau, dessin, boutons } from '../panneau.js';

const O = [180, 172], R = 140;
const point = (deg, r) => [O[0] + r * Math.cos((deg * Math.PI) / 180), O[1] - r * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1));
const trait = (deg, a, b, style) => { const [x1, y1] = point(deg, a), [x2, y2] = point(deg, b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${style}/>`; };

/** `cote` : 'd' (le zéro est à droite) ou 'g' (à gauche). `angle` est compté depuis ce côté. */
function rapporteur(angle, cote, tresor) {
  const reel = (a) => (cote === 'd' ? a : 180 - a);
  let s = `<path d="M${O[0] - R} ${O[1]}A${R} ${R} 0 0 1 ${O[0] + R} ${O[1]}Z" fill="#DCEBFA" stroke="#2864B7" stroke-width="2"/>`;
  for (let d = 0; d <= 180; d += 5) s += trait(d, d % 10 ? R - 7 : R - 12, R, 'stroke="#23324A" stroke-width="1.4"');
  for (let d = 0; d <= 180; d += 10) {
    const [x, y] = point(d, R - 21), [u, v] = point(d, R - 38);
    s += `<text x="${x}" y="${y}" dy="4" font-size="11" font-weight="700" fill="#23324A">${d}</text><text x="${u}" y="${v}" dy="4" font-size="9.5" fill="#C0392B">${180 - d}</text>`;
  }
  s += trait(reel(0), 0, 172, 'stroke="#23324A" stroke-width="4" stroke-linecap="round"');
  s += trait(reel(angle), 0, 160, 'stroke="#E8731A" stroke-width="5" stroke-linecap="round"');
  if (tresor !== null) { const [x, y] = point(reel(tresor), 158); s += `<g transform="translate(${x} ${y})"><path d="M-9 -9L9 9M9 -9L-9 9" stroke="#C0392B" stroke-width="6" stroke-linecap="round"/></g>`; }
  return `${s}<circle cx="${O[0]}" cy="${O[1]}" r="6" fill="#23324A"/>`;
}
const VUE = '-2 0 364 184';

export default {
  id: 'proprietes-angles',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'coffre', 1], sol: '#0E7490', haut: 43 });
    const TOTAL = 6;
    const sorte = (a) => (a < 90 ? 'aigu : il mesure moins de 90°' : 'obtus : il mesure plus de 90°');

    const lire = async (a, cote) => {
      hud.question('Combien mesure cet angle ? Pars du zéro posé sur le trait noir.');
      const choix = api.melanger([a, 180 - a, a + 10, a > 100 ? a - 20 : a + 20]);
      m.panneau(dessin(VUE, rapporteur(a, cote, a)) + boutons(choix.map((x) => [`a${x}`, `${x}°`]), { taille: 26 }));
      const bien = await m.reponse(`a${a}`, (k) => (k === `a${180 - a}` ? `Attention à la graduation : cet angle est ${sorte(a)}.` : 'Relis le nombre en face du trait orange.'));
      m.verdict(true, `Oui, ${a}°. Cet angle est ${sorte(a)}.`);
      return bien;
    };

    const viser = async (cible, cote) => {
      let a = 90, bien = true;
      const montrer = () => { m.panneau(dessin(VUE, rapporteur(a, cote, null)) + boutons([['m10', '− 10°'], ['m5', '− 5°'], ['tir', 'Tirer !', '#C0392B'], ['p5', '+ 5°', '#D2600F'], ['p10', '+ 10°', '#D2600F']], { taille: 19 })); };
      const bouge = () => { const d = cible - a; if (!d) return 'tir'; return `${d > 0 ? 'p' : 'm'}${Math.abs(d) >= 10 ? 10 : 5}`; };
      hud.question(`Le trésor est à ${cible}°. Règle le trait orange, puis tire !`);
      montrer();
      for (;;) {
        const k = await m.clic(null, bouge());
        if (k !== 'tir') { a = Math.max(0, Math.min(180, a + (k[0] === 'p' ? 1 : -1) * Number(k.slice(1)))); montrer(); continue; }
        if (a === cible) break;
        bien = false;
        m.verdict(false, a === 180 - cible ? `Tu as lu l’autre graduation : ${cible}° est un angle ${sorte(cible)}.` : `Tu as visé ${a}°. Il faut ${cible}°, en partant du trait noir.`);
      }
      m.panneau(dessin(VUE, rapporteur(a, cote, cible)));
      m.verdict(true, `Touché ! ${cible}° : c’est un angle ${sorte(cible)}.`);
      return bien;
    };

    return m.lancer(async () => {
      hud.consigne('Le rapporteur du pirate');
      hud.question('Le centre du rapporteur est sur le sommet de l’angle. Le zéro est sur un côté.');
      await m.bouton1('En route !');
      const aigus = api.melanger([30, 40, 50, 60, 70]), obtus = api.melanger([110, 120, 130, 140, 150]);
      const manches = [[lire, aigus[0], 'd'], [viser, aigus[1] + 5, 'd'], [lire, obtus[0], 'd'], [viser, obtus[1], 'd'], [lire, aigus[2], 'g'], [viser, obtus[2] - 5, 'g']];
      for (const [i, [jeu, a, cote]] of manches.entries()) {
        hud.consigne(`Trésor ${i + 1} / ${TOTAL}`);
        m.manche(await jeu(a, cote), TOTAL);
        await api.attendre(2.6);
      }
      m.finir(m.etoiles(TOTAL), `Tu as réussi ${m.points()} mesures sur ${TOTAL} du premier coup.`, 'Avant de lire, regarde si l’angle est aigu ou obtus : tu choisiras la bonne graduation.');
    });
  },
};
