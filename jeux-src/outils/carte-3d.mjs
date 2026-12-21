// Générateur des 41 modèles 3D de la carte d'école de Renardeau (10 salles, 25 décors, 6 élèves).
// Copié tel quel depuis le projet Lovable du propriétaire de l'application
// (projet a400b76c-b486-44e9-9819-91cc9f5ab591, fichier carte-3d/gen-carte.mjs,
//  commit 46b78d198bb03e745cae749e585fb31f9fd2f857).
// Seule adaptation : ce commentaire d'en-tête. Le code ci-dessous est identique à l'original (three.js de
// jeux-src/node_modules ; il n'écrit que dans le dossier out/ du répertoire courant).
// Ne pas modifier les modèles ici sans l'accord du propriétaire.
//
// Régénérer (depuis le dossier de ce script, avec three résolvable) :
//   NODE_PATH=…/jeux-src/node_modules node gen-carte.mjs      (ou lien node_modules → jeux-src/node_modules)
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';

// RENARDEAU — CARTE 3D DE L'ÉCOLE : salles de classe, décors et élèves.
// Même méthode que animaux-3d-v2 et objets-3d : formes simples three.js 0.160, GLTFExporter, GLB autonomes.
// Avant = +z (porte des salles, visage des élèves). Sol à y = 0, origine au centre du sol.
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
const R3=v=>Math.round(v*1000)/1000;
function box(c,[w,h,d],p,par,r,rad){ rad=R3(Math.min(rad??Math.min(w,h,d)*0.25,0.07,Math.min(w,h,d)/2-0.0005)); [w,h,d]=[R3(w),R3(h),R3(d)];
  return mesh(geoCache[`b${w},${h},${d},${rad}`] ||= mergeVertices(noUV(new RoundedBoxGeometry(w,h,d,Math.max(w,h,d)>0.5?2:1,rad))),c,p,1,r||[0,0,0],par); }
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

// ============================================================
// 1) SALLES DE CLASSE
// ============================================================
const CREAM='#fff6e5', STONE='#e9e2d6', WOOD='#8b5a3c', GOLD='#ffc83d', STEEL='#c9ced6', NIGHT='#2d3350', SKY='#bfe6ff', WARM='#ffe27a';
const CONF=['#ff5a5f','#ffd166','#4f9dff','#34c759','#b565e0','#ff9f1c'];
function salle(name, color, o={}) {
  const { w=1.5, h=0.95, dd=1.3, zc=-0.15, toit='pignon', toitC='#ff5a5f', mur, porteC=WOOD } = o;
  const root=grp(name), B=grp('Batiment',[0,0,0],root), A=accent(color), zf=zc+dd/2;
  const TC=toitC==='ACCENT'?A:toitC, PC=porteC==='ACCENT'?A:porteC;
  box(mur??A,[w,h,dd],[0,h/2,zc],B,null,0.07);
  box(STONE,[w+0.06,0.1,dd+0.06],[0,0.05,zc],B,null,0.03);
  let top=h;
  if (toit==='pignon') { prism(TC,[0,h-0.01,zc+(o.toitDz??0)],[w+0.26,0.5,dd+0.2+(o.toitDd??0)],B); top=h+0.5; }
  if (toit==='plat') { box(TC,[w+0.16,0.12,dd+0.16],[0,h+0.06,zc],B,null,0.05); top=h+0.12; }
  if (toit==='pyramide') { pyr(TC,[0,h-0.01,zc],[w+0.22,0.6,dd+0.22],B); top=h+0.6; }
  // porte : cadre, intérieur sombre, battant articulé sur sa charnière gauche, marche
  box(CREAM,[0.46,0.66,0.06],[0,0.33,zf],B,null,0.03);
  box('#3a2a45',[0.36,0.58,0.02],[0,0.3,zf+0.022],B,null,0.005);
  const porte=grp('Porte',[-0.18,0.01,zf+0.048],B);
  box(PC,[0.36,0.58,0.04],[0.18,0.29,0],porte,null,0.015); sph(GOLD,[0.3,0.28,0.03],0.026,porte);
  box(STONE,[0.6,0.06,0.22],[0,0.03,zf+0.12],B,null,0.02);
  // fenêtres : vitre de jour, vitre allumée (groupe Lumieres) et vitre éteinte (groupe Eteintes), cachées au repos
  const lum=grp('Lumieres',[0,h/2,zc],B), ete=grp('Eteintes',[0,h/2,zc],B); lum.scale.setScalar(HID); ete.scale.setScalar(HID);
  const rel=p=>[p[0],p[1]-h/2,p[2]-zc];
  const win=(x,y,z,nx,nz)=>{ const D=(a,b,t)=>nz?[a,b,t]:[t,b,a], P=k=>[x+nx*k,y,z+nz*k];
    box(CREAM,D(0.32,0.34,0.05),P(0),B,null,0.02); box(SKY,D(0.24,0.26,0.02),P(0.022),B,null,0.005);
    box(GLOW(WARM),D(0.24,0.26,0.012),rel(P(0.03)),lum,null,0.004); box(NIGHT,D(0.24,0.26,0.012),rel(P(0.038)),ete,null,0.004);
    box(CREAM,D(0.03,0.26,0.012),P(0.046),B,null,0.004); box(CREAM,D(0.24,0.03,0.012),P(0.046),B,null,0.004); };
  const fy=o.fenY??0.55;
  if (w>=1.25 && !o.sansFenAvant) for (const sx of [-1,1]) win(sx*(w/2-0.27),fy,zf,0,1);
  for (const sx of [-1,1]) win(sx*w/2,fy,zc,sx,0);
  for (const [x,y] of o.fenPlus||[]) win(x,y,zf,0,1);
  box(GLOW(WARM),[0.36,0.58,0.01],rel([0,0.3,zf+0.03]),lum,null,0.004);
  // cadenas (caché au repos, visible dans Verrou)
  const cad=grp('Cadenas',[0,0.3,zf-0.1],B); cad.scale.setScalar(HID);
  box(GOLD,[0.17,0.14,0.06],[0,-0.02,0.2],cad,null,0.025); tor(STEEL,0.05,0.016,[0,0.06,0.2],cad); sph('#3a2a45',[0,-0.02,0.232],[0.02,0.03,0.008],cad);
  // confettis et étoiles (cachés au repos, jaillissent du toit dans Fete)
  const conf=grp('Confettis',[0,top-0.05,zc],B); conf.scale.setScalar(HID);
  for (let i=0;i<10;i++){ const g=grp('Confetti'+(i+1),[0,0,0],conf); i%2?box(CONF[i%6],[0.12,0.12,0.025],[0,0,0],g,[0.4,0.3,0.5],0.008):star(CONF[i%6],[0,0,0],0.1,g); }
  return { root, B, A, w, h, dd, zc, zf, top, repos:{}, ouv:{}, fete:{}, verrou:{} };
}
function salleClips(S){
  const fete={ Batiment:{st:[0,0.15,0.35,0.6,0.8,2],s:[1,[1.06,0.9,1.06],[0.95,1.1,0.95],[1.02,0.98,1.02],1,1]},
    Confettis:{st:[0,0.2,0.3,1.7,1.95,2],sa:[HID,HID,1,1,HID,HID]} };
  for (let i=0;i<10;i++){ const a=i*2.513+0.4, vh=0.45+(i*37%10)/22, vy=2.0+(i*53%10)/14, pt=[0], p=[[0,0,0]];
    for (let k=0;k<=16;k++){ const tau=1.65*k/16; pt.push(0.25+tau); p.push([Math.cos(a)*vh*tau,vy*tau-1.6*tau*tau,Math.sin(a)*vh*tau]); }
    pt.push(2); p.push([0,0,0]);
    fete['Confetti'+(i+1)]={pt,p,lin:true,rt:[0,0.25,0.8,1.35,1.9,2],r:[[0,0,0],[0,0,0],[80,120,40],[160,240,80],[240,360,120],[0,0,0]]}; }
  return {
    Repos:[4,{ Batiment:breath(4), ...S.repos }],
    Ouverture:[1.6,{ Porte:rot('y',[0,0.7,0.9,1.05],[0,-112,-100,-104]), Lumieres:{st:[0,0.45,0.8,1.6],sa:[HID,HID,1,1]},
      Batiment:{st:[0,0.8,1,1.2,1.6],s:[1,1,[1.03,0.96,1.03],[0.98,1.03,0.98],1]}, ...S.ouv }],
    Fete:[2,{ ...fete, ...S.fete }],
    Verrou:[2,{ Cadenas:{st:[0,2],sa:[1,1],...rot('z',[0,0.3,0.6,0.9,1.2,2],[0,10,-8,5,0,0])}, Eteintes:{st:[0,2],sa:[1,1]}, ...S.verrou }],
  };
}
const models={};
const defSalle=(name,build)=>models[name]=()=>{ const S=build(); return { root:S.root, clips:salleClips(S) }; };
// drapeau en trois bandes articulées (Drapeau > Drapeau2 > Drapeau3) qui ondulent
function drapeau3(par,pos,cols,bw=0.14,bh=0.24){ let g=grp('Drapeau',pos,par);
  cols.forEach((c,i)=>{ if(i) g=grp('Drapeau'+(i+1),[bw,0,0],g); box(c,[bw+0.004,bh,0.016],[bw/2,0,0],g,null,0.004); }); }
