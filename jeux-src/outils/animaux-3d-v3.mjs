// Générateur des 8 animaux de la forêt, copié du dépôt renardeau-3d-co-op (animaux-3d-v3/gen-v3.mjs).
// Dans Renardeau, l'écureuil a ensuite été repeint en gris au ventre blanc (matériaux du GLB) : pas d'écureuil roux.
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';

// RENARDEAU — ANIMAUX DE LA FORÊT (version 3). Même principe que animaux-3d-v2/gen-v2.mjs.
globalThis.FileReader = class {
  readAsArrayBuffer(b){ b.arrayBuffer().then(r=>{ this.result=r; this.onloadend&&this.onloadend(); }); }
  readAsDataURL(b){ b.arrayBuffer().then(r=>{ this.result='data:'+b.type+';base64,'+Buffer.from(r).toString('base64'); this.onloadend&&this.onloadend(); }); }
};

const SPH = new THREE.SphereGeometry(1, 32, 20);
const CONE = new THREE.ConeGeometry(1, 2, 28);
const CYL = new THREE.CylinderGeometry(1, 1, 2, 28);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const mats = {};
const mat = (c, rough=0.38) => mats[c+rough] ||= Object.assign(new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: rough, metalness: 0 }), { name: 'mat_'+c.replace('#','') });
let uid = 0;
function mesh(geo, color, p=[0,0,0], s=[1,1,1], r=[0,0,0], parent, rough) {
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.name = 'm' + (uid++);
  m.position.set(...p); m.scale.set(...(typeof s==='number'?[s,s,s]:s)); m.rotation.set(...r);
  parent && parent.add(m); return m;
}
const sph=(c,p,s,par,r,rough)=>mesh(SPH,c,p,s,r||[0,0,0],par,rough);
const cone=(c,p,s,par,r)=>mesh(CONE,c,p,s,r||[0,0,0],par);
const cyl=(c,p,s,par,r)=>mesh(CYL,c,p,s,r||[0,0,0],par);
const box=(c,p,s,par,r)=>mesh(BOX,c,p,s,r||[0,0,0],par);
function grp(name, p=[0,0,0], parent){ const g=new THREE.Group(); g.name=name; g.position.set(...p); parent&&parent.add(g); return g; }
const named=(m,n)=>{ m.name=n; return m; };

const PIVOT = 0.55;
// rig: root > Corps (pivot at PIVOT) > Interieur (shifted -PIVOT) ; Tete group inside Interieur
function rig(name, headPos){
  const root = grp(name); const corps = grp('Corps',[0,PIVOT,0],root); const inner = grp('Interieur',[0,-PIVOT,0],corps);
  const tete = grp('Tete', headPos, inner);
  return { root, corps, inner, tete };
}
// big cute face on a head group; z = front surface distance
function face(tete, { z=0.36, y=0.04, dx=0.17, size=0.115, cheek='#ff8fa8', cheekY=-0.1, cheekX=0.27, cheekZ, browDz=0.025 }={}){
  for (const sx of [-1,1]) {
    const eye=grp(sx<0?'OeilG':'OeilD',[sx*dx,y,z],tete);
    sph('#fffdf8',[0,0,0],[size*1.1,size*1.28,size*0.72],eye,null,0.25);
    sph('#704333',[0,-0.006,size*0.44],[size*0.75,size*0.93,size*0.43],eye,null,0.2);
    sph('#201b30',[0,-0.003,size*0.7],[size*0.57,size*0.76,size*0.24],eye,null,0.2);
    sph('#ffffff',[-size*0.23,size*0.35,size*0.88],size*0.24,eye,null,0.15);
    sph('#ffffff',[size*0.25,-size*0.3,size*0.9],size*0.1,eye,null,0.15);
    sph('#473040',[sx*dx,y+size*1.62,z-browDz],[size*0.58,0.017,0.018],tete,[0,0,-sx*0.16]);
    if (cheek) sph(cheek,[sx*cheekX,y+cheekY,(cheekZ??z-0.06)],[0.085,0.047,0.033],tete);
  }
}
function smile(tete,y,z,w=0.07){
  const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w,y+0.018,z),new THREE.Vector3(0,y-w*0.65,z+0.012),new THREE.Vector3(w,y+0.018,z));
  mesh(new THREE.TubeGeometry(curve,16,0.009,6,false),'#4a263b',[0,0,0],1,[0,0,0],tete);
}
function feet(inner, color, pts, s=[0.13,0.08,0.17]){ pts.forEach(p=>sph(color,p,s,inner)); }
// --- petits outils de la version 3 ---
// profondeur de la surface d'une tête ellipsoïdale au point (x, y)
const sz=(r,x,y)=>r[2]*Math.sqrt(Math.max(0,1-(x/r[0])**2-(y/r[1])**2));
function arms(R,C,{x=0.4,y=0.5,z=0.1,s=[0.1,0.16,0.1]}={}){
  for (const sx of [-1,1]) { const g=grp(sx<0?'BrasG':'BrasD',[sx*x,y,z],R.inner); sph(C,[0,0,0],s,g,[0,0,sx*0.5]); } }
