// Jeu — Le théâtre des répliques (français 6e). Petite pièce originale, écrite pour ce jeu.
import { creerPanneau, boutons } from '../panneau.js';

export const ROLES = { ours: ['L’OURS', '#7754BC'], souris: ['LA SOURIS', '#C0392B'], chouette: ['LA CHOUETTE', '#2864B7'] };
// type 'qui' : qui parle ? ; type 'dire' : l'acteur le dit ou le fait ?
export const SCENE = [
  ['qui', 'souris', 'Je suis toute petite, personne ne m’a vue prendre le fromage !', 'Elle se dit toute petite et elle aime le fromage : c’est la souris.'],
  ['dire', 'fait', '(Elle se cache derrière l’arbre.)', 'C’est une didascalie : l’actrice le fait, elle ne le dit pas.'],
  ['qui', 'ours', 'Grrr… Qui m’a réveillé ? Je dormais pour tout l’hiver !', 'Il dormait pour l’hiver : c’est l’ours.'],
  ['qui', 'chouette', 'Moi, je vole la nuit, et de ma branche, j’ai tout vu.', 'Elle vole la nuit : c’est la chouette.'],
  ['dire', 'dit', 'Quelqu’un a laissé des miettes !', 'C’est une réplique : l’acteur la dit à voix haute.'],
  ['dire', 'fait', '(à voix basse)', 'C’est une didascalie : elle indique le ton. On ne la lit pas au public.'],
  ['qui', 'souris', 'Ours, ne me gronde pas ! Tiens, je partage mon fromage.', 'Elle parle à l’ours et partage son fromage : c’est la souris.'],
  ['dire', 'fait', '(L’ours sourit et s’assied.)', 'Cette didascalie donne deux gestes à l’acteur : sourire et s’asseoir.'],
];

export default {
  id: 'theatre-repliques',
  async creer(api) {
    const { hud,THREE,scene,renard } = api;
    const m = await creerPanneau(api, { ami: ['animal', 'chouette', 1], sol: '#C0392B', haut: 42, cadre:{debout:[[0,1.55,7.6],[0,-.2,0]],couche:[[1.9,1.7,7.6],[1.9,1.25,0]]} });
    // Vrai petit plateau de théâtre (décor original), trois modèles officiels inchangés.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(w,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(6,3.2,.14,'#5B3249',0,1.6,-1.5);for(let i=0;i<12;i++){const x=i<6?-2.8+i*.27:1.45+(i-6)*.27;const o=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,3.0,12),mat(i%2?'#A13750':'#7C233C'));o.position.set(x,1.5,-1.30);scene.add(o);}bloc(6,.25,.35,'#CFA75A',0,3.2,-1.17);
    for(let i=0;i<11;i++)bloc(.47,.055,2.0,i%2?'#A77A48':'#B78A56',-2.35+i*.47,.065,-.2);
    renard.groupe.position.set(-1.35,.10,.48);renard.groupe.scale.setScalar(.59);
    if(m.copain?.groupe){m.copain.groupe.position.set(.42,.10,.05);m.copain.groupe.scale.multiplyScalar(.85);}
    const souris=await api.animal('souris',{taille:.6,position:[-.52,.10,.1],tourne:.1}).catch(()=>null);
    const ours=await api.animal('ours',{taille:.88,position:[1.28,.10,.1],tourne:-.2}).catch(()=>null);
    const acteurs={souris,ours,chouette:m.copain};window.__theatre={phase:'intro'};
    const texte = (haut, t, italique) => `<div class="carte" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px"><b style="color:#C0392B">${haut}</b><span style="font-size:23px${italique ? ';font-style:italic' : ''}">${t}</span></div>`;
    return m.lancer(async () => {
      hud.consigne('Le théâtre des répliques');
      hud.question('Une réplique se dit. Une didascalie, entre parenthèses, indique un geste, un ton ou un décor.');
      await m.bouton1('Lever le rideau');
      for (const [i, [type, bon, t, pourquoi]] of SCENE.entries()) {
        hud.consigne(`Scène 1 · ${i + 1} / ${SCENE.length}`);window.__theatre={phase:'question',i,type,bon,t};api.dire(t);
        let bien;
        if (type === 'qui') {
          hud.question('Qui dit cette réplique ?');
          m.panneau(texte('… ?', `— ${t}`) + boutons(Object.entries(ROLES).map(([k, [nom, c]]) => [k, nom, c]), { hauteur: 88, taille: 19 }));
          bien = await m.reponse(bon, () => 'Relis bien : un indice dit qui parle.');
          m.zone.querySelector('b').textContent = ROLES[bon][0];acteurs[bon]?.jouer('Coucou');
        } else {
          hud.question('Que fait l’acteur avec ce texte ?');
          m.panneau(texte('Dans le livre', t, bon === 'fait') + boutons([['dit', 'Il le dit<small>réplique</small>', '#2864B7'], ['fait', 'Il le fait<small>didascalie</small>', '#2E8B57']], { hauteur: 88, taille: 24 }));
          bien = await m.reponse(bon, () => (bon === 'fait' ? 'Regarde les parenthèses : c’est l’auteur qui parle à l’acteur.' : 'Il n’y a pas de parenthèses : le personnage parle.'));
        }
        if(type==='dire'&&bon==='fait'){if(i===1&&souris?.groupe){await api.tween(souris.groupe.position,{z:-.65},.6);await api.tween(souris.groupe.position,{z:.1},.6);}else if(i===7)ours?.jouer('Bravo');else m.copain?.jouer('ClinOeil');}
        m.verdict(true, pourquoi);window.__theatre.phase="solution";
        m.manche(bien, SCENE.length);
        await api.attendre(3);
      }
      m.finir(m.etoiles(SCENE.length), `Rideau ! ${m.points()} bonnes réponses sur ${SCENE.length} du premier coup.`, 'Au théâtre, on dit les répliques et on fait les didascalies. Rejoue la scène avec un adulte !');
    });
  },
};