const flot=(dur=4)=>({ Drapeau:wag(dur,4,12,'y'), Drapeau2:wag(dur,4,16,'y',-1), Drapeau3:wag(dur,4,20,'y') });

defSalle('salle-ia',()=>{ const S=salle('salle-ia','#8a5cff',{toit:'plat',toitC:'#5b3fd6'}), {B,top,zc}=S;
  const an=grp('Antenne',[-0.48,top,zc-0.25],B);
  cyl(STEEL,[0,0.3,0],[0.02,0.3,0.02],an); sph('#ff4d6d',[0,0.63,0],0.05,an);
  tor(STEEL,0.1,0.012,[0,0.4,0],an,[Hp,0,0]); tor(STEEL,0.065,0.012,[0,0.52,0],an,[Hp,0,0]);
  cyl(STEEL,[0.25,top+0.08,zc],[0.035,0.08,0.035],B);
  cyl('#2a2540',[0.25,top+0.44,zc],[0.31,0.035,0.31],B,[Hp,0,0]); tor(S.A,0.31,0.035,[0.25,top+0.44,zc],B);
  const lu=grp('EcranLueur',[0.25,top+0.44,zc+0.04],B);
  cyl(GLOW('#5cf2ff'),[0,0,0],[0.24,0.008,0.24],lu,[Hp,0,0]); cyl(GLOW('#e8fdff'),[0,0,0.006],[0.1,0.008,0.1],lu,[Hp,0,0]);
  S.repos={ Antenne:wag(4,2,4,'z'), EcranLueur:{st:[0,0.9,1,1.4,1.5,2.4,2.5,2.9,3,4],s:[1,1,0.55,0.55,1,1,0.55,0.55,1,1]} };
  S.verrou={ EcranLueur:{st:[0,2],sa:[HID,HID]} };
  return S; });

defSalle('salle-citoyennete',()=>{ const S=salle('salle-citoyennete','#5aa9ff',{toitC:'#e85d4a'}), {B,top,zc,zf}=S;
  for (const sx of [-1,1]) { cyl('#ffffff',[sx*0.3,0.42,zf+0.2],[0.05,0.4,0.05],B); box('#ffffff',[0.14,0.05,0.14],[sx*0.3,0.845,zf+0.2],B); }
  box('#ffffff',[0.9,0.08,0.34],[0,0.9,zf+0.14],B,null,0.03);
  cyl(STEEL,[0,top+0.3,zc+0.35],[0.018,0.36,0.018],B); sph(GOLD,[0,top+0.68,zc+0.35],0.035,B);
  drapeau3(B,[0.018,top+0.5,zc+0.35],['#2f6fe4','#ffffff','#f0443e']);
  // urne et bulletin
  box(WOOD,[0.3,0.07,0.3],[0.62,0.035,zf+0.3],B); box('#eaf6ff',[0.26,0.26,0.26],[0.62,0.2,zf+0.3],B,null,0.03);
  box('#ffffff',[0.3,0.05,0.3],[0.62,0.35,zf+0.3],B,null,0.02); box('#3a2a45',[0.14,0.012,0.03],[0.62,0.377,zf+0.3],B,null,0.004);
  const bu=grp('Bulletin',[0.62,0.52,zf+0.3],B); box('#ffffff',[0.1,0.14,0.012],[0,0,0],bu,null,0.004);
  S.repos={ ...flot(), Bulletin:{pt:[0,1,1.5,2.5,3,4],p:[[0,0,0],[0,0,0],[0,-0.1,0],[0,-0.1,0],[0,0,0],[0,0,0]]} };
  return S; });

defSalle('salle-monde',()=>{ const S=salle('salle-monde','#2ec4a6',{toit:'plat',toitC:'#1f9e86'}), {B,top,zc}=S;
  cyl(STEEL,[0,top+0.04,zc],[0.16,0.04,0.16],B);
  const axe=grp('GlobeAxe',[0,top+0.44,zc],B,[0,0,0.4]);
  cyl(STEEL,[0,0,0],[0.012,0.4,0.012],axe); tor(GOLD,0.37,0.016,[0,0,0],axe,[0,0,-Hp],Math.PI);
  const gl=grp('Globe',[0,0,0],axe); sph('#2f8fff',[0,0,0],0.32,gl);
  [[0.2,0.5,1],[0.9,0.3,0.4],[-0.6,0.6,0.6],[-1,-0.1,0.2],[0.3,-0.5,-1],[-0.3,0.4,-1],[0.8,-0.6,0.3],[-0.4,-0.7,0.6],[0.5,0.7,-0.5]].forEach((v,i)=>patch('#4cd964',v,0.316,[0.13-(i%3)*0.02,0.09+(i%2)*0.03,0.02],gl));
  patch('#ffffff',[0,1,0.05],0.316,[0.1,0.1,0.02],gl);
  S.repos={ Globe:spin(4,'y') };
  return S; });

defSalle('salle-temps',()=>{ const S=salle('salle-temps','#ff9f1c',{w:1.1,h:1.7,dd:1.1,zc:-0.2,toit:'pyramide',toitC:'#d94f30',fenY:0.6}), {B,zf}=S, cy=1.22;
  cyl('#fffdf5',[0,cy,zf+0.02],[0.37,0.025,0.37],B,[Hp,0,0]); tor(WOOD,0.37,0.035,[0,cy,zf+0.035],B);
  for (let i=0;i<12;i++){ const a=i*Math.PI/6; sph(i%3?'#b9b3c7':'#3a2a45',[Math.sin(a)*0.29,cy+Math.cos(a)*0.29,zf+0.045],i%3?0.016:0.028,B); }
  const mi=grp('AiguilleMinutes',[0,cy,zf+0.058],B); box('#3a2a45',[0.035,0.27,0.016],[0,0.115,0],mi,null,0.006);
  const he=grp('AiguilleHeures',[0,cy,zf+0.074],B,[0,0,-1.05]); box('#e63946',[0.046,0.18,0.016],[0,0.07,0],he,null,0.006);
  sph(GOLD,[0,cy,zf+0.085],0.035,B);
  // sablier
  const sa=grp('Sablier',[0.8,0.32,0.5],B);
  cone(SKY,[0,-0.12,0],[0.11,0.12,0.11],sa); cone(SKY,[0,0.12,0],[0.11,0.12,0.11],sa,[Math.PI,0,0]);
  cone('#ffd166',[0,-0.17,0],[0.075,0.07,0.075],sa); cone('#ffd166',[0,0.165,0],[0.06,0.045,0.06],sa,[Math.PI,0,0]);
  for (const sy of [-1,1]) cyl(WOOD,[0,sy*0.26,0],[0.14,0.025,0.14],sa);
  for (let i=0;i<3;i++){ const a=i*2.094; cyl(WOOD,[Math.cos(a)*0.12,0,Math.sin(a)*0.12],[0.012,0.25,0.012],sa); }
  S.repos={ AiguilleMinutes:spin(4,'z',-360), Sablier:{rt:[0,1,1.3,1.6,3,3.3,3.6,4],r:[0,0,90,180,180,270,360,360].map(a=>[0,0,a]),lin:true} };
  return S; });

