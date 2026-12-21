// Une partie complète : on touche les lucioles une à une, et un papillon une seule fois (erreur expliquée).
module.exports = async (page) => {
  let papillon = false;
  const loin = (b, autres) => autres.every((a) => Math.hypot(a.x - b.x, a.y - b.y) > 110);
  for (let i = 0; i < 26; i++) {
    const betes = await page.evaluate(() => window.__lucioles());
    const lucioles = betes.filter((b) => b.luciole), papillons = betes.filter((b) => !b.luciole);
    const seul = i >= 6 && !papillon && papillons.find((b) => loin(b, lucioles));
    const cible = seul || lucioles.find((b) => loin(b, papillons));
    if (cible) {
      if (seul) papillon = true;
      await page.mouse.click(cible.x, cible.y);
    }
    await page.waitForTimeout(220);
  }
};
