/** Finition des GLB historiques de l'équipe pédagogique.
 *
 * À appeler après poserBouche(), avant le démarrage de l'animation et uniquement
 * pour un professeur dont le *.bin source n'a pas déjà été sculpté hors-ligne.
 * Les cibles relatives du visage suivent exactement la transformation de repos.
 * Riko et les élèves ont leur pipeline propre.
 */
import * as THREE from 'three';

const SCALE=.6, OFFSET=[.00746133447,.600000071,0];
const smooth=(t)=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
const g=(t)=>Math.exp(-t*t);
function forme(p,cx,cy){
  const [x,y,z]=p,dx=x-cx,dy=y-cy;
  if(z<.15||Math.abs(dx)>.28||dy<-.25||dy>.20)return p.slice();
  const zone=smooth((z-.225)/.060);
  const nez=g(dx/.034)*g(dy/.030)*zone;
  const arete=g(dx/.027)*g((dy-.025)/.041)*zone;
  const ailes=g((Math.abs(dx)-.029)/.015)*g((dy+.013)/.022)*zone;
  const narines=g((Math.abs(dx)-.018)/.011)*g((dy+.018)/.009)*zone;
  const joues=g((Math.abs(dx)-.115)/.042)*g((dy+.032)/.029)*smooth((z-.15)/.085);
  const menton=g(dx/.090)*g((dy+.095)/.045)*smooth((z-.18)/.080);
  return [x+Math.sign(dx)*.006*ailes-dx*.032*menton,y-.006*menton,z+.022*nez+.010*arete+.007*ailes-.005*narines+.008*joues];
}
const world=p=>p.map((x,i)=>x*SCALE+OFFSET[i]);
const local=p=>p.map((x,i)=>(x-OFFSET[i])/SCALE);
const xyz=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i)];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a);return l>1e-10?a.map(v=>v/l):a;};
function jacobienne(p,transform,e){
  return [0,1,2].map(k=>{
    const a=p.slice(),b=p.slice();a[k]+=e;b[k]-=e;
    const fa=transform(a),fb=transform(b);
    return fa.map((v,i)=>(v-fb[i])/(2*e));
  });
}
function prod(cols,v){return [0,1,2].map(k=>cols[0][k]*v[0]+cols[1][k]*v[1]+cols[2][k]*v[2]);}

/** Remplace les attributs de base par des Float32, et transforme toutes les
 * cibles relatives à partir de leur position absolue, sans modifier les poids.
 * Pas de mutation en place d'un attribut interleavé GLB partagé.
 */
function sculptureMaille(m,transform,eps,seuil){
  const geo=m.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,tangent=geo.attributes.tangent;
  if(!pos||!normal)return 0;
  const P=new Float32Array(pos.count*3),N=new Float32Array(pos.count*3),T=tangent?new Float32Array(pos.count*4):null;
  const morph=geo.morphAttributes.position||[], sorties=morph.map(x=>new Float32Array(x.count*3));
  let nb=0;
  for(let i=0;i<pos.count;i++){
    const p=xyz(pos,i),q=transform(p),delta=q.map((v,k)=>v-p[k]);
    let n=xyz(normal,i),t=tangent?xyz(tangent,i):null;
    if(Math.max(...delta.map(Math.abs))>seuil){
      nb++;
      const J=jacobienne(p,transform,eps), cof=[cross(J[1],J[2]),cross(J[2],J[0]),cross(J[0],J[1])];
      n=norm(prod(cof,n));
      if(t){const j=prod(J,t),d=dot(j,n);t=norm(j.map((v,k)=>v-d*n[k]));}
    }
    P.set(q,i*3);N.set(n,i*3);if(T)T.set([...t,tangent.getW(i)],i*4);
    morph.forEach((v,j)=>{
      const d=xyz(v,i),dest=geo.morphTargetsRelative?p.map((x,k)=>x+d[k]):d;
      const t=transform(dest);
      sorties[j].set(geo.morphTargetsRelative?t.map((x,k)=>x-q[k]):t,i*3);
    });
  }
  if(nb||morph.length){
    geo.setAttribute('position',new THREE.BufferAttribute(P,3));
    geo.setAttribute('normal',new THREE.BufferAttribute(N,3));
    if(T)geo.setAttribute('tangent',new THREE.BufferAttribute(T,4));
    if(morph.length)geo.morphAttributes.position=sorties.map((x,k)=>{
      const a=new THREE.BufferAttribute(x,3);a.name=morph[k].name;return a;
    });
    geo.computeBoundingBox();geo.computeBoundingSphere();
    m.computeBoundingBox?.();m.computeBoundingSphere?.();
  }
  return nb;
}

