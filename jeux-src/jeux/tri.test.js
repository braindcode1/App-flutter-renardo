// Une partie complète : douze exemples, toujours « Animal ».
module.exports = async (page) => {
  const assert=require('node:assert/strict');
  const d=await page.evaluate(()=>window.__tri);
  assert.equal(d.exemples.length,12);assert.equal(new Set(d.exemples).size,10);
  assert.equal(d.exemples.filter(n=>d.animaux.includes(n)).length,6);
  for (let i = 0; i < 12; i++) {
    await page.waitForFunction(n=>window.__tri?.actif&&window.__tri?.fait===n,i,{timeout:30000});
    await page.click('#bas button:first-child');
    await page.waitForFunction(n=>window.__tri?.fait===n,i+1,{timeout:30000});
  }
};
