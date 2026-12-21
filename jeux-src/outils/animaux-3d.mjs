// Générateur des 10 animaux 3D officiels de Renardeau (version 2).
// Copié tel quel depuis le projet Lovable du propriétaire de l'application
// (projet a400b76c-b486-44e9-9819-91cc9f5ab591, fichier animaux-3d-v2/gen-v2.mjs).
// Ne pas modifier les modèles ici sans l'accord du propriétaire.
//
// Régénérer (three.js de jeux-src/node_modules) :
//   cd jeux-src/outils && node animaux-3d.mjs && cp out-v2/*.glb ../../assets/3d/animaux/ && rm -r out-v2
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';

globalThis.FileReader = class {
  readAsArrayBuffer(b){ b.arrayBuffer().then(r=>{ this.result=r; this.onloadend&&this.onloadend(); }); }
  readAsDataURL(b){ b.arrayBuffer().then(r=>{ this.result='data:'+b.type+';base64,'+Buffer.from(r).toString('base64'); this.onloadend&&this.onloadend(); }); }
};

const SPH = new THREE.SphereGeometry(1, 32, 20);
const CONE = new THREE.ConeGeometry(1, 2, 28);
const CYL = new THREE.CylinderGeometry(1, 1, 2, 28);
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
function grp(name, p=[0,0,0], parent){ const g=new THREE.Group(); g.name=name; g.position.set(...p); parent&&parent.add(g); return g; }

const PIVOT = 0.55;
// rig: root > Corps (pivot at PIVOT) > inner (shifted -PIVOT) ; Tete group inside inner
function rig(name, headPos){
  const root = grp(name); const corps = grp('Corps',[0,PIVOT,0],root); const inner = grp('Interieur',[0,-PIVOT,0],corps);
  const tete = grp('Tete', headPos, inner);
  return { root, corps, inner, tete };
}
// big cute face on a head group; z = front surface distance
function face(tete, { z=0.36, y=0.04, dx=0.17, size=0.115, cheek='#ff8fa8', cheekY=-0.1, cheekX=0.27, cheekZ }={}){
  for (const sx of [-1,1]) {
    const eye=grp(sx<0?'OeilG':'OeilD',[sx*dx,y,z],tete);
    sph('#fffdf8',[0,0,0],[size*1.1,size*1.28,size*0.72],eye,null,0.25);
    sph('#704333',[0,-0.006,size*0.44],[size*0.75,size*0.93,size*0.43],eye,null,0.2);
    sph('#201b30',[0,-0.003,size*0.7],[size*0.57,size*0.76,size*0.24],eye,null,0.2);
    sph('#ffffff',[-size*0.23,size*0.35,size*0.88],size*0.24,eye,null,0.15);
    sph('#ffffff',[size*0.25,-size*0.3,size*0.9],size*0.1,eye,null,0.15);
    sph('#473040',[sx*dx,y+size*1.62,z-0.025],[size*0.58,0.017,0.018],tete,[0,0,-sx*0.16]);
    if (cheek) sph(cheek,[sx*cheekX,y+cheekY,(cheekZ??z-0.06)],[0.085,0.047,0.033],tete);
  }
}
function smile(tete,y,z,w=0.07){
  const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w,y+0.018,z),new THREE.Vector3(0,y-w*0.65,z+0.012),new THREE.Vector3(w,y+0.018,z));
  mesh(new THREE.TubeGeometry(curve,16,0.009,6,false),'#4a263b',[0,0,0],1,[0,0,0],tete);
}
function feet(inner, color, pts, s=[0.13,0.08,0.17]){ pts.forEach(p=>sph(color,p,s,inner)); }

const animals = {};

animals.souris = () => { const C='#a98bff', L='#e9e0ff', P='#ff9ec4';
  const R = rig('Souris',[0,0.98,0.06]);
  sph(C,[0,0.45,0],[0.44,0.45,0.4],R.inner); sph(L,[0,0.42,0.12],[0.32,0.34,0.31],R.inner);
  sph(C,[0,0,0],[0.44,0.4,0.4],R.tete);
  face(R.tete,{z:0.33,cheek:P});
  sph(P,[0,-0.07,0.41],[0.05,0.04,0.04],R.tete); smile(R.tete,-0.16,0.36,0.05);
  mesh(new THREE.BoxGeometry(0.05,0.05,0.02),'#ffffff',[0,-0.2,0.36],[1,1,1],[0,0,0],R.tete);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.3,0.3,0],R.tete);
    sph(C,[sx*0.08,0.1,0],[0.24,0.24,0.07],g); sph(P,[sx*0.08,0.1,0.04],[0.16,0.16,0.04],g); }
  for (const sx of [-1,1]) sph(C,[sx*0.4,0.5,0.1],[0.1,0.16,0.1],R.inner,[0,0,sx*0.5]);
  feet(R.inner,P,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]);
  const q=grp('Queue',[0,0.25,-0.36],R.inner);
  mesh(new THREE.TorusGeometry(0.28,0.035,10,24,Math.PI*1.1),P,[0,0.2,-0.2],[1,1,1],[0,Math.PI/2,-0.4],q);
  return R; };

