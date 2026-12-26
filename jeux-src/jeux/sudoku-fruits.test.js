// jeux/sudoku-fruits.test.js
// Une partie complète : huit grilles ; la 2e et la 5e commencent par une erreur exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const lire = () => page.evaluate(() => window['__sudoku-fruits']);
  const attendre = (n, err) => page.waitForFunction(([m, e]) => {
    const s = window['__sudoku-fruits'];
    return s && s.ouvert && !s.fini && s.manche === m && (e === null || s.erreurs === e);
  }, [n, err], { timeout: 90000 });
  for (let m = 0; m < 8; m++) {
    await attendre(m, null);
    await page.waitForTimeout(250);
    if(m===0){await page.locator('#bas button').nth(4).click();await page.waitForFunction(()=>window['__sudoku-fruits'].indices===1);const r=await lire();if(r.coins!==4)throw Error('cadre');}
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'sudoku-fruits-question.png') });
    let d = await lire();
    if (m === 1 || m === 4) {
      await page.locator('#bas button').nth((d.bon + 1) % 4).click();
      if (m === 1) {
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'sudoku-fruits-erreur.png') });
      }
      await attendre(m, 1);
      await page.waitForTimeout(200);
      d = await lire();
    }
    await page.locator('#bas button').nth(d.bon).click();
  }
};
