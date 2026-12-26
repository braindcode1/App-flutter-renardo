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
export const VUES = {
  oignon: ['La peau d’oignon', () => cases('#F6E3F1', '#8E4A7E', (x, y) => rond(x + 45, y + 14, 6, '#5B2A6E')), 'Des cases collées, une paroi rigide et un noyau : c’est la peau d’oignon.'],
  feuille: ['La feuille d’élodée', () => cases('#E6F4DA', '#3E7D3A', (x, y) => [[12, 12], [26, 9], [42, 12], [50, 25], [36, 31], [18, 30]].map(([a, b]) => rond(x + a, y + b, 4.5, '#2E8B57')).join('')), 'Des cases et des grains verts : c’est la feuille d’élodée, une plante d’eau.'],
  joue: ['L’intérieur de la joue', () => JOUE.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-32 -8Q-24 -26 0 -24T32 -6Q34 14 10 22T-28 14Q-36 4 -32 -8Z" fill="#FBD9CF" stroke="#C0705E" stroke-width="2"/>${rond(2, 0, 6, '#8A3B4A')}</g>`).join(''), 'Des cellules souples, un noyau, pas de paroi : ce sont des cellules de la joue.'],
  levure: ['La levure', () => LEVURE.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#F7EBC2" stroke="#A97400" stroke-width="2.5"/>${i % 3 ? '' : `<circle cx="${x + 17}" cy="${y - 8}" r="6" fill="#F7EBC2" stroke="#A97400" stroke-width="2.5"/>`}`).join(''), 'De petites cellules séparées : chaque levure est un être vivant d’une seule cellule.'],
};
const PARTIES = `<rect x="14" y="30" width="172" height="140" rx="16" fill="#8E4A7E" data-k="paroi"/><rect x="28" y="44" width="144" height="112" rx="10" fill="#F2B33D" data-k="membrane"/><rect x="38" y="54" width="124" height="92" rx="7" fill="#F6E3F1" data-k="cytoplasme"/><circle cx="125" cy="84" r="20" fill="#5B2A6E" data-k="noyau"/>`;
export const ROLE = { noyau: ['le noyau', 'la grosse boule foncée'], membrane: ['la membrane', 'l’enveloppe fine, dorée sur le dessin'], cytoplasme: ['le cytoplasme', 'la gelée claire qui remplit la cellule'], paroi: ['la paroi', 'le contour rigide, tout autour'] };

export const flouMiseAuPoint=(z,net)=>Math.abs(z-net)*2.2;
export const visMiseAuPoint=(z,c)=>Math.max(0,Math.min(8,z+(c==='plus'?1:-1)));
export default {
  id: 'microscope-cellules',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'feuille', 1], sol: '#1F5B45' });
    // Laboratoire : microscope stylisé de démonstration, paillasse et lames colorées.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6.4,3.3,.16,'#DCECE9',0,1.65,-1.5);for(let i=0;i<7;i++)bloc(.09,3,.07,'#B3D1CC',-2.8+i*.9,1.5,-1.38);bloc(2.0,.13,.8,'#BBC8C9',0,1.15,-1.2);
    bloc(.35,.8,.25,'#365C69',.55,1.65,-1.08);const tube=new THREE.Mesh(new THREE.CylinderGeometry(.11,.18,.63,18),mat('#315565'));tube.position.set(.15,2.2,-1.06);tube.rotation.z=-.45;scene.add(tube);bloc(.8,.10,.47,'#586C72',.02,1.52,-1.04);bloc(.45,.04,.22,'#90C6D4',.02,1.58,-1.02);const vis=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.12,18),mat('#ECAD4D'));vis.rotation.x=Math.PI/2;vis.position.set(.58,1.78,-.9);scene.add(vis);
    window.__micro={phase:'intro'};
    const oculaire = (corps, flou) => `<div style="flex:1;min-height:0;display:flex;justify-content:center"><svg viewBox="0 0 200 200" style="height:100%;max-width:100%"><defs><clipPath id="rond"><circle cx="100" cy="100" r="94"/></clipPath></defs><circle cx="100" cy="100" r="99" fill="#23324A"/><g clip-path="url(#rond)"><rect width="200" height="200" fill="#FFF8EC"/><g style="filter:blur(${flou}px)">${corps}</g></g></svg></div>`;
    const TOTAL = 8;
    const observer = async (k, noms) => {
      const [, corps, pourquoi] = VUES[k];
      const net = 2 + api.hasard(5);
      let z = net > 4 ? 0 : 8,bienFocus=true;
      hud.question('L’image est floue. Tourne la vis pour la rendre nette.');
      const montrer = () => {window.__micro={phase:'focus',k,z,net};vis.rotation.z=z*.28;m.panneau(oculaire(corps(),flouMiseAuPoint(z,net)) + `<div class="carte" style="flex:none;padding:5px;font-size:15px">Mise au point · position ${z+1} / 9</div>` + boutons([['moins', '◀ Vis'], ['net', 'C’est net !', '#2E8B57'], ['plus', 'Vis ▶']], { hauteur: 74 }));};
      montrer();
      for (;;) {
        const sens = z < net ? 'plus' : 'moins';
        const c = await m.clic(null, z === net ? 'net' : sens);
        if (c === 'net' && z === net) break;
        if (c === 'net') { bienFocus=false;m.verdict(false, 'C’est encore flou. Continue de tourner la vis.'); continue; }
        z=visMiseAuPoint(z,c);
        montrer();
      }
      hud.question('Qu’est-ce que tu observes ?');window.__micro={phase:'identifier',k,z,net};
      m.panneau(oculaire(corps(), 0) + boutons(noms.map((n) => [n, VUES[n][0]]), { colonnes: 2, hauteur: 58, taille: 18 }));
      const bien = await m.reponse(k, (x) => `Ce n’est pas ça. ${VUES[x][2]}`);
      m.verdict(true, pourquoi);
      return bien&&bienFocus;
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
      const parties=['noyau',...api.melanger(['membrane','cytoplasme','paroi'])];
      for (const [i, k] of parties.entries()) {
        hud.consigne(`Observation ${i + 5} / ${TOTAL}`);
        hud.question(`Voici une cellule d’oignon, dessinée en grand. Touche ${ROLE[k][0]}.`);window.__micro={phase:'partie',k};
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
