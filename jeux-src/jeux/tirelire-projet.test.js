// jeux/tirelire-projet.test.js
// Une partie complète : on garde ses pièces, sauf la 2e semaine (petit plaisir à 1 €) ;
// le 2e calcul est raté exprès pour voir l'explication. Le cerf-volant est atteint à la semaine 7.
const path = require('path');
module.exports = async (page) => {
  const dossier = path.join(__dirname, '..', 'captures-test');
  let vu = -1, n = 0;
  for (let tour = 0; tour < 40; tour++) {
    await page.waitForFunction(
      (v) => window.__tirelire && (window.__tirelire.fini || (window.__tirelire.ouvert && window.__tirelire.etape > v)),
      vu, { timeout: 30000 },
    );
    const d = await page.evaluate(() => window.__tirelire);
    if (d.fini) break;
    vu = d.etape;
    await page.waitForTimeout(200);
    let i;
    if (d.phase === 'choix') {
      i = d.semaine === 2 ? 1 : 0;
    } else {
      if (n === 0) await page.screenshot({ path: path.join(dossier, 'tirelire-projet-calcul.png') });
      i = n === 1 ? (d.bon + 1) % d.nb : d.bon;
      n++;
    }
    const b = await page.locator('#bas button').nth(i).boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    if (d.phase === 'calcul' && n === 2) {
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(dossier, 'tirelire-projet-erreur.png') });
    }
  }
};
