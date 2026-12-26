const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='familles-instruments',k='__'+id;
module.exports=async page=>{
  for(let m=0;m<8;m++){
    await H.attendre(page,k,m);const d=await H.etat(page,k);
    if(m===0){await H.capturer(page,id,'question');await H.bouton(page,3);}
    const i=m===2?(d.bon+1)%3:d.bon;
    if(m===5)await page.mouse.click(d.caisses[i][0],d.caisses[i][1]);
    else await H.bouton(page,i);
    if(m===2){await page.waitForTimeout(200);await H.capturer(page,id,'erreur');}
  }
  await H.verifierFin(page,id,7);
  const d=await H.etat(page,k);assert.equal(d.ranges.reduce((a,b)=>a+b,0),8,'les huit instruments doivent être rangés');
};