defSalle('salle-histoire',()=>{ const S=salle('salle-histoire','#f0b95a',{h:0.9,toitC:'#c8553d',toitDz:0.2,toitDd:0.4,sansFenAvant:true}), {B,top,zc,zf,h}=S;
  for (const x of [-0.62,-0.32,0.32,0.62]) { cyl('#ffffff',[x,0.4,zf+0.24],[0.055,0.38,0.055],B); box('#ffffff',[0.15,0.05,0.15],[x,0.8,zf+0.24],B); box('#ffffff',[0.15,0.04,0.15],[x,0.02,zf+0.24],B); }
  box('#ffffff',[1.56,0.08,0.3],[0,0.86,zf+0.2],B,null,0.03);
  sph(GOLD,[0,h+0.18,zf+0.425],[0.07,0.07,0.02],B);
  // tour crénelée et fanion
  cyl('#e3a04a',[-0.62,0.72,zc-0.42],[0.2,0.72,0.2],B);
  for (let i=0;i<6;i++){ const a=i*Math.PI/3; box('#e3a04a',[0.1,0.12,0.1],[-0.62+Math.cos(a)*0.17,1.48,zc-0.42+Math.sin(a)*0.17],B,[0,-a,0],0.02); }
  cyl(STEEL,[-0.62,1.72,zc-0.42],[0.015,0.3,0.015],B); sph(GOLD,[-0.62,2.03,zc-0.42],0.03,B);
  const fa=grp('Fanion',[-0.605,1.9,zc-0.42],B); prism('#e63946',[0,0,0],[0.2,0.34,0.016],fa,[0,0,-Hp]);
  S.repos={ Fanion:wag(4,4,18,'y') };
  return S; });

defSalle('salle-anglais',()=>{ const S=salle('salle-anglais','#3d7bd9',{toitC:'#2b3a67'}), {B,zf}=S;
  // bus rouge à étage, stylisé
  const bus=grp('Bus',[0.6,0,zf+0.32],B);
  box('#e8222e',[0.7,0.6,0.3],[0,0.38,0],bus,null,0.06); box('#fff6e5',[0.705,0.03,0.305],[0,0.415,0],bus,null,0.01);
  for (let i=0;i<4;i++){ box(SKY,[0.11,0.12,0.012],[-0.24+i*0.16,0.3,0.152],bus,null,0.004); box(SKY,[0.11,0.12,0.012],[-0.24+i*0.16,0.54,0.152],bus,null,0.004); }
  box(SKY,[0.012,0.12,0.2],[0.352,0.54,0],bus,null,0.004); box(SKY,[0.012,0.12,0.2],[0.352,0.3,0],bus,null,0.004);
  for (const x of [-0.2,0.2]) for (const z of [-0.14,0.14]) cyl('#2a2540',[x,0.09,z],[0.085,0.03,0.085],bus,[Hp,0,0]);
  sph(WARM,[0.352,0.16,0.09],0.025,bus); sph(WARM,[0.352,0.16,-0.09],0.025,bus);
  // parapluie ouvert
  const pa=grp('Parapluie',[-0.62,0,zf+0.3],B);
  cyl(WOOD,[0,0.3,0],[0.015,0.3,0.015],pa); cone('#ffd166',[0,0.66,0],[0.32,0.09,0.32],pa); sph(WOOD,[0,0.77,0],0.025,pa);
  for (let i=0;i<8;i++){ const a=i*Math.PI/4; sph(i%2?'#ff5a5f':'#4f9dff',[Math.cos(a)*0.31,0.575,Math.sin(a)*0.31],0.03,pa); }
  S.repos={ Bus:{st:[0,0.5,1,1.5,2,2.5,3,3.5,4],s:[1,[1,1.03,1],1,[1,1.03,1],1,[1,1.03,1],1,[1,1.03,1],1]}, Parapluie:spin(4,'y') };
  return S; });

defSalle('salle-francais',()=>{ const S=salle('salle-francais','#ff6f91',{toit:'plat',toitC:'#d94f70'}), {B,top,zc,zf}=S;
  box(WOOD,[0.56,0.24,0.34],[0,top+0.1,zc-0.02],B,null,0.04);
  const li=grp('Livre',[0,top+0.27,zc+0.08],B,[0.62,0,0]);
  box('#3d5a80',[0.96,0.04,0.62],[0,0,0],li,null,0.015);
  box('#fffdf5',[0.44,0.05,0.56],[-0.225,0.04,0],li,[0,0,0.07],0.012); box('#fffdf5',[0.44,0.05,0.56],[0.225,0.04,0],li,[0,0,-0.07],0.012);
  box('#ff9f1c',[0.03,0.012,0.3],[0.1,0.072,0.2],li,null,0.004);
  const pg=grp('Page',[0,0.075,0],li,[0,0,0.14]); box('#fffdf5',[0.42,0.008,0.54],[0.21,0,0],pg,null,0.003);
  // encrier et plume
  cyl('#2b2d42',[0.62,0.08,zf+0.3],[0.09,0.08,0.09],B); cyl('#4f9dff',[0.62,0.165,zf+0.3],[0.06,0.008,0.06],B);
  const pl=grp('Plume',[0.62,0.15,zf+0.3],B,[0,0,-0.35]);
  cyl('#fff6e5',[0,0.16,0],[0.008,0.18,0.008],pl); sph('#ffffff',[0,0.3,0],[0.075,0.19,0.016],pl); sph('#bfe6ff',[0.01,0.3,0.012],[0.03,0.15,0.008],pl);
  S.repos={ Page:rot('z',[0,0.4,1.4,2.6,3.6,4],[0,0,150,150,0,0]), Plume:wag(4,4,8,'z') };
  return S; });

defSalle('salle-maths',()=>{ const S=salle('salle-maths','#34c759',{w:1.3,h:1.0,dd:1.2,zc:-0.2,toit:'pyramide',toitC:'#ff9f1c'}), {B,zf}=S;
  cyl('#4f9dff',[-0.86,0.55,-0.45],[0.22,0.55,0.22],B);
  const sp=grp('Sphere',[-0.86,1.3,-0.45],B); sph('#ff5a5f',[0,0,0],0.2,sp);
  box('#b565e0',[0.3,0.3,0.3],[-0.8,0.15,0.3],B,[0,0.4,0],0.03);
  // boulier
  const bo=[0.72,0,zf+0.28];
  for (const sx of [-1,1]) box(WOOD,[0.045,0.52,0.045],[bo[0]+sx*0.27,0.26,bo[2]],B);
  box(WOOD,[0.6,0.045,0.06],[bo[0],0.5,bo[2]],B); box(WOOD,[0.66,0.04,0.16],[bo[0],0.02,bo[2]],B);
  [0.13,0.25,0.37].forEach((y,i)=>{ cyl(STEEL,[bo[0],y,bo[2]],[0.008,0.26,0.008],B,[0,0,Hp]);
    const c=CONF[i*2%6]; for (const x of [-0.2,-0.11]) sph(c,[bo[0]+x,y,bo[2]],[0.042,0.05,0.05],B);
    const g=grp('Boule'+(i+1),[bo[0]+0.15,y,bo[2]],B); for (const x of [-0.045,0.045]) sph(CONF[(i*2+1)%6],[x,0,0],[0.042,0.05,0.05],g); });
  const sl=(a,b)=>({pt:[0,a,a+0.5,b,b+0.5,4],p:[[0,0,0],[0,0,0],[-0.14,0,0],[-0.14,0,0],[0,0,0],[0,0,0]]});
  S.repos={ Sphere:{pt:[0,1,2,3,4],p:[[0,0,0],[0,0.08,0],[0,0,0],[0,0.08,0],[0,0,0]]}, Boule1:sl(0.3,2.2), Boule2:sl(0.9,2.8), Boule3:sl(1.5,3.3) };
  return S; });

defSalle('salle-geometrie',()=>{ const S=salle('salle-geometrie','#00b8d9',{toit:'plat',toitC:'#0086a8'}), {B,top,zc,zf}=S;
  // équerre géante contre le mur droit
  const eq=new THREE.Shape(); eq.moveTo(0,0); eq.lineTo(0.75,0); eq.lineTo(0,1.0); eq.closePath();
  const eh=new THREE.Path(); eh.moveTo(0.12,0.12); eh.lineTo(0.12,0.62); eh.lineTo(0.5,0.12); eh.closePath(); eq.holes.push(eh);
  ext('#ffd166','equerre',eq,0.05,[0.84,0,zf+0.1],B,[0,Hp,0]);
  // rapporteur géant sur le bord avant du toit
  const ra=new THREE.Shape(); ra.absarc(0,0,0.46,0,Math.PI,false); ra.lineTo(-0.46,-0.07); ra.lineTo(0.46,-0.07); ra.closePath();
  const rh=new THREE.Path(); rh.absarc(0,0.03,0.3,0,Math.PI,false); rh.closePath(); ra.holes.push(rh);
  ext('#ff6f91','rapporteur',ra,0.045,[0.1,top+0.07,zf-0.08],B);
  for (let i=1;i<6;i++){ const a=i*Math.PI/6; sph('#ffffff',[0.1+Math.cos(a)*0.39,top+0.07+Math.sin(a)*0.39,zf-0.052],0.016,B); }
  // compas géant sur le toit
  const co=grp('Compas',[-0.38,top+0.72,zc-0.25],B);
  sph(STEEL,[0,0,0],0.055,co); cyl(STEEL,[0,0.1,0],[0.025,0.08,0.025],co);
  const cg=grp('CompasG',[0,0,0],co,[0,0,-0.3]); cyl('#b565e0',[0,-0.34,0],[0.024,0.34,0.024],cg); cone(STEEL,[0,-0.7,0],[0.02,0.035,0.02],cg,[Math.PI,0,0]);
  const cd=grp('CompasD',[0,0,0],co,[0,0,0.3]); cyl('#b565e0',[0,-0.32,0],[0.024,0.32,0.024],cd); cone('#ffd166',[0,-0.68,0],[0.03,0.05,0.03],cd,[Math.PI,0,0]);
  S.repos={ Compas:rot('y',[0,1,2,3,4],[0,45,0,-45,0]), CompasD:rot('z',[0,1,2,3,4],[0,12,0,12,0]) };
  return S; });