function pads(R,z=0.272){ for(const sx of [-1,1]) sph('#ffb9ce',[sx*0.2,0.087,z],[0.046,0.022,0.009],R.inner); }
// piquant : cône planté le long d'une direction, base enfouie dans la coque
function spine(color,dir,radii,k,half,w,parent){
  const v=new THREE.Vector3(...dir).normalize();
  const m=cone(color,[v.x*radii[0]*k,v.y*radii[1]*k,v.z*radii[2]*k],[w,half,w],parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v); return m;
}
function spines(color,rings,radii,k,half,w,parent){
  for (const [phi,n,maxDeg] of rings) for (let i=0;i<n;i++){
    const th=(n===1?0:(-maxDeg+2*maxDeg*i/(n-1)))*Math.PI/180;
    spine(color,[Math.sin(phi)*Math.sin(th),Math.cos(phi),-Math.sin(phi)*Math.cos(th)],radii,k,half,w,parent);
  }
}

// ---------- animations : outils ----------
const qe=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')).toArray();
const d=a=>a*Math.PI/180;
function clip(name, dur, spec, R){
  const tracks=[]; const has=n=>!!R.root.getObjectByName(n);
  for (const [node, kf] of Object.entries(spec)) {
    if (!has(node)) continue;
    if (kf.t && kf.body) { // body: [jumpY, sx, sy] -> position+scale keeping feet on ground
      const pos=[],sc=[]; kf.body.forEach(([h,sx,sy])=>{ pos.push(0,PIVOT*sy+h,0); sc.push(sx,sy,sx); });
      tracks.push(new THREE.VectorKeyframeTrack(node+'.position',kf.t,pos), new THREE.VectorKeyframeTrack(node+'.scale',kf.t,sc));
    }
    if (kf.st) tracks.push(new THREE.VectorKeyframeTrack(node+'.scale',kf.st,kf.s.flat()));
    if (kf.rt) tracks.push(new THREE.QuaternionKeyframeTrack(node+'.quaternion',kf.rt,kf.r.flatMap(e=>qe(d(e[0]),d(e[1]),d(e[2])))));
  }
  return new THREE.AnimationClip(name,dur,tracks);
}
const ax=(axis,v)=>axis==='x'?[v,0,0]:axis==='y'?[0,v,0]:[0,0,v];
function wag(dur,n,amp,axis,sign=1){ const rt=[],r=[]; for(let i=0;i<=n*2;i++){ rt.push(dur*i/(n*2)); r.push(ax(axis,(i%2?amp:-amp)*sign*(i===0||i===n*2?0:1))); } return {rt,r}; }
// battement d'un seul côté (vers l'extérieur) : la pièce ne rentre jamais dans le corps
function wagUp(dur,n,amp,axis,sign=1,low=0.12){ const rt=[],r=[]; for(let i=0;i<=n*2;i++){ rt.push(dur*i/(n*2)); r.push(ax(axis,(i===0||i===n*2?0:(i%2?amp:amp*low))*sign)); } return {rt,r}; }
const rx=(t,v)=>({rt:t,r:v.map(a=>[a,0,0])});
const rz=(t,v)=>({rt:t,r:v.map(a=>[0,0,a])});
const sc=(t,v)=>({st:t,s:v.map(k=>[k,k,k])});
const E=[1,1,1];
const blink=(dur)=>({st:[0,dur*.4,dur*.43,dur*.47,dur*.5,dur],s:[E,E,[1,.08,1],[1,.08,1],E,E]});
// Les dix animations communes (mêmes noms et mêmes durées que la version 2).
function specs(){
  const flap=(dur,n,amp)=>({ OreilleG:wag(dur,n,amp,'z',1), OreilleD:wag(dur,n,amp,'z',-1), AileG:wag(dur,n,amp*2.2,'z',-1), AileD:wag(dur,n,amp*2.2,'z',1) });
  return {
    Coucou:[2,{ Corps:{t:[0,0.5,1,1.5,2],body:[[0,1,1],[0,1.04,0.96],[0,1,1],[0,1.04,0.96],[0,1,1]]},
      Tete:{rt:[0,0.5,1,1.5,2],r:[[0,0,0],[0,0,9],[0,0,0],[0,0,-9],[0,0,0]]}, Queue:wag(2,4,18,'y'), ...flap(2,2,8) }],
    Saut:[1,{ Corps:{t:[0,0.18,0.32,0.5,0.68,0.8,0.9,1],body:[[0,1,1],[0,1.18,0.76],[0.25,0.86,1.2],[0.6,0.96,1.05],[0.25,0.9,1.14],[0,1.2,0.74],[0,0.95,1.06],[0,1,1]]},
      Tete:{rt:[0,0.18,0.5,0.8,1],r:[[0,0,0],[10,0,0],[-12,0,0],[10,0,0],[0,0,0]]}, ...flap(1,2,22), Queue:wag(1,2,25,'x') }],
    Danse:[2,{ Corps:{t:[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2],body:[[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1]],
        rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,15,13],[0,-15,-13],[0,15,13],[0,-15,-13],[0,0,0]]},
      Tete:{rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,0,-14],[0,0,14],[0,0,-14],[0,0,14],[0,0,0]]}, ...flap(2,4,20), Queue:wag(2,4,30,'y') }],
    Bravo:[1.6,{ Corps:{t:[0,0.2,0.4,0.7,1,1.15,1.3,1.6],body:[[0,1,1],[0,1.2,0.72],[0.35,0.85,1.22],[0.75,0.95,1.06],[0.35,0.9,1.12],[0,1.22,0.72],[0,0.94,1.08],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.15],r:[[0,0,0],[0,90,0],[0,180,0],[0,270,0],[0,360,0],[0,360,0]]},
      Tete:{rt:[0,0.2,0.7,1.15,1.6],r:[[0,0,0],[12,0,0],[-18,0,0],[12,0,0],[0,0,0]]}, ...flap(1.6,4,26), Queue:wag(1.6,4,30,'y') }],
    Oups:[1.2,{ Corps:{t:[0,0.15,0.6,1.2],body:[[0,1,1],[0,1.1,0.86],[0,1.06,0.92],[0,1,1]], rt:[0,0.12,0.26,0.4,0.54,0.68,0.85,1.2],r:[[0,0,0],[0,-18,0],[0,16,0],[0,-12,0],[0,9,0],[0,-5,0],[0,0,0],[0,0,0]]},
      Tete:{rt:[0,0.2,0.8,1.2],r:[[0,0,0],[16,0,6],[16,0,-6],[0,0,0]]}, OreilleG:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,22],[0,0,22],[0,0,0]]}, OreilleD:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,-22],[0,0,-22],[0,0,0]]} }],
    Roulade:[1.4,{ Corps:{t:[0,0.2,0.4,0.7,1,1.12,1.25,1.4],body:[[0,1,1],[0,1.2,0.72],[0.4,0.9,1.15],[0.8,1,1],[0.4,0.95,1.08],[0,1.22,0.72],[0,0.95,1.06],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.12],r:[[0,0,0],[90,0,0],[180,0,0],[270,0,0],[360,0,0],[360,0,0]]}, ...flap(1.4,3,24) }],
    Gigote:[1,{ Corps:{t:[0,0.125,0.25,0.5,0.75,0.875,1],body:[[0,1,1],[0.05,1.03,0.97],[0.05,1.06,0.95],[0.05,0.96,1.05],[0.05,1.06,0.95],[0.05,1.02,0.98],[0,1,1]], // petit rebond : les pieds ne passent pas sous le sol quand il penche
        rt:[0,0.125,0.375,0.625,0.875,1],r:[[0,0,0],[0,0,8],[0,0,-8],[0,0,8],[0,0,-8],[0,0,0]]},
      Queue:wag(1,5,35,'y'), ...flap(1,5,18) }],
    Repos:[3.2,{ Corps:{t:[0,.8,1.6,2.4,3.2],body:[[0,1,1],[0,1.015,.985],[0,1,1],[0,.985,1.015],[0,1,1]]},
      Tete:{rt:[0,.8,1.6,2.4,3.2],r:[[0,0,0],[0,3,2],[0,0,0],[0,-3,-2],[0,0,0]]},
      OeilG:blink(3.2),OeilD:blink(3.2),Queue:wag(3.2,2,10,'y') }],
    ClinOeil:[1.5,{ OeilD:{st:[0,.3,.42,.9,1.1,1.5],s:[E,E,[1,.08,1],[1,.08,1],E,E]},
      Tete:{rt:[0,.3,.9,1.5],r:[[0,0,0],[0,-8,-12],[0,-8,-12],[0,0,0]]},
      BrasD:wag(1.5,2,35,'z',-1),AileD:wag(1.5,2,35,'z',-1) }],
    FouRire:[2.4,{ Corps:{t:[0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4],body:[[0,1,1],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.03,1.03,.96],[0,1,1]]},
      Tete:wag(2.4,6,9,'x'),Queue:wag(2.4,6,28,'y'),
      BrasG:wag(2.4,6,18,'z'),BrasD:wag(2.4,6,18,'z',-1),
      OeilG:{st:[0,.3,2,2.4],s:[E,[1,.35,1],[1,.35,1],E]},
      OeilD:{st:[0,.3,2,2.4],s:[E,[1,.35,1],[1,.35,1],E]} }],
  };
}

