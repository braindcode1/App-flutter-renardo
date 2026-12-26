const {snap,fin,etat,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__oeil-machine';
 for(let m=0;m<8;m++){
  let d=await ouvert(page,key,m);const n=1+m%4;assert.equal(d.ouverts,1);
  if(!m){await page.waitForTimeout(1500);assert.equal((await etat(page,key)).ouverts,1,'révélation automatique');}
  for(let k=1;k<n;k++){await btn(page,3);d=await etat(page,key);assert.equal(d.ouverts,k+1);}
  if(m===1){await page.waitForFunction(n=>window.__oeilVisuels()>=n,n,{timeout:30000});await snap(page,'oeil-machine');}
  if(m===2){await btn(page,(d.bon+1)%3);d=await ouvert(page,key,m,{erreurs:1});assert.equal(d.ouverts,n+1);}
  await btn(page,d.bon);
 }await fin(page,19);
}