/** Même champ que tool/glb/finition_riko.py, dans les coordonnées locales
 * normalisées du GLB. Son corps et ses moustaches sont DÉJÀ sculptés.
 */
function formeRiko(p){
  const [x,y,z]=p,dx=x+.012,front=smooth((z-.35)/.09);
  if(front===0||Math.abs(dx)>.45||y<0||y>.70)return p.slice();
  const muzzle=g(dx/.113)*g((y-.309)/.066)*front;
  const nose=g(dx/.058)*g((y-.355)/.034)*front;
  const bridge=g(dx/.040)*g((y-.388)/.040)*front;
  const tip=g(dx/.037)*g((y-.356)/.024)*front;
  const wings=g((Math.abs(dx)-.035)/.021)*g((y-.342)/.027)*front;
  const nostrils=g((Math.abs(dx)-.024)/.010)*g((y-.337)/.009)*front;
  const cheeks=g((Math.abs(dx)-.165)/.068)*g((y-.292)/.055)*front;
  return [x+dx*.045*muzzle+Math.sign(dx)*.003*wings,y-.004*muzzle+.003*tip,z+.014*muzzle+.016*nose+.007*bridge+.010*tip+.006*wings+.009*cheeks-.011*nostrils];
}

/** Réapplique le champ Riko UNIQUEMENT aux nouvelles pièces de poserBouche,
 * y compris chaque cible relative. Le matériau des six moustaches distingue
 * sans ambiguïté le nouveau GLB de Riko de l'ancien asset et des professeurs.
 */
export function finirMuseauRiko(racine,mailles){
  if(racine.userData.rikoMuseauDynamiqueSculpte)return 0;
  let nouveau=false;
  racine.traverse(m=>{if(m.isSkinnedMesh&&m.material?.name==='Riko_Moustaches')nouveau=true;});
  if(!nouveau)return 0;
  let nb=0;
  for(const m of mailles)if(m.isSkinnedMesh&&m.geometry)nb+=sculptureMaille(m,formeRiko,.0007,1.e-5);
  if(nb)racine.userData.rikoMuseauDynamiqueSculpte=true;
  return nb;
}

const VEGE = new Set(['aubergine','brocoli','carotte','champignon','citron','citrouille','fraise','myrtille','orange','petitpois','poire','pomme','tomate']);
/** Microrelief procédural des pièces qui n'ont aucun UV dans les anciens GLB :
 * coque de fruit, feuilles, oreilles et queues. Texture 128×256, partagée
 * entre les matériaux de même famille du personnage, sans texture réseau. */
function reliefAccessoire(type){
  const W=128,H=256,Z=new Float32Array(W*H),out=new Uint8Array(W*H*4);
  let seed=90323+type.length*199;
  const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296-.5;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x/W,v=y/H;
    if(type==='fur'){
      Z[y*W+x]=.57*Math.sin(2*Math.PI*(u*46+.48*Math.sin(v*12)))+.21*Math.sin(2*Math.PI*(u*67-.42*Math.sin(v*17)));
    }else if(type==='leaf'){
      Z[y*W+x]=.36*Math.sin(2*Math.PI*(u*12+Math.sin(v*18)*.65))+.15*Math.sin(2*Math.PI*(u*24+v*3));
    }else{
      Z[y*W+x]=.11*rand();
    }
  }
  // Pores irréguliers plutôt qu'un motif de grille sur la peau des fruits.
  if(type==='fruit')for(let j=0;j<1250;j++){
    const px=(rand()+.5)*W,py=(rand()+.5)*H,r=.58+(rand()+.5)*1.3,amp=.16+(rand()+.5)*.24;
    for(let y=Math.floor(py)-3;y<=Math.floor(py)+3;y++)for(let x=Math.floor(px)-3;x<=Math.floor(px)+3;x++){
      const d=((x-px)**2+(y-py)**2)/(r*r);
      Z[((y+H)%H)*W+(x+W)%W]-=amp*Math.exp(-d);
    }
  }
  const get=(x,y)=>Z[((y+H)%H)*W+(x+W)%W];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=.29*(get(x+1,y)-get(x-1,y)),e=.29*(get(x,y+1)-get(x,y-1));
    const q=norm([-d,-e,1]),i=(y*W+x)*4;
    out.set([...q.map(v=>Math.round((v*.5+.5)*255)),255],i);
  }
  const t=new THREE.DataTexture(out,W,H,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}
