// Générateur des modèles du circuit des jeux (assets/3d/circuit/), écrit par Lovable (projet 3D, dossier circuit-3d/).
// Usage : cd jeux-src/outils && node circuit-3d.mjs [noms…] → out/<nom>.glb, à copier dans assets/3d/circuit/.
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

// RENARDEAU — CARTE DES JEUX (circuit) : piste, îles thématiques, stands de jeu et kart sans pilote.
// Même méthode que animaux-3d-v2, objets-3d et carte-3d : formes simples three.js 0.160, GLTFExporter, GLB autonomes.
// Avant = +z. Sol à y = 0, origine au centre du sol. Aucun texte, aucune texture. Renardeau n'est jamais dessiné ici.
globalThis.FileReader = class {
  readAsArrayBuffer(b){ b.arrayBuffer().then(r=>{ this.result=r; this.onloadend&&this.onloadend(); }); }
  readAsDataURL(b){ b.arrayBuffer().then(r=>{ this.result='data:'+b.type+';base64,'+Buffer.from(r).toString('base64'); this.onloadend&&this.onloadend(); }); }
};

// ---------- briques de construction ----------
const noUV=g=>{ g.deleteAttribute('uv'); return g; }; // aucune texture : pas besoin de coordonnées UV
const flat=g=>{ const n=g.toNonIndexed(); n.computeVertexNormals(); return n; };
const SPH = noUV(new THREE.SphereGeometry(1, 28, 18));
const CONE = noUV(new THREE.ConeGeometry(1, 2, 24));
const CYL = noUV(new THREE.CylinderGeometry(1, 1, 2, 24));
const PYR = noUV(flat(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI/4).translate(0,0.5,0))); // base 1×1 posée sur y=0, hauteur 1
const tri2=new THREE.Shape(); tri2.moveTo(-0.5,0); tri2.lineTo(0.5,0); tri2.lineTo(0,1); tri2.closePath();
const PRISM = noUV(new THREE.ExtrudeGeometry(tri2,{depth:1,bevelEnabled:false}).translate(0,0,-0.5)); // toit à deux pentes, faîte le long de z
const st=new THREE.Shape(); for(let i=0;i<10;i++){ const a=Math.PI/2+i*Math.PI/5, r=i%2?0.45:1; i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r); } st.closePath();
const STAR = noUV(new THREE.ExtrudeGeometry(st,{depth:0.22,bevelEnabled:true,bevelThickness:0.07,bevelSize:0.07,bevelSegments:2}).translate(0,0,-0.11));
const mats = {};
function mat(c, o={}) { const k=c+JSON.stringify(o);
  return mats[k] ||= Object.assign(new THREE.MeshStandardMaterial({ color:new THREE.Color(c), roughness:o.rough??0.45, metalness:0,
    emissive:new THREE.Color(o.glow?c:'#000000'), emissiveIntensity:o.glow?0.9:1 }), { name:'mat_'+c.replace('#','')+(o.glow?'_lumiere':'') }); }
// matériau principal d'une salle : toujours nommé « Accent », pour changer la couleur en code
const accent=c=>Object.assign(new THREE.MeshStandardMaterial({ color:new THREE.Color(c), roughness:0.45, metalness:0 }),{ name:'Accent' });
const GLOW=c=>mat(c,{glow:true});
let uid = 0;
function mesh(geo, c, p=[0,0,0], s=[1,1,1], r=[0,0,0], parent) {
  const m = new THREE.Mesh(geo, c.isMaterial?c:mat(c));
  m.name = 'm' + (uid++);
  m.position.set(...p); m.scale.set(...(typeof s==='number'?[s,s,s]:s)); m.rotation.set(...r);
  parent && parent.add(m); return m;
}
const sph=(c,p,s,par,r)=>mesh(SPH,c,p,s,r||[0,0,0],par);
const cone=(c,p,s,par,r)=>mesh(CONE,c,p,s,r||[0,0,0],par);
const cyl=(c,p,s,par,r)=>mesh(CYL,c,p,s,r||[0,0,0],par);
const pyr=(c,p,s,par,r)=>mesh(PYR,c,p,s,r||[0,0,0],par);
const prism=(c,p,s,par,r)=>mesh(PRISM,c,p,s,r||[0,0,0],par);
const star=(c,p,s,par,r)=>mesh(STAR,c,p,s,r||[0,0,0],par);
const geoCache={};
let boxSeg=2; // arrondi des grandes boîtes (1 sur les îles, pour des fichiers plus légers)
const R3=v=>Math.round(v*1000)/1000;
function box(c,[w,h,d],p,par,r,rad){ rad=R3(Math.min(rad??Math.min(w,h,d)*0.25,0.07,Math.min(w,h,d)/2-0.0005)); [w,h,d]=[R3(w),R3(h),R3(d)];
  const sg=Math.max(w,h,d)>0.5?boxSeg:1;
  return mesh(geoCache[`b${w},${h},${d},${rad},${sg}`] ||= mergeVertices(noUV(new RoundedBoxGeometry(w,h,d,sg,rad))),c,p,1,r||[0,0,0],par); }
const tor=(c,R,t,p,par,r,arc=Math.PI*2)=>mesh(geoCache[`t${R},${t},${arc}`] ||= noUV(new THREE.TorusGeometry(R,t,8,Math.max(8,Math.round(24*arc/(Math.PI*2))),arc)),c,p,1,r||[0,0,0],par);
function ext(c,key,shape,depth,p,par,r,s=1){ return mesh(geoCache['e'+key] ||= noUV(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}).translate(0,0,-depth/2)),c,p,s,r||[0,0,0],par); }
function grp(name, p=[0,0,0], parent, r){ const g=new THREE.Group(); g.name=name; g.position.set(...p); r&&g.rotation.set(...r); parent&&parent.add(g); return g; }
const Hp=Math.PI/2, HID=0.001; // HID : taille d'une pièce cachée (confettis, cadenas, lumières éteintes)
const d=a=>a*Math.PI/180;
function patch(c,dir,R,s,par){ const v=new THREE.Vector3(...dir).normalize(); const m=sph(c,[v.x*R,v.y*R,v.z*R],s,par); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),v); return m; }

// ---------- animations ----------
// Les clés sont relatives à la pose de repos de chaque pièce :
//   p = décalage de position, s = facteur de taille, sa = taille absolue, r = rotation ajoutée (degrés, ordre YXZ), lin = sans adoucissement.
const qd=e=>new THREE.Quaternion().setFromEuler(new THREE.Euler(d(e[0]),d(e[1]),d(e[2]),'YXZ'));
const v3=k=>typeof k==='number'?[k,k,k]:k;
function clip(name, dur, spec, root){
  const tracks=[];
  for (const [node, kf] of Object.entries(spec)) {
    const o=root.getObjectByName(node); if(!o) throw new Error(root.name+'/'+name+' : pièce absente '+node);
    const add=(t)=>{ t.lin=!!kf.lin; tracks.push(t); };
    if (kf.p) add(new THREE.VectorKeyframeTrack(node+'.position',kf.pt,kf.p.flatMap(k=>[o.position.x+k[0],o.position.y+k[1],o.position.z+k[2]])));
    if (kf.s) add(new THREE.VectorKeyframeTrack(node+'.scale',kf.st,kf.s.flatMap(k=>{k=v3(k);return [o.scale.x*k[0],o.scale.y*k[1],o.scale.z*k[2]];})));
    if (kf.sa) add(new THREE.VectorKeyframeTrack(node+'.scale',kf.st,kf.sa.flatMap(v3)));
    if (kf.r) add(new THREE.QuaternionKeyframeTrack(node+'.quaternion',kf.rt,kf.r.flatMap(e=>o.quaternion.clone().multiply(qd(e)).toArray())));
  }
  return new THREE.AnimationClip(name,dur,tracks);
}
const ax=(axis,v)=>axis==='x'?[v,0,0]:axis==='y'?[0,v,0]:[0,0,v];
function wag(dur,n,amp,axis,sign=1){ const rt=[],r=[]; for(let i=0;i<=n*2;i++){ rt.push(dur*i/(n*2)); r.push(ax(axis,(i%2?amp:-amp)*sign*(i===0||i===n*2?0:1))); } return {rt,r}; }
const rot=(axis,t,v)=>({rt:t,r:v.map(a=>ax(axis,a))});
// tour complet régulier (une clé tous les 90° pour que le sens soit toujours clair)
function spin(dur,axis,deg=360){ const n=Math.ceil(Math.abs(deg)/90), rt=[], r=[]; for(let i=0;i<=n;i++){ rt.push(dur*i/n); r.push(ax(axis,deg*i/n)); } return {rt,r,lin:true}; }
const breath=(dur,k=0.012)=>({st:[0,dur/2,dur],s:[1,[1+k*0.6,1+k,1+k*0.6],1]});

// ---------- couleurs et briques communes ----------
const CREAM='#fff6e5', STONE='#e9e2d6', WOOD='#8b5a3c', WOOD2='#c98f5a', GOLD='#ffc83d', STEEL='#c9ced6', DARK='#2a2540', NIGHT='#2d3350', SKY='#bfe6ff', WARM='#ffe27a';
const RED='#ff4d4d', WHITE='#ffffff', ROAD='#565c73', GRASS='#7ed957', GRASS2='#4fbf4a', DIRT='#c98f5a', ORANGE='#ff8a1f', BLUE='#3d7bd9';
const CONF=['#ff5a5f','#ffd166','#4f9dff','#34c759','#b565e0','#ff9f1c'];
const models={};
const def=(name,build)=>models[name]=()=>{ const root=grp(name); const clips=build(root); return { root, clips }; };
const corps=root=>grp('Corps',[0,0,0],root);
const gg=(p,par,r,s)=>{ const g=grp('g'+(uid++),p,par,r); if(s) g.scale.setScalar(s); return g; };
// va-et-vient vertical doux (un aller-retour sur la durée)
const bob=(dur,amp,n=8)=>({lin:true,pt:Array.from({length:n+1},(_,i)=>dur*i/n),p:Array.from({length:n+1},(_,i)=>[0,amp*(1-Math.cos(i/n*2*Math.PI))/2,0])});
// gerbe de pièces (étoiles, confettis) qui jaillissent puis retombent ; elles reviennent à leur place à la fin
function gerbe(prefix,n,t0,T,dur,o={}){ const sp={};
  for (let i=0;i<n;i++){ const a=i*2.513+0.4, vh=(o.vh??0.5)+(i*37%10)/25, vy=(o.vy??2)+(i*53%10)/14, pt=[0], p=[[0,0,0]];
    for (let k=0;k<=12;k++){ const tau=T*k/12; pt.push(t0+tau); p.push([Math.cos(a)*vh*tau,vy*tau-1.6*tau*tau,Math.sin(a)*vh*tau]); }
    pt.push(dur); p.push([0,0,0]);
    sp[prefix+(i+1)]={pt,p,lin:true,rt:[0,t0,t0+T/2,t0+T,dur],r:[[0,0,0],[0,0,0],[60,90,40],[120,170,80],[0,0,0]]}; }
  return sp; }
const CHEV=new THREE.Shape(); [[-0.32,-0.1],[0,0.12],[0.32,-0.1],[0.32,-0.24],[0,-0.02],[-0.32,-0.24]].forEach(([x,y],i)=>i?CHEV.lineTo(x,y):CHEV.moveTo(x,y)); CHEV.closePath();
const chev=(c,p,par,r,s=1)=>ext(c,'chevron',CHEV,0.03,p,par,r,s);
function rrect(w,h,r){ const s=new THREE.Shape(), x=w/2, y=h/2; s.moveTo(-x+r,-y); s.lineTo(x-r,-y); s.absarc(x-r,-y+r,r,-Hp,0,false); s.lineTo(x,y-r); s.absarc(x-r,y-r,r,0,Hp,false);
  s.lineTo(-x+r,y); s.absarc(-x+r,y-r,r,Hp,Math.PI,false); s.lineTo(-x,-y+r); s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI,false); return s; }
