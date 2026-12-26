// jeux/robot-chemin.test.js
// Une partie complète : huit grilles. À la 2e grille, le premier programme a une flèche en moins, exprès, pour voir
// l'explication. Le programme est gardé : on ajoute la flèche qui manque et on relance.
const path = require('path');
module.exports = async (page) => {
  const cle = '__robot-chemin';
  const etat = () => page.evaluate((k) => window[k], cle);
  const appuyer = async (i) => { await page.locator('#bas button').nth(i).click(); await page.waitForTimeout(60); };
  const attendre = (m, essai) => page.waitForFunction(([k, n, e]) => {
    const s = window[k];
    return s && s.ouvert && s.manche === n && s.essai === e;
  }, [cle, m, essai], { timeout: 60000 });

  for (let m = 0; m < 8; m++) {
    await attendre(m, 0);
    await page.waitForTimeout(200);
    const d = await etat();
    const sol = d.solution;
    if (m === 1) {
      for (const f of sol.slice(0, -1)) await appuyer(d.boutons[f]);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'robot-chemin-programme.png') });
      await appuyer(d.boutons.go);
      await attendre(m, 1);
      if(process.env.CAPTURE_INIT!=='0')await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'robot-chemin-erreur.png') });
      await appuyer(d.boutons[sol[sol.length - 1]]);
      await appuyer(d.boutons.go);
    } else {
      for (const f of sol) await appuyer(d.boutons[f]);
      await appuyer(d.boutons.go);
    }
  }
};
