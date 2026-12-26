// Une partie complète : huit phrases de saison (la 3e ratée exprès), puis deux questions jour / nuit (la 2e ratée).
// CAPTURES=1 node tester.js saisons → captures intermédiaires dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `saisons-${nom}.png`) }) : null);
  const IDS = ['printemps', 'ete', 'automne', 'hiver'];
  for (let m = 0; m < 8; m++) {
    await page.waitForFunction((n) => window.__saisons && window.__saisons.ouvert && window.__saisons.phase === 'saisons' && window.__saisons.manche === n, m, { timeout: 20000 });
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window.__saisons);if(d.cycles!==4||d.decor!=='roue-et-repere-terre')throw Error('quatre questions de succession et roue attendues');
    await photo(`q${m + 1}`);
    if (m === 0) await page.click('#bas button'); // 🔊 : Renardeau relit la phrase
    const choix = m === 2 ? IDS[(IDS.indexOf(d.bon) + 1) % 4] : d.bon;
    await page.mouse.click(d.points[choix][0], d.points[choix][1]);
    if (m === 2) { await page.waitForTimeout(500); await photo('erreur'); }
  }
  for (let k = 0; k < 2; k++) {
    await page.waitForFunction((n) => window.__saisons && window.__saisons.ouvert && window.__saisons.phase === 'jour' && window.__saisons.bon === n, k === 0 ? 'jour' : 'nuit', { timeout: 30000 });
    await page.waitForTimeout(300);
    await photo(`jour-nuit${k + 1}`);
    const bon = await page.evaluate(() => window.__saisons.bon);
    const r = k === 1 ? (bon === 'jour' ? 'Nuit' : 'Jour') : (bon === 'jour' ? 'Jour' : 'Nuit');
    await page.locator('#bas button', { hasText: r }).dispatchEvent('pointerdown');
    await page.waitForTimeout(500);
    await photo(`jour-nuit${k + 1}-reponse`);
  }
};
