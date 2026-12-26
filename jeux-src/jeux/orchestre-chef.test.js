const assert=require('node:assert/strict');
const H=require('../lot81-90.aide.cjs'),id='orchestre-chef',k='__orchestreChef';
module.exports=async page=>{
  await page.waitForFunction(()=>window.__orchestreChef?.phase==='intro',null,{timeout:60000});
  await H.bouton(page,0,true);
  for(let m=0;m<8;m++){
    await H.attendre(page,k,m,{pas:0});let d=await H.etat(page,k),n=d.seq.length;
    assert.ok(n>=2&&n<=4);assert.equal(d.seq.some((v,i)=>i>0&&v===d.seq[i-1]),false);
    if(m===0)await H.capturer(page,id,'question');
    for(let i=0;i<n;i++){
      await H.attendre(page,k,m,{pas:i});d=await H.etat(page,k);
      if(m===2&&i===1){await H.bouton(page,(d.attendu+1)%4);await page.waitForTimeout(180);await H.capturer(page,id,'erreur');await H.attendre(page,k,m,{pas:i});}
      d=await H.etat(page,k);
      if(m===4&&i===0)await page.mouse.click(d.points[d.attendu][0],d.points[d.attendu][1]);
      else await H.bouton(page,d.attendu);
    }
  }
  await H.verifierFin(page,id,7);
};
