// jeux/cartable-demain.test.js
// Une partie complète : six cartables. Au 2e, une affaire inutile est touchée exprès ; au 4e, « C'est prêt » est
// appuyé trop tôt (pour voir les explications). Les autres sont préparés sans faute.
module.exports = async (page) => {
  const path = require('path');
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', nom) });
  const lire = () => page.evaluate(() => window.__cartableDemain);
  const attendre = (m) => page.waitForFunction((n) => {
    const d = window.__cartableDemain;
    return d && d.ouvert && d.manche === n;
  }, m, { timeout: 90000 });
  const pret = async () => {
    const b = await page.locator('#bas button').first().boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  };

  for (let m = 0; m < 6; m++) {
    await attendre(m);
    await page.waitForTimeout(300);
    if(m===0){await page.locator('#bas button').nth(1).click();await page.waitForFunction(()=>window.__cartableDemain.indices===1);const r=await lire();if(r.patere!==4)throw Error('patère');await capture('cartable-demain-question.png');}
    let d = await lire();
    if (m === 1) {
      const faux = d.items.find((it) => !it.besoin);
      await page.mouse.click(faux.point[0], faux.point[1]);
      await page.waitForTimeout(250);
      await capture('cartable-demain-erreur.png');
      await attendre(m);
      d = await lire();
    }
    if (m === 3) {
      await pret();
      await page.waitForTimeout(250);
      await attendre(m);
      d = await lire();
    }
    for (const it of d.items.filter((x) => x.besoin && !x.dedans)) {
      await page.mouse.click(it.point[0], it.point[1]);
      await page.waitForTimeout(150);
    }
    await page.waitForFunction(() => window.__cartableDemain.items.every((it) => !it.besoin || it.dedans), null, { timeout: 10000 });
    await page.waitForTimeout(200);
    await pret();
  }
};
