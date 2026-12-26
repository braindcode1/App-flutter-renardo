const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='musee-renardeau',k='__'+id;
module.exports=async page=>{
  for(let m=0;m<9;m++){
    await H.attendre(page,k,m);const d=await H.etat(page,k);assert.equal(d.total,9);
    if(m===0)await H.capturer(page,id,'question');
    await H.bouton(page,m===2?(d.bon+1)%3:d.bon);
    if(m===2){await page.waitForTimeout(220);await H.capturer(page,id,'erreur');}
  }
  await H.verifierFin(page,id,8);
};
