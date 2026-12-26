// Une partie complète : campagne (une affiche réécoutée), premier tour (un changement d'avis avant l'isoloir),
// dépouillement des 13 bulletins avec UNE erreur volontaire, les deux finalistes (une erreur aussi), second tour, résultat.
module.exports = async (page) => {
  const etat = () => page.evaluate(() => window.__election());
  const cliquer = async (e, nom) => {
    const c = e.cibles.find((k) => k.nom === nom);
    if (!c) throw new Error(`cible « ${nom} » absente pendant « ${e.attend} »`);
    if(e.accessibles && (e.score%2===0)){const i=e.cibles.findIndex(x=>x.nom===nom);await page.locator('#bas button').nth(i).click();}else await page.mouse.click(c.x, c.y);
    await page.waitForTimeout(60);
  };
  const fait = {};
  const une = (cle) => (fait[cle] ? false : (fait[cle] = true));
  for (let i = 0; i < 3000; i++) {
    const e = await etat();
    if (e.fini) break;
    if (!e.attend) { await page.waitForTimeout(80); continue; }
    const mauvais = e.cibles.map((c) => c.nom).filter((n) => !e.bon.includes(n));
    if (e.attend === 'campagne' && une('reecouter')) await cliquer(e, 'herisson');
    else if (e.attend === 'choix1' && une('choix')) await cliquer(e, 'lievre');
    else if (e.attend === 'choix1' && une('changer')) await cliquer(e, 'castor');
    else if (e.attend === 'tas' && e.score === 3 && une('erreurTas')) await cliquer(e, mauvais[0]);
    else if (e.attend === 'finalistes' && mauvais.length && une('erreurFinaliste')) await cliquer(e, mauvais[0]);
    else await cliquer(e, e.bon[0]);
  }
  const e = await etat();
  if(e.decor!=='maison-commune')throw Error('décor non initialisé');
  if (e.score !== 12 || e.erreurs !== 1) throw new Error(`score ${e.score}, erreurs ${e.erreurs} (attendu : 12 et 1)`);
};