defSalle('salle-libre',()=>{ const S=salle('salle-libre','#9aa5b8',{mur:'#f6f1e7',toitC:'ACCENT',porteC:'ACCENT'}), {B,h,zf,zc,A}=S;
  cyl(A,[0,h+0.2,zf+0.105],[0.13,0.02,0.13],B,[Hp,0,0]); tor('#ffffff',0.13,0.02,[0,h+0.2,zf+0.115],B);
  box(A,[0.56,0.05,0.2],[0,0.7,zf+0.1],B,[0.25,0,0],0.02);
  box('#f6f1e7',[0.18,0.34,0.18],[0.45,h+0.3,zc-0.3],B,null,0.03); box(A,[0.22,0.05,0.22],[0.45,h+0.48,zc-0.3],B,null,0.02);
  const fu=grp('Fumee',[0.45,h+0.6,zc-0.3],B); sph('#ffffff',[0,0,0],0.07,fu); sph('#ffffff',[0.05,0.1,0],0.05,fu);
  S.repos={ Fumee:{pt:[0,2,4],p:[[0,0,0],[0,0.1,0],[0,0,0]],st:[0,2,4],s:[1,1.25,1]} };
  return S; });

// ============================================================
// 2) DÉCORS DE LA CARTE
// ============================================================
const GRASS='#7ed957', GRASS2='#4fbf4a', DIRT='#c98f5a', SAND='#f2d6a2';
const def=(name,build)=>models[name]=()=>{ const root=grp(name); const clips=build(root); return { root, clips }; };
const corps=root=>grp('Corps',[0,0,0],root);
// tuile de 2 × 2 dont le dessus est à y = 0 (les salles et les décors se posent dessus)
function tuile(root, pts=[[-0.7,-0.65],[0.72,0.6],[-0.6,0.7]]){
  box(DIRT,[2,0.12,2],[0,-0.14,0],root,null,0.02); box(GRASS,[2,0.1,2],[0,-0.05,0],root,null,0.02);
  const spec={};
  pts.forEach(([x,z],i)=>{ const g=grp('Touffe'+(i+1),[x,0,z],root);
    [[0,0,0.11],[0.05,0.02,0.08],[-0.05,-0.02,0.07]].forEach(([dx,dz,hh],k)=>cone(GRASS2,[dx,hh,dz],[0.03,hh,0.03],g,[0,0,(k-1)*-0.25]));
    spec['Touffe'+(i+1)]=wag(4,2,10,'z',i%2?1:-1); });
  return spec;
}
const cailloux=(root,pts)=>pts.forEach(([x,z],i)=>sph(i%2?'#e3c08a':'#fbe8c0',[x,0.022,z],[0.07,0.012,0.055],root));
def('tuile-herbe',root=>{ const sp=tuile(root,[[-0.7,-0.65],[0.72,0.6],[-0.55,0.7],[0.5,-0.5]]);
  [[0.2,0.2,'#ffffff'],[-0.25,-0.1,'#ffd166'],[0.65,-0.75,'#ff8fa8']].forEach(([x,z,c])=>{ sph(c,[x,0.02,z],[0.05,0.012,0.05],root); sph('#ffc83d',[x,0.03,z],0.016,root); });
  return { Repos:[4,sp] }; });
def('tuile-chemin',root=>{ const sp=tuile(root);
  box(SAND,[0.8,0.03,2],[0,0.005,0],root,null,0.012); cailloux(root,[[0.2,-0.6],[-0.18,0.1],[0.12,0.7]]);
  return { Repos:[4,sp] }; });
def('tuile-chemin-virage',root=>{ const sp=tuile(root,[[-0.7,-0.65],[0.75,0.72],[-0.65,0.5]]);
  box(SAND,[0.8,0.03,1.0],[0,0.005,0.5],root,null,0.012); box(SAND,[1.0,0.032,0.8],[0.5,0.0055,0],root,null,0.012);
  cyl(SAND,[0,0.006,0],[0.4,0.0165,0.4],root); cailloux(root,[[0.1,0.65],[0.6,-0.12],[-0.05,0.05]]);
  return { Repos:[4,sp] }; });
def('tuile-chemin-croisement',root=>{ const sp=tuile(root,[[-0.7,-0.7],[0.72,0.7],[-0.7,0.7],[0.72,-0.7]]);
  box(SAND,[0.8,0.03,2],[0,0.005,0],root,null,0.012); box(SAND,[2,0.032,0.8],[0,0.0055,0],root,null,0.012); cailloux(root,[[0.15,0.7],[-0.7,0.1],[0.65,-0.15],[-0.1,-0.7]]);
  return { Repos:[4,sp] }; });
def('tuile-eau',root=>{ box('#2f7fd6',[2,0.1,2],[0,-0.15,0],root,null,0.02); box('#4fb3ff',[2,0.06,2],[0,-0.09,0],root,null,0.02);
  const sp={}; [[-0.5,-0.6],[0.45,-0.25],[-0.2,0.1],[0.55,0.55],[-0.6,0.7]].forEach(([x,z],i)=>{ const g=grp('Vague'+(i+1),[x,-0.058,z],root);
    sph('#d6f1ff',[0,0,0],[0.24,0.012,0.05],g); sph('#d6f1ff',[0.12,0,0.09],[0.1,0.01,0.035],g);
    sp['Vague'+(i+1)]={pt:[0,1,2,3,4],p:[0,1,0,-1,0].map(k=>[k*0.12*(i%2?1:-1),0,0]),st:[0,1,2,3,4],s:[1,[1.25,1,1],1,[0.75,1,1],1]}; });
  return { Repos:[4,sp] }; });
def('pont',root=>{ const C=corps(root), Rr=1.556, pts=[];
  for (let i=0;i<9;i++){ const ph=d(-40+i*10), z=Rr*Math.sin(ph), y=Rr*Math.cos(ph)-Rr*Math.cos(d(40))+0.1;
    box(i%2?'#b97a45':DIRT,[0.8,0.06,0.3],[0,y,z],C,[ph,0,0],0.02); if(i%2===0) pts.push([y,z]); }
  for (const sx of [-1,1]) { pts.forEach(([y,z])=>{ cyl(WOOD,[sx*0.37,y+0.16,z],[0.03,0.16,0.03],C); sph('#ff5a5f',[sx*0.37,y+0.34,z],0.045,C); });
    for (let i=0;i<pts.length-1;i++){ const [y0,z0]=pts[i],[y1,z1]=pts[i+1], L=Math.hypot(y1-y0,z1-z0);
      box(WOOD,[0.045,0.045,R3(L)],[sx*0.37,(y0+y1)/2+0.26,(z0+z1)/2],C,[-Math.asin((y1-y0)/L),0,0],0.015); } }
  return { Repos:[4,{Corps:breath(4,0.01)}] }; });
def('arbre-rond',root=>{ const C=corps(root); cyl(WOOD,[0,0.3,0],[0.1,0.3,0.1],C); cyl(WOOD,[0,0.04,0],[0.14,0.04,0.14],C);
  const f=grp('Feuillage',[0,0.55,0],C); sph('#3ecf6a',[0,0.4,0],0.46,f); sph('#63de86',[-0.27,0.22,0.12],0.28,f); sph('#63de86',[0.28,0.27,-0.05],0.3,f); sph('#8be8a4',[0.02,0.7,0.05],0.24,f);
  [[0.2,0.45,0.4],[-0.3,0.4,0.3],[0.4,0.25,0.15]].forEach(p=>sph('#ff5a5f',p,0.05,f));
  return { Repos:[4,{Feuillage:{...wag(4,2,4,'z'),...breath(4,0.02)}}] }; });
