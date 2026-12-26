const assert=require('node:assert/strict');
module.exports=async page=>{
 await page.waitForFunction(()=>window.__portes?.choix===true,null,{timeout:30000});
 const e=await page.evaluate(()=>window.__portes);
 assert.equal(e.n,0);
 // Sans réponse, le personnage attend au lieu de pénaliser le lecteur.
 await page.waitForTimeout(1000);
 assert.equal(await page.evaluate(()=>window.__portes.n),0);
 for(let i=0;i<e.total;i++){
   await page.waitForFunction(n=>window.__portes?.n===n&&window.__portes?.choix,i,{timeout:30000});
   const q=await page.evaluate(()=>window.__portes);
   await page.keyboard.press(q.vrai?'ArrowLeft':'ArrowRight');
 }
};