// fanion triangulaire (pointe vers +x)
function fanion(par,name,p,c,s=1){ const f=grp(name,p,par); prism(c,[0,0,0],[0.2*s,0.34*s,0.016],f,[0,0,-Hp]); return f; }
// drapeau en trois bandes articulées (Drapeau > Drapeau2 > Drapeau3) qui ondulent
function drapeau3(par,pos,cols,bw=0.14,bh=[0.24,0.24,0.24]){ let g=grp('Drapeau',pos,par);
  cols.forEach((c,i)=>{ if(i) g=grp('Drapeau'+(i+1),[bw,0,0],g); box(c,[bw+0.004,bh[i],0.016],[bw/2,0,0],g,null,0.004); }); }
const flot=(dur=4)=>({ Drapeau:wag(dur,4,12,'y'), Drapeau2:wag(dur,4,16,'y',-1), Drapeau3:wag(dur,4,20,'y') });

// ============================================================
// 1) PISTE
// ============================================================
// tuile de 2 × 2 dont le dessus est à y = 0 ; la piste la traverse le long de z
function tuile(root, pts=[]){
  box(DIRT,[2,0.12,2],[0,-0.14,0],root,null,0.02); box(GRASS,[2,0.1,2],[0,-0.05,0],root,null,0.02);
  const spec={};
  pts.forEach(([x,z],i)=>{ const g=grp('Touffe'+(i+1),[x,0,z],root);
    [[0,0,0.11],[0.04,0.02,0.08],[-0.04,-0.02,0.07]].forEach(([dx,dz,hh],k)=>cone(GRASS2,[dx,hh,dz],[0.03,hh,0.03],g,[0,0,(k-1)*-0.25]));
    spec['Touffe'+(i+1)]=wag(4,2,10,'z',i%2?1:-1); });
  return spec;
}
// ruban de piste de longueur L le long de z : bitume (dessus à y = 0,02), tirets blancs, bordures rouges et blanches
function route(par,L=2,o={}){ const n=Math.round(L/0.25);
  box(ROAD,[1.3,0.03,L],[0,0.005,0],par,null,0.012);
  if(!o.sansTirets) for(let i=0;i<4;i++) box(WHITE,[0.06,0.012,0.24],[0,0.017,-L/2+(i+0.5)*L/4],par,null,0.004);
  if(!o.sansBordure) for(const sx of [-1,1]) for(let i=0;i<n;i++) box((i+(sx>0?1:0))%2?RED:WHITE,[0.14,0.05,L/n],[sx*0.72,0.015,-L/2+(i+0.5)*L/n],par,null,0.015);
}
def('piste-droite',root=>{ const sp=tuile(root,[[-0.93,-0.6],[0.93,0.5]]); route(root); return { Repos:[4,sp] }; });
def('piste-virage',root=>{ const sp=tuile(root,[[-0.8,-0.8],[-0.55,-0.9]]);   // relie le bord +z au bord +x (centre de l'arc en x = 1, z = 1)
  const s=new THREE.Shape(); s.absarc(1,-1,1.65,Hp,Math.PI,false); s.absarc(1,-1,0.35,Math.PI,Hp,true); s.closePath();
  ext(ROAD,'virage',s,0.03,[0,0.005,0],root,[-Hp,0,0]);
  const arc=(r,n,f)=>{ for(let i=0;i<n;i++){ const a=(i+0.5)/n*Hp; f(i,[1-r*Math.cos(a),0,1-r*Math.sin(a)],[0,Math.PI-a,0],r*Hp/n); } };
  arc(1,3,(i,p,r)=>box(WHITE,[0.06,0.012,0.24],[p[0],0.017,p[2]],root,r,0.004));
  arc(1.72,10,(i,p,r,l)=>box(i%2?RED:WHITE,[0.14,0.05,l+0.02],[p[0],0.015,p[2]],root,r,0.015));
  arc(0.28,3,(i,p,r,l)=>box(i%2?WHITE:RED,[0.14,0.05,l+0.04],[p[0],0.015,p[2]],root,r,0.015));
  sph('#63de86',[0.9,0.06,0.9],[0.09,0.08,0.09],root);
  return { Repos:[4,sp] }; });
def('piste-montee',root=>{ const sp=tuile(root,[[-0.93,0.8],[0.93,0.75]]);   // rampe douce : y = 0 au bord +z, y = 0,5 au bord -z
  const w=new THREE.Shape(); w.moveTo(-1,0); w.lineTo(1,0); w.lineTo(1,0.488); w.lineTo(-1,-0.012); w.closePath();
  ext('#e3c08a','rampe',w,1.72,[0,0,0],root,[0,Hp,0]);
  const th=Math.atan(0.25), R=grp('Rampe',[0,0.25,0],root,[th,0,0]); route(R,Math.hypot(2,0.5));
  for (const sx of [-1,1]) for (const z of [-0.9,-0.3]) cyl(STONE,[sx*0.8,(1-z)*0.125-0.01,z],[0.06,(1-z)*0.125,0.06],root);
  return { Repos:[4,sp] }; });
def('piste-pont',root=>{ // pont au-dessus de l'eau : la piste reste à y = 0
  box('#2f7fd6',[2,0.1,2],[0,-0.25,0],root,null,0.02); box('#4fb3ff',[2,0.06,2],[0,-0.19,0],root,null,0.02);
  const sp={}; [[-0.55,-0.6],[0.5,-0.2],[-0.35,0.45],[0.6,0.7]].forEach(([x,z],i)=>{ const g=grp('Vague'+(i+1),[x,-0.158,z],root);
    sph('#d6f1ff',[0,0,0],[0.2,0.012,0.045],g); sph('#d6f1ff',[0.1,0,0.08],[0.09,0.01,0.03],g);
    sp['Vague'+(i+1)]={pt:[0,1,2,3,4],p:[0,1,0,-1,0].map(k=>[k*0.1*(i%2?1:-1),0,0]),st:[0,1,2,3,4],s:[1,[1.25,1,1],1,[0.75,1,1],1]}; });
  box(WOOD2,[1.72,0.09,2],[0,-0.04,0],root,null,0.02); route(root);
  for (const z of [-0.55,0.55]) for (const sx of [-1,1]) cyl(STONE,[sx*0.6,-0.14,z],[0.11,0.1,0.11],root);
  for (const sx of [-1,1]) { tor(RED,0.92,0.035,[sx*0.88,0.02,0],root,[0,Hp,0],Math.PI);
    for (const z of [-0.92,0.92]) { cyl(RED,[sx*0.88,0.1,z],[0.05,0.1,0.05],root); sph(GOLD,[sx*0.88,0.23,z],0.055,root); }
    for (const z of [-0.6,-0.3,0,0.3,0.6]) { const hh=Math.sqrt(0.92*0.92-z*z)+0.02; cyl(CREAM,[sx*0.88,hh/2,z],[0.012,hh/2,0.012],root); } }
  return { Repos:[4,sp] }; });
def('piste-tunnel',root=>{ const sp=tuile(root,[[-0.93,0.9],[0.93,-0.9]]); route(root,2,{sansBordure:true});
  const T=grp('Rocher',[0,0,0],root);
  for (const z of [-0.5,0,0.5]) mesh(geoCache.arche ||= noUV(new THREE.TorusGeometry(0.84,0.15,8,14,Math.PI)),z?'#9aa5b1':'#aab4bf',[0,0,z],[1,1.4,2.3],[0,0,0],T);
  [[-0.5,1.3,0.2,0.3],[0.45,1.32,-0.3,0.28],[0,1.42,-0.1,0.3],[-0.8,0.5,0.45,0.19],[0.8,0.45,-0.4,0.19],[0.8,0.9,0.3,0.18],[-0.8,0.95,-0.35,0.18]].forEach(([x,y,z,r],i)=>sph(i%2?'#8a94a0':'#b9c2cc',[x,y,z],[r,r*0.8,r],T));
  sph('#63de86',[0.1,1.6,0.05],[0.36,0.08,0.3],T); sph('#63de86',[-0.6,1.42,0.3],[0.2,0.05,0.18],T);
  [[0.3,1.68,0.15,'#ff8fa8'],[-0.1,1.68,-0.1,'#ffffff']].forEach(([x,y,z,c])=>{ sph(c,[x,y,z],[0.05,0.02,0.05],T); sph(GOLD,[x,y+0.015,z],0.018,T); });
  const l=grp('Lanterne',[0,1.12,0.72],root); cyl(WOOD,[0,0.06,0],[0.01,0.06,0.01],l); sph(GLOW(WARM),[0,-0.04,0],0.07,l);
  return { Repos:[4,{ ...sp, Lanterne:wag(4,2,10,'z') }] }; });
// arche au-dessus de la piste : deux piliers et une traverse
function arche(root,c,h=1.3){ const A=grp('Arche',[0,0,0],root);
  for (const sx of [-1,1]) { box(c,[0.16,h,0.16],[sx*0.9,h/2,0],A,null,0.05); box(STONE,[0.26,0.1,0.26],[sx*0.9,0.05,0],A,null,0.03); sph(GOLD,[sx*0.9,h+0.44,0],0.07,A); }
  return A; }
def('ligne-depart',root=>{ const sp=tuile(root,[[-0.93,-0.7],[0.93,0.7]]); route(root);
  box(WHITE,[1.3,0.012,0.12],[0,0.017,0.32],root,null,0.004);
  for (const x of [-0.33,0.33]) { box(WHITE,[0.4,0.012,0.05],[x,0.017,0.75],root,null,0.004); for (const s of [-1,1]) box(WHITE,[0.05,0.012,0.2],[x+s*0.2,0.017,0.83],root,null,0.004); }
  const A=arche(root,BLUE); box(BLUE,[1.96,0.36,0.16],[0,1.48,0],A,null,0.06); box(DARK,[1.06,0.3,0.1],[0,1.48,0.06],A,null,0.05);
  [['Rouge','#ff3b30','#8a4144',-0.32],['Orange','#ffa51f','#8a6a3a',0],['Vert','#34d95f','#3f7352',0.32]].forEach(([n,c,off,x])=>{
    sph(off,[x,1.48,0.1],[0.105,0.105,0.04],A); const g=grp('Feu'+n,[x,1.48,0.118],A); g.scale.setScalar(HID); sph(GLOW(c),[0,0,0],[0.12,0.12,0.05],g); });
  fanion(A,'FanionG',[-0.89,1.6,0],'#ffd166'); fanion(A,'FanionD',[0.89,1.6,0],'#ff6f91').rotation.y=Math.PI;
  for (const sx of [-1,1]) cyl(STEEL,[sx*0.9,1.58,0],[0.012,0.2,0.012],A);
  const on=(a,b)=>({st:[0,a,a+0.08,b,b+0.1,3.4],sa:[HID,HID,1,1,HID,HID]});
  return { Repos:[4,{ ...sp, FanionG:wag(4,4,18,'y'), FanionD:wag(4,4,18,'y',-1) }],
    Depart:[3.4,{ FeuRouge:on(0.2,1.1), FeuOrange:on(1.1,2.0), FeuVert:{st:[0,2.0,2.08,2.25,3.0,3.2,3.4],sa:[HID,HID,1.25,1,1,HID,HID]},
      Arche:{st:[0,2.0,2.15,2.35,2.6,3.4],s:[1,1,[1.03,0.95,1.03],[0.98,1.04,0.98],1,1]} }] }; });
def('ligne-arrivee',root=>{ const sp=tuile(root,[[-0.93,-0.7],[0.93,0.7]]); route(root);
  for (let r=0;r<2;r++) for (let c=0;c<13;c++) box((r+c)%2?WHITE:DARK,[0.1,0.012,0.1],[-0.6+c*0.1,0.018,0.25+r*0.1],root,null,0.003);
  const A=arche(root,'#ff5a5f');
  for (let r=0;r<3;r++) for (let c=0;c<16;c++) box((r+c)%2?WHITE:DARK,[0.12,0.12,0.14],[-0.9+c*0.12,1.36+r*0.12,0],A,null,0.01);
  box(GOLD,[2.0,0.05,0.18],[0,1.3,0],A,null,0.02); box(GOLD,[2.0,0.05,0.18],[0,1.66,0],A,null,0.02);
  const e=grp('Etoile',[0,1.9,0],A); star(GOLD,[0,0,0],0.17,e);
  fanion(A,'FanionG',[-0.89,1.6,0.1],'#4f9dff'); fanion(A,'FanionD',[0.89,1.6,0.1],'#34c759').rotation.y=Math.PI;
  return { Repos:[4,{ ...sp, FanionG:wag(4,4,18,'y'), FanionD:wag(4,4,18,'y',-1), Etoile:{...rot('y',[0,1,2,3,4],[0,25,0,-25,0]),st:[0,1,2,3,4],s:[1,1.12,1,1.12,1]} }] }; });
