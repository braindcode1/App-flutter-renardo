const assert=require('node:assert/strict'),{snap,fin}=require('./studio-scenario-36-46.cjs');
module.exports=async page=>{
  const cibles=new Set();
  for(let m=0;m<10;m++){
    const attendre=()=>page.waitForFunction(n=>window.__solides?.ouvert&&window.__solides.manche===n,m,{timeout:30000});
    await attendre();
    let d=await page.evaluate(()=>window.__solides);
    cibles.add(d.cible);assert.equal(new Set(d.choix).size,4);assert.equal(d.choix[d.bon],d.cible);
    if(!m)await snap(page,'solides');
    if([1,5].includes(m)){
      await page.mouse.click(...d.points[(d.bon+1)%4]);
      await page.waitForFunction(n=>window.__solides?.ouvert&&window.__solides.manche===n&&window.__solides.erreurs===1,m,{timeout:30000});
      d=await page.evaluate(()=>window.__solides);
    }
    if(m===4)await page.locator('#bas button').nth(d.bon).dispatchEvent('pointerdown');
    else await page.mouse.click(...d.points[d.bon]);
  }
  assert.equal(cibles.size,6);await fin(page,8,3);
}
