// Une partie complète avec de vrais glissés de souris : on coupe les fruits d'un grand trait (droit ou en biais),
// on en touche un d'un simple appui, on en laisse tomber, et on coupe UNE fois un objet qui n'est pas un fruit
// (cœur perdu, erreur expliquée). FRUITS_JOUEUR=maladroit : on coupe tout (la partie s'arrête à 3 erreurs).
// FRUITS_CAPTURES=<dossier> : enregistre des images de la partie (pour relire le rendu), rien sinon.
// FRUITS_STRICT=1 : échoue si le simple toucher ou l'erreur expliquée n'ont pas pu être joués (dépend du hasard des vagues).
module.exports = async (page) => {
  const maladroit = process.env.FRUITS_JOUEUR === 'maladroit';
  const dossier = process.env.FRUITS_CAPTURES;
  let images = 0;
  const photo = async () => { if (dossier && images < 36) await page.screenshot({ path: require('path').join(dossier, `fruits-${String(images++).padStart(2, '0')}.png`) }); };
  const glisser = async (ax, ay, bx, by) => {
    await page.mouse.move(ax, ay);
    await page.mouse.down();
    await page.mouse.move(bx, by);
    await page.mouse.up();
  };
  const hauteur=page.viewportSize().height;
  const HAUT=Math.min(175,Math.round(hauteur*.25)),BAS=Math.min(700,Math.round(hauteur*.81)); // la zone où volent les fruits, sous la consigne
  let appuis = 0, appuiReussi = false;
  const debut = Date.now();
  for (let i = 0; Date.now() - debut < 110000; i++) {
    const { temps, score, vies, fini } = await page.evaluate(() => window.__fruitsEtat());
    if (fini || temps > 58) break;
    const vols = (await page.evaluate(() => window.__fruits())).filter((v) => v.y > HAUT && v.y < BAS + 40);
    const fruits = vols.filter((v) => v.fruit), intrus = vols.filter((v) => !v.fruit);
    const ou = (v) => v.x + v.vx * 0.3; // là où il sera dans un instant (il vole presque tout droit)
    const seul = (v, autres) => autres.every((a) => Math.abs(ou(a) - ou(v)) > 125);
    const faux = maladroit ? intrus[0] : vies === 3 && temps > 20 && intrus.find((v) => seul(v, fruits));
    const cible = fruits.find((v) => seul(v, intrus));
    if (faux) {
      // un zigzag de trois traits sur l'objet (il bouge pendant le geste)
      const x = ou(faux);
      await page.mouse.move(x - 45, HAUT);
      await page.mouse.down();
      for (const [px, py] of [[x - 45, BAS], [x, HAUT], [x + 45, BAS]]) await page.mouse.move(px, py);
      await page.mouse.up();
      await photo();
    } else if (i % 6 === 5) {
      await photo(); // de temps en temps, on regarde passer les fruits : ça ne coûte rien
    } else if (cible && !appuiReussi && appuis < 8 && cible.monte && cible.t < 0.7 && seul({ x: cible.xSommet, vx: 0 }, intrus)) {
      appuis++;
      await page.mouse.click(cible.xSommet, cible.ySommet); // un simple toucher suffit, au sommet de la cloche
      appuiReussi = (await page.evaluate(() => window.__fruitsEtat())).score > score;
    } else if (cible) {
      const penche = (i % 3 - 1) * 25;
      await glisser(ou(cible) - penche, HAUT, ou(cible) + penche, BAS);
      if (i % 4 === 0) await photo();
    }
    await page.waitForTimeout(60);
  }
  if (process.env.FRUITS_STRICT && !appuiReussi) throw new Error('aucun fruit coupé par un simple toucher');
  if (process.env.FRUITS_STRICT && (await page.evaluate(() => window.__fruitsEtat())).vies === 3) throw new Error("aucun objet « pas un fruit » coupé");
};
