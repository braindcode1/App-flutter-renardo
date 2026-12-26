// La route dans le Grand Monde : véhicules, ronds-point, parking, panneaux dits et une mission (SCENARIO=scene-route.test.js node tester.js aventure).
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `route-${n}.png`) }), ev = (f, a) => page.evaluate(f, a), attendre = (ms) => page.waitForTimeout(ms);
  const d = donnees({ monde: 'grand', films: [], niveauScolaire: 'CM2' }); d.sac.contes.push('route-tuto'); await ev((x) => { void window.aventure.maj(x); }, d);
  await page.waitForFunction(() => window.aventure.etat().monde === 'grand' && !window.aventure.etat().transition && window.aventure.grand().route(), null, { timeout: 80000 });
  await page.waitForFunction(() => window.aventure.grand().lieuxDits('panneau-').length, null, { timeout: 60000 });
  await attendre(1500); await ev(() => document.querySelector('#broute').click()); await attendre(600); await photo('menu');
  await ev(() => document.querySelector('#route [data-id=velo]').click()); await attendre(500); await photo('menu-choisi'); if (!await ev(() => document.querySelector('#route .go'))) throw new Error('pas de bouton partir');
  await ev(() => document.querySelector('[data-onglet=missions]').click()); await attendre(400); await photo('menu-missions'); await ev(() => document.querySelector('[data-onglet=panneaux]').click()); await attendre(700); await photo('menu-carnet');
  await ev(() => document.querySelector('#route .pan button').click()); await attendre(500); await photo('menu-panneau'); await ev(() => { document.querySelector('#route .zoom').click(); document.querySelector('[data-onglet=vehicules]').click(); document.querySelector('#route .haut .rond').click(); });
  const aller = async (q, dist, cote = 0) => { await ev(([x, z, d, c]) => { const a = Math.atan2(x, z) + c; window.aventure.placer(x + Math.sin(a) * d, z + Math.cos(a) * d, Math.atan2(-Math.sin(a), -Math.cos(a))); }, [q.x, q.z, dist, cote]); await attendre(7000); };
  const plan = await ev(() => { const P = window.aventure.grand().plan(); return { rond: { x: P.ronds[0].x, z: P.ronds[0].z }, parking: { x: P.parkings[0].x, z: P.parkings[0].z, cap: P.parkings[0].cap } }; });
  for (const v of ['trottinette', 'velo', 'moto', 'voiture', 'camion']) { await ev(async (id) => { document.querySelector('#broute').click(); document.querySelector(`#route [data-id=${id}]`).click(); document.querySelector('#route .go').click(); }, v); await attendre(2500); await ev(() => document.querySelector('#parole button')?.click()); await attendre(1500); await photo(`vehicule-${v}`); }
  await aller(plan.rond, 26); await photo('rond-point');
  await ev(([p]) => window.aventure.placer(p.x + Math.sin(p.cap) * 17, p.z + Math.cos(p.cap) * 17, p.cap + Math.PI), [plan.parking]); await attendre(7000); await photo('parking');
  console.log('route', JSON.stringify(await ev(() => window.aventure.grand().route().etat())));
  await ev(() => { void window.aventure.grand().route().commencer('cp1'); }); await attendre(2500); await photo('film-mission'); await ev(() => document.querySelector('#passer').click()); await attendre(1500); await photo('mission');
  const etat = () => ev(() => window.aventure.grand().route().etat());
  // la mission des triangles : on passe devant trois panneaux de danger
  for (let i = 0; i < 3; i++) { const e = await etat(); if (!e.cible) throw new Error('pas de cible'); await ev((c) => window.aventure.placer(c.x + 3, c.z + 3, 0), e.cible); await attendre(2500); }
  let e = await etat(); if (!e.faites.includes('cp1')) throw new Error(`mission non réussie ${JSON.stringify(e)}`);
  // un stop, puis un rond-point, puis le parking (CE1) : on tourne en laissant l'île à gauche
  await ev(() => { void window.aventure.grand().route().commencer('ce1-2'); }); await attendre(2000); await ev(() => document.querySelector('#passer').click()); await attendre(1500);
  const r = (await etat()).cible; for (let a = 0; a < 7.5; a += 0.5) { await ev(([x, z]) => window.aventure.placer(x, z, 0), [r.x + Math.sin(a) * 9, r.z + Math.cos(a) * 9]); await attendre(450); } e = await etat(); if (!e.faites.includes('ce1-2')) throw new Error(`rond-point non compté ${JSON.stringify(e)}`);
  await ev(() => { void window.aventure.grand().route().commencer('cm1-3'); }); await attendre(2000); await ev(() => document.querySelector('#passer').click()); await attendre(1500);
  const g = (await etat()).cible; await ev(([x, z]) => window.aventure.placer(x, z, 0), [g.x, g.z]); await attendre(3500); await photo('gare'); e = await etat(); if (!e.faites.includes('cm1-3')) throw new Error(`parking non compté ${JSON.stringify(e)}`);
  console.log('missions réussies', e.faites.join(' '), '· panneaux appris', e.appris);
};