function bird(name, C, L, beak, opts={}) {
  const { s=1, comb=false, tuft=false, flat=false } = opts;
  const R = rig(name,[0,0.9*s+ (s<1?0.08:0),0.1]);
  sph(C,[0,0.46,0],[0.46*s,0.44*s,0.46*s],R.inner); sph(L,[0,0.4,0.13*s],[0.33*s,0.3*s,0.35*s],R.inner);
  const hr = s<1?0.36:0.34;
  sph(C,[0,0,0],[hr,hr*0.95,hr*0.95],R.tete);
  face(R.tete,{z:hr*0.82,dx:hr*0.46,size:hr*0.3,cheekX:hr*0.72,cheekY:-0.09});
  if (flat) { sph(beak,[0,-0.08,hr+0.06],[0.15,0.045,0.14],R.tete); sph(beak,[0,-0.12,hr+0.03],[0.12,0.035,0.11],R.tete); }
  else cone(beak,[0,-0.07,hr+0.03],[0.075,0.07,0.075],R.tete,[Math.PI/2,0,0]);
  if (comb) { [[0,0.36,0.1,0.09],[0,0.4,0,0.1],[0,0.36,-0.1,0.08]].forEach(([x,y,z,r])=>sph('#ff3b4e',[x,y,z],[r*0.7,r,r],R.tete)); sph('#ff3b4e',[0,-0.2,hr*0.8],[0.05,0.08,0.045],R.tete); }
  if (tuft) { [[-0.05,0.36,0],[0.04,0.4,0],[0.1,0.35,0]].forEach(p=>sph(C,p,[0.045,0.09,0.045],R.tete,[0,0,-p[0]*4])); }
  for (const [n,sx] of [['AileG',-1],['AileD',1]]) { const g=grp(n,[sx*0.4*s,0.56,0],R.inner); sph(C,[sx*0.06,-0.1,0],[0.11*s,0.24*s,0.2*s],g,[0,0,sx*0.25]); }
  const q=grp('Queue',[0,0.5,-0.38*s],R.inner);
  if (name==='Poule') [-0.35,0,0.35].forEach(a=>sph(C,[Math.sin(a)*0.12,0.14,-0.08],[0.07,0.2,0.07],q,[-0.7,0,-a]));
  else sph(C,[0,0.06,-0.06],[0.09*s,0.13*s,0.09*s],q,[-0.8,0,0]);
  feet(R.inner,beak,[[-0.17,0.05,0.12],[0.17,0.05,0.12]],[0.12,0.05,0.16]);
  return R; }
animals.poule = () => bird('Poule','#ff7a45','#ffd9a8','#ffc21a',{comb:true});
animals.poussin = () => bird('Poussin','#ffd426','#fff0a0','#ff8a1f',{s:0.78,tuft:true});
animals.canard = () => bird('Canard','#2fc6dc','#c8f4f8','#ff9a1f',{flat:true,tuft:true});

