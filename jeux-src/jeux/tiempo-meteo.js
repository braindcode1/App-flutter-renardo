import { niveau, nbChoix } from '../langues.js';
import { matiere, solPrairie, eclairage, pastille } from './decor-studio-store.js';
// jeux/tiempo-meteo.js
// Jeu — ¿Qué tiempo hace? (espagnol, après la leçon 189). Le ciel du tableau change (soleil, nuages, pluie, neige,
// vent) : l'enfant touche la phrase espagnole de la météo. Ciel, nuages, gouttes et flocons dessinés en code.
import { scenePlanches, partiePlanches, ecrire } from '../planches.js';

const METEOS = [
  { es: 'Hace sol', dit: 'assé sol', fr: 'il fait soleil', ciel: '#8FD3FF', type: 'sol' },
  { es: 'Está nublado', dit: 'esta noublado', fr: 'il y a des nuages', ciel: '#B8C4D0', type: 'nuages' },
  { es: 'Llueve', dit: 'youbé', fr: 'il pleut', ciel: '#7D8CA0', type: 'pluie' },
  { es: 'Nieva', dit: 'niéba', fr: 'il neige', ciel: '#DCE6F0', type: 'neige' },
  { es: 'Hace viento', dit: 'assé biennto', fr: 'il y a du vent', ciel: '#A9D8F0', type: 'vent' },
];

function nuage(g, x, y, s, couleur = '#FFFFFF') {
  g.fillStyle = couleur;
  for (const [dx, dy, r] of [[-50, 10, 40], [0, -10, 55], [55, 8, 42], [20, 25, 40], [-25, 28, 36]]) {
    g.beginPath();
    g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    g.fill();
  }
}
function dessinerCiel(g, l, h, m) {
  const ciel=g.createLinearGradient(0,0,0,h);ciel.addColorStop(0,m.ciel);ciel.addColorStop(1,'#F1F4F4');g.fillStyle=ciel;
  g.fillRect(0,0,l,h);
  g.fillStyle = '#7CC65A';
  g.fillRect(0, h - 70, l, 70);
  if (m.type === 'sol') {
    g.fillStyle = '#F4C531';
    g.beginPath();
    g.arc(l / 2, h / 2 - 20, 80, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#F4C531';
    g.lineWidth = 14;
    g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(l / 2 + Math.cos(a) * 105, h / 2 - 20 + Math.sin(a) * 105);
      g.lineTo(l / 2 + Math.cos(a) * 140, h / 2 - 20 + Math.sin(a) * 140);
      g.stroke();
    }
  } else if (m.type === 'nuages') {
    nuage(g, 200, 120, 1.1, '#F2F5F8');
    nuage(g, 430, 170, 1.3, '#E3E8EE');
    nuage(g, 300, 250, 0.9, '#FFFFFF');
  } else if (m.type === 'pluie') {
    nuage(g, 320, 110, 1.6, '#9AA6B4');
    g.strokeStyle = '#2D6FD6';
    g.lineWidth = 8;
    g.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const x = 120 + (i * 97) % 400, y = 200 + (i * 53) % 110;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 10, y + 30);
      g.stroke();
    }
  } else if (m.type === 'neige') {
    nuage(g, 320, 110, 1.6, '#C9D3DE');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, h - 70, l, 70);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const x = 110 + (i * 113) % 420, y = 200 + (i * 61) % 110;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12);
        g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
        g.stroke();
      }
    }
  } else {
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 12;
    g.lineCap = 'round';
    for (const [y, a] of [[110, 260], [190, 330], [270, 220]]) {
      g.beginPath();
      g.moveTo(140, y);
      g.lineTo(140 + a, y);
      g.arc(140 + a, y - 30, 30, Math.PI / 2, -Math.PI, true);
      g.stroke();
    }
    // un arbre qui penche, en formes simples
    g.fillStyle = '#8A5A33';
    g.fillRect(500, h - 160, 18, 100);
    g.fillStyle = '#2E8B57';
    g.beginPath();
    g.ellipse(530, h - 180, 70, 45, -0.4, 0, Math.PI * 2);
    g.fill();
  }
}

