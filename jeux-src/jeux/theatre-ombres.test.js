const {snap,fin,etat,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__theatre-ombres';
 for(let m=0;m<8;m++){
  let d=await ouvert(page,key,m);
  assert(Math.abs(d.rapport-(d.distance+2)/d.distance)<1e-8);
  if(!m)await snap(page,'theatre-ombres');
  if(m===1){assert.notEqual(d.cran,d.cible);await btn(page,2);await page.waitForFunction(k=>!window[k].ouvert,key,{timeout:10000});d=await ouvert(page,key,m);}
  for(let k=0;k<12&&d.cran!==d.cible;k++){const a=d;await btn(page,d.cran<d.cible?1:0);d=await etat(page,key);assert.notEqual(d.cran,a.cran);if(d.distance>a.distance)assert(d.rapport<a.rapport);else assert(d.rapport>a.rapport);}
  assert.equal(d.cran,d.cible);
  if(m===2)await snap(page,'theatre-ombres','grande');
  await btn(page,2);
 }
 await fin(page,7);
}
