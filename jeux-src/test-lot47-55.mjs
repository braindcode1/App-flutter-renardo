// Test métier déterministe en Node : vraie logique de chaque module et vrais
// objets Three.js, moteur de rendu/chargement et horloge substitués pour ne pas
// dépendre du GPU headless. Ce n'est pas le test navigateur ni un rendu.
import * as THREE from 'three';
import assert from 'node:assert/strict';
const ids=['circuit-ampoule','hola-amigos','numeros-estrellas','colores-lampions','granja-espanol','casa-pieces','semana-train','tiempo-meteo','cuerpo-renardeau'];
let seed=72;
const hasard=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
Math.random=hasard;
const noop=()=>{};
function setup(){
  globalThis.innerWidth=360;globalThis.innerHeight=640;
  globalThis.location={search:'?vite'};
  const events={},canvasEvents={},canvas={dataset:{},addEventListener:(k,f)=>{(canvasEvents[k]||=[]).push(f);}};
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),measureText:s=>({width:String(s).length*34}),clearRect:noop,arcTo:noop,closePath:noop,ellipse:noop,fillRect:noop,strokeRect:noop,setLineDash:noop,fillText:noop,beginPath:noop,roundRect:noop,fill:noop,stroke:noop,moveTo:noop,lineTo:noop,arc:noop};
  globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx}),querySelector:()=>canvas,addEventListener:(k,f)=>{(events[k]||=[]).push(f);},removeEventListener:(k,f)=>{events[k]=(events[k]||[]).filter(x=>x!==f);}};
  globalThis.addEventListener=(k,f)=>{(events[k]||=[]).push(f);};
  globalThis.window={__messages:[]};
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,360/640,.1,120),renard={groupe:new THREE.Group()};
  scene.add(renard.groupe);
  const corps=new THREE.Mesh(new THREE.BoxGeometry(.52,1.7,.35));corps.position.y=.85;renard.groupe.add(corps);
  for(const [nom,x,y] of [['Head',0,1.3],['HeadTop_End',0,1.63],['LeftArm',.21,1.1],['LeftForeArm',.32,.89],['LeftHand',.36,.71],['LeftHandIndex1',.38,.66],['LeftUpLeg',.12,.6],['LeftLeg',.13,.37],['LeftFoot',.13,.1],['LeftToeBase',.13,.07]]){const b=new THREE.Bone();b.name='mixamorig:'+nom;b.position.set(x,y,0);renard.groupe.add(b);}
  scene.add(new THREE.HemisphereLight('#fff','#aaa',1.5),new THREE.DirectionalLight('#fff',2));
  const touchables=new Map(),etat={fini:false,enPause:false,score:0,temps:0};
  let boutons=[],fin=null,maj,consigne='',question='',temps=0;
  let apres=[],tweens=[],messages=[];
  const taille=new Map();
  const compagnon=async(n,{taille=1,position=[0,0,0]}={})=>{
    const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(taille*.5,taille,taille*.5));m.position.y=taille*.5;g.add(m);g.position.set(...position);scene.add(g);return {groupe:g,jouer:noop,reagir:noop};
  };
  const api={THREE,scene,camera,renard,etat,
    hud:{score:n=>etat.score=n,vies:noop,temps:noop,consigne:t=>consigne=t,question:t=>question=t,jauge:noop,bandeau:noop},
    jouer:noop,dire:t=>messages.push(t),etinceler:noop,defiler:noop,glisser:noop,
    animal:compagnon,objet:compagnon,
    foret:()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(140,140),new THREE.MeshLambertMaterial({color:'#8fd16a'}));m.rotation.x=-Math.PI/2;scene.add(m);},
    cadrer:({debout})=>{camera.position.set(...debout[0]);camera.lookAt(...debout[1]);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);},
    chargerObjets:async(noms,t)=>noms.forEach(n=>taille.set(n,t)),
    copie:n=>{const t=taille.get(n)||.8,g=new THREE.Group(),geo=n==='gobelet'?new THREE.CylinderGeometry(t*.27,t*.45,t,12):new THREE.BoxGeometry(t*.8,t,t*.8);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#f4c968'}));m.position.y=t/2;g.add(m);g.userData.nom=n;return g;},
    boutons:b=>{boutons=b;return b.map(()=>({style:{}}));},touchable:(o,f)=>touchables.set(o,f),intouchable:o=>touchables.delete(o),
    hasard:n=>Math.floor(hasard()*n),melanger:t=>{const a=[...t];for(let i=a.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},
    apres:(s,f)=>apres.push({t:temps+s,f}),attendre:s=>new Promise(ok=>apres.push({t:temps+s,f:ok})),
    tween:(o,dest,s=.4)=>new Promise(ok=>{const from={};for(const k in dest)from[k]=o[k];tweens.push({o,dest,from,start:temps,end:temps+s,ok});}),
    terminer:(etoiles,phrase)=>{if(!etat.fini){etat.fini=true;fin={score:etat.score,etoiles,phrase,temps};}}
  };
  const pas=async(dt=.05)=>{
    temps+=dt;etat.temps+=dt;
    for(const a of [...apres])if(a.t<=temps+1e-8){apres.splice(apres.indexOf(a),1);a.f();}
    for(const a of [...tweens]){
      const f=Math.min(1,(temps-a.start)/Math.max(.00001,a.end-a.start));
      for(const k in a.dest)a.o[k]=a.from[k]+(a.dest[k]-a.from[k])*f;
      if(f>=1){tweens.splice(tweens.indexOf(a),1);a.ok();}
    }
    await Promise.resolve();await Promise.resolve();
    if(maj&&!etat.fini)maj(dt);
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    await Promise.resolve();await Promise.resolve();
  };
  const avance=async(s)=>{for(let i=0;i<Math.ceil(s/.05)&&!etat.fini;i++)await pas();};
  const attendre=async(fn,max=25)=>{for(let i=0;i<max/.05;i++){if(fn())return;await pas();}throw Error('état non atteint: '+consigne+' / '+question+' temps '+temps);};
  const app=i=>boutons[i]?.action();
  const pixel=o=>{const p=o.clone().project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];};
  const toucher=(x,y,filtre=()=>true)=>{
    const rayon=new THREE.Raycaster();camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
    rayon.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-y/innerHeight*2+1),camera);let mieux=null,dMin=Infinity;
    for(const o of touchables.keys())if(o.visible&&filtre(o)){
      const boite=new THREE.Box3().setFromObject(o).expandByScalar(.18),p=rayon.ray.intersectBox(boite,new THREE.Vector3());
      if(p){const d=p.distanceTo(camera.position);if(d<dMin){dMin=d;mieux=o;}}
    }
    assert(mieux,'cible absente');touchables.get(mieux)(mieux);
  };
  return {api,pas,avance,attendre,app,touchables,canvas,events,canvasEvents,pixel,toucher,setMaj:f=>maj=f,fin:()=>fin,consigne:()=>consigne,question:()=>question,boutons:()=>boutons,temps:()=>temps};
}
async function jouer(id){
 const S=setup(),{api,pas,avance,attendre,app}=S;const m=await import('./jeux/'+id+'.js');
 // Vérifie notamment le tirage borné du train avec un générateur volontairement constant.
 if(id==='semana-train'){api.hasard=()=>0;api.melanger=a=>[...a];}
 S.setMaj(await m.default.creer(api));
 const cle=id==='cuerpo-renardeau'?'__cuerpo':'__'+id, data=[], vus=[];
 for(let n=0;n<8;n++){
  await attendre(()=>window[cle]?.ouvert&&window[cle].manche===n,30);
  const d=window[cle];data.push(d);
  if(id==='circuit-ampoule'){
   assert(!d.circuitFerme);
   if(n===1||n===4){S.toucher(...d.leurre);await attendre(()=>window[cle].ouvert);}
   for(let j=0;j<4&&window[cle].reste;j++){
    const v=window[cle];S.toucher(...v.cibles[0]);await attendre(()=>window[cle].reste<v.reste&&(window[cle].ouvert||window[cle].reste===0));
   }
   assert.equal(window[cle].reste,0);assert(window[cle].circuitFerme);continue;
  }
  const erreurs=['numeros-estrellas','casa-pieces'].includes(id)?[1,4]:id==='semana-train'?[2,5]:[2];
  const faux=erreurs.includes(n);let i=faux?(d.faux>=0?d.faux:(d.bon+1)%(d.points?.length||d.choix?.length||d.mots?.length||3)):d.bon;
  if(id==='casa-pieces'&&!faux&&!vus.includes('alternative')&&d.alternatives?.length){i=d.alternatives[0];vus.push('alternative');}
  if(id==='colores-lampions')vus.push(S.question());
  if(id==='tiempo-meteo')vus.push(window.__meteoType);
  if(['granja-espanol','semana-train','cuerpo-renardeau'].includes(id))app(i);
  else S.toucher(...d.points[i]);
  await avance(.2);
 }
 await attendre(()=>api.etat.fini,30);
 assert.equal(S.fin().score,['circuit-ampoule','numeros-estrellas','casa-pieces','semana-train'].includes(id)?6:7);
 if(id==='numeros-estrellas'){const n=new Set(data.map(d=>d.nombre));assert.equal(n.size,8);assert(n.has(1)&&n.has(10));}
 if(id==='granja-espanol'){assert.equal(new Set(data.slice(0,7).map(d=>d.animal)).size,7);assert.equal(data[7].animal,data[2].animal);}
 if(id==='casa-pieces')assert(vus.includes('alternative'));
 if(id==='semana-train')assert.equal(new Set(data.map(d=>d.jour)).size,7);
 if(id==='colores-lampions')for(const c of ['rouge','bleu','vert','jaune','orange','violet'])assert(vus.some(v=>v.includes(c)));
 if(id==='tiempo-meteo')assert.equal(new Set(vus).size,5);
 if(id==='cuerpo-renardeau'){assert.equal(new Set(data.map(d=>d.partie)).size,5);assert(data.every(d=>d.osActif));}
 console.log(JSON.stringify({jeu:id,type:'simulation métier Node sans WebGL',...S.fin()}));
}
for(const id of process.argv.slice(2).length?process.argv.slice(2):ids)await jouer(id);
