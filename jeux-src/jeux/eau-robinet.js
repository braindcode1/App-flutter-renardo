// Jeu — Le voyage de l'eau du robinet (géographie CM2).
import { creerPanneau, dessin, boutons } from '../panneau.js';

const ETAPES = [
  ['captage', 'Le captage', 'On pompe l’eau dans une rivière, un lac ou une nappe souterraine.'],
  ['usine', 'L’usine', 'On filtre l’eau, puis on élimine les microbes.'],
  ['chateau', 'Le château d’eau', 'L’eau attend en hauteur, pour redescendre avec force.'],
  ['tuyaux', 'Les tuyaux', 'Sous les rues, le réseau apporte l’eau aux maisons.'],
  ['robinet', 'Le robinet', 'L’eau est potable : tu peux la boire.'],
  ['egouts', 'Les égouts', 'L’eau usée part dans d’autres tuyaux, bien séparés.'],
  ['epuration', 'La station d’épuration', 'On nettoie l’eau usée. Elle n’est pas potable.'],
  ['riviere', 'La rivière', 'L’eau nettoyée retourne dans la nature.'],
];
const place = (i) => [i < 4 ? 48 + i * 88 : 48 + (7 - i) * 88, i < 4 ? 46 : 136];
function chemin(n) {
  let s = '<rect width="360" height="184" rx="12" fill="#ECF7FB"/><path d="M0 94H360" stroke="#B5D9E7" stroke-dasharray="4 7"/>';
  for (let i = 0; i < 7; i++) { const [a, b] = place(i), [c, d] = place(i + 1); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${i < n - 1 ? '#2864B7' : '#C9D3DE'}" stroke-width="10" stroke-linecap="round"/>`; }
  return s + ETAPES.map(([, nom], i) => { const [x, y] = place(i), fait = i < n; const mots = nom.replace(/^L[ea’s]+ ?/, '').split(' '); return `<circle cx="${x}" cy="${y}" r="20" fill="${fait ? '#2864B7' : '#fff'}" stroke="#23324A" stroke-width="3"/><text x="${x}" y="${y + 7}" font-size="19" font-weight="800" fill="${fait ? '#fff' : '#23324A'}">${i + 1}</text>${fait ? `<text x="${x}" y="${y + 35}" font-size="12.5" font-weight="700" fill="#23324A">${mots.join(' ')}</text>` : ''}`; }).join('');
}
function compteurs(v) {
  return v.map((n, i) => { const x = 40 + i * 93; return `${i < 3 ? `<rect x="${x}" y="70" width="93" height="22" fill="#8FC1EE" stroke="#23324A" stroke-width="2"/><text x="${x + 46}" y="125" font-size="17" font-weight="800" fill="#23324A">${'ABC'[i]}</text>` : ''}`; }).join('')
    + v.map((n, i) => { const x = 40 + i * 93; return `<circle cx="${x}" cy="81" r="32" fill="#fff" stroke="#23324A" stroke-width="4"/><text x="${x}" y="86" font-size="19" font-weight="800" fill="#2864B7">${n}</text><text x="${x}" y="100" font-size="11" fill="#23324A">litres</text>`; }).join('');
}

export default {
  id: 'eau-robinet',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'nuage', 1], sol: '#2864B7', haut: 44 });
    const {THREE,scene}=api;
    const mat=color=>new THREE.MeshLambertMaterial({color});
    // Château d'eau miniature et un tuyau, derrière le guide.
    const poser=(geo,ma,x,y,z)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);scene.add(o);return o;};
    const acier=mat('#99ABBB'),bleu=mat('#478CC6');
    poser(new THREE.CylinderGeometry(.12,.19,.95,12),acier,-1.72,.47,-.92);
    poser(new THREE.CylinderGeometry(.35,.25,.35,22),bleu,-1.72,1.06,-.92);
    poser(new THREE.ConeGeometry(.37,.14,22),acier,-1.72,1.30,-.92);
    poser(new THREE.CylinderGeometry(.06,.06,.65,12).rotateZ(Math.PI/2),bleu,-1.42,.13,-.7);
    const TOTAL = 11;
    return m.lancer(async () => {
      hud.consigne('Le voyage de l’eau');
      hud.question('Remets les étapes dans l’ordre, de la nature au robinet, puis du robinet à la nature.');
      await m.bouton1('Suivre l’eau');
      for (const [i, [k, nom, info]] of ETAPES.entries()) {
        hud.consigne(`Étape ${i + 1} / ${ETAPES.length}`);
        hud.question(i ? 'Où va l’eau ensuite ?' : 'Où commence le voyage de l’eau ?');
        const reste = ETAPES.slice(i + 1);
        const choix = api.melanger([ETAPES[i], ...api.melanger(reste).slice(0, 2)]);
        while (choix.length < 3) choix.push(ETAPES[2 - choix.length + 1]);
        m.panneau(dessin('0 0 360 184', chemin(i)) + boutons(choix.map(([c, n]) => [c, n]), { hauteur: 78, taille: 18 }));
        const bien = await m.reponse(k, (x) => (ETAPES.findIndex(([c]) => c === x) > i ? 'Cette étape vient plus tard. Que faut-il faire avant ?' : 'L’eau est déjà passée par là.'));
        m.zone.querySelector('svg').innerHTML = chemin(i + 1);
        m.verdict(true, `${nom} : ${info}`);
        m.manche(bien, TOTAL);
        await api.attendre(2.4);
      }
      for (let f = 0; f < 3; f++) {
        const ou = api.hasard(3), perte = 10 * (1 + api.hasard(4)), v = [0, 1, 2, 3].map((i) => (i > ou ? 100 - perte : 100));
        hud.consigne(`Fuite ${f + 1} / 3`);
        hud.question('L’eau coule de gauche à droite. Lis les compteurs : quel tuyau fuit ?');
        m.panneau(dessin('0 30 360 104', compteurs(v)) + boutons(['A', 'B', 'C'].map((c) => [c, `Tuyau ${c}`]), { hauteur: 64, taille: 20 }) + boutons([['debit','Comparer les compteurs','#0E7490']],{hauteur:46,taille:17}));
        let bien=true;
        for(;;){const x=await m.clic(null,'ABC'[ou]);
          if(x==='ABC'[ou])break;
          if(x==='debit'){hud.question('Compare les nombres de deux compteurs voisins : une baisse indique une fuite.');m.bouton(x).disabled=true;continue;}
          const i='ABC'.indexOf(x);bien=false;m.bouton(x).disabled=true;m.verdict(false,`Tuyau ${x} : ${v[i]} litres entrent et ${v[i+1]} sortent. Rien n’est perdu ici.`);
        }
        m.bouton('ABC'[ou]).classList.add('juste');
        m.verdict(true, `Réparé ! ${perte} litres se perdaient dans ce tuyau.`);
        m.manche(bien, TOTAL);
        await api.attendre(2.4);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} bonnes réponses sur ${TOTAL} du premier coup.`, 'L’eau du robinet fait un long voyage : ne la gaspille pas !');
    });
  },
};