def('sapin',root=>{ const C=corps(root); cyl(WOOD,[0,0.15,0],[0.09,0.15,0.09],C);
  const f=grp('Feuillage',[0,0.25,0],C); cone('#1f9d55',[0,0.3,0],[0.5,0.3,0.5],f); cone('#2bb673',[0,0.62,0],[0.4,0.27,0.4],f); cone('#4fd18b',[0,0.9,0],[0.28,0.24,0.28],f);
  return { Repos:[4,{Feuillage:wag(4,2,3.5,'z')}] }; });
def('buisson',root=>{ const C=corps(root); sph('#3ecf6a',[0,0.25,0],[0.4,0.26,0.34],C); sph('#63de86',[-0.3,0.17,0.08],[0.24,0.18,0.22],C); sph('#63de86',[0.3,0.19,0.02],[0.26,0.2,0.24],C);
  [[0.1,0.39,0.22],[-0.2,0.27,0.25],[0.33,0.27,0.18],[-0.05,0.23,0.33]].forEach(p=>sph('#ff4d6d',p,0.04,C));
  return { Repos:[4,{Corps:breath(4,0.04)}] }; });
def('fleurs',root=>{ const sp={}; [[0,0,'#ff5a5f'],[0.32,0.18,'#ffd166'],[-0.3,0.2,'#b565e0'],[0.2,-0.3,'#ffffff'],[-0.22,-0.26,'#ff8fa8']].forEach(([x,z,c],i)=>{
    const g=grp('Fleur'+(i+1),[x,0,z],root), hh=0.24+(i%3)*0.05; cyl('#34a853',[0,hh/2,0],[0.014,hh/2,0.014],g); sph('#4cd964',[0.05,hh*0.4,0],[0.055,0.012,0.028],g,[0,0,0.5]);
    for (let k=0;k<5;k++){ const a=k*1.2566; sph(c,[Math.cos(a)*0.06,hh+0.01,Math.sin(a)*0.06],[0.05,0.018,0.05],g); } sph('#ffc83d',[0,hh+0.025,0],0.035,g);
    sp['Fleur'+(i+1)]=wag(4,2,9,i%2?'z':'x',i%2?1:-1); });
  return { Repos:[4,sp] }; });
def('rocher',root=>{ const C=corps(root); sph('#9aa5b1',[0,0.25,0],[0.42,0.26,0.34],C); sph('#b9c2cc',[0.28,0.13,0.16],[0.2,0.14,0.18],C); sph('#8a94a0',[-0.3,0.11,-0.08],[0.18,0.12,0.16],C); sph('#63de86',[-0.05,0.47,0.02],[0.2,0.05,0.16],C);
  const pa=grp('Papillon',[0.05,0.68,0.1],root); sph('#3a2a45',[0,0,0],[0.012,0.012,0.04],pa);
  for (const [n,sx] of [['AileG',-1],['AileD',1]]) { const g=grp(n,[0,0,0],pa); sph('#ff9f1c',[sx*0.05,0,0],[0.05,0.006,0.045],g); }
  return { Repos:[4,{ AileG:wag(4,8,50,'z',1), AileD:wag(4,8,50,'z',-1), Papillon:{pt:[0,1,2,3,4],p:[[0,0,0],[0.12,0.08,0.05],[0,0.02,0.12],[-0.12,0.1,0.04],[0,0,0]]} }] }; });
def('banc',root=>{ const C=corps(root); // assise à y = 0,2 : hauteur prévue pour l'animation « Assis » des élèves
  box(DIRT,[1.0,0.05,0.34],[0,0.175,0],C,null,0.02); box(DIRT,[1.0,0.2,0.045],[0,0.4,-0.17],C,null,0.02);
  for (const sx of [-1,1]) { box('#3a3f5c',[0.05,0.5,0.05],[sx*0.4,0.25,-0.17],C); box('#3a3f5c',[0.05,0.16,0.05],[sx*0.4,0.08,0.12],C); box('#3a3f5c',[0.05,0.04,0.34],[sx*0.47,0.3,-0.01],C,null,0.015); box('#3a3f5c',[0.05,0.12,0.05],[sx*0.47,0.24,0.13],C); }
  return { Repos:[4,{Corps:breath(4,0.015)}] }; });
def('lampadaire',root=>{ const C=corps(root); cyl('#3a3f5c',[0,0.04,0],[0.12,0.04,0.12],C); cyl('#3a3f5c',[0,0.6,0],[0.035,0.56,0.035],C); cyl('#3a3f5c',[0,1.14,0],[0.09,0.025,0.09],C);
  const l=grp('Lampe',[0,1.28,0],C); sph(GLOW('#fff2a8'),[0,0,0],0.13,l); cone('#3a3f5c',[0,1.45,0],[0.16,0.06,0.16],C); sph(GOLD,[0,1.52,0],0.03,C);
  return { Repos:[4,{Lampe:{st:[0,1,2,3,4],s:[1,1.12,1,1.12,1]}}] }; });
def('fontaine',root=>{ const C=corps(root); cyl(STEEL,[0,0.1,0],[0.7,0.1,0.7],C); tor('#e6e9ee',0.66,0.07,[0,0.2,0],C,[Hp,0,0]); cyl('#5cc8ff',[0,0.2,0],[0.62,0.014,0.62],C);
  cyl(STEEL,[0,0.45,0],[0.1,0.25,0.1],C); cyl(STEEL,[0,0.72,0],[0.3,0.04,0.3],C); cyl('#5cc8ff',[0,0.756,0],[0.26,0.012,0.26],C);
  const j=grp('Jet',[0,0.77,0],C); sph('#bfe9ff',[0,0.14,0],[0.05,0.16,0.05],j); sph('#e8f8ff',[0,0.3,0],0.07,j);
  const on=grp('Onde',[0,0.216,0],C); tor('#d6f1ff',0.22,0.012,[0,0,0],on,[Hp,0,0]);
  const sp={ Jet:{st:[0,0.5,1,1.5,2,2.5,3,3.5,4],s:[1,[1,1.35,1],1,[1,1.35,1],1,[1,1.35,1],1,[1,1.35,1],1]}, Onde:{st:[0,1.9,2,3.9,4],s:[1,[2.6,1,2.6],1,[2.6,1,2.6],1],lin:true} };
  for (let i=0;i<6;i++){ const a=i*Math.PI/3, g=grp('Goutte'+(i+1),[Math.cos(a)*0.1,1.02,Math.sin(a)*0.1],C); sph('#bfe9ff',[0,0,0],[0.03,0.045,0.03],g);
    const o=(k,y)=>[Math.cos(a)*k,y,Math.sin(a)*k]; sp['Goutte'+(i+1)]={pt:[0,0.5,1,1.9,2,2.5,3,3.9,4],p:[o(0,0),o(0.1,0.06),o(0.2,-0.12),o(0.24,-0.24),o(0,0),o(0.1,0.06),o(0.2,-0.12),o(0.24,-0.24),o(0,0)]}; }
  return { Repos:[4,sp] }; });
def('panneau-indicateur',root=>{ const C=corps(root); cyl(WOOD,[0,0.55,0],[0.04,0.55,0.04],C); sph(WOOD,[0,1.12,0],0.06,C); cyl(GRASS2,[0,0.02,0],[0.14,0.03,0.14],C);
  const ar=new THREE.Shape(); [[-0.25,-0.085],[0.15,-0.085],[0.31,0],[0.15,0.085],[-0.25,0.085]].forEach(([x,y],i)=>i?ar.lineTo(x,y):ar.moveTo(x,y)); ar.closePath();
  const sp={}; [[0.92,'#ff6f91',0,1],[0.68,'#4f9dff',Math.PI,1],[0.45,'#ffd166',0.5,0.8]].forEach(([y,c,ry,s],i)=>{ const g=grp('Fleche'+(i+1),[0,y,0],C,[0,ry,0]);
    ext(c,'fleche',ar,0.04,[0.04,0,0.045],g,null,s); sp['Fleche'+(i+1)]=wag(4,2,6,'y',i%2?1:-1); });
  return { Repos:[4,sp] }; });
def('cloture',root=>{ const C=corps(root);
  for (const x of [-0.9,-0.45,0,0.45,0.9]) { box(CREAM,[0.1,0.4,0.06],[x,0.2,0],C,null,0.02); pyr(CREAM,[x,0.395,0],[0.1,0.08,0.06],C); }
  box(CREAM,[1.9,0.05,0.03],[0,0.14,-0.02],C,null,0.012); box(CREAM,[1.9,0.05,0.03],[0,0.3,-0.02],C,null,0.012);
  return { Repos:[4,{Corps:breath(4,0.015)}] }; });