def('bordure-rouge-blanche',root=>{ const C=corps(root); for (let i=0;i<8;i++) box(i%2?WHITE:RED,[0.18,0.09,0.25],[0,0.045,-0.875+i*0.25],C,null,0.03);
  return { Repos:[4,{Corps:breath(4,0.03)}] }; });
def('plaque-turbo',root=>{ const C=corps(root); box('#ff9f1c',[1.2,0.03,1.3],[0,0.015,0],C,null,0.012); box(DARK,[1.08,0.03,1.18],[0,0.02,0],C,null,0.012);
  const sp={}; for (let i=0;i<3;i++){ const z=0.42-i*0.36; chev('#a8581a',[0,0.036,z],C,[-Hp,0,0],1.1);
    const g=grp('Fleche'+(i+1),[0,0.05,z],C); g.scale.setScalar(HID); chev(GLOW('#ffe14d'),[0,0,0],g,[-Hp,0,0],1.1);
    const a=0.1+i*0.4; sp['Fleche'+(i+1)]={st:[0,a,a+0.08,a+0.4,a+0.5,1.6],sa:[HID,HID,1.1,1,HID,HID]}; }
  return { Repos:[1.6,sp] }; });
def('boite-surprise',root=>{ const B=grp('Boite',[0,0.75,0],root); box('#ffd23d',[0.56,0.56,0.56],[0,0,0],B,null,0.07);
  let k=0; for (const x of [-1,1]) for (const y of [-1,1]) for (const z of [-1,1]) sph(CONF[k++%6],[x*0.25,y*0.25,z*0.25],0.075,B);
  [[[0,0,0.285],[0,0,0]],[[0.285,0,0],[0,Hp,0]],[[0,0,-0.285],[0,Math.PI,0]],[[-0.285,0,0],[0,-Hp,0]],[[0,0.285,0],[-Hp,0,0]]].forEach(([p,r],i)=>star(i%2?'#ff5a5f':'#ffffff',p,[0.15,0.15,0.1],B,r));
  const E=grp('Eclats',[0,0.75,0],root); E.scale.setScalar(HID);
  for (let i=0;i<8;i++){ const g=grp('Eclat'+(i+1),[0,0,0],E); star(i%2?GLOW('#fff2a8'):CONF[i%6],[0,0,0],0.16,g,[-0.6,0.6,0]); }
  return { Repos:[4,{ Boite:{...spin(4,'y'),...bob(4,0.1)} }],
    // Ouverture : la boîte gonfle, éclate en étoiles et disparaît (dernière pose : boîte ouverte, donc absente)
    Ouverture:[1.6,{ Boite:{st:[0,0.18,0.32,0.46,0.56,1.6],sa:[1,[1.2,0.82,1.2],[0.88,1.22,0.88],1.3,HID,HID]},
      Eclats:{st:[0,0.46,0.56,1.3,1.55,1.6],sa:[HID,HID,1,1,HID,HID]}, ...gerbe('Eclat',8,0.5,1.05,1.6,{vh:0.9,vy:1.7}) }] }; });
def('piece-etoile',root=>{ const P=grp('Piece',[0,0.5,0],root); cyl(GOLD,[0,0,0],[0.3,0.035,0.3],P,[Hp,0,0]); tor('#ffe27a',0.3,0.04,[0,0,0],P);
  for (const s of [-1,1]) star(GLOW('#fff2a8'),[0,0,s*0.035],[0.17,0.17,0.09],P);
  return { Repos:[2,{ Piece:{...spin(2,'y'),...bob(2,0.08)} }] }; });
const GORE=noUV(new THREE.SphereGeometry(1,3,14,0,Math.PI/4));
def('ballon-geant',root=>{ const C=grp('Corps',[0,0.5,0],root);   // montgolfière : la nacelle flotte à 0,5 au-dessus de l'origine
  const cols=['#ff5a5f','#fff6e5','#4f9dff','#ffd166'];
  for (let i=0;i<8;i++) mesh(GORE,cols[i%4],[0,1.75,0],[0.8,0.92,0.8],[0,i*Math.PI/4,0],C);
  cyl('#ff9f1c',[0,0.87,0],[0.2,0.07,0.2],C); sph(GOLD,[0,2.68,0],0.07,C);
  for (let i=0;i<8;i++){ const a=i*Math.PI/4+Math.PI/8; star(i%2?'#ffffff':GOLD,[Math.sin(a)*0.79,1.75,Math.cos(a)*0.79],[0.09,0.09,0.05],C,[0,a,0]); }
  box(WOOD2,[0.38,0.26,0.38],[0,0.13,0],C,null,0.05); box(WOOD,[0.42,0.05,0.42],[0,0.26,0],C,null,0.02);
  for (const sx of [-1,1]) for (const s of [-1,1]) cyl(CREAM,[sx*0.17,0.55,s*0.17],[0.01,0.28,0.01],C);
  for (const sx of [-1,1]) sph('#e3c08a',[sx*0.22,0.12,0],[0.05,0.07,0.05],C);
  const f=grp('Flamme',[0,0.7,0],C); cone(GLOW('#ff9f1c'),[0,0.06,0],[0.05,0.08,0.05],f);
  return { Repos:[4,{ Corps:{pt:[0,2,4],p:[[0,0,0],[0,0.16,0],[0,0,0]],...wag(4,2,3,'z')}, Flamme:{st:[0,0.5,1,1.5,2,2.5,3,3.5,4],s:[1,1.4,1,1.4,1,1.4,1,1.4,1]} }] }; });
def('tribune',root=>{ const C=corps(root), sp={Corps:breath(4,0.008)};
  for (let i=0;i<3;i++){ box(STONE,[1.9,0.22*(i+1),0.34],[0,0.11*(i+1),0.34-i*0.33],C,null,0.03);
    for (let k=0;k<6;k++) box(CONF[(k+i*2)%6],[0.24,0.06,0.22],[-0.75+k*0.3,0.22*(i+1)+0.02,0.36-i*0.33],C,null,0.02); }
  box(BLUE,[1.9,1.1,0.08],[0,0.55,-0.52],C,null,0.03);
  for (const sx of [-1,1]) { cyl(STEEL,[sx*0.93,0.7,0.46],[0.025,0.7,0.025],C); cyl(STEEL,[sx*0.93,0.8,-0.5],[0.025,0.8,0.025],C); }
  for (let k=0;k<5;k++) box(k%2?WHITE:'#ff5a5f',[0.4,0.06,1.16],[-0.8+k*0.4,1.5,-0.02],C,[0.1,0,0],0.02);
  for (let k=0;k<5;k++){ fanion(C,'Fanion'+(k+1),[-0.8+k*0.4,1.62,0.5],CONF[k],0.8); cyl(STEEL,[-0.8+k*0.4-0.012,1.56,0.5],[0.01,0.13,0.01],C); sp['Fanion'+(k+1)]=wag(4,4,18,'y',k%2?1:-1); }
  return { Repos:[4,sp] }; });
def('drapeau-controle',root=>{ const C=corps(root); cyl('#3a3f5c',[0,0.04,0],[0.18,0.04,0.18],C); cyl(STEEL,[0,0.72,0],[0.025,0.66,0.025],C); sph(GOLD,[0,1.42,0],0.05,C);
  drapeau3(C,[0.025,1.18,0],[ORANGE,CREAM,ORANGE],0.17,[0.36,0.25,0.13]);
  return { Repos:[4,flot()] }; });
def('cones',root=>{ const sp={}; [[0,0.22],[-0.3,-0.16],[0.32,-0.12]].forEach(([x,z],i)=>{ const g=grp('Cone'+(i+1),[x,0,z],root);
    box(ORANGE,[0.26,0.04,0.26],[0,0.02,0],g,null,0.015); cone(ORANGE,[0,0.23,0],[0.1,0.2,0.1],g); cyl(WHITE,[0,0.2,0],[0.063,0.035,0.063],g); sph(ORANGE,[0,0.425,0],0.022,g);
    sp['Cone'+(i+1)]=wag(4,2,5,i%2?'x':'z',i%2?1:-1); });
  return { Repos:[4,sp] }; });
def('pneus-empiles',root=>{ const C=corps(root);
  [DARK,WHITE,'#ff5a5f'].forEach((c,i)=>tor(c,0.2,0.09,[-0.18,0.09+i*0.175,0],C,[Hp,0,0]));
  [DARK,'#ffd166'].forEach((c,i)=>tor(c,0.2,0.09,[0.36,0.09+i*0.175,0.1],C,[Hp,0,0]));
  return { Repos:[4,{Corps:breath(4,0.05)}] }; });
def('panneau-fleche',root=>{ const C=corps(root); for (const sx of [-1,1]) cyl(WOOD,[sx*0.38,0.3,0],[0.035,0.3,0.035],C);
  box(DARK,[1.06,0.56,0.05],[0,0.82,0],C,null,0.06); box('#ffd23d',[0.98,0.48,0.04],[0,0.82,0.012],C,null,0.02);
  const sp={}; for (let i=0;i<3;i++){ const g=grp('Chevron'+(i+1),[-0.24+i*0.24,0.82,0.045],C); chev('#ff3b30',[0,0,0],g,[0,0,-Hp],0.55);
    const a=i*0.3; sp['Chevron'+(i+1)]={st:[0,0.2+a,0.4+a,0.6+a,2],s:[1,1,1.3,1,1]}; }
  return { Repos:[2,sp] }; });

// ============================================================
// 2) ÎLES THÉMATIQUES (socles de 4 × 4, dessus à y = 0)
// ============================================================
function dalle(c,key,w,r,dp,ytop,par){ const g=geoCache['s'+key] ||= noUV(new THREE.ExtrudeGeometry(rrect(w-0.06,w-0.06,r),{depth:dp-0.06,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:2,curveSegments:6}).translate(0,0,-(dp-0.03)).rotateX(-Hp));
  return mesh(g,c,[0,ytop,0],1,[0,0,0],par); }
function socle(root,c=GRASS){ const S=grp('Socle',[0,0,0],root);
  dalle(c,'ile1',4,0.8,0.14,0,S); dalle(DIRT,'ile2',3.86,0.74,0.24,-0.13,S); dalle('#a8713f','ile3',3.3,0.6,0.22,-0.36,S); sph('#8f5f35',[0,-0.56,0],[1.2,0.22,1.2],S); return S; }
const ile=(name,c,build)=>def(name,root=>{ socle(root,c); const D=grp('Decor',[0,0,0],root); boxSeg=1; const sp=build(D); boxSeg=2; return { Repos:[4,sp] }; });
function arbre(par,name,p,s=1,c=['#3ecf6a','#63de86','#8be8a4']){ const g=gg(p,par,null,s); cyl(WOOD,[0,0.3,0],[0.1,0.3,0.1],g);
  const f=grp(name,[0,0.55,0],g); sph(c[0],[0,0.4,0],0.46,f); sph(c[1],[-0.27,0.22,0.12],0.28,f); sph(c[1],[0.28,0.27,-0.05],0.3,f); sph(c[2],[0.02,0.7,0.05],0.24,f); return f; }
function sapin(par,name,p,s=1){ const g=gg(p,par,null,s); cyl(WOOD,[0,0.15,0],[0.09,0.15,0.09],g);
  const f=grp(name,[0,0.25,0],g); cone('#1f9d55',[0,0.3,0],[0.5,0.3,0.5],f); cone('#2bb673',[0,0.62,0],[0.4,0.27,0.4],f); cone('#4fd18b',[0,0.9,0],[0.28,0.24,0.28],f); return f; }
function lampadaire(par,name,p,s=1){ const g=gg(p,par,null,s); cyl('#3a3f5c',[0,0.04,0],[0.12,0.04,0.12],g); cyl('#3a3f5c',[0,0.6,0],[0.035,0.56,0.035],g); cyl('#3a3f5c',[0,1.14,0],[0.09,0.025,0.09],g);
  const l=grp(name,[0,1.28,0],g); sph(GLOW('#fff2a8'),[0,0,0],0.13,l); cone('#3a3f5c',[0,1.45,0],[0.16,0.06,0.16],g); return {st:[0,1,2,3,4],s:[1,1.12,1,1.12,1]}; }
