const H=require('../lot56-65.aide.cjs');
// jeux/paquets-de-dix.test.js
// Une partie complète : 6 manches. À chaque manche, on fait les paquets de 10 jusqu'à ce qu'il ne reste que des
// unités, puis on choisit le nombre. La 3e réponse est ratée exprès (pour voir l'explication).
const path = require('path');

module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__paquetsDeDix);
  for (let m = 0; m < 6; m++) {
    // phase des paquets : on appuie tant que le jeu demande des paquets
    for (let k = 0; k < 12; k++) {
      await page.waitForFunction((n) => {
        const p = window.__paquetsDeDix;
        return p && p.manche === n && p.libre;
      }, m, { timeout: 90000 });
      const d = await etat();
      if(process.env.DEBUG_JEU)console.error('paquets',m,k,d);
      if (d.phase === 'nombre') break;
      if (m === 0 && k === 1) await H.capturer(page,'paquets-de-dix','paquets');
      await page.locator('#bas button').first().click();
    }
    await page.waitForFunction((n) => {
      const p = window.__paquetsDeDix;
      return p && p.manche === n && p.libre && p.phase === 'nombre';
    }, m, { timeout: 90000 });
    await page.waitForTimeout(200);
    const d = await etat();
    if(process.env.DEBUG_JEU)console.error('nombre',m,d);
    if (m === 0) await H.capturer(page,'paquets-de-dix','nombre');
    const i = m === 2 ? (d.bon + 1) % 3 : d.bon;
    await page.locator('#bas button').nth(i).click();
    if (m === 2) {
      await page.waitForTimeout(400);
      await H.capturer(page,'paquets-de-dix','erreur');
    }
    if(m===2){
      await page.waitForFunction(([k,n])=>window[k]?.libre&&window[k].phase==='nombre'&&window[k].manche===n&&window[k].erreur,['__paquetsDeDix',m],{timeout:60000});
      const r=await page.evaluate(k=>window[k],'__paquetsDeDix');
      await page.locator('#bas button').nth(r.bon).click();
    }
  }
  await H.fin(page,'paquets-de-dix',5);
};
