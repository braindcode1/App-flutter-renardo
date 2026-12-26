// jeux/thermometre.test.js
// Une partie complète : huit manches. La 3e manche est ratée exprès (un cran de moins), pour voir l'explication.
// On règle avec les flèches du clavier. On valide une fois sur deux en touchant le gros bouton vert.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => process.env.CAPTURE_INIT==='0'?Promise.resolve():page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__thermometre && window.__thermometre.ouvert && window.__thermometre.manche === n, m, { timeout: 60000 });
    await page.waitForTimeout(200);
    const d = await page.evaluate(() => window.__thermometre);
    let pas = Math.round((d.cible - d.valeur) / d.pas);
    if (m === 2) pas += pas > 0 ? -1 : 1; // erreur volontaire
    const touche = pas > 0 ? 'ArrowUp' : 'ArrowDown';
    for (let i = 0; i < Math.abs(pas); i++) {
      await page.keyboard.press(touche);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(250);
    if (m === 0) await capture('thermometre-question.png');
    if (m % 2 === 0) {
      const b = await page.locator('#bas button').nth(1).boundingBox();
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    } else {
      await page.keyboard.press('Enter');
    }
    if (m === 2) { await page.waitForTimeout(400); await capture('thermometre-erreur.png'); }
  }
};
