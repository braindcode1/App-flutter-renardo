// Décors indépendants des dix ateliers musicaux. Matériaux et géométries locales ; aucun son ni mélodie supplémentaire.
// Accessoires statiques regroupés, sans toucher au moteur audio ou aux personnages.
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
function scena(api,base='#c7b9a2',trait='#8f785f',genre='bois'){
  const {THREE,scene}=api;
  const estrade=scene.children.find(o=>o.isMesh&&o.geometry?.type==='CylinderGeometry'&&Math.abs((o.geometry.parameters.radiusTop??0)-2.5)<.01);
  if(estrade)estrade.material=tex(api,base,trait,genre,3,3);
  const sol0=scene.children.find(o=>o.isMesh&&o.geometry?.parameters?.width===140);
  if(sol0)sol0.material=tex(api,base,trait,genre,18,18);
}
function rideau(d,x,z,haut,c1,c2){
 for(let i=0;i<5;i++)d.box(x+(i-2)*.15,haut/2,z,.17,haut,.22,i%2?c2:c1);
 d.box(x,haut+.05,z,.88,.12,.24,'#c7aa72');
}
function spots(d,y,z){
 for(let i=0;i<5;i++){const x=-2.6+i*1.3;d.cyl(x,y,z,.105,.23,'#43596a',[Math.PI/2,0,0]);d.sph(x,y,z+.13,.09,.09,.035,'#f3d9a1');}
}
export function decorKaraoke(api){
 ciel(api,'#66749b','#d5c6b3');scena(api,'#c2af8a','#8e795d');
 const d=lot(api,'Scène de la clairière');
 d.box(0,1.67,-3.3,7.8,3.35,.18,'#8ca6a3');
 for(const x of [-3.1,3.1]){rideau(d,x,-3.00,3.15,'#79648c','#8e75a0');arbre(d,x*1.25,-3.8,2.2);}
 d.box(0,3.25,-3.04,7.0,.22,.35,'#73658a');spots(d,3.08,-2.83);
 for(let i=0;i<9;i++){const x=-3+i*.75,y=2.76-.32*Math.sin(i*Math.PI/8);d.sph(x,y,-2.89,.064,.08,.056,i%2?'#ffe9b7':'#f3c26b');}
 d.flush();enseigne(api.THREE,api.scene,'KARAOKÉ DE LA FORÊT',0,2.68,-2.89,3.15,.42,'#66577f');
}
export function decorFabrique(api){
 // Le fond doit rester une Color : les histoires le modifient selon le lieu.
 const d=lot(api,'Atelier des histoires et chansons');
 d.box(0,1.65,-3.1,7.8,3.3,.14,'#dbc9b0');
 for(const x of [-2.7,2.7]){
   d.box(x,1.1,-2.9,1.15,2.1,.22,'#ac825b');
   for(let y=.4;y<2.1;y+=.48){d.box(x,y,-2.7,1.05,.065,.45,'#bc946b');for(let i=0;i<5;i++)d.box(x-.4+i*.2,y+.17,-2.68,.14,.27,.25,['#a7c7ba','#c8ae8a','#bc9ca5','#9dabc6'][i%4]);}
 }
 d.box(0,1.75,-2.95,2.65,1.35,.10,'#a78e63');d.box(0,1.75,-2.87,2.43,1.13,.065,'#f4e4c4');
 for(let i=0;i<4;i++)d.box(-.65+i*.42,1.62,-2.80,.25,.045,.02,'#ae9b7d');
 const g=d.flush();const plaque=enseigne(api.THREE,api.scene,'ATELIER DES ARTISTES',0,2.70,-2.83,3.2,.43,'#856d4f');g.add(plaque);return g;
}
export function decorBoucles(api){
 ciel(api,'#263957','#586c86');scena(api,'#718290','#3c5064','grain');
 const d=lot(api,'Studio de production');
 d.box(0,1.65,-3.0,7.6,3.3,.14,'#40556e');
 for(const x of [-2.65,2.65]){d.box(x,1.52,-2.76,.90,2.7,.28,'#233c55');for(let i=0;i<4;i++){d.box(x,.45+i*.58,-2.58,.72,.44,.07,'#4e7283');for(let j=0;j<4;j++)d.sph(x-.23+j*.15,.36+i*.58,-2.51,.045,.045,.035,['#e7b76b','#76c5ac','#8db2ca'][j%3]);}}
 d.box(0,1.23,-2.65,3.3,.40,.45,'#536e7e');
 for(let j=0;j<8;j++){const x=-1.42+j*.40;d.box(x,1.46,-2.41,.045,.23,.04,'#c6d6d3');d.box(x,1.38+(j%3)*.06,-2.37,.19,.055,.05,'#e1b572');}
 d.box(0,2.50,-2.83,3.35,.56,.11,'#293c55');spots(d,2.95,-2.72);
 d.flush();enseigne(api.THREE,api.scene,'STUDIO DES BOUCLES',0,2.50,-2.73,3.15,.43,'#476879');
}
export function decorPiano(api){
 ciel(api,'#4d526f','#c9bab0');scena(api,'#8e7358','#584937');
 const d=lot(api,'Salle du piano');
 d.box(0,1.75,-3.20,7.6,3.5,.15,'#9b8e9b');
 for(const x of [-3.0,3.0])rideau(d,x,-3.0,3.45,'#704f62','#815f75');
 d.box(0,3.30,-3.0,6.6,.18,.28,'#674b5a');spots(d,3.1,-2.8);
 // Silhouette d’un piano droit, uniquement décorative, derrière l’estrade.
 d.box(0,.82,-2.68,2.4,1.48,.72,'#544839');d.box(0,1.55,-2.69,2.55,.09,.78,'#6d5645');
 for(let i=0;i<8;i++)d.box(-1.04+i*.296,.85,-2.28,.27,.06,.36,'#eee4cf');
 for(const i of [1,2,4,5,6])d.box(-1.04+(i-.48)*.296,.9,-2.39,.14,.055,.19,'#29333a');
 d.flush();enseigne(api.THREE,api.scene,'PIANO MAGIQUE',0,2.62,-2.96,2.8,.42,'#795b66');
}
export function decorGuitare(api){
 ciel(api,'#455477','#d5a77e');scena(api,'#b39a75','#72593f');
 const d=lot(api,'Campement musical');
 for(let i=0;i<6;i++)arbre(d,(i%2?1:-1)*(2.65+(i%3)*.74),-3.1-(i%3)*.9,1.7+(i%3)*.27);
 for(let i=0;i<7;i++){const ang=i*Math.PI*2/7;d.sph(.12+.46*Math.cos(ang),.075,1.15+.46*Math.sin(ang),.14,.075,.11,'#a8a397');}
 for(const x of [-2.7,2.7]){d.box(x,.24,-1.3,.85,.45,.65,'#846041');d.box(x,.48,-1.3,.91,.08,.71,'#a67b52');}
 d.flush();enseigne(api.THREE,api.scene,'SOIRÉE AU FEU DE CAMP',0,2.6,-3.1,3.1,.42,'#886748');
}
export function decorFlute(api){
 ciel(api,'#92c4c0','#dae5bc');scena(api,'#aaba7c','#6a8e57','grain');
 const d=lot(api,'Bosquet de flûte');
 for(let i=0;i<8;i++)arbre(d,(i%2?1:-1)*(2.65+(i%3)*.63),-2.9-(i%4)*.68,1.6+(i%3)*.2);
 for(const x of [-2.7,2.7])for(let i=0;i<7;i++){const xx=x+.11*i,z=-2.23+(i%2)*.15,h=1.5+(i%3)*.28;d.cyl(xx,h/2,z,.035,h,'#8a9e60');for(let y=.4;y<h;y+=.35)d.cyl(xx,y,z,.052,.04,'#637e4c');}
 for(let i=0;i<6;i++)d.sph(-2.6+i*.85,.15,-2.0,.18,.15,.13,i%2?'#d3b392':'#bfae72');
 d.flush();enseigne(api.THREE,api.scene,'FLÛTE DES BOIS',0,2.75,-3.15,2.65,.42,'#607c50');
}
export function decorBatterie(api){
 ciel(api,'#46546a','#bcb7b5');scena(api,'#9b7370','#5b4e56','grain');
 const d=lot(api,'Salle des percussions');
 d.box(0,1.65,-3.15,7.5,3.3,.16,'#7f909c');
 for(let x=-3.0;x<3.1;x+=.5)for(let y=.45;y<2.8;y+=.47)d.box(x,y,-3.02,.37,.31,.05,(Math.round(x*2)+Math.round(y*2))%2?'#73818f':'#9ba9b0');
 const tambour=(x,y,z,r,h,c)=>{d.cyl(x,y,z,r,h,c);d.cyl(x,y+h/2,z,r+.045,.055,'#bfc4bc');d.cyl(x,y-h/2,z,r+.035,.05,'#657585');};
 tambour(-1.9,.45,-2.42,.45,.75,'#bf785a');tambour(1.9,.45,-2.42,.44,.73,'#697f94');
 for(const x of [-2.5,2.5]){d.cyl(x,.73,-2.33,.038,1.46,'#68747b');d.cyl(x,1.47,-2.33,.40,.06,'#d7b16b');}
 d.flush();enseigne(api.THREE,api.scene,'BATTERIE DU TONNERRE',0,2.85,-2.9,3.3,.44,'#704d51');
}
export function decorTimbre(api){
 ciel(api,'#9cbac7','#e4d7b9');scena(api,'#b6b8a5','#7f927f','grain');
 const d=lot(api,'Musée des timbres');
 d.box(0,1.65,-3.14,7.7,3.3,.15,'#c7d2cb');
 for(const x of [-2.65,2.65]){
   d.box(x,.6,-2.68,.95,1.2,.85,'#91a7a4');d.box(x,1.22,-2.68,1.03,.12,.93,'#6d8d90');
   for(let i=0;i<4;i++)d.cyl(x-.36+i*.24,1.54+i*.12,-2.66,.08,.44+i*.24,'#c7ad76');
 }
 d.box(0,1.9,-2.98,2.6,1.0,.10,'#688894');d.box(0,1.9,-2.91,2.4,.8,.075,'#e3dfc9');
 for(let i=0;i<11;i++){const x=-1+i*.20;d.box(x,1.9,-2.83,.07,.10+.34*Math.abs(Math.sin(i*1.5)),.025,'#91b0a7');}
 d.flush();enseigne(api.THREE,api.scene,'QUI FAIT CE SON ?',0,2.75,-2.93,2.8,.43,'#426d77');
}
export function decorMemorySons(api){
 ciel(api,'#b4bfc1','#ebdfc6');scena(api,'#ccb58c','#92734d');
 const d=lot(api,'Archives des sons');
 d.box(0,1.65,-3.14,7.7,3.3,.15,'#d4c8b7');
 for(const x of [-2.65,2.65]){
   d.box(x,1.35,-2.9,1.18,2.45,.21,'#967c63');
   for(let i=0;i<4;i++){d.box(x,.28+i*.54,-2.7,1.08,.42,.33,i%2?'#b8a99a':'#d0bfa5');d.box(x,.28+i*.54,-2.50,.25,.08,.04,'#8f7970');}
 }
 for(let i=0;i<6;i++){d.box(-1.0+i*.4,1.72,-2.85,.30,.34,.06,['#af99b3','#9dbab3','#d8be86'][i%3]);}
 d.flush();enseigne(api.THREE,api.scene,'ARCHIVES DES SONS',0,2.75,-2.9,3.0,.43,'#896d5b');
}
export function decorDictee(api){
 ciel(api,'#a7c0c5','#e8e1c7');scena(api,'#bfc0a7','#899487','grain');
 const d=lot(api,'Classe de rythmes');
 d.box(0,1.65,-3.15,7.6,3.3,.14,'#d6dcc8');
 d.box(0,1.82,-2.98,3.10,1.5,.12,'#617c72');d.box(0,1.82,-2.89,2.91,1.3,.07,'#274c4c');
 // Trois carrés de temps et baguettes génériques : aucun extrait musical.
 for(let i=0;i<3;i++){d.box(-.8+i*.8,1.84,-2.82,.64,.59,.045,'#a0b7a4');d.box(-.8+i*.8,1.84,-2.77,.57,.53,.025,'#355d5b');}
 for(const x of [-2.65,2.65]){d.box(x,1.3,-2.88,1.05,2.3,.15,'#b9bca1');for(let i=0;i<4;i++)d.box(x,.44+i*.47,-2.73,.85,.06,.22,'#9fa68c');}
 d.flush();enseigne(api.THREE,api.scene,'DICTÉE DE RYTHMES',0,2.85,-2.87,3.0,.43,'#547773');
}
