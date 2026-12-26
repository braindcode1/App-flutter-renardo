// Jeu — La Terre et les saisons (Terre et espace 6e). Tailles et distances ne sont pas à l'échelle.
import { creerPanneau, dessin, boutons } from '../panneau.js';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// durée du jour à Paris vers le 21 du mois, arrondie à la demi-heure
const JOUR = ['9 h', '10 h 30', '12 h', '14 h', '15 h 30', '16 h', '15 h 30', '14 h', '12 h', '10 h 30', '9 h', '8 h'];
const SAISON = ['hiver', 'hiver', 'printemps', 'printemps', 'printemps', 'été', 'été', 'été', 'automne', 'automne', 'automne', 'hiver'];
const INVERSE = { hiver: 'été', 'été': 'hiver', printemps: 'automne', automne: 'printemps' };
/** L'axe garde la même direction (penché vers la droite) : en juin, la Terre est à gauche et le nord penche vers le Soleil. */
const lieu = (mois) => { const a = ((180 + 30 * (mois - 5)) * Math.PI) / 180; return [180 + 132 * Math.cos(a), 92 - 56 * Math.sin(a), a]; };
function ciel(mois) {
  const [x, y] = lieu(mois), r = 25;
  const versSoleil = (Math.atan2(92 - y, 180 - x) * 180) / Math.PI;
  const reperes = MOIS.map((_, i) => { const [a, b] = lieu(i); return `<circle cx="${a}" cy="${b}" r="3" fill="#9FB4D0"/>`; }).join('');
  return `<rect width="360" height="184" rx="14" fill="#1B2747"/>${Array.from({length:24},(_,i)=>`<circle cx="${(i*67+11)%360}" cy="${(i*37+7)%184}" r="${i%4?1:1.6}" fill="#D3E5FD" opacity=".8"/>`).join('')}<ellipse cx="180" cy="92" rx="132" ry="56" fill="none" stroke="#6F86AB" stroke-width="2" stroke-dasharray="5 5"/>${reperes}
    <circle cx="180" cy="92" r="24" fill="#F2B33D"/><circle cx="180" cy="92" r="31" fill="none" stroke="#F2B33D" stroke-width="3" opacity=".5"/>
    <g transform="translate(${x} ${y})"><circle r="${r}" fill="#3D8BD9"/><path d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}Z" fill="#0A1024" opacity=".62" transform="rotate(${versSoleil})"/>
      <g transform="rotate(23.4)"><line y1="${-r - 11}" y2="${r + 11}" stroke="#fff" stroke-width="3"/><line x1="${-r}" x2="${r}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/><circle cy="${-r - 11}" r="4" fill="#C0392B"/><circle cx="0" cy="-17" r="4" fill="#F2B33D" stroke="#23324A"/><circle cx="0" cy="13" r="4" fill="#8BD450" stroke="#23324A"/></g></g>`;
}
const BUTS = [
  ['Amène la Terre là où c’est l’été en France.', (m) => SAISON[m] === 'été', 5, 'Le nord penche vers le Soleil : il monte haut et les journées sont longues.'],
  ['Trouve le jour le plus court de l’année en France.', (m) => m === 11, 11, 'C’est le solstice de décembre : le nord penche à l’opposé du Soleil.'],
  ['Trouve un équinoxe : le jour et la nuit durent presque autant.', (m) => m === 2 || m === 8, 2, 'Aux équinoxes de mars et de septembre, l’axe ne penche ni vers le Soleil, ni à l’opposé.'],
  ['Trouve le jour le plus long de l’année en France.', (m) => m === 5, 5, 'C’est le solstice de juin : environ 16 heures de jour à Paris.'],
  ['Amène la Terre là où c’est l’été en Australie.', (m) => INVERSE[SAISON[m]] === 'été', 11, 'Dans l’hémisphère sud, tout est inversé : là-bas, Noël tombe en été !'],
  ['Amène la Terre en automne en France.', (m) => SAISON[m] === 'automne', 8, 'Après septembre, les journées raccourcissent en France.'],
];

export default {
  id: 'terre-saisons',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'fusee', 1], sol: '#7754BC', haut: 48 });
    const {THREE,scene}=api;
    // Deux astres miniatures distincts dans le coin de l'observatoire.
    const sun=new THREE.Mesh(new THREE.SphereGeometry(.26,20,12),new THREE.MeshBasicMaterial({color:'#F4BB49'}));sun.position.set(-1.47,1.05,-.8);scene.add(sun);
    const terre=new THREE.Mesh(new THREE.SphereGeometry(.19,20,12),new THREE.MeshLambertMaterial({color:'#428DCF'}));terre.position.set(1.54,.92,-.9);scene.add(terre);
    const axe=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.59,12),new THREE.MeshLambertMaterial({color:'#FFF8EC'}));axe.position.copy(terre.position);axe.rotation.z=-23.4*Math.PI/180;scene.add(axe);
    return m.lancer(async () => {
      hud.consigne('La Terre et les saisons');
      hud.question('L’axe de la Terre reste penché du même côté. Point jaune : la France. Point vert : l’Australie.');
      await m.bouton1('Voyager');
      let mois = 2;
      for (const [i, [but, ok, vise, pourquoi]] of BUTS.entries()) {
        hud.consigne(`Voyage ${i + 1} / ${BUTS.length}`);
        hud.question(but);
        let bien = true,compare=false;
        const montrer = () => m.panneau(`${dessin('0 0 360 184', ciel(mois))}<div class="carte" style="flex:none;font-size:16px">Vers le 21 ${MOIS[mois]} · environ ${JOUR[mois].replaceAll(' ', '\u00a0')} de jour à Paris${compare?`<br><b>Nord : ${SAISON[mois]} · Sud : ${INVERSE[SAISON[mois]]}</b>`:''}</div>${boutons([['moins', '◀ Un mois'], ['ok', 'C’est ici !', '#2E8B57'], ['plus', 'Un mois ▶']], { hauteur: 57, taille: 17 })}${boutons([['compare',compare?'Masquer Nord / Sud':'Comparer Nord / Sud','#0E7490']],{hauteur:42,taille:15})}`);
        montrer();
        for (;;) {
          const pas = (vise - mois + 12) % 12;
          const k = await m.clic(null, ok(mois) ? 'ok' : ['moins', 'plus'][Number(pas <= 6)]);
          if(k==='compare'){compare=!compare;montrer();continue;}
          if (k !== 'ok') { mois = (mois + (k === 'plus' ? 1 : 11)) % 12; montrer(); continue; }
          if (ok(mois)) break;
          bien = false;
          m.verdict(false, `Vers le 21 ${MOIS[mois]}, la saison en France est : ${SAISON[mois]}, avec environ ${JOUR[mois]} de jour.`);
        }
        m.verdict(true, pourquoi);
        m.manche(bien, BUTS.length);
        await api.attendre(3.2);
      }
      m.finir(m.etoiles(BUTS.length), `${m.points()} voyages réussis sur ${BUTS.length} du premier coup.`, 'Les saisons viennent de l’axe penché de la Terre, pas de sa distance au Soleil.');
    });
  },
};
