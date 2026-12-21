// jeux/granja-espanol.test.js
// Une partie complète : huit animaux ; le 3e est raté exprès (pour voir l'explication).
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => {
      const d = window.__granjaEspanol;
      return d && d.ouvert && d.manche === n;
    }, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    if (m === 0) await capture('granja-espanol-question.png');
    const d = await page.evaluate(() => window.__granjaEspanol);
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    const bouton = await page.$(`#bas button:nth-child(${i + 1})`);
    const b = await bouton.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (m === 2) { await page.waitForTimeout(350); await capture('granja-espanol-erreur.png'); }
  }
};
