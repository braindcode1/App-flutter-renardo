const assert=require('node:assert/strict');
module.exports=async page=>{
 await page.waitForFunction(()=>window.__course);
 await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>window.__course.couloir===0);
 assert.equal(await page.evaluate(()=>window.__course.couloir),0);
 await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>window.__course.couloir===1);
 assert.equal(await page.evaluate(()=>window.__course.couloir),1);
 await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>window.__course.couloir===2);
 assert.equal(await page.evaluate(()=>window.__course.couloir),2);
 // Le scénario laisse ensuite la course se terminer à l'accélération du test.
};