def('balancoire',root=>{ const C=corps(root), a=0.3217;
  for (const sx of [-1,1]) for (const sz of [-1,1]) cyl('#4f9dff',[sx*0.6,0.6,sz*0.2],[0.035,0.633,0.035],C,[-sz*a,0,0]);
  cyl('#4f9dff',[0,1.2,0],[0.04,0.68,0.04],C,[0,0,Hp]); for (const sx of [-1,1]) sph('#ffd166',[sx*0.68,1.2,0],0.06,C);
  const s=grp('Siege',[0,1.2,0],C); for (const sx of [-1,1]) cyl('#fff6e5',[sx*0.18,-0.42,0],[0.01,0.42,0.01],s); box('#ff5a5f',[0.46,0.045,0.2],[0,-0.86,0],s,null,0.02);
  return { Repos:[4,{Siege:rot('x',[0,0.5,1,1.5,2,2.5,3,3.5,4],[0,24,0,-24,0,24,0,-24,0])}] }; });
def('toboggan',root=>{ const C=corps(root), th=0.521, nx=Math.sin(th), ny=Math.cos(th);
  box('#ffd166',[0.5,0.06,0.5],[-0.45,0.72,0],C,null,0.02);
  for (const x of [-0.66,-0.24]) for (const z of [-0.21,0.21]) cyl('#4f9dff',[x,0.36,z],[0.03,0.36,0.03],C);
  for (const z of [-0.21,0.21]) { cyl('#4f9dff',[-0.66,0.95,z],[0.025,0.2,0.025],C); box('#4f9dff',[0.46,0.04,0.04],[-0.45,1.13,z],C,null,0.015); cyl('#4f9dff',[-0.24,0.95,z],[0.025,0.2,0.025],C);
    cyl('#34c759',[-0.85,0.37,z*0.8],[0.025,0.37,0.025],C,[0,0,-0.25]); }
  for (let i=0;i<4;i++) cyl('#34c759',[-0.93+i*0.045,0.12+i*0.16,0],[0.02,0.17,0.02],C,[Hp,0,0]);
  box('#ff5a5f',[1.34,0.05,0.42],[0.375,0.41,0],C,[0,0,-th],0.02);
  for (const z of [-0.21,0.21]) box('#ff8a8e',[1.34,0.1,0.04],[0.375+nx*0.05,0.41+ny*0.05,z],C,[0,0,-th],0.015);
  return { Repos:[4,{Corps:breath(4,0.012)}] }; });
def('bac-a-sable',root=>{ const C=corps(root);
  for (const s of [-1,1]) { box(DIRT,[1.6,0.16,0.14],[0,0.08,s*0.73],C,null,0.04); box(DIRT,[0.14,0.16,1.6],[s*0.73,0.08,0],C,null,0.04); }
  box('#ffe3a3',[1.4,0.1,1.4],[0,0.05,0],C,null,0.02); sph('#ffe3a3',[-0.25,0.1,-0.2],[0.3,0.12,0.26],C);
  cyl('#ffd98a',[0.3,0.18,-0.25],[0.13,0.09,0.13],C); cone('#ffd98a',[0.3,0.33,-0.25],[0.1,0.07,0.1],C); cyl('#ffd98a',[0.08,0.14,-0.38],[0.07,0.06,0.07],C);
  cyl('#4f9dff',[0.32,0.18,0.3],[0.1,0.09,0.1],C); tor('#ffd166',0.1,0.012,[0.32,0.28,0.3],C,[0,0,0],Math.PI);
  const pe=grp('Pelle',[-0.15,0.11,0.32],C,[0,0.4,1.0]); cyl('#ff5a5f',[0,0.14,0],[0.014,0.14,0.014],pe); box('#ff5a5f',[0.1,0.12,0.02],[0,-0.03,0],pe,null,0.008);
  return { Repos:[4,{Pelle:wag(4,3,10,'z')}] }; });
def('nuage',root=>{ const C=grp('Corps',[0,0.55,0],root); // nuage flottant : centre à 0,55 au-dessus de l'origine
  sph('#ffffff',[0,0,0],[0.45,0.3,0.35],C); sph('#ffffff',[-0.4,-0.05,0],0.28,C); sph('#ffffff',[0.42,-0.03,0],0.3,C); sph('#ffffff',[0.15,0.18,-0.05],0.3,C); sph('#f1f7ff',[-0.2,0.15,0.05],0.26,C);
  return { Repos:[4,{Corps:{pt:[0,2,4],p:[[0,0,0],[0,0.09,0],[0,0,0]],st:[0,1,2,3,4],s:[1,[1.04,0.97,1.04],1,[0.97,1.03,0.97],1]}}] }; });
def('drapeau-arrivee',root=>{ const C=corps(root); cyl('#3a3f5c',[0,0.04,0],[0.2,0.04,0.2],C); cyl(STEEL,[0,0.78,0],[0.025,0.72,0.025],C); sph(GOLD,[0,1.53,0],0.05,C);
  let g=grp('Drapeau',[0.025,1.25,0],C);
  for (let s=0;s<3;s++){ if(s) g=grp('Drapeau'+(s+1),[0.2,0,0],g);
    for (let c=0;c<2;c++) for (let r=0;r<4;r++) box((s*2+c+r)%2?'#ffffff':'#2a2540',[0.1,0.1,0.014],[0.05+c*0.1,0.15-r*0.1,0],g,null,0.003); }
  return { Repos:[4,flot()] }; });
def('coffre-tresor',root=>{ const C=corps(root); box('#b5651d',[0.8,0.4,0.5],[0,0.2,0],C,null,0.05);
  for (const y of [0.08,0.34]) box(GOLD,[0.82,0.05,0.52],[0,y,0],C,null,0.015);
  const tr=grp('Tresor',[0,0.36,0],C); sph(GOLD,[0,0,0],[0.32,0.09,0.18],tr); [[-0.15,0.07,0.05],[0.12,0.08,-0.03],[0,0.1,0.06]].forEach(p=>cyl('#ffe27a',p,[0.06,0.012,0.06],tr,[0.4,0,0.3]));
  sph('#ff4d6d',[0.2,0.08,0.06],0.045,tr); sph('#4f9dff',[-0.05,0.1,-0.06],0.04,tr);
  const lid=grp('Couvercle',[0,0.4,-0.25],C); box('#c9772b',[0.8,0.2,0.5],[0,0.1,0.25],lid,null,0.07);
  box(GOLD,[0.82,0.05,0.52],[0,0.05,0.25],lid,null,0.015); box(GOLD,[0.14,0.16,0.05],[0,0.0,0.5],lid,null,0.02); sph('#3a2a45',[0,-0.01,0.528],[0.018,0.028,0.008],lid);
  const ec=grp('Eclats',[0,0.62,0],C); ec.scale.setScalar(HID); [[-0.28,0.2,0.1],[0.3,0.3,0],[0,0.45,-0.05]].forEach((p,i)=>star(GLOW('#fff2a8'),p,0.07+i*0.01,ec));
  return { Repos:[4,{Corps:{...rot('z',[0,2.2,2.4,2.6,2.8,3,4],[0,0,5,-5,3,0,0]),st:[0,2.2,2.4,2.6,2.8,3,4],s:[1,1,[1,1.04,1],1,[1,1.03,1],1,1]}}],
    Ouverture:[1.6,{Couvercle:rot('x',[0,0.6,0.8,1],[0,-115,-103,-108]), Tresor:{pt:[0,0.5,0.9,1.1],p:[[0,0,0],[0,0,0],[0,0.08,0],[0,0.05,0]]}, Eclats:{st:[0,0.6,0.9,1.6],sa:[HID,HID,1.15,1]}}] }; });
def('etoile-geante',root=>{ const e=grp('Etoile',[0,0.68,0],root); star(GOLD,[0,0,0],0.5,e);
  for (const sz of [-1,1]) star(GLOW('#fff2a8'),[0,0,sz*0.07],0.3,e);
  return { Repos:[4,{Etoile:{...spin(4,'y'),pt:[0,1,2,3,4],p:[[0,0,0],[0,0.08,0],[0,0,0],[0,0.08,0],[0,0,0]]}}] }; });
def('podium',root=>{ const C=corps(root);
  [[0,0.6,GOLD,0.11],[-0.6,0.42,'#cfd6e0',0.085],[0.6,0.28,'#d98a4e',0.065]].forEach(([x,hh,c,s])=>{ box('#f6f1e7',[0.6,hh,0.6],[x,hh/2,0],C,null,0.04);
    box(c,[0.62,0.05,0.62],[x,hh-0.01,0],C,null,0.02); star(c,[x,hh*0.5,0.31],[s,s,s*0.4],C); });
  const e=grp('Etoile',[0,0.95,0],root); star(GLOW('#fff2a8'),[0,0,0],0.13,e);
  return { Repos:[4,{Corps:breath(4,0.01), Etoile:{...spin(4,'y'),pt:[0,2,4],p:[[0,0,0],[0,0.08,0],[0,0,0]]}}] }; });
