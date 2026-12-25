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
  if(nb)racine.userData.rikoFinitionProf=true;
  return nb;
}
