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
  globalThis.document={fonts:{load:async()=>{}},createElement:()=>({...el(),width:0,height:0,getContext:()=>ctx}),querySelector:el,addEventListener:noop,removeEventListener:noop};
  globalThis.window={};globalThis.addEventListener=noop;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,360/640,.1,120),renard={groupe:new THREE.Group()};
  scene.add(renard.groupe);
  const touchables=new Map(),etat={fini:false,enPause:false,score:0,temps:0};
  let boutons=[],boutonsEls=[],fin=null,maj,consigne='',question='',temps=0;let apres=[],tweens=[];
  const api={THREE,scene,camera,renard,etat,config:{},
    hud:{score:n=>etat.score=n,vies:noop,temps:noop,consigne:t=>consigne=t,question:t=>question=t,jauge:noop,bandeau:noop},
    jouer:noop,dire:noop,ecouter:noop,etinceler:noop,defiler:noop,foret:noop,glisser:noop,
    animal:async()=>null,objet:async()=>null,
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
 switch(id){
 case 'train':{
  const voies=[['d','r','d','d','d','l','d'],['l','d','r','d','r','d','l','d'],['d','d','r','d','l','r','d','d']];
  const B={l:0,d:1,r:2,e:3};
  for(let k=0;k<3;k++){
   await attendre(()=>S.consigne().includes('Gare '+(k+1)+' / 3 — Relie')&&S.boutons().length===4);
   if(k===0){app(0);app(1);app(3);}
   for(const s of voies[k]){app(B[s]);await avance(.15);}
   await attendre(()=>S.consigne().includes('question')&&S.boutons().length===2,20);app(0);
  }
  await attendre(()=>api.etat.fini);assert.equal(S.fin().score,2);break;
 }
 case 'machine':{
  for(let i=0;i<8;i++){await attendre(()=>window.__machine?.ouvert&&window.__machine.manche===i);assert(S.boutonsEls().every(x=>!x.disabled));app(i===2||i===5?(window.__machine.bon+2)%5:window.__machine.bon);assert(S.boutonsEls().every(x=>x.disabled));}
  await attendre(()=>api.etat.fini,35);assert.equal(S.fin().score,6);break;
 }
 case 'scribe':{
  let coup=0;const attendreCoup=async p=>{await attendre(()=>window.__scribe?.phase===p&&window.__scribe.ouvert&&window.__scribe.coup>coup);const d=window.__scribe;coup=d.coup;return d;};
  for(let i=0;i<8;i++){
   let d=await attendreCoup('objets');
   if(i===1){app((d.bon+1)%3);d=await attendreCoup('objets');}
   app(d.bon);
  }
  for(let k=0;k<2;k++){let d=await attendreCoup('ordre');if(k===1){app(1-d.bon);d=await attendreCoup('ordre');}app(d.bon);}
  await attendre(()=>api.etat.fini);assert.equal(S.fin().score,8);assert.deepEqual(window.__scribe.inventaire,[3,3,2]);break;
 }
 case 'oppidum':{
  let coup=0;const attendreCoup=async p=>{await attendre(()=>window.__oppidum?.phase===p&&window.__oppidum.ouvert&&window.__oppidum.coup>coup,40);const d=window.__oppidum;coup=d.coup;return d;};
  for(let i=0;i<3;i++){let d=await attendreCoup('athenes');let n=d.cartes.findIndex(x=>!x.posee);toucher(d.cartes[n].point);await avance(.3);d=window.__oppidum;assert.equal(d.choisie,n);
   if(i===0){toucher(d.zones[(d.cartes[n].zone+1)%3].point);d=await attendreCoup('athenes');n=d.cartes.findIndex(x=>!x.posee);toucher(d.cartes[n].point);await avance(.3);d=window.__oppidum;}
   toucher(d.zones[d.cartes[n].zone].point);
  }
  let d=await attendreCoup('vote');toucher(d.choix[(d.bon+1)%4]);d=await attendreCoup('vote');toucher(d.choix[d.bon]);
  for(let q=0;q<3;q++){d=await attendreCoup('celtes');if(q===1){toucher(d.cartes[(d.bon+1)%3].point);d=await attendreCoup('celtes');}toucher(d.cartes[d.bon].point);}
  d=await attendreCoup('massalia');app(d.bon);await attendre(()=>api.etat.fini,45);assert.equal(S.fin().score,5);break;
 }
 case 'pont-anglais':{
  for(let i=0;i<8;i++){
   await attendre(()=>window.__anglais?.ouvert&&window.__anglais.manche===i);let d=window.__anglais;
   if(i===1||i===3){let f=d.points.findIndex((p,k)=>p&&k!==d.bon);toucher(d.points[f]);await attendre(()=>window.__anglais.ouvert);d=window.__anglais;}
   toucher(d.points[d.bon]);
  }
  await attendre(()=>api.etat.fini);assert.equal(S.fin().score,6);break;
 }
 }
 assert(S.fin());console.log(id,JSON.stringify(S.fin()));
}
for(const id of process.argv.length>2?process.argv.slice(2):['train','machine','scribe','oppidum','pont-anglais'])await jouer(id);
