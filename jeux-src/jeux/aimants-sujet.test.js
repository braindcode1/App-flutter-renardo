// jeux/aimants-sujet.test.js
// Une partie complète : 7 phrases, verbe puis sujet. Erreur exprès sur le verbe de la 2e phrase
// et sur le sujet de la 4e (pour voir l'explication), puis la bonne réponse.
const path = require('path');
module.exports = async (page) => {
  const NOM = '__aimants-sujet';
  let dernier = 0;
  const attendreOuvert = async () => {
    await page.waitForFunction(([nom, n]) => {
      const d = window[nom];
      return d && (d.fini || (d.ouvert && d.coup > n));
    }, [NOM, dernier], { timeout: 30000 });
    await page.waitForTimeout(220);
    const d = await page.evaluate((nom) => window[nom], NOM);
    dernier = d.coup;
    return d;
  };
  for (let m = 0; m < 7; m++) {
    for (const etape of ['verbe', 'sujet']) {
      let d = await attendreOuvert();
      if (d.fini) return;
      if (m === 0 && etape === 'sujet') {
        await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', 'aimants-sujet-sujet.png') });
      }
      const rater = (m === 1 && etape === 'verbe') || (m === 3 && etape === 'sujet');
      if (rater) {
        const autre = d.points.findIndex((p, j) => p && j !== d.bon);
        if (autre >= 0) {
          await page.mouse.click(d.points[autre][0], d.points[autre][1]);
          await page.waitForTimeout(300);
          await page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `aimants-sujet-erreur-${m}.png`) });
          d = await attendreOuvert();
          if (d.fini) return;
        }
      }
      const p = d.points[d.bon];
      await page.mouse.click(p[0], p[1]);
    }
  }
};