// ---------- les huit animaux de la forêt ----------
const animals = {};
const PINK='#ff9eb4';

animals.herisson = () => { const C='#dba264', L='#f8e2b8', D='#6b4226', H=[0.44,0.4,0.4];
  const R = rig('Herisson',[0,0.98,0.06]);
  named(sph(C,[0,0.45,0],[0.46,0.45,0.42],R.inner),'CorpsPrincipal'); sph(L,[0,0.42,0.13],[0.33,0.34,0.31],R.inner);
  sph(D,[0,0.5,-0.1],[0.475,0.46,0.42],R.inner,null,0.6);
  const pq=grp('Piquants',[0,0.5,-0.08],R.inner);
  spines(D,[[0.0,1,0],[0.32,4,75],[0.66,6,95],[1.0,8,95],[1.32,8,80],[1.64,8,78],[1.95,6,68]],[0.47,0.46,0.42],1.0,0.19,0.07,pq);
  named(sph(L,[0,0,0],H,R.tete),'TetePrincipale');
  sph(D,[0,0.05,-0.09],[0.44,0.385,0.37],R.tete,null,0.6);
  const pt=grp('PiquantsTete',[0,0.05,-0.09],R.tete);
  spines(D,[[0.0,1,0],[0.42,4,60],[0.85,5,70],[1.28,6,80],[1.7,5,60]],[0.44,0.385,0.37],0.98,0.15,0.06,pt);
  face(R.tete,{z:0.33,cheek:PINK,cheekZ:sz(H,0.27,-0.06)-0.012});
  cone(L,[0,-0.08,0.43],[0.13,0.12,0.13],R.tete,[Math.PI/2,0,0]);
  sph('#2a2238',[0,-0.08,0.545],[0.05,0.042,0.04],R.tete); smile(R.tete,-0.21,0.345,0.05);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.3,0.26,0.12],R.tete);
    sph(C,[sx*0.03,0.06,0],[0.1,0.1,0.05],g); sph(PINK,[sx*0.03,0.06,0.03],[0.06,0.06,0.03],g); }
  arms(R,C,{z:0.14}); feet(R.inner,C,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]); pads(R);
  const P=[0,.15,.3,.85,1.2];
  R.extra={
    Oups:{Piquants:sc(P,[1,1.34,1.26,1.26,1]),PiquantsTete:sc(P,[1,1.3,1.22,1.22,1])},
    Saut:{Piquants:sc([0,.18,.5,.8,1],[1,.94,1.14,.94,1]),PiquantsTete:sc([0,.18,.5,.8,1],[1,.95,1.12,.95,1])},
    FouRire:{Piquants:sc([0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4],[1,1.1,1,1.1,1,1.1,1,1.06,1])},
  };
  return R; };

