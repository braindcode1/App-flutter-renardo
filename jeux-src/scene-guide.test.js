// Le guide du chemin : la petite flèche du haut et les flèches de la route (SCENARIO=scene-guide.test.js MONDE=grand node tester.js aventure).
const path = require('path');
const { donnees } = require('./scene-aventure-donnees.cjs');
module.exports = async (page) => {
  const M = process.env.MONDE || 'grand', photo = (n) => page.screenshot({ path: path.join(__dirname, 'captures-test', `guide-${M}-${n}.png`) }), ev = (f, a) => page.evaluate(f, a);
  const d = donnees({ monde: M, films: [], niveauScolaire: 'CM2' }); d.sac.contes.push('route-tuto'); await ev((x) => { void window.aventure.maj(x); }, d);
  await page.waitForFunction((m) => { const e = window.aventure.etat(); return e.monde === m && !e.transition && window.aventure.missions()?.etat().id && document.querySelector('#attente').classList.contains('fini'); }, M, { timeout: 90000 });
  await page.waitForSelector('#mission.la', { timeout: 30000 }); await page.waitForTimeout(1200); await photo('depart');
  const b = await page.locator('#mission').boundingBox(); if (b.width > 130 || b.height > 75) throw new Error(`la flèche prend trop de place : ${JSON.stringify(b)}`);
  for (const s of ['#coeurs', '#plan', '#kart', '#pieces', '#reglage', '#pouvoirs']) { const q = await page.locator(s).boundingBox(); if (q && q.x < b.x + b.width && b.x < q.x + q.width && q.y < b.y + b.height && b.y < q.y + q.height) throw new Error(`la flèche touche ${s}`); }
  if (process.env.ROND) { // avant un rond-point, du côté opposé au but : les flèches tournent par la droite
    await ev((k) => { const P = window.aventure.plan(), o = P.ronds[+k], R = o.rayon, s = o.s, q = R.sur(s + 24, 2), f = window.aventure.grand().clairiereDe('s01e01'), p = R.sur(s - 24, -2), loin = Math.hypot(q.x - f.x, q.z - f.z) > Math.hypot(p.x - f.x, p.z - f.z); window.aventure.placer(loin ? q.x : p.x, loin ? q.z : p.z, loin ? q.cap + Math.PI : p.cap); }, process.env.ROND);
    await page.waitForTimeout(3500); await ev(() => window.aventure.prendreKart()); await page.waitForTimeout(3000); await photo('rond'); const e = await ev(() => window.aventure.guide().etat()); console.log('rond', e.loin, e.visible); return;
  }
  await ev(() => window.aventure.prendreKart()); await page.waitForFunction(() => !document.querySelector('#mission').classList.contains('dit'), null, { timeout: 40000 }); await photo('kart');
  const lire = () => ev(() => ({ ...window.aventure.guide().etat(), x: window.aventure.etat().x, z: window.aventure.etat().z })), e = await lire(); console.log('guide', M, JSON.stringify({ ...e, points: e.points?.length }));
  if (!e.visible) throw new Error('pas de flèches sur la route');
  // on suit le fil, pas à pas : la distance diminue
  for (let i = 0; i < 4; i++) { const q = (await lire()).points, a = q[Math.min(7, q.length - 1)], b = q[Math.min(8, q.length - 1)]; await ev((x) => window.aventure.placer(...x), [...a, Math.atan2(b[0] - a[0], b[1] - a[1]) || 0]); await page.waitForTimeout(900); if (i % 2) await photo(`suite-${i}`); }
  const f = await lire(); console.log('après', f.loin); if (!(f.loin < e.loin)) throw new Error('le fil ne rapproche pas du but');
  await page.click('#mission'); await page.waitForSelector('#parole.la', { timeout: 8000 }); await photo('fiche');
};
