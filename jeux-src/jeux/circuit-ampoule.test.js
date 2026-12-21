// jeux/circuit-ampoule.test.js
// Une partie complète : huit circuits ; aux manches 2 et 5, on touche d'abord la pile (erreur expliquée),
// puis on répare chaque panne (une ou deux par circuit).
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window['__circuit-ampoule']);
  const pret = (m) => page.waitForFunction((n) => {
    const e = window['__circuit-ampoule'];
    return e && e.ouvert && e.manche === n;
  }, m, { timeout: 30000 });
  for (let m = 0; m < 8; m++) {
    await pret(m);
    await page.waitForTimeout(200);
    if (m === 1 || m === 4) {
      const d = await etat();
      await page.mouse.click(d.leurre[0], d.leurre[1]);
      if (m === 1) {
        await page.waitForTimeout(300);
        await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'circuit-ampoule-erreur.png') });
      }
      await page.waitForTimeout(150);
      await pret(m);
      await page.waitForTimeout(150);
    }
    for (let k = 0; k < 4; k++) {
      const d = await etat();
      if (!d.reste) break;
      await page.mouse.click(d.cibles[0][0], d.cibles[0][1]);
      await page.waitForFunction((r) => {
        const e = window['__circuit-ampoule'];
        return e.reste < r && (e.ouvert || e.reste === 0);
      }, d.reste, { timeout: 15000 });
      await page.waitForTimeout(150);
    }
  }
};
