const H=require('../lot56-65.aide.cjs');
const assert=require('node:assert/strict');
const path=require('path');
module.exports=async page=>{
 const id='milieux-animaux',N=6,etat=()=>page.evaluate(i=>window['__'+i],id);
 const pret=(n,retry=false)=>page.waitForFunction(([i,n,r])=>{const d=window['__'+i];return d?.ouvert&&d.manche===n&&(!r||d.erreurManche);},[id,n,retry],{timeout:60000});
 for(let m=0;m<N;m++){
  await pret(m);const d=await etat();
  if(m===0)await H.capturer(page,id,'question');
  if(m===2){const faux=(d.bon+1)%d.points.length;await page.mouse.click(...d.points[faux]);await pret(m,true);const r=await etat();assert.equal(r.manche,m);assert.equal(r.bon,d.bon);}
  const r=await etat();await page.mouse.click(...r.points[r.bon]);
 }
 await H.fin(page,'milieux-animaux',5);
};
