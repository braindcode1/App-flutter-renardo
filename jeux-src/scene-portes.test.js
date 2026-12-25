// Les portes rondes de chaque monde (SCENARIO=scene-portes.test.js node tester.js aventure) : on les regarde toutes ; MONDES=arbre,ile…
// Et l'invitation à passer la grande porte, une seule fois, quand on sait jouer (INVITE=1). Captures : captures-test/portes-*.png.
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `portes-${n}.png`) }), l = (process.env.MONDES || 'arbre,ile').split(',');
  const calme = () => page.waitForFunction(() => { const e = window.aventure.etat(); return e.monde && !e.transition; }, null, { timeout: 60000 });
  const d = donnees({ monde: l[0], cristaux: ['terre', 'eau'] });
  if (process.env.INVITE) {
    d.monde = 'arbre'; d.sac.tuto = true; d.sac.contes = d.sac.contes.filter((x) => x !== 'grand' && x !== 'porte'); await page.evaluate((x) => { void window.aventure.maj(x); }, d); await page.waitForSelector('#parole.la', { timeout: 60000 }); await page.waitForTimeout(600); await photo('invite'); await page.click('#choix button:first-child');
    await page.waitForFunction(() => { const e = window.aventure.etat(); return e.monde === 'grand' && !e.transition; }, null, { timeout: 60000 }); await page.waitForTimeout(800); await photo('invite-grand'); return;
  }
  await page.evaluate((x) => { void window.aventure.maj(x); }, d); await page.addStyleTag({ content: '*{visibility:hidden!important} body>canvas,#scene,#scene canvas{visibility:visible!important}' });
  for (const m of l) {
    if (m !== l[0]) await page.evaluate((x) => { void window.aventure.aller(x); }, m); await page.waitForFunction((x) => { const e = window.aventure.etat(); return e.monde === x && !e.transition; }, m, { timeout: 60000 }); await calme(); await page.waitForTimeout(1500); await photo(`${m}-depart`);
    const o = (await page.evaluate(() => window.aventure.etat().objets)).filter((x) => x.type === 'arche'); if (!o.some((x) => x.texte[1] === (m === 'grand' ? "La forêt de l'Arbre-Livre" : 'Le Grand Monde'))) throw new Error(`pas de grande porte dans ${m}`);
    const g = o.find((x) => x.texte[1] === 'Le Grand Monde'), e = await page.evaluate(() => window.aventure.etat()); if (g) { const a = Math.atan2(g.x - e.x, g.z - e.z); await page.evaluate(([x, z, c]) => window.aventure.placer(x, z, c), [e.x + Math.sin(a) * 1.5, e.z + Math.cos(a) * 1.5, a]); await page.waitForTimeout(1200); await photo(`${m}-porte`); }
  }
};
