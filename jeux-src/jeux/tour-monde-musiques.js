// Jeu — Le tour du monde des musiques (musique, « Musiques du monde »). On écoute un instrument et on trouve le
// continent d'où il vient.
import { creerMusique } from '../musique.js';

export const CONTINENTS = { afrique: ['l’Afrique', '#A97400'], amerique: ['l’Amérique', '#C0392B'], asie: ['l’Asie', '#7754BC'], europe: ['l’Europe', '#2864B7'] };
export const INSTRUMENTS = {
  kalimba: ['La kalimba', 'afrique', 'Au Zimbabwe et dans d’autres pays d’Afrique, on pince ses lamelles de métal avec les pouces.'],
  koto: ['Le koto', 'asie', 'Cette longue cithare vient du Japon. On pince ses cordes de soie ou de nylon.'],
  shamisen: ['Le shamisen', 'asie', 'Ce luth à trois cordes accompagne le théâtre au Japon.'],
  sitar: ['Le sitar', 'asie', 'On le joue assis, en Inde. Des cordes cachées vibrent toutes seules.'],
  'flute-de-pan': ['La flûte de Pan des Andes', 'amerique', 'Dans les montagnes des Andes, au Pérou et en Bolivie, on souffle dans des tuyaux de roseau.'],
  'steel-drum': ['Le steel drum', 'amerique', 'Il est né sur l’île de Trinidad, dans les Caraïbes, avec de vieux bidons de métal.'],
  banjo: ['Le banjo', 'amerique', 'Il a été créé en Amérique par des Africains réduits en esclavage, qui se souvenaient des luths de leur pays.'],
  cornemuse: ['La grande cornemuse', 'europe', 'On la joue en Écosse. Il existe aussi des cornemuses en Bretagne et dans d’autres pays.'],
  accordeon: ['L’accordéon', 'europe', 'Il est né en Europe au dix-neuvième siècle. En France, il fait danser les bals.'],
};

export default {
  id: 'tour-monde-musiques',
  async creer(api) {
    const { hud,THREE,scene } = api;
    const m = await creerMusique(api, { ami: ['objet', 'avion', 1], sol: '#2864B7' });
    await m.charger(Object.keys(INSTRUMENTS).map((k) => `qui-joue/${k}`));

    // Petite aérogare musicale : panneau des escales (compteurs non révélateurs) et silhouettes de guichets.
    const mat=c=>new THREE.MeshLambertMaterial({color:c});const bloc=(l,h,p,c,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(l,h,p),mat(c));o.position.set(x,y,z);scene.add(o);return o;};
    bloc(7,3.3,.15,'#D6E6EE',0,1.65,-1.5);for(const x of [-2.5,2.5]){bloc(.5,2.1,.3,'#9EB4C8',x,1.05,-1.2);bloc(.85,.16,.4,'#537B98',x,2.15,-1.15);}
    const c=document.createElement('canvas');c.width=720;c.height=150;const g=c.getContext('2d');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(4,.83),new THREE.MeshBasicMaterial({map:tex}));p.position.set(0,2.45,-1.25);scene.add(p);
    const visites=Object.fromEntries(Object.keys(CONTINENTS).map(k=>[k,0]));const maj=()=>{g.fillStyle='#274B69';g.fillRect(0,0,720,150);g.textAlign='center';g.font='bold 28px sans-serif';g.fillStyle='#FFF8EC';g.fillText('PASSEPORT MUSICAL · ESCALES',360,40);Object.entries(CONTINENTS).forEach(([k,[nom,c]],i)=>{g.fillStyle=c;g.fillRect(10+i*178,63,166,64);g.fillStyle='#FFF';g.font='bold 22px sans-serif';g.fillText(nom+' '+visites[k],92+i*178,103);});tex.needsUpdate=true;};maj();
    const passeport=()=>`<div class="carte" style="flex:none;padding:6px;display:grid;grid-template-columns:repeat(4,1fr);gap:3px;font-size:13px">${Object.entries(CONTINENTS).map(([k,[nom,c]])=>`<span style="background:${c};color:white;padding:5px 2px;border-radius:6px">${nom}<br>${visites[k]}</span>`).join('')}</div>`;window.__mondeMusiques={phase:'intro'};
    const partie = async () => {
      hud.consigne('En route !');
      hud.question('Écoute l’instrument et trouve son continent.');
      await m.bouton1('Décoller', '#2864B7');
      const ordre = api.melanger(Object.keys(INSTRUMENTS));
      let justes = 0, son = null;
      for (const [i, k] of ordre.entries()) {
        const [nom, ou, histoire] = INSTRUMENTS[k];
        hud.consigne(`Escale ${i + 1} / ${ordre.length}`);window.__mondeMusiques={phase:'choix',i,k,ou,visites:{...visites}};
        hud.question(`${nom}. D’où vient-${/^La/.test(nom) ? 'elle' : 'il'} ?`);
        m.panneau(passeport()+`<div class="rang" style="flex:none;height:66px"><button class="mb" style="--c:#E8731A" data-k="encore">Écouter encore</button></div><div style="flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:10px">${Object.entries(CONTINENTS).map(([c, [n, t]]) => `<button class="mb grand" style="--c:${t}" data-k="${c}">${n}</button>`).join('')}</div>`);
        api.jouer('Listening_Gesture');
        son?.arreter();
        son = m.jouer(`qui-joue/${k}`);
        let premier = true;
        for (;;) {
          const x = await m.clic(null, ou);
          if (x === ou) break;
          if (x !== 'encore') { premier = false; m.bouton(x).disabled = true; m.verdict(false, `Pas ${CONTINENTS[x][0]}. Écoute encore et essaie ailleurs !`); }
          son.arreter();
          son = m.jouer(`qui-joue/${k}`);
        }
        son?.arreter();son=null;visites[ou]++;maj();window.__mondeMusiques={phase:"suite",i,k,ou,visites:{...visites}};
        if (premier) hud.score(++justes);
        hud.temps((i + 1) / ordre.length);
        m.verdict(true, histoire);
        m.panneau(passeport()+'<div class="rang" style="flex:none;height:92px;margin-top:auto"><button class="mb grand" data-k="ok" style="--c:#2864B7">Escale suivante</button></div>');await m.clic(['ok']);
      }
      son?.arreter();window.__mondeMusiques={phase:'fin',visites:{...visites}};
      m.finir(justes >= 7 ? 3 : justes >= 4 ? 2 : 1, `Tu as situé ${justes} instruments sur ${ordre.length} du premier coup.`, 'Les instruments voyagent avec les gens : on les joue aujourd’hui dans le monde entier.');
    };
    return m.lancer(partie);
  },
};
