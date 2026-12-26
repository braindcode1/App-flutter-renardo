const {snap,fin,etat,btn,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const types=new Set();
 for(let k=0;k<12;k++){
  const attendre=()=>page.waitForFunction(n=>window.__stationMeteo?.ouvert&&window.__stationMeteo.etape===n,k,{timeout:60000});
  await attendre();let d=await etat(page,'__stationMeteo');const n=await page.locator('#bas button').count();
  assert.equal(d.releves.filter(v=>v!=='—').length,Math.floor(k/2));
  if(k===10)await snap(page,'station-meteo','carnet');
  if(!k)await snap(page,'station-meteo');
  if(d.phase==='lecture'&&!types.has(d.type)){types.add(d.type);await snap(page,'station-meteo',d.type);}
  if([2,7].includes(k)){await btn(page,(d.bon+1)%n);await page.waitForFunction(n=>window.__stationMeteo?.ouvert&&window.__stationMeteo.etape===n&&window.__stationMeteo.erreurs===1,k,{timeout:60000});d=await etat(page,'__stationMeteo');}
  await btn(page,d.bon);
 }
 assert.equal(types.size,3);await fin(page,10);
}
