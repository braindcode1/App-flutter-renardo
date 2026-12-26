const {snap,fin,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__coffreSecrets',cat=[0,0];
 for(let m=0;m<8;m++){
  let d=await ouvert(page,key,m);cat[d.bon]++;assert.equal(d.bon,d.secret?0:1);
  if(!m)await snap(page,'coffre-secrets');
  if(m===2){await btn(page,1-d.bon);d=await ouvert(page,key,m,{erreurs:1});}
  await page.mouse.click(...d.boutons[d.bon]);
 }assert.deepEqual(cat,[4,4]);await fin(page,7);
}