animals.mouton = () => { const W='#fff3dc', F='#5a4a7a';
  const R = rig('Mouton',[0,0.95,0.14]);
  sph(W,[0,0.48,0],[0.46,0.42,0.42],R.inner,null,0.9);
  const bumps=[]; for(let i=0;i<10;i++){const a=i/10*Math.PI*2; bumps.push([Math.cos(a)*0.38,0.48+Math.sin(a)*0.3,0.05]); bumps.push([Math.cos(a+0.3)*0.34,0.48+Math.sin(a+0.3)*0.26,-0.22]); bumps.push([Math.cos(a+0.15)*0.3,0.48+Math.sin(a+0.15)*0.24,0.26]);}
  bumps.forEach(p=>sph(W,p,0.15,R.inner,null,0.9));
  sph(F,[0,0,0.02],[0.32,0.31,0.3],R.tete);
  [[-0.16,0.26,0],[0,0.31,0.02],[0.16,0.26,0],[-0.08,0.24,0.14],[0.08,0.24,0.14]].forEach(p=>sph(W,p,0.13,R.tete,null,0.9));
  face(R.tete,{z:0.29,dx:0.14,size:0.1,y:0.02,cheekX:0.22,cheekY:-0.1});
  sph('#ffb3c7',[0,-0.1,0.31],[0.045,0.03,0.03],R.tete); smile(R.tete,-0.17,0.28,0.045);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.3,0.08,0],R.tete); sph(F,[sx*0.1,-0.03,0],[0.14,0.06,0.08],g,[0,0,-sx*0.35]); }
  [[-0.22,0.1,0.18],[0.22,0.1,0.18],[-0.22,0.1,-0.18],[0.22,0.1,-0.18]].forEach(p=>cyl(F,p,[0.065,0.1,0.065],R.inner));
  const q=grp('Queue',[0,0.5,-0.42],R.inner); sph(W,[0,0,-0.04],0.12,q,null,0.9);
  return R; };

animals.cochon = () => { const C='#ff8fb5', D='#ff5f93';
  const R = rig('Cochon',[0,0.95,0.1]);
  sph(C,[0,0.46,0],[0.5,0.46,0.46],R.inner);
  sph(C,[0,0,0],[0.42,0.38,0.38],R.tete);
  face(R.tete,{z:0.32,y:0.08,dx:0.18,cheek:D,cheekY:-0.12,cheekX:0.29});
  cyl(D,[0,-0.08,0.38],[0.13,0.05,0.1],R.tete,[Math.PI/2,0,0]);
  for (const sx of [-1,1]) sph('#b8336a',[sx*0.05,-0.08,0.435],[0.025,0.035,0.012],R.tete);
  smile(R.tete,-0.23,0.33,0.05);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.25,0.28,0.02],R.tete); cone(D,[sx*0.04,0.08,0],[0.12,0.13,0.06],g,[0.35,0,-sx*0.45]); }
  for (const sx of [-1,1]) sph(C,[sx*0.44,0.48,0.12],[0.1,0.15,0.1],R.inner,[0,0,sx*0.5]);
  feet(R.inner,D,[[-0.22,0.07,0.12],[0.22,0.07,0.12]],[0.13,0.08,0.15]);
  const q=grp('Queue',[0,0.5,-0.44],R.inner); mesh(new THREE.TorusGeometry(0.07,0.028,10,24,Math.PI*1.7),D,[0,0.04,-0.05],[1,1,1],[0,Math.PI/2,0],q);
  return R; };

animals.tortue = () => { const C='#5fe07a', S='#17a35a', S2='#0f7f47';
  const R = rig('Tortue',[0,0.62,0.42]);
  sph(S,[0,0.42,-0.05],[0.52,0.4,0.5],R.inner);
  sph('#ffe58a',[0,0.3,-0.05],[0.5,0.16,0.48],R.inner);
  [[0,0.8,-0.05],[0.27,0.68,0.12],[-0.27,0.68,0.12],[0.27,0.68,-0.24],[-0.27,0.68,-0.24],[0,0.7,-0.36],[0,0.7,0.24]].forEach(p=>sph(S2,p,[0.11,0.04,0.11],R.inner,[p[2]*-1.2+0.05,0,-p[0]*1.6]));
  sph(C,[0,0,0],[0.3,0.29,0.28],R.tete);
  face(R.tete,{z:0.24,dx:0.14,size:0.1,y:0.05,cheekX:0.21,cheekY:-0.1});
  smile(R.tete,-0.12,0.265,0.06);
  sph(C,[0,-0.14,-0.2],[0.14,0.14,0.2],R.tete);
  for (const [n,sx,z] of [['AileG',-1,0.26],['AileD',1,0.26]]) { const g=grp(n,[sx*0.42,0.22,z],R.inner); sph(C,[sx*0.1,-0.06,0.04],[0.16,0.09,0.12],g,[0,-sx*0.5,0]); }
  for (const sx of [-1,1]) sph(C,[sx*0.44,0.12,-0.32],[0.14,0.09,0.12],R.inner);
  const q=grp('Queue',[0,0.22,-0.52],R.inner); cone(C,[0,0,-0.06],[0.06,0.09,0.06],q,[-Math.PI/2,0,0]);
  return R; };

