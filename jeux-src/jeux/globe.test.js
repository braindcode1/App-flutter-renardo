// Une partie complète : dix questions. Pour chacune, on fait tourner le globe au doigt (glisser) jusqu'à voir la
// bonne réponse, puis on la touche. La 3e et la 7e sont ratées exprès (on touche une autre zone) pour voir l'explication.
module.exports = async (page) => {
  const amener = async (cle) => {
    for (let k = 0; k < 14; k++) {
      const p = await page.evaluate((c) => {
        const g = window.__globe, [lat, lon] = g.centres[c];
        return { ...g.ecran(lat, lon), ...g.glissementVers(lat, lon) };
      }, cle);
      if (p.face > 0.8 || (p.face > 0.5 && Math.abs(p.dx) < 30 && Math.abs(p.dy) < 12)) return p;
      const borne = (v) => Math.max(-150, Math.min(150, v));
      const v=page.viewportSize(), x=v.width/2, y=v.height*.44;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + borne(p.dx), y + borne(p.dy), { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(60);
    }
    throw new Error(`impossible d'amener ${cle} face à l'écran`);
  };
  for (let m = 0; m < 10; m++) {
    await page.waitForFunction((n) => window.__globe && window.__globe.ouvert && window.__globe.manche === n, m, { timeout: 30000 });
    await page.waitForTimeout(250);
    const g = await page.evaluate(() => ({ cible: window.__globe.cible, cles: Object.keys(window.__globe.centres) }));
    if(m===0)await page.locator('#bas button').first().click();
    let cle = g.cible;
    if (m === 2 || m === 6) cle = g.cible === 'afrique' ? 'pacifique' : g.cible === 'pacifique' ? 'afrique' : ['afrique', 'pacifique'][m % 2 === 0 ? 0 : 1];
    const p = await amener(cle);
    if (m === 4) await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'globe-question.png') });
    await page.mouse.click(p.x, p.y);
    if (process.env.CAPTURES_GLOBE) { await page.waitForTimeout(450); await page.screenshot({ path: require('path').join(process.env.CAPTURES_GLOBE, `g${m}.png`) }); }
    if (m === 6) { await page.waitForTimeout(700); await page.screenshot({ path: require('path').join(__dirname, '..', 'captures-test', 'globe-erreur.png') }); }
    if (m === 9) await page.waitForTimeout(500);
  }
  const e=await page.evaluate(()=>window.__globe);if(e.indices!==1||e.decor!=='instrument-observatoire')throw Error('indice ou décor absent');
  const juste = e.juste;
  if (juste !== 8) throw new Error(`score attendu 8, obtenu ${juste}`);
};
