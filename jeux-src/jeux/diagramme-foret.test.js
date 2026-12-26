// jeux/diagramme-foret.test.js
// Une partie complète : 4 votes × (construire, lire) = 8 manches.
// La manche 3 (construction) a une barre fausse exprès, la manche 6 (lecture) une mauvaise réponse exprès.
module.exports = async (page) => {
  const path = require('path');
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__diagramme && window.__diagramme.ouvert && window.__diagramme.manche === n, m, { timeout: 90000 });
    await page.waitForTimeout(400);
    const d = await page.evaluate(() => window.__diagramme);
    if (d.phase === 'construire') {
      for (let b = 0; b < 3; b++) {
        let k = d.valeurs[b];
        if (m === 2 && b === 1) k = k === 6 ? 5 : k + 1;
        const [x, y] = d.niveaux[b][k];
        await page.mouse.click(x, y);
        await page.waitForTimeout(150);
      }
      if (m === 0) {
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'diagramme-foret-barres.png') });
      }
      await page.click('#bas button');
      if (m === 2) {
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'diagramme-foret-erreur.png') });
        await page.waitForFunction(()=>window.__diagramme.ouvert&&window.__diagramme.reprise,null,{timeout:90000});const r=await page.evaluate(()=>window.__diagramme);if(r.montants!==2)throw Error('cadre');await page.mouse.click(...r.niveaux[1][r.valeurs[1]]);await page.locator('#bas button').first().click();
      }
    } else {
      const i = m === 5 ? (d.bon + 1) % d.choix : d.bon;
      await page.click(`#bas button:nth-child(${i + 1})`);
    }
  }
};
