// Générateur des 36 objets 3D animés officiels de Renardeau.
// Copié tel quel depuis le projet Lovable du propriétaire de l'application
// (projet a400b76c-b486-44e9-9819-91cc9f5ab591, fichier objets-3d/gen-objets.mjs).
// Seule adaptation : ce commentaire d'en-tête. Le code ci-dessous est identique à l'original (three.js de
// jeux-src/node_modules ; il n'écrit que dans le dossier out/ du répertoire courant).
// Ne pas modifier les modèles ici sans l'accord du propriétaire.
//
// Régénérer :
//   cd jeux-src/outils && node objets-3d.mjs && cp out/*.glb ../../assets/3d/objets-anim/ && rm -r out
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import fs from 'fs';

globalThis.FileReader = class {
  readAsArrayBuffer(b){ b.arrayBuffer().then(r=>{ this.result=r; this.onloadend&&this.onloadend(); }); }
  readAsDataURL(b){ b.arrayBuffer().then(r=>{ this.result='data:'+b.type+';base64,'+Buffer.from(r).toString('base64'); this.onloadend&&this.onloadend(); }); }
};

// ---------- briques de construction ----------
const SPH = new THREE.SphereGeometry(1, 28, 18);
const HEMI = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI*2, 0, Math.PI/2);
const CONE = new THREE.ConeGeometry(1, 2, 24);
const CYL = new THREE.CylinderGeometry(1, 1, 2, 24);
const mats = {};
const mat = (c, rough=0.4) => mats[c+rough] ||= Object.assign(new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: rough, metalness: 0 }), { name: 'mat_'+c.replace('#','') });
let uid = 0;
function mesh(geo, color, p=[0,0,0], s=[1,1,1], r=[0,0,0], parent, rough) {
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.name = 'm' + (uid++);
  m.position.set(...p); m.scale.set(...(typeof s==='number'?[s,s,s]:s)); m.rotation.set(...r);
  parent && parent.add(m); return m;
}
const sph=(c,p,s,par,r,rough)=>mesh(SPH,c,p,s,r||[0,0,0],par,rough);
const hemi=(c,p,s,par,r)=>mesh(HEMI,c,p,s,r||[0,0,0],par);
const cone=(c,p,s,par,r)=>mesh(CONE,c,p,s,r||[0,0,0],par);
const cyl=(c,p,s,par,r)=>mesh(CYL,c,p,s,r||[0,0,0],par);
const geoCache={};
const box=(c,p,[w,h,d],par,r,rad)=>mesh(geoCache[`b${w},${h},${d},${rad}`] ||= new RoundedBoxGeometry(w,h,d,2,rad??Math.min(w,h,d)*0.3),c,p,1,r||[0,0,0],par);
const cylT=(c,p,rt,rb,h,par,r)=>mesh(geoCache[`c${rt},${rb},${h}`] ||= new THREE.CylinderGeometry(rt,rb,h,28),c,p,1,r||[0,0,0],par);
const tor=(c,p,R,t,par,r,arc=Math.PI*2)=>mesh(geoCache[`t${R},${t},${arc}`] ||= new THREE.TorusGeometry(R,t,10,28,arc),c,p,1,r||[0,0,0],par);
function grp(name, p=[0,0,0], parent){ const g=new THREE.Group(); g.name=name; g.position.set(...p); parent&&parent.add(g); return g; }
const H=Math.PI/2;

const PIVOT = 0.55;
// rig : root > Corps (pivot PIVOT) > Interieur > Tete (pivot bas de l'objet) > Forme (coordonnées monde)
function rig(name, py=0.2){
  const root = grp(name); const corps = grp('Corps',[0,PIVOT,0],root); const inner = grp('Interieur',[0,-PIVOT,0],corps);
  const tete = grp('Tete',[0,py,0],inner); const f = grp('Forme',[0,-py,0],tete);
  return { root, corps, inner, tete, f, spins:[], wags:[] };
}
// visage mignon : grands yeux brillants, sourcils, joues, sourire
function face(par,{x=0,y,z,dx=0.15,size=0.095,cheek='#ff8fa8',flat=false,rx=0,ry=0,smileY,smileW,smileZ,brow=true}){
  const v=grp('Visage',[x,y,z],par); v.rotation.set(rx,ry,0);
  for (const sx of [-1,1]) {
    const eye=grp(sx<0?'OeilG':'OeilD',[sx*dx,0,0],v);
    sph('#fffdf8',[0,0,0],[size*1.1,size*1.28,size*0.72],eye,null,0.25);
    sph('#704333',[0,-0.006,size*0.44],[size*0.75,size*0.93,size*0.43],eye,null,0.2);
    sph('#201b30',[0,-0.003,size*0.7],[size*0.57,size*0.76,size*0.24],eye,null,0.2);
    sph('#ffffff',[-size*0.23,size*0.35,size*0.88],size*0.24,eye,null,0.15);
    sph('#ffffff',[size*0.25,-size*0.3,size*0.9],size*0.1,eye,null,0.15);
    if (brow) sph('#473040',[sx*dx,size*1.62,flat?0.012:-0.02],[size*0.58,0.017,0.018],v,[0,0,-sx*0.16]);
    if (cheek) sph(cheek,[sx*(dx+size*1.05),-size*1.05,flat?0.004:-0.04],[size*0.75,size*0.42,0.03],v);
  }
  const w=smileW??size*0.6, sy=smileY??-size*1.35, sz=smileZ??(flat?0.016:0.012);
  const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w,sy+0.018,sz),new THREE.Vector3(0,sy-w*0.65,sz+0.01),new THREE.Vector3(w,sy+0.018,sz));
  mesh(new THREE.TubeGeometry(curve,14,0.012,6,false),'#4a263b',[0,0,0],1,[0,0,0],v);
  return v;
}
function feet(R,color,dx=0.18,z=0.1,s=[0.11,0.07,0.15]){ for(const sx of [-1,1]) sph(color,[sx*dx,0.07,z],s,R.inner); }
function arms(R,color,x,y,z=0.05){ for(const [n,sx] of [['BrasG',-1],['BrasD',1]]){ const g=grp(n,[sx*x,y,z],R.f);
  sph(color,[sx*0.05,-0.08,0],[0.065,0.12,0.065],g,[0,0,sx*0.5]); sph(color,[sx*0.105,-0.17,0],0.07,g); } }
function leaf(c,p,par,r=[0,0,0],s=1){ return sph(c,p,[0.13*s,0.05*s,0.07*s],par,r); }

const objets = {};

// ================= NOURRITURE =================
objets.pain = () => { const C='#ffb347', D='#e8892b'; const R=rig('Pain'); const o=R.f;
  box(C,[0,0.4,0],[0.96,0.46,0.5],o,null,0.16); sph(D,[0,0.6,0],[0.5,0.3,0.27],o);
  [-0.27,0,0.27].forEach(x=>sph('#ffe7b3',[x,0.86,0.02],[0.035,0.03,0.17],o,[0,0.5,0]));
  sph('#ffe7b3',[0,0.4,0.2],[0.4,0.19,0.07],o);
  face(o,{y:0.42,z:0.265,dx:0.17,size:0.085,cheek:'#ff8f6b'}); arms(R,D,0.47,0.44); feet(R,D,0.24); return R; };

