// Validation métier déterministe : vrais objets Three.js, DOM, textures et horloge simulés.
// Ne remplace pas le test navigateur ni le rendu réel.
import assert from 'node:assert/strict';
import * as THREE from 'three';
let seed=72;
const hasard=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
const noop=()=>{};
THREE.TextureLoader.prototype.load=function(url,ok){const t=new THREE.Texture({width:256,height:256});ok?.(t);return t;};
function setup(){
  globalThis.innerWidth=360;globalThis.innerHeight=640;globalThis.location={search:'?vite'};
  const ctx=new Proxy({}, {get:(_,key)=>key==='measureText'?s=>({width:String(s).length*25}):['createLinearGradient','createRadialGradient'].includes(key)?()=>({addColorStop:noop}):noop,set:()=>true});
  const el=()=>({style:{},setAttribute:noop,insertBefore:noop,addEventListener:noop,disabled:false,firstChild:null,classList:{add:noop,remove:noop}});
  globalThis.document={fonts:{load:async()=>{}},createElement:()=>({...el(),width:0,height:0,getContext:()=>ctx}),querySelectorAll:()=>[],querySelector:el,addEventListener:noop,removeEventListener:noop};
  globalThis.window={};globalThis.addEventListener=noop;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,360/640,.1,120),renard={groupe:new THREE.Group()};
  scene.add(renard.groupe);
  const touchables=new Map(),etat={fini:false,enPause:false,score:0,temps:0};
  let boutons=[],boutonsEls=[],fin=null,maj,consigne='',question='',temps=0;let apres=[],tweens=[];
  const api={THREE,scene,camera,renard,etat,config:{},
    hud:{score:n=>etat.score=n,vies:noop,temps:noop,consigne:t=>consigne=t,question:t=>question=t,jauge:noop,bandeau:noop},
    jouer:noop,dire:noop,ecouter:noop,etinceler:noop,defiler:noop,foret:noop,glisser:noop,
    animal:async()=>null,objet:async()=>null,chargerObjets:async()=>{},copie:n=>{const g=new THREE.Group();const m=new THREE.Mesh(n==='crayon'?new THREE.BoxGeometry(.60,.07,.07):new THREE.SphereGeometry(.15,12,8),new THREE.MeshBasicMaterial());g.add(m);return g;},
    cadrer:({debout})=>{camera.position.set(...debout[0]);camera.lookAt(...debout[1]);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);},
    boutons:b=>{boutons=b;boutonsEls=b.map(()=>el());return boutonsEls;},
    touchable:(o,f)=>touchables.set(o,f),intouchable:o=>touchables.delete(o),
    hasard:n=>Math.floor(hasard()*n),melanger:t=>{const a=[...t];for(let i=a.length-1;i>0;i--){const j=Math.floor(hasard()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},
    apres:(s,f)=>apres.push({t:temps+s,f}),attendre:s=>new Promise(ok=>apres.push({t:temps+s,f:ok})),
    tween:(o,dest,s=.4)=>new Promise(ok=>{const from={};for(const k in dest)from[k]=o[k];tweens.push({o,dest,from,start:temps,end:temps+s,ok});}),
    terminer:(etoiles,phrase)=>{if(!etat.fini){etat.fini=true;fin={score:etat.score,etoiles,phrase,temps};}}
  };
  const pas=async(dt=.05)=>{
    temps+=dt;etat.temps+=dt;
    for(const a of [...apres])if(a.t<=temps+1e-8){apres.splice(apres.indexOf(a),1);a.f();}
    for(const a of [...tweens]){const f=Math.min(1,(temps-a.start)/Math.max(.00001,a.end-a.start));for(const k in a.dest)a.o[k]=a.from[k]+(a.dest[k]-a.from[k])*f;if(f>=1){tweens.splice(tweens.indexOf(a),1);a.ok();}}
    await Promise.resolve();await Promise.resolve();if(maj&&!etat.fini)maj(dt);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    await Promise.resolve();await Promise.resolve();
  };
  const avance=async(s)=>{for(let i=0;i<Math.ceil(s/.05)&&!etat.fini;i++)await pas();};
  const attendre=async(fn,max=25)=>{for(let i=0;i<max/.05;i++){if(fn())return;await pas();}throw Error('état non atteint: '+consigne+' / '+question+' temps '+temps);};
  const app=i=>{assert(boutons[i],'bouton '+i+' absent');if(!boutonsEls[i].disabled)boutons[i].action();};
  const toucher=([x,y])=>{scene.updateMatrixWorld(true);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);let mieux=null,dMin=Infinity;for(const [o,f] of touchables){if(!o.visible)continue;const p=ray.ray.intersectBox(new THREE.Box3().setFromObject(o).expandByScalar(.18),new THREE.Vector3());if(p){const d=p.distanceTo(camera.position);if(d<dMin){dMin=d;mieux=[o,f];}}}assert(mieux,'cible absente');mieux[1](mieux[0]);};
  return {api,pas,avance,attendre,app,toucher,fin:()=>fin,consigne:()=>consigne,question:()=>question,boutons:()=>boutons,boutonsEls:()=>boutonsEls,setMaj:f=>maj=f};
}

