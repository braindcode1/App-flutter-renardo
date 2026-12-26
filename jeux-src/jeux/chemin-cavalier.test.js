// jeux/chemin-cavalier.test.js
// Une partie complète : à chaque saut, on touche la meilleure case calculée par le jeu.
// À la 2e manche, on touche d'abord une case qui n'est pas en L (pour voir l'explication).
module.exports = async (page) => {
  let erreurFaite = false,trace=false;
  for (let essai = 0; essai < 150; essai++) {
    await page.waitForFunction(() => {
      const d = window.__cheminCavalier;
      return d && (d.fini || d.ouvert);
    }, null, { timeout: 90000 });
    // on attend que le bandeau du milieu soit parti (il pourrait recouvrir l'échiquier)
    await page.waitForFunction(() => {
      const b = document.querySelector('#bandeau');
      return !b || !b.classList.contains('visible');
    }, null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(120);
    const d = await page.evaluate(() => window.__cheminCavalier);
    if (d.fini) return;
    if (!d.ouvert) continue;
    if(!trace){await page.locator('#bas button',{hasText:'Voir le L'}).click();await page.waitForFunction(()=>window.__cheminCavalier.traces===1);if(d.coins!==4)throw Error('échiquier');await page.screenshot({path:require('path').join(__dirname,'..','captures-test','chemin-cavalier-L.png')});trace=true;}
    let i = d.suivant;
    if (d.manche === 1 && !erreurFaite && d.interdite >= 0) {
      erreurFaite = true;
      i = d.interdite;
    }
    if (i < 0) continue;
    await page.mouse.click(d.points[i][0], d.points[i][1]);
    await page.waitForFunction(() => {
      const e = window.__cheminCavalier;
      return e.fini || !e.ouvert;
    }, null, { timeout: 10000 }).catch(() => {});
  }
};
