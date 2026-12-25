// Le pays Gourmand (SCENARIO=scene-gourmand.test.js node tester.js aventure) : ses cinq lieux, son château, et ce que chaque pierre demande à l'application.
// QUOI=recettes,menus,courses,aliments,jeux,chateau,large pour choisir ; captures : captures-test/gourmand-*.png.
const path = require('path'), assert = require('assert'), { donnees, gourmand } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const d = donnees({ monde: 'gourmand', films: [] }), quoi = (process.env.QUOI || 'recettes,menus,courses,aliments,jeux,chateau,large').split(','); if (!quoi.includes('film')) d.sac.contes.push('gourmand');
  const demandes = () => page.evaluate(() => window.__envois || []);
  await page.evaluate(() => { window.__envois = []; const a = window.Renardeau; window.Renardeau = { postMessage: (m) => { window.__envois.push(JSON.parse(m)); a?.postMessage?.(m); } }; });
  await page.evaluate((x) => { void window.aventure.maj(x); }, d); // la cantine n'est pas encore lue : le monde la demande, puis elle arrive
  await page.waitForFunction(() => window.__envois.some((m) => m.type === 'cantine' && m.ou === 'donnees'), null, { timeout: 30000 }); d.gourmand = gourmand; await page.evaluate((x) => { void window.aventure.maj(x); }, d);
  await page.waitForFunction(() => document.querySelector('#attente').classList.contains('fini'), null, { timeout: 60000 }); const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `gourmand-${n}.png`) });
  if (quoi.includes('film')) { for (let i = 0; i < 5; i++) { await page.waitForTimeout(i ? 6000 : 5000); await photo(`film-${i}`); } return; }
  const plan = await page.evaluate(() => { const p = window.aventure.plan(); return { lieux: p.lieux, temple: p.temple, rayon: p.rayon }; }), objets = await page.evaluate(() => window.aventure.etat().objets); await page.waitForTimeout(1200);
  console.log('objets', objets.map((o) => (o.texte || [])[1]).join(' | '));
  for (const q of quoi) {
    const l = plan.lieux.find((x) => x.id === q), [x, z, cap] = l ? [l.x - Math.sign(l.x) * 5, l.z + 11, Math.PI - Math.sign(l.x) * 0.42] : q === 'chateau' ? [plan.temple[0], plan.temple[1] + 17, Math.PI] : [0, plan.rayon - 12, Math.PI];
    await page.evaluate(([a, b, c]) => window.aventure.placer(a, b, c), [x, z, cap]); await page.waitForTimeout(1500); const cache = await page.addStyleTag({ content: '*{visibility:hidden!important} body>canvas,#scene,#scene canvas{visibility:visible!important}' }); await photo(q); await cache.evaluate((n) => n.remove());
    if (!l) continue; const o = objets.find((k) => k.type === 'pierre' && Math.hypot(k.x - l.x, k.z - l.z) < 14); assert(o, `${q} : pas de pierre`);
    await page.evaluate(([a, b, c]) => window.aventure.placer(a, b, c), [o.x, o.z + 1.5, Math.PI]); await page.waitForTimeout(600); await photo(`${q}-pres`); const n = (await demandes()).length; console.log(q, 'devant', JSON.stringify(await page.evaluate(() => { const e = window.aventure.etat(); return [e.proche, e.x, e.z, e.transition, e.parle]; })), o.x, o.z); await page.keyboard.press('Enter'); await page.waitForTimeout(900);
    const m = (await demandes()).slice(n).find((k) => k.type === 'cantine'); assert(m, `${q} : la pierre ne demande rien`); console.log(q, JSON.stringify(m));
  }
};
