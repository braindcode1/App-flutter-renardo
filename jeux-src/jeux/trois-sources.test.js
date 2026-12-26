const {snap,fin,etat,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__troisSources',counts=[0,0,0];
 for(let m=0;m<7;m++){
  let d=await ouvert(page,key,m);assert.equal(d.choix,false);
  if(!m){await btn(page,0);d=await etat(page,key);assert.equal(d.choix,false);assert(d.demandes[0]);assert.equal(d.manche,0);}
  for(let k=0;k<3;k++){
   d=await etat(page,key);if(d.demandes[k])continue;await page.mouse.click(...d.points[k]);await page.waitForFunction(k=>window.__troisSources?.demandes[k],k,{timeout:20000});
  }
  d=await ouvert(page,key,m,{choix:true});counts[d.bon]++;
  if(!m){await page.waitForFunction(()=>window.__sourcesVisuels().every(v=>Math.abs(v-1)<.01),null,{timeout:30000});await snap(page,'trois-sources');}
  if(m===2){await btn(page,(d.bon+1)%3);d=await ouvert(page,key,m,{erreurs:1,choix:true});assert(d.demandes.every(Boolean));}
  await btn(page,d.bon);
 }
 assert.deepEqual(counts,[3,2,2]);await fin(page,6);
}
