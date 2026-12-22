// jeux/permis-velo.test.js
// Une partie complète : dix manches ; la 2e (équipement) et la 7e (piste) sont ratées exprès pour voir l'explication.
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window['__permis-velo']);
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => {
      const e = window['__permis-velo'];
      return e && e.ouvert && e.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(200);
    const d = await etat();
    const i = m === 1 || m === 6 ? (d.bon + 1) % d.n : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 6) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'permis-velo-erreur.png') });
    }
  }
};