def('estrade',root=>{ const C=corps(root); box(DIRT,[2,0.2,1.2],[0,0.1,0],C,null,0.03); box('#b97a45',[2.02,0.05,1.22],[0,0.19,0],C,null,0.02);
  for (const sx of [-1,1]) { cyl('#3a3f5c',[sx*0.95,0.85,-0.5],[0.04,0.65,0.04],C); sph(GOLD,[sx*0.95,1.56,-0.5],0.06,C); }
  box('#3a3f5c',[2,0.1,0.1],[0,1.5,-0.5],C,null,0.03); box('#2b3a67',[1.8,1.24,0.04],[0,0.84,-0.57],C,null,0.015);
  [[-0.4,1.05,0.1],[0.3,0.8,0.08],[0.55,1.15,0.06],[-0.15,0.6,0.06]].forEach(([x,y,s])=>star('#ffd166',[x,y,-0.54],[s,s,s*0.3],C));
  for (let i=0;i<7;i++) sph('#c81e3a',[-0.84+i*0.28,1.4,-0.44],[0.15,0.1,0.04],C);
  for (const [n,sx] of [['RideauG',-1],['RideauD',1]]) { const g=grp(n,[sx*0.9,0.2,-0.44],C); for (let i=0;i<6;i++) cyl(i%2?'#e63946':'#f0505f',[-sx*(0.075+i*0.15),0.6,0],[0.08,0.6,0.035],g); }
  const op={st:[0,0.9,1.1,1.25],s:[1,[0.24,1,1],[0.3,1,1],[0.27,1,1]]}, sw={st:[0,1,2,3,4],s:[1,[1.03,1,1],1,[1.03,1,1],1]};
  return { Repos:[4,{RideauG:sw,RideauD:sw}], Ouverture:[1.6,{RideauG:op,RideauD:op}] }; });

