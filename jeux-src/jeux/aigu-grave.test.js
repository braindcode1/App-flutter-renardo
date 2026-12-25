const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='aigu-grave',k='__aiguGrave';
module.exports=async page=>{
  await page.waitForFunction(()=>window.__aiguGrave?.phase==='intro',null,{timeout:60000});
  await H.bouton(page,0,true);
  for(let m=0;m<8;m++){
    await H.attendre(page,k,m);let d=await H.etat(page,k);
    assert.ok(['aigu','grave'].includes(d.son.hauteur));
    if(m===0){await H.capturer(page,id,'question');const n=d.relectures;await H.bouton(page,2);
      d=await H.etat(page,k);assert.equal(d.relectures,n+1);
    }
    await H.bouton(page,m===2||m===5?1-d.bon:d.bon);
    if(m===2){await page.waitForTimeout(200);await H.capturer(page,id,'erreur');}
  }
  await H.verifierFin(page,id,6);
};
