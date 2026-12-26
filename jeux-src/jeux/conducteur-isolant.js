// jeux/conducteur-isolant.js
// Jeu — Conducteur ou isolant ? (technologie, après la leçon 285 « Conducteur ou isolant ? »). Un objet est placé dans le trou du circuit
// (pile, fils, ampoule, dessinés en code) : l'ampoule va-t-elle s'allumer ? Après la réponse, on essaie : les métaux
// laissent passer le courant (conducteurs), le bois, le plastique, le verre et la gomme non (isolants).
import { scenePlanches, partiePlanches, ecrire, arrondi, PLACE } from '../planches.js';

export const OBJETS = [
  { nom: 'une clé en métal', court: 'clé', conduit: true, couleur: '#9AA4AE' },
  { nom: 'un morceau de bois sec', court: 'bois sec', conduit: false, couleur: '#E8B04A' },
  { nom: 'une bille en verre', court: 'bille', conduit: false, couleur: '#7FD4E8' },
  { nom: 'une gomme', court: 'gomme', conduit: false, couleur: '#F08AA8' },
  { nom: 'une pièce de monnaie', court: 'pièce', conduit: true, couleur: '#D8B24A' },
  { nom: 'du papier d\'aluminium', court: 'aluminium', conduit: true, couleur: '#D8DDE2' },
  { nom: 'une règle en plastique', court: 'règle', conduit: false, couleur: '#2EA3D6' },
  { nom: 'une cuillère en métal', court: 'cuillère', conduit: true, couleur: '#B8C0C8' },
];
function circuit(g, l, h, o, allume = null) {
  g.fillStyle = '#FFF8EC';
  g.fillRect(0, 0, l, h);
  g.strokeStyle = '#C0392B';
  g.lineWidth = 10;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(170, 300); g.lineTo(80, 300); g.lineTo(80, 90); g.lineTo(270, 90);
  g.moveTo(370, 90); g.lineTo(560, 90); g.lineTo(560, 300); g.lineTo(430, 300);
  g.stroke();
  // pile
  g.fillStyle = '#23324A'; arrondi(g, 170, 270, 120, 60, 10); g.fill();
  g.fillStyle = '#F2B33D'; arrondi(g, 290, 285, 26, 30, 6); g.fill();
  ecrire(g, '+  –', 230, 300, 100, 30, '#FFFFFF');
  g.strokeStyle = '#C0392B'; g.beginPath(); g.moveTo(316, 300); g.lineTo(350, 300); g.stroke();
  // ampoule
  g.fillStyle = allume ? '#FFE066' : '#E3E6EA';
  if (allume) { g.fillStyle = 'rgba(255,224,102,0.45)'; g.beginPath(); g.arc(390, 245, 70, 0, 7); g.fill(); g.fillStyle = '#FFE066'; }
  g.beginPath(); g.arc(390, 245, 40, 0, 7); g.fill();
  g.strokeStyle = '#7A8899'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#7A8899'; g.fillRect(372, 282, 36, 26);
  g.strokeStyle = '#C0392B'; g.lineWidth = 10; g.beginPath(); g.moveTo(350, 300); g.lineTo(372, 300); g.moveTo(408, 300); g.lineTo(430, 300); g.stroke();
  // l'objet dans le trou du circuit
  g.fillStyle = o.couleur;
  arrondi(g, 262, 68, 116, 44, 12);
  g.fill();
  g.strokeStyle = '#23324A'; g.lineWidth = 3; g.stroke();
  ecrire(g, o.court, 320, 90, 108, 30, '#23324A');
  if (allume === false) ecrire(g, 'éteinte', 390, 180, 160, 30, '#7A8899');
}