// petit bâtiment : fenêtres sur les faces +z et +x (celles que voit la caméra)
function immeuble(par,p,[w,h,dd],c,toit,toitC,rows,cols,o={}){ const g=gg(p,par);
  box(c,[w,h,dd],[0,h/2,0],g,null,0.06);
  if (toit==='pignon') prism(toitC,[0,h-0.01,0],[w+0.14,o.th??0.36,dd+0.12],g); else box(toitC,[w+0.08,0.08,dd+0.08],[0,h+0.04,0],g,null,0.03);
  const y0=o.porte===false?0.2:0.42, dy=(h-y0-0.08)/rows;
  for (let r=0;r<rows;r++) { for (let k=0;k<cols;k++) box(SKY,[0.15,Math.min(0.18,dy*0.7),0.02],[(k-(cols-1)/2)*(w/(cols+0.4)),y0+dy*(r+0.5),dd/2+0.004],g,null,0.006);
    for (let k=0;k<cols;k++) box(SKY,[0.02,Math.min(0.18,dy*0.7),0.15],[w/2+0.004,y0+dy*(r+0.5),(k-(cols-1)/2)*(dd/(cols+0.4))],g,null,0.006); }
  if (o.porte!==false) { box(o.porteC??WOOD,[0.2,0.32,0.02],[0,0.16,dd/2+0.006],g,null,0.006); sph(GOLD,[0.06,0.16,dd/2+0.02],0.015,g); }
  return g; }
function fumee(par,name,p){ const f=grp(name,p,par); sph('#ffffff',[0,0,0],0.07,f); sph('#ffffff',[0.05,0.1,0],0.05,f); return {pt:[0,2,4],p:[[0,0,0],[0,0.1,0],[0,0,0]],st:[0,2,4],s:[1,1.25,1]}; }
function champi(par,p,s,c){ const g=gg(p,par,null,s); cyl(CREAM,[0,0.12,0],[0.07,0.12,0.07],g); sph(c,[0,0.27,0],[0.22,0.13,0.22],g);
  [[0,0.39,0.04],[0.12,0.33,0.1],[-0.13,0.32,0.05],[0.02,0.33,-0.14]].forEach(q=>sph('#ffffff',q,[0.04,0.025,0.04],g)); }
function livre(par,p,[w,h,dd],c,r){ const g=gg(p,par,r); box(c,[w,h,dd],[0,0,0],g,null,0.03); box('#fffdf5',[w-0.05,h-0.07,dd+0.012],[0.04,0,0],g,null,0.01); return g; }
// gouttes qui tombent en boucle (elles rétrécissent en bas et reviennent cachées)
function pluie(prefix,n,fall){ const sp={}; for (let i=0;i<n;i++){ const a=0.1+i*0.2;
  sp[prefix+(i+1)]={pt:[0,a,a+0.7,a+0.9,2+a,2+a+0.7,2+a+0.9,4],p:[0,0,1,0,0,1,0,0].map(k=>[0,-fall*k,0]),lin:true,
    st:[0,a+0.55,a+0.7,a+0.9,a+1,2+a+0.55,2+a+0.7,2+a+0.9,2+a+1,4],s:[1,1,HID,HID,1,1,HID,HID,1,1]}; } return sp; }

ile('ile-foret','#6fd45a',D=>{ const sp={};   // forêt : I.A. et jeux de logique
  [[-1.3,-1.15,1.1],[1.2,-1.3,0.95],[-1.45,0.55,0.8]].forEach(([x,z,s],i)=>{ arbre(D,'Arbre'+(i+1),[x,0,z],s); sp['Arbre'+(i+1)]={...wag(4,2,4,'z',i%2?1:-1),...breath(4,0.02)}; });
  [[0,-1.38,1.05],[1.45,0.15,0.9],[-0.65,-0.95,0.8]].forEach(([x,z,s],i)=>{ sapin(D,'Sapin'+(i+1),[x,0,z],s); sp['Sapin'+(i+1)]=wag(4,2,3.5,'z',i%2?-1:1); });
  champi(D,[-0.75,0,1.35],1,'#ff5a5f'); champi(D,[-1.05,0,1.15],0.65,'#ff9f1c'); champi(D,[1.5,0,-0.55],0.7,'#b565e0');
  cyl(WOOD,[0,0.13,0.15],[0.36,0.13,0.36],D); cyl('#e3b98a',[0,0.262,0.15],[0.31,0.006,0.31],D); tor(WOOD2,0.17,0.012,[0,0.268,0.15],D,[Hp,0,0]);
  const o=grp('Orbe',[0,0.74,0.15],D); box(GLOW('#5cf2ff'),[0.26,0.26,0.26],[0,0,0],o,[0.62,0.78,0],0.04); tor('#ffffff',0.27,0.012,[0,0,0],o,[Hp,0,0]);
  sp.Orbe={...spin(4,'y'),...bob(4,0.1)};
  for (let i=0;i<9;i++){ const a=i*0.5+0.5, r=0.55+i*0.1; sph(GLOW(i%2?'#b3f7ff':'#fff2a8'),[Math.cos(a)*r,0.02,0.15+Math.sin(a)*r],[0.055,0.02,0.055],D); }
  box('#b565e0',[0.36,0.36,0.36],[0.85,0.18,1.0],D,[0,0.5,0],0.04); cyl('#4f9dff',[0.3,0.15,1.45],[0.15,0.15,0.15],D); sph('#ff5a5f',[0.3,0.44,1.45],0.15,D); pyr('#ffd166',[1.3,0,1.05],[0.4,0.44,0.4],D);
  const l=grp('Lucioles',[0,0.95,0.1],D); for (let i=0;i<6;i++){ const a=i*1.047, r=0.7+(i%3)*0.3; sph(GLOW('#fff2a8'),[Math.cos(a)*r,(i%3)*0.18-0.1,Math.sin(a)*r],0.035,l); }
  sp.Lucioles=spin(4,'y',-360);
  return sp; });

ile('ile-ville','#8fd96a',D=>{ const sp={};   // ville : citoyenneté
  box(ROAD,[0.6,0.02,3.9],[0,0.006,0],D,null,0.008); box(ROAD,[3.9,0.022,0.6],[0,0.0065,0],D,null,0.008);
  for (let k=0;k<4;k++) { box(WHITE,[0.09,0.01,0.3],[-0.2+k*0.133,0.016,0.55],D,null,0.003); box(WHITE,[0.3,0.01,0.09],[0.55,0.016,-0.2+k*0.133],D,null,0.003); }
  for (const z of [1.1,1.6,-0.9,-1.5]) box(WHITE,[0.05,0.01,0.22],[0,0.016,z],D,null,0.003);
  for (const x of [-1.5,-0.9,1.1,1.6]) box(WHITE,[0.22,0.01,0.05],[x,0.016,0],D,null,0.003);
  // mairie : colonnes, fronton et drapeau bleu-blanc-rouge
  const m=immeuble(D,[-1.12,0,-1.15],[1.15,0.75,0.9],CREAM,'pignon','#e85d4a',1,2,{porteC:BLUE});
  for (const x of [-0.42,-0.16,0.16,0.42]) cyl(WHITE,[x,0.34,0.56],[0.04,0.34,0.04],m);
  box(WHITE,[1.05,0.07,0.24],[0,0.71,0.54],m,null,0.02); box(STONE,[1.1,0.05,0.3],[0,0.025,0.55],m,null,0.02);
  cyl(STEEL,[0,1.32,0.2],[0.016,0.3,0.016],m); sph(GOLD,[0,1.64,0.2],0.03,m); drapeau3(m,[0.016,1.48,0.2],['#2f6fe4','#ffffff','#f0443e'],0.12,[0.2,0.2,0.2]); Object.assign(sp,flot());
  // immeubles, maison, parc
  const t=immeuble(D,[1.15,0,-1.15],[0.9,1.5,0.9],'#5aa9ff','plat','#2b3a67',4,3); cyl(STEEL,[0.25,1.75,-0.2],[0.012,0.2,0.012],t); sph('#ff4d6d',[0.25,1.97,-0.2],0.035,t);
  immeuble(D,[-1.2,0,1.15],[0.9,0.6,0.8],'#ffb347','pignon','#e85d4a',1,2);
  sp.Fumee=fumee(D,'Fumee',[-1.45,1.18,1.0]); box('#f6f1e7',[0.14,0.3,0.14],[-1.45,0.95,1.0],D,null,0.03);
  arbre(D,'Arbre1',[1.5,0,1.45],0.7); sp.Arbre1=wag(4,2,4,'z'); arbre(D,'Arbre2',[-0.55,0,1.6],0.5); sp.Arbre2=wag(4,2,4,'z',-1);
  sp.Lampe=lampadaire(D,'Lampe',[0.5,0,0.5],0.8);
  // urne et bulletin de vote
  box(WOOD,[0.36,0.3,0.36],[1.05,0.15,1.05],D,null,0.03); box('#eaf6ff',[0.3,0.28,0.3],[1.05,0.44,1.05],D,null,0.03); box(WHITE,[0.34,0.05,0.34],[1.05,0.6,1.05],D,null,0.02); box('#3a2a45',[0.16,0.012,0.03],[1.05,0.627,1.05],D,null,0.004);
  const bu=grp('Bulletin',[1.05,0.8,1.05],D); box(WHITE,[0.12,0.16,0.012],[0,0,0],bu,null,0.004);
  sp.Bulletin={pt:[0,1,1.5,2.5,3,4],p:[[0,0,0],[0,0,0],[0,-0.12,0],[0,-0.12,0],[0,0,0],[0,0,0]]};
  box(DIRT,[0.6,0.04,0.2],[1.5,0.2,0.72],D,null,0.015); for (const s of [-1,1]) box('#3a3f5c',[0.04,0.2,0.16],[1.5+s*0.24,0.1,0.72],D,null,0.012);
  return sp; });

ile('ile-monde','#ffe3a3',D=>{ const sp={};   // monde : géographie
  cyl(STEEL,[0,0.06,0],[0.42,0.06,0.42],D); cyl(STEEL,[0,0.22,0],[0.08,0.14,0.08],D);
  const axe=grp('GlobeAxe',[0,1.12,0],D,[0,0,0.4]); cyl(STEEL,[0,0,0],[0.02,0.9,0.02],axe); tor(GOLD,0.84,0.03,[0,0,0],axe,[0,0,-Hp],Math.PI);
  const gl=grp('Globe',[0,0,0],axe); sph('#2f8fff',[0,0,0],0.72,gl);
  [[0.2,0.5,1],[0.9,0.3,0.4],[-0.6,0.6,0.6],[-1,-0.1,0.2],[0.3,-0.5,-1],[-0.3,0.4,-1],[0.8,-0.6,0.3],[-0.4,-0.7,0.6],[0.5,0.7,-0.5],[1,0.1,-0.6],[-0.8,0.2,-0.6]].forEach((v,i)=>patch('#4cd964',v,0.712,[0.29-(i%3)*0.045,0.2+(i%2)*0.07,0.03],gl));
  patch('#ffffff',[0,1,0.05],0.712,[0.22,0.22,0.03],gl); patch('#ffffff',[0,-1,0.05],0.712,[0.18,0.18,0.03],gl);
  sp.Globe=spin(4,'y');
  // petit avion et nuage qui tournent autour du globe
  const or=grp('Orbite',[0,1.2,0],D), av=gg([1.2,0.3,0],or); sph(WHITE,[0,0,0],[0.06,0.06,0.2],av); box('#ff5a5f',[0.44,0.02,0.11],[0,0.01,0.03],av,null,0.008); box('#ff5a5f',[0.16,0.02,0.07],[0,0.01,-0.17],av,null,0.008); box('#ff5a5f',[0.02,0.1,0.07],[0,0.05,-0.17],av,null,0.008); sph(SKY,[0,0.04,0.08],[0.04,0.03,0.06],av);
  const nu=gg([-1.15,-0.05,0.3],or); sph(WHITE,[0,0,0],[0.2,0.12,0.14],nu); sph(WHITE,[0.15,-0.02,0],0.1,nu); sph(WHITE,[-0.14,-0.02,0.02],0.09,nu);
  sp.Orbite=spin(4,'y',-360);
  // palmier, pyramide, igloo, cactus, montagne, rose des vents
  const pa=gg([-1.35,0,1.15],D); [[0,0.12,0],[0.03,0.34,0],[0.08,0.56,0],[0.15,0.77,0]].forEach(([x,y],i)=>cyl(i%2?'#b97a45':WOOD2,[x,y,0],[0.07-i*0.006,0.12,0.07-i*0.006],pa,[0,0,-0.12*i]));
  const pl=grp('Palme',[0.19,0.92,0],pa); for (let k=0;k<6;k++){ const a=k*Math.PI/3; sph(k%2?'#3ecf6a':'#2bb673',[Math.cos(a)*0.27,-0.05,Math.sin(a)*0.27],[0.3,0.03,0.1],pl,[0,-a,-0.35]); }
  sph(WOOD,[0.05,-0.06,0.05],0.055,pl); sph(WOOD,[-0.05,-0.07,-0.02],0.055,pl); sp.Palme=wag(4,2,5,'z');
  pyr('#f0c36a',[1.3,0,-1.2],[0.95,0.75,0.95],D); box('#8a5a2e',[0.14,0.2,0.02],[1.3,0.1,-0.74],D,null,0.006);
  sph(WHITE,[-1.3,0,-1.25],[0.42,0.34,0.42],D); sph('#dff3ff',[-1.3,0,-0.92],[0.16,0.19,0.14],D); sph('#3a2a45',[-1.3,0,-0.8],[0.09,0.13,0.04],D);
  cone('#9aa5b1',[0,0.45,-1.5],[0.5,0.45,0.42],D); cone(WHITE,[0,0.75,-1.5],[0.19,0.17,0.16],D);
  const ca=gg([1.4,0,1.15],D); sph('#3bb273',[0,0.3,0],[0.12,0.3,0.12],ca); sph('#3bb273',[0.17,0.34,0],[0.06,0.13,0.06],ca); sph('#3bb273',[-0.16,0.26,0],[0.055,0.11,0.055],ca); sph('#ff8fa8',[0,0.61,0],0.04,ca);
  const ro=grp('Rose',[0,0.03,1.45],D); cyl(CREAM,[0,0,0],[0.3,0.012,0.3],ro); star('#ff5a5f',[0,0.015,0],[0.26,0.26,0.06],ro,[-Hp,0,0]); sph(GOLD,[0,0.04,0],0.04,ro);
  sp.Rose=rot('y',[0,1,2,3,4],[0,30,0,-30,0]);
  return sp; });

