// Une partie complète : l'enfant tourne d'abord un peu au hasard (pour voir la flèche dorée), puis suit les conseils.
// La 2e question est ratée exprès (pour voir l'explication). CAPTURES=1 node tester.js jardins → captures en plus.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `jardins-${nom}.png`) }) : null);
  const etat = () => page.evaluate(() => window.__jardins);
  let questions = 0, pas = 0, vuFleche = false; let demande=false;
  for (let tour = 0; tour < 200; tour++) {
    await page.waitForFunction(() => window.__jardins && ['marche', 'question', 'continuer', 'fin'].includes(window.__jardins.phase), null, { timeout: 30000 });
    await page.waitForTimeout(250);
    const d = await etat();
    if (d.phase === 'fin') return;
    const boutons = await page.$$('#bas button');
    if (d.medaillons<9) throw Error('repères aux carrefours');
    if (d.phase === 'marche') {
      if(!demande && !d.aide && await page.locator('#jardins-indice').count()){await page.locator('#jardins-indice').click();demande=true;continue;}
      if (d.aide && !vuFleche) { vuFleche = true; await photo('fleche'); }
      // tant que la flèche n'est pas apparue : on évite le conseil (l'enfant se promène)
      let i = d.conseil;
      if (!vuFleche && pas < 14) { const autres = [0, 1, 2].filter((k) => d.options[k] && k !== d.conseil); if (autres.length) i = autres[0]; }
      pas++;
      await boutons[i].dispatchEvent('pointerdown');
      await page.waitForFunction(() => window.__jardins.phase !== 'marche', null, { timeout: 10000 });
    } else if (d.phase === 'question') {
      questions++;
      await photo(`q${questions}`);
      const i = questions === 2 ? (d.bonne + 1) % 3 : d.bonne;
      await boutons[i].dispatchEvent('pointerdown');
      await page.waitForFunction(() => window.__jardins.phase !== 'question', null, { timeout: 10000 });
      await page.waitForTimeout(300);
      await photo(`r${questions}`);
    } else if (d.phase === 'continuer') {
      await boutons[0].dispatchEvent('pointerdown');
      await page.waitForFunction(() => window.__jardins.phase !== 'continuer', null, { timeout: 10000 });
    }
  }
};
