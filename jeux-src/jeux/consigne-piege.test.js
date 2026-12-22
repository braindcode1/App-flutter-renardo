// jeux/consigne-piege.test.js
// Une partie complète : huit consignes à deux actions. À la 2e, on se trompe d'ordre exprès (explication et
// mots éclairés) ; à la 4e, on touche un solide sans choisir d'action (rappel du verbe d'action).
module.exports = async (page) => {
  const path = require('path');
  const etat = () => page.evaluate(() => window['__consigne-piege']);
  const attendre = (m, e) => page.waitForFunction(([mm, ee]) => {
    const d = window['__consigne-piege'];
    return d && d.ouvert && d.manche === mm && d.etape === ee;
  }, [m, e], { timeout: 20000 });
  const outil = async (v) => {
    await page.locator('#bas button').nth(v === 'entoure' ? 0 : 1).click();
    await page.waitForTimeout(120);
  };
  const toucher = async (d, i) => { await page.mouse.click(d.points[i][0], d.points[i][1]); };

  for (let m = 0; m < 8; m++) {
    await attendre(m, 0);
    await page.waitForTimeout(400);
    let d = await etat();
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'consigne-piege-question.png') });
    if (m === 1) {
      // erreur d'ordre : la 2e action faite en premier
      await outil(d.autreVerbe);
      await toucher(d, d.autre);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'consigne-piege-erreur.png') });
      await attendre(m, 0);
      await page.waitForTimeout(900);
      d = await etat();
    }
    if (m === 3) {
      // un solide touché sans avoir choisi l'action : simple rappel, pas d'erreur
      await toucher(d, d.cible);
      await page.waitForTimeout(1400);
      d = await etat();
    }
    await outil(d.verbe);
    await toucher(d, d.cible);
    await attendre(m, 1);
    await page.waitForTimeout(250);
    d = await etat();
    await outil(d.verbe);
    await toucher(d, d.cible);
  }
};
