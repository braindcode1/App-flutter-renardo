// Une partie complète : dix questions (toucher un drapeau, puis choisir un nom, en alternance).
// La 3e (toucher) et la 6e (nommer) sont ratées exprès, pour voir l'explication.
// CAPTURES=1 node tester.js drapeaux → une capture par question dans captures-test/ (contrôle visuel des drapeaux).
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `drapeaux-${nom}.png`) }) : null);
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__drapeaux && window.__drapeaux.ouvert && window.__drapeaux.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(350);
    const d = await page.evaluate(() => { const { ouvert, manche, mode, bon, trio, points } = window.__drapeaux; return { ouvert, manche, mode, bon, trio, points }; });
    await photo(`q${m + 1}-${d.trio.join('_')}`);
    const i = m === 2 || m === 5 ? (d.bon + 1) % 3 : d.bon;
    if (d.mode === 'toucher') {
      if (m === 0) {await page.locator('#bas button').first().click();await page.locator('#bas button').nth(1).click();} // 🔊 : Renardeau redit la question
      await page.mouse.click(d.points[i][0], d.points[i][1]);
    } else {
      await page.click(`#bas button:nth-child(${i + 1})`);
    }
    if (m === 2 || m === 5) { await page.waitForTimeout(500); await photo(`erreur${m + 1}`); }
  }
  const d=await page.evaluate(()=>window.__drapeaux);if(d.indices!==1||d.decor!=='place-nations')throw Error('indice ou place non vérifié');
};
