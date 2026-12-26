// Une conduite prudente pour le film : Riko freine devant le piéton, au feu et au Stop ; la main reste sur la pédale enfoncée.
module.exports = async function conduire(page) {
  // le jeu n'expose son état qu'avec « vite » dans l'adresse ; ajouté après le départ, le temps n'est pas accéléré
  await page.evaluate(() => history.replaceState(null, '', location.search + '&vite'));
  await page.waitForFunction(() => window.__conduite);
  await page.waitForTimeout(1200); // le temps de lire la règle
  let tenue = null;
  for (;;) {
    const voulue = await page.evaluate(() => {
      const c = window.__conduite;
      let vise = 9;
      const attend = ['pieton', 'feu', 'stop', 'droite', 'rond'].includes(c.id) && !c.libre;
      if (attend && c.d < 28) vise = c.d < 2.2 ? 0 : Math.min(9, Math.sqrt(2 * 5 * Math.max(0, c.d - 2)));
      if (c.id === 'zone' && c.d < 8) vise = 5.4;
      // une marge, pour que la main ne saute pas sans arrêt d'une pédale à l'autre
      if (vise === 0 || c.v > vise + 0.9) return 0; // Freiner
      return c.v < vise - 0.9 ? 1 : null; // Avancer, ou rien à changer
    });
    if (voulue !== null && voulue !== tenue) {
      await page.evaluate((i) => { const b = document.querySelectorAll('#bas button'); b[1 - i].dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }, voulue);
      const p = await page.evaluate((i) => { const r = document.querySelectorAll('#bas button')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, voulue);
      await page.viteToucheEn(...p);
      await page.evaluate((i) => document.querySelectorAll('#bas button')[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), voulue);
      tenue = voulue;
    }
    await page.waitForTimeout(50);
  }
};