objets.banane = () => { const C='#ffd92e', B='#7a4a21'; const R=rig('Banane'); const o=R.f;
  const pts=[[-0.2,0.2],[0.1,0.33],[0.24,0.64],[0.12,0.96],[-0.18,1.12]].map(([x,y])=>new THREE.Vector3(x,y,0));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),28,0.175,14,false),C,[0,0,0],1,[0,0,0],o);
  sph(C,[-0.2,0.2,0],0.175,o); sph(C,[-0.18,1.12,0],0.175,o);
  sph(B,[-0.34,0.14,0],[0.07,0.06,0.06],o); const q=grp('Queue',[-0.3,1.18,0],o); cyl(B,[-0.06,0.05,0],[0.05,0.09,0.05],q,[0,0,0.9]);
  sph('#ffec80',[0.2,0.64,0.1],[0.08,0.3,0.1],o);
  face(o,{x:0.2,y:0.66,z:0.17,dx:0.085,size:0.07,cheek:'#ffa14a'}); arms(R,C,0.2,0.6); R.f.getObjectByName('BrasG').position.x=0.05; R.f.getObjectByName('BrasD').position.x=0.4;
  feet(R,B,0.14); R.inner.children.filter(m=>m.isMesh).forEach(m=>m.position.x-=0.12); return R; };

objets.orange = () => { const C='#ff8a1f'; const R=rig('Orange'); const o=R.f;
  sph(C,[0,0.58,0],[0.48,0.46,0.47],o); cyl('#6b4a2a',[0,1.05,0],[0.03,0.05,0.03],o);
  const q=grp('Queue',[0.02,1.04,0],o); leaf('#3fd16b',[0.13,0.04,0],q,[0,0,0.35],1.3);
  for(let i=0;i<9;i++){const a=i*2.4, y=0.3+0.07*i; sph('#ff9f3d',[Math.cos(a)*0.4,y,-Math.abs(Math.sin(a))*0.3],0.03,o);}
  face(o,{y:0.6,z:0.45,dx:0.16,size:0.1,cheek:'#ff5f5f'}); arms(R,C,0.47,0.6); feet(R,'#e06a00',0.2); return R; };

objets.citron = () => { const C='#ffe135'; const R=rig('Citron'); const o=R.f;
  sph(C,[0,0.56,0],[0.5,0.42,0.42],o);
  for(const sx of [-1,1]) sph(C,[sx*0.5,0.56,0],[0.11,0.1,0.1],o);
  const q=grp('Queue',[0,0.96,0],o); cyl('#6b8f2a',[0,0.03,0],[0.03,0.05,0.03],q); leaf('#52d65a',[0.14,0.07,0],q,[0,0,0.3],1.3);
  face(o,{y:0.58,z:0.4,dx:0.16,size:0.095,cheek:'#ffa14a'}); arms(R,C,0.43,0.52,0.12); feet(R,'#f0b400',0.2); return R; };

objets.fraise = () => { const C='#ff3b55'; const R=rig('Fraise'); const o=R.f;
  const prof=new THREE.SplineCurve([[0.001,0.13],[0.15,0.19],[0.31,0.42],[0.43,0.68],[0.42,0.86],[0.28,0.99],[0.001,1.02]].map(p=>new THREE.Vector2(...p))).getPoints(26);
  mesh(new THREE.LatheGeometry(prof,30),C,[0,0,0],1,[0,0,0],o);
  [[-0.3,0.85],[0.3,0.85],[0,0.93],[-0.33,0.5],[0.33,0.5],[-0.14,0.33],[0.14,0.33],[0,0.22]].forEach(([x,y])=>{ const r=prof.reduce((a,p)=>Math.abs(p.y-y)<Math.abs(a.y-y)?p:a).x; sph('#ffe066',[x,y,Math.sqrt(Math.max(0.001,r*r-x*x))],[0.022,0.032,0.015],o); });
  const q=grp('Queue',[0,1.0,0],o); for(let i=0;i<6;i++){const a=i/6*Math.PI*2; sph('#3fd16b',[Math.cos(a)*0.17,0.0,Math.sin(a)*0.17],[0.15,0.035,0.08],q,[0,-a,-0.3]);}
  cyl('#2fae55',[0,0.07,0],[0.03,0.08,0.03],q);
  face(o,{y:0.66,z:0.42,dx:0.15,size:0.095,cheek:'#ff9ec4'}); arms(R,C,0.42,0.72); feet(R,'#d81e3f',0.14,0.08); return R; };

objets.melon = () => { const C='#8be04e', D='#3fae3a'; const R=rig('Melon'); const o=R.f;
  sph(C,[0,0.57,0],[0.5,0.47,0.5],o);
  [35,70,110,145].forEach(a=>sph(D,[0,0.57,0],[0.035,0.475,0.505],o,[0,a*Math.PI/180,0]));
  const q=grp('Queue',[0,1.03,0],o); cyl('#8a6a3a',[0,0.04,0],[0.035,0.06,0.035],q); tor('#8a6a3a',[0.06,0.1,0],0.06,0.018,q,[0,0,0],Math.PI);
  face(o,{y:0.58,z:0.475,dx:0.14,size:0.095,cheek:'#ff8fa8'}); arms(R,C,0.48,0.58); feet(R,D,0.2); return R; };

objets.chocolat = () => { const C='#8a4b2a', W='#ff4d6d'; const R=rig('Chocolat'); const o=R.f;
  box(C,[0,0.66,0],[0.7,0.98,0.16],o,null,0.06);
  for(const x of [-0.17,0.17]) for(const y of [0.78,1.0]) box('#a25f38',[x,y,0.075],[0.29,0.19,0.06],o,null,0.025);
  box(W,[0,0.4,0],[0.75,0.5,0.21],o,null,0.05); box('#ffe066',[0,0.67,0],[0.74,0.06,0.2],o,null,0.02);
  face(o,{y:0.42,z:0.108,dx:0.14,size:0.085,flat:true,cheek:'#ffd0d8'}); arms(R,W,0.38,0.44,0.02); feet(R,C,0.17,0.04); return R; };

// ================= MAISON ET ÉCOLE =================
objets.lit = () => { const C='#4da3ff', D='#2f7fe0'; const R=rig('Lit'); const o=R.f;
  box(C,[0,0.3,0],[1.02,0.32,0.62],o,null,0.08); box('#ffffff',[0,0.5,0],[0.9,0.14,0.56],o,null,0.06);
  box(D,[-0.52,0.52,0],[0.12,0.74,0.66],o,null,0.05); box(D,[0.52,0.4,0],[0.1,0.5,0.66],o,null,0.045);
  sph('#fff7e0',[-0.3,0.6,0],[0.14,0.07,0.21],o); box('#ff8fb5',[0.18,0.53,0],[0.56,0.16,0.6],o,null,0.07);
  box('#ffc2d6',[-0.06,0.56,0],[0.1,0.13,0.61],o,null,0.05);
  for(const x of [-0.46,0.46]) for(const z of [-0.24,0.24]) cyl(D,[x,0.09,z],[0.055,0.09,0.055],o);
  face(o,{y:0.31,z:0.315,dx:0.13,size:0.075,flat:true}); return R; };

