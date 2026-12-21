// jeux/station-meteo.test.js
// Une partie complète : 6 jours × 2 étapes (instrument, puis lecture).
// L'étape 2 (instrument du 2e jour) et l'étape 7 (lecture du 4e jour) sont ratées exprès, pour voir l'explication.
const path = require('path');

module.exports = async (page) => {
  for (let k = 0; k < 12; k++) {
    await page.waitForFunction((n) => {
      const s = window.__stationMeteo;
      return s && s.ouvert && s.etape === n;
    }, k, { timeout: 30000 });
    await page.waitForTimeout(250);
    const s = await page.evaluate(() => window.__stationMeteo);
    if (s.phase === 'lecture') {
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `station-meteo-${s.type}.png`) });
    }
    const boutons = page.locator('#bas button');
    const n = await boutons.count();
    const i = k === 2 || k === 7 ? (s.bon + 1) % n : s.bon;
    const b = await boutons.nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (k === 7) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'station-meteo-erreur.png') });
    }
  }
};