function cat(name, C, L, opts){ // wolf / lion
  const R = rig(name,[0,0.97,0.08]);
  sph(C,[0,0.45,0],[0.44,0.45,0.4],R.inner); sph(L,[0,0.4,0.13],[0.31,0.33,0.3],R.inner);
  if (opts.mane) for(let i=0;i<12;i++){const a=i/12*Math.PI*2; sph(opts.mane,[Math.cos(a)*0.4,Math.sin(a)*0.38+0.02,-0.06],[0.17,0.17,0.15],R.tete);}
  sph(C,[0,0,0],[0.42,0.39,0.38],R.tete);
  face(R.tete,{z:0.31,y:0.08,dx:0.17});
  sph(L,[0,-0.1,0.33],[0.19,0.13,0.13],R.tete);
  sph('#2a2238',[0,-0.05,0.46],[0.055,0.04,0.035],R.tete); smile(R.tete,-0.15,0.445,0.05);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.25,0.28,0],R.tete);
    if (opts.pointy) { cone(C,[sx*0.03,0.12,0],[0.11,0.16,0.07],g,[0,0,-sx*0.25]); cone(L,[sx*0.03,0.1,0.035],[0.065,0.1,0.04],g,[0,0,-sx*0.25]); }
    else { sph(C,[sx*0.06,0.08,0.04],[0.12,0.12,0.06],g); sph(L,[sx*0.06,0.08,0.075],[0.07,0.07,0.04],g); } }
  for (const sx of [-1,1]) sph(C,[sx*0.4,0.5,0.1],[0.1,0.16,0.1],R.inner,[0,0,sx*0.5]);
  feet(R.inner,L,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]);
  const q=grp('Queue',[0,0.3,-0.36],R.inner);
  if (opts.pointy) { sph(C,[0,0.14,-0.14],[0.11,0.24,0.11],q,[-0.9,0,0]); sph(L,[0,0.3,-0.3],[0.07,0.1,0.07],q,[-0.9,0,0]); }
  else { cyl(C,[0,0.12,-0.14],[0.03,0.2,0.03],q,[-0.9,0,0]); sph(opts.mane,[0,0.27,-0.31],0.09,q); }
  return R; }
animals.loup = () => cat('Loup','#5b7bff','#eaf0ff',{pointy:true});
animals.lion = () => cat('Lion','#ffb629','#fff0c2',{mane:'#ff7a1a'});

animals.vache = () => { const W='#ffffff', B='#2b2b3a', P='#ffa3c0';
  const R = rig('Vache',[0,0.97,0.08]);
  sph(W,[0,0.45,0],[0.46,0.45,0.42],R.inner);
  [[0.3,0.6,0.2,0.15],[-0.33,0.4,0.1,0.13],[0.1,0.5,-0.36,0.16],[-0.2,0.72,-0.15,0.12]].forEach(([x,y,z,r])=>sph(B,[x,y,z],[r,r,r*0.6],R.inner));
  sph(W,[0,0,0],[0.41,0.38,0.37],R.tete);
  sph(B,[0.26,0.2,0.16],[0.15,0.15,0.1],R.tete);
  face(R.tete,{z:0.31,y:0.09,dx:0.17,cheek:null});
  sph(P,[0,-0.13,0.3],[0.25,0.15,0.15],R.tete);
  for (const sx of [-1,1]) sph('#d96a92',[sx*0.08,-0.11,0.445],[0.03,0.04,0.012],R.tete);
  smile(R.tete,-0.2,0.435,0.05);
  for (const sx of [-1,1]) cone('#ffe7a8',[sx*0.17,0.4,0],[0.05,0.09,0.05],R.tete,[0,0,-sx*0.35]);
  for (const [n,sx] of [['OreilleG',-1],['OreilleD',1]]) { const g=grp(n,[sx*0.36,0.2,0],R.tete); sph(W,[sx*0.1,0,0],[0.15,0.07,0.09],g,[0,0,sx*0.25]); sph(P,[sx*0.1,0,0.04],[0.09,0.04,0.06],g,[0,0,sx*0.25]); }
  for (const sx of [-1,1]) sph(W,[sx*0.42,0.5,0.1],[0.1,0.16,0.1],R.inner,[0,0,sx*0.5]);
  feet(R.inner,B,[[-0.2,0.07,0.12],[0.2,0.07,0.12]]);
  const q=grp('Queue',[0,0.35,-0.4],R.inner); cyl(W,[0,0.1,-0.1],[0.025,0.17,0.025],q,[-0.8,0,0]); sph(B,[0,0.22,-0.24],0.07,q);
  return R; };

