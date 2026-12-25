// jeux/alerte-volcan.test.js
// Une partie complète : huit manches. La 3e est ratée exprès, pour voir l'explication.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const e = window.__alerteVolcan;
      return e && e.ouvert && e.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    const d = await page.evaluate(() => window.__alerteVolcan);
    if (!d.volcanOfficiel) throw new Error('Le volcan sculpté local n’est pas chargé');
    if (m === 1) await page.screenshot({path: path.join(__dirname, '..', 'captures-test', 'alerte-volcan-scene.png')});
    const boutons = await page.$$('#bas button');
    const i = m === 2 ? (d.bon + 1) % boutons.length : d.bon;
    const boite = await boutons[i].boundingBox();
    await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'alerte-volcan-erreur.png') });
    }
  }
};
