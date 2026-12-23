// Jeu — Le microscope des cellules (vivant 6e). Mise au point, puis observation. Dessins simplifiés.
import { creerPanneau, boutons } from '../panneau.js';

const rond = (x, y, r, c, plus = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${plus}/>`;
function cases(fond, bord, corps) {
  let s = '';
  for (let l = 0; l < 5; l++) for (let c = -1; c < 4; c++) { const x = c * 62 + (l % 2) * 31, y = l * 42 - 4; s += `<rect x="${x}" y="${y}" width="60" height="40" rx="5" fill="${fond}" stroke="${bord}" stroke-width="4"/>${corps(x, y)}`; }
  return s;
}
const JOUE = [[52, 52, 0], [126, 40, 20], [92, 108, -15], [160, 104, 10], [44, 150, 25], [130, 164, -8]];
const LEVURE = [[50, 50], [92, 36], [140, 60], [70, 98], [118, 104], [160, 118], [56, 146], [104, 156], [146, 162]];
const VUES = {
  oignon: ['La peau d’oignon', () => cases('#F6E3F1', '#8E4A7E', (x, y) => rond(x + 45, y + 14, 6, '#5B2A6E')), 'Des cases collées, une paroi rigide et un noyau : c’est la peau d’oignon.'],
  feuille: ['La feuille d’élodée', () => cases('#E6F4DA', '#3E7D3A', (x, y) => [[12, 12], [26, 9], [42, 12], [50, 25], [36, 31], [18, 30]].map(([a, b]) => rond(x + a, y + b, 4.5, '#2E8B57')).join('')), 'Des cases et des grains verts : c’est la feuille d’élodée, une plante d’eau.'],
  joue: ['L’intérieur de la joue', () => JOUE.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-32 -8Q-24 -26 0 -24T32 -6Q34 14 10 22T-28 14Q-36 4 -32 -8Z" fill="#FBD9CF" stroke="#C0705E" stroke-width="2"/>${rond(2, 0, 6, '#8A3B4A')}</g>`).join(''), 'Des cellules souples, un noyau, pas de paroi : ce sont des cellules de la joue.'],
  levure: ['La levure', () => LEVURE.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#F7EBC2" stroke="#A97400" stroke-width="2.5"/>${i % 3 ? '' : `<circle cx="${x + 17}" cy="${y - 8}" r="6" fill="#F7EBC2" stroke="#A97400" stroke-width="2.5"/>`}`).join(''), 'De petites cellules séparées : chaque levure est un être vivant d’une seule cellule.'],
};
const PARTIES = `<rect x="14" y="30" width="172" height="140" rx="16" fill="#8E4A7E" data-k="paroi"/><rect x="28" y="44" width="144" height="112" rx="10" fill="#F2B33D" data-k="membrane"/><rect x="38" y="54" width="124" height="92" rx="7" fill="#F6E3F1" data-k="cytoplasme"/><circle cx="125" cy="84" r="20" fill="#5B2A6E" data-k="noyau"/>`;
const ROLE = { noyau: ['le noyau', 'la grosse boule foncée'], membrane: ['la membrane', 'l’enveloppe fine, dorée sur le dessin'], cytoplasme: ['le cytoplasme', 'la gelée claire qui remplit la cellule'], paroi: ['la paroi', 'le contour rigide, tout autour'] };

export default {
  id: 'microscope-cellules',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'feuille', 1], sol: '#1F5B45' });
    const oculaire = (corps, flou) => `<div style="flex:1;min-height:0;display:flex;justify-content:center"><svg viewBox="0 0 200 200" style="height:100%;max-width:100%"><defs><clipPath id="rond"><circle cx="100" cy="100" r="94"/></clipPath></defs><circle cx="100" cy="100" r="99" fill="#23324A"/><g clip-path="url(#rond)"><rect width="200" height="200" fill="#FFF8EC"/><g style="filter:blur(${flou}px)">${corps}</g></g></svg></div>`;
    const TOTAL = 7;
    const observer = async (k, noms) => {
      const [, corps, pourquoi] = VUES[k];
      const net = 2 + api.hasard(5);
      let z = net > 4 ? 0 : 8;
      hud.question('L’image est floue. Tourne la vis pour la rendre nette.');
      const montrer = () => m.panneau(oculaire(corps(), Math.abs(z - net) * 2.2) + boutons([['moins', '◀ Vis'], ['net', 'C’est net !', '#2E8B57'], ['plus', 'Vis ▶']], { hauteur: 74 }));
      montrer();
      for (;;) {
        const sens = z < net ? 'plus' : 'moins';
        const c = await m.clic(null, z === net ? 'net' : sens);
        if (c === 'net' && z === net) break;
        if (c === 'net') { m.verdict(false, 'C’est encore flou. Continue de tourner la vis.'); continue; }
        z = Math.max(0, Math.min(8, z + (c === 'plus' ? 1 : -1)));
        montrer();
      }
      hud.question('Qu’est-ce que tu observes ?');
      m.panneau(oculaire(corps(), 0) + boutons(noms.map((n) => [n, VUES[n][0]]), { colonnes: 2, hauteur: 58, taille: 18 }));
      const bien = await m.reponse(k, (x) => `Ce n’est pas ça. ${VUES[x][2]}`);
      m.verdict(true, pourquoi);
      return bien;
    };
    return m.lancer(async () => {
      hud.consigne('Le microscope');
      hud.question('Tous les êtres vivants sont faits de cellules. Regarde de tout près !');
      await m.bouton1('Allumer la lampe');
      const noms = Object.keys(VUES);
      for (const [i, k] of api.melanger(noms).entries()) {
        hud.consigne(`Observation ${i + 1} / ${TOTAL}`);
        m.manche(await observer(k, api.melanger(noms)), TOTAL);
        await api.attendre(3.2);
      }
      const parties = ['noyau', ...api.melanger(['membrane', 'cytoplasme', 'paroi']).slice(0, 2)];
      for (const [i, k] of parties.entries()) {
        hud.consigne(`Observation ${i + 5} / ${TOTAL}`);
        hud.question(`Voici une cellule d’oignon, dessinée en grand. Touche ${ROLE[k][0]}.`);
        m.panneau(oculaire(PARTIES, 0));
        let bien = true;
        for (;;) {
          const x = await m.clic(null, k);
          if (x === k) break;
          bien = false;
          m.verdict(false, `Ça, c’est ${ROLE[x][0]}. Cherche ${ROLE[k][1]}.`);
        }
        m.verdict(true, `Oui, ${ROLE[k][0]} : ${ROLE[k][1]}.`);
        m.manche(bien, TOTAL);
        await api.attendre(2.4);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} observations réussies sur ${TOTAL} du premier coup.`, 'La cellule est l’unité du vivant : certains êtres en ont une seule, d’autres des milliards.');
    });
  },
};