animals.ecureuil = () => { const C='#e9823a', L='#fff0d4', D='#b9571f', H=[0.42,0.39,0.38];
  const R = rig('Ecureuil',[0,0.97,0.08]);
  named(sph(C,[0,0.45,0],[0.44,0.45,0.4],R.inner),'CorpsPrincipal'); sph(L,[0,0.4,0.13],[0.31,0.33,0.3],R.inner);
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  face(R.tete,{z:0.31,y:0.08,dx:0.17,cheek:PINK,cheekZ:sz(H,0.27,-0.02)-0.012});
  sph(L,[0,-0.1,0.3],[0.2,0.13,0.12],R.tete);
  sph('#5a3020',[0,-0.05,0.415],[0.048,0.036,0.03],R.tete); smile(R.tete,-0.14,0.416,0.045);
  box('#ffffff',[0,-0.2,0.385],[0.05,0.05,0.02],R.tete);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.24,0.29,0],R.tete);
    sph(C,[sx*0.03,0.1,0],[0.09,0.15,0.06],g); sph(L,[sx*0.03,0.09,0.035],[0.05,0.1,0.035],g);
    cone(D,[sx*0.03,0.28,0],[0.04,0.075,0.04],g); }
  arms(R,C); feet(R.inner,D,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]); pads(R);
  // grande queue en panache, en trois segments articulés qui remontent et se recourbent
  const q=grp('Queue',[0,0.28,-0.36],R.inner);
  sph(C,[0,0.25,-0.22],[0.22,0.34,0.22],q,[-0.5,0,0]);
  const q2=grp('Queue2',[0,0.5,-0.38],q); sph(C,[0,0.26,0],[0.27,0.38,0.25],q2); sph(C,[0,0,0.02],[0.23,0.22,0.22],q2);
  const q3=grp('Queue3',[0,0.5,0.02],q2); sph(C,[0,0.2,0.1],[0.24,0.26,0.23],q3); sph(C,[0,0.02,0.02],[0.25,0.22,0.23],q3); sph(L,[0,0.27,0.2],[0.15,0.15,0.14],q3);
  const ond=(du,n,a)=>({Queue2:wag(du,n,a,'z',1),Queue3:wag(du,n,a*1.4,'z',-1)});
  R.extra={
    Repos:{Queue:wag(3.2,2,6,'y'),...ond(3.2,2,7)}, Coucou:ond(2,4,12), Danse:ond(2,4,16), Bravo:ond(1.6,4,14), Gigote:ond(1,5,14), FouRire:ond(2.4,6,12),
    Saut:{Queue:rx([0,.18,.5,.8,1],[0,-8,-22,-6,0]),Queue3:rx([0,.18,.5,.8,1],[0,-10,-28,-8,0])},
    Oups:{Queue:rx([0,.2,.9,1.2],[0,-20,-20,0]),Queue3:rx([0,.2,.9,1.2],[0,-35,-35,0])},
  };
  return R; };

