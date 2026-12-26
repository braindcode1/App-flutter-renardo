// jeux/regles-classe.test.js
// Une partie complète : huit situations. La 3e et la 6e sont ratées exprès (pour voir l'explication).
// Les manches paires se jouent en touchant la porte, les impaires avec les gros boutons (clavier en secours).
const path = require('path');
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__reglesClasse);
  const parti = () => page.waitForFunction(() => window.__reglesClasse && !window.__reglesClasse.ouvert, null, { timeout: 1500 }).then(() => true, () => false);
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__reglesClasse && window.__reglesClasse.ouvert && window.__reglesClasse.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(200);
    if (m === 0) await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'regles-classe-question.png') });
    const d = await etat();
    const i = m === 2 || m === 5 ? 1 - d.bon : d.bon;
    if (m % 2 === 0) {
      await page.mouse.click(d.points[i][0], d.points[i][1]);
    } else {
      try { await page.locator('#bas button').nth(i).click({ timeout: 3000 }); } catch (e) { /* secours plus bas */ }
    }
    if (!(await parti())) await page.keyboard.press(i === 0 ? 'ArrowLeft' : 'ArrowRight');
    if (m === 2 || m===5) {
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'regles-classe-erreur.png') });
      await page.waitForFunction(()=>window.__reglesClasse.ouvert&&window.__reglesClasse.reprise,null,{timeout:60000});const r=await etat();if(r.banquette!==3)throw Error('banc');await page.locator('#bas button').nth(r.bon).click();
    }
  }
};