objets.tasse = () => { const C='#ff5d8f'; const R=rig('Tasse'); const o=R.f;
  cylT(C,[0,0.5,0],0.4,0.31,0.72,o); tor('#ffffff',[0,0.86,0],0.39,0.035,o,[H,0,0]); cyl('#7a3b1e',[0,0.862,0],[0.37,0.012,0.37],o);
  tor(C,[0.4,0.52,0],0.17,0.052,o,[0,0,0]);
  const q=grp('Queue',[0,0.95,0],o); [[-0.1,0.06,0.06],[0.02,0.17,0.075],[0.1,0.05,0.05]].forEach(([x,y,r])=>sph('#ffffff',[x,y,0],r,q,null,0.8));
  face(o,{y:0.52,z:0.355,dx:0.14,size:0.09,rx:-0.12,cheek:'#ffd0de'}); feet(R,'#e03e72',0.16); return R; };

objets.table = () => { const C='#ff9f1c', D='#e07a00'; const R=rig('Table'); const o=R.f;
  box(C,[0,0.74,0],[1.04,0.3,0.7],o,null,0.1);
  for(const x of [-0.4,0.4]) for(const z of [-0.24,0.24]) { cyl(D,[x,0.33,z],[0.06,0.31,0.06],o); sph(D,[x,0.05,z],[0.085,0.05,0.085],o); }
  face(o,{y:0.75,z:0.352,dx:0.14,size:0.075,flat:true,cheek:'#ff6b6b'}); return R; };

objets.cle = () => { const C='#ffc21a', D='#e69a00'; const R=rig('Cle'); const o=R.f;
  sph(C,[0,0.9,0],[0.33,0.31,0.12],o); tor(D,[0,1.24,0],0.07,0.028,o);
  cyl(C,[0,0.42,0],[0.075,0.3,0.075],o); sph(C,[0,0.13,0],0.075,o);
  box(C,[0.13,0.24,0],[0.2,0.1,0.09],o,null,0.03); box(C,[0.11,0.4,0],[0.15,0.09,0.09],o,null,0.03);
  face(o,{y:0.92,z:0.115,dx:0.12,size:0.08,cheek:'#ff8a4a'}); arms(R,C,0.31,0.88); return R; };

objets['sac-a-dos'] = () => { const C='#ff5a5f', D='#d93a4a'; const R=rig('SacADos'); const o=R.f;
  box(C,[0,0.6,0],[0.74,0.9,0.42],o,null,0.17); box(D,[0,0.36,0.2],[0.52,0.34,0.14],o,null,0.06);
  box('#ffd426',[0,0.5,0.262],[0.4,0.025,0.03],o,null,0.01); sph('#ffd426',[0.2,0.48,0.275],0.03,o);
  tor(D,[0,1.05,0],0.1,0.03,o,[0,0,0],Math.PI);
  for(const sx of [-1,1]) box(D,[sx*0.25,0.6,-0.22],[0.11,0.74,0.06],o,null,0.025);
  for(const [n,sx] of [['OreilleG',-1],['OreilleD',1]]){ const g=grp(n,[sx*0.37,0.42,0],o); box(D,[sx*0.05,0,0],[0.1,0.26,0.24],g,null,0.045); }
  face(o,{y:0.78,z:0.212,dx:0.14,size:0.085,flat:true,cheek:'#ffb3b8'}); arms(R,C,0.38,0.72); feet(R,D,0.19); return R; };

objets.cartable = () => { const C='#19c9a3', D='#0f9c80'; const R=rig('Cartable'); const o=R.f;
  box(C,[0,0.46,0],[0.92,0.62,0.34],o,null,0.09); box(D,[0,0.62,0.02],[0.95,0.38,0.35],o,null,0.09);
  for(const sx of [-1,1]){ box('#ffd426',[sx*0.26,0.38,0.19],[0.09,0.2,0.03],o,null,0.012); box('#fff3b0',[sx*0.26,0.33,0.208],[0.05,0.05,0.012],o,null,0.005); }
  tor(D,[0,0.8,0],0.13,0.033,o,[0,0,0],Math.PI);
  face(o,{y:0.64,z:0.197,dx:0.13,size:0.078,flat:true,cheek:'#ffb3c7'}); arms(R,C,0.47,0.52); feet(R,D,0.24); return R; };

objets.ciseaux = () => { const C='#ff4d6d', M='#cfd8ff'; const R=rig('Ciseaux'); const o=R.f;
  for(const [n,sx] of [['LameG',1],['LameD',-1]]){ const g=grp(n,[0,0.55,sx*0.02],o); const i=grp('pose',[0,0,0],g); i.rotation.z=sx*0.24;
    box(M,[0,0.3,0],[0.13,0.6,0.04],i,null,0.018); cone(M,[0,0.66,0],[0.065,0.07,0.02],i);
    box(C,[sx*0.05,-0.12,0],[0.11,0.22,0.05],i,[0,0,sx*0.45],0.02); tor(C,[sx*0.12,-0.3,0],0.13,0.045,i); }
  cyl(C,[0,0.55,0.045],[0.17,0.035,0.17],o,[H,0,0]); sph('#ffd426',[0,0.72,0.06],0.028,o);
  face(o,{y:0.57,z:0.082,dx:0.075,size:0.052,flat:true,cheek:null,brow:false});
  R.wags.push({node:'LameG',axis:'z',amp:9},{node:'LameD',axis:'z',amp:-9}); return R; };

objets.lampe = () => { const C='#ffd426', D='#f0a800'; const R=rig('Lampe'); const o=R.f;
  cylT(D,[0,0.15,0],0.26,0.32,0.12,o); sph(D,[0,0.21,0],[0.26,0.05,0.26],o);
  cyl(D,[0,0.48,-0.06],[0.04,0.3,0.04],o,[-0.2,0,0]); sph(D,[0,0.76,-0.12],0.07,o);
  const a=grp('Abat',[0,0.9,-0.02],o); a.rotation.x=0.32;
  cylT(C,[0,0,0],0.13,0.4,0.42,a); sph(C,[0,0.21,0],[0.13,0.04,0.13],a); sph('#fff7c0',[0,-0.2,0],[0.2,0.13,0.2],a,null,0.2);
  face(a,{y:-0.02,z:0.275,dx:0.12,size:0.075,rx:-0.57,cheek:'#ff8a4a'}); return R; };

objets.regle = () => { const C='#35d07f', D='#1fa85f'; const R=rig('Regle'); const o=R.f;
  box(C,[0,0.68,0],[0.34,1.1,0.08],o,null,0.035);
  for(let i=0;i<11;i++) box(D,[0.115-(i%5?0:0.02),0.2+i*0.096,0.04],[i%5?0.07:0.11,0.014,0.012],o,null,0.004);
  sph('#fff7c0',[-0.07,0.25,0.04],[0.035,0.035,0.01],o);
  face(o,{x:-0.03,y:0.78,z:0.042,dx:0.075,size:0.06,flat:true,cheek:'#ffb3c7'}); arms(R,C,0.17,0.7,0.0); feet(R,D,0.1,0.03,[0.09,0.07,0.13]); return R; };