export default {
  id: 'tiempo-meteo',
  async creer(api) {
    const { THREE, scene } = api;
    const decor = scenePlanches(api);
    solPrairie(api,'#89A774');eclairage(api,{ciel:'#E8F0F6',sol:'#BBC49A',soleil:'#FFF0D7',amb:1.04,key:1.55});
    decor.cadre.children[0].material=matiere(THREE,'#90663E','bois',[5,3],.82);
    const colline=scene.children.find(o=>o.isMesh&&o.geometry?.parameters?.radiusTop===3&&o.geometry?.parameters?.height===2);
    if(colline){const terre=matiere(THREE,'#B68D61','pierre',[6,3],.92);colline.material=[terre,matiere(THREE,'#8DB46E','herbe',[4,4],.96),terre];}
    // Le ciel réel réagit également : soleil et nuages volumétriques, pluie/flocons en un seul lot de points.
    let type='sol',temps=0;
    const soleil=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshBasicMaterial({color:'#FFE498'}));soleil.position.set(4.6,6.1,-9);scene.add(soleil);
    const nuages=new THREE.Group(),nc=new THREE.MeshStandardMaterial({color:'#DAE1E9',roughness:1});
    for(let i=0;i<3;i++){const nu=new THREE.Group();for(let j=0;j<4;j++){const b=new THREE.Mesh(new THREE.SphereGeometry(.46,12,8),nc);b.position.set((j-1.5)*.51,.1*Math.sin(j),0);b.scale.set(1.2,.65,.7);nu.add(b);}nu.position.set(-3.2+i*3.2,5.75+(i%2)*.65,-7.2);nuages.add(nu);}scene.add(nuages);
    const p=new Float32Array(42*3);for(let i=0;i<42;i++){p[i*3]=-4.3+(i*1.73)%8.6;p[i*3+1]=1.7+(i*2.31)%4.5;p[i*3+2]=-1.3+(i*1.93)%2.5;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));const pm=new THREE.PointsMaterial({color:'#AEE4FF',size:.06,transparent:true,opacity:.8,depthWrite:false});const precipitation=new THREE.Points(geo,pm);scene.add(precipitation);precipitation.visible=false;
    const mancheAir=new THREE.Group();
    const poteau=new THREE.Mesh(new THREE.CylinderGeometry(.036,.045,2.4,8),new THREE.MeshStandardMaterial({color:'#8A633D',roughness:.9}));poteau.position.y=1.2;mancheAir.add(poteau);
    const manche=new THREE.Mesh(new THREE.ConeGeometry(.19,.62,16,1,true),new THREE.MeshStandardMaterial({color:'#D65F41',roughness:.82,side:THREE.DoubleSide}));manche.rotation.z=-Math.PI/2;manche.position.set(.31,2.25,0);mancheAir.add(manche);mancheAir.position.set(-3.15,0,-1.7);scene.add(mancheAir);mancheAir.visible=false;
    const regler=t=>{type=t;window.__meteoType=t;soleil.visible=t==='sol';nuages.visible=['nuages','pluie','neige'].includes(t);nc.color.set(t==='pluie'?'#8793A3':'#E3E9EE');precipitation.visible=t==='pluie'||t==='neige';pm.color.set(t==='neige'?'#FFFFFF':'#9ADCF8');pm.size=t==='neige'?.11:.055;mancheAir.visible=t==='vent';};regler('sol');
    scene.background = new THREE.Color('#BFE6FF');
    let parapluie = null;
    try { parapluie = await api.objet('parapluie', { taille: 0.9, position: [0.9, 2.0, 3.0], tourne: -0.3 }); } catch { parapluie = null; }
    // Toutes les cinq météos, y compris le vent, sont rencontrées à chaque partie.
    const tirage=[...api.melanger(METEOS),...api.melanger(METEOS).slice(0,3)];
    // CP : on entend la réponse, deux choix ; CM2 et 6e : on écoute la phrase espagnole et on trouve ce qu'elle veut dire
    const niv = niveau(api);
    const manches = tirage.map((m, i) => {
      const ecoute = niv === 6 || (niv === 5 && i % 2 === 0);
      const autres = api.melanger(METEOS.filter((x) => x !== m)).slice(0, nbChoix(niv) - 1);
      const choix = api.melanger([m, ...autres]);
      return {
        question: ecoute ? 'Écoute la météo en espagnol : que veut-elle dire ?' : niv === 1 ? `Écoute : « ${m.es} ». Touche cette phrase\u00a0!` : niv >= 4 ? '¿Qué tiempo hace?' : '¿Qué tiempo hace? Quel temps fait-il ?',
        son: ecoute || niv === 1 ? m.es : '¿Qué tiempo hace?', sonApres: m.es,
        dire: 'Ké tiempo assé ? Regarde le ciel, et touche la bonne phrase.',
        choix: choix.map((x) => (ecoute ? x.fr : x.es)),
        bon: choix.indexOf(m),
        explication: `${m.fr.charAt(0).toUpperCase() + m.fr.slice(1)} : en espagnol, on dit ${m.dit}.`,
        dessin(g, l, h) { if (ecoute) { g.fillStyle = '#BFE6FF'; g.fillRect(0, 0, l, h); ecrire(g, '🔊', l / 2, h / 2, 200, 130, '#23324A'); return; } dessinerCiel(g, l, h, m); ecrire(g, '?', l - 50, 50, 80, 70, '#23324A'); },
        async avant() {
          if (ecoute) { regler('sol'); window.__meteoType = m.type; return; }
          regler(m.type);
          void api.tween(scene.background, { r: new THREE.Color(m.ciel).r, g: new THREE.Color(m.ciel).g, b: new THREE.Color(m.ciel).b }, 0.6, 'sortie');
          await api.attendre(0.3);
        },
        async apres(ok) { if (ecoute) regler(m.type); parapluie?.reagir(ok);api.hud.question(m.es+' = '+m.fr); },
      };
    });
    partiePlanches(api, {
      id: 'tiempo-meteo', decor, manches,
      consigne: 'Ciel',
      idee: '¿Qué tiempo hace? veut dire : quel temps fait-il ? Hace sol : il fait soleil.',
      intro: 'Ké tiempo assé ? Ça veut dire : quel temps fait-il ? Regarde le ciel du tableau, et touche la bonne phrase en espagnol.',
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Hace sol, llueve, nieva : tu dis la météo en espagnol.`,
        dire: `${j} sur ${t} ! Assé sol, youbé, niéba : tu sais dire le temps qu'il fait en espagnol !`,
      }),
    });
    return dt=>{temps+=dt;if(precipitation.visible){const a=geo.attributes.position.array,s=type==='pluie'?3.3:.85;for(let i=0;i<42;i++){a[i*3+1]-=s*dt;if(a[i*3+1]<1.4)a[i*3+1]+=4.8;if(type==='neige')a[i*3]+=.035*Math.sin(temps+i)*dt;}geo.attributes.position.needsUpdate=true;}if(mancheAir.visible)mancheAir.rotation.y=.27*Math.sin(temps*2.8);};

  },
};
