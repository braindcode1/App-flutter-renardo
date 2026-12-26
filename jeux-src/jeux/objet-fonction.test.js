const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='objet-fonction',k='__'+id;
module.exports=async page=>{
  for(let m=0;m<8;m++){
    await H.attendre(page,k,m);const d=await H.etat(page,k);
    assert.equal(d.points.length,4);assert.equal(d.presente,true);
    if(m===0)await H.capturer(page,id,'question');
    await H.bouton(page,m===2?(d.bon+1)%4:d.bon);
    if(m===2){await page.waitForTimeout(210);await H.capturer(page,id,'erreur');}
  }
  await H.verifierFin(page,id,7);
};
