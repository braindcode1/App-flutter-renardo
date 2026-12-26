// Une partie complète : 6 doléances (la 3e est ratée exprès), puis la frise (la 2e case est ratée exprès).
const path = require('path');
const capture = (page, nom) => page.screenshot({ path: path.join(__dirname, '..', 'captures-test', `doleances-${nom}.png`) });
module.exports = async (page) => {
  const attendre = (phase, n) => page.waitForFunction(([p, m]) => {
    const d = window.__doleances;
    return d && d.phase === p && d.ouvert && d.manche === m;
  }, [phase, n], { timeout: 30000 });
  for (let m = 0; m < 6; m++) {
    await attendre('doleances', m);
    await page.waitForTimeout(250);
    if (m === 0) await capture(page, 'feuille');
    const d = await page.evaluate(() => window.__doleances);
    const i = m === 2 ? 1 - d.bon : d.bon;
    await page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
    if (m === 2) { await page.waitForTimeout(300); await capture(page, 'erreur'); }
  }
  for (let k = 0; k < 3; k++) {
    await attendre('frise', k);
    await page.waitForTimeout(250);
    if (k === 0) await capture(page, 'frise');
    const d = await page.evaluate(() => window.__doleances);
    const n = await page.locator('#bas button').count();
    const i = k === 1 ? (d.bon + 1) % n : d.bon;
    await page.locator('#bas button').nth(i).dispatchEvent('pointerdown');
    if(k===1){await attendre('frise',k);const r=await page.evaluate(()=>window.__doleances);if(r.reprises!==1 || r.accessoires!==6)throw Error('reprise / atelier');await page.locator('#bas button').nth(r.bon).dispatchEvent('pointerdown');}
  }
  await page.waitForFunction(() => window.__doleances.phase === 'fin' || document.querySelector('#question').textContent.startsWith('Les 5'), null, { timeout: 30000 });
};