// cadran d'horloge sans chiffres (aiguille des minutes animée)
function cadran(par,p,ry,name,R=0.32){ const g=gg(p,par,[0,ry,0]);
  cyl('#fffdf5',[0,0,0],[R,0.02,R],g,[Hp,0,0]); tor(WOOD,R,0.035,[0,0,0.012],g);
  for (let i=0;i<12;i++){ const a=i*Math.PI/6; sph(i%3?'#b9b3c7':'#3a2a45',[Math.sin(a)*R*0.78,Math.cos(a)*R*0.78,0.024],i%3?0.015:0.026,g); }
  const mi=grp(name,[0,0,0.036],g); box('#3a2a45',[0.034,R*0.72,0.014],[0,R*0.31,0],mi,null,0.006);
  const he=gg([0,0,0.05],g,[0,0,-1.05]); box('#e63946',[0.044,R*0.5,0.014],[0,R*0.2,0],he,null,0.006); sph(GOLD,[0,0,0.062],0.033,g); }
ile('ile-temps','#9be07a',D=>{ const sp={};   // temps : horloges et frise
  box('#ff9f1c',[0.85,1.7,0.85],[-1.0,0.85,-1.0],D,null,0.07); pyr('#d94f30',[-1.0,1.69,-1.0],[1.05,0.6,1.05],D); box(STONE,[0.95,0.1,0.95],[-1.0,0.05,-1.0],D,null,0.03);
  box(WOOD,[0.24,0.36,0.02],[-1.0,0.18,-0.57],D,null,0.006); sph(GOLD,[-1.0,2.32,-1.0],0.05,D);
  cadran(D,[-1.0,1.2,-0.565],0,'AiguilleMinutes'); cadran(D,[-0.565,1.2,-1.0],Hp,'AiguilleMinutes2');
  sp.AiguilleMinutes=spin(4,'z',-360); sp.AiguilleMinutes2=spin(4,'z',-360);
  const sa=grp('Sablier',[1.05,0.72,-0.9],D); sa.scale.setScalar(2.3);
  cone(SKY,[0,-0.12,0],[0.11,0.12,0.11],sa); cone(SKY,[0,0.12,0],[0.11,0.12,0.11],sa,[Math.PI,0,0]);
  cone('#ffd166',[0,-0.17,0],[0.075,0.07,0.075],sa); cone('#ffd166',[0,0.165,0],[0.06,0.045,0.06],sa,[Math.PI,0,0]);
  for (const sy of [-1,1]) cyl(WOOD,[0,sy*0.26,0],[0.14,0.025,0.14],sa);
  for (let i=0;i<3;i++){ const a=i*2.094; cyl(WOOD,[Math.cos(a)*0.12,0,Math.sin(a)*0.12],[0.012,0.25,0.012],sa); }
  sp.Sablier={rt:[0,1,1.3,1.6,3,3.3,3.6,4],r:[0,0,90,180,180,270,360,360].map(a=>[0,0,a]),lin:true};
  // frise du temps : des pas colorés de plus en plus hauts, sans aucune date
  for (let i=0;i<8;i++){ const x=-1.5+i*0.43, z=1.25+0.3*Math.sin(i*0.9), hh=0.1+i*0.045;
    cyl(CONF[i%6],[x,0.02,z],[0.17,0.02,0.17],D); cyl(CREAM,[x,0.04+hh,z],[0.02,hh,0.02],D); sph(CONF[i%6],[x,0.06+hh*2,z],0.055,D);
    if (i<7) { const x2=x+0.43, z2=1.25+0.3*Math.sin((i+1)*0.9); sph(WHITE,[(x+x2)/2,0.012,(z+z2)/2],[0.035,0.01,0.035],D); } }
  // cadran solaire et pendule
  cyl(STONE,[-0.15,0.06,0.2],[0.42,0.06,0.42],D); for (let i=0;i<8;i++){ const a=i*Math.PI/4; sph('#b9b3c7',[-0.15+Math.cos(a)*0.34,0.125,0.2+Math.sin(a)*0.34],[0.03,0.01,0.03],D); }
  prism('#3a3f5c',[-0.15,0.12,0.2],[0.4,0.3,0.03],D,[0,0.6,0]);
  for (const s of [-1,1]) cyl(WOOD,[1.25+s*0.28,0.55,0.25],[0.035,0.55,0.035],D); box(WOOD,[0.7,0.07,0.1],[1.25,1.1,0.25],D,null,0.025);
  const pe=grp('Pendule',[1.25,1.07,0.25],D); cyl(STEEL,[0,-0.32,0],[0.012,0.32,0.012],pe); cyl(GOLD,[0,-0.68,0],[0.13,0.025,0.13],pe,[Hp,0,0]);
  sp.Pendule=wag(4,4,24,'z');
  return sp; });

ile('ile-chateau','#8fd96a',D=>{ const sp={}, K=gg([0,0,-0.3],D), ST='#ddd6c9', ST2='#c9c1b2';   // château : histoire
  for (const z of [-0.75,0.75]) box(ST,[1.9,0.75,0.16],[0,0.375,z],K,null,0.03);
  for (const x of [-0.95,0.95]) box(ST,[0.16,0.75,1.5],[x,0.375,0],K,null,0.03);
  for (let i=0;i<5;i++) if (i!==2) box(ST,[0.16,0.12,0.18],[-0.56+i*0.28,0.8,0.75],K,null,0.02);
  for (let i=0;i<4;i++) for (const x of [-0.95,0.95]) box(ST,[0.18,0.12,0.16],[x,0.8,-0.42+i*0.28],K,null,0.02);
  let k=0; for (const x of [-0.95,0.95]) for (const z of [-0.75,0.75]) { k++; cyl(ST2,[x,0.6,z],[0.3,0.6,0.3],K);
    for (let i=0;i<6;i++){ const a=i*Math.PI/3; box(ST2,[0.12,0.12,0.12],[x+Math.cos(a)*0.25,1.25,z+Math.sin(a)*0.25],K,[0,-a,0],0.02); }
    cone(k%2?'#e63946':BLUE,[x,1.46,z],[0.22,0.26,0.22],K); cyl(STEEL,[x,1.82,z],[0.012,0.12,0.012],K);
    fanion(K,'Fanion'+k,[x+0.012,1.86,z],k%2?'#ffd166':'#ff6f91',0.7); sp['Fanion'+k]=wag(4,4,18,'y',k%2?1:-1);
    box('#3a2a45',[0.06,0.16,0.02],[x,0.8,z+0.3],K,null,0.006); }
  box(STONE,[0.8,1.35,0.7],[0,0.675,-0.1],K,null,0.06); pyr(BLUE,[0,1.34,-0.1],[0.95,0.5,0.85],K);
  for (const x of [-0.2,0.2]) box('#3a2a45',[0.08,0.2,0.02],[x,1.0,0.255],K,null,0.006);
  cyl(STEEL,[0,1.98,-0.1],[0.014,0.16,0.014],K); fanion(K,'Fanion5',[0.014,2.04,-0.1],'#e63946',0.9); sp.Fanion5=wag(4,4,18,'y');
  box('#3a2a45',[0.44,0.42,0.02],[0,0.21,0.835],K,null,0.006); cyl('#3a2a45',[0,0.42,0.835],[0.22,0.01,0.22],K,[Hp,0,0]);
  box('#4fb3ff',[1.5,0.02,0.4],[0,0.006,0.85],D,null,0.008);
  const pl=grp('PontLevis',[0,0.04,0.56],D); box(WOOD2,[0.44,0.04,0.62],[0,0,0.31],pl,null,0.015); for (const z of [0.12,0.31,0.5]) box(WOOD,[0.46,0.02,0.04],[0,0.022,z],pl,null,0.008);
  sp.PontLevis=rot('x',[0,1,2,3,4],[0,0,-30,0,0]);
  box('#f2d6a2',[0.44,0.02,0.75],[0,0.006,1.55],D,null,0.008);
  arbre(D,'Arbre1',[-1.45,0,1.4],0.75); sp.Arbre1=wag(4,2,4,'z'); sapin(D,'Sapin1',[1.45,0,1.4],0.85); sp.Sapin1=wag(4,2,3.5,'z',-1);
  return sp; });

