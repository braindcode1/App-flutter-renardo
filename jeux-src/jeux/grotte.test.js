// Une partie complète : on touche d'abord une peinture encore dans le noir (pour voir le message), puis pour chaque
// peinture on glisse le doigt jusqu'à elle, on attend qu'elle s'éclaire et on la touche. Enfin, la bonne réponse.
// CAPTURES=1 node tester.js grotte → des captures intermédiaires dans captures-test/.
const path = require('path');
module.exports = async (page) => {
  const photo = (nom) => (process.env.CAPTURES ? page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `grotte-${nom}.png`) }) : null);
  const etat = () => page.evaluate(() => window.__grotte);
  await page.waitForFunction(() => window.__grotte && window.__grotte.phase === 'cherche', null, { timeout: 20000 }).catch(() => {});
  await page.waitForFunction(() => window.__grotte, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  let d = await etat();await page.locator('#bas button').first().click();await page.waitForFunction(()=>window.__grotte.indices>0);if(d.decor!=='reliefs-grotte')throw Error('reliefs absents');
  // une peinture encore sombre : la plus loin de la lueur
  const loin = d.peintures.filter((p) => !p.allumee)[0];
  if (loin) { await page.mouse.click(loin.pt[0], loin.pt[1]); await page.waitForTimeout(300); await photo('sombre'); }
  for (let k = 0; k < 4; k++) {
    await page.waitForFunction(()=>window.__grotte.phase==='cherche' && document.querySelector('#question').hidden,null,{timeout:60000});
    d = await etat();
    const p = d.peintures.find((q) => !q.trouvee);
    // glisser le doigt depuis la lueur jusqu'à la peinture
    const depart=[Math.round(page.viewportSize().width*.50),Math.round(page.viewportSize().height*.65)];
    await page.mouse.move(depart[0],depart[1]);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(depart[0] + ((p.pt[0] - depart[0]) * i) / 12, depart[1] + ((p.pt[1] - depart[1]) * i) / 12);
    await page.mouse.up();
    await page.waitForFunction((nom) => window.__grotte.peintures.find((q) => q.nom === nom).allumee, p.nom, { timeout: 60000 });
    if (k === 0) await photo('eclairee');
    await page.mouse.click(p.pt[0], p.pt[1]);
    await page.waitForFunction((n) => window.__grotte.trouvees === n, k + 1, { timeout: 60000 });
    if (k === 1) { await page.waitForTimeout(300); await photo('trouvee'); }
    await page.waitForTimeout(1800);
  }
  await page.waitForFunction(() => window.__grotte.phase === 'quiz', null, { timeout: 20000 });
  await page.waitForTimeout(400);
  await photo('quiz');
  d = await etat();
  await page.click(`#bas button:nth-child(${d.bonne + 1})`);
};
