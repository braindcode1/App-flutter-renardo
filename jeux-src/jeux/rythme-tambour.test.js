const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='rythme-tambour',k='__rythme';
module.exports=async page=>{
  await page.waitForFunction(()=>window.__rythme?.phase==='intro',null,{timeout:60000});
  await H.bouton(page,0,true);
  const taper=async(d,{manque=false,plat=false}={})=>{
    const C=260,L=520;
    await page.evaluate(async({motif,n,plat,C,L})=>{
      for(let i=0;i<n;i++){
        document.querySelector('#bas button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
        if(i<n-1)await new Promise(r=>setTimeout(r,plat?C:motif[i]==='l'?L:C));
      }
    },{motif:d.motif,n:d.coups-(manque?1:0),plat,C,L});
  };
  for(let m=0;m<8;m++){
    await H.attendre(page,k,m,{essai:0});let d=await H.etat(page,k);
    if(m===0)await H.capturer(page,id,'question');
    if(m===2){await taper(d,{manque:true});await H.attendre(page,k,m,{essai:1});await H.capturer(page,id,'reprise');d=await H.etat(page,k);await taper(d);}
    else if(m===5){await taper(d,{plat:true});await H.attendre(page,k,m,{essai:1});d=await H.etat(page,k);await taper(d,{plat:true});}
    else await taper(d);
  }
  await H.verifierFin(page,id,7);
};