ile('ile-londres-imaginaire','#c3cad6',D=>{ const sp={};   // ville anglaise imaginaire : anglais (aucun monument réel)
  box(ROAD,[3.9,0.02,0.75],[0,0.006,1.0],D,null,0.008); for (const x of [-1.5,-0.75,0,0.75,1.5]) box(WHITE,[0.3,0.01,0.05],[x,0.016,1.0],D,null,0.003);
  // bus rouge à étage, stylisé
  const bus=grp('Bus',[0.15,0.02,1.0],D); bus.scale.setScalar(1.9);
  box('#e8222e',[0.7,0.6,0.3],[0,0.38,0],bus,null,0.06); box(CREAM,[0.705,0.03,0.305],[0,0.415,0],bus,null,0.01);
  for (let i=0;i<4;i++){ box(SKY,[0.11,0.12,0.012],[-0.24+i*0.16,0.3,0.152],bus,null,0.004); box(SKY,[0.11,0.12,0.012],[-0.24+i*0.16,0.54,0.152],bus,null,0.004); }
  box(SKY,[0.012,0.12,0.2],[0.352,0.54,0],bus,null,0.004); box(SKY,[0.012,0.12,0.2],[0.352,0.3,0],bus,null,0.004);
  for (const x of [-0.2,0.2]) for (const z of [-0.14,0.14]) cyl(DARK,[x,0.09,z],[0.085,0.03,0.085],bus,[Hp,0,0]);
  sph(WARM,[0.352,0.16,0.09],0.025,bus); sph(WARM,[0.352,0.16,-0.09],0.025,bus);
  sp.Bus={st:[0,0.5,1,1.5,2,2.5,3,3.5,4],s:[1,[1,1.03,1],1,[1,1.03,1],1,[1,1.03,1],1,[1,1.03,1],1]};
  // cabine rouge
  const cb=gg([-1.45,0,0.2],D); box('#e8222e',[0.44,0.95,0.44],[0,0.475,0],cb,null,0.05); box('#e8222e',[0.5,0.08,0.5],[0,0.97,0],cb,null,0.03); sph('#e8222e',[0,1.0,0],[0.2,0.09,0.2],cb); box(CREAM,[0.3,0.07,0.02],[0,0.87,0.222],cb,null,0.006);
  for (let r=0;r<3;r++) for (const x of [-0.08,0.08]) { box(SKY,[0.13,0.2,0.012],[x,0.18+r*0.24,0.222],cb,null,0.004); box(SKY,[0.012,0.2,0.13],[0.222,0.18+r*0.24,x],cb,null,0.004); }
  // rangée de maisons, cheminées et fumée
  [['#c8553d','#5a3a35'],['#f0c36a','#8a4b3a'],['#6f8fd8','#2b3a67']].forEach(([c,t],i)=>{ const x=-1.1+i*1.1;
    immeuble(D,[x,0,-1.2],[0.95,0.9,0.8],c,'pignon',t,2,2,{porteC:i===1?'#3d7bd9':'#2f9e6b'}); box(c,[0.14,0.3,0.14],[x+0.3,1.2,-1.35],D,null,0.03);
    sp['Fumee'+(i+1)]=fumee(D,'Fumee'+(i+1),[x+0.3,1.45,-1.35]); });
  sp.Lampe=lampadaire(D,'Lampe',[1.55,0,0.25],0.9);
  // parapluie ouvert qui tourne, nuage et pluie
  const pa=grp('Parapluie',[-0.6,0,0.05],D); pa.scale.setScalar(1.3);
  cyl(WOOD,[0,0.3,0],[0.015,0.3,0.015],pa); cone('#ffd166',[0,0.66,0],[0.32,0.09,0.32],pa); sph(WOOD,[0,0.77,0],0.025,pa);
  for (let i=0;i<8;i++){ const a=i*Math.PI/4; sph(i%2?'#ff5a5f':'#4f9dff',[Math.cos(a)*0.31,0.575,Math.sin(a)*0.31],0.03,pa); }
  sp.Parapluie=spin(4,'y');
  const nu=grp('Nuage',[-0.6,2.0,0.05],D); sph('#eef2f8',[0,0,0],[0.4,0.22,0.3],nu); sph('#eef2f8',[-0.32,-0.04,0],0.22,nu); sph('#eef2f8',[0.34,-0.03,0],0.24,nu); sph(WHITE,[0.1,0.14,-0.03],0.24,nu);
  [[-0.25,0.08],[0,-0.1],[0.22,0.1],[-0.1,0.15],[0.3,-0.08]].forEach(([x,z],i)=>{ const g=grp('Goutte'+(i+1),[x,-0.26,z],nu); sph('#7cc4ff',[0,0,0],[0.03,0.05,0.03],g); });
  Object.assign(sp,pluie('Goutte',5,0.55)); sp.Nuage={pt:[0,2,4],p:[[0,0,0],[0,0.06,0],[0,0,0]]};
  // tasse de thé
  const ta=gg([0.7,0,0.1],D); cyl(CREAM,[0,0.015,0],[0.3,0.015,0.3],ta); cyl(CREAM,[0,0.17,0],[0.2,0.14,0.2],ta); cyl('#c98a4a',[0,0.312,0],[0.17,0.004,0.17],ta); tor(CREAM,0.09,0.025,[0.22,0.17,0],ta); tor('#4f9dff',0.2,0.014,[0,0.26,0],ta,[Hp,0,0]);
  sp.Vapeur=fumee(ta,'Vapeur',[0,0.48,0]);
  return sp; });

ile('ile-bibliotheque','#f3d9a4',D=>{ const sp={};   // bibliothèque : français (livres géants, aucune lettre)
  livre(D,[-1.05,0.15,-1.0],[1.35,0.3,1.0],BLUE,[0,0.12,0]); livre(D,[-1.05,0.43,-1.0],[1.2,0.26,0.9],'#ff6f91',[0,-0.2,0]); livre(D,[-1.05,0.67,-1.0],[1.0,0.22,0.78],'#ffd166',[0,0.3,0]);
  const e=grp('Etoile',[-1.05,1.1,-1.0],D); star(GLOW('#fff2a8'),[0,0,0],0.16,e); sp.Etoile={...spin(4,'y'),...bob(4,0.1)};
  [['#34c759',1.05],['#b565e0',0.9],['#ff9f1c',1.15],['#4f9dff',0.95]].forEach(([c,hh],i)=>livre(D,[0.28+i*0.28,hh/2,-1.3],[0.24,hh,0.7],c,[0,0,0]));
  livre(D,[1.5,0.5,-1.3],[0.24,1.0,0.7],'#ff5a5f',[0,0,-0.24]);
  box('#d94f70',[0.05,0.5,0.012],[0.56,0.2,-0.94],D,null,0.004);
  // grand livre ouvert sur un pupitre, dont une page tourne
  box(WOOD,[0.9,0.5,0.5],[0.1,0.25,0.75],D,null,0.05); box(WOOD2,[1.0,0.08,0.6],[0.1,0.5,0.78],D,[0.35,0,0],0.03);
  const li=grp('Livre',[0.1,0.66,0.86],D,[0.5,0,0]); li.scale.setScalar(1.45);
  box('#3d5a80',[0.96,0.04,0.62],[0,0,0],li,null,0.015);
  box('#fffdf5',[0.44,0.05,0.56],[-0.225,0.04,0],li,[0,0,0.07],0.012); box('#fffdf5',[0.44,0.05,0.56],[0.225,0.04,0],li,[0,0,-0.07],0.012);
  for (const s of [-1,1]) for (let r=0;r<4;r++) box('#c9d4e3',[0.3,0.004,0.025],[s*0.235,0.071,-0.18+r*0.11],li,[0,0,-s*0.07],0.002);
  box('#ff9f1c',[0.03,0.012,0.3],[0.1,0.072,0.2],li,null,0.004);
  const pg=grp('Page',[0,0.078,0],li,[0,0,0.14]); box('#fffdf5',[0.42,0.008,0.54],[0.21,0,0],pg,null,0.003);
  sp.Page=rot('z',[0,0.4,1.4,2.6,3.6,4],[0,0,150,150,0,0]);
  // encrier et plume, lampadaire
  const en=gg([1.4,0,0.9],D,null,1.8); cyl('#2b2d42',[0,0.08,0],[0.09,0.08,0.09],en); cyl('#4f9dff',[0,0.165,0],[0.06,0.008,0.06],en);
  const pl=grp('Plume',[0,0.15,0],en,[0,0,-0.35]); cyl(CREAM,[0,0.16,0],[0.008,0.18,0.008],pl); sph(WHITE,[0,0.3,0],[0.075,0.19,0.016],pl); sph(SKY,[0.01,0.3,0.012],[0.03,0.15,0.008],pl);
  sp.Plume=wag(4,4,8,'z'); sp.Lampe=lampadaire(D,'Lampe',[-1.45,0,0.9],0.9);
  livre(D,[-0.85,0.1,1.45],[0.6,0.2,0.45],'#34c759',[0,0.5,0]);
  return sp; });

const OCTA=noUV(flat(new THREE.OctahedronGeometry(1)));
ile('ile-geometrie','#a6e3d0',D=>{ const sp={};   // géométrie : solides géants
  const cu=grp('Cube',[-1.15,0.42,-1.0],D,[0,0.4,0]); box('#b565e0',[0.84,0.84,0.84],[0,0,0],cu,null,0.07); sp.Cube=rot('y',[0,1,2,3,4],[0,12,0,-12,0]);
  const s=grp('Sphere',[1.1,0.62,-1.05],D); sph('#ff5a5f',[0,0,0],0.5,s); sp.Sphere=bob(4,0.12);
  cone('#ffd166',[0,0.5,-0.25],[0.4,0.5,0.4],D); cyl('#4f9dff',[1.25,0.45,0.4],[0.32,0.45,0.32],D); pyr('#34c759',[-1.15,0,0.8],[0.9,0.8,0.9],D);
  const t=grp('Tore',[0.1,0.7,1.05],D,[0.3,0,0]); tor('#ff6f91',0.3,0.1,[0,0,0],t); sp.Tore={...spin(4,'y'),...bob(4,0.1)};
  const dm=grp('Diamant',[1.25,1.25,0.4],D); mesh(OCTA,'#5cf2ff',[0,0,0],[0.2,0.28,0.2],[0,0,0],dm); sp.Diamant={...spin(4,'y',-360),...bob(4,0.08)};
  const eq=new THREE.Shape(); eq.moveTo(0,0); eq.lineTo(0.75,0); eq.lineTo(0,1.0); eq.closePath();
  const eh=new THREE.Path(); eh.moveTo(0.12,0.12); eh.lineTo(0.12,0.62); eh.lineTo(0.5,0.12); eh.closePath(); eq.holes.push(eh);
  ext('#ff9f1c','equerre',eq,0.06,[-0.45,0,-1.5],D,[0,0.2,0],1.1);
  // règle géante graduée (des traits, aucun chiffre)
  const rg=gg([0.75,0.03,1.6],D,[0,0.12,0]); box('#ffd166',[1.7,0.05,0.3],[0,0,0],rg,null,0.02);
  for (let i=0;i<16;i++) box('#3a2a45',[0.014,0.012,i%4?0.08:0.15],[-0.75+i*0.1,0.027,-0.15+(i%4?0.05:0.085)],rg,null,0.004);
  [[0.75,0.02,-0.05],[-0.3,0.02,0.35],[0.5,0.02,-1.6]].forEach((p,i)=>cyl(CONF[i+2],p,[0.1,0.02,0.1],D));
  return sp; });

function engrenage(par,name,p,n,r,c){ const sh=new THREE.Shape(); for (let i=0;i<n*4;i++){ const a=(i-0.5)/(n*4)*2*Math.PI, rr=i%4<2?r:r*0.78; i?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr); } sh.closePath();
  const h=new THREE.Path(); h.absarc(0,0,r*0.22,0,Math.PI*2,true); sh.holes.push(h);
  const g=grp(name,p,par); ext(c,'eng'+n+r,sh,0.07,[0,0,0],g); sph(STEEL,[0,0,0.02],[r*0.2,r*0.2,0.05],g); return g; }