function finirAccessoires(racine,id){
  const types=new Map();
  racine.traverse(m=>{
    const mat=m.material,g=m.geometry;
    if(!m.isSkinnedMesh||!g||!mat?.name?.startsWith('Accessoire')||mat.normalMap)return;
    const a=g.attributes.position;if(!a||a.count<20)return;
    const couleur=mat.color,vege=VEGE.has(id);
    const vert=couleur.g>couleur.r*1.16&&couleur.g>couleur.b*1.20;
    const type=vege?(vert?'leaf':'fruit'):'fur';
    if(!types.has(type))types.set(type,reliefAccessoire(type));
    const uv=new Float32Array(a.count*2),color=new Float32Array(a.count*3);
    let ymin=Infinity,ymax=-Infinity;
    for(let i=0;i<a.count;i++){const y=a.getY(i);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
    for(let i=0;i<a.count;i++){
      const [x,y,z]=xyz(a,i),v=(y-ymin)/Math.max(.001,ymax-ymin);
      uv.set([x*2.7+z*.88,y*2.7],2*i);
      const n=.019*Math.sin(x*56+y*37)*Math.sin(z*45-y*21),f=.92+.10*v+n;
      color.set([f,f*(.99+.01*v),f*(.98+.02*v)],3*i);
    }
    if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    if(!g.attributes.color){g.setAttribute('color',new THREE.BufferAttribute(color,3));mat.vertexColors=true;}
    mat.normalMap=types.get(type);mat.normalScale.set(type==='fruit'?.43:.56,type==='fruit'?.43:.56);
    mat.metalness=0;mat.roughness=type==='fur'?.82:type==='leaf'?.69:.58;mat.needsUpdate=true;
  });
}

/** Retourne le nombre de sommets remaniés ; zéro pour un modèle non compatible. */
export function finirProfesseur(racine){
  if(racine.userData.rikoFinitionProf)return 0;
  let corps;
  racine.traverse(m=>{if(m.isSkinnedMesh&&m.material?.name==='Material_0'&&m.geometry?.attributes.position.count===21611&&m.skeleton.bones.some(b=>b.name==='mixamorigHead'||b.name==='mixamorig:Head'))corps=m;});
  if(!corps)return 0;
  // Toutes les versions historiques ont les mêmes repères, indépendamment de la tenue.
  // Le contrôle du nombre de points du museau évite de retoucher une autre géométrie.
  const a=corps.geometry.attributes.position, cand=[];
  for(let i=0;i<a.count;i++){const p=world(xyz(a,i));if(Math.abs(p[0]+.003)<.075&&p[1]>.769&&p[1]<.984&&p[2]>.1)cand.push(p);}
  if(cand.length<10)return 0;
  cand.sort((a,b)=>b[2]-a[2]);
  const top=cand.slice(0,10),cx=top.reduce((s,p)=>s+p[0],0)/10,cy=top.reduce((s,p)=>s+p[1],0)/10;
  if(Math.abs(cx)>.015||cy<.79||cy>.84)return 0;
  const geos=new Set(),mats=new Set();let nb=0;
  racine.traverse(m=>{
    if(!m.isSkinnedMesh||m.skeleton!==corps.skeleton)return;
    const geo=m.geometry;if(!geo||geos.has(geo))return;geos.add(geo);
    nb+=sculptureMaille(m,p=>local(forme(world(p),cx,cy)),.0004/SCALE,1.e-6/SCALE);
    const mat=m.material;
    if(mat?.name==='Material_0'&&!mats.has(mat)){
      mats.add(mat);mat.metalness*=.70;mat.roughness*=.94;if(mat.normalMap)mat.normalScale.multiplyScalar(.78);
    }
  });
  if(nb){racine.userData.rikoFinitionProf=true;if(racine.userData.rikoProfId)finirAccessoires(racine,racine.userData.rikoProfId);}
  return nb;
}
