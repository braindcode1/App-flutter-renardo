const {snap,fin,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__alerteVolcan';
 for(let m=0;m<8;m++){
  let d=await ouvert(page,key,m);assert(d.volcanOfficiel,'volcan sculpté local absent');
  if(!m)await snap(page,'alerte-volcan');
  if(m===2){await btn(page,(d.bon+1)%d.nb);d=await ouvert(page,key,m,{erreurs:1});}
  await btn(page,d.bon);
 }await fin(page,7);
}
