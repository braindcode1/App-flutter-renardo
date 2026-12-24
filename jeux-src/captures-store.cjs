// Les scènes 3D des captures de la fiche Google Play (tool/captures-store.sh) : un scénario pour tester.js, choisi par
// CAPTURE. Mêmes données que les écrans Flutter (build/store/donnees.json) ; image dans build/store/<CAPTURE>-<l>x<h>.png.
const path = require('path'), fs = require('fs');
const dossier = path.join(__dirname, '..', 'build', 'store');
const donnees = JSON.parse(fs.readFileSync(path.join(dossier, 'donnees.json'), 'utf8'));
const nom = process.env.CAPTURE;

const message = (page, motif, timeout = 60000) => page.waitForFunction((m) => (window.__messages || []).some((x) => x.includes(m)), motif, { timeout });
const manche = async (page, objet, n) => {
  await page.waitForFunction(([o, m]) => window[o] && window[o].ouvert && window[o].manche === m, [objet, n], { timeout: 30000 });
  await page.waitForTimeout(500);
  return page.evaluate((o) => window[o], objet);
};

const aventure = async (page, monde) => {
  await page.evaluate((d) => { window.aventure.maj(d); }, { ...donnees.aventure, monde, sac: require('./scene-aventure-donnees.cjs').donnees().sac });
  await page.waitForFunction((m) => { const e = window.aventure.etat(); return document.querySelector('#attente').classList.contains('fini') && e.monde === m && !e.transition; }, monde, { timeout: 150000 });
  await page.waitForTimeout(2500);
};

const scenes = {
  async ecole(page) {
    await page.evaluate((js) => (0, eval)(js), donnees.carte);
    await page.waitForTimeout(3500);
  },
  /** La visite guidée, arrivée devant la classe d'histoire. */
  async visite(page) {
    await scenes.ecole(page);
    await page.evaluate(() => { window.carte.presenter('MontrerEnHaut'); window.carte.choisir('histoire'); });
    await message(page, '"type":"arrivee","id":"histoire"');
    await page.evaluate(() => window.carte.parler(9, { bouche: 'D7/w4x'.repeat(30), debut: Date.now() }));
    await page.waitForTimeout(2600);
  },
  /** Le grand monde : Renardeau sur le chemin du temple de la Terre. */
  async aventure(page) {
    await aventure(page, 'terre');
    await page.evaluate((z) => window.aventure.placer(0, z, Math.PI), 24);
    await page.waitForTimeout(3000);
  },
  /** La course de karts, lancée, au milieu de la piste. */
  async course(page) {
    await aventure(page, 'eau');
    await page.evaluate(() => { window.aventure.jeu().demarrerCourse({ monde: 'eau', niveau: 'vif' }); });
    await page.waitForFunction(() => window.aventure.course()?.partie, null, { timeout: 90000 });
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(2500);
  },
  async accueil(page) {
    await page.evaluate(() => window.renardeau.jouer('Wave_One_Hand', { boucle: true }));
    await page.waitForTimeout(1700);
  },
  async mouton(page) { await scenes.accueil(page); },
  async lecon(page) {
    await page.evaluate((image) => window.renardeau.fond({ couleur: '#FFF8EC', image }), donnees.fond.replace('assets/images/', '/fond/'));
    await page.evaluate(() => { window.renardeau.jouer('Idle_11'); window.renardeau.presenter('Idee'); window.renardeau.parler(12, { bouche: 'D7/w4x'.repeat(40), debut: Date.now() }); });
    await page.waitForTimeout(3700);
  },
  async circuit(page) {
    await page.evaluate((d) => window.circuit.donnees(d), donnees.circuit);
    await message(page, '"type":"carte"');
    await page.waitForTimeout(2000);
  },
  /** Une commande d'au moins trois parts sur six ou plus : l'enfant en a déjà choisi, il en manque une. */
  async 'pizzeria-fractions'(page) {
    const parts = async (nb) => {
      for (let i = 0; i < nb; i++) {
        const p = await page.evaluate(() => window.__pizzeria);
        const k = p.etats.findIndex((x) => !x);
        await page.mouse.click(p.points[k][0], p.points[k][1]);
        await page.waitForFunction((c) => window.__pizzeria.choisies === c, i + 1, { timeout: 8000 });
        await page.waitForTimeout(300);
      }
    };
    for (let m = 0; m < 8; m++) {
      const d = await manche(page, '__pizzeria', m);
      if ((d.n >= 6 && d.attendu >= 3) || m === 7) { await parts(d.attendu - 1); return; }
      await parts(d.attendu);
      await page.locator('#bas button', { hasText: 'Servir' }).click();
    }
  },
  /** La course du zodiaque : quatre animaux sont arrivés, le dragon est attendu. */
  async 'course-du-zodiaque'(page) {
    for (;;) {
      const k = await page.evaluate(() => window.__aide?.());
      if (k === 'dragon') break;
      if (k) await page.evaluate((c) => document.querySelector(`#mus [data-k="${c}"]`)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })), k);
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(900);
  },
  /** Six planètes déjà rangées. */
  async 'voyage-planetes'(page) {
    for (let m = 0; m < 6; m++) {
      const d = await manche(page, '__voyage-planetes', m);
      await page.locator('#bas button').nth(d.bon).click();
    }
    await manche(page, '__voyage-planetes', 6);
  },
  async 'alerte-volcan'(page) {
    for (let m = 0; m < 4; m++) {
      const d = await manche(page, '__alerteVolcan', m);
      await page.locator('#bas button').nth(d.bon).click();
    }
    await manche(page, '__alerteVolcan', 4);
  },
};

module.exports = async (page) => {
  await scenes[nom](page);
  const { width, height } = page.viewportSize();
  await page.screenshot({ path: path.join(dossier, `${nom}-${width}x${height}.png`), omitBackground: true, timeout: 120000 });
  const erreurs = await page.evaluate(() => (window.__messages || []).filter((m) => m.includes('"type":"erreur"')));
  console.log(nom, `${width} × ${height}`, erreurs.length ? erreurs : 'ok');
  process.exit(erreurs.length ? 1 : 0);
};
