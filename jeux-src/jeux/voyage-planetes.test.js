const {snap,fin,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__voyage-planetes';
 for(let m=0;m<10;m++){
  let d=await ouvert(page,key,m);assert.equal(d.visuels.orbites,8);assert.equal(d.visuels.places,Math.min(m,8));
  if(!m)await snap(page,'voyage-planetes');
  if(m===8)await snap(page,'voyage-planetes','systeme-complet');
  if([2,8].includes(m)){await btn(page,(d.bon+1)%d.n);d=await ouvert(page,key,m,{erreurs:1});assert.equal(d.visuels.places,Math.min(m,8));}
  await btn(page,d.bon);
 }await fin(page,8);
}
