// jeux/familles-instruments.test.js
// Une partie complète : huit instruments ; le 3e est rangé exprès dans la mauvaise famille (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const cle = '__familles-instruments';
  const dossier = path.join(__dirname, '..', 'captures-test');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction(([c, n]) => window[c] && window[c].ouvert && window[c].manche === n, [cle, m], { timeout: 25000 });
    await page.waitForTimeout(250);
    if (m === 0) await page.screenshot({ path: path.join(dossier, 'familles-instruments-question.png') });
    const d = await page.evaluate((c) => window[c], cle);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    if (m === 5) {
      // une fois en touchant la caisse dans la scène, les autres fois avec les gros boutons
      await page.mouse.click(d.caisses[i][0], d.caisses[i][1]);
    } else {
      await page.locator('#bas button').nth(i).click();
    }
    if (m === 2) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(dossier, 'familles-instruments-erreur.png') });
    }
  }
};
