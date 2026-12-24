// Le jeu de l'aventure : PARTIE=vilains | course | ile | menus, avec SCENARIO=scene-aventure-jeu.test.js node tester.js aventure
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
const verifier = (oui, quoi) => { if (!oui) throw new Error(quoi); };
module.exports = async (page) => {
  const partie = process.env.PARTIE || 'vilains', photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `jeu-${n}.png`) }), etat = () => page.evaluate(() => window.aventure.etat()), pause = (n) => page.waitForTimeout(n);
  const calme = () => page.waitForFunction(() => { const e = window.aventure.etat(); return e.monde && !e.transition; }, null, { timeout: 40000 });
  const aller = async (m) => { await page.evaluate((x) => window.aventure.aller(x), m); await calme(); };
  const sac = { pieces: 700, depense: 3, karts: ['foret'], kart: 'renardeau', artefacts: ['arc-ballons', 'fontaine', 'tunnel-tronc', 'carrousel', 'chateau', 'dragon-bois', 'grande-roue', 'tribune', 'phare', 'maison-citrouille'], coupes: [], vu: true, tuto: true, famille: [], moteurs: {}, baskets: 0, ressorts: 0, contes: ['arbre', 'terre', 'feu', 'eau', 'vent', 'air', 'ile', 'harmonie', 'famille'], piste: { r: [32, 28, 20, 27, 33, 30, 26, 30], theme: 'terre', poses: { 0: 'art:arc-ballons', 1: 'art:chateau', 2: 'art:phare', 3: 'art:tunnel-tronc', 4: 'art:tribune', 5: 'art:grande-roue', 6: 'jeu:pont-anglais', 7: 'art:maison-citrouille', 8: 'art:carrousel', 9: 'art:fontaine', 10: 'art:dragon-bois' } } };
  await page.evaluate((d) => window.aventure.maj(d), donnees({ monde: { vilains: 'terre', course: 'eau', ile: 'ile', menus: 'arbre' }[partie], sac, mesJeux: [{ id: 'pont-anglais', titre: 'Le pont des mots' }, { id: 'aigu-grave', titre: 'Aigu ou grave ?' }] })); await calme(); await pause(1200);
  if (partie === 'vilains') {
    let e = await etat(); console.log(JSON.stringify(e.vilains)); verifier(e.vilains.length >= 6 && e.vilains.some((v) => v.type === 'roi'), 'pas assez de vilains');
    const v = e.vilains.find((x) => x.type === 'caillou'); await page.evaluate((q) => window.aventure.placer(q.x, q.z + 3.4), v); await pause(500); await photo('vilain');
    // on se laisse tomber dessus
    const avant = (await etat()).pieces; await page.evaluate(() => { const j = window.aventure; const v = j.etat().vilains.find((x) => x.type === 'caillou'); j.placer(v.x, v.z); j.tomber(1.6); }); await pause(200); await photo('saut'); await pause(1500); e = await etat(); console.log('après le saut', e.pieces - avant, e.coeurs); verifier(e.vilains.find((x) => x.type === 'caillou').parti && e.pieces > avant && e.coeurs === 3, 'le saut sur le vilain ne marche pas');
    for (const p of ['fleur', 'renardeau']) { await page.evaluate((x) => window.aventure.jeu().donner(x), p); await pause(900); if (p === 'fleur') { await page.evaluate(() => { const r = window.aventure.etat().vilains.find((x) => x.type === 'nuage'); window.aventure.placer(r.x, r.z + 7); }); await pause(300); await page.evaluate(() => window.aventure.jeu().lancerBoule()); await pause(350); } await photo(p); }
    const r = (await etat()).vilains.find((x) => x.type === 'roi'); await page.evaluate((q) => { window.aventure.placer(q.x, q.z + 8); }, r); await pause(900); await photo('roi');
  }
  if (partie === 'course') {
    await page.evaluate(() => window.aventure.jeu().demarrerCourse({ monde: 'eau', niveau: 'vif' })); await page.evaluate(() => { window.aventure.essai = 1; }); await page.waitForFunction(() => window.aventure.course()?.partie, null, { timeout: 60000 }); await photo('depart');
    await page.keyboard.down('ArrowUp'); await page.evaluate(() => window.aventure.jeu().essai.tenir('pomme')); await pause(1200); await photo('objet'); await page.keyboard.press(' '); await pause(700); await photo('lance');
    await page.evaluate(() => window.aventure.jeu().essai.tenir('bulle')); await page.keyboard.press(' '); await pause(900); await photo('bulle'); await page.evaluate(() => window.aventure.jeu().essai.tenir('renardeau')); await page.keyboard.press(' '); await pause(900); await photo('porte-bonheur'); await page.keyboard.up('ArrowUp');
    await page.evaluate(() => window.aventure.jeu().essai.avancerCourse(2000)); await page.waitForSelector('#parole.la', { timeout: 15000 }); await pause(500); await photo('arrivee'); const e = await etat(); console.log('fin', e.pieces, e.course); await page.click('#choix button'); await pause(800); verifier(!(await etat()).course, 'la course ne finit pas');
    // la coupe : la première course finie, on voit le classement, puis le monde suivant
    page.evaluate(() => window.aventure.jeu().demarrerCourse({ niveau: 'doux', enCoupe: true })); await page.waitForFunction(() => window.aventure.course()?.partie, null, { timeout: 60000 }); verifier((await etat()).monde === 'terre', 'la coupe commence par la Terre'); await page.evaluate(() => window.aventure.jeu().essai.avancerCourse(2000)); await page.waitForSelector('#parole.la'); await pause(400); await page.click('#choix button'); await pause(700); await photo('coupe'); await page.click('#choix button'); await page.waitForFunction(() => window.aventure.etat().monde === 'feu' && window.aventure.course()?.partie, null, { timeout: 60000 });
  }
  if (partie === 'ile') {
    await photo('ile'); const c = await page.evaluate(() => { const P = window.aventure.piste(); return [0.06, 0.32, 0.5, 0.72, 0.9].map((f) => P.sur(P.L * f)); });
    await page.click('#kart'); await pause(900); for (const [i, q] of c.entries()) { await page.evaluate((x) => window.aventure.placer(x.x, x.z, x.cap), q); await pause(900); await photo(`ile-${i}`); } console.log(JSON.stringify(await etat()).slice(0, 200));
  }
  if (partie === 'menus') {
    await page.click('#menu'); await pause(500); await photo('menu'); await page.click('.tuiles button:nth-child(1)'); await pause(400); await photo('courses'); await page.click('#ffermer'); await pause(400);
    await page.click('#menu'); await pause(300); await page.click('.tuiles button:has-text("La boutique")'); await pause(700); await photo('boutique'); const avant = await page.evaluate(() => window.aventure.etat().pieces); await page.click('.article button.peut'); await pause(200); verifier((await etat()).pieces < avant, 'rien acheté'); await page.click('#ffermer'); await pause(400);
    await page.click('#menu'); await pause(300); await page.click('.tuiles button:has-text("Construire")'); await pause(800); await photo('atelier'); const b = await (await page.$('.poignee')).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y - 40, { steps: 4 }); await page.mouse.up(); await page.click('.palette button:nth-child(3)'); await page.click('[data-i="11"]'); await pause(1300); await photo('atelier-2');
    const m = await page.evaluate(() => (window.__messages || []).map((x) => JSON.parse(x)).filter((x) => x.type === 'sac').at(-1)); console.log(JSON.stringify(m).slice(0, 700)); verifier(m.sac.piste.poses[11] && m.sac.piste.r[0] < 31, 'la piste n\'est pas gardée'); await page.click('#ffermer'); await pause(400);
    await page.click('#menu'); await pause(300); await page.click('.tuiles button:has-text("Comment jouer")'); await pause(500); await photo('regles'); await page.click('#ffermer');
  }
};
