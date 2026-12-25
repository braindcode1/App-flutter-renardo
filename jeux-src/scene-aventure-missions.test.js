// Les missions de l'aventure : TYPE=chercher | calmer | route | porter | parler | ouverture, CHOIX=0/1 pour l’enquête/la construction, avec SCENARIO=scene-aventure-missions.test.js node tester.js aventure
const path = require('path'), fs = require('fs');
const { donnees } = require('./scene-aventure-donnees.cjs');
const { missions } = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/data/missions.json'), 'utf8'));
const verifier = (oui, quoi) => { if (!oui) throw new Error(quoi); };
module.exports = async (page) => {
  const type = process.env.TYPE || 'chercher', photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `mission-${type}-${n}.png`) }), pause = (n) => page.waitForTimeout(n);
  const m = process.env.MISSION ? missions.find((x) => x.id === process.env.MISSION) : missions.find((x) => x.o[0].g === type && x.w !== 'harmonie') || missions[0];
  const film = { id: m.id, titre: m.t }, lire = () => page.evaluate(() => window.aventure.missions()?.etat()), attendre = (f, a) => page.waitForFunction(f, a, { timeout: 40000 });
  await page.evaluate((d) => { void window.aventure.maj(d); }, donnees({ monde: m.w, mission: m.id, films: [film], ouverture: type === 'ouverture' }));
  if (type === 'ouverture') {
    await attendre(() => window.aventure.cinema().actif()); await pause(600); await photo('attend'); await page.mouse.click(200, 400); await attendre(() => window.aventure.cinema().etat()?.plan >= 0); await pause(1500); await photo('chante');
    await page.click('#passer'); await pause(600); verifier(!(await page.evaluate(() => window.aventure.cinema().actif())), 'l\'ouverture ne se passe pas'); return;
  }
  await attendre(() => { const e = window.aventure.missions()?.etat(), a = window.aventure.etat(); return e?.id && a.monde && !a.transition && e.buts.length; }); await pause(600);
  let e = await lire(); console.log(JSON.stringify(m.o), JSON.stringify(e)); verifier(e.id === m.id && e.monde === m.w, 'mauvaise mission');
  await page.evaluate((b) => window.aventure.placer(b.x + 6, b.z + 9, Math.PI + 0.5), e.buts[0]); await pause(700); await photo('marqueur');
  await page.evaluate((b) => window.aventure.placer(b.x, b.z + 1), e.buts[0]); await page.waitForSelector('#agir.la'); await page.click('#agir'); await attendre(() => window.aventure.cinema().actif()); await pause(300);
  await page.evaluate(() => window.aventure.cinema().aller(2)); await pause(900); await photo('scene'); await page.click('#passer'); await page.waitForSelector('#choix button'); await pause(400); await photo('film'); await page.click('#choix button:nth-child(1)');
  await attendre(() => window.aventure.missions().etat().etape === 0); await pause(900);
  const branche = +(process.env.CHOIX || 0), interaction = ['parler', 'choix', 'observer', 'assembler'];
  let vuChoix = false, vuBranche = false, erreurExpliquee = false;
  for (let i = 0; i < 100; i++) {
    e = await lire(); if (e.etape >= e.total) break;
    if (i === 0 || i === 1) await photo(`objectif-${i}`);
    if (e.g === 'calmer') { await page.evaluate(() => { const j = window.aventure, v = j.etat().vilains.find((x) => x.type !== 'roi' && !x.parti); if (v) { j.placer(v.x, v.z); j.tomber(1.6); } }); await pause(1500); continue; }
    if (!e.buts.length) { await pause(400); continue; }
    await page.evaluate((b) => window.aventure.placer(b.x, b.z + (['parler','choix','observer','assembler'].includes(window.aventure.missions().etat().g) ? 1 : 0.2)), e.buts[0]); await pause(500);
    if (!interaction.includes(e.g)) continue;
    await page.waitForSelector('#agir.la'); await page.click('#agir'); await page.waitForSelector('#parole.la'); await pause(300);
    if (e.g === 'choix') {
      vuChoix = true; await photo('choix'); await page.click(`#choix button:nth-child(${branche + 1})`); await page.waitForSelector('#parole.la'); await page.click('#choix button');
      await attendre((g) => window.aventure.missions().etat().g === g, branche ? 'assembler' : 'observer'); vuBranche = true;
    } else if (e.g === 'assembler') {
      for (let k = 0; k < 12; k++) {
        const a = await lire(); if (a.g !== 'assembler') break; await page.waitForSelector('#parole.la');
        const titre = await page.textContent('#qui');
        if (titre.startsWith('La maquette')) {
          const juste = (m.n + a.compte) % 2;
          await page.click(`#choix button:nth-child(${(erreurExpliquee ? juste : 1 - juste) + 1})`);
          if (!erreurExpliquee) { await page.waitForSelector('#parole.la'); verifier((await page.textContent('#qui')) === 'Essaie encore', 'l’erreur doit être expliquée'); erreurExpliquee = true; await photo('indice-assemblage'); }
        } else await page.click('#choix button');
        await pause(400);
      }
    } else {
      await photo('indice'); await page.click('#choix button');
      // Après le deuxième indice, le joueur doit réellement conclure son enquête.
      if (e.g === 'observer' && e.compte === 1) {
        await page.waitForSelector('#parole.la'); verifier((await page.textContent('#qui')) === 'Résous l’enquête', 'énigme finale absente');
        const juste = (m.n + e.compte) % 2;
        await page.click(`#choix button:nth-child(${2 - juste})`);
        await page.waitForSelector('#parole.la'); verifier((await page.textContent('#qui')) === 'Regarde les indices', 'pas d’explication du choix');
        await page.click('#choix button'); await page.waitForSelector('#parole.la');
        await page.click(`#choix button:nth-child(${1 + juste})`);
        await page.waitForSelector('#parole.la'); await page.click('#choix button');
      }
    }
    await pause(400);
  }
  if (m.o.length === 1) { verifier(vuChoix && vuBranche, 'la décision ne change pas la suite de la mission'); if (branche) verifier(erreurExpliquee, 'pas de retour après erreur de montage'); }
  if (m.q) { await page.waitForSelector('#parole.la.question'); await pause(400); await photo('question'); await page.click(`#choix button:nth-child(${m.q[2] ? 1 : 2})`); }
  await attendre(() => window.aventure.cinema().actif()); await pause(400); await page.click('#passer'); await page.waitForSelector('#parole.la'); await pause(600); await photo('gagne'); await page.click('#choix button:nth-child(2)'); await pause(1500);
  e = await lire(); const l = await page.evaluate(() => (window.__messages || []).map((x) => JSON.parse(x))); console.log(JSON.stringify(e), JSON.stringify(l.slice(-3)).slice(0, 700));
  verifier(e.faites === 1 && e.id !== m.id, 'la mission n\'est pas comptée'); verifier(l.some((x) => x.type === 'mission' && x.id === m.id) && l.some((x) => x.type === 'film' && x.id === m.id), 'messages'); verifier(l.some((x) => x.type === 'sac' && x.sac.missions?.includes(m.id)), 'sac');
};
