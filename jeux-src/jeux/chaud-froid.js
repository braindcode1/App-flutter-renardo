// Atelier chromatique : une tache, deux familles et deux vrais paniers d'artiste.
// Arts plastiques : la température d'une couleur est ici une convention de palette.
import { scenePlanches, partiePlanches, PLACE } from '../planches.js';

export const COULEURS = [
  { nom: 'rouge', hex: '#D7362B', chaude: true },
  { nom: 'orange', hex: '#F08A24', chaude: true },
  { nom: 'jaune', hex: '#F4C531', chaude: true },
  { nom: 'corail', hex: '#E85E50', chaude: true },
  { nom: 'bleu', hex: '#2D6FD6', chaude: false },
  { nom: 'vert', hex: '#2EA35B', chaude: false },
  { nom: 'bleu-violet', hex: '#6853C9', chaude: false },
  { nom: 'turquoise', hex: '#1FB3B3', chaude: false },
];
export const familleCouleur = c => c.chaude ? 0 : 1;
export const paletteEquilibree = melanger => melanger(COULEURS);

function tache(g, l, h, hex) {
  g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, l, h);
  g.strokeStyle = '#E5D6C1'; g.lineWidth = 2;
  for (let x = 14; x < l; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 14; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(l, y); g.stroke(); }
  g.fillStyle = hex; g.shadowColor = '#8A5A3360'; g.shadowBlur = 12; g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = i / 24 * Math.PI * 2, r = 130 + (i % 3) * 14 + (i % 5) * 6;
    const x = l / 2 + Math.cos(a) * r * 1.2, y = h / 2 + Math.sin(a) * r * .9;
    if (i === 0) g.moveTo(x,y); else g.lineTo(x,y);
  }
  g.fill(); g.shadowBlur = 0;
  for (let i = 0; i < 10; i++) {
    const a=i*2.4,r=145+i%3*18;
    g.beginPath();g.arc(l/2+Math.cos(a)*r*1.15,h/2+Math.sin(a)*r*.8,5+i%4,0,Math.PI*2);g.fill();
  }
}
export default {
  id:'chaud-froid',
  async creer(api) {
    const {THREE,scene}=api;
    const decor=scenePlanches(api,{fond:'#F6E7D7',herbe:'#E2C8A8'});
    // Atelier chromatique : deux fenêtres de verre coloré et une cimaise bois.
    const mettre=(w,h,d,x,y,z,c)=>{
      const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));
      o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o;
    };
    mettre(11,7,.13,0,3.8,-1.7,'#FFF2DD');
    mettre(11,.18,.12,0,1.05,-1.6,'#A66D45');
    for (const [x,couleurs] of [[-2.8,['#F7D46E','#F19B4C','#E76D53']],[2.8,['#9ED2E8','#678ECB','#8A79CB']]]) {
      mettre(1.48,3.75,.12,x,3.94,-1.54,'#8A5A33');
      couleurs.forEach((c,i)=>mettre(1.27,1.05,.05,x,2.77+i*1.17,-1.44,c));
      for(const yy of [3.36,4.52])mettre(1.43,.06,.12,x,yy,-1.36,'#FFF8EC');
      mettre(.06,3.6,.12,x,3.94,-1.33,'#FFF8EC');
    }
    const panier=(x,couleur)=>{
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.34,.26,.36,20,1,true),new THREE.MeshLambertMaterial({color:couleur,side:THREE.DoubleSide}));
      p.position.set(x,PLACE[1]+.18,PLACE[2]);scene.add(p);
      const fond=new THREE.Mesh(new THREE.CircleGeometry(.26,20),new THREE.MeshLambertMaterial({color:couleur}));
      fond.rotation.x=-Math.PI/2;fond.position.set(x,PLACE[1]+.01,PLACE[2]);scene.add(fond);
      const bord=new THREE.Mesh(new THREE.TorusGeometry(.34,.032,8,24),new THREE.MeshLambertMaterial({color:'#FFF8EC'}));
      bord.rotation.x=Math.PI/2;bord.position.set(x,PLACE[1]+.36,PLACE[2]);scene.add(bord);
      return p;
    };
    const paniers=[panier(PLACE[0]-.35,'#E8731A'),panier(PLACE[0]+.55,'#2864B7')];
    const label=(texte,couleur,x,z)=>{
      const c=document.createElement('canvas');c.width=320;c.height=100;
      const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
      const p=new THREE.Mesh(new THREE.PlaneGeometry(.76,.24),new THREE.MeshBasicMaterial({map:t}));
      p.position.set(x,PLACE[1]+.18,z);scene.add(p);
      const maj=n=>{g.fillStyle='#FFF8EC';g.fillRect(0,0,320,100);g.fillStyle=couleur;g.fillRect(0,0,320,8);
        g.fillStyle='#23324A';g.font='bold 42px sans-serif';g.textAlign='center';g.fillText(texte,160,50);
        g.font='bold 28px sans-serif';g.fillText(n+' / 4',160,84);t.needsUpdate=true;};
      maj(0);return maj;
    };
    const etiquettes=[label('☀ CHAUD','#E8731A',paniers[0].position.x,PLACE[2]+.35),label('❄ FROID','#2864B7',paniers[1].position.x,PLACE[2]+.35)];
    const comptes=[0,0];
    const lancer=async c=>{
      const k=familleCouleur(c);
      const boule=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),new THREE.MeshLambertMaterial({color:c.hex}));
      boule.position.set(0,3.4,1.6);scene.add(boule);
      const cible=paniers[k].position,dx=(comptes[k]%3-1)*.1;
      comptes[k]++;etiquettes[k](comptes[k]);
      void api.tween(boule.position,{x:cible.x+dx,z:cible.z},.7,'sortie');
      await api.tween(boule.position,{y:cible.y+.05+Math.floor(comptes[k]/3)*.08},.7,'rebond');
    };
    const manches=paletteEquilibree(api.melanger).map(c=>({
      question:'Le '+c.nom+' : couleur chaude ou froide ?',
      dire:'Regarde cette tache. Le '+c.nom+' est-il chaud ou froid dans notre palette ?',
      choix:['Couleur chaude','Couleur froide'],bon:familleCouleur(c),garderOrdre:true,
      explication:'Dans cette palette, le '+c.nom+(c.chaude?' évoque le feu et le soleil : c’est une couleur chaude.':' évoque l’eau, la glace ou la nuit : c’est une couleur froide.'),
      dessin(g,l,h){tache(g,l,h,c.hex);},
      async apres(){await lancer(c);}
    }));
    partiePlanches(api,{
      id:'chaud-froid',decor,manches,consigne:'Couleur',
      idee:'Les couleurs chaudes évoquent le soleil ; les couleurs froides, l’eau et la glace.',
      intro:'Bienvenue à l’atelier des couleurs ! Range les huit taches dans les deux paniers. Observe le compteur de chacun.',
      fin:(j,t)=>({phrase:j+' sur '+t+' ! Deux palettes de quatre couleurs.',dire:j+' sur '+t+' ! Dans notre palette, les couleurs chaudes évoquent le feu, les froides l’eau.'})
    });
    return ()=>{};
  }
};
