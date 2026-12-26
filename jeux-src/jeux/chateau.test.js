// Une partie complète : cinq pièces puis la question des redevances.
// À la 2e manche, l'enfant se trompe d'abord (pour voir l'explication), puis choisit la bonne pièce.
// CAPTURES=1 node tester.js chateau → une capture par question dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `chateau-${nom}.png`) }) : null);
  for (let m = 0; m < 6; m++) {
    await page.waitForFunction((n) => window.__chateau && window.__chateau.ouvert && window.__chateau.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => window.__chateau);
    await photo(`q${m + 1}`);
    if (m === 1) {
      await page.click(`#bas button:nth-child(${((d.bon + 1) % d.n) + 1})`);
      await page.waitForTimeout(500);
      await photo('erreur');
    }
    await page.click(`#bas button:nth-child(${d.bon + 1})`);
    if (m === 3) await page.waitForTimeout(900); // la capture « partie » montre le château à moitié construit
  }
  const d=await page.evaluate(()=>window.__chateau);
  if(d.reprises!==1 || d.pavage!==60) throw Error('reprise / avant-cour');
};