animals.chouette = () => { const C='#8e7c6c', L='#eadcc4', D='#6a594b', DISC='#f8eedb', BK='#ff9a1f', H=[0.44,0.4,0.4];
  const R = rig('Chouette',[0,0.94,0.08]);
  named(sph(C,[0,0.46,0],[0.46,0.46,0.44],R.inner),'CorpsPrincipal'); sph(L,[0,0.4,0.13],[0.34,0.33,0.34],R.inner);
  [[-0.11,0.47,0.452],[0.11,0.47,0.452],[0,0.36,0.462],[-0.17,0.33,0.42],[0.17,0.33,0.42]].forEach(p=>sph('#c2ad90',p,[0.05,0.032,0.02],R.inner));
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  for (const sx of [-1,1]) sph(DISC,[sx*0.19,0.04,0.27],[0.21,0.21,0.1],R.tete);
  face(R.tete,{z:0.36,dx:0.19,size:0.135,y:0.04,cheek:PINK,cheekX:0.34,cheekY:-0.17,cheekZ:sz(H,0.34,-0.13)-0.012,browDz:0.085});
  cone(BK,[0,-0.09,0.4],[0.06,0.07,0.06],R.tete,[Math.PI/2+0.45,0,0]);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.25,0.29,0],R.tete);
    cone(D,[sx*0.06,0.1,0],[0.075,0.15,0.05],g,[0,0,-sx*0.5]); }
  for (const [n,sx] of [['AileG',-1],['AileD',1]]) { const g=grp(n,[sx*0.43,0.62,0],R.inner);
    sph(D,[sx*0.04,-0.16,0],[0.1,0.27,0.22],g,[0,0,sx*0.2]); sph(C,[sx*0.07,-0.3,0.04],[0.07,0.15,0.13],g,[0,0,sx*0.2]); }
  const q=grp('Queue',[0,0.42,-0.4],R.inner);
  [-0.4,0,0.4].forEach(a=>sph(D,[Math.sin(a)*0.1,-0.02,-0.08],[0.07,0.05,0.16],q,[0.35,-a,0]));
  feet(R.inner,BK,[[-0.17,0.05,0.14],[0.17,0.05,0.14]],[0.12,0.05,0.16]);
  const W=(du,n,a)=>({AileG:wagUp(du,n,a,'z',-1),AileD:wagUp(du,n,a,'z',1)});
  R.extra={
    Coucou:{AileG:wagUp(2,2,14,'z',-1),AileD:wagUp(2,4,72,'z',1,0.6)}, Saut:W(1,2,65), Danse:W(2,4,45), Bravo:W(1.6,4,70),
    Roulade:W(1.4,3,40), Gigote:W(1,5,35), ClinOeil:{AileD:wagUp(1.5,2,50,'z',1)}, FouRire:W(2.4,6,28),
    Repos:{AileG:rz([0,2.2,2.4,2.6,3.2],[0,0,-10,0,0]),AileD:rz([0,2.2,2.4,2.6,3.2],[0,0,10,0,0])},
  };
  return R; };