// ============================================================
// 3) ÉLÈVES
// ============================================================
const PIV=0.3;
const sz=(r,x,y)=>r[2]*Math.sqrt(Math.max(0,1-(x/r[0])**2-(y/r[1])**2));
function visage(tete,H,{dx=0.1,y=-0.02,size=0.066,iris='#704333',cheek='#ff9eb4'}){
  for (const sx of [-1,1]) {
    const eye=grp(sx<0?'OeilG':'OeilD',[sx*dx,y,sz(H,dx,y)-size*0.3],tete);
    sph('#fffdf8',[0,0,0],[size*1.1,size*1.28,size*0.72],eye);
    sph(iris,[0,-0.006*size/0.115,size*0.44],[size*0.75,size*0.93,size*0.43],eye);
    sph('#201b30',[0,-0.002,size*0.7],[size*0.57,size*0.76,size*0.24],eye);
    sph('#ffffff',[-size*0.23,size*0.35,size*0.88],size*0.24,eye);
    sph('#ffffff',[size*0.25,-size*0.3,size*0.9],size*0.1,eye);
    const by=y+size*1.75; sph('#473040',[sx*dx,by,sz(H,dx,by)+0.004],[size*0.55,0.011,0.012],tete,[0,0,-sx*0.16]);
    const cx=dx+0.07, cy=y-0.065; sph(cheek,[sx*cx,cy,sz(H,cx,cy)-0.008],[0.045,0.026,0.02],tete);
  }
  const my=y-0.1, mz=sz(H,0,my)+0.003, w=0.035;
  const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w,my+0.012,mz-0.004),new THREE.Vector3(0,my-w*0.7,mz+0.006),new THREE.Vector3(w,my+0.012,mz-0.004));
  mesh(noUV(new THREE.TubeGeometry(curve,12,0.006,6,false)),'#7a2e3b',[0,0,0],1,[0,0,0],tete);
}
function cheveux(tete,o){ const c=o.hair, s=o.style;
  sph(c,[0,0.045,-0.035],[0.262,0.24,0.25],tete);
  if (s==='court') { sph(c,[0.08,0.2,0.1],[0.12,0.05,0.09],tete,[0,0,-0.3]); sph(c,[-0.07,0.21,0.09],[0.1,0.045,0.08],tete,[0,0,0.3]); }
  if (s==='puffs') for (const sx of [-1,1]) { sph(c,[sx*0.19,0.25,-0.03],0.115,tete); sph(o.noeud,[sx*0.14,0.19,-0.01],0.035,tete); }
  if (s==='longs') { sph(c,[0,-0.1,-0.11],[0.25,0.26,0.15],tete); sph(c,[0,0.165,0.12],[0.2,0.06,0.09],tete); sph(o.noeud,[0.17,0.2,0.08],[0.05,0.035,0.03],tete); }
  if (s==='boucles') for (let i=0;i<11;i++){ const a=i/11*Math.PI*1.5-Math.PI*1.25; sph(c,[Math.cos(a)*0.22,0.13+(i%2)*0.07,-0.04+Math.sin(a)*0.2],0.085,tete); }
  if (s==='boucles') [[0,0.27,-0.02],[0.11,0.24,0.06],[-0.11,0.24,0.06],[0,0.23,0.11]].forEach(p=>sph(c,p,0.085,tete));
  if (s==='couettes') for (const sx of [-1,1]) { sph(c,[sx*0.29,-0.03,-0.04],[0.085,0.13,0.085],tete,[0,0,sx*0.35]); sph(o.noeud,[sx*0.25,0.07,-0.03],0.04,tete); sph(c,[sx*0.07,0.19,0.1],[0.1,0.045,0.08],tete,[0,0,sx*0.3]); }
  if (s==='pics') { [[-0.1,0.26,0.02,0.35],[0,0.29,0.03,0],[0.1,0.26,0.02,-0.35],[0.05,0.27,-0.1,-0.2],[-0.05,0.27,-0.1,0.2]].forEach(([x,y,z,rz])=>cone(c,[x,y,z],[0.05,0.07,0.05],tete,[0.2,0,rz])); }
  if (o.lunettes) { const ez=sz([0.25,0.235,0.235],0.1,-0.02)+0.045; for (const sx of [-1,1]) tor('#2a2540',0.078,0.009,[sx*0.1,-0.02,ez],tete); box('#2a2540',[0.05,0.014,0.014],[0,-0.01,ez],tete,null,0.005); }
}
function eleve(n,o){
  const root=grp('eleve-'+n), T=grp('Taille',[0,0,0],root); T.scale.setScalar(o.taille);
  const C=grp('Corps',[0,PIV,0],T), I=grp('Interieur',[0,-PIV,0],C);
  for (const sx of [-1,1]) { const j=grp(sx<0?'JambeG':'JambeD',[sx*0.075,0.26,0],I); sph(o.pants,[0,-0.055,0],[0.062,0.08,0.066],j);
    const t=grp(sx<0?'TibiaG':'TibiaD',[0,-0.12,0],j); sph(o.bas??o.skin,[0,-0.05,0],[0.048,0.07,0.05],t); sph(o.shoes,[0,-0.106,0.03],[0.06,0.034,0.09],t); }
  sph(o.pants,[0,0.27,0],[0.145,0.085,0.118],I);
  if (o.jupe) cone(o.pants,[0,0.3,0],[0.2,0.1,0.17],I);
  sph(o.shirt,[0,0.41,0],[0.15,0.17,0.12],I); sph(o.col??'#ffffff',[0,0.535,0.02],[0.09,0.035,0.085],I);
  // cartable sur le dos et ses bretelles
  box(o.bag,[0.26,0.26,0.12],[0,0.42,-0.165],I,null,0.045); box(o.bag2,[0.26,0.11,0.03],[0,0.49,-0.228],I,null,0.012); sph(GOLD,[0,0.445,-0.245],0.018,I);
  for (const sx of [-1,1]) box(o.bag2,[0.032,0.2,0.012],[sx*0.09,0.45,0.094],I,[0.12,0,-sx*0.12],0.005);
  for (const sx of [-1,1]) { const b=grp(sx<0?'BrasG':'BrasD',[sx*0.175,0.5,0],I); sph(o.shirt,[sx*0.012,-0.05,0],[0.052,0.07,0.052],b); sph(o.skin,[sx*0.03,-0.135,0],[0.04,0.068,0.04],b); sph(o.skin,[sx*0.04,-0.21,0],0.044,b); }
  const tete=grp('Tete',[0,0.72,0],I), H=[0.25,0.235,0.235];
  sph(o.skin,[0,0,0],H,tete); for (const sx of [-1,1]) sph(o.skin,[sx*0.245,-0.03,0],[0.035,0.05,0.035],tete);
  cheveux(tete,o); visage(tete,H,{iris:o.iris});
  if (o.taches) for (const sx of [-1,1]) for (const k of [0,1,2]) { const x=sx*(0.13+k*0.022), y=-0.06+(k%2)*0.012; sph('#c98a5a',[x,y,sz(H,x,y)],0.006,tete); }
  // --- animations ---
  const body=(t,arr)=>({pt:t,p:arr.map(([h,,sy])=>[0,PIV*(sy-1)+h,0]),st:t,s:arr.map(([,sx,sy])=>[sx,sy,sx])});
  const E=1, bl=dur=>({st:[0,dur*.4,dur*.43,dur*.47,dur*.5,dur],s:[E,E,[1,.08,1],[1,.08,1],E,E]});
  const W=[0,0.25,0.5,0.75,1], J=[0,0.18,0.32,0.5,0.68,0.8,0.9,1], A=[0,0.6,1.2,1.8,2.4,3];
  const clips={
    Repos:[3.2,{ Corps:body([0,.8,1.6,2.4,3.2],[[0,1,1],[0,1.012,.988],[0,1,1],[0,.988,1.012],[0,1,1]]),
      Tete:{rt:[0,.8,1.6,2.4,3.2],r:[[0,0,0],[0,4,2],[0,0,0],[0,-4,-2],[0,0,0]]}, OeilG:bl(3.2), OeilD:bl(3.2),
      BrasG:rot('z',[0,1.6,3.2],[0,-4,0]), BrasD:rot('z',[0,1.6,3.2],[0,4,0]) }],
    Marche:[1,{ Corps:body(W,[[0,1,1],[0.025,1,1],[0,1,1],[0.025,1,1],[0,1,1]]),
      JambeG:rot('x',W,[0,-32,0,26,0]), JambeD:rot('x',W,[0,26,0,-32,0]), TibiaG:rot('x',W,[0,6,0,36,0]), TibiaD:rot('x',W,[0,36,0,6,0]),
      BrasG:rot('x',W,[0,28,0,-28,0]), BrasD:rot('x',W,[0,-28,0,28,0]), Tete:rot('z',W,[0,3,0,-3,0]) }],
    Coucou:[2,{ Corps:body([0,.5,1,1.5,2],[[0,1,1],[0,1.03,.97],[0,1,1],[0,1.03,.97],[0,1,1]]),
      BrasD:rot('z',[0,.3,.6,.9,1.2,1.5,2],[0,125,100,125,100,125,0]), BrasG:rot('z',[0,1,2],[0,-8,0]),
      Tete:{rt:[0,.3,1.5,2],r:[[0,0,0],[0,0,-8],[0,0,-8],[0,0,0]]} }],
    Bravo:[1.8,{ Corps:body([0,.3,.5,.7,.9,1.1,1.3,1.5,1.8],[[0,1,1],[0,1,1],[0.06,.97,1.04],[0,1.05,.94],[0.06,.97,1.04],[0,1.05,.94],[0.06,.97,1.04],[0,1.03,.97],[0,1,1]]),
      BrasG:{rt:[0,.3,.5,.7,.9,1.1,1.3,1.5,1.8],r:[[0,0,0],[-75,8,0],[-75,28,0],[-75,8,0],[-75,28,0],[-75,8,0],[-75,28,0],[-75,8,0],[0,0,0]]},
      BrasD:{rt:[0,.3,.5,.7,.9,1.1,1.3,1.5,1.8],r:[[0,0,0],[-75,-8,0],[-75,-28,0],[-75,-8,0],[-75,-28,0],[-75,-8,0],[-75,-28,0],[-75,-8,0],[0,0,0]]},
      Tete:rot('x',[0,.3,1.5,1.8],[0,-8,-8,0]) }],
    Saute:[1,{ Corps:body(J,[[0,1,1],[0,1.16,0.78],[0.2,0.88,1.18],[0.45,0.96,1.05],[0.2,0.9,1.12],[0,1.18,0.76],[0,0.96,1.05],[0,1,1]]),
      BrasG:rot('z',[0,.18,.5,.8,1],[0,-15,-120,-20,0]), BrasD:rot('z',[0,.18,.5,.8,1],[0,15,120,20,0]),
      JambeG:rot('x',[0,.18,.5,.8,1],[0,0,-28,0,0]), JambeD:rot('x',[0,.18,.5,.8,1],[0,0,-28,0,0]), TibiaG:rot('x',[0,.18,.5,.8,1],[0,0,55,0,0]), TibiaD:rot('x',[0,.18,.5,.8,1],[0,0,55,0,0]),
      Tete:rot('x',[0,.18,.5,.8,1],[0,8,-10,8,0]) }],
    // Assis : s'assoit jambes pendantes (assise à y = 0,2 comme le banc), balance les pieds, puis se relève
    Assis:[3,{ JambeG:rot('x',A,[0,-85,-85,-85,-85,0]), JambeD:rot('x',A,[0,-85,-85,-85,-85,0]),
      TibiaG:rot('x',A,[0,80,98,66,80,0]), TibiaD:rot('x',A,[0,80,66,98,80,0]),
      BrasG:rot('x',A,[0,-32,-32,-32,-32,0]), BrasD:rot('x',A,[0,-32,-32,-32,-32,0]),
      Corps:body(A,[[0,1,1],[0,1.03,0.97],[0,1,1],[0,1,1],[0,1,1],[0,1,1]]), Tete:rot('z',A,[0,0,5,-5,0,0]) }],
    'Leve-la-main':[2,{ Corps:body([0,.4,.8,1.2,1.6,2],[[0,1,1],[0.02,.98,1.04],[0.035,.97,1.05],[0.02,.98,1.04],[0.035,.97,1.05],[0,1,1]]),
      BrasD:rot('z',[0,.4,.7,1,1.3,1.6,2],[0,128,118,128,118,128,0]), BrasG:rot('z',[0,.4,1.6,2],[0,-18,-18,0]),
      Tete:{rt:[0,.4,1.6,2],r:[[0,0,0],[-6,0,-6],[-6,0,-6],[0,0,0]]} }],
  };
  return { root, clips };
}
const ELEVES=[
  { skin:'#f6c9a8', hair:'#6b3f22', style:'court', shirt:'#ff5a5f', pants:'#3d6fd6', shoes:'#ffffff', bag:'#34c759', bag2:'#259a45', iris:'#5a7d3a', taille:0.95 },
  { skin:'#8d5a3b', hair:'#231815', style:'puffs', noeud:'#ffd166', shirt:'#ffd166', pants:'#8a5cff', jupe:true, shoes:'#ff6f91', bag:'#ff6f91', bag2:'#d94f70', iris:'#4a2c1c', taille:0.9 },
  { skin:'#e8b58a', hair:'#1f1b24', style:'longs', noeud:'#ff5a5f', shirt:'#2ec4a6', pants:'#ff9f1c', shoes:'#3a3f5c', bag:'#4f9dff', bag2:'#2f6fe4', iris:'#3a2a20', taille:1.0 },
  { skin:'#75482f', hair:'#17100d', style:'boucles', lunettes:true, shirt:'#4f9dff', pants:'#f6f1e7', bas:'#f6f1e7', shoes:'#ff5a5f', bag:'#ffd166', bag2:'#e0a92e', iris:'#3a2418', taille:1.03 },
  { skin:'#ffe0c7', hair:'#e2742b', style:'couettes', noeud:'#4f9dff', taches:true, shirt:'#b565e0', pants:'#2b3a67', shoes:'#ffd166', bag:'#ff9f1c', bag2:'#d97a0a', iris:'#3d8bd9', taille:0.86 },
  { skin:'#c68958', hair:'#3b2416', style:'pics', shirt:'#34c759', pants:'#6b7280', shoes:'#2a2540', bag:'#e63946', bag2:'#b3202e', col:'#ffd166', iris:'#5a3a22', taille:1.06 },
];
ELEVES.forEach((o,i)=>models['eleve-'+(i+1)]=()=>eleve(i+1,o));

// ============================================================
// export
// ============================================================
fs.mkdirSync('out',{recursive:true});
const exporter = new GLTFExporter();
const only=process.argv.slice(2);
for (const [key, build] of Object.entries(models)) {
  if (only.length && !only.includes(key)) continue;
  const { root, clips } = build();
  root.userData={serie:'carte',style:'jouet-cartoon',public:'enfants',units:'metres',avant:'+z'};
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