objets.coffre = () => { const C='#ff9f1c', D='#c96a00', G='#ffd426'; const R=rig('Coffre'); const o=R.f;
  box(C,[0,0.36,0],[0.92,0.46,0.62],o,null,0.06);
  for(const sx of [-1,1]) box(G,[sx*0.3,0.36,0],[0.09,0.48,0.64],o,null,0.03);
  const l=grp('Couvercle',[0,0.58,-0.3],o);
  cyl(D,[0,0,0.3],[0.25,0.46,0.31],l,[0,0,H]); for(const sx of [-1,1]) cyl(G,[sx*0.3,0,0.3],[0.262,0.045,0.322],l,[0,0,H]);
  box(G,[0,0.56,0.315],[0.14,0.16,0.05],o,null,0.02); sph('#4a263b',[0,0.55,0.345],[0.022,0.03,0.01],o);
  [[-0.12,0.6,0.1],[0.1,0.62,0.05],[0,0.6,-0.08]].forEach(p=>sph('#fff3a0',p,[0.09,0.05,0.09],o,null,0.2));
  face(o,{y:0.34,z:0.312,dx:0.13,size:0.078,flat:true,cheek:'#ff6b6b'}); feet(R,D,0.26,0.12);
  R.wags.push({node:'Couvercle',axis:'x',amp:-32,abs:true}); return R; };

// ================= NATURE =================
objets.nuage = () => { const C='#8fd3ff'; const R=rig('Nuage',0.4); const o=R.f;
  [[0,0.62,0,0.36],[-0.34,0.52,0,0.27],[0.34,0.52,0,0.28],[-0.16,0.82,-0.02,0.25],[0.18,0.8,-0.02,0.27],[0,0.46,0.05,0.26]].forEach(([x,y,z,r])=>sph(C,[x,y,z],[r,r,r*0.8],o,null,0.7));
  for(const [n,sx] of [['OreilleG',-1],['OreilleD',1]]){ const g=grp(n,[sx*0.5,0.5,0],o); sph(C,[sx*0.06,0,0],[0.15,0.13,0.12],g,null,0.7); }
  const q=grp('Queue',[0,0.22,0],o); [[-0.2,0],[0,-0.05],[0.2,0]].forEach(([x,y])=>{ sph('#3d9bff',[x,y,0],[0.045,0.055,0.045],q); cone('#3d9bff',[x,y+0.07,0],[0.036,0.04,0.036],q); });
  face(o,{y:0.6,z:0.3,dx:0.15,size:0.095,cheek:'#ff9ec4'}); return R; };

objets.fleur = () => { const C='#ff5fa2', G='#3fd16b'; const R=rig('Fleur'); const o=R.f;
  cyl(G,[0,0.4,0],[0.045,0.3,0.045],o);
  for(const [n,sx] of [['OreilleG',-1],['OreilleD',1]]){ const g=grp(n,[sx*0.03,0.36,0],o); sph(G,[sx*0.15,0.05,0],[0.15,0.055,0.08],g,[0,0,sx*0.45]); }
  const p=grp('Petales',[0,0.86,0],o); for(let i=0;i<8;i++){const a=i/8*Math.PI*2; sph(C,[Math.cos(a)*0.29,Math.sin(a)*0.29,0],[0.19,0.13,0.07],p,[0,0,a]);}
  sph('#ffd426',[0,0.86,0.03],[0.24,0.24,0.13],o);
  face(o,{y:0.87,z:0.15,dx:0.09,size:0.065,cheek:'#ff8a4a'}); feet(R,'#2fae55',0.1,0.04,[0.1,0.065,0.14]);
  R.spins.push({node:'Petales',axis:'z'}); return R; };

objets.arbre = () => { const C='#3fd16b', D='#2fb85a', T='#b06a2e'; const R=rig('Arbre'); const o=R.f;
  cylT(T,[0,0.36,0],0.11,0.16,0.5,o);
  [[0,0.88,0,0.42],[-0.3,0.72,0,0.29],[0.3,0.72,0,0.29],[0,1.16,0,0.29],[-0.2,1.03,-0.1,0.27],[0.2,1.03,-0.1,0.27]].forEach(([x,y,z,r],i)=>sph(i>3?D:C,[x,y,z],r,o,null,0.6));
  [[-0.33,0.82,0.24],[0.3,1.0,0.22],[0.08,1.3,0.2],[-0.12,0.56,0.3]].forEach(p=>sph('#ff4141',p,0.055,o,null,0.25));
  face(o,{y:0.86,z:0.4,dx:0.15,size:0.095,cheek:'#ff8fa8'}); arms(R,T,0.14,0.42,0.02); feet(R,'#8a4f1f',0.12,0.06); return R; };

objets.feuille = () => { const C='#52d65a', D='#2fae45'; const R=rig('Feuille'); const o=R.f;
  sph(C,[0,0.68,0],[0.37,0.5,0.1],o); cone(C,[0,1.235,0],[0.2,0.16,0.08],o);
  sph(D,[0,0.98,0.085],[0.014,0.2,0.02],o);
  for(const sx of [-1,1]) for(const y of [0.95,1.07]) sph(D,[sx*0.1,y,0.075],[0.09,0.012,0.015],o,[0,0,sx*0.6]);
  const q=grp('Queue',[0,0.2,0],o); cyl('#8a6a3a',[0,-0.04,0],[0.035,0.07,0.035],q);
  face(o,{y:0.62,z:0.1,dx:0.13,size:0.085,cheek:'#ffe066'}); arms(R,C,0.35,0.64,0.0); feet(R,D,0.1,0.03,[0.09,0.065,0.13]); return R; };

objets.plume = () => { const C='#8a63ff', L='#c2adff'; const R=rig('Plume'); const o=R.f;
  const g=grp('pose',[0,0.16,0],o); g.rotation.z=-0.14;
  sph(C,[0,0.58,0],[0.27,0.52,0.075],g); sph(L,[0,0.62,0.02],[0.15,0.42,0.065],g); cone(C,[0,1.12,0],[0.12,0.12,0.05],g);
  cyl('#ffffff',[0,0.5,0],[0.022,0.56,0.022],g); cyl('#ffffff',[0,0.0,0],[0.028,0.08,0.028],g);
  for(const sx of [-1,1]) for(const y of [0.3,0.85]) sph('#f4efff',[sx*0.23,y,0],[0.06,0.02,0.08],g,[0,0,-sx*0.7]);
  face(g,{y:0.56,z:0.085,dx:0.1,size:0.075,cheek:'#ff9ec4'}); feet(R,'#6a45e0',0.1,0.03,[0.09,0.065,0.13]); return R; };

objets.nid = () => { const C='#d9963f', D='#a8662a'; const R=rig('Nid',0.15); const o=R.f;
  sph(C,[0,0.26,0],[0.45,0.2,0.45],o,null,0.8); tor(C,[0,0.34,0],0.36,0.16,o,[H,0,0]);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+0.2; if(Math.abs(a-H)<0.75) continue; cyl(D,[Math.cos(a)*0.5,0.34+0.06*Math.sin(i*2.1),Math.sin(a)*0.5],[0.018,0.16,0.018],o,[H*0.9,0,a+0.5*Math.cos(i)]);}
  const e=grp('Oeufs',[0,0.42,0],o); [[-0.16,0.08,0],[0.16,0.08,0],[0,0.12,-0.1]].forEach((p,i)=>sph(i==2?'#fff3b0':'#9fe8ff',p,[0.13,0.17,0.13],e,null,0.25));
  face(o,{y:0.33,z:0.515,dx:0.13,size:0.078,cheek:'#ff8a4a'});
  R.wags.push({node:'Oeufs',axis:'z',amp:10}); return R; };