animals.lapin = () => { const C='#cdbba4', L='#fcf4e8', P='#ffb0c4', H=[0.42,0.39,0.38];
  const R = rig('Lapin',[0,0.97,0.08]);
  named(sph(C,[0,0.45,0],[0.44,0.45,0.4],R.inner),'CorpsPrincipal'); sph(L,[0,0.4,0.13],[0.31,0.33,0.3],R.inner);
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  face(R.tete,{z:0.31,y:0.08,dx:0.17,cheek:P,cheekZ:sz(H,0.27,-0.02)-0.012});
  sph(L,[0,-0.1,0.31],[0.17,0.11,0.11],R.tete);
  sph(P,[0,-0.05,0.415],[0.045,0.034,0.03],R.tete); smile(R.tete,-0.125,0.416,0.04);
  for (const sx of [-1,1]) box('#ffffff',[sx*0.021,-0.2,0.378],[0.036,0.065,0.02],R.tete);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.17,0.33,-0.02],R.tete);
    sph(C,[sx*0.015,0.13,0],[0.085,0.17,0.05],g,[0,0,-sx*0.1]); sph(P,[sx*0.015,0.13,0.03],[0.05,0.12,0.03],g,[0,0,-sx*0.1]);
    const h=grp(n+'Haut',[sx*0.03,0.25,0],g);
    sph(C,[0,0.1,0],[0.08,0.15,0.048],h); sph(P,[0,0.09,0.028],[0.046,0.1,0.03],h); }
  arms(R,C); feet(R.inner,L,[[-0.2,0.07,0.13],[0.2,0.07,0.13]],[0.14,0.08,0.2]);
  const q=grp('Queue',[0,0.3,-0.38],R.inner); sph('#ffffff',[0,0,-0.06],0.12,q,null,0.9);
  const ears=(du,n,a)=>({OreilleG:wag(du,n,a,'z',1),OreilleD:wag(du,n,a,'z',1),OreilleGHaut:wag(du,n,a*1.2,'z',1),OreilleDHaut:wag(du,n,a*1.2,'z',1)});
  const T=[0,.18,.5,.8,1];
  R.extra={
    Coucou:ears(2,2,8), Danse:ears(2,4,12), Bravo:ears(1.6,4,10), Gigote:ears(1,5,10),
    FouRire:{OreilleG:wag(2.4,6,8,'x'),OreilleD:wag(2.4,6,8,'x'),OreilleGHaut:wag(2.4,6,12,'x'),OreilleDHaut:wag(2.4,6,12,'x')},
    Saut:{OreilleG:rx(T,[0,12,-25,14,0]),OreilleD:rx(T,[0,12,-25,14,0]),OreilleGHaut:rx(T,[0,10,-20,25,0]),OreilleDHaut:rx(T,[0,10,-20,25,0])},
    Oups:{OreilleG:rz([0,.2,.9,1.2],[0,25,25,0]),OreilleD:rz([0,.2,.9,1.2],[0,-25,-25,0]),OreilleGHaut:rz([0,.25,.9,1.2],[0,20,20,0]),OreilleDHaut:rx([0,.25,.9,1.2],[0,95,95,0])},
    ClinOeil:{OreilleDHaut:rx([0,.3,.45,.9,1.1,1.5],[0,0,85,85,0,0])},
    Repos:{OreilleGHaut:rz([0,2.0,2.12,2.24,2.36,3.2],[0,0,14,-6,0,0])},
    Roulade:{OreilleG:rx([0,.2,1.12,1.4],[0,-72,-72,0]),OreilleD:rx([0,.2,1.12,1.4],[0,-72,-72,0]),OreilleGHaut:rx([0,.2,1.12,1.4],[0,-15,-15,0]),OreilleDHaut:rx([0,.2,1.12,1.4],[0,-15,-15,0])},
  };
  return R; };

animals.castor = () => { const C='#7d4b2a', L='#cf9f6c', D='#4a2c1c', H=[0.42,0.39,0.38];
  const R = rig('Castor',[0,0.97,0.08]);
  named(sph(C,[0,0.45,0],[0.47,0.45,0.42],R.inner),'CorpsPrincipal'); sph(L,[0,0.4,0.13],[0.33,0.33,0.31],R.inner);
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  face(R.tete,{z:0.31,y:0.08,dx:0.17,cheek:PINK,cheekZ:sz(H,0.27,-0.02)-0.012});
  sph(L,[0,-0.1,0.32],[0.2,0.13,0.13],R.tete);
  sph('#2a1c18',[0,-0.04,0.44],[0.06,0.042,0.035],R.tete); smile(R.tete,-0.145,0.443,0.05);
  for (const sx of [-1,1]) box('#ffffff',[sx*0.026,-0.215,0.405],[0.046,0.085,0.022],R.tete);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.27,0.27,0],R.tete);
    sph(C,[sx*0.04,0.06,0.02],[0.09,0.09,0.05],g); sph(D,[sx*0.04,0.06,0.05],[0.05,0.05,0.03],g); }
  arms(R,C,{x:0.42,s:[0.09,0.14,0.09]}); feet(R.inner,D,[[-0.21,0.06,0.13],[0.21,0.06,0.13]],[0.15,0.06,0.19]);
  // grande queue plate ovale, posée à l'horizontale derrière lui
  const q=grp('Queue',[0,0.2,-0.38],R.inner);
  sph(D,[0,0,-0.22],[0.22,0.045,0.28],q,null,0.7); sph(D,[0,0.01,-0.02],[0.1,0.06,0.12],q,null,0.7);
  for (const z of [-0.12,-0.24,-0.36]) box('#6a4630',[0,0.042,z],[0.3-Math.abs(z+0.24)*0.6,0.012,0.018],q);
  R.extra={
    Saut:{Queue:rx([0,.18,.5,.8,1],[0,-8,30,-8,0])},
    Bravo:{Queue:rx([0,.2,.7,1.15,1.26,1.36,1.46,1.6],[0,-6,38,30,-19,26,-19,0])},
    FouRire:{Queue:rx([0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4],[0,18,-10,18,-10,18,-10,10,0])},
  };
  return R; };