ile('ile-atelier','#b7e08a',D=>{ const sp={};   // atelier : création de jeux
  box(WOOD2,[2.0,0.12,0.85],[0,0.66,-0.5],D,null,0.04); for (const x of [-0.88,0.88]) for (const z of [-0.84,-0.16]) box(WOOD,[0.12,0.6,0.12],[x,0.3,z],D,null,0.03);
  box(WOOD,[1.8,0.06,0.7],[0,0.25,-0.5],D,null,0.02);
  box(STEEL,[0.22,0.2,0.3],[-0.8,0.82,-0.2],D,null,0.04); box('#8f96a3',[0.26,0.12,0.06],[-0.8,0.9,0.0],D,null,0.02); cyl(DARK,[-0.8,0.84,0.1],[0.012,0.14,0.012],D,[0,0,Hp]);
  // manette de jeu inventée, pions, pièce de puzzle
  const ma=gg([0.05,0.77,-0.35],D,[0,-0.2,0]); box(CREAM,[0.56,0.1,0.32],[0,0,0],ma,null,0.05);
  const st=grp('Manche',[-0.15,0.05,0],ma); cyl(DARK,[0,0.06,0],[0.02,0.06,0.02],st); sph('#ff5a5f',[0,0.14,0],0.05,st); sp.Manche=wag(4,4,18,'z');
  sph('#4f9dff',[0.12,0.06,0.05],[0.04,0.02,0.04],ma); sph('#ffd166',[0.2,0.06,-0.04],[0.04,0.02,0.04],ma);
  [['#ff5a5f',0.6],['#34c759',0.76],['#b565e0',0.68]].forEach(([c,x],i)=>{ cone(c,[x,0.82,-0.55+(i%2)*0.2],[0.06,0.1,0.06],D); sph(c,[x,0.94,-0.55+(i%2)*0.2],0.045,D); });
  box('#34c759',[0.3,0.04,0.3],[-0.35,0.74,-0.6],D,null,0.015); cyl('#34c759',[-0.17,0.74,-0.6],[0.065,0.02,0.065],D); cyl('#34c759',[-0.35,0.74,-0.42],[0.065,0.02,0.065],D);
  // panneau à engrenages
  for (const x of [-0.75,1.0]) box(WOOD,[0.1,1.9,0.1],[x,0.95,-1.05],D,null,0.03); box('#3d5a80',[1.9,0.95,0.06],[0.12,1.4,-1.0],D,null,0.03);
  engrenage(D,'Engrenage1',[0.12,1.4,-0.93],12,0.34,GOLD); engrenage(D,'Engrenage2',[0.6,1.4,-0.93],6,0.17,'#ff5a5f'); engrenage(D,'Engrenage3',[-0.36,1.4,-0.93],6,0.17,'#4f9dff');
  sp.Engrenage1=spin(4,'z'); sp.Engrenage2=spin(4,'z',-720); sp.Engrenage3=spin(4,'z',-720);
  // marteau qui tape, clé, tournevis
  box(WOOD,[0.3,0.2,0.3],[-1.05,0.1,0.75],D,null,0.03);
  const mt=grp('Marteau',[-1.55,0.05,0.75],D,[0,0,-0.5]); cyl(WOOD2,[0,0.42,0],[0.04,0.42,0.04],mt); box(STEEL,[0.36,0.18,0.18],[0,0.88,0],mt,null,0.04);
  sp.Marteau=rot('z',[0,0.4,0.6,0.75,1,2.4,2.6,2.75,3,4],[0,25,-12,3,0,25,-12,3,0,0]);
  const cl=gg([1.5,0,0.2],D,[0,0,-0.3]); box(STEEL,[0.1,0.85,0.05],[0,0.45,0],cl,null,0.02); tor(STEEL,0.12,0.04,[0,0.97,0],cl,[0,0,2.2],Math.PI*1.5);
  const tv=gg([1.05,0,1.2],D,[0.12,0,0.1]); cyl(STEEL,[0,0.3,0],[0.022,0.3,0.022],tv); sph('#ff5a5f',[0,0.75,0],[0.09,0.18,0.09],tv); cyl(DARK,[0,0.6,0],[0.06,0.02,0.06],tv);
  // boîte à outils et blocs
  box('#e63946',[0.7,0.32,0.36],[-0.5,0.16,1.3],D,null,0.05); box('#b3202e',[0.72,0.04,0.38],[-0.5,0.22,1.3],D,null,0.015); box(GOLD,[0.1,0.08,0.02],[-0.5,0.2,1.49],D,null,0.008); tor(STEEL,0.13,0.02,[-0.5,0.32,1.3],D,[0,0,0],Math.PI);
  box('#4f9dff',[0.26,0.26,0.26],[0.25,0.13,1.35],D,null,0.03); box('#ffd166',[0.26,0.26,0.26],[0.53,0.13,1.38],D,[0,0.2,0],0.03);
  const bl=grp('Bloc',[0.39,0.39,1.36],D); box('#34c759',[0.26,0.26,0.26],[0,0,0],bl,[0,0.4,0],0.03);
  sp.Bloc={pt:[0,2,2.3,2.6,2.8,3,4],p:[[0,0,0],[0,0,0],[0,0.18,0],[0,0,0],[0,0.05,0],[0,0,0],[0,0,0]]};
  return sp; });

// ============================================================
// 3) STANDS DE JEU, MÉDAILLES, COUPE
// ============================================================
def('stand-jeu',root=>{ const A=accent('#ff6f91');   // matériau principal « Accent » : podium, cadre de l'écran, pieds de l'arche
  cyl(STONE,[0,0.05,0],[0.88,0.05,0.88],root); box(STONE,[2.1,0.1,0.34],[0,0.05,-0.62],root,null,0.04);
  const P=grp('Plateau',[0,0.1,0],root); cyl(A,[0,0.08,0],[0.74,0.08,0.74],P); tor(CREAM,0.74,0.035,[0,0.16,0],P,[Hp,0,0]); cyl(CREAM,[0,0.163,0],[0.52,0.004,0.52],P);
  star(GOLD,[0,0.172,0],[0.3,0.3,0.08],P,[-Hp,0,0]);
  for (let i=0;i<8;i++){ const a=i*Math.PI/4; sph(i%2?WHITE:GOLD,[Math.cos(a)*0.63,0.17,Math.sin(a)*0.63],[0.05,0.03,0.05],P); }
  // arche et ses ampoules ; « ArcheLueur » (cachée au repos) l'illumine
  tor(CREAM,0.92,0.06,[0,0.1,-0.62],root,null,Math.PI); for (const sx of [-1,1]) box(A,[0.2,0.16,0.2],[sx*0.92,0.18,-0.62],root,null,0.05);
  const am=grp('Ampoules',[0,0.1,-0.62],root), lu=grp('ArcheLueur',[0,0.1,-0.62],root); lu.scale.setScalar(HID);
  tor(GLOW('#fff2a8'),0.92,0.075,[0,0,0],lu,null,Math.PI);
  for (let i=1;i<10;i++){ const a=i*Math.PI/10, p=[Math.cos(a)*0.92,Math.sin(a)*0.92,0.06]; sph(i%2?'#e2c069':'#e89aa8',p,0.05,am); sph(GLOW(i%2?'#ffe14d':'#ff8fb0'),p,0.075,lu); }
  // écran vierge
  cyl(STEEL,[0,0.2,-0.5],[0.03,0.12,0.03],root); box(A,[0.88,0.56,0.08],[0,0.58,-0.5],root,null,0.06); box('#f4f7fb',[0.74,0.42,0.02],[0,0.58,-0.452],root,null,0.008);
  const ee=grp('EcranEteint',[0,0.58,-0.44],root); ee.scale.setScalar(HID); box(NIGHT,[0.74,0.42,0.02],[0,0,0],ee,null,0.008);
  // cadenas (caché au repos) : l'anse pivote sur sa branche droite
  const cad=grp('Cadenas',[0,0.72,0.12],root); cad.scale.setScalar(HID);
  box(GOLD,[0.4,0.32,0.14],[0,0,0],cad,null,0.06); sph('#3a2a45',[0,0.02,0.072],[0.045,0.045,0.012],cad); box('#3a2a45',[0.035,0.1,0.012],[0,-0.05,0.07],cad,null,0.004);
  const an=grp('Anse',[0.12,0.14,0],cad); tor(STEEL,0.12,0.035,[-0.12,0.12,0],an,null,Math.PI); for (const x of [0,-0.24]) cyl(STEEL,[x,0.06,0],[0.035,0.07,0.035],an);
  const E=grp('Etoiles',[0,0.6,0.1],root); E.scale.setScalar(HID); for (let i=0;i<8;i++){ const g=grp('Etoile'+(i+1),[0,0,0],E); star(i%2?GLOW('#fff2a8'):GOLD,[0,0,0],0.11,g); }
  return {
    Repos:[4,{ Plateau:breath(4,0.03), Ampoules:{st:[0,1,2,3,4],s:[1,1.04,1,1.04,1]} }],
    // Selection : l'arche s'illumine et le podium fait un tour, puis tout revient à la pose de repos
    Selection:[2.4,{ ArcheLueur:{st:[0,0.2,0.35,0.6,0.85,1.1,1.35,1.6,1.9,2.2,2.4],sa:[HID,HID,1,1.03,1,1.03,1,1.03,1,HID,HID]},
      Plateau:{rt:[0,0.3,0.7,1.1,1.5,1.9,2.4],r:[0,0,90,180,270,360,360].map(a=>[0,a,0]),lin:true,pt:[0,0.15,0.3,1.9,2.1,2.4],p:[[0,0,0],[0,-0.02,0],[0,0.06,0],[0,0.06,0],[0,0,0],[0,0,0]]} }],
    // Verrou : pose tenue (cadenas visible, écran éteint)
    Verrou:[2,{ Cadenas:{st:[0,2],sa:[1,1],...rot('z',[0,0.3,0.6,0.9,1.2,2],[0,10,-8,5,0,0])}, EcranEteint:{st:[0,2],sa:[1,1]} }],
    // Debloque : part de la pose « Verrou », le cadenas s'ouvre, des étoiles jaillissent, et finit sur la pose de repos
    Debloque:[2,{ Cadenas:{st:[0,0.75,0.9,1.05,2],sa:[1,1,1.2,HID,HID],...rot('z',[0,0.12,0.24,0.36,0.48,2],[0,12,-12,8,0,0])},
      Anse:{pt:[0,0.45,0.6,1.2,1.4,2],p:[[0,0,0],[0,0,0],[0,0.07,0],[0,0.07,0],[0,0,0],[0,0,0]],rt:[0,0.55,0.75,1.2,1.4,2],r:[[0,0,0],[0,0,0],[0,-75,0],[0,-75,0],[0,0,0],[0,0,0]]},
      EcranEteint:{st:[0,0.75,0.9,2],sa:[1,1,HID,HID]},
      Etoiles:{st:[0,0.8,0.9,1.7,1.9,2],sa:[HID,HID,1,1,HID,HID]}, ...gerbe('Etoile',8,0.85,1.05,2,{vh:0.8,vy:1.9}),
      Plateau:{st:[0,0.9,1.05,1.25,1.5,2],s:[1,1,[1.06,0.8,1.06],[0.96,1.2,0.96],1,1]} }],
  }; });
function medaille(name,c,c2){ def(name,root=>{ const M=grp('Medaille',[0,0.5,0],root);
  cyl(c,[0,0,0],[0.3,0.03,0.3],M,[Hp,0,0]); tor(c2,0.3,0.035,[0,0,0],M); for (const s of [-1,1]) star(c2,[0,0,s*0.03],[0.16,0.16,0.08],M);
  tor(c2,0.05,0.016,[0,0.34,0],M); for (const sx of [-1,1]) box(sx<0?BLUE:RED,[0.13,0.42,0.03],[sx*0.085,0.56,0],M,[0,0,sx*0.2],0.01);
  return { Repos:[3,{ Medaille:{...spin(3,'y'),...bob(3,0.08)} }] }; }); }
medaille('medaille-or','#ffc83d','#ffe27a'); medaille('medaille-argent','#cfd6e0','#eef2f7'); medaille('medaille-bronze','#d98a4e','#f0ad78');
def('coupe',root=>{ const C=grp('Coupe',[0,0,0],root);
  box(WOOD,[0.5,0.22,0.5],[0,0.11,0],C,null,0.05); box(CREAM,[0.3,0.1,0.02],[0,0.11,0.25],C,null,0.008);   // plaque vierge, sans inscription
  cyl(GOLD,[0,0.25,0],[0.2,0.03,0.2],C); cyl(GOLD,[0,0.38,0],[0.045,0.1,0.045],C); sph(GOLD,[0,0.4,0],0.075,C);
  const pts=[[0.001,0.46],[0.08,0.48],[0.2,0.58],[0.29,0.76],[0.34,1.0],[0.36,1.02],[0.33,1.03],[0.28,0.84],[0.001,0.8]].map(([x,y])=>new THREE.Vector2(x,y));
  mesh(noUV(new THREE.LatheGeometry(pts,24)),GOLD,[0,0,0],1,[0,0,0],C);
  for (const sx of [-1,1]) tor(GOLD,0.13,0.028,[sx*0.3,0.78,0],C,[0,0,-sx*Hp],Math.PI);
  star(CREAM,[0,0.74,0.285],[0.08,0.08,0.04],C,[-0.3,0,0]);
  const e=grp('Etoile',[0,1.3,0],root); star(GLOW('#fff2a8'),[0,0,0],0.14,e);
  const sp={ Coupe:{...breath(4,0.02),...wag(4,2,3,'z')}, Etoile:{...spin(4,'y'),...bob(4,0.1)} };
  [[-0.5,0.95,0.1],[0.5,0.7,0.15],[0.35,1.25,-0.1]].forEach((p,i)=>{ const g=grp('Eclat'+(i+1),p,root); star(GLOW('#fff2a8'),[0,0,0],0.05,g);
    const a=0.4+i*1.1; sp['Eclat'+(i+1)]={st:[0,a,a+0.3,a+0.6,4],s:[1,1,1.9,1,1]}; });
  return { Repos:[4,sp] }; });