// ================= TRANSPORTS =================
objets.train = () => { const C='#ff4141', B='#3d7bff', Y='#ffd426'; const R=rig('Train',0.25); const o=R.f;
  box(B,[0.02,0.27,0],[1.04,0.12,0.44],o,null,0.04);
  cyl(C,[0.16,0.5,0],[0.24,0.3,0.24],o,[0,0,H]); sph(Y,[0.46,0.5,0],[0.08,0.235,0.235],o); sph('#fff7c0',[0.53,0.52,0],0.06,o,null,0.2);
  box(C,[-0.33,0.6,0],[0.38,0.6,0.5],o,null,0.08); box(B,[-0.33,0.93,0],[0.5,0.09,0.58],o,null,0.04);
  box('#bfe6ff',[-0.33,0.7,0.245],[0.2,0.2,0.03],o,null,0.012,);
  cylT(B,[0.3,0.8,0],0.085,0.065,0.2,o); tor(Y,[0.3,0.9,0],0.085,0.025,o,[H,0,0]);
  const q=grp('Queue',[0.3,0.96,0],o); [[0,0.07,0.07],[-0.08,0.2,0.1],[-0.2,0.32,0.075]].forEach(([x,y,r])=>sph('#ffffff',[x,y,0],r,q,null,0.8));
  [-0.33,0.03,0.36].forEach((x,i)=>{ const w=grp('Roue'+(i+1),[x,0.17,0],o);
    for(const sz of [-1,1]){ cyl(Y,[0,0,sz*0.25],[0.155,0.03,0.155],w,[H,0,0]); sph(C,[0,0,sz*0.28],[0.05,0.05,0.02],w); sph('#ffffff',[0.09,0,sz*0.28],[0.028,0.028,0.012],w); }
    R.spins.push({node:'Roue'+(i+1),axis:'z',dir:-1}); });
  face(o,{x:0.17,y:0.52,z:0.232,dx:0.1,size:0.068,cheek:'#ffd0d0'}); return R; };

objets.avion = () => { const C='#2f9bff', Y='#ffd426', D='#1f78d6'; const R=rig('Avion',0.4); const o=R.f;
  sph(C,[0,0.62,0],[0.56,0.25,0.25],o);
  box(Y,[0.0,0.5,0],[0.28,0.06,1.16],o,null,0.028);
  box(D,[-0.5,0.82,0],[0.17,0.3,0.06],o,[0,0,0.45],0.028); box(Y,[-0.5,0.66,0],[0.15,0.05,0.44],o,null,0.022);
  sph('#bfe6ff',[0.12,0.8,0],[0.17,0.11,0.15],o,null,0.2);
  const h=grp('Helice',[0.57,0.62,0],o); sph('#ff4141',[0,0,0],[0.07,0.07,0.07],h); box('#ffffff',[0.03,0,0],[0.03,0.5,0.08],h,null,0.013);
  for(const sz of [-1,1]){ cyl(D,[0.08,0.34,sz*0.16],[0.02,0.1,0.02],o); cyl('#3a3550',[0.08,0.26,sz*0.16],[0.085,0.03,0.085],o,[H,0,0]); }
  face(o,{x:0.28,y:0.63,z:0.2,dx:0.085,size:0.062,ry:0.25,cheek:'#ff9ec4'});
  R.spins.push({node:'Helice',axis:'x',fast:2}); return R; };

objets.fusee = () => { const C='#ff5252', B='#3d7bff', Y='#ffd426'; const R=rig('Fusee',0.3); const o=R.f;
  sph(C,[0,0.72,0],[0.31,0.55,0.31],o); cone(Y,[0,1.24,0],[0.225,0.16,0.225],o); sph(Y,[0,1.39,0],0.045,o);
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2+H; const g=grp('aileron'+i,[Math.cos(a)*0.28,0.34,-Math.sin(a)*0.28],o); g.rotation.y=a; box(B,[0.05,0,0],[0.26,0.36,0.07],g,[0,0,-0.25],0.03);}
  tor(Y,[0,1.0,0.215],0.085,0.025,o,[-0.45,0,0]); sph('#bfe6ff',[0,1.0,0.2],[0.08,0.08,0.04],o,[-0.45,0,0],0.2);
  cylT(B,[0,0.2,0],0.2,0.16,0.1,o);
  const q=grp('Queue',[0,0.16,0],o); cone('#ff9a1f',[0,-0.07,0],[0.12,0.09,0.12],q,[Math.PI,0,0]); cone(Y,[0,-0.05,0],[0.07,0.06,0.07],q,[Math.PI,0,0]);
  face(o,{y:0.66,z:0.305,dx:0.11,size:0.078,cheek:'#ffd0d0'}); return R; };

// ================= JOUETS ET QUOTIDIEN =================
objets.robot = () => { const C='#2fd6c8', D='#149c95', Y='#ffd426'; const R=rig('Robot'); const o=R.f;
  box(C,[0,0.4,0],[0.6,0.46,0.4],o,null,0.1); box(Y,[0,0.38,0.2],[0.32,0.2,0.04],o,null,0.018);
  [['#ff4141',-0.08],['#3d7bff',0],['#52d65a',0.08]].forEach(([c,x])=>sph(c,[x,0.38,0.225],0.028,o));
  cyl(D,[0,0.66,0],[0.1,0.05,0.1],o); box(C,[0,0.9,0],[0.66,0.46,0.42],o,null,0.12);
  for(const [n,sx] of [['OreilleG',-1],['OreilleD',1]]){ const g=grp(n,[sx*0.33,0.9,0],o); cyl(D,[sx*0.03,0,0],[0.08,0.04,0.08],g,[0,0,H]); }
  const a=grp('Antenne',[0,1.13,0],o); cyl(D,[0,0.08,0],[0.02,0.08,0.02],a); sph('#ff4141',[0,0.19,0],0.06,a,null,0.2);
  face(o,{y:0.92,z:0.212,dx:0.15,size:0.092,flat:true,cheek:'#ff9ec4'}); arms(R,D,0.31,0.5);
  for(const sx of [-1,1]) box(D,[sx*0.15,0.09,0.04],[0.2,0.15,0.3],R.inner,null,0.055);
  R.wags.push({node:'Antenne',axis:'z',amp:22}); return R; };

objets.poupee = () => { const C='#ff5fa2', S='#ffd9b8', Hc='#8a4b2a'; const R=rig('Poupee'); const o=R.f;
  cylT(C,[0,0.38,0],0.15,0.37,0.5,o); tor('#ffffff',[0,0.15,0],0.36,0.03,o,[H,0,0]);
  sph('#ffffff',[0,0.6,0.02],[0.16,0.045,0.15],o);
  sph(Hc,[0,0.93,-0.05],[0.335,0.33,0.31],o,null,0.7); sph(S,[0,0.88,0.01],[0.3,0.29,0.29],o);
  [[-0.17,1.08,0.2],[0,1.12,0.22],[0.17,1.08,0.2]].forEach(p=>sph(Hc,p,[0.12,0.09,0.09],o,null,0.7));
  for(const [n,sx] of [['OreilleG',-1],['OreilleD',1]]){ const g=grp(n,[sx*0.3,0.96,-0.02],o); sph(Hc,[sx*0.1,-0.08,0],[0.1,0.17,0.1],g,[0,0,sx*0.3],0.7); sph(C,[sx*0.03,0.03,0],0.045,g); }
  const b=grp('Queue',[0,1.25,0.02],o); for(const sx of [-1,1]) sph(C,[sx*0.08,0,0],[0.09,0.06,0.04],b); sph('#ffffff',[0,0,0.01],0.035,b);
  face(o,{y:0.87,z:0.285,dx:0.12,size:0.082,cheek:'#ff9ec4'}); arms(R,S,0.2,0.55); feet(R,'#e03e82',0.11,0.08,[0.09,0.065,0.13]); return R; };

