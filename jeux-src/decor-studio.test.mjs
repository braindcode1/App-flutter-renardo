import assert from 'node:assert/strict';
import * as THREE from 'three';
import course from './jeux/course.js';
import tri from './jeux/tri.js';
import portes from './jeux/portes.js';
import intrus from './jeux/intrus.js';
import memoire from './jeux/memoire.js';
// Simule l'API du moteur pour contrôler les règles à 20 i/s sans GPU.
// Les vraies captures WebGL sont obtenues séparément avec tester.js.
globalThis.window={};globalThis.location={search:'?vite'};globalThis.innerWidth=360;globalThis.innerHeight=640;
const noop=()=>{};
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{
 get:(_,k)=>['createLinearGradient','createRadialGradient'].includes(k)?()=>({addColorStop:noop}):noop,set:()=>true
})})};
function api(){
 const scene=new THREE.Scene(),groupe=new THREE.Group(),state={score:0,vies:null,fin:null,boutons:[],touchables:new Map()};
 const camera=new THREE.PerspectiveCamera(55,360/640,.1,120);camera.position.set(0,4,10);camera.lookAt(0,1,0);camera.updateMatrixWorld();let hasard=0;
 scene.add(groupe);
 const hud={score:n=>state.score=n,vies:n=>state.vies=n,consigne:noop,question:noop,bandeau:noop,jauge:noop,temps:noop};
 const a={THREE,scene,camera,renard:{groupe},hud,etat:{fini:false},config:{},COULOIRS:[-1.35,0,1.35],
   chargerObjets:async()=>{},copie:n=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.3),new THREE.MeshBasicMaterial());o.userData.nom=n;return o;},
   cadrer:noop,jouer:noop,dire:noop,glisser:noop,etinceler:noop,animal:async()=>({reagir:noop}),
   hasard:n=>(hasard++)%n,melanger:a=>a.slice(),terminer:(etoiles,phrase)=>{state.fin={etoiles,phrase};a.etat.fini=true;},
   toucher:noop,touchable:(o,f)=>state.touchables.set(o,f),intouchable:o=>state.touchables.delete(o),
   attendre:async()=>{},apres:(dt,f)=>f(),tween:async(o,v)=>Object.assign(o,v),
   boutons:liste=>{state.boutons=liste;return liste.map(()=>({disabled:false}));},
 };
 return [a,state];
}
{
 const [a,s]=api(),r=await course.creer(a);
 a.hasard=()=>0;
 const aleatoire=Math.random;Math.random=()=>.9;
 try{
   assert.equal(window.__course,undefined);
   // La voie centrale contient un obstacle ; vérifier bouclier et visibilité.
   let impact=false;
   for(let i=0;i<1200&&!s.fin;i++){
     r(.05);
     if(window.__course?.bouclier){impact=true;assert.equal(a.renard.groupe.visible,true);}
   }
   assert(impact,'protection après impact');
   assert(s.fin,'la course se termine');
   assert.equal(s.vies,0);
 }finally{Math.random=aleatoire;}
}
{
 const [a,s]=api(),r=await tri.creer(a);
 assert.equal(window.__tri.exemples.length,12);
 assert.equal(new Set(window.__tri.exemples).size,10);
 assert.equal(window.__tri.exemples.filter(n=>window.__tri.animaux.includes(n)).length,6);
 // La réponse n'est pas acceptée tant que l'objet n'est pas arrivé.
 s.boutons[0].action();assert.equal(window.__tri.fait,0);
 for(let i=0;i<12;i++){
   for(let j=0;j<100&&!window.__tri.actif;j++)r(.05);
   assert(window.__tri.actif);
   const estAnimal=window.__tri.animaux.includes(window.__tri.exemples[i]);
   s.boutons[estAnimal?0:1].action();
   assert.equal(window.__tri.fait,i+1);
   for(let j=0;j<25;j++)r(.05);
 }
 assert.equal(s.score,12);assert.equal(s.fin.etoiles,3);
}
{
 const [a,s]=api(),r=await portes.creer(a);
 for(let i=0;i<1000&&!window.__portes?.choix;i++)r(.05);
 assert(window.__portes.choix);assert.equal(window.__portes.n,0);
 for(let i=0;i<100;i++)r(.05);
 assert.equal(window.__portes.n,0);assert.equal(s.score,0);
 for(let n=0;n<3;n++){
   for(let i=0;i<1000&&!(window.__portes?.choix&&window.__portes.n===n);i++)r(.05);
   assert.equal(window.__portes.n,n);assert(window.__portes.choix);
   s.boutons[window.__portes.vrai?0:1].action();
   for(let i=0;i<100;i++)r(.05);
 }
 for(let i=0;i<100&&!s.fin;i++)r(.05);
 assert.equal(s.score,3);assert.equal(s.fin.etoiles,3);
}
{
 const [a,s]=api();await intrus.creer(a);
 for(let tour=0;tour<8;tour++){
   await new Promise(setImmediate);
   const objs=[...s.touchables.keys()].filter(x=>x.userData.famille);
   assert.equal(objs.length,4);
   const counts=new Map();for(const o of objs)counts.set(o.userData.famille,(counts.get(o.userData.famille)||0)+1);
   const cible=objs.find(o=>counts.get(o.userData.famille)===1);
   // Les cases sont elles-mêmes de grandes cibles, pas uniquement le petit objet.
   const tile=[...s.touchables.keys()].find(o=>!o.userData.famille&&o.position.x===cible.position.x);
   assert(tile);await s.touchables.get(tile)();
 }
 await new Promise(setImmediate);
 assert.equal(s.score,8);assert.equal(s.fin.etoiles,3);
}
{
 const [a,s]=api();await memoire.creer(a);const lampes=[...s.touchables.values()];
 assert.equal(lampes.length,4);
 await new Promise(setImmediate);
 assert.equal(window.__memoire().phase,'joue');
 const erreur=(window.__memoire().suite[0]+1)%4;await lampes[erreur]();await new Promise(setImmediate);
 assert.equal(s.vies,2);
 for(let m=0;m<5;m++){
   await new Promise(setImmediate);
   const d=window.__memoire();assert.equal(d.phase,'joue');assert.equal(d.suite.length,m+2);
   for(const i of d.suite)await lampes[i]();
 }
 await new Promise(setImmediate);
 assert.equal(s.score,5);assert.equal(s.fin.etoiles,3);
}
console.log('course, tri, portes, intrus, memoire : règles, feedback et décor initialisés, 5/5');