// ============================================================
// 4) VÉHICULE : kart sans pilote (siège vide, ancre « Siege »)
// ============================================================
def('kart-renardeau',root=>{ const K=grp('Kart',[0,0,0],root), C=grp('Corps',[0,0,0],K), OR=ORANGE, WL='#d9a066';
  // châssis en bois, caisse orange, nez crème
  box(WL,[0.74,0.1,1.5],[0,0.21,0],C,null,0.05); box(OR,[0.8,0.26,1.16],[0,0.36,-0.05],C,null,0.07);
  sph(CREAM,[0,0.34,0.58],[0.36,0.17,0.34],C); sph(OR,[0,0.45,0.36],[0.3,0.11,0.2],C); box(CREAM,[0.18,0.02,0.34],[0,0.492,0.14],C,null,0.008);
  cyl(STEEL,[0,0.22,0.93],[0.035,0.44,0.035],C,[0,0,Hp]); for (const sx of [-1,1]) { cyl(STEEL,[sx*0.2,0.22,0.85],[0.025,0.09,0.025],C,[Hp,0,0]); sph(STEEL,[sx*0.44,0.22,0.93],0.05,C); }
  const ph=grp('Phares',[0,0.37,0.8],C); for (const sx of [-1,1]) { sph(STEEL,[sx*0.2,0,0],0.07,ph); sph(GLOW(WARM),[sx*0.2,0,0.03],0.055,ph); }
  for (const sx of [-1,1]) { box(WL,[0.03,0.09,0.95],[sx*0.405,0.36,-0.05],C,null,0.012); star(CREAM,[sx*0.425,0.37,0.2],[0.075,0.075,0.03],C,[0,sx*Hp,0]);
    for (const z of [-0.4,0.3]) sph(STEEL,[sx*0.424,0.36,z],0.018,C); }
  // siège vide : assise et dossier crème, accoudoirs en bois
  box(DARK,[0.56,0.02,0.5],[0,0.492,-0.15],C,null,0.008); box(CREAM,[0.5,0.1,0.44],[0,0.5,-0.15],C,null,0.045);
  box(CREAM,[0.54,0.5,0.12],[0,0.76,-0.44],C,[-0.14,0,0],0.055); box(OR,[0.56,0.07,0.14],[0,1.02,-0.475],C,[-0.14,0,0],0.03);
  for (const sx of [-1,1]) box(WL,[0.08,0.12,0.5],[sx*0.34,0.53,-0.15],C,null,0.035);
  grp('Siege',[0,0.55,-0.15],C);   // ancre vide : c'est ici que l'application assoit le pilote
  // volant
  const V=grp('Volant',[0,0.68,0.2],C,[0.5,0,0]); tor(DARK,0.12,0.025,[0,0,0],V); sph(OR,[0,0,0],[0.04,0.04,0.025],V); cyl(STEEL,[0,0,0.11],[0.018,0.11,0.018],V,[Hp,0,0]);
  for (let i=0;i<3;i++) cyl(STEEL,[Math.sin(i*2.094)*0.06,Math.cos(i*2.094)*0.06,0],[0.012,0.06,0.012],V,[0,0,-i*2.094]);
  // moteur, pots d'échappement, aileron
  const M=grp('Moteur',[0,0.5,-0.68],C); box(STEEL,[0.5,0.24,0.3],[0,0,0],M,null,0.06); for (const x of [-0.12,0,0.12]) box('#8f96a3',[0.05,0.03,0.24],[x,0.125,0],M,null,0.012); sph(RED,[0.17,0.13,0.05],0.03,M);
  for (const sx of [-1,1]) { const g=gg([sx*0.16,0.52,-0.84],M.parent,[-(Hp-0.3),0,0]); cyl('#8f96a3',[0,0.06,0],[0.05,0.12,0.05],g); cyl(DARK,[0,0.181,0],[0.036,0.002,0.036],g); }
  for (const sx of [-1,1]) box(WL,[0.05,0.3,0.06],[sx*0.33,0.72,-0.82],C,null,0.02); box(OR,[0.92,0.05,0.24],[0,0.88,-0.84],C,[0.12,0,0],0.02); box(CREAM,[0.3,0.052,0.245],[0,0.88,-0.84],C,[0.12,0,0],0.02);
  // roues : elles tournent autour de leur axe (x)
  [['RoueAVG',-1,0.52,0.19],['RoueAVD',1,0.52,0.19],['RoueARG',-1,-0.5,0.23],['RoueARD',1,-0.5,0.23]].forEach(([n,sx,z,r])=>{ const w=grp(n,[sx*0.52,r,z],C);
    cyl(DARK,[0,0,0],[r,0.085,r],w,[0,0,Hp]); cyl(CREAM,[0,0,0],[r*0.6,0.09,r*0.6],w,[0,0,Hp]); sph(OR,[sx*0.09,0,0],[0.03,r*0.24,r*0.24],w);
    for (let i=0;i<4;i++) sph(STEEL,[sx*0.092,Math.cos(i*Hp+0.4)*r*0.42,Math.sin(i*Hp+0.4)*r*0.42],0.022,w); });
  for (const [z,y] of [[0.52,0.19],[-0.5,0.23]]) cyl(STEEL,[0,y,z],[0.025,0.46,0.025],C,[0,0,Hp]);
  // flammes et étincelles du turbo (cachées au repos)
  const F=grp('Flammes',[0,0.64,-0.98],C); F.scale.setScalar(HID);
  for (const sx of [-1,1]) { cone(GLOW('#ff7a1a'),[sx*0.16,0.03,-0.15],[0.075,0.17,0.075],F,[-Hp+0.25,0,0]); cone(GLOW('#ffe14d'),[sx*0.16,0.02,-0.1],[0.04,0.1,0.04],F,[-Hp+0.25,0,0]); }
  const E=grp('Etincelles',[0,0.62,-1.05],C); E.scale.setScalar(HID);
  const et={}; for (let i=0;i<6;i++){ const g=grp('Etincelle'+(i+1),[0,0,0],E); star(GLOW(i%2?'#fff2a8':'#ffb347'),[0,0,0],0.05,g);
    const x=(i-2.5)*0.12, y=0.1+(i%3)*0.12, t0=0.2+i*0.08, pt=[0,t0], p=[[0,0,0],[x*0.3,0,0]];
    for (let k=1;k<=4;k++){ pt.push(t0+k*0.17); p.push([x*(0.3+k*0.25),y*k*0.5-0.04*k*k,-0.2*k]); } pt.push(1.6); p.push([0,0,0]);
    et['Etincelle'+(i+1)]={pt,p,lin:true,st:[0,t0,t0+0.1,t0+0.5,t0+0.68,1.6],s:[1,1,1.4,1,HID,HID]}; }
  const W=(deg,dur)=>({ RoueAVG:spin(dur,'x',deg), RoueAVD:spin(dur,'x',deg), RoueARG:spin(dur,'x',deg), RoueARD:spin(dur,'x',deg) });
  const vib=(dur,a)=>{ const n=Math.round(dur/0.1), pt=[], p=[]; for (let i=0;i<=n;i++){ pt.push(dur*i/n); p.push([0,i%2&&i<n?a:0,0]); } return {pt,p,lin:true}; };
  return {
    Repos:[2,{ Corps:vib(2,0.006), Moteur:{st:[0,0.25,0.5,0.75,1,1.25,1.5,1.75,2],s:[1,[1.03,1.05,1.03],1,[1.03,1.05,1.03],1,[1.03,1.05,1.03],1,[1.03,1.05,1.03],1]}, Volant:rot('z',[0,0.5,1,1.5,2],[0,4,0,-4,0]) }],
    Roule:[1,{ ...W(360,1), Corps:{pt:[0,0.25,0.5,0.75,1],p:[[0,0,0],[0,0.02,0],[0,0,0],[0,0.02,0],[0,0,0]]}, Volant:rot('z',[0,0.25,0.5,0.75,1],[0,12,0,-12,0]) }],
    Turbo:[1.6,{ ...W(1080,1.6), ...et,
      Corps:{...rot('x',[0,0.2,0.4,1.1,1.35,1.6],[0,-7,-5,-5,2,0]),pt:[0,0.2,0.4,1.1,1.35,1.6],p:[[0,0,0],[0,0.065,-0.03],[0,0.05,0.04],[0,0.05,0.04],[0,0,0],[0,0,0]]},
      Flammes:{st:[0,0.12,0.25,0.4,0.55,0.7,0.85,1,1.15,1.35,1.6],sa:[HID,[1,1,1.3],[1,1,0.8],[1.1,1.1,1.5],[1,1,0.9],[1.1,1.1,1.5],[1,1,0.9],[1.1,1.1,1.4],[1,1,0.8],HID,HID]},
      Etincelles:{st:[0,0.15,0.25,1.3,1.5,1.6],sa:[HID,HID,1,1,HID,HID]} }],
    Saut:[1.2,{ ...W(360,1.2),
      Corps:{pt:[0,0.18,0.38,0.6,0.82,0.95,1.05,1.2],p:[[0,0,0],[0,0,0],[0,0.3,0],[0,0.5,0],[0,0.25,0],[0,0,0],[0,0,0],[0,0,0]],
        st:[0,0.18,0.38,0.6,0.82,0.95,1.05,1.2],s:[1,[1.06,0.82,1.06],[0.95,1.1,0.95],1,[0.97,1.06,0.97],[1.07,0.84,1.07],[0.98,1.04,0.98],1],
        ...rot('x',[0,0.18,0.38,0.6,0.82,0.95,1.2],[0,0,-10,0,8,0,0])} }],
    Victoire:[2.4,{ Corps:{rt:[0,0.3,0.75,1.2,1.65,2.1,2.4],r:[0,0,90,180,270,360,360].map(a=>[0,a,0]),lin:true},
      Kart:{pt:[0,0.2,0.3,1.2,2.1,2.25,2.4],p:[[0,0,0],[0,0,0],[0,0.06,0],[0,0.28,0],[0,0,0],[0,0,0],[0,0,0]],st:[0,0.2,0.3,2.1,2.2,2.3,2.4],s:[1,[1.05,0.88,1.05],1,1,[1.05,0.9,1.05],[0.98,1.04,0.98],1]},
      Phares:{st:[0,0.4,0.6,0.8,1,1.2,1.4,1.6,1.8,2.4],s:[1,1,1.5,1,1.5,1,1.5,1,1,1]} }],
  }; });
// export
// ============================================================
fs.mkdirSync('out',{recursive:true});
const exporter = new GLTFExporter();
const only=process.argv.slice(2);
for (const [key, build] of Object.entries(models)) {
  if (only.length && !only.includes(key)) continue;
  const { root, clips } = build();
  root.userData={serie:'circuit',style:'jouet-cartoon',public:'enfants',units:'metres',avant:'+z'};
  const anims=Object.entries(clips).map(([name,[dur,spec]])=>clip(name,dur,spec,root));
  // rééchantillonnage à 30 images/s avec accélérations et ralentissements doux (sauf pistes régulières et poses tenues)
  for(const a of anims) for(const track of a.tracks){
    const times=[],values=[],n=track.getValueSize(),interp=track.createInterpolant();
    for(let i=0;i<track.times.length-1;i++){
      const t0=track.times[i],t1=track.times[i+1];
      const held=Array.from({length:n},(_,k)=>track.values[i*n+k]===track.values[(i+1)*n+k]).every(Boolean);
      const steps=held||(track.lin&&!(track instanceof THREE.QuaternionKeyframeTrack))?1:Math.max(1,Math.ceil((t1-t0)*30));
      for(let j=0;j<steps;j++){
        const u=j/steps,e=track.lin?u:u*u*(3-2*u);times.push(t0+(t1-t0)*u);
        values.push(...interp.evaluate(t0+(t1-t0)*e));
      }
    }
    times.push(track.times[track.times.length-1]);values.push(...track.values.slice(-n));
    track.times=new Float32Array(times);track.values=new Float32Array(values);
  }
  root.updateMatrixWorld(true);
  const scene = new THREE.Scene(); scene.name = root.name; scene.add(root);
  const buf = await new Promise((res,rej)=>exporter.parse(scene,res,rej,{binary:true,animations:anims}));
  fs.writeFileSync(`out/${key}.glb`, Buffer.from(buf));
  console.log(key.padEnd(26), (buf.byteLength/1024).toFixed(0).padStart(4)+' Ko', anims.map(a=>a.name).join(' '));
}