// ---------- animations ----------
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
function wag(dur,n,amp,axis,sign=1){ const rt=[],r=[]; for(let i=0;i<=n*2;i++){ rt.push(dur*i/(n*2)); const v=(i%2?amp:-amp)*sign*(i===0||i===n*2?0:1); r.push(axis==='x'?[v,0,0]:axis==='y'?[0,v,0]:[0,0,v]); } return {rt,r}; }
function clips(R){
  const flap=(dur,n,amp)=>({ OreilleG:wag(dur,n,amp,'z',1), OreilleD:wag(dur,n,amp,'z',-1), AileG:wag(dur,n,amp*2.2,'z',-1), AileD:wag(dur,n,amp*2.2,'z',1) });
  return [
    clip('Coucou',2,{ Corps:{t:[0,0.5,1,1.5,2],body:[[0,1,1],[0,1.04,0.96],[0,1,1],[0,1.04,0.96],[0,1,1]]},
      Tete:{rt:[0,0.5,1,1.5,2],r:[[0,0,0],[0,0,9],[0,0,0],[0,0,-9],[0,0,0]]}, Queue:wag(2,4,18,'y'), ...flap(2,2,8) },R),
    clip('Saut',1,{ Corps:{t:[0,0.18,0.32,0.5,0.68,0.8,0.9,1],body:[[0,1,1],[0,1.18,0.76],[0.25,0.86,1.2],[0.6,0.96,1.05],[0.25,0.9,1.14],[0,1.2,0.74],[0,0.95,1.06],[0,1,1]]},
      Tete:{rt:[0,0.18,0.5,0.8,1],r:[[0,0,0],[10,0,0],[-12,0,0],[10,0,0],[0,0,0]]}, ...flap(1,2,22), Queue:wag(1,2,25,'x') },R),
    clip('Danse',2,{ Corps:{t:[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2],body:[[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1]],
        rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,15,13],[0,-15,-13],[0,15,13],[0,-15,-13],[0,0,0]]},
      Tete:{rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,0,-14],[0,0,14],[0,0,-14],[0,0,14],[0,0,0]]}, ...flap(2,4,20), Queue:wag(2,4,30,'y') },R),
    clip('Bravo',1.6,{ Corps:{t:[0,0.2,0.4,0.7,1,1.15,1.3,1.6],body:[[0,1,1],[0,1.2,0.72],[0.35,0.85,1.22],[0.75,0.95,1.06],[0.35,0.9,1.12],[0,1.22,0.72],[0,0.94,1.08],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.15],r:[[0,0,0],[0,90,0],[0,180,0],[0,270,0],[0,360,0],[0,360,0]]},
      Tete:{rt:[0,0.2,0.7,1.15,1.6],r:[[0,0,0],[12,0,0],[-18,0,0],[12,0,0],[0,0,0]]}, ...flap(1.6,4,26), Queue:wag(1.6,4,30,'y') },R),
    clip('Oups',1.2,{ Corps:{t:[0,0.15,0.6,1.2],body:[[0,1,1],[0,1.1,0.86],[0,1.06,0.92],[0,1,1]], rt:[0,0.12,0.26,0.4,0.54,0.68,0.85,1.2],r:[[0,0,0],[0,-18,0],[0,16,0],[0,-12,0],[0,9,0],[0,-5,0],[0,0,0],[0,0,0]]},
      Tete:{rt:[0,0.2,0.8,1.2],r:[[0,0,0],[16,0,6],[16,0,-6],[0,0,0]]}, OreilleG:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,22],[0,0,22],[0,0,0]]}, OreilleD:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,-22],[0,0,-22],[0,0,0]]} },R),
    clip('Roulade',1.4,{ Corps:{t:[0,0.2,0.4,0.7,1,1.12,1.25,1.4],body:[[0,1,1],[0,1.2,0.72],[0.4,0.9,1.15],[0.8,1,1],[0.4,0.95,1.08],[0,1.22,0.72],[0,0.95,1.06],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.12],r:[[0,0,0],[90,0,0],[180,0,0],[270,0,0],[360,0,0],[360,0,0]]}, ...flap(1.4,3,24) },R),
    clip('Gigote',1,{ Corps:{t:[0,0.25,0.5,0.75,1],body:[[0,1,1],[0,1.06,0.95],[0,0.96,1.05],[0,1.06,0.95],[0,1,1]], rt:[0,0.125,0.375,0.625,0.875,1],r:[[0,0,0],[0,0,8],[0,0,-8],[0,0,8],[0,0,-8],[0,0,0]]},
      Queue:wag(1,5,35,'y'), ...flap(1,5,18) },R),
  ];
}

