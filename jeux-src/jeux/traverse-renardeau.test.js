// jeux/traverse-renardeau.test.js
// Une partie complète : huit gestes ; le 3e est d'abord raté exprès (pour voir l'explication), puis réussi.
module.exports = async (page) => {
  const cle = '__traverse-renardeau';
  const cliquer = async (i) => {
    const b = page.locator('#bas button').nth(i);
    const box = await b.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  const attendreOuvert = (m) => page.waitForFunction(([k, n]) => {
    const d = window[k];
    return d && d.ouvert && d.manche === n;
  }, [cle, m], { timeout: 30000 });

  for (let m = 0; m < 8; m++) {
    await attendreOuvert(m);
    await page.waitForTimeout(250);
    let d = await page.evaluate((k) => window[k], cle);
    if (m === 2) {
      await cliquer((d.bon + 1) % d.nb);
      await page.waitForTimeout(300);
      await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'traverse-renardeau-erreur.png') });
      await attendreOuvert(m);
      await page.waitForTimeout(250);
      d = await page.evaluate((k) => window[k], cle);
    }
    await cliquer(d.bon);
  }
};
