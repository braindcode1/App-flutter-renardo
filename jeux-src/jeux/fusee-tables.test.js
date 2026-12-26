// jeux/fusee-tables.test.js
// Une partie complète : huit multiplications ; la 3e est ratée exprès (pour voir l'explication par l'addition).
module.exports = async (page) => {
  const path = require('path');
  const cliquer = async (i) => {
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };
  const attendreManche = (m) => page.waitForFunction(
    (n) => window.__fuseeTables && window.__fuseeTables.ouvert && window.__fuseeTables.manche === n,
    m, { timeout: 90000 });
  for (let m = 0; m < 8; m++) {
    await attendreManche(m);
    await page.waitForTimeout(250);
    let d = await page.evaluate(() => window.__fuseeTables);
    if(m===0){await cliquer(d.choix.length);await page.waitForFunction(()=>window.__fuseeTables.indices===1);}
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'fusee-tables-question.png') });
    if (m === 2) {
      await cliquer(d.choix.findIndex((v) => v !== d.bon));
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'fusee-tables-erreur.png') });
      await attendreManche(m);
      await page.waitForTimeout(250);
      d = await page.evaluate(() => window.__fuseeTables);
    }
    await cliquer(d.choix.indexOf(d.bon));
  }
};
