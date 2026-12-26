// Décors indépendants des dix jeux 116 à 125 : matériaux locaux, accessoires statiques instanciés.
// Ne modifie ni le moteur commun, ni les personnages ni les cibles de jeu.
import { textureSol, enseigne } from './decor-studio.js';

const C = { bois: '#9e7147', sombre: '#6f4a35', creme: '#f3e7d4', encre: '#34495c', laiton: '#d8a34d', vert: '#678b68', bleu: '#6a97ae' };
function lot(api, nom) {
  const { THREE, scene } = api;
  const groupe = new THREE.Group(); groupe.name = nom; scene.add(groupe);
  const geos = {
    box: new THREE.BoxGeometry(1,1,1),
    cyl: new THREE.CylinderGeometry(1,1,1,16),
    sphere: new THREE.SphereGeometry(1,14,10),
    cone: new THREE.ConeGeometry(1,1,8),
    ring: new THREE.TorusGeometry(1,.055,7,24),
  };
  const batches = new Map(), o = new THREE.Object3D();
  const add = (type,color,pos,scale,rot=[0,0,0]) => {
    const key = type+color;
    if (!batches.has(key)) batches.set(key,{type,color,ms:[]});
    o.position.set(...pos);o.scale.set(...scale);o.rotation.set(...rot);o.updateMatrix();
    batches.get(key).ms.push(o.matrix.clone());
  };
  const box=(x,y,z,w,h,d,c,rot)=>add('box',c,[x,y,z],[w,h,d],rot);
  const cyl=(x,y,z,r,h,c,rot)=>add('cyl',c,[x,y,z],[r,h,r],rot);
  const sph=(x,y,z,rx,ry,rz,c)=>add('sphere',c,[x,y,z],[rx,ry,rz]);
  const cone=(x,y,z,r,h,c,rot)=>add('cone',c,[x,y,z],[r,h,r],rot);
  const ring=(x,y,z,r,c,rot)=>add('ring',c,[x,y,z],[r,r,r],rot);
  const beam=(a,b,w,c)=>{
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);
    const mid=A.clone().add(B).multiplyScalar(.5);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
    const key='box'+c;if(!batches.has(key))batches.set(key,{type:'box',color:c,ms:[]});
    batches.get(key).ms.push(new THREE.Matrix4().compose(mid,q,new THREE.Vector3(w,v.length(),w)));
  };
  function flush() {
    for(const {type,color,ms} of batches.values()) {
      const m=new THREE.InstancedMesh(geos[type],new THREE.MeshLambertMaterial({color}),ms.length);
      ms.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;
      m.receiveShadow=true;m.computeBoundingSphere();groupe.add(m);
    }
    return groupe;
  }
  return {box,cyl,sph,cone,ring,beam,flush,groupe};
}
function tex(api,base,traits,genre='grain',rx=1,ry=1) {
  const t=textureSol(api.THREE,base,traits,genre);t.repeat.set(rx,ry);
  return new api.THREE.MeshLambertMaterial({map:t});
}
function sol(api,base,traits,genre='grain',y=-.012) {
  const {THREE,scene}=api;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(30,40),tex(api,base,traits,genre,10,14));
  m.rotation.x=-Math.PI/2;m.position.set(0,y,-5);m.receiveShadow=true;scene.add(m);return m;
}
function ciel(api,haut,bas) {
  const {THREE,scene}=api,c=document.createElement('canvas');c.width=128;c.height=256;
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,256);
  grad.addColorStop(0,haut);grad.addColorStop(1,bas);g.fillStyle=grad;g.fillRect(0,0,128,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;scene.fog=null;
}
function arbre(d,x,z,h=1.6){
  d.cyl(x,.36*h,z,.09*h,.72*h,C.sombre);
  for(const [dx,dy] of [[-.19,.82],[.19,.88],[0,1.08]])d.sph(x+dx*h,dy*h,z,.35*h,.40*h,.32*h,['#658950','#719a62','#83a96e'][Math.round((dy-.8)*7)%3]);
}
export function decorChamp(api){
  ciel(api,'#94c6d9','#e6e9bd');sol(api,'#8baa67','#638755','grain',.003);
  const d=lot(api,'Ferme et atelier des aliments');
  for(const x of [-4.3,4.3]){
    d.box(x,.45,-2.8,2.4,.9,1.3,'#c6af7c');d.box(x,.94,-2.8,2.5,.1,1.4,'#e1c498');
    for(let i=0;i<5;i++){d.box(x-.95+i*.47,.78,-2.11,.055,.65,.045,'#9b7952');}
    for(let i=0;i<3;i++){d.box(x-.68+i*.69,1.23,-2.8,.59,.48,.6,['#cdaf82','#9a7b50','#cda07a'][i]);}
  }
  d.box(-4,1.62,-4.8,3.8,3.24,2.2,'#b67c5d');d.cone(-4,3.77,-4.8,2.7,1.1,'#754c3b',[0,Math.PI/4,0]);
  d.box(-4,1.02,-3.67,1.05,2,.07,'#e5d7b6');d.box(-4,2.35,-3.66,1.6,.16,.08,'#e6ceac');
  for(const z of [-3.6,-5.2,-6.8])for(let i=0;i<6;i++)d.box(2.4+i*.48,.035,z, .22,.07,1.17,'#d7c17c');
  for(let i=0;i<8;i++){const x=2.7+i*.43,z=-5.4+(i%2)*.53;d.cyl(x,.19,z,.026,.38,'#567b48');d.sph(x,.42,z,.07,.17,.07,'#e6be65');}
  d.flush();enseigne(api.THREE,api.scene,'DU CHAMP À L’ASSIETTE',0,7.15,-.15,3.15,.42,'#607b41');
}
export function decorTheatre(api){
  ciel(api,'#334758','#87918d');sol(api,'#79614d','#483e37','bois',.003);
  const d=lot(api,'Scène du théâtre d’ombres');
  d.box(0,2.9,-4.3,12,5.8,.15,'#334653');
  for(const x of [-3.4,3.4])for(let i=0;i<5;i++)d.box(x+(i-2)*.19,2.55,-3.65,.18,5.1,.35,i%2?'#8a504e':'#703b40');
  d.box(0,4.9,-3.6,7.1,.35,.30,'#70423e');d.box(0,4.68,-3.54,7.08,.055,.08,'#d2ad63');
  for(const x of [-2.5,2.5]){d.cyl(x,.1,-1.7,.26,.18,'#ad8b58');d.cyl(x,1.07,-1.7,.055,2.0,'#846848');d.sph(x,2.09,-1.7,.16,.16,.16,'#dfbf7d');}
  for(let z=0;z<4;z+=.4){d.box(-.35,.032,z-.3,.38,.015,.045,'#b5a28a');}
  d.flush();enseigne(api.THREE,api.scene,'THÉÂTRE DES OMBRES',0,4.42,-3.51,3.35,.44,'#6c4a43');
}
export function decorMeteo(api){
  ciel(api,'#98c6db','#deead3');sol(api,'#92b879','#638d57','grain',.003);
  const d=lot(api,'Station météorologique de prairie');
  for(let i=0;i<10;i++){const x=-6.1+i*1.35;d.cyl(x,.42,-3.8,.065,.8,'#dfdfcd');if(i<9){d.box(x+.68,.3,-3.8,1.32,.08,.08,'#dfdfcd');d.box(x+.68,.64,-3.8,1.32,.08,.08,'#dfdfcd');}}
  for(const x of [-4.6,4.6]){arbre(d,x,-4.9,1.65);arbre(d,x*1.15,-6.1,2.1);}
  for(let i=0;i<5;i++){const x=-6+i*3,z=-8.5;d.cone(x,.76,z,2.8,2.4,'#a2b9a2');d.cone(x+.7,.4,z-1,2.7,1.75,'#b2c9b0');}
  d.box(-3.8,.89,-3.0,1.0,1.7,.65,'#d9d4bb');d.cone(-3.8,1.91,-3.0,.90,.42,'#9b7456',[0,Math.PI/4,0]);
  for(let i=0;i<5;i++)d.box(-3.8,.60+i*.20,-2.64,.8,.06,.045,'#a4a48f');
  for(let i=0;i<4;i++){const x=-5+i*3.1;for(let j=0;j<3;j++)d.sph(x+j*.5,4.6+i%2*.52,-7,.67,.29,.45,'#f3f4e3');}
  d.flush();
}
export function decorPlanetes(api){
  // Pas d'obstacles devant les orbites ; cadre d'observation et hublots en périphérie.
  const d=lot(api,'Poste d’observation spatial');
  for(const x of [-3.6,3.6]){
    d.box(x,-.4,-1.8,.16,7.7,.12,'#384a69');
    for(let i=0;i<7;i++)d.box(x,-3.4+i*1.1,-1.7,.23,.06,.07,'#7596ad');
  }
  d.box(0,-4.15,-1.8,7.1,.15,.12,'#384a69');
  for(let i=0;i<11;i++)d.box(-3.2+i*.64,-4.15,-1.68,.22,.07,.045,i%3?'#8eaeca':'#d7aa69');
  d.flush();
}
export function decorVolcan(api){
  const d=lot(api,'Zone volcanologique et poste refuge');
  // Bornes de refuge et chemin, sans simuler une route réelle ni gêner le questionnaire.
  for(let i=0;i<8;i++){const x=-3.6+i*.85;d.cyl(x,.17,3.65,.045,.30,'#827c64');d.sph(x,.33,3.65,.075,.075,.075,'#e2cb91');}
  for(let i=0;i<6;i++)d.box(-2.2+i*.32,.025,2.9+(i%2)*.22,.19,.015,.36,'#d9bf8d');
  for(let i=0;i<7;i++){const x=-5.1+i*1.7;d.sph(x,.13,-.7-(i%3)*.65,.30,.15,.21,['#736b66','#a08f78','#8f745f'][i%3]);}
  const x=3.45,z=.35;d.box(x,.63,z,.82,1.2,.72,'#e4d7b9');d.cone(x,1.45,z,.73,.45,'#985f4b',[0,Math.PI/4,0]);
  d.box(x,.5,z+.375,.28,.8,.04,'#5e6f67');d.box(x,.97,z+.38,.55,.16,.04,'#bfac79');
  d.flush();
}
export function decorFouille(api,solMesh){
  ciel(api,'#acd0df','#e3c9a0');sol(api,'#d5bb94','#ac9374','grain',-.012);solMesh.material=tex(api,'#dfc299','#967e62','grain',3,3);
  const d=lot(api,'Chantier de paléontologie');
  for(let i=0;i<5;i++){d.cone(-6.0+i*3.1,.4,-6.8,2.4,1.3+(i%3)*.26,'#baa180');}
  // Tente de terrain au loin : bâche et mât, hors de la zone à brosser.
  d.box(-3.2,.46,-3.65,1.3,.04,1.35,'#c29d71');d.cone(-3.2,1.02,-3.65,.92,1.1,'#b98b59',[0,Math.PI/4,0]);d.cyl(-3.2,.65,-3.65,.035,1.3,'#93734e');
  for(let i=0;i<8;i++){const x=-3.7+(i%4)*2.45,z=-2.4+Math.floor(i/4)*4.7;d.cyl(x,.22,z,.047,.42,'#826845');d.sph(x,.41,z,.075,.05,.075,'#d8ad65');}
  for(const x of [-2.9,2.9]){
    d.box(x,.33,-1.8,.75,.66,.72,'#a47c51');
    for(let i=0;i<4;i++)d.box(x-.31+i*.21,.34,-1.42,.035,.61,.035,'#c5a77e');
    d.box(x,.69,-1.8,.82,.07,.78,'#bba180');
  }
  for(let i=0;i<12;i++){const x=(i%2?1:-1)*(2.2+(i%3)*.36),z=-.8+Math.floor(i/2)*.55;d.sph(x,.06,z,.13,.06,.10,i%3?'#bca98e':'#c7b393');}
  d.flush();
}
export function decorGym(api,estrade,mur){
  ciel(api,'#b9d1c6','#eee2c9');sol(api,'#cfae89','#8d6c4d','bois',.003);
  estrade.material=tex(api,'#dabb77','#b28a4b','bois',3,2);
  mur.material=tex(api,'#e1e4ce','#b5b69d','grain',3,2);
  const d=lot(api,'Salle de motricité');
  for(const x of [-2.7,2.7]){
    d.box(x,1.40,-2.22,.10,2.5,.10,'#8c6b4d');
    for(let i=0;i<7;i++)d.box(x,.35+i*.34,-2.14,.86,.06,.12,'#b38b62');
    d.box(x,2.73,-2.14,.88,.08,.10,'#8c6b4d');
    d.box(x,3.8,-2.17,.92,.72,.07,'#a4bdb4');d.box(x,3.8,-2.11,.75,.55,.045,'#d2e3d8');
  }
  for(let i=0;i<4;i++)d.box(-2.8+i*1.87,.02,2.9,1.76,.035,.18,['#a4b6a4','#b8c5a3'][i%2]);
  d.flush();enseigne(api.THREE,api.scene,'SALLE DE MOTRICITÉ',0,4.55,-2.12,3,.43,'#42645c');
}
export function decorOeil(api){
  ciel(api,'#94b6c4','#d8e0ce');sol(api,'#aabdbd','#6d8b91','grain',.003);
  const d=lot(api,'Laboratoire de vision');
  d.box(0,2.45,-2.9,9,4.9,.16,'#c0d5d3');
  for(const x of [-2.6,2.6]){
    d.box(x,2.55,-2.72,.92,3.55,.18,'#668b95');
    for(let i=0;i<5;i++){d.box(x,1.05+i*.61,-2.58,.65,.35,.045,i%2?'#e1e4cf':'#91b6b5');d.box(x-.20,1.05+i*.61,-2.53,.1,.09,.04,'#e4b85e');}
  }
  for(let i=0;i<9;i++)d.box(-2.0+i*.50,.023,2.9,.36,.025,.17,i%3?'#d7dcce':'#6da4b2');
  d.flush();enseigne(api.THREE,api.scene,'LABO VISION',0,5.55,-2.73,2.45,.42,'#426c79');
}
export function decorSources(api){
  ciel(api,'#b8c4cb','#f1e4cb');sol(api,'#c7b59d','#927957','bois',.003);
  const d=lot(api,'Bibliothèque du détective');
  d.box(0,2.5,-4.2,12,5,.16,'#d4d7c2');
  for(const x of [-4.1,4.1]){
    d.box(x,2.39,-3.98,1.6,3.75,.28,'#a18162');
    for(let y=.8;y<4.2;y+=.72){
      d.box(x,y,-3.72,1.52,.07,.53,'#a68561');
      for(let i=0;i<7;i++)d.box(x-.63+i*.21,y+.27,-3.66,.15,.47-(i%3)*.06,.25,['#a4beb4','#bed0c2','#debb89','#c69b81'][i%4]);
    }
  }
  d.box(0,3.3,-4.0,3.05,1.55,.10,'#729897');d.box(0,3.3,-3.93,2.83,1.33,.06,'#dce2d2');
  for(let i=0;i<3;i++){d.ring(-.8+i*.8,3.35,-3.86,.24,'#80928b',[0,0,0]);if(i<2)d.box(-.4+i*.8,3.35,-3.86,.36,.035,.03,'#a1a99c');}
  d.flush();
}
export function decorCoffre(api){
  ciel(api,'#afa4c0','#e6d9d9');sol(api,'#cbb7a7','#967d6a','bois',.003);
  const d=lot(api,'Atelier des secrets');
  d.box(0,2.65,-4.1,12,5.3,.14,'#ccc6da');
  for(const x of [-3.6,3.6]){
    d.box(x,1.72,-3.85,1.25,2.75,.20,'#9a8eb0');
    for(let y=.5;y<3;y+=.65){d.box(x,y,-3.71,1.02,.08,.36,'#b4a2bd');d.box(x,y+.27,-3.66,.92,.40,.25,'#d6c9d8');d.box(x,y+.27,-3.50,.25,.055,.045,'#a58a61');}
  }
  d.box(0,3.55,-3.84,2.0,1.20,.15,'#8b7ca7');d.box(0,3.55,-3.73,1.82,1.04,.08,'#e9dfd9');
  d.box(0,3.45,-3.66,.65,.55,.05,'#b58e50');d.ring(0,3.84,-3.64,.19,'#9f7d4d',[0,0,0]);d.cyl(0,3.48,-3.61,.045,.09,'#6c5964',[Math.PI/2,0,0]);
  d.flush();enseigne(api.THREE,api.scene,'MES SECRETS',0,4.57,-3.96,2.9,.46,'#775f8d');
}