objets.tambour = () => { const C='#ff4141', Y='#ffd426'; const R=rig('Tambour'); const o=R.f;
  cyl(C,[0,0.44,0],[0.43,0.25,0.43],o); cyl('#fff3dc',[0,0.692,0],[0.41,0.012,0.41],o);
  tor(Y,[0,0.68,0],0.43,0.04,o,[H,0,0]); tor(Y,[0,0.2,0],0.43,0.04,o,[H,0,0]);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2; if(Math.abs(a-H)<0.8) continue; cyl('#ffffff',[Math.cos(a)*0.435,0.44,Math.sin(a)*0.435],[0.012,0.24,0.012],o,[0,-a,(i%2?1:-1)*0.45]);}
  for(const [n,sx] of [['BaguetteG',-1],['BaguetteD',1]]){ const g=grp(n,[sx*0.4,0.86,0.0],o); const i=grp('pose',[0,0,0],g); i.rotation.z=sx*0.9;
    cyl('#ffcf8a',[0,-0.02,0],[0.022,0.2,0.022],i); sph(Y,[0,-0.22,0],0.055,i); R.wags.push({node:n,axis:'z',amp:sx*20,n:2}); }
  face(o,{y:0.44,z:0.43,dx:0.14,size:0.09,cheek:'#ffd0d0'}); feet(R,'#c92a2a',0.2); return R; };

objets.panier = () => { const C='#ffa93d', D='#d97a1a'; const R=rig('Panier'); const o=R.f;
  cylT(C,[0,0.38,0],0.46,0.33,0.46,o); tor(D,[0,0.61,0],0.46,0.045,o,[H,0,0]);
  tor(D,[0,0.27,0],0.4,0.02,o,[H,0,0]); tor(D,[0,0.47,0],0.455,0.02,o,[H,0,0]);
  cyl('#b85f12',[0,0.6,0],[0.43,0.012,0.43],o);
  [['#ff4141',-0.2,0.64,0.05,0.15],['#ffd426',0.14,0.63,0.1,0.14],['#8be04e',0.05,0.66,-0.16,0.16]].forEach(([c,x,y,z,r])=>sph(c,[x,y,z],r,o,null,0.3));
  const a=grp('Anse',[0,0.61,0],o); tor(D,[0,0,0],0.44,0.035,a,[0,0,0],Math.PI);
  face(o,{y:0.4,z:0.395,dx:0.13,size:0.085,rx:-0.27,cheek:'#ff6b6b'}); feet(R,D,0.18);
  R.wags.push({node:'Anse',axis:'x',amp:16}); return R; };

objets.parapluie = () => { const C='#a259ff', D='#7b35e0', Y='#ffd426'; const R=rig('Parapluie'); const o=R.f;
  hemi(C,[0,0.72,0],[0.58,0.4,0.58],o); cyl(D,[0,0.722,0],[0.575,0.008,0.575],o);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8; sph(D,[Math.cos(a)*0.56,0.72,Math.sin(a)*0.56],[0.07,0.06,0.07],o);}
  cyl(Y,[0,1.15,0],[0.025,0.06,0.025],o); sph(Y,[0,1.22,0],0.04,o);
  cyl('#fff3dc',[0,0.44,0],[0.028,0.28,0.028],o);
  const q=grp('Queue',[0,0.18,0],o); tor(Y,[0.08,0,0],0.08,0.035,q,[0,0,Math.PI],Math.PI);
  face(o,{y:0.86,z:0.535,dx:0.14,size:0.085,rx:-0.42,cheek:'#ff9ec4'}); return R; };

objets.montre = () => { const C='#3d7bff', Y='#ffd426'; const R=rig('Montre'); const o=R.f;
  box(C,[0,0.68,0],[0.32,1.14,0.08],o,null,0.035);
  [0.2,0.29].forEach(y=>sph('#1f4fc9',[0,y,0.04],[0.025,0.025,0.01],o)); box(Y,[0,1.14,0.03],[0.2,0.1,0.05],o,null,0.02);
  cyl(Y,[0,0.68,0],[0.37,0.075,0.37],o,[H,0,0]); cyl('#ffffff',[0,0.68,0.07],[0.305,0.012,0.305],o,[H,0,0]);
  box(Y,[0.4,0.68,0],[0.08,0.09,0.08],o,null,0.03);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2; sph(i%3?'#b9c4e8':C,[Math.sin(a)*0.265,0.68+Math.cos(a)*0.265,0.083],i%3?0.012:0.02,o);}
  const h=grp('Aiguilles',[0,0.59,0.086],o); box('#ff4141',[-0.035,0.03,0],[0.022,0.1,0.012],h,[0,0,0.85],0.005); box('#ff4141',[0.045,0.035,0],[0.022,0.13,0.012],h,[0,0,-0.9],0.005); sph('#ff4141',[0,0,0.004],[0.022,0.022,0.01],h);
  face(o,{y:0.76,z:0.085,dx:0.105,size:0.062,flat:true,smileY:-0.24,cheek:'#ffb3c7'}); arms(R,C,0.36,0.6,0.0); feet(R,'#1f4fc9',0.09,0.03,[0.085,0.065,0.13]); return R; };

// ================= VÊTEMENTS =================
objets.chapeau = () => { const C='#ffcc33', Rd='#ff4d6d'; const R=rig('Chapeau'); const o=R.f;
  sph(C,[0,0.2,0],[0.6,0.055,0.6],o); cylT(C,[0,0.45,0],0.31,0.35,0.46,o); sph(C,[0,0.68,0],[0.31,0.09,0.31],o);
  cylT(Rd,[0,0.29,0],0.352,0.36,0.1,o);
  const q=grp('Queue',[0.3,0.33,0.1],o); sph('#ffffff',[0.05,0.07,0.04],[0.05,0.13,0.03],q,[0,0,-0.5]); sph(Rd,[0.03,0,0.06],0.045,q);
  face(o,{y:0.5,z:0.335,dx:0.12,size:0.082,cheek:'#ff8a4a'}); feet(R,'#e0a800',0.18,0.1); R.inner.children.filter(m=>m.isMesh).forEach(m=>m.position.y=0.06); return R; };

