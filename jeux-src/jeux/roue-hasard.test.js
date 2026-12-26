// jeux/roue-hasard.test.js
// Une partie complète : huit manches ; la 2e et la 5e sont ratées exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__roueHasard && window.__roueHasard.ouvert && window.__roueHasard.manche === n, m, { timeout: 90000 });
    await page.waitForTimeout(300);
    if (m === 0) await capture('roue-hasard-question.png');
    const d = await page.evaluate(() => window.__roueHasard);
    const i = m === 1 || m === 4 ? (d.bon + 1) % d.choix : d.bon;
    const boite = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
    if(m===1||m===4){await page.waitForTimeout(400);await capture('roue-hasard-erreur.png');await page.waitForFunction(()=>window.__roueHasard.ouvert&&window.__roueHasard.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__roueHasard);if(r.repereRoue!==8)throw Error('repères');await page.locator('#bas button').nth(r.bon).click();}
  }
  await page.waitForFunction(() => window.__roueHasard && window.__roueHasard.fini, null, { timeout: 90000 });
};
