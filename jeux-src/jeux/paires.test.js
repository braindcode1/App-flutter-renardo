// Une partie complète : on retourne les gobelets deux par deux en retenant ce qu'on a vu (deux plateaux, 7 paires).
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__paires());
  const libre = () => page.waitForFunction(() => { const e = window.__paires(); return e.fini || (!e.occupe && e.cases.length > 0); }, null, { timeout: 20000 });
  const toucher = async (i) => {
    await libre();
    const e = await etat();
    await page.mouse.click(e.cases[i].x, e.cases[i].y);
    await page.waitForFunction((n) => window.__paires().cases[n]?.etat !== 'cache' || window.__paires().fini, i, { timeout: 5000 });
  };
  let memoire = {}, nb = 0;
  for (let coups = 0; coups < 80; coups++) {
    await libre();
    const e = await etat();
    if (e.fini) break;
    if (e.cases.length !== nb || e.cases.every((c) => c.etat === 'cache') && e.trouvees === 3 && nb === 6) { memoire = {}; nb = e.cases.length; }
    const caches = e.cases.map((c, i) => ({ ...c, i })).filter((c) => c.etat === 'cache');
    if (!caches.length) { await page.waitForTimeout(300); continue; }
    // une paire déjà connue ?
    let paire = null;
    const connus = caches.filter((c) => memoire[c.i]);
    for (const a of connus) for (const b of connus) if (a.i < b.i && memoire[a.i] === memoire[b.i]) paire = [a.i, b.i];
    if (paire) { await toucher(paire[0]); await toucher(paire[1]); continue; }
    const inconnu = caches.find((c) => !memoire[c.i]);
    await toucher(inconnu.i);
    memoire[inconnu.i] = inconnu.nom;
    const jumeau = connus.find((c) => memoire[c.i] === inconnu.nom);
    const second = jumeau || caches.find((c) => !memoire[c.i] && c.i !== inconnu.i);
    await toucher(second.i);
    memoire[second.i] = second.nom;
  }
};