objets.chaussure = () => { const C='#ff4d4d', W='#ffffff'; const R=rig('Chaussure'); const o=R.f;
  box(W,[0.02,0.16,0],[1.0,0.14,0.38],o,null,0.06);
  sph(C,[0.26,0.3,0],[0.26,0.18,0.18],o); sph(C,[0.02,0.33,0],[0.36,0.2,0.18],o); box(C,[-0.25,0.47,0],[0.42,0.5,0.35],o,null,0.11);
  sph(W,[0.42,0.27,0],[0.11,0.12,0.175],o); cyl('#5a2a3a',[-0.25,0.722,0],[0.15,0.006,0.12],o);
  tor(W,[-0.25,0.71,0],0.165,0.03,o,[H,0,0]);
  [[0.2,0.455],[0.09,0.5],[-0.02,0.53]].forEach(([x,y])=>box(W,[x,y,0],[0.045,0.035,0.24],o,[0,0,0.35],0.014));
  const q=grp('Queue',[-0.04,0.56,0],o); for(const sz of [-1,1]) tor(W,[0,0.05,sz*0.06],0.05,0.014,q,[0,H+sz*0.5,0]);
  sph('#ffd426',[-0.44,0.5,0],[0.03,0.14,0.05],o);
  face(o,{x:-0.23,y:0.48,z:0.178,dx:0.105,size:0.072,flat:true,cheek:'#ffd0d0'}); return R; };

objets.pantalon = () => { const C='#3d7bff', D='#2a5fd6'; const R=rig('Pantalon'); const o=R.f;
  box(C,[0,0.9,0],[0.62,0.34,0.27],o,null,0.08);
  for(const sx of [-1,1]){ box(C,[sx*0.165,0.5,0],[0.28,0.7,0.25],o,[0,0,sx*0.05],0.08); box('#8fb4ff',[sx*0.182,0.2,0],[0.3,0.1,0.265],o,[0,0,sx*0.05],0.04);
    tor(D,[sx*0.19,0.8,0.136],0.07,0.012,o,[0,0,sx>0?Math.PI:Math.PI*1.5],H); }
  box('#8a4b2a',[0,1.04,0],[0.64,0.07,0.285],o,null,0.025); box('#ffd426',[0,1.04,0.143],[0.11,0.09,0.03],o,null,0.012);
  face(o,{y:0.9,z:0.138,dx:0.105,size:0.07,flat:true,cheek:'#ffb3c7'}); arms(R,C,0.31,0.92);
  for(const sx of [-1,1]) sph('#ff4d4d',[sx*0.19,0.08,0.05],[0.14,0.08,0.19],R.inner); return R; };

objets.bonnet = () => { const C='#ff4d6d', W='#ffffff'; const R=rig('Bonnet'); const o=R.f;
  hemi(C,[0,0.3,0],[0.42,0.56,0.42],o); cyl('#d93a5a',[0,0.3,0],[0.4,0.01,0.4],o);
  [0.52,0.66].forEach(y=>{ const r=0.42*Math.sqrt(1-((y-0.3)/0.56)**2); tor('#ffd426',[0,y,0],r,0.022,o,[H,0,0]); });
  cyl(W,[0,0.25,0],[0.45,0.11,0.45],o,null); tor(W,[0,0.36,0],0.43,0.03,o,[H,0,0]); tor(W,[0,0.14,0],0.43,0.03,o,[H,0,0]);
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2; cyl('#e8ecff',[Math.cos(a)*0.452,0.25,Math.sin(a)*0.452],[0.012,0.1,0.012],o);}
  const q=grp('Queue',[0,0.86,0],o); [[0,0.1,0,0.13],[-0.08,0.06,0.03,0.09],[0.08,0.07,-0.02,0.09],[0,0.05,0.08,0.085],[0.02,0.17,0.03,0.08]].forEach(([x,y,z,r])=>sph(W,[x,y,z],r,q,null,0.9));
  face(o,{y:0.25,z:0.452,dx:0.13,size:0.078,brow:false,cheek:'#ff9ec4'}); return R; };

