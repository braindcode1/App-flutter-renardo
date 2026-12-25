// Une partie complète : dix voyages. On touche le bon bouton, sauf au 3e et au 7e voyage (ratés exprès, pour voir
// l'explication). Au 5e, on fait aussi tourner le globe au doigt avant de répondre.
const path = require('path');
module.exports = async (page) => {
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `capitales-${nom}.png`) });
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__capitales && window.__capitales.ouvert && window.__capitales.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(350);
    const c = await page.evaluate(() => ({ bon: window.__capitales.bon, p: window.__capitales.ecran(...window.__capitales.ou), villes:window.__capitales.villes, regionale:window.__capitales.regionale, decor:window.__capitales.decor }));
    if(new Set(c.villes).size!==3||!c.villes.includes(c.regionale)||c.decor!=='passeport')throw Error('voyage/distracteurs non vérifiés');
    // l'épingle de la capitale doit être visible, dans la zone du globe (ni sous la question, ni sous les boutons)
    if (c.p.face < 0.5 || c.p.x < 20 || c.p.x > page.viewportSize().width-20 || c.p.y < 130 || c.p.y > page.viewportSize().height-185) throw new Error(`voyage ${m + 1} : épingle mal placée ${JSON.stringify(c.p)}`);
    await capture(`voyage-${m + 1}`);
    if (m === 4) {
      const v=page.viewportSize();await page.mouse.move(v.width/2,v.height*.43);
      await page.mouse.down();
      await page.mouse.move(v.width*.30,v.height*.47, { steps: 5 });
      await page.mouse.up();
    }
    const i = m === 2 || m === 6 ? (c.bon + 1) % 3 : c.bon;
    await page.click(`#bas button:nth-child(${i + 1})`);
    if (m === 6) { await page.waitForTimeout(450); await capture('erreur'); }
    if (m === 9) await page.waitForTimeout(400);
  }
  const juste = await page.evaluate(() => window.__capitales.juste);
  if (juste !== 8) throw new Error(`score attendu 8, obtenu ${juste}`);
};
