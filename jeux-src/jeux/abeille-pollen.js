// Jeu — L'abeille au travail (vivant 6e, « De la fleur au fruit »). L'enfant joue le rôle de l'abeille.
import { creerPanneau, dessin, boutons } from '../panneau.js';

export const SORTES = {
  cerisier: ['cerisier', '#FFFFFF', '#C0392B', '<circle r="13" fill="#C0392B"/><path d="M0 -12Q4 -26 12 -30" stroke="#2E8B57" stroke-width="3" fill="none"/>'],
  pecher: ['pêcher', '#F4A6C0', '#E8731A', '<circle r="16" fill="#F0905A"/><path d="M0 -16Q-7 0 0 16" stroke="#C0603A" stroke-width="2" fill="none"/>'],
  colza: ['colza', '#F7D233', '#2E8B57', '<path d="M-22 8Q0 -14 22 -8Q2 14 -22 8Z" fill="#2E8B57"/>'],
};
function fleur(f, i, choisie) {
  const x = 62 + (i % 3) * 118, y = 48 + Math.floor(i / 3) * 96, [nom, petales, , fruit] = SORTES[f.sorte];
  let corps = `<g transform="translate(0 0)">${fruit}</g>`;
  if (!f.fruit) {
    const n = f.sorte === 'colza' ? 4 : 5;
    corps = '';
    for (let p = 0; p < n; p++) corps += `<ellipse cx="0" cy="-19" rx="12" ry="16" fill="${petales}" stroke="#23324A" stroke-width="1.2" transform="rotate(${(360 / n) * p})"/>`;
    corps += '<circle r="8" fill="#8BBF5A"/>';
    for (let p = 0; p < 6; p++) corps += `<circle cx="0" cy="-13" r="3" fill="${f.vide ? '#C9B98A' : '#F2A900'}" transform="rotate(${60 * p + 30})"/>`;
  }
  return `<g transform="translate(${x} ${y})"><rect x="-55" y="-46" width="110" height="92" rx="14" fill="${choisie ? '#FCE3A8' : '#EAF4E2'}" stroke="${choisie ? '#E8731A' : '#B9D6A8'}" stroke-width="3" data-k="f${i}"/><g pointer-events="none">${corps}<text y="42" font-size="13" font-weight="700" fill="#23324A">${nom}</text></g></g>`;
}
export const ETAPES = [['pistil','Le pollen arrive sur le pistil'],['tube','Un tube pollinique se développe'],['ovule','Un ovule est fécondé'],['petales','Souvent, les pétales tombent'],['fruit','L’ovaire devient le fruit ; les ovules fécondés, les graines']];

