// Les cinq jeux de la récré, joués seul contre un copain : l'état vient de window.recre.etat().
const L = 412, H = 870, borne = (v, a, b) => Math.max(a, Math.min(b, v));
const etat = (page) => page.evaluate(() => window.recre.etat());

async function foot(page) {
  for (let n = 0; ; n++) {
    await page.waitForFunction((k) => { const e = window.recre.etat(); return e.n === k && e.etape === (k % 2 ? 'vol' : 'choix'); }, n);
    if (n % 2 === 0) await page.mouse.click(L * [0.63, 0.38, 0.6][(n / 2) % 3], H * 0.43);
    else { const x = await page.evaluate(() => window.__tir.x); await page.waitForTimeout(250); await page.viteToucheEn(borne(L / 2 - x * 210, 60, L - 60), H * 0.52); }
  }
}

async function basket(page) {
  for (let n = 0; ; n += 2) {
    await page.waitForFunction((k) => { const e = window.recre.etat(); return e.n === k && e.etape === 'vise'; }, n);
    const b = await page.locator('#bas button').first().boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForFunction(() => Math.abs(window.recre.etat().p - 0.5) < 0.03);
    await page.viteTouche(0);
  }
}

async function balle(page) {
  let x = L / 2, bas = false;
  const y = H * 0.9;
  for (;;) {
    const e = await etat(page);
    if (e.etape === 'service' && e.sert === 0) {
      if (bas) { await page.mouse.up(); bas = false; }
      await page.mouse.move(x, y);
      await page.mouse.down(); bas = true;
    } else if (bas) {
      const but = e.vol && e.vol.i === 1 ? e.vol.xc - e.portee * 0.35 : 0;
      x = borne(x + borne((but - e.x[0]) * 60, -16, 16), 36, L - 36);
      await page.suivre(x, y);
    } else await page.waitForTimeout(50);
  }
}

async function billes(page) {
  for (let n = 0; ; n += 2) {
    await page.waitForFunction((k) => { const e = window.recre.etat(); return e.tour === k && e.etape === 'vise'; }, n);
    const d = [6, -34, 30][(n / 2) % 3];
    await page.mouse.move(L / 2, H * 0.7);
    await page.mouse.down();
    for (const k of [0.35, 0.7, 1]) await page.mouse.move(L / 2 + d * k, H * (0.7 + 0.24 * k));
    await page.waitForTimeout(350);
    await page.mouse.up();
  }
}

module.exports = (page, jeu) => ({ foot, basket, billes, pingpong: balle, tennis: balle })[jeu](page);
