// Une vraie course, du départ à l'arrivée. Le jeu tourne en accéléré (×4) : le test installe dans la page un petit
// pilote qui MAINTIENT les gros boutons ◀ ▶ (pointerdown / pointerup) ou les flèches du clavier, comme un enfant :
// il vise l'étoile qui arrive, contourne les champignons et sinon revient au milieu de la route.
// window.__kart = { x, centre, objets: [{ etoile, dans (m), x }], place, tour, d }.
module.exports = async (page) => {
  const visuels = await page.evaluate(() => window.__kart.visuels);
  if (visuels.officiels !== 4 || visuels.sapins !== 26 || visuels.panneaux !== 6 || visuels.haies !== 48) throw new Error('Modèles de course ou arbres manquants : ' + JSON.stringify(visuels));
  await page.click('#bas button:first-child'); // de vrais appuis Playwright sur les deux gros boutons
  await page.click('#bas button:last-child');
  // Vérifie la récupération volontaire en relâchant le clavier après une vraie sortie.
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(()=>window.__kart.herbe>.12,null,{timeout:60000});
  await page.keyboard.up('ArrowLeft');
  await page.waitForFunction(()=>window.__kart.assistances>.02,null,{timeout:60000});
  // KART_PILOTE=distrait : contrôle à la main d'une course sans tourner (herbe, champignons, 4e place)
  await page.evaluate((distrait) => {
    const [bG, bD] = document.querySelectorAll('#bas button');
    let tenu = 0, n = 0;
    const tenir = (sens) => {
      if (sens === tenu) return;
      if (tenu) {
        (tenu < 0 ? bG : bD).dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, bubbles: true }));
        window.dispatchEvent(new KeyboardEvent('keyup', { key: tenu < 0 ? 'ArrowLeft' : 'ArrowRight' }));
      }
      tenu = sens;
      if (!sens) return;
      if (n++ % 3 === 2) window.dispatchEvent(new KeyboardEvent('keydown', { key: sens < 0 ? 'ArrowLeft' : 'ArrowRight' }));
      else (sens < 0 ? bG : bD).dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, bubbles: true }));
    };
    const boucle = () => {
      const k = window.__kart;
      if (k) {
        let cible = k.centre;
        const etoile = k.objets.find((o) => o.etoile && o.dans < 16);
        if (etoile) cible = etoile.x;
        const champi = k.objets.find((o) => !o.etoile && o.dans < 13 && Math.abs(o.x - (etoile ? etoile.x : k.x)) < 1.3);
        if (champi) cible = champi.x + (k.centre >= champi.x ? 1.6 : -1.6);
        const e = cible - k.x;
        tenir(distrait ? 0 : e > 0.3 ? 1 : e < -0.3 ? -1 : 0);
      }
      requestAnimationFrame(boucle);
    };
    boucle();
  }, process.env.KART_PILOTE === 'distrait');
  await page.waitForTimeout(6500); // la capture « partie » est prise en pleine course
  if (process.env.KART_CAPTURES) { // captures de contrôle supplémentaires (hors dépôt), jusqu'au podium
    for (let i = 0; i < 40; i++) {
      await page.screenshot({ path: `${process.env.KART_CAPTURES}/kart-${String(i).padStart(2, '0')}.png` });
      if (await page.evaluate(() => (window.__messages || []).some((m) => m.includes('"type":"fin"')))) break;
      await page.waitForTimeout(1500);
    }
    console.log('bilan', JSON.stringify(await page.evaluate(() => { const { objets, ...k } = window.__kart; return k; })));
  }
};
