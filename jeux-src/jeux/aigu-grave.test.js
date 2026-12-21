// jeux/aigu-grave.test.js
// Une partie complète : on touche « Écouter », puis huit questions. La 3e et la 6e sont ratées exprès,
// pour voir l'explication de l'erreur.
const path = require('path');
const capture = (nom) => path.join(__dirname, '..', 'captures-test', nom);

module.exports = async (page) => {
  const cliquerBouton = async (i) => {
    const boite = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(boite.x + boite.width / 2, boite.y + boite.height / 2);
  };

  await page.waitForFunction(() => window.__aiguGrave && window.__aiguGrave.phase === 'intro', null, { timeout: 20000 });
  await page.waitForTimeout(250);
  await cliquerBouton(0);

  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__aiguGrave && window.__aiguGrave.ouvert && window.__aiguGrave.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(200);
    if (m === 0) await page.screenshot({ path: capture('aigu-grave-question.png') });
    const d = await page.evaluate(() => window.__aiguGrave);
    const i = m === 2 || m === 5 ? 1 - d.bon : d.bon;
    await cliquerBouton(i);
    if (m === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: capture('aigu-grave-erreur.png') });
    }
  }
};