// ---------- animations (mêmes noms que les animaux v2) ----------
const qe=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')).toArray();
const d=a=>a*Math.PI/180;
const ax=(axis,v)=>axis==='x'?[v,0,0]:axis==='y'?[0,v,0]:[0,0,v];
function clip(name, dur, spec, R){
  const tracks=[]; const has=n=>!!R.root.getObjectByName(n);
  for (const [node, kf] of Object.entries(spec)) {
    if (!has(node)) continue;
    if (kf.t && kf.body) { const pos=[],sc=[]; kf.body.forEach(([h,sx,sy])=>{ pos.push(0,PIVOT*sy+h,0); sc.push(sx,sy,sx); });
      tracks.push(new THREE.VectorKeyframeTrack(node+'.position',kf.t,pos), new THREE.VectorKeyframeTrack(node+'.scale',kf.t,sc)); }
    if (kf.st) tracks.push(new THREE.VectorKeyframeTrack(node+'.scale',kf.st,kf.s.flat()));
    if (kf.rt) tracks.push(new THREE.QuaternionKeyframeTrack(node+'.quaternion',kf.rt,kf.r.flatMap(e=>qe(d(e[0]),d(e[1]),d(e[2])))));
  }
  return new THREE.AnimationClip(name,dur,tracks);
}
function wag(dur,n,amp,axis,sign=1,abs=false){ const rt=[],r=[]; for(let i=0;i<=n*2;i++){ rt.push(dur*i/(n*2)); const edge=i===0||i===n*2; const v=edge?0:abs?(i%2?amp:amp*0.25):(i%2?amp:-amp)*sign; r.push(ax(axis,v)); } return {rt,r}; }
function spin(dur,turns,axis,dir=1){ const rt=[],r=[]; const n=turns*4; for(let i=0;i<=n;i++){ rt.push(dur*i/n); r.push(ax(axis,dir*90*i)); } return {rt,r}; }
function clips(R){
  const flap=(dur,n,amp)=>({ OreilleG:wag(dur,n,amp,'z',1), OreilleD:wag(dur,n,amp,'z',-1) });
  const E=[1,1,1];
  const blink=(dur)=>({st:[0,dur*.4,dur*.43,dur*.47,dur*.5,dur],s:[E,E,[1,.08,1],[1,.08,1],E,E]});
  return [
    clip('Coucou',2,{ Corps:{t:[0,0.5,1,1.5,2],body:[[0,1,1],[0,1.04,0.96],[0,1,1],[0,1.04,0.96],[0,1,1]]},
      Tete:{rt:[0,0.5,1,1.5,2],r:[[0,0,0],[0,0,9],[0,0,0],[0,0,-9],[0,0,0]]}, Queue:wag(2,4,18,'z'), ...flap(2,2,8) },R),
    clip('Saut',1,{ Corps:{t:[0,0.18,0.32,0.5,0.68,0.8,0.9,1],body:[[0,1,1],[0,1.18,0.76],[0.25,0.86,1.2],[0.6,0.96,1.05],[0.25,0.9,1.14],[0,1.2,0.74],[0,0.95,1.06],[0,1,1]]},
      Tete:{rt:[0,0.18,0.5,0.8,1],r:[[0,0,0],[8,0,0],[-10,0,0],[8,0,0],[0,0,0]]}, ...flap(1,2,22), Queue:wag(1,2,25,'z') },R),
    clip('Danse',2,{ Corps:{t:[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2],body:[[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1],[0.12,0.95,1.06],[0,1.1,0.88],[0.12,0.95,1.06],[0,1,1]],
        rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,15,13],[0,-15,-13],[0,15,13],[0,-15,-13],[0,0,0]]},
      Tete:{rt:[0,0.25,0.75,1.25,1.75,2],r:[[0,0,0],[0,0,-12],[0,0,12],[0,0,-12],[0,0,12],[0,0,0]]}, ...flap(2,4,20), Queue:wag(2,4,30,'z') },R),
    clip('Bravo',1.6,{ Corps:{t:[0,0.2,0.4,0.7,1,1.15,1.3,1.6],body:[[0,1,1],[0,1.2,0.72],[0.35,0.85,1.22],[0.75,0.95,1.06],[0.35,0.9,1.12],[0,1.22,0.72],[0,0.94,1.08],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.15],r:[[0,0,0],[0,90,0],[0,180,0],[0,270,0],[0,360,0],[0,360,0]]},
      Tete:{rt:[0,0.2,0.7,1.15,1.6],r:[[0,0,0],[10,0,0],[-14,0,0],[10,0,0],[0,0,0]]}, ...flap(1.6,4,26), Queue:wag(1.6,4,30,'z') },R),
    clip('Oups',1.2,{ Corps:{t:[0,0.15,0.6,1.2],body:[[0,1,1],[0,1.1,0.86],[0,1.06,0.92],[0,1,1]], rt:[0,0.12,0.26,0.4,0.54,0.68,0.85,1.2],r:[[0,0,0],[0,-18,0],[0,16,0],[0,-12,0],[0,9,0],[0,-5,0],[0,0,0],[0,0,0]]},
      Tete:{rt:[0,0.2,0.8,1.2],r:[[0,0,0],[12,0,6],[12,0,-6],[0,0,0]]}, OreilleG:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,22],[0,0,22],[0,0,0]]}, OreilleD:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,-22],[0,0,-22],[0,0,0]]},
      Queue:{rt:[0,0.2,0.9,1.2],r:[[0,0,0],[0,0,-20],[0,0,-20],[0,0,0]]} },R),
    clip('Roulade',1.4,{ Corps:{t:[0,0.2,0.4,0.7,1,1.12,1.25,1.4],body:[[0,1,1],[0,1.2,0.72],[0.4,0.9,1.15],[0.8,1,1],[0.4,0.95,1.08],[0,1.22,0.72],[0,0.95,1.06],[0,1,1]],
        rt:[0.2,0.4,0.6,0.8,1,1.12],r:[[0,0,0],[90,0,0],[180,0,0],[270,0,0],[360,0,0],[360,0,0]]}, ...flap(1.4,3,24) },R),
    clip('Gigote',1,{ Corps:{t:[0,0.25,0.5,0.75,1],body:[[0,1,1],[0,1.06,0.95],[0,0.96,1.05],[0,1.06,0.95],[0,1,1]], rt:[0,0.125,0.375,0.625,0.875,1],r:[[0,0,0],[0,0,8],[0,0,-8],[0,0,8],[0,0,-8],[0,0,0]]},
      Queue:wag(1,5,35,'z'), ...flap(1,5,18) },R),
    clip('Repos',3.2,{ Corps:{t:[0,.8,1.6,2.4,3.2],body:[[0,1,1],[0,1.015,.985],[0,1,1],[0,.985,1.015],[0,1,1]]},
      Tete:{rt:[0,.8,1.6,2.4,3.2],r:[[0,0,0],[0,3,2],[0,0,0],[0,-3,-2],[0,0,0]]},
      OeilG:blink(3.2),OeilD:blink(3.2),Queue:wag(3.2,2,8,'z')},R),
    clip('ClinOeil',1.5,{ OeilD:{st:[0,.3,.42,.9,1.1,1.5],s:[E,E,[1,.08,1],[1,.08,1],E,E]},
      Tete:{rt:[0,.3,.9,1.5],r:[[0,0,0],[0,-8,-12],[0,-8,-12],[0,0,0]]}, BrasD:wag(1.5,2,35,'z',-1)},R),
    clip('FouRire',2.4,{ Corps:{t:[0,.3,.6,.9,1.2,1.5,1.8,2.1,2.4],body:[[0,1,1],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.05,1.05,.94],[0,.98,1.03],[.03,1.03,.96],[0,1,1]]},
      Tete:wag(2.4,6,8,'x'),Queue:wag(2.4,6,28,'z'), BrasG:wag(2.4,6,18,'z'),BrasD:wag(2.4,6,18,'z',-1),
      OeilG:{st:[0,.3,2,2.4],s:[E,[1,.35,1],[1,.35,1],E]}, OeilD:{st:[0,.3,2,2.4],s:[E,[1,.35,1],[1,.35,1],E]}},R),
  ];
}
const TURNS={Coucou:1,Saut:1,Danse:2,Bravo:3,Gigote:1,FouRire:2};

fs.mkdirSync('out',{recursive:true});
const exporter = new GLTFExporter();
for (const [key, build] of Object.entries(objets)) {
  const R = build();
  R.root.userData={version:1,style:'jouet-cartoon',public:'enfants',units:'metres'};
  const anims = clips(R);
  for(const a of anims){
    const hasT=n=>a.tracks.some(t=>t.name===n+'.quaternion');
    const add=spec=>a.tracks.push(...clip('temp',a.duration,spec,R).tracks);
    if(a.name!=='Repos') for(const side of ['G','D']) if(!hasT('Bras'+side))
      add({['Bras'+side]:wag(a.duration,a.name==='Coucou'?3:2,a.name==='Coucou'?40:22,'z',side==='G'?1:-1)});
    // parties mobiles propres à chaque objet (couvercle, baguettes, antenne…)
    for(const w of R.wags) if(!hasT(w.node)){
      const rest=a.name==='Repos'||a.name==='ClinOeil';
      add({[w.node]:wag(a.duration,rest?1:Math.max(2,Math.round(a.duration*(w.n??1.5))),rest?w.amp*0.2:w.amp,w.axis,1,w.abs)});
    }
    // parties qui tournent (roues, hélice, pétales)
    for(const s of R.spins) if(TURNS[a.name] && !hasT(s.node)) add({[s.node]:spin(a.duration,TURNS[a.name]*(s.fast??1),s.axis,s.dir??1)});
  }
  // rééchantillonnage à 30 images/s avec accélérations douces (sauf rotations continues)
  const spinNodes=new Set(R.spins.map(s=>s.node+'.quaternion'));
  for(const a of anims) for(const track of a.tracks){
    const times=[],values=[],n=track.getValueSize(),interp=track.createInterpolant(),lin=spinNodes.has(track.name);
    for(let i=0;i<track.times.length-1;i++){
      const t0=track.times[i],t1=track.times[i+1],steps=Math.max(1,Math.ceil((t1-t0)*30));
      for(let j=0;j<steps;j++){ const u=j/steps,e=lin?u:u*u*(3-2*u); times.push(t0+(t1-t0)*u); values.push(...interp.evaluate(t0+(t1-t0)*e)); }
    }
    times.push(track.times[track.times.length-1]);values.push(...track.values.slice(-n));
    track.times=new Float32Array(times);track.values=new Float32Array(values);
  }
  R.root.updateMatrixWorld(true);
  const scene = new THREE.Scene(); scene.name = R.root.name; scene.add(R.root);
  const buf = await new Promise((res,rej)=>exporter.parse(scene,res,rej,{binary:true,animations:anims}));
  fs.writeFileSync(`out/${key}.glb`, Buffer.from(buf));
  console.log(key, (buf.byteLength/1024).toFixed(0)+' KB', anims.length+' anims', anims.map(a=>a.tracks.length).join(','));
}
