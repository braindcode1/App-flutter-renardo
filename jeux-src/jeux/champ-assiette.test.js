const {snap,fin,etat,btn,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const rates=new Set(),manches=new Set();let coup=-1;
 for(let k=0;k<80;k++){
  await page.waitForFunction(c=>window.__champ?.fini||(window.__champ?.ouvert&&window.__champ.coup>c),coup,{timeout:60000});
  const d=await etat(page,'__champ');if(d.fini)break;manches.add(d.manche);coup=d.coup;
  if(!k)await snap(page,'champ-assiette');
  if([1,3].includes(d.manche)&&!d.etape&&!rates.has(d.manche)&&d.nb>1){rates.add(d.manche);await btn(page,(d.bon+1)%d.nb);}
  else await btn(page,d.bon);
 }
 assert.equal(manches.size,7);assert.equal(rates.size,2);await fin(page,5);
}