fs.mkdirSync('out-v2',{recursive:true});
const exporter = new GLTFExporter();
for (const [key, build] of Object.entries(animals)) {
  const R = build();
  // Larger head, compact body; preserve species silhouette and limb pivots.
  R.tete.scale.setScalar(1.13);
  R.tete.position.y += 0.045;
  R.inner.children.filter(o=>o.isMesh && Math.abs(o.position.x)>0.38 && o.position.y>0.4).forEach(o=>{
    const n=o.position.x<0?'BrasG':'BrasD';
    const g=grp(n,o.position.toArray(),R.inner);o.position.set(0,0,0);g.attach(o);o.position.set(0,0,0);
  });
  // Small pads add tactile toy detail without props or backgrounds.
  if(['souris','cochon','loup','lion'].includes(key)) for(const sx of [-1,1]){
    sph('#ffb9ce',[sx*0.2,0.087,0.272],[0.046,0.022,0.009],R.inner);
  }
  R.root.userData={version:2,style:'jouet-cartoon',public:'enfants',units:'metres'};
  const anims = clips(R);
  const eyeScale=[1,1,1];
  const blink=(dur)=>({st:[0,dur*.4,dur*.43,dur*.47,dur*.5,dur],s:[eyeScale,eyeScale,[1,.08,1],[1,.08,1],eyeScale,eyeScale]});
  anims.push(clip('Repos',3.2,{
    Corps:{t:[0,.8,1.6,2.4,3.2],body:[[0,1,1],[0,1.015,.985],[0,1,1],[0,.985,1.015],[0,1,1]]},
    Tete:{rt:[0,.8,1.6,2.4,3.2],r:[[0,0,0],[0,3,2],[0,0,0],[0,-3,-2],[0,0,0]]},
    OeilG:blink(3.2),OeilD:blink(3.2),Queue:wag(3.2,2,10,'y')},R));
  anims.push(clip('ClinOeil',1.5,{
    OeilD:{st:[0,.3,.42,.9,1.1,1.5],s:[eyeScale,eyeScale,[1,.08,1],[1,.08,1],eyeScale,eyeScale]},
    Tete:{rt:[0,.3,.9,1.5],r:[[0,0,0],[0,-8,-12],[0,-8,-12],[0,0,0]]},
    BrasD:wag(1.5,2,35,'z',-1),AileD:wag(1.5,2,35,'z',-1)},R));
  anims.push(clip('FouRire',2.4,{
    Corps:{t:[0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4],body:[[0,1,1],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.03,1.03,.96],[0,1,1]]},
    Tete:wag(2.4,6,9,'x'),Queue:wag(2.4,6,28,'y'),
    BrasG:wag(2.4,6,18,'z'),BrasD:wag(2.4,6,18,'z',-1),
    OeilG:{st:[0,.3,2,2.4],s:[eyeScale,[1,.35,1],[1,.35,1],eyeScale]},
    OeilD:{st:[0,.3,2,2.4],s:[eyeScale,[1,.35,1],[1,.35,1],eyeScale]}},R));
  // Augment existing clips, retaining original names for compatibility.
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
  for(const a of anims) for(const track of a.tracks){
    const times=[],values=[],n=track.getValueSize(),interp=track.createInterpolant();
    for(let i=0;i<track.times.length-1;i++){
      const t0=track.times[i],t1=track.times[i+1],steps=Math.max(1,Math.ceil((t1-t0)*30));
      for(let j=0;j<steps;j++){
        const u=j/steps,e=u*u*(3-2*u);times.push(t0+(t1-t0)*u);
        values.push(...interp.evaluate(t0+(t1-t0)*e));
      }
    }
    times.push(track.times[track.times.length-1]);values.push(...track.values.slice(-n));
    track.times=new Float32Array(times);track.values=new Float32Array(values);
  }
  // Scale tracks are relative to the enlarged head and must not reset it.
  R.root.updateMatrixWorld(true);
  const scene = new THREE.Scene(); scene.name = R.root.name; scene.add(R.root);
  const buf = await new Promise((res,rej)=>exporter.parse(scene,res,rej,{binary:true,animations:anims}));
  fs.writeFileSync(`out-v2/${key}.glb`, Buffer.from(buf));
  console.log(key, (buf.byteLength/1024).toFixed(0)+' KB', anims.map(a=>a.name+':'+a.tracks.length).join(' '));
}