async function jouer(id){
 const S=setup(),{api,avance,attendre,app,toucher}=S;
 const m=await import('./jeux/'+id+'.js');S.setMaj(await m.default.creer(api));
 const ouvert=key=>window[key]?.ouvert;
 switch(id){
 case 'flotte-coule':{
  assert(S.boutonsEls().every(x=>x.disabled));
  for(let i=0;i<8;i++){await attendre(()=>ouvert('__flotte-coule')&&window['__flotte-coule'].manche===i,35);const x=window['__flotte-coule'];app(i===2?(x.flotte?1:0):(x.flotte?0:1));assert(S.boutonsEls().every(x=>x.disabled));}
  await attendre(()=>api.etat.fini,35);assert.equal(S.fin().score,7);assert(S.question().includes('En haut'));break;
 }
 case 'filtre-eau':{
  let d,last=-1,tries=0;
  while(!api.etat.fini&&tries<40){
   await attendre(()=>window['__filtre-eau']?.fini||(ouvert('__filtre-eau')&&window['__filtre-eau'].etape>last),40);
   d=window['__filtre-eau'];if(d.fini)break;last=d.etape;
   assert(S.boutonsEls().every(x=>!x.disabled));
   app(tries===1||tries===7?(d.attendu+1)%d.nb:d.attendu);assert(S.boutonsEls().every(x=>x.disabled));tries++;
  }
  assert(api.etat.fini);assert.equal(S.fin().score,5);assert(S.fin().phrase.includes('pas buvable'));break;
 }
 case 'melange-sucre':{
  assert(S.boutonsEls().every(x=>x.disabled));
  for(let i=0;i<8;i++){await attendre(()=>ouvert('__melange-sucre')&&window['__melange-sucre'].manche===i,35);const x=window['__melange-sucre'];app(i===3?(x.dissout?1:0):(x.dissout?0:1));assert(S.boutonsEls().every(x=>x.disabled));}
  await attendre(()=>api.etat.fini,35);assert.equal(S.fin().score,7);break;
 }
 case 'thermometre':{
  for(let i=0;i<8;i++){await attendre(()=>ouvert('__thermometre')&&window.__thermometre.manche===i,30);const x=window.__thermometre;let target=i===2?(x.cible===x.min?x.cible+x.pas:x.cible-x.pas):x.cible;
    while(window.__thermometre.valeur!==target){app(window.__thermometre.valeur<target?2:0);await avance(.05);}
    app(1);assert(S.boutonsEls().every(x=>x.disabled));
  }
  await attendre(()=>api.etat.fini,35);assert.equal(S.fin().score,7);break;
 }
 case 'cycle-eau':{
  for(let i=0;i<10;i++){await attendre(()=>ouvert('__cycleEau')&&window.__cycleEau.manche===i,30);const d=window.__cycleEau;const index=i===2||i===7?(d.bon+2)%5:d.bon;toucher(d.points[index]);await avance(.25);}
  await attendre(()=>api.etat.fini,35);assert.equal(S.fin().score,8);break;
 }
 }
 assert(S.fin());console.log(id,JSON.stringify(S.fin()));
}
for(const id of process.argv.length>2?process.argv.slice(2):['flotte-coule','filtre-eau','melange-sucre','thermometre','cycle-eau'])await jouer(id);
