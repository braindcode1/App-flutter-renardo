const assert=require('node:assert/strict'),{snap,fin}=require('./studio-scenario-36-46.cjs');
module.exports=async page=>{
  const cat=[0,0];
  for(let m=0;m<8;m++){
    await page.waitForFunction(n=>window.__vivantOuPas?.ouvert&&window.__vivantOuPas.manche===n,m,{timeout:30000});
    const d=await page.evaluate(()=>window.__vivantOuPas);
    const i=d.vivant?0:1;cat[i]++;assert.equal(d.contenu.reduce((a,b)=>a+b),m);
    if(!m)await snap(page,'vivant-ou-pas');
    if([2,5].includes(m)){
      await page.locator('#bas button').nth(1-i).dispatchEvent('pointerdown');
      await page.waitForFunction(n=>window.__vivantOuPas?.ouvert&&window.__vivantOuPas.manche===n&&window.__vivantOuPas.erreurs===1,m,{timeout:30000});
    }
    if(m===6){
      await page.mouse.click(...d.paniers[i]);
      await page.waitForFunction(()=>!window.__vivantOuPas.ouvert,null,{timeout:10000});
    }else await page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
  }
  assert.deepEqual(cat,[4,4]);await fin(page,6,2);
}
