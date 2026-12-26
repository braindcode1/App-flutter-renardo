// Une partie complète : huit manches ; l'intrus est touché à chaque fois, sauf à la dernière (une erreur, expliquée).
module.exports = async (page) => {
  for (let i = 1; i <= 8; i++) {
    await page.waitForFunction((m) => window.__intrus && window.__intrus.manche === m, i, { timeout: 60000 });
    const r = await page.evaluate(() => window.__intrus);
    const [x, y] = i === 8 ? r.autre : i===1 ? r.intrusCase : r.intrus;
    const cible = await page.evaluate(([x,y])=>({x,y,element:document.elementFromPoint(x,y)?.id}),[x,y]);
    if(cible.element!=='scene')throw new Error('Cible inaccessible : '+JSON.stringify(cible));
    await page.mouse.click(x, y);
    if(process.env.DEBUG_JEU)console.error({manche:i,cible,etat:await page.evaluate(()=>window.__intrus)});
  }
  await page.waitForTimeout(500);
};
