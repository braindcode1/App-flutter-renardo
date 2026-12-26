// Une partie complète : trois manches de cinq cartes. La 2e carte de la manche 1 et la 1re de la manche 3 sont posées
// exprès dans une mauvaise case (pour voir l'explication). CAPTURES=1 node tester.js frise → captures en plus.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `frise-${nom}.png`) }) : null);
  let coup = 0;
  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 5; n++) {
      await page.waitForFunction((c) => window.__frise && window.__frise.ouvert && window.__frise.coup > c, coup, { timeout: 30000 });
      await page.waitForTimeout(300);
      let d = await page.evaluate(() => window.__frise);
      coup = d.coup;
      if (n === 0) await photo(`manche${m + 1}`);
      const carte = d.cartes.find((c) => !c.posee);
      await page.mouse.click(carte.point[0], carte.point[1]);
      await page.waitForTimeout(350);
      d = await page.evaluate(() => window.__frise);
      if (d.choisie !== carte.periode) throw new Error('la carte touchée n\'est pas choisie');
      const fausse = (m === 0 && n === 1) || (m === 2 && n === 0);
      const k = fausse ? d.cases.findIndex((c, i) => c.libre && i !== carte.periode) : carte.periode;
      await page.mouse.click(d.cases[k].point[0], d.cases[k].point[1]);
      if (fausse) { await page.waitForTimeout(500); await photo(`erreur${m + 1}`); await page.waitForFunction(k=>window.__frise.ouvert&&window.__frise.choisie===k,carte.periode); const r=await page.evaluate(()=>window.__frise);await page.mouse.click(r.cases[carte.periode].point[0],r.cases[carte.periode].point[1]); }
      if (m === 0 && n === 4) { await page.waitForTimeout(1200); await photo('complete'); }
    }
  }
 const d=await page.evaluate(()=>window.__frise);if(d.reprises!==2||d.decor!=='galerie-histoire')throw Error('reprises guidées non vérifiées');
};