export default {
  id: 'conducteur-isolant',
  async creer(api) {
    const { THREE, scene } = api;
    const decor=scenePlanches(api,{fond:'#E3EEF5',herbe:'#C1D8E6'});
    // Laboratoire de démonstration basse tension, panneaux perforés et circuit miniature.
    const boite=(w,h,d,x,y,z,c)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;scene.add(a);return a;};
    boite(11,7,.12,0,3.5,-1.75,'#DFEDF4');
    const geoTrou=new THREE.CircleGeometry(.033,8),matTrou=new THREE.MeshBasicMaterial({color:'#527286'});
    for(const x of [-2.9,2.9]){
      boite(1.4,3.8,.12,x,3.0,-1.55,'#8DA9BA');
      for(let i=0;i<5;i++)for(let j=0;j<7;j++){
        const trou=new THREE.Mesh(geoTrou,matTrou);trou.position.set(x-.52+i*.26,1.55+j*.44,-1.475);scene.add(trou);
      }
    }
    boite(1.82,.14,.95,.9,2.08,3.0,'#23324A');
    const tube=(p,q,c)=>{const a=new THREE.Vector3(...p),b=new THREE.Vector3(...q),d=b.clone().sub(a);const m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,d.length(),10),new THREE.MeshLambertMaterial({color:c}));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(m);return m;};
    boite(.29,.34,.25,.35,2.34,2.72,'#7754BC');boite(.09,.09,.13,.35,2.55,2.72,'#D6DEE5');
    const sample=boite(.34,.08,.23,.90,2.23,3.36,'#9AA4AE');
    boite(.08,.14,.14,.70,2.26,3.36,'#9AA4AE');boite(.08,.14,.14,1.1,2.26,3.36,'#9AA4AE');
    const chemin=[[.35,2.25,2.72],[.18,2.24,2.99],[.18,2.24,3.36],[.70,2.24,3.36],[1.10,2.24,3.36],[1.61,2.24,3.36],[1.61,2.24,2.73],[.90,2.24,2.73],[.35,2.25,2.72]];
    for(let i=0;i<chemin.length-1;i++)if(i!==3)tube(chemin[i],chemin[i+1],'#C0392B');
    const points=Array.from({length:5},()=>{const a=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8),new THREE.MeshBasicMaterial({color:'#F2B33D'}));scene.add(a);a.visible=false;return a;});
    let actif=false,tCircuit=0;
    // une ampoule 3D dessinée en code sur la colline
    const verre = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 16), new THREE.MeshStandardMaterial({ color: '#E3E6EA', emissive: '#000000', transparent: true, opacity: 0.9 }));
    verre.position.set(PLACE[0],PLACE[1]+.63,PLACE[2]-.26);
    scene.add(verre);
    const culot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 16), new THREE.MeshLambertMaterial({ color: '#7A8899' }));
    culot.position.set(PLACE[0],PLACE[1]+.27,PLACE[2]-.26);
    scene.add(culot);
    const lumiere = new THREE.PointLight('#FFE066', 0, 5);
    lumiere.position.set(PLACE[0], PLACE[1] + 0.8, PLACE[2] + 0.5);
    scene.add(lumiere);
    const allumer = async (oui) => {
      verre.material.emissive.set(oui ? '#FFD23F' : '#000000');
      verre.material.color.set(oui ? '#FFF2A8' : '#E3E6EA');
      lumiere.intensity = oui ? 6 : 0;actif=oui;points.forEach(p=>{p.visible=oui;});
      if (oui) { verre.scale.setScalar(0.8); await api.tween(verre.scale, { x: 1, y: 1, z: 1 }, 0.4, 'rebond'); }
    };
    const manches = api.melanger(OBJETS).map((o) => ({
      question: `Avec ${o.nom}, l'ampoule s'allume-t-elle ?`,
      choix: ['Oui, elle s\'allume', 'Non, elle reste éteinte'],
      bon: o.conduit ? 0 : 1,
      garderOrdre: true,
      explication: o.conduit ? `Le métal laisse passer le courant : ${o.nom}, c'est un conducteur. L'ampoule s'allume !` : `${o.nom.charAt(0).toUpperCase() + o.nom.slice(1)} ne laisse pas passer le courant : c'est un isolant dans cette expérience avec une petite pile. L'ampoule reste éteinte.`,
      dessin(g, l, h) { circuit(g, l, h, o); },
      async avant() { sample.material.color.set(o.couleur);await allumer(false); },
      async apres() {
        decor.effacer(); circuit(decor.g, 640, 400, o, o.conduit); decor.maj();
        await allumer(o.conduit);
        if (o.conduit) api.jouer('Clapping_Run', { boucle: false, puis: 'Idle_11' });
      },
    }));
    partiePlanches(api, {
      id: 'conducteur-isolant', decor, manches,
      consigne: 'Objet',
      idee: 'Les métaux laissent passer le courant : ce sont des conducteurs. Le bois et le plastique, non : ce sont des isolants.',
      intro: 'Le circuit a un trou. On y met un objet : si l\'objet laisse passer le courant, l\'ampoule s\'allume. Devine avant d\'essayer ! Attention : on fait ces essais seulement avec une petite pile, jamais avec une prise.',
      attente: 9,
      fin: (j, t) => ({
        phrase: `${j} sur ${t} ! Métal = conducteur ; bois, plastique, verre = isolants.`,
        dire: `${j} sur ${t} ! Les métaux sont des conducteurs, le bois, le plastique et le verre sont des isolants. Et on ne touche jamais une prise électrique !`,
      }),
    });
    return (dt)=>{
      tCircuit+=dt;
      // Les lumières figurent le trajet d'énergie dans le circuit fermé ; pas une visualisation des électrons à l'échelle.
      if(actif)points.forEach((p,k)=>{const q=(tCircuit*2+k*(chemin.length-1)/points.length)%(chemin.length-1),i=Math.floor(q),u=q-i;
        p.position.set(...chemin[i]).lerp(new THREE.Vector3(...chemin[i+1]),u);p.position.y+=.045;});
    };
  },
};
