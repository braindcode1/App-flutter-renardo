// jeux/miroir-magique.test.js
// Une partie complète : 8 motifs (4 avec un axe vertical, 4 avec un axe horizontal).
// Au 2e et au 6e motif, une mauvaise case est touchée exprès (pour voir l'explication).
const path = require('path');
module.exports = async (page) => {
  const ID = '__miroir-magique';
  const capture = (nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `miroir-magique-${nom}.png`) });
  const lire = () => page.evaluate((id) => window[id], ID);
  const ouverte = (n) => page.waitForFunction(([id, m]) => {
    const d = window[id];
    return d && d.ouvert && d.manche === m;
  }, [ID, n], { timeout: 90000 });
  const prete = (n) => page.waitForFunction(([id, m]) => {
    const d = window[id];
    return d && (d.fini || d.manche > m || (d.manche === m && (d.ouvert || d.cibles.length === 0)));
  }, [ID, n], { timeout: 90000 });

  for (let m = 0; m < 8; m++) {
    await ouverte(m);
    await page.waitForTimeout(150);
    if(m===0){await page.locator('#bas button').click();await page.waitForFunction(()=>window['__miroir-magique'].indices===1);const d=await lire();if(d.cabochons!==4)throw Error('cadre');await capture('question');}
    if (m === 1 || m === 5) {
      const d = await lire();
      if (d.faux) {
        await page.mouse.click(d.faux[0], d.faux[1]);
        await page.waitForTimeout(250);
        if (m === 1) await capture('erreur');
      }
    }
    for (let essai = 0; essai < 20; essai++) {
      await prete(m);
      const d = await lire();
      if (d.fini || d.manche !== m || d.cibles.length === 0) break;
      if (m === 4 && essai === 0) await capture('horizontal');
      await page.mouse.click(d.cibles[0][0], d.cibles[0][1]);
      await page.waitForTimeout(90);
    }
  }
};
