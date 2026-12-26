const {snap,fin,btn,ouvert,assert}=require('./studio-scenario-116-125.cjs');
module.exports=async page=>{
 const key='__gym-renardeau',longueurs=[2,2,3,3,3,4,4];
 for(let m=0;m<7;m++){
  let d=await ouvert(page,key,m);assert.equal(d.longueur,longueurs[m]);
  for(let k=0;k<d.longueur;k++){
   d=await ouvert(page,key,m,{pos:k});if(!m&&!k)await snap(page,'gym-renardeau');
   if(m===6&&k===3)await snap(page,'gym-renardeau','sequence');
   if(m===2&&k===1){await btn(page,(d.attendu+1)%4);d=await ouvert(page,key,m,{pos:k,erreurs:1});}
   await btn(page,d.attendu);
  }
 }await fin(page,6);
}