animals.blaireau = () => { const C='#8f93a3', W='#ffffff', B='#2e2e3c', H=[0.42,0.39,0.38];
  const R = rig('Blaireau',[0,0.97,0.08]);
  named(sph(C,[0,0.45,0],[0.46,0.45,0.41],R.inner),'CorpsPrincipal'); sph(B,[0,0.4,0.13],[0.31,0.33,0.3],R.inner);
  named(sph(W,[0,0,0],H,R.tete),'TetePrincipale');
  for (const sx of [-1,1]) for (let a=-18;a<=210;a+=12) { // bandes noires sur les yeux : pastilles posées sur la tête
    const k=Math.sqrt(1-(0.17/H[0])**2), y=H[1]*k*Math.sin(d(a)), z=H[2]*k*Math.cos(d(a));
    const n=new THREE.Vector3(sx*0.17/H[0]**2,y/H[1]**2,z/H[2]**2).normalize();
    const m=sph(B,[sx*0.17-n.x*0.012,y-n.y*0.012,z-n.z*0.012],[0.125,0.125,0.03],R.tete);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n); }
  face(R.tete,{z:0.315,y:0.08,dx:0.17,cheek:PINK,cheekX:0.345,cheekZ:sz(H,0.345,-0.02)-0.012});
  sph(W,[0,-0.1,0.36],[0.17,0.13,0.2],R.tete);
  sph('#201b30',[0,-0.055,0.555],[0.06,0.045,0.04],R.tete); smile(R.tete,-0.165,0.527,0.045);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.29,0.27,0],R.tete);
    sph(B,[sx*0.04,0.06,0.02],[0.1,0.1,0.05],g); sph(W,[sx*0.04,0.1,0.03],[0.07,0.05,0.045],g); }
  arms(R,B); feet(R.inner,B,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]); pads(R);
  const q=grp('Queue',[0,0.3,-0.38],R.inner); sph(C,[0,0.03,-0.08],[0.1,0.1,0.15],q,[-0.4,0,0]); sph(W,[0,0.07,-0.18],[0.06,0.06,0.07],q);
  R.extra={ Repos:{Tete:{rt:[0,.8,1.6,2.0,2.2,2.4,3.2],r:[[0,0,0],[0,3,2],[0,0,0],[-5,0,0],[2,0,0],[-4,0,0],[0,0,0]]}} };
  return R; };

animals.ours = () => { const C='#ad7447', L='#f3dcb8', D='#7d4f2e', H=[0.43,0.4,0.39];
  const R = rig('Ours',[0,0.97,0.08]);
  named(sph(C,[0,0.45,0],[0.47,0.46,0.42],R.inner),'CorpsPrincipal'); sph(L,[0,0.4,0.13],[0.32,0.33,0.31],R.inner);
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  face(R.tete,{z:0.315,y:0.08,dx:0.17,cheek:PINK,cheekX:0.28,cheekZ:sz(H,0.28,-0.02)-0.012});
  sph(L,[0,-0.1,0.32],[0.18,0.13,0.13],R.tete);
  sph('#3a2418',[0,-0.045,0.44],[0.06,0.045,0.035],R.tete); smile(R.tete,-0.15,0.44,0.05);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.29,0.29,0],R.tete);
    sph(C,[sx*0.04,0.06,0],[0.13,0.13,0.07],g); sph(L,[sx*0.04,0.06,0.04],[0.075,0.075,0.04],g); }
  // bras articulés à l'épaule
  for (const sx of [-1,1]) { const g=grp(sx<0?'BrasG':'BrasD',[sx*0.43,0.62,0.08],R.inner);
    sph(C,[sx*0.07,-0.12,0],[0.1,0.17,0.1],g,[0,0,sx*0.5]); sph(L,[sx*0.125,-0.225,0.035],[0.05,0.05,0.04],g); }
  feet(R.inner,D,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]); pads(R);
  const q=grp('Queue',[0,0.3,-0.38],R.inner); sph(C,[0,0,-0.05],0.1,q);
  const A=(du,n,a)=>({BrasG:wagUp(du,n,a,'z',-1),BrasD:wagUp(du,n,a,'z',1)});
  R.extra={
    Coucou:{BrasD:rz([0,.3,.6,.9,1.2,1.5,2],[0,105,80,105,80,105,0]),BrasG:rz([0,1,2],[0,-8,0])},
    Bravo:{BrasD:rz([0,.2,.7,1.15,1.6],[0,20,100,20,0]),BrasG:rz([0,.2,.7,1.15,1.6],[0,-20,-100,-20,0])},
    Saut:A(1,2,60), Danse:A(2,4,45), Oups:A(1.2,1,30), Roulade:A(1.4,2,30), Gigote:A(1,5,30), FouRire:A(2.4,6,24),
    ClinOeil:{BrasD:rz([0,.3,.9,1.5],[0,70,70,0])},
  };
  return R; };

