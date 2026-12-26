// Test métier déterministe en Node : vraie logique de chaque module et vrais
// objets Three.js, moteur de rendu/chargement et horloge substitués pour ne pas
// dépendre du GPU headless. Ce n'est pas le test navigateur ni un rendu.
import * as THREE from 'three';
import assert from 'node:assert/strict';
const ids=['lucioles','devinette','paires','saut','suite','gobelet','panier','robot','blocs','fruits'];
let seed=72;
const hasard=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
Math.random=hasard;
const noop=()=>{};
function setup(){
  globalThis.innerWidth=412;globalThis.innerHeight=870;
  globalThis.location={search:'?vite'};
  const events={},canvasEvents={},canvas={dataset:{},addEventListener:(k,f)=>{(canvasEvents[k]||=[]).push(f);}};
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,createRadialGradient:()=>({addColorStop:noop}),fillRect:noop,strokeRect:noop,setLineDash:noop,fillText:noop,beginPath:noop,roundRect:noop,fill:noop,stroke:noop,moveTo:noop,lineTo:noop,arc:noop};
  globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx}),querySelector:()=>canvas,addEventListener:(k,f)=>{(events[k]||=[]).push(f);},removeEventListener:(k,f)=>{events[k]=(events[k]||[]).filter(x=>x!==f);}};
  globalThis.addEventListener=(k,f)=>{(events[k]||=[]).push(f);};
  globalThis.window={__messages:[]};
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,412/870,.1,120),renard={groupe:new THREE.Group()};
  scene.add(renard.groupe);scene.add(new THREE.HemisphereLight('#fff','#aaa',1.5),new THREE.DirectionalLight('#fff',2));
  const touchables=new Map(),etat={fini:false,enPause:false,score:0,temps:0};
  let boutons=[],fin=null,maj,consigne='',question='',temps=0;
  let apres=[],tweens=[],messages=[];
  const taille=new Map();
  const api={THREE,scene,camera,renard,etat,
    hud:{score:n=>etat.score=n,vies:noop,temps:noop,consigne:t=>consigne=t,question:t=>question=t,jauge:noop,bandeau:noop},
    jouer:noop,dire:t=>messages.push(t),etinceler:noop,defiler:noop,glisser:noop,
    animal:async()=>null,objet:async()=>null,
    foret:()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(140,140),new THREE.MeshLambertMaterial({color:'#8fd16a'}));m.rotation.x=-Math.PI/2;scene.add(m);},
    cadrer:({debout})=>{camera.position.set(...debout[0]);camera.lookAt(...debout[1]);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);},
    chargerObjets:async(noms,t)=>noms.forEach(n=>taille.set(n,t)),
    copie:n=>{const t=taille.get(n)||.8,g=new THREE.Group(),geo=n==='gobelet'?new THREE.CylinderGeometry(t*.27,t*.45,t,12):new THREE.BoxGeometry(t*.8,t,t*.8);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#f4c968'}));m.position.y=t/2;g.add(m);g.userData.nom=n;return g;},
    boutons:b=>{boutons=b;},touchable:(o,f)=>touchables.set(o,f),intouchable:o=>touchables.delete(o),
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
    let best=null,dd=Infinity;
    for(const [o,f] of touchables){if(!o.visible||!filtre(o))continue;const p=o.position.clone();p.y+=.45;const a=pixel(p);const d=Math.hypot(a[0]-x,a[1]-y);if(d<dd){dd=d;best=[o,f];}}
    assert(best,'cible absente');best[1](best[0]);
  };
  return {api,pas,avance,attendre,app,touchables,canvas,events,canvasEvents,pixel,toucher,setMaj:f=>maj=f,fin:()=>fin,consigne:()=>consigne,question:()=>question,boutons:()=>boutons,temps:()=>temps};
}
async function jouer(id){
 const S=setup(),{api,pas,avance,attendre,app,touchables}=S;
 const m=await import('./jeux/'+id+'.js');S.setMaj(await m.default.creer(api));
 switch(id){
 case 'lucioles':{
   let faux=false;
   for(let i=0;i<400&&!api.etat.fini;i++){
     await avance(.2);const list=[...touchables].filter(([o])=>o.scale.x>.64);
     let k=!faux&&S.temps()>4?list.find(([o])=>o.children[0]?.userData.nom==='papillon'):null;
     if(k)faux=true;else k=list.find(([o])=>o.children[0]?.userData.nom==='luciole');
     if(k)k[1](k[0]);
   }
   assert(S.fin().score>=8);break;
 }
 case 'devinette':{
   for(let i=0;i<8;i++){await attendre(()=>window.__devinette?.ouvert&&window.__devinette.manche===i);const d=window.__devinette;app(1+(i===2||i===5?(d.bon+1)%3:d.bon));await avance(.2);}
   await attendre(()=>api.etat.fini);assert.equal(S.fin().score,6);break;
 }
 case 'paires':{
   let premier=true;
   for(let essais=0;essais<40&&!api.etat.fini;essais++){
     await attendre(()=>window.__paires().fini||!window.__paires().occupe);const e=window.__paires();if(e.fini)break;
     const c=e.cases.filter(c=>c.etat==='cache');
     const a=c[0],b=premier?c.find(x=>x.nom!==a.nom):c.find(x=>x!==a&&x.nom===a.nom);
     premier=false;
     S.toucher(a.x,a.y,o=>o.userData.nom==='gobelet');await attendre(()=>!window.__paires().occupe);
     S.toucher(b.x,b.y,o=>o.userData.nom==='gobelet');await avance(.1);
   }
   assert.equal(S.fin().score,7);break;
 }
 case 'saut':{
   for(let i=0;i<1400&&!api.etat.fini;i++){
     if(window.__saut&&!window.__saut.enLair&&window.__saut.dans<.37)app(0);
     await pas();
   }
   assert(S.fin().score>=7);break;
 }
 case 'suite':{
   for(let i=0;i<8;i++){
     await attendre(()=>S.canvas.dataset.manche===String(i));
     const d=S.canvas.dataset,px=Number(i===0?d.fauxX:d.bonX);
     const xs=[-1.4,0,1.4].map(x=>S.pixel(new THREE.Vector3(x,.8,3.4))[0]);
     const j=xs.indexOf(xs.reduce((a,b)=>Math.abs(a-px)<Math.abs(b-px)?a:b));app(j+1);await avance(.25);
   }
   await attendre(()=>api.etat.fini);assert.equal(S.fin().score,7);break;
 }
 case 'gobelet':{
   for(let i=0;i<6;i++){await attendre(()=>window.__gobelet?.().phase==='choix'&&window.__gobelet().manche===i);const d=window.__gobelet();app(i===2?(d.bon+1)%3:d.bon);await avance(.2);}
   await attendre(()=>api.etat.fini);assert.equal(S.fin().score,5);break;
 }
 case 'panier':{
   for(let i=0;i<1200&&!api.etat.fini;i++){
     const a=window.__panier.tombent.filter(o=>!o.passe).sort((a,b)=>a.arrivee-b.arrivee)[0];
     if(a){let but=window.__panier.colonne();if(a.bon)but=a.colonne;else if(but===a.colonne)but=but===1?0:1;if(but<window.__panier.colonne())app(0);if(but>window.__panier.colonne())app(1);}
     await pas();
   }
   assert(S.fin().score>=Math.floor(window.__panier.total*.6));
   // Le générateur de parcours est borné, même si le hasard dégénère.
   for(const r of [()=>0,()=>.99999,Math.random]){
    const p=m.programme(r);assert(p[0].bon);assert(!p.some((a,i)=>i>1&&!a.bon&&!p[i-1].bon&&!p[i-2].bon));assert.equal(p.filter(x=>x.bon).length,Math.round(p.length*.6));
   }
   break;
 }
 case 'robot':{
   const B={G:0,H:1,B:2,D:3,eff:4,go:5},solutions=['HH','HHDD','DHHHG','HHGGHG','HHDDDBB'];
   // Atteindre l'étoile et continuer hors du plateau ne réussit plus.
   for(const s of 'HHH')app(B[s]);app(B.go);
   await attendre(()=>S.question().includes('exactement'));app(B.eff);app(B.go);
   for(let i=1;i<5;i++){await attendre(()=>S.consigne().includes('Niveau '+(i+1)+' /'));for(const s of solutions[i])app(B[s]);app(B.go);await avance(.2);}
   await attendre(()=>api.etat.fini);assert.equal(S.fin().score,5);break;
 }
 case 'blocs':{
   let numero=-1,but,essais=0;
   const note=(g,cs,x,a)=>{const libre=y=>cs.every(([cx,cy])=>y+cy>=0&&y+cy<a.rangs&&!g[y+cy][x+cx]);let y=a.rangs-1-Math.max(...cs.map(c=>c[1]));if(!libre(y))return -1e9;while(libre(y-1))y--;const h=g.map(r=>r.slice());for(const [cx,cy] of cs)h[y+cy][x+cx]=1;const reste=h.filter(r=>!r.every(Boolean));let trous=0,hauteur=0;for(let c=0;c<a.cols;c++){let haut=0;for(let r=reste.length-1;r>=0;r--)if(reste[r][c]){haut=r+1;break;}for(let r=0;r<haut;r++)if(!reste[r][c])trous++;hauteur+=haut;}return (a.rangs-reste.length)*100-trous*12-hauteur*1.5;};
   for(let i=0;i<2000&&!api.etat.fini;i++){
    const a=window.__blocs;
    if(a?.libre){if(a.numero!==numero){numero=a.numero;but=null;essais=0;let mieux=-Infinity;a.rots.forEach((cs,rot)=>{const l=Math.max(...cs.map(c=>c[0]))+1;for(let x=0;x+l<=a.cols;x++){const n=note(a.grille,cs,x,a);if(n>mieux){mieux=n;but={rot,x};}}});}
    if(!but||essais++>14)app(3);else if(a.rot!==but.rot)app(1);else if(a.x<but.x)app(2);else if(a.x>but.x)app(0);else app(3);}
    await pas();
   }
   assert(S.fin().score>=1);break;
 }
 case 'fruits':{
   let faux=false;
   for(let i=0;i<1250&&!api.etat.fini;i++){
    const all=window.__fruits();let p=!faux&&S.temps()>15?all.find(v=>!v.fruit&&v.y>175&&v.y<650&&all.every(f=>!f.fruit||Math.hypot(f.x-v.x,f.y-v.y)>f.r+v.r+10)):null;
    if(p){faux=true;}else p=all.find(v=>v.fruit&&v.y>175&&v.y<650);
    if(p){const e={pointerId:1,clientX:p.x,clientY:p.y};S.canvasEvents.pointerdown[0](e);for(const f of S.events.pointerup||[])f(e);}
    await pas();
   }
   assert(S.fin().score>=10);break;
 }
 }
 assert(S.fin(),'pas de fin');console.log(JSON.stringify({jeu:id,type:'simulation métier Node sans WebGL',...S.fin()}));
}
for(const id of process.argv.slice(2).length?process.argv.slice(2):ids)await jouer(id);