export const donneurValide=(f,i)=>!!f[i]&&!f[i].fruit&&!f[i].vide;
export const destinationValide=(f,de,i)=>donneurValide(f,de)&&i!==de&&!!f[i]&&!f[i].fruit&&f[i].sorte===f[de].sorte;
export default {
  id: 'abeille-pollen',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerPanneau(api, { ami: ['objet', 'fleur', 1], sol: '#2E8B57', haut: 45 });
    const TOTAL = 8;
    // Verger d'observation : treillis en bois, arbres en fleurs et jardinières de pollen.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    for(let i=0;i<9;i++)bloc(.16,1.9,.18,'#907453',-3+i*.75,.95,-1.5);for(const y of [.5,1.4])bloc(6.5,.11,.14,'#BB9365',0,y,-1.42);
    for(const [x,c] of [[-2.1,'#FFFFFF'],[2.1,'#F1A2BF']]){const tronc=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,1.7,8),mat('#82613D'));tronc.position.set(x,.85,-1.1);scene.add(tronc);const feuillage=new THREE.Mesh(new THREE.SphereGeometry(.65,12,10),mat('#5A9B5C'));feuillage.position.set(x,2,-1.1);scene.add(feuillage);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const f=new THREE.Mesh(new THREE.SphereGeometry(.115,10,8),mat(c));f.position.set(x+.47*Math.sin(a),2+.47*Math.cos(a),-.72);scene.add(f);}}
    const pollen=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8),mat('#F2B33D'));pollen.position.set(0,1.85,-.7);pollen.visible=false;scene.add(pollen);window.__abeille={phase:'intro'};
    return m.lancer(async () => {
      hud.consigne('L’abeille au travail');
      hud.question('Tu es l’abeille ! Prends du pollen, puis dépose-le sur une autre fleur de la même sorte.');
      await m.bouton1('S’envoler');
      const fleurs = api.melanger(['cerisier', 'cerisier', 'pecher', 'pecher', 'colza', 'colza']).map((sorte) => ({ sorte, vide: false, fruit: false }));
      const montrer=(choisie=-1)=>m.panneau(dessin('0 0 360 196',fleurs.map((f,i)=>fleur(f,i,i===choisie)).join(''))+`<div class="carte" style="flex:none;padding:7px;font-size:16px">${choisie<0?'Choisis une fleur avec du pollen':'Pollen emporté : '+SORTES[fleurs[choisie].sorte][0]} · ${fleurs.filter(f=>f.fruit).length}/3 fruits</div>`);
      const libre=i=>donneurValide(fleurs,i);
      for (let tour = 1; tour <= 3; tour++) {
        let bien = true;
        hud.consigne(`Fruit ${tour} / 3`);
        hud.question('Touche une fleur pour prendre son pollen.');
        pollen.visible=false;montrer();window.__abeille={phase:'donneur',tour,fleurs:fleurs.map(f=>({...f}))};
        let de;
        do { de = Number((await m.clic(null, `f${fleurs.findIndex((f) => !f.fruit && !f.vide)}`)).slice(1)); if(!libre(de)){bien=false;hud.question('Cette fleur a déjà donné son pollen ou produit un fruit. Choisis-en une autre.');} } while(!libre(de));
        const sorte = fleurs[de].sorte, nom = SORTES[sorte][0], vers = fleurs.findIndex((f, i) => i !== de && f.sorte === sorte);
        hud.question(`Du pollen de ${nom} colle à tes poils. Où le déposer ?`);
        pollen.visible=true;montrer(de);window.__abeille={phase:'destination',tour,de,vers,fleurs:fleurs.map(f=>({...f}))};
        for (;;) {
          const i = Number((await m.clic(null, `f${vers}`)).slice(1));
          if (destinationValide(fleurs,de,i)) break;
          bien = false;
          const autre = fleurs[i].fruit ? 'Ici, il y a déjà un fruit.' : `C’est une fleur de ${SORTES[fleurs[i].sorte][0]} : le pollen de ${nom} ne lui sert pas.`;
          m.verdict(false, i === de ? 'C’est la même fleur ! Vole vers une autre.' : autre);
        }
        fleurs[vers].fruit=true;fleurs[de].vide=true;pollen.visible=false;window.__abeille={phase:"fruit",tour,fleurs:fleurs.map(f=>({...f}))};
        montrer();
        m.verdict(true, 'Pollen déposé ! Si la fécondation réussit, un fruit peut se former après plusieurs semaines.');
        m.manche(bien, TOTAL);
        await api.attendre(2.8);
      }
      const faites = [], melange = api.melanger(ETAPES);
      for (const [i, [k]] of ETAPES.entries()) {
        hud.consigne('De la fleur au fruit');window.__abeille={phase:'ordre',i,k};
        hud.question(i ? 'Et ensuite ?' : 'Remets l’histoire dans l’ordre. Que se passe-t-il en premier ?');
        m.panneau(`<div class="carte" style="flex:1;font-size:16px;text-align:left;overflow:auto">${faites.map((t, n) => `${n + 1}. ${t}`).join('<br>') || '…'}</div>${boutons(melange.filter(([x]) => !faites.includes(ETAPES.find(([y]) => y === x)[1])), { colonnes: 1, hauteur: 48, taille: 17 })}`);
        const bien = await m.reponse(k, () => 'Pas encore. Pense au voyage du pollen.');
        faites.push(ETAPES[i][1]);
        m.manche(bien, TOTAL);
        m.verdict(true, `${ETAPES[i][1]}.`);
        await api.attendre(1.2);
      }
      m.finir(m.etoiles(TOTAL), `${m.points()} étapes réussies sur ${TOTAL} du premier coup.`, 'L’abeille et le vent transportent le pollen. Ici, on observe la pollinisation entre deux fleurs de la même espèce ; certaines plantes s’autopollinisent.');
    });
  },
};