animals.faon = () => { const C='#cc8148', L='#fff3df', W='#ffffff', D='#5d3a26', H=[0.38,0.36,0.36];
  const R = rig('Faon',[0,1.0,0.2]);
  const BC=[0,0.58,-0.05], BR=[0.3,0.28,0.4];
  named(sph(C,BC,BR,R.inner),'CorpsPrincipal'); sph(L,[0,0.52,-0.03],[0.25,0.23,0.34],R.inner);
  sph(C,[0,0.78,0.16],[0.17,0.25,0.17],R.inner,[0.35,0,0]); sph(L,[0,0.68,0.265],[0.12,0.15,0.09],R.inner,[0.35,0,0]);
  // taches blanches sur le dos
  for (const [x,z] of [[-0.11,-0.22],[0.12,-0.28],[0,-0.1],[-0.17,-0.02],[0.16,-0.06],[0.05,-0.36],[-0.14,-0.34],[0.2,-0.2],[-0.21,-0.18]]) {
    const y=BC[1]+BR[1]*Math.sqrt(1-(x/BR[0])**2-((z-BC[2])/BR[2])**2);
    sph(W,[x,y-0.004,z],[0.042,0.016,0.042],R.inner,[(z-BC[2])*-0.9,0,-x*2.2]); }
  // quatre longues pattes fines et leurs sabots
  for (const [x,z] of [[-0.14,0.2],[0.14,0.2],[-0.14,-0.3],[0.14,-0.3]]) { cyl(C,[x,0.22,z],[0.045,0.21,0.045],R.inner); cyl(D,[x,0.04,z],[0.056,0.04,0.056],R.inner); }
  named(sph(C,[0,0,0],H,R.tete),'TetePrincipale');
  face(R.tete,{z:0.285,y:0.07,dx:0.16,size:0.11,cheek:PINK,cheekX:0.25,cheekZ:sz(H,0.25,-0.03)-0.012});
  sph(L,[0,-0.1,0.28],[0.16,0.12,0.16],R.tete);
  sph('#3a2418',[0,-0.05,0.432],[0.05,0.038,0.03],R.tete); smile(R.tete,-0.16,0.418,0.04);
  for (const x of [-0.07,0.07]) sph(W,[x,0.26,sz(H,x,0.26)-0.004],[0.03,0.03,0.012],R.tete,[-0.75,0,0]);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.29,0.2,-0.02],R.tete);
    sph(C,[sx*0.16,0.07,0],[0.2,0.09,0.05],g,[0,0,sx*0.4]); sph('#ffc9d4',[sx*0.16,0.07,0.03],[0.14,0.055,0.03],g,[0,0,sx*0.4]); }
  const q=grp('Queue',[0,0.68,-0.42],R.inner); sph(W,[0,0.02,-0.06],[0.075,0.09,0.09],q,[-0.5,0,0],0.9);
  R.extra={
    Repos:{OreilleD:rz([0,1.0,1.1,1.2,1.3,3.2],[0,0,-16,6,0,0]),Queue:wag(3.2,6,16,'y')},
    Coucou:{Queue:wag(2,8,24,'y')},
  };
  return R; };

// ---------- export ----------
fs.mkdirSync('out-v3',{recursive:true});
const exporter = new GLTFExporter();
for (const [key, build] of Object.entries(animals)) {
  const R = build();
  // Tête plus grande, comme pour la version 2.
  R.tete.scale.setScalar(1.13);
  R.tete.position.y += 0.045;
  R.root.userData={version:3,serie:'foret',style:'jouet-cartoon',public:'enfants',units:'metres'};
  const anims=[];
  for (const [name,[dur,spec]] of Object.entries(specs())) { Object.assign(spec, R.extra?.[name]||{}); anims.push(clip(name,dur,spec,R)); }
  // Les bras bougent dans toutes les animations sauf Repos (comme la version 2).
  for(const a of anims){
    if(a.name==='Repos')continue;
    for(const side of ['G','D']){
      const arm=R.root.getObjectByName('Bras'+side);
      if(arm && !a.tracks.some(t=>t.name==='Bras'+side+'.quaternion')){
        const extra=clip('temp',a.duration,{['Bras'+side]:wag(a.duration,a.name==='Coucou'?3:2,a.name==='Coucou'?40:22,'z',side==='G'?1:-1)},R);
        a.tracks.push(...extra.tracks);
      }
    }
  }
  // Rééchantillonnage à 30 images/s avec accélérations et ralentissements doux.
  for(const a of anims) for(const track of a.tracks){
    const times=[],values=[],n=track.getValueSize(),interp=track.createInterpolant();
    for(let i=0;i<track.times.length-1;i++){
      const t0=track.times[i],t1=track.times[i+1];
      // pose tenue (deux clés identiques) : inutile de la découper
      const held=Array.from({length:n},(_,k)=>track.values[i*n+k]===track.values[(i+1)*n+k]).every(Boolean);
      const steps=held?1:Math.max(1,Math.ceil((t1-t0)*30));
      for(let j=0;j<steps;j++){
        const u=j/steps,e=u*u*(3-2*u);times.push(t0+(t1-t0)*u);
        values.push(...interp.evaluate(t0+(t1-t0)*e));
      }
    }
    times.push(track.times[track.times.length-1]);values.push(...track.values.slice(-n));
    track.times=new Float32Array(times);track.values=new Float32Array(values);
  }
  R.root.updateMatrixWorld(true);
  const scene = new THREE.Scene(); scene.name = R.root.name; scene.add(R.root);
  const buf = await new Promise((res,rej)=>exporter.parse(scene,res,rej,{binary:true,animations:anims}));
  fs.writeFileSync(`out-v3/${key}.glb`, Buffer.from(buf));
  console.log(key, (buf.byteLength/1024).toFixed(0)+' KB', anims.map(a=>a.name+':'+a.tracks.length).join(' '));
}
