// Décors originaux des jeux 36–44 et 46. Un thème et des accessoires propres par jeu.
// Tous les motifs sont dessinés localement, sans aucun téléchargement réseau.
// Les accessoires statiques sont instanciés par matériau : peu d'appels de dessin en mobile.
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
export function eauStudio(api,base='#419ec0',r=3){
  const c=document.createElement('canvas');c.width=256;c.height=128;
  const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,128);
  for(let j=0;j<18;j++){
    g.strokeStyle=j%3?'rgba(230,250,255,.26)':'rgba(217,243,250,.50)';g.lineWidth=j%3?1:1.7;
    g.beginPath();for(let x=0;x<=256;x+=4){const y=j*7+Math.sin(x*.06+j*1.35)*2.1;if(x)g.lineTo(x,y);else g.moveTo(x,y);}g.stroke();
  }
  const t=new api.THREE.CanvasTexture(c);t.colorSpace=api.THREE.SRGBColorSpace;t.wrapS=t.wrapT=api.THREE.RepeatWrapping;t.repeat.set(r,r);
  return t;
}
export function decorMontgolfiere(api){
  ciel(api,'#82bce4','#ffe3b5');sol(api,'#8caf70','#466d52');
  const d=lot(api,'Vallée des ballons');
  for(let i=0;i<6;i++){
    const x=-13+i*5,z=-13-(i%2)*3;
    d.cone(x,.7,z,4.4,4+((i*3)%4),'#9ab59b');d.cone(x+1.4,1.3,z-3,3.8,4.8,'#b3c9b8');
  }
  for(let i=0;i<8;i++){
    const x=-9+i*2.35,z=-5-(i%3)*1.8;
    d.box(x,.02,z,2.1,.04,2.8,['#c8d79b','#dab67a','#9fbd7f','#d4ce86'][i%4]);
    if(i%2===0){d.box(x,.42,z-.7,.7,.8,.7,'#f1dfb8');d.cone(x,.98,z-.7,.6,.48,'#ae6848');}
  }
  for(let i=0;i<14;i++){
    const x=(i%2?1:-1)*(3.1+(i%3)*1.12),z=-5-((i*7)%7),y=2+i*.93;
    for(let j=0;j<3;j++)d.sph(x+j*.5,y+(j===1?.23:0),z,.68,.28+.06*j,.34,'#f5f8ee');
  }
  d.flush();
}
export function decorGare(api,k){
  ciel(api,'#91afb6','#ebdfc1');sol(api,'#b7b2a1','#79776b');
  const d=lot(api,'Gare des phrases');
  for(const x of [-1.25,1.2])d.box(x,.012,-5,1.5,.025,23,'#a49d90');
  d.box(0,1.5,-7.3,12,3,.32,'#d7c6a9');
  d.box(0,.15,-7.05,12,.3,.28,'#9b795a');
  for(let i=0;i<6;i++){
    const x=-4.5+i*1.8;
    d.box(x,1.75,-7.10,1.2,1.75,.12,'#805f48');d.box(x,1.80,-6.99,1.01,1.50,.08,'#a8c6c8');
    d.box(x,1.8,-6.92,.06,1.53,.1,'#eee0c2');d.box(x,1.8,-6.92,1.05,.07,.1,'#eee0c2');
  }
  for(const x of [-3.35,3.35]){
    for(const z of [-3.8,.4]){
      d.box(x,1.15,z,.17,2.3,.17,'#87694f');d.box(x,2.3,z,1.1,.16,2.8,'#d0b38b');
      d.box(x,2.31,z,.90,.12,2.75,'#657d83');d.box(x,.35,z+.45,.85,.1,.33,C.bois);
      for(const dx of [-.32,.32])d.box(x+dx,.18,z+.45,.08,.36,.1,C.sombre);
    }
  }
  d.cyl(-3.1,1.65,-4.8,.055,2.3,C.encre);d.box(-3.1,2.5,-4.8,.29,.78,.20,C.encre);
  d.sph(-3.1,2.69,-4.67,.09,.09,.05,'#e5b65b');d.sph(-3.1,2.35,-4.67,.09,.09,.05,'#679c75');
  d.flush();
  enseigne(api.THREE,api.scene,'GARE DES PHRASES',0,2.8,-7.10,3.3,.55,'#304b5e');
}
export function decorCuisine(api,mur,plan,dessus){
  ciel(api,'#eed3a5','#fff2dd');sol(api,'#d4c2a4','#8d775c','bois');
  mur.material=tex(api,'#eadfc7','#b8a88c','grain',3,2);
  plan.material=tex(api,'#b88e64','#815a39','bois',2,1);
  dessus.material=tex(api,'#efe8d6','#b9ac95','grain',3,2);
  const d=lot(api,'Cuisine du petit chef');
  // Faïence crème/sauge, joints fins; la zone des panneaux reste devant.
  for(let y=0;y<6;y++)for(let x=0;x<11;x++){
    d.box((x-5)*.51,.50+y*.51,-1.265,.48,.48,.021,(x+y)%5===0?'#b6c8b3':'#f3e8d1');
  }
  for(let i=0;i<4;i++){const x=-2.06+i*1.36;d.box(x,.40,1.47,1.29,.62,.06,'#ad8157');d.box(x,.62,1.53,.33,.06,.06,'#e6d3aa');}
  for(const x of [-3.2,3.2]){
    d.box(x,1.1,-.60,.55,2.1,.7,'#d6b995');
    d.box(x,1.75,-.22,.44,.62,.05,'#9eb39a');
    d.box(x,.55,-.22,.44,.62,.05,'#9eb39a');
    for(let y of [.60,1.82])d.box(x,y,-.15,.22,.055,.05,C.laiton);
    for(let i=0;i<3;i++){d.cyl(x,2.28+i*.02,-.58+i*.12,.10,.26,'#e9d8b8');}
  }
  d.box(0,6.65,-1.28,5.7,.15,.13,'#b18c60');d.flush();
  enseigne(api.THREE,api.scene,'RECIPES',0,6.25,-1.25,1.8,.42,'#577466');
}
export function decorEtang(api,eau){
  ciel(api,'#9ac7e3','#e5e6b9');sol(api,'#8dbb75','#537b50','grain',.003);
  const t=eauStudio(api,'#4ca5bc',4);eau.material=new api.THREE.MeshLambertMaterial({map:t});
  const d=lot(api,'Étang des syllabes');
  for(let i=0;i<22;i++){
    const ang=.2+i*Math.PI*2/22,x=.4+4.6*Math.cos(ang),z=2.4+3.0*Math.sin(ang);
    d.sph(x,.06,z,.27,.12,.17,i%3?'#acb19a':'#d0cabc');
    if(i%2===0){for(let j=0;j<3;j++){d.beam([x+.09*j,.04,z],[x+.07*j,.38+j*.07,z+.05*j],.032,'#668352');d.sph(x+.07*j,.40+j*.07,z+.05*j,.043,.08,.043,'#ac875b');}}
  }
  for(let i=0;i<9;i++)arbre(d,(i%2?1:-1)*(4.3+(i%3)*1.45),-3.5-i*.45,1.2+(i%4)*.26);
  for(let i=0;i<7;i++)for(const z of [.47,1.93])d.cyl(-3.0+i*.29,.374,z,.022,.015,'#c9b99a');
  d.flush();return t;
}
export function decorMarche(api){
  ciel(api,'#b0cbd2','#f6dfb6');sol(api,'#d9c7aa','#9f8c72','grain',.002);
  const d=lot(api,'Marché des mots');
  d.box(0,2.6,-4.5,12,5.2,.25,'#d6b48c');
  for(const x of [-4,-2,2,4]){
    d.box(x,2.3,-4.33,1.12,2.0,.07,'#8e775d');d.box(x,2.37,-4.27,.92,1.76,.055,'#b9d1c7');
    d.box(x,2.35,-4.21,.06,1.76,.07,'#eee0c2');d.box(x,2.35,-4.21,.93,.06,.07,'#eee0c2');
  }
  for(let i=0;i<9;i++)d.box(-2.50+i*.61,.37,-.301,.043,.7,.035,'#8f603b');
  for(let i=0;i<8;i++)d.box(-2.52+i*.72,3.49,-.07,.69,.15,.05,i%2?'#f2e5d1':'#c8795e');
  for(const x of [-3.35,3.35]){
    d.box(x,.55,-2.5,.9,1.0,.7,C.bois);d.box(x,1.07,-2.5,.95,.1,.79,'#c8a479');
    for(let i=0;i<3;i++)d.box(x-.28+.28*i,1.17,-2.5,.22,.18,.26,['#d9c8a3','#bfa37b','#789889'][i]);
  }
  d.flush();enseigne(api.THREE,api.scene,'MARCHÉ DES MOTS',0,3.85,.08,2.7,.42,'#784a34');
}
export function decorCollier(api){
  ciel(api,'#d0beaa','#f3e3d1');sol(api,'#cab092','#a18062','bois',.002);
  const d=lot(api,'Atelier des accords');
  for(const x of [-3.3,3.3]){
    d.box(x,2.9,-2.09,1.05,4.4,.09,'#c4a47f');
    for(let y=1.15;y<4.4;y+=.83){
      d.box(x,y,-1.98,1.0,.08,.55,'#a8794c');
      for(let j=0;j<3;j++){
        d.box(x-.31+j*.31,y+.13,-1.96,.26,.23,.33,['#a3b8b0','#d3ae79','#c7a2a4'][j]);d.box(x-.31+j*.31,y+.24,-1.96,.26,.035,.34,'#ebd6b0');
      }
    }
  }
  for(let i=0;i<7;i++){d.box(.1+i*.36,.76,.80,.33,.43,.09,'#ab7e51');d.box(.1+i*.36,.83,.86,.10,.045,.045,'#d8b774');}
  d.ring(-2.45,3.55,.05,.17,'#c8aa65',[0,0,0]);d.ring(2.45,3.55,.05,.17,'#c8aa65',[0,0,0]);
  d.cyl(1.95,1.12,-.6,.18,.1,'#ba9b69');d.cyl(1.95,1.31,-.6,.045,.42,'#a88850');d.cone(1.95,1.62,-.6,.31,.38,'#d8c299');
  d.flush();enseigne(api.THREE,api.scene,'ATELIER DES ACCORDS',0,7.10,-2.12,3.1,.48,'#826647');
}
export function decorGrue(api,quai){
  ciel(api,'#98b8ca','#e7e0c3');quai.material=tex(api,'#b5b4ac','#777c79','grain',6,2);
  const d=lot(api,'Chantier de grue');
  for(let i=0;i<17;i++)d.box(-5.3+i*.65,.605,1.75,.31,.015,.15,i%2?'#e4bf5b':'#59616a');
  for(let y=.9;y<5.0;y+=.60){
    d.beam([-2.28,y,-1.65],[-1.82,y+.60,-1.65],.055,'#b18b40');
    d.beam([-1.82,y,-1.65],[-2.28,y+.60,-1.65],.055,'#ddb65d');
  }
  for(let i=0;i<8;i++){
    const x=-2.1+i*.62;
    d.beam([x,5.16,-1.62],[x+.62,5.58,-1.62],.055,'#b38b46');
    d.beam([x,5.58,-1.62],[x+.62,5.16,-1.62],.055,'#cfab52');
  }
  for(const [x,z,c] of [[3.5,-3.0,'#72969d'],[4.4,-3.5,'#c07b5a'],[-4.0,-3.0,'#caa96b']]){
    d.box(x,1.1,z,1.4,1.0,.95,c);for(let i=0;i<5;i++)d.box(x-.56+i*.28,1.1,z+.491,.055,.95,.045,'#827d6a');
  }
  for(const x of [-3.9,3.9]){d.cyl(x,.76,1.65,.12,.32,C.encre);d.cyl(x,.93,1.65,.19,.09,C.laiton);}
  d.flush();
}
export function decorPorts(api,eau,ports){
  ciel(api,'#98c2d5','#f2e2c8');const t=eauStudio(api,'#4a91b5',12);eau.material=new api.THREE.MeshLambertMaterial({map:t});
  const d=lot(api,'Baie des compléments');
  for(let i=0;i<7;i++){d.sph(-2.8+i*.23,.18,-1.95+(i%3)*.20,.27,.17,.24,i%2?'#aab4ae':'#c3c0b3');}
  d.ring(-2.35,3.02,-1.75,.31,'#334d5d',[Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const t=i*Math.PI/4;d.beam([-2.35+.30*Math.cos(t),3.01,-1.75+.30*Math.sin(t)],[-2.35+.30*Math.cos(t),3.30,-1.75+.30*Math.sin(t)],.035,'#667b78');}
  d.ring(-2.35,3.29,-1.75,.31,'#334d5d',[Math.PI/2,0,0]);
  for(const port of ports){
    const x=port.g.position.x,z=port.g.position.z;
    for(let i=0;i<5;i++)d.box(x-.67+i*.33,.518,z,.30,.035,.82,C.bois);
    for(const dx of [-.65,.65]){d.cyl(x+dx,.67,z+.4,.065,.30,C.sombre);d.cyl(x+dx,.82,z+.4,.10,.06,C.laiton);}
    d.box(x,.30,z-.52,1.58,.59,.07,'#98a5aa');
  }
  for(const x of [-4,3.6]){
    d.box(x,.2,-6.7,2.1,.4,2.4,'#afb3a5');
    d.box(x,.93,-7.0,1.5,1.05,1.2,'#d9c5a1');d.cone(x,1.66,-7.0,1.12,.65,'#a26f54',[0,Math.PI/4,0]);
  }
  d.flush();return t;
}
export function decorSolides(api){
  ciel(api,'#bfd3d5','#e9dcc7');sol(api,'#c4c9c1','#7f9296','grain');
  const d=lot(api,'Musée des solides');
  d.box(0,3.1,-4.7,14,6.2,.21,'#cfdfd8');d.box(0,.25,-4.56,14,.5,.13,'#9fb5b0');
  for(let i=0;i<13;i++)d.box(-6+i,.021,0,.025,.02,16,'#a4b4ae');
  for(let i=0;i<14;i++)d.box(0,.022,-7+i,14,.02,.025,'#a4b4ae');
  for(const x of [-3.8,3.8]){
    d.box(x,2.8,-4.52,1.55,2.2,.14,'#5b7982');d.box(x,2.8,-4.43,1.35,1.98,.08,'#e6e2d1');
    // Diagrammes décoratifs de règle et quadrillage, sans donner la réponse.
    for(let i=0;i<6;i++){d.box(x-.52+i*.20,2.78,-4.36,.018,1.6,.018,'#b3bcb0');d.box(x,2.01+i*.30,-4.36,1.15,.018,.018,'#b3bcb0');}
  }
  for(const x of [-2.7,2.7]){d.cyl(x,2.95,-3.8,.12,5.9,'#b3c1b6');d.box(x,5.88,-3.8,.65,.16,.65,'#759390');}
  d.box(0,5.85,-3.8,5.9,.26,.38,'#91a7a5');
  d.flush();enseigne(api.THREE,api.scene,'MUSÉE DES SOLIDES',0,5.55,-4.45,3.4,.52,'#436772');
}
export function decorVivant(api){
  ciel(api,'#9fc8ba','#e3e5bf');sol(api,'#c8d0b2','#8eab90','grain');
  const d=lot(api,'Laboratoire du vivant');
  d.box(0,3.3,-6.7,15,6.6,.15,'#c8ddd0');
  for(let i=0;i<9;i++){d.box(-6+i*1.5,3.3,-6.58,.10,6.6,.12,'#e4e6d2');}
  for(const y of [1.7,3.4,5.1])d.box(0,y,-6.55,15,.10,.14,'#e4e6d2');
  for(const x of [-3.35,3.35]){
    d.box(x,.81,-3.2,1.15,.10,1.7,'#b09266');
    for(const z of [-3.8,-2.7])d.box(x,.39,z,.11,.80,.11,'#8a6c4a');
    for(let j=0;j<3;j++){d.cyl(x,.98,-3.82+j*.63,.18,.25,'#bda17e');d.sph(x,1.25,-3.82+j*.63,.30,.34,.25,'#769e69');}
  }
  // Rampe de lecture : arches et voyant, passage central dégagé.
  d.box(-.98,.93,-2.65,.16,1.84,.22,C.encre);d.box(.98,.93,-2.65,.16,1.84,.22,C.encre);
  d.box(0,1.84,-2.65,2.12,.22,.25,'#668d84');d.box(0,1.86,-2.49,.62,.10,.06,'#d7e6bf');
  d.flush();enseigne(api.THREE,api.scene,'OBSERVATOIRE DU VIVANT',0,4.8,-6.50,3.9,.54,'#426f65');
}
