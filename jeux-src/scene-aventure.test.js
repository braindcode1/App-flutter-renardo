// L'aventure (node tester.js aventure) : on visite les sept mondes, on marche, on résout l'énigme de l'Eau, on aide un
// Brumeux, on rallume le temple de la Terre. MONDES=terre,feu pour n'en voir que certains. Captures : captures-test/aventure-*.png.
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
const allumer = async (page, { etat, dit, calme, photo }) => {
  const f = (await etat()).objets.find((x) => x.type === 'fete'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 1), f); await page.waitForSelector('#agir.la'); await page.waitForTimeout(350); await photo('amour-avant'); await page.click('#agir');
  await page.waitForTimeout(1800); await photo('amour-lumieres'); await page.waitForSelector('#parole.la', { timeout: 30000 }); await page.waitForTimeout(500); await photo('amour'); await page.click('#choix button'); await dit('"type":"cristal","id":"harmonie"'); await page.waitForTimeout(1500); await calme(); await page.waitForTimeout(1500);
  const texte = await page.evaluate(() => document.querySelector('#verbe').textContent + ' ' + document.querySelector('#cristaux').children.length); if (!texte.endsWith('6')) throw new Error(`six lumières attendues : ${texte}`); await photo('amour-apres');
  await page.click('#plan'); await page.waitForTimeout(700); await photo('carte-amour'); await page.click('#fermer');
};
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `aventure-${n}.png`) });
  const etat = () => page.evaluate(() => window.aventure.etat());
  const dit = (m, t = 20000) => page.waitForFunction((x) => (window.__messages || []).some((y) => y.includes(x)), m, { timeout: t }).catch(() => { throw new Error(`message attendu : ${m}`); });
  const calme = () => page.waitForFunction(() => { const e = window.aventure.etat(); return e.monde && !e.transition; }, null, { timeout: 40000 });
  await page.evaluate((d) => window.aventure.maj(d), donnees()); await calme(); await page.waitForTimeout(2500); await photo('arbre');
  if (process.env.AMOUR) { await page.evaluate((d) => window.aventure.maj(d), donnees({ monde: 'arbre', cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] })); await photo('arbre-5'); await page.evaluate(() => window.aventure.aller('harmonie')); await calme(); await page.waitForTimeout(1500); await page.evaluate((o) => window.aventure.placer(o.x, o.z + 7, Math.PI), (await etat()).objets.find((o) => o.type === 'pierre')); await page.waitForTimeout(1500); await photo('amour-village'); return allumer(page, { etat, dit, calme, photo }); }
  const voulus = (process.env.MONDES ?? 'terre,feu,eau,vent,air').split(',').filter(Boolean);
  for (const m of voulus) {
    await page.evaluate((x) => window.aventure.aller(x), m); await calme(); await page.waitForTimeout(1500); await photo(m);
    const e = await etat(); console.log(m, 'images/s', await page.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : ok(Math.round(n / 2)); }; f(); })), 'dessins', e.dessins, 'triangles', e.triangles, 'objets', e.objets.length); if (process.env.POIDS) console.log((await page.evaluate(() => window.aventure.poids())).join('\n'));
    // il marche vers le nord, tout seul au clavier
    const marcher = async () => { await page.keyboard.down('ArrowUp'); await page.waitForTimeout(2500); await page.keyboard.up('ArrowUp'); return etat(); }; const z = e.z; let f = await marcher();
    if (f.parle && f.coeurs === 0) { await page.waitForSelector('#parole.la'); await page.waitForTimeout(500); await page.click('#choix button'); await page.waitForTimeout(800); f = await marcher(); } // plus de cœurs après les vilains : on se repose, puis on repart if (!(f.z < z - 1)) throw new Error(`${m} : Renardeau n'avance pas (${z} → ${f.z}, parle ${f.parle}, passage ${f.transition}, cœurs ${f.coeurs}, vitesse ${f.vitesse}, conte ${JSON.stringify(await page.evaluate(() => window.aventure.cinema().etat()))})`);
    const p = e.objets.find((o) => o.type === 'pierre'); await page.evaluate((o) => window.aventure.placer(o.x, o.z + 6, Math.PI), p); await page.waitForTimeout(1200); await photo(`${m}-village`);
    const t = e.objets.find((o) => o.type === 'temple'); await page.evaluate((o) => window.aventure.placer(o.x, o.z + 7, Math.PI), t); await page.waitForTimeout(1200); await photo(`${m}-temple`);
  }
  if (process.env.KART) { // le kart : on le prend, on roule, on ramasse des pièces, on fait la course
    await page.evaluate(() => window.aventure.aller(new URLSearchParams(location.search).get('m') || 'terre')); await calme(); await page.click('#kart'); await page.waitForFunction(() => window.aventure.etat().kart); await page.waitForTimeout(1200); await photo('kart');
    await page.keyboard.down('ArrowUp'); await page.waitForTimeout(3000); await photo('kart-roule'); await page.keyboard.up('ArrowUp'); console.log('kart', JSON.stringify(await etat()).slice(0, 160));
    await page.evaluate(() => { window.aventure.lancerCourse(); }); await page.waitForFunction(() => window.aventure.course()?.partie, null, { timeout: 60000 }); await photo('course-depart'); await page.keyboard.down('ArrowUp'); await page.waitForTimeout(5000); await photo('course'); await page.keyboard.up('ArrowUp'); console.log('course', JSON.stringify(await page.evaluate(() => window.aventure.course())));
    await page.evaluate(() => window.aventure.quitterKart()); await page.waitForTimeout(400); await page.evaluate(() => window.aventure.garage()); await page.waitForTimeout(700); await photo('garage'); await page.click('#sortir');
  }
  if (process.env.COURT) return;
  // l'énigme : trois objets, puis le passage
  await page.evaluate(() => window.aventure.aller('eau')); await calme();
  for (let i = 0; i < 3; i++) { const o = (await etat()).objets.find((x) => x.type === 'enigme'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 1.3), o); await page.waitForSelector('#agir.la'); await page.waitForTimeout(350); await page.click('#agir'); await page.waitForTimeout(1600); }
  await dit('"type":"enigme","id":"eau"'); await page.waitForFunction(() => window.aventure.etat().passages >= 5, null, { timeout: 40000 }).catch(() => { throw new Error('le passage n\'est pas apparu'); }); await photo('enigme');
  // un Brumeux
  const b = (await etat()).objets.find((x) => x.type === 'brume'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 2), b); await page.waitForSelector('#agir.la'); await page.waitForTimeout(350); await photo('brume'); await page.click('#agir'); await page.waitForSelector('#parole.la'); await page.waitForTimeout(500); await photo('question'); await page.click('#choix button'); await dit('"type":"reponse"');
  await page.waitForTimeout(800); if ((await etat()).parle) await page.click('#choix button');
  // une pierre : la leçon s'ouvre dans l'application
  const p = (await etat()).objets.find((x) => x.type === 'pierre'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 1.6), p); await page.waitForSelector('#agir.la'); await page.waitForTimeout(350); await page.click('#agir'); await dit('"type":"pierre"');
  await page.click('#plan'); await page.waitForTimeout(700); await photo('carte'); await page.click('#fermer');
  // le temple de la Terre, ouvert
  await page.evaluate(() => window.aventure.aller('terre')); await calme();
  const t = (await etat()).objets.find((x) => x.type === 'temple'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 1), t); await page.waitForSelector('#agir.la'); await page.waitForTimeout(350); await page.click('#agir');
  await page.waitForSelector('#parole.la'); await page.waitForTimeout(400); await page.click('#choix button'); await page.waitForSelector('#melange.la'); await page.waitForTimeout(500); await photo('melange'); await page.click('[data-e=terre]'); await page.click('[data-e=eau]');
  for (const juste of [0, 0, 1, 0]) { await page.waitForSelector('#parole.la'); await page.waitForTimeout(450); await page.click(`#choix button:nth-child(${juste + 1})`); await page.waitForTimeout(400); }
  await dit('"type":"cristal","id":"terre"'); await page.waitForTimeout(3500); await photo('cristal'); await page.click('#choix button'); await page.waitForTimeout(1200); await calme(); await page.waitForTimeout(1500); await photo('arbre-1');
  await page.evaluate((d) => window.aventure.maj(d), donnees({ monde: 'arbre', cristaux: ['terre', 'feu', 'eau', 'vent', 'air'] })); await page.evaluate(() => window.aventure.aller('harmonie')); await calme(); await page.waitForTimeout(2500); await photo('harmonie');
  // la sixième lumière : l'Amour, au pied de l'arbre (après le Grand Brumeux)
  await allumer(page, { etat, dit, calme, photo });
};
