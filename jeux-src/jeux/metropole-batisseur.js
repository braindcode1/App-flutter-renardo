// Jeu — Bâtis ta métropole (géographie 6e, « Habiter une métropole »).
import { creerPanneau } from '../panneau.js';

const TUILES = { centre: ['Centre', 'monuments', '#A97400'], affaires: ['Bureaux', 'travail', '#23324A'], usine: ['Usine', 'camions', '#6B4A3A'], station: ['Tram', 'station', '#7754BC'], logement: ['Logements', '', '#D2600F'], ecole: ['École', '', '#2864B7'], parc: ['Parc', '', '#2E8B57'], hopital: ['Hôpital', '', '#C0392B'], magasins: ['Magasins', '', '#0E7490'] };
const L = 4, H = 4;
const voisines = (i) => { const x = i % L, y = Math.floor(i / L); return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && a < L && b >= 0 && b < H).map(([a, b]) => b * L + a); };
// tuile, demande des habitants, voisins voulus, voisin refusé, bilan
const MISSIONS = [
  ['logement', 'Place des logements à côté du tram, mais pas à côté de l’usine.', ['station'], 'usine', 'Des habitants arrivent, et ils peuvent se déplacer sans voiture.'],
  ['ecole', 'Les familles veulent une école à côté des logements.', ['logement'], 'usine', 'Les enfants vont à l’école à pied.'],
  ['parc', 'Il manque de la nature : un parc à côté des logements !', ['logement'], null, 'Des arbres, de l’ombre et des bancs pour tout le monde.'],
  ['station', 'Beaucoup de gens vont travailler aux bureaux : mets-y une station de tram, juste à côté.', ['affaires'], null, 'Les migrations pendulaires se font en tram : moins de bouchons.'],
  ['hopital', 'L’hôpital doit être facile à rejoindre : place-le à côté d’une station.', ['station'], 'usine', 'Même sans voiture, chacun peut venir se soigner.'],
  ['magasins', 'Des magasins à côté du centre ou des logements, pour faire ses courses à pied.', ['centre', 'logement'], null, 'Le quartier est vivant, et les courses se font à pied.'],
];

export default {
  id: 'metropole-batisseur',
  async creer(api) {
    const { hud } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'train', 1.1], sol: '#7754BC', haut: 52 });
    const {THREE,scene}=api;
    // La silhouette urbaine au fond rappelle les fonctions de la métropole.
    const mat=color=>new THREE.MeshLambertMaterial({color});
    const facade=mat('#DFEBEF'),vitre=mat('#5D8397');
    [-1.7,-1.2,1.25,1.75].forEach((x,i)=>{
      const h=.55+(i%3)*.33;const o=new THREE.Mesh(new THREE.BoxGeometry(.37,h,.42),facade);o.position.set(x,h/2,-1.0);scene.add(o);
      for(let j=0;j<Math.floor(h/.22);j++){const v=new THREE.Mesh(new THREE.BoxGeometry(.24,.09,.015),vitre);v.position.set(x,.12+j*.2,-.78);scene.add(v);}
    });
    const ville = new Array(L * H).fill(null);
    ville[5] = 'centre'; ville[6] = 'station'; ville[15] = 'affaires'; ville[0] = 'usine';
    const probleme = (i, [, , veut, refuse]) => {
      const autour = voisines(i).map((v) => ville[v]);
      if (refuse && autour.includes(refuse)) return 'Trop près de l’usine : il y a du bruit et des camions.';
      if (!autour.some((t) => veut.includes(t))) return `Il faut être juste à côté : ${veut.map((v) => TUILES[v][0].toLowerCase()).join(' ou ')}.`;
      return null;
    };
    const bonnes = (mission) => ville.map((t, i) => i).filter((i) => !ville[i] && !probleme(i, mission));
    // Vérifie qu'une construction permet encore de satisfaire toutes les demandes suivantes.
    const planPossible=(indice)=>{
      if(indice===MISSIONS.length) return true;
      const mission=MISSIONS[indice];
      for(const i of bonnes(mission)){
        ville[i]=mission[0]; const ok=planPossible(indice+1); ville[i]=null;
        if(ok)return true;
      }
      return false;
    };
    const durables=(indice)=>bonnes(MISSIONS[indice]).filter(i=>{
      ville[i]=MISSIONS[indice][0];const ok=planPossible(indice+1);ville[i]=null;return ok;
    });
    // garde toujours assez de place pour les missions suivantes
    const conseil = (indice) => { const b = durables(indice); return b.sort((p, q) => voisines(p).filter((v) => !ville[v]).length - voisines(q).filter((v) => !ville[v]).length).at(-1); };
    const montrer = (neuve = -1) => m.panneau(`<div style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(${L},1fr);grid-template-rows:repeat(${H},1fr);gap:5px;padding:5px;background:repeating-linear-gradient(90deg,#526775 0 7px,#687D88 7px 10px);border:3px solid #DDEBD0;border-radius:12px">${ville.map((t, i) => {
      if (!t) return `<button class="mb clair" style="--c:#DDEBD0;font-size:22px;border:1px dashed #7C9F61" data-k="c${i}">+</button>`;
      const [nom, sous, c] = TUILES[t];
      return `<button class="mb net${i === neuve ? ' juste' : ''}" disabled style="--c:${c};font-size:15px;padding:2px" data-k="c${i}">${nom}${sous ? `<small style="font-size:12px">${sous}</small>` : ''}</button>`;
    }).join('')}</div>`);
    return m.lancer(async () => {
      hud.consigne('Bâtis ta métropole');
      hud.question('Une métropole est une très grande ville. Aide ses habitants à bien vivre !');
      await m.bouton1('Ouvrir le chantier');
      for (const [i, mission] of MISSIONS.entries()) {
        const [tuile, demande, , , bilan] = mission;
        hud.consigne(`${TUILES[tuile][0]} · ${i + 1} / ${MISSIONS.length}`);
        montrer();
        let bien = true, pose;
        if (!durables(i).length) { m.verdict(true, 'Il n’y a plus de place ici : une métropole doit aussi choisir.'); m.manche(false, MISSIONS.length); await api.attendre(2.4); continue; }
        hud.question(demande);
        for (;;) {
          pose = Number((await m.clic(null, `c${conseil(i)}`)).slice(1));
          const souci = probleme(pose, mission);
          if (!souci && durables(i).includes(pose)) break;
          if (!souci) { hud.question('Ce terrain convient maintenant, mais bloquerait un futur quartier. Essaie une autre case.'); continue; }
          bien = false;
          m.verdict(false, souci);
        }
        ville[pose] = tuile;
        montrer(pose);
        m.verdict(true, bilan);
        m.manche(bien, MISSIONS.length);
        await api.attendre(2.6);
      }
      m.finir(m.etoiles(MISSIONS.length), `${m.points()} quartiers bien placés sur ${MISSIONS.length} du premier coup.`, 'Dans une métropole, on relie les logements, le travail, les transports et la nature.');
    });
  },
};
